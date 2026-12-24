"""Family Organizer integration."""
from __future__ import annotations

import json
import logging
from pathlib import Path
from uuid import uuid4

import voluptuous as vol
from homeassistant.components import frontend, panel_custom
from homeassistant.const import Platform
from homeassistant.core import ServiceCall
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.helpers import config_validation as cv

from .chore_actions import ChoreError, complete_chore
from .const import DOMAIN, EVENT_UPDATED, PANEL_ICON, PANEL_TITLE, PANEL_URL
from .permissions import capabilities_for, check_capability, person_for
from .logic import merge_grocery_item
from .storage import StoreManager
from .caldav_sync import CalendarSyncCoordinator
from .ha_calendars import HaCalendars
from .http import CalendarExportView, RecipeImageView
from .recipe_images import RecipeImageError, delete_image, image_directory, is_remote
from .reminders import ReminderScheduler
from .timeutil import get_zone
from .websocket_api import async_register as async_register_websocket
from .websocket_api import async_store_recipe_image

_LOGGER = logging.getLogger(__name__)
PLATFORMS = [Platform.CALENDAR, Platform.SENSOR, Platform.TODO]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass, config):
    hass.data.setdefault(DOMAIN, {})
    return True


async def async_setup_entry(hass, entry):
    domain_data = hass.data.setdefault(DOMAIN, {})
    if "stores" not in domain_data:
        stores = StoreManager(hass)
        await stores.async_load()
        domain_data["stores"] = stores
        # The first lookup of a zone reads from disk, so do that outside the event loop.
        zones = {item.get("timezone") for item in stores["calendar"].data.get("items", [])}
        await hass.async_add_executor_job(lambda: [get_zone(name) for name in zones])
        async_register_websocket(hass)
        _register_services(hass, stores)
        hass.http.register_view(CalendarExportView(stores))
        hass.http.register_view(RecipeImageView(hass))
        domain_data["reminders"] = ReminderScheduler(hass, stores)
        stores.ha_calendars = HaCalendars(hass, stores)
        hass.async_create_background_task(
            _async_localize_recipe_images(hass, stores), f"{DOMAIN}_recipe_images"
        )
    await _async_register_panel(hass)
    domain_data["reminders"].async_start()
    domain_data["stores"].ha_calendars.async_start()
    coordinator = CalendarSyncCoordinator(hass, entry, domain_data["stores"])
    domain_data.setdefault("coordinators", {})[entry.entry_id] = coordinator
    entry.async_on_unload(coordinator.async_add_listener(lambda: None))
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    if entry.options.get("calendar_url", entry.data.get("calendar_url")):
        await coordinator.async_config_entry_first_refresh()
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def _async_update_listener(hass, entry):
    await hass.config_entries.async_reload(entry.entry_id)


async def _async_localize_recipe_images(hass, stores):
    """Store a local copy of recipe images that still point at a web address."""
    recipes = stores["recipes"]
    changed = failed = 0
    for recipe in list(recipes.data.get("items", [])):
        url = recipe.get("image")
        if not is_remote(url):
            continue
        try:
            local = await async_store_recipe_image(hass, url)
        except RecipeImageError as err:
            failed += 1
            _LOGGER.debug("Recipe image %s was not stored locally: %s", url, err)
            continue
        current = recipes.data.get("items", [])
        if recipe.get("image") == url and any(value is recipe for value in current):
            recipe["image"] = local
            changed += 1
        else:
            # Edited or deleted while downloading; the copy is no longer wanted.
            await hass.async_add_executor_job(delete_image, image_directory(hass), local)
    if changed:
        await recipes.async_save()
        hass.bus.async_fire(EVENT_UPDATED, {
            "resource": "recipes", "collection": "items", "operation": "update"
        })
    if failed:
        _LOGGER.warning(
            "%s recipe image(s) could not be stored locally and still load from the web; "
            "this is retried on the next start", failed,
        )


async def async_unload_entry(hass, entry):
    result = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    domain_data = hass.data[DOMAIN]
    coordinators = domain_data.get("coordinators", {})
    coordinators.pop(entry.entry_id, None)
    if not coordinators and (reminders := domain_data.get("reminders")):
        reminders.async_stop()
        domain_data["stores"].ha_calendars.async_stop()
    return result


async def _async_register_panel(hass):
    domain_data = hass.data.setdefault(DOMAIN, {})
    if domain_data.get("panel_registered"):
        return
    bundle = Path(__file__).parent / "panel" / "family-organizer-panel.js"
    manifest = bundle.parent.parent / "manifest.json"
    version = json.loads(await hass.async_add_executor_job(manifest.read_text))["version"]
    static_base_url = "/family_organizer/panel"
    module_url = f"{static_base_url}/family-organizer-panel.js?v={version}"

    major, minor, patch = (int(part) for part in version.split("."))
    legacy_urls = [f"/family_organizer/{version}"]
    for prev_patch in range(max(0, patch - 3), patch):
        legacy_urls.append(f"/family_organizer/{major}.{minor}.{prev_patch}")
    static_urls = [static_base_url, *legacy_urls]

    try:
        from homeassistant.components.http import StaticPathConfig
    except ImportError:
        # Home Assistant 2024.6 predates the asynchronous static path API.
        for url in static_urls:
            hass.http.register_static_path(url, str(bundle.parent), True)
    else:
        await hass.http.async_register_static_paths(
            [StaticPathConfig(url, str(bundle.parent), True) for url in static_urls]
        )
    frontend.add_extra_js_url(hass, module_url, es5=False)
    await panel_custom.async_register_panel(
        hass,
        webcomponent_name="family-organizer-panel",
        frontend_url_path=PANEL_URL.strip("/"),
        module_url=module_url,
        sidebar_title=PANEL_TITLE,
        sidebar_icon=PANEL_ICON,
        require_admin=False,
    )
    domain_data["panel_registered"] = True


def _register_services(hass, stores):
    async def calling_user(call: ServiceCall):
        """Return the user behind a call; None means Home Assistant itself (an automation)."""
        user_id = getattr(call.context, "user_id", None)
        if not user_id:
            return None
        user = await hass.auth.async_get_user(user_id)
        if user is None:
            raise Unauthorized(context=call.context)
        return user

    async def service_user(call: ServiceCall, resource: str, capability: str, item=None):
        user = await calling_user(call)
        if user is None:
            return None, None
        check_capability(
            user, resource, capability, stores["settings"].data, item,
            stores["people"].data,
        )
        return user, person_for(user, stores["settings"].data, stores["people"].data)

    def creator_id(user, person):
        return person["id"] if person else user.id if user else None

    async def add_grocery(call: ServiceCall):
        user, person = await service_user(call, "groceries", "manage_groceries")
        item = {
            "id": uuid4().hex,
            "name": call.data["name"],
            "quantity": call.data.get("quantity", 1),
            "unit": call.data.get("unit", ""),
            "checked": False,
            "category": call.data.get("category", "Other"),
            "list_id": call.data.get("list_id", "default"),
            "store": call.data.get("store", ""),
            "assignee_id": call.data.get("assignee_id"),
            "notes": call.data.get("notes", ""),
            "creator_id": creator_id(user, person),
            "shared": True,
        }
        item, _ = merge_grocery_item(stores["groceries"].data["items"], item)
        await stores["groceries"].async_save()
        hass.bus.async_fire(EVENT_UPDATED, {"resource": "groceries", "operation": "create", "item": item})

    async def complete_chore_service(call: ServiceCall):
        chore = next(
            (item for item in stores["chores"].data["items"] if item["id"] == call.data["chore_id"]),
            None,
        )
        if chore is None:
            raise ServiceValidationError("Unknown chore")
        user = await calling_user(call)
        try:
            complete_chore(
                chore, stores["chores"].data, stores["settings"].data, stores["people"].data, user,
                call.data.get("person_id"), system=user is None,
            )
        except ChoreError as err:
            raise ServiceValidationError(str(err)) from err
        await stores["chores"].async_save()
        hass.bus.async_fire(EVENT_UPDATED, {
            "resource": "chores", "operation": "complete", "item": chore
        })

    async def sync_calendar(call: ServiceCall):
        await service_user(call, "calendar", "manage_calendar_sync")
        for coordinator in hass.data[DOMAIN].get("coordinators", {}).values():
            await coordinator.async_request_refresh()
        await stores.ha_calendars.async_refresh()

    async def add_event(call: ServiceCall):
        person_ids = list(call.data.get("person_ids", []))
        user, person = await calling_user(call), None
        if user is not None:
            caps = capabilities_for(user, stores["settings"].data, stores["people"].data)
            capability = "manage_calendar_all" if caps["manage_calendar_all"] else "manage_calendar_own"
            user, person = await service_user(call, "calendar", capability)
            if capability == "manage_calendar_own":
                if any(value != person["id"] for value in person_ids):
                    raise Unauthorized(context=call.context)
                person_ids = person_ids or [person["id"]]
        item = {
            "id": uuid4().hex, "title": call.data["title"],
            "start": call.data["start"], "end": call.data["end"],
            "all_day": call.data.get("all_day", False),
            "person_ids": person_ids, "description": call.data.get("description", ""),
            "location": call.data.get("location", ""),
            "creator_id": creator_id(user, person),
            "shared": call.data.get("shared", True),
        }
        stores["calendar"].data["items"].append(item)
        await stores["calendar"].async_save()
        hass.bus.async_fire(EVENT_UPDATED, {"resource": "calendar", "operation": "create", "item": item})

    grocery_schema = vol.Schema({
        vol.Required("name"): str,
        vol.Optional("quantity", default=1): vol.Coerce(float),
        vol.Optional("unit", default=""): str,
        vol.Optional("category", default="Other"): str,
        vol.Optional("notes", default=""): str,
        vol.Optional("list_id", default="default"): str,
        vol.Optional("store", default=""): str,
        vol.Optional("assignee_id"): str,
    })
    event_schema = vol.Schema({
        vol.Required("title"): str, vol.Required("start"): str, vol.Required("end"): str,
        vol.Optional("all_day", default=False): bool,
        vol.Optional("person_ids", default=[]): [str],
        vol.Optional("description", default=""): str,
        vol.Optional("location", default=""): str,
        vol.Optional("shared", default=True): bool,
    })
    chore_schema = vol.Schema({vol.Required("chore_id"): str, vol.Optional("person_id"): str})
    hass.services.async_register(DOMAIN, "add_grocery_item", add_grocery, schema=grocery_schema)
    hass.services.async_register(DOMAIN, "add_grocery", add_grocery, schema=grocery_schema)
    hass.services.async_register(DOMAIN, "add_event", add_event, schema=event_schema)
    hass.services.async_register(DOMAIN, "complete_chore", complete_chore_service, schema=chore_schema)
    hass.services.async_register(DOMAIN, "sync_calendar", sync_calendar, schema=vol.Schema({}))
