"""Namespaced websocket CRUD, permissions, and live subscriptions."""
from __future__ import annotations
import asyncio
from datetime import datetime, timezone
from types import SimpleNamespace

from uuid import uuid4

import aiohttp
import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import callback
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.network import NoURLAvailableError, get_url
from yarl import URL

from .actual_book import BookCertificateError, BookError, BookGoneError
from .albert_heijn import LOGIN_URL, AhBlockedError, AhError, AhLoginError
from .cbs import CODES
from .chore_actions import ChoreError, complete_chore
from .chore_triggers import known_tags
from .const import DOMAIN, EVENT_UPDATED, SETTING_KEYS, STORES
from .finance import match_receipts
from .finance_access import FAMILY, AccessError
from .finance_analysis import POSTS
from .ha_calendars import CALENDAR_NOTIFICATIONS, CalendarError, details_from
from .logic import merge_grocery_item, recipe_items
from .recurrence import exclude_occurrence
from .recipe_import import recipe_from_html
from .recipe_images import (
    RecipeImageError,
    async_download,
    delete_image,
    image_directory,
    is_remote,
    save_image,
    unused_images,
)
from .offers import OfferError
from .notifications import async_send, notify_devices, texts
from .photo_scan import ScanError, ai_entities, async_scan
from .pin_guard import PinGuard, hash_pin as _hash_pin, verify_pin as _verify_pin
from .timeutil import local_day, local_now
from .travel import TravelError, preparation
from .permissions import (
    ROLE_CAPABILITIES,
    can_view,
    capabilities_for,
    check_capability,
    owns_item,
    person_for,
)

_RESOURCE = vol.In(STORES)
_COLLECTIONS = {
    "people": {"items"},
    "calendar": {"items", "sources", "categories"},
    "groceries": {"items", "lists", "meal_slots", "meal_plans", "staples"},
    "chores": {"items", "completions", "point_adjustments", "rewards"},
    "recipes": {"items", "categories"},
    "contacts": {"items"},
    "settings": {"items"},
}
# Set by the server only; clients send a plain "pin" instead.
_SERVER_ONLY = ("pin_hash", "has_pin")
_LIST_TYPES = ("todo", "shopping", "groceries")


def _manager(hass):
    return hass.data[DOMAIN]["stores"]


def _settings(manager):
    return manager["settings"].data


def _people(manager):
    return manager["people"].data


def _person(manager, user):
    return person_for(user, _settings(manager), _people(manager))


# Verified PIN sessions per websocket connection; cleared by lock_pin or when the connection closes.
_PIN_SESSIONS: dict[int, str] = {}


def _user(connection):
    """Effective user: the HA user, elevated to a family member after a verified PIN."""
    user = connection.user
    pin_person_id = _PIN_SESSIONS.get(id(connection))
    if not pin_person_id or user is None:
        return user
    return SimpleNamespace(
        id=user.id, is_admin=getattr(user, "is_admin", False), pin_person_id=pin_person_id
    )


def _collection(resource: str, requested: str | None) -> str | None:
    value = requested or "items"
    return value if value in _COLLECTIONS[resource] else None


async def async_store_recipe_image(hass, url: str) -> str:
    """Download a remote recipe image and return the URL of its local copy."""
    try:
        async with asyncio.timeout(30):
            data = await async_download(async_get_clientsession(hass), url)
    except asyncio.TimeoutError as err:
        raise RecipeImageError("Could not download the image: the request timed out") from err
    except (aiohttp.ClientError, ValueError) as err:
        raise RecipeImageError(f"Could not download the image: {err}") from err
    try:
        return await hass.async_add_executor_job(save_image, image_directory(hass), data)
    except OSError as err:
        raise RecipeImageError(f"Could not save the image: {err}") from err


async def _async_remove_unused_images(hass, manager, candidates: list) -> None:
    """Delete local image files that were replaced or whose recipe was removed."""
    directory = image_directory(hass)
    for value in unused_images(candidates, manager["recipes"].data.get("items", [])):
        await hass.async_add_executor_job(delete_image, directory, value)


def _ha_user_pictures(hass) -> dict[str, str]:
    """Map Home Assistant user IDs to the picture of their linked person entity."""
    result: dict[str, str] = {}
    for state in hass.states.async_all("person"):
        user_id = state.attributes.get("user_id")
        picture = state.attributes.get("entity_picture")
        if user_id and picture:
            result[user_id] = picture
    return result


def _sync_pictures(hass, people: list[dict]) -> bool:
    """Refresh profile pictures for members that follow their Home Assistant user."""
    pictures = _ha_user_pictures(hass)
    changed = False
    for person in people:
        if not person.get("sync_picture") or not person.get("user_id"):
            continue
        picture = pictures.get(person["user_id"])
        if picture and person.get("profile_picture") != picture:
            person["profile_picture"] = picture
            changed = True
    return changed


def _person_capabilities(person: dict) -> dict[str, bool]:
    role = person.get("role") if person.get("role") in ROLE_CAPABILITIES else "child"
    result = dict(ROLE_CAPABILITIES[role])
    overrides = person.get("permissions") or {}
    if isinstance(overrides, dict):
        for key, value in overrides.items():
            if key in result and isinstance(value, bool):
                result[key] = value
    return result


def _sanitize_item(resource: str, item: dict) -> dict:
    if resource == "people":
        result = {key: value for key, value in item.items() if key != "pin_hash"}
        result["has_pin"] = bool(item.get("pin_hash"))
        return result
    return item


def _clean_notify_service(value) -> str:
    service = str(value or "").strip()
    if service and not vol.Match(r"^(notify\.)?[a-z0-9_]+$")(service):
        raise vol.Invalid("Invalid notify service")
    return service.removeprefix("notify.")


def _validate_settings(values: dict) -> dict:
    result = {key: value for key, value in values.items() if key in SETTING_KEYS}
    enums = {
        "theme": {"auto", "light", "dark", "sweethome"},  # "sweethome": saved by 0.14, now the same as "auto"
        "palette": {"standard", "aurora", "terracotta", "winter", "parchment", "carbon", "homeassistant"},
        # The place of the menu. "classic" and "sweethome": saved up to 0.15.
        "layout": {"left", "right", "top", "bottom", "classic", "sweethome"},
        "overview_position": {"left", "right", "bottom", "hidden"},  # "hidden": no day agenda next to the calendar
        "week_start": {"monday", "sunday"},
        "time_format": {"12", "24"},
        "default_calendar_view": {"list", "week", "month"},
        "calendar_list_mode": {"planned", "all"},
        "competition_default": {"week", "month"},
        "recipe_unit_system": {"metric", "imperial"},
    }
    for key, choices in enums.items():
        if key in result and result[key] not in choices:
            raise vol.Invalid(f"Invalid {key}")
    if "sync_interval" in result:
        result["sync_interval"] = vol.All(vol.Coerce(int), vol.Range(min=5, max=1440))(
            result["sync_interval"]
        )
    if "default_reminder_minutes" in result:
        result["default_reminder_minutes"] = vol.All(vol.Coerce(int), vol.Range(min=-1, max=10080))(
            result["default_reminder_minutes"]
        )
    if result.get("ai_task_entity"):
        vol.Match(r"^ai_task\.[a-z0-9_]+$")(str(result["ai_task_entity"]))
    if result.get("photo_folder"):
        vol.Match(r"^media-source://")(str(result["photo_folder"]))
    if "photo_frame_users" in result:
        # Home Assistant users that get the photo frame on every device where they are signed in.
        result["photo_frame_users"] = list(dict.fromkeys(
            vol.Match(r"^[0-9a-f]{32}$")(str(value)) for value in (result["photo_frame_users"] or [])[:100]
        ))
    if "photo_frame_minutes" in result:
        # 0: not chosen yet.
        result["photo_frame_minutes"] = vol.All(vol.Coerce(int), vol.Range(min=0, max=120))(
            result["photo_frame_minutes"]
        )
    if "travel_prep_minutes" in result:
        result["travel_prep_minutes"] = vol.All(vol.Coerce(int), vol.Range(min=0, max=240))(
            result["travel_prep_minutes"]
        )
    if "reminders_enabled" in result:
        result["reminders_enabled"] = bool(result["reminders_enabled"])
    if "restock_enabled" in result:
        result["restock_enabled"] = bool(result["restock_enabled"])
    if "offer_ai" in result:
        result["offer_ai"] = bool(result["offer_ai"])
    if "offer_stores" in result:
        result["offer_stores"] = list(dict.fromkeys(
            str(value).strip()[:60] for value in (result["offer_stores"] or [])[:50] if str(value).strip()
        ))
    if "ha_calendars" in result:
        chosen = {}
        for value in result["ha_calendars"] or []:
            entity_id = vol.Match(r"^calendar\.[a-z0-9_]+$")(str(value.get("entity_id")))
            chosen[entity_id] = {
                "entity_id": entity_id, "person_id": value.get("person_id") or None,
                "notify": vol.In(CALENDAR_NOTIFICATIONS)(str(value.get("notify") or "")),
                "color": vol.Match(r"^#[0-9a-fA-F]{6}$")(str(value.get("color") or "#64748b")),
            }
        result["ha_calendars"] = list(chosen.values())
    if "family_notify_services" in result:
        result["family_notify_services"] = list(dict.fromkeys(
            vol.Match(r"^(notify\.)?[a-z0-9_]+$")(str(value).strip()).removeprefix("notify.")
            for value in result["family_notify_services"] or []
        ))
    if "chore_overdue_notify_enabled" in result:
        result["chore_overdue_notify_enabled"] = bool(result["chore_overdue_notify_enabled"])
    if "chore_overdue_extra_service" in result:
        service = str(result["chore_overdue_extra_service"] or "").strip()
        if service and not vol.Match(r"^(notify\.)?[a-z0-9_]+$")(service):
            raise vol.Invalid("Invalid chore overdue notify service")
        result["chore_overdue_extra_service"] = service.removeprefix("notify.")
    if "daily_agenda_time" in result:
        value = str(result["daily_agenda_time"] or "").strip()
        if value and not vol.Match(r"^([01]\d|2[0-3]):[0-5]\d$")(value):
            raise vol.Invalid("Invalid daily agenda time")
        result["daily_agenda_time"] = value
    if "floating_navigation" in result:
        result["floating_navigation"] = bool(result["floating_navigation"])
    if "chores_paused" in result:
        result["chores_paused"] = bool(result["chores_paused"])
    if "chore_completion_sound_enabled" in result:
        result["chore_completion_sound_enabled"] = bool(result["chore_completion_sound_enabled"])
    if "chore_completion_sound_data" in result:
        value = str(result["chore_completion_sound_data"] or "").strip()
        if value:
            if not value.startswith("data:audio/mpeg;base64,"):
                raise vol.Invalid("Completion sound must be an MP3 data URL")
            if len(value) > 2100000:
                raise vol.Invalid("Completion sound is too large")
        result["chore_completion_sound_data"] = value
    if "chore_dayparts" in result:
        dayparts = result["chore_dayparts"] or {}
        if not isinstance(dayparts, dict):
            raise vol.Invalid("Invalid chore_dayparts")
        time_re = vol.Match(r"^([01]\d|2[0-3]):[0-5]\d$")
        cleaned: dict = {}
        for key in ("morning", "afternoon", "evening"):
            entry = dayparts.get(key) or {}
            start = str(entry.get("start", "")).strip()
            end = str(entry.get("end", "")).strip()
            if start:
                time_re(start)
            if end:
                time_re(end)
            cleaned[key] = {"start": start, "end": end}
        result["chore_dayparts"] = cleaned
    for key in ("meal_slots", "stores"):
        if key in result:
            result[key] = [str(value).strip() for value in result[key] if str(value).strip()]
            if key == "meal_slots" and not result[key]:
                raise vol.Invalid("At least one meal slot is required")
    if "language" in result:
        result["language"] = str(result["language"])[:16]
    return result


def _public_payload(resource: str, data: dict, user, settings: dict) -> dict:
    """Filter private records. Config-entry credentials never enter stores."""
    if resource == "settings":
        # Calendar URLs and credentials live exclusively in config entries.
        result = {key: data.get(key) for key in SETTING_KEYS}
        result["current_user"] = {
            "person_id": (person_for(user, settings) or {}).get("id"),
            "capabilities": capabilities_for(user, settings),
        }
        return result
    result = {}
    for key, value in data.items():
        if isinstance(value, list):
            result[key] = [
                _sanitize_item(resource, item) for item in value
                if not isinstance(item, dict)
                or _can_view(user, resource, settings, item)
            ]
        else:
            result[key] = value
    return result


def _can_view(user, resource: str, settings: dict, item: dict, people=None) -> bool:
    if not can_view(user, settings, people):
        return False
    return item.get("shared", True) or owns_item(user, item, settings, people) or getattr(user, "is_admin", False)


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/list",
    vol.Required("resource"): _RESOURCE,
})
@websocket_api.async_response
async def ws_list(hass, connection, msg):
    manager = _manager(hass)
    resource = msg["resource"]
    if not can_view(_user(connection), _settings(manager), _people(manager)):
        raise vol.Invalid("User is not linked to a family person")
    if resource == "people" and _sync_pictures(hass, _people(manager).get("items", [])):
        await manager["people"].async_save()
    data = manager[resource].data
    if resource == "calendar":
        data = {key: value for key, value in data.items() if key != "ha_details"}
        data["items"] = manager.events
        data["sources"] = [*data.get("sources", []), *manager.ha_calendars.sources()]
    if resource == "groceries":
        data = {key: value for key, value in data.items() if key != "offer_words"}
    connection.send_result(
        msg["id"],
        _public_payload(resource, data, _user(connection), {
            **_settings(manager), "people": _people(manager).get("items", [])
        }),
    )


async def _mutate(hass, connection, msg, operation):
    manager = _manager(hass)
    resource = msg["resource"]
    if resource == "settings":
        connection.send_error(msg["id"], "invalid_resource", "Use the settings command")
        return
    collection = _collection(resource, msg.get("collection"))
    if collection is None:
        connection.send_error(msg["id"], "invalid_collection", "Invalid collection")
        return
    # meal_plans is a migration alias; all new writes target meal_slots.
    if resource == "groceries" and collection == "meal_plans":
        collection = "meal_slots"
    items = manager[resource].data.setdefault(collection, [])
    user = _user(connection)
    settings = _settings(manager)
    people = _people(manager)
    person = _person(manager, user)
    if not can_view(user, settings, people):
        raise vol.Invalid("User is not linked to a family person")
    capability = {
        "people": "manage_people",
        "calendar": "manage_calendar_all",
        "groceries": "manage_meal_plan" if collection in {"meal_slots", "meal_plans"} else "manage_groceries",
        "chores": "manage_chores",
        "recipes": "manage_recipes",
        "contacts": "manage_contacts",
    }[resource]
    is_recipe = resource == "recipes" and collection == "items"
    stale_images: list = []
    if operation == "create":
        if resource == "calendar" and collection == "items":
            caps = capabilities_for(user, settings, people)
            if not caps["manage_calendar_all"]:
                check_capability(user, resource, "manage_calendar_own", settings, people=people)
                assigned = msg["item"].get("person_ids", [])
                if assigned and any(value != person["id"] for value in assigned):
                    raise vol.Invalid("Cannot assign an event to another person")
        else:
            check_capability(user, resource, capability, settings, people=people)
        item = {key: value for key, value in msg["item"].items() if key not in _SERVER_ONLY}
        item["id"] = item.get("id") or uuid4().hex
        item["creator_id"] = person["id"] if person else user.id
        if is_recipe and is_remote(item.get("image")):
            try:
                item["image"] = await async_store_recipe_image(hass, item["image"])
            except RecipeImageError as err:
                connection.send_error(msg["id"], "image_failed", str(err))
                return
        if resource == "people":
            item["role"] = item.get("role") if item.get("role") in ("parent_admin", "parent", "child") else "child"
            item["user_id"] = item.get("user_id") or item.pop("ha_user_id", None)
            item["profile_picture"] = item.get("profile_picture") or item.pop("avatar_url", None)
            item["sync_picture"] = bool(item.get("sync_picture")) and bool(item.get("user_id"))
            if item["sync_picture"]:
                item["profile_picture"] = _ha_user_pictures(hass).get(item["user_id"]) or item["profile_picture"]
            item["notify_service"] = _clean_notify_service(item.get("notify_service"))
            item["permissions"] = {
                key: value for key, value in item.get("permissions", {}).items()
                if key in capabilities_for(user, settings, people) and isinstance(value, bool)
            }
            pin = str(item.pop("pin", "") or "").strip()
            if pin:
                if not pin.isdigit() or len(pin) < 4 or len(pin) > 8:
                    raise vol.Invalid("PIN must be 4 to 8 digits")
                item["pin_hash"] = _hash_pin(pin)
            if item.get("user_id") and any(
                existing.get("user_id") == item["user_id"] for existing in items
            ):
                raise vol.Invalid("Home Assistant user is already linked")
        if resource == "groceries" and collection == "items":
            target_list = next(
                (value for value in manager["groceries"].data.get("lists", []) if value["id"] == item.get("list_id")),
                None,
            )
            item, _ = merge_grocery_item(items, item, (target_list or {}).get("list_type", "groceries"))
        elif resource == "groceries" and collection == "lists":
            if item.get("list_type") not in _LIST_TYPES:
                item["list_type"] = "groceries"
            item["offers"] = item.get("offers") is True
            items.append(item)
        else:
            items.append(item)
    else:
        index = next((i for i, item in enumerate(items) if item.get("id") == msg["item_id"]), None)
        if index is None:
            connection.send_error(msg["id"], "not_found", "Item not found")
            return
        item = items[index]
        if resource == "calendar" and collection == "items":
            caps = capabilities_for(user, settings, people)
            if not caps["manage_calendar_all"]:
                check_capability(
                    user, resource, "manage_calendar_own", settings, item, people
                )
        else:
            check_capability(user, resource, capability, settings, item, people)
        if operation == "update":
            patch = {key: value for key, value in msg["item"].items() if key not in {"id", "creator_id", *_SERVER_ONLY}}
            if resource == "calendar" and collection == "items":
                assigned = patch.get("person_ids", item.get("person_ids", []))
                if not capabilities_for(user, settings, people)["manage_calendar_all"]:
                    if any(value != person["id"] for value in assigned):
                        raise vol.Invalid("Cannot assign an event to another person")
            if resource == "people":
                patch.pop("ha_user_id", None)
                if "notify_service" in patch:
                    patch["notify_service"] = _clean_notify_service(patch["notify_service"])
                if "role" in patch and patch["role"] not in ("parent_admin", "parent", "child"):
                    raise vol.Invalid("Invalid role")
                if "permissions" in patch:
                    patch["permissions"] = {
                        key: value for key, value in patch["permissions"].items()
                        if key in capabilities_for(user, settings, people) and isinstance(value, bool)
                    }
                pin = str(patch.pop("pin", "") or "").strip()
                if pin:
                    if not pin.isdigit() or len(pin) < 4 or len(pin) > 8:
                        raise vol.Invalid("PIN must be 4 to 8 digits")
                    patch["pin_hash"] = _hash_pin(pin)
                if patch.get("clear_pin"):
                    patch["pin_hash"] = None
                patch.pop("clear_pin", None)
                if patch.get("user_id") and any(
                    existing is not item and existing.get("user_id") == patch["user_id"]
                    for existing in items
                ):
                    raise vol.Invalid("Home Assistant user is already linked")
                if "sync_picture" in patch or "user_id" in patch:
                    user_id = patch.get("user_id", item.get("user_id"))
                    patch["sync_picture"] = bool(patch.get("sync_picture", item.get("sync_picture"))) and bool(user_id)
                    if patch["sync_picture"]:
                        picture = _ha_user_pictures(hass).get(user_id)
                        if picture:
                            patch["profile_picture"] = picture
            if collection == "meal_slots" and any(
                key in patch and patch[key] != item.get(key) for key in ("recipe_id", "servings")
            ):
                # Its ingredients changed, so they are not on the list yet.
                patch["on_list"] = None
            if resource == "groceries" and collection == "items" and patch.get("aisle"):
                name = str(patch.get("name", item.get("name", ""))).strip().casefold()
                manager["groceries"].data.setdefault("aisle_memory", {})[name] = str(patch["aisle"])[:40]
            if resource == "groceries" and collection == "lists" and "offers" in patch:
                patch["offers"] = patch["offers"] is True
            if resource == "recipes" and collection == "categories" and "parent_id" in patch:
                parent_id = patch["parent_id"]
                seen = {item["id"]}
                while parent_id:
                    if parent_id in seen:
                        raise vol.Invalid("A category cannot be moved below itself")
                    seen.add(parent_id)
                    parent = next((value for value in items if value.get("id") == parent_id), None)
                    if parent is None:
                        raise vol.Invalid("Parent category not found")
                    parent_id = parent.get("parent_id")
            if is_recipe and "image" in patch:
                if is_remote(patch["image"]):
                    try:
                        patch["image"] = await async_store_recipe_image(hass, patch["image"])
                    except RecipeImageError as err:
                        connection.send_error(msg["id"], "image_failed", str(err))
                        return
                    if not any(value is item for value in items):
                        # The recipe was deleted while its image was downloading.
                        await _async_remove_unused_images(hass, manager, [patch["image"]])
                        connection.send_error(msg["id"], "not_found", "Item not found")
                        return
                if patch["image"] != item.get("image"):
                    stale_images.append(item.get("image"))
            item.update(patch)
        else:
            item = items.pop(index)
            if is_recipe:
                stale_images.append(item.get("image"))
            if resource == "recipes" and collection == "categories":
                for child in items:
                    if child.get("parent_id") == item["id"]:
                        child["parent_id"] = item.get("parent_id")
                for recipe in manager["recipes"].data.get("items", []):
                    recipe["category_ids"] = [
                        value for value in recipe.get("category_ids", []) if value != item["id"]
                    ]
            if resource == "calendar" and collection == "categories":
                for event in manager["calendar"].data.get("items", []):
                    if event.get("category") == item["id"]:
                        event["category"] = None
            if resource == "groceries" and collection == "lists":
                if item["id"] == "default":
                    items.insert(index, item)
                    raise vol.Invalid("The default groceries list cannot be deleted")
                manager["groceries"].data["items"] = [
                    value for value in manager["groceries"].data.get("items", [])
                    if value.get("list_id") != item["id"]
                ]
    await manager[resource].async_save()
    if stale_images:
        await _async_remove_unused_images(hass, manager, stale_images)
    hass.bus.async_fire(EVENT_UPDATED, {
        "resource": resource, "collection": collection, "operation": operation,
        "item": _sanitize_item(resource, item),
    })
    connection.send_result(msg["id"], _sanitize_item(resource, item))


_CREATE = {
    vol.Required("type"): f"{DOMAIN}/create", vol.Required("resource"): _RESOURCE,
    vol.Required("item"): dict, vol.Optional("collection"): str,
}
_UPDATE = {
    vol.Required("type"): f"{DOMAIN}/update", vol.Required("resource"): _RESOURCE,
    vol.Required("item_id"): str, vol.Required("item"): dict, vol.Optional("collection"): str,
}
_DELETE = {
    vol.Required("type"): f"{DOMAIN}/delete", vol.Required("resource"): _RESOURCE,
    vol.Required("item_id"): str, vol.Optional("collection"): str,
}


@websocket_api.websocket_command(_CREATE)
@websocket_api.async_response
async def ws_create(hass, connection, msg):
    await _mutate(hass, connection, msg, "create")


@websocket_api.websocket_command(_UPDATE)
@websocket_api.async_response
async def ws_update(hass, connection, msg):
    await _mutate(hass, connection, msg, "update")


@websocket_api.websocket_command(_DELETE)
@websocket_api.async_response
async def ws_delete(hass, connection, msg):
    await _mutate(hass, connection, msg, "delete")


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/clear_checked_groceries",
    vol.Required("list_id"): str,
})
@websocket_api.async_response
async def ws_clear_checked_groceries(hass, connection, msg):
    """Permanently remove checked items from one shopping list."""
    manager = _manager(hass)
    user, settings, people = _user(connection), _settings(manager), _people(manager)
    check_capability(user, "groceries", "manage_groceries", settings, people=people)
    grocery_list = next(
        (value for value in manager["groceries"].data.get("lists", []) if value.get("id") == msg["list_id"]),
        None,
    )
    if grocery_list is None or grocery_list.get("list_type", "groceries") == "todo":
        raise vol.Invalid("Shopping list not found")
    items = manager["groceries"].data.get("items", [])
    manager["groceries"].data["items"] = [
        item for item in items if not (item.get("list_id", "default") == msg["list_id"] and item.get("checked"))
    ]
    await manager["groceries"].async_save()
    hass.bus.async_fire(EVENT_UPDATED, {"resource": "groceries", "collection": "items", "operation": "clear_checked"})
    connection.send_result(msg["id"], {"removed": len(items) - len(manager["groceries"].data["items"])})


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/recipe_to_groceries",
    vol.Required("recipe_id"): str,
    vol.Required("servings"): vol.Coerce(float),
    vol.Required("list_id"): str,
    vol.Optional("selected"): [vol.Coerce(int)],
    vol.Optional("routes", default={}): dict,
})
@websocket_api.async_response
async def ws_recipe_to_groceries(hass, connection, msg):
    manager = _manager(hass)
    settings = _settings(manager)
    check_capability(
        _user(connection), "groceries", "manage_groceries", settings,
        people=_people(manager),
    )
    recipe = next(
        (item for item in manager["recipes"].data["items"] if item.get("id") == msg["recipe_id"]),
        None,
    )
    if recipe is None or not _can_view(_user(connection), "recipes", settings, recipe, _people(manager)):
        connection.send_error(msg["id"], "not_found", "Recipe not found")
        return
    destination = next(
        (item for item in manager["groceries"].data["lists"] if item.get("id") == msg["list_id"]),
        None,
    )
    if destination is None or destination.get("list_type", "groceries") != "groceries":
        connection.send_error(msg["id"], "not_found", "Grocery list not found")
        return
    added = []
    routes = msg.get("routes", {})
    selected_indices = msg.get("selected")
    original_indices = selected_indices if selected_indices is not None else list(
        range(len(recipe.get("ingredients", [])))
    )
    for generated_index, item in enumerate(recipe_items(
        recipe, msg["servings"], msg.get("selected"), msg["list_id"],
        (_person(manager, _user(connection)) or {}).get("id"), settings.get("recipe_unit_system", "metric"),
    )):
        original_index = original_indices[generated_index]
        routed_list = routes.get(
            str(original_index), routes.get(original_index, item["list_id"])
        )
        if not any(
            value.get("id") == routed_list and value.get("list_type", "groceries") == "groceries"
            for value in manager["groceries"].data["lists"]
        ):
            routed_list = msg["list_id"]
        item["list_id"] = routed_list
        item["id"] = uuid4().hex
        routed_destination = next(
            value for value in manager["groceries"].data["lists"] if value["id"] == routed_list
        )
        item["store"] = item.get("store") or routed_destination.get("store", "")
        merged, _ = merge_grocery_item(manager["groceries"].data["items"], item)
        added.append(merged)
    await manager["groceries"].async_save()
    hass.bus.async_fire(EVENT_UPDATED, {
        "resource": "groceries", "collection": "items", "operation": "recipe_add"
    })
    connection.send_result(msg["id"], added)


def _shopping_list(manager, list_id: str) -> dict | None:
    return next((
        value for value in manager["groceries"].data.get("lists", [])
        if value.get("id") == list_id and value.get("list_type", "groceries") != "todo"
    ), None)


async def _groceries_added(hass, manager) -> None:
    await manager["groceries"].async_save()
    hass.bus.async_fire(EVENT_UPDATED, {"resource": "groceries", "collection": "items", "operation": "recipe_add"})


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/meals_to_groceries",
    vol.Required("meal_ids"): [str],
    vol.Required("list_id"): str,
})
@websocket_api.async_response
async def ws_meals_to_groceries(hass, connection, msg):
    """Put the ingredients of several planned meals on one list."""
    manager = _manager(hass)
    user, settings, people = _user(connection), _settings(manager), _people(manager)
    check_capability(user, "groceries", "manage_groceries", settings, people=people)
    groceries = manager["groceries"].data
    if (destination := _shopping_list(manager, msg["list_id"])) is None:
        connection.send_error(msg["id"], "not_found", "Grocery list not found")
        return
    recipes = {value.get("id"): value for value in manager["recipes"].data.get("items", [])}
    meals = added = 0
    for meal in groceries.get("meal_slots", []):
        recipe = recipes.get(meal.get("recipe_id"))
        if meal.get("id") not in msg["meal_ids"] or recipe is None or not _can_view(user, "recipes", settings, recipe, people):
            continue
        for item in recipe_items(
            recipe, float(meal.get("servings") or recipe.get("servings") or 1), None, destination["id"],
            (_person(manager, user) or {}).get("id"), settings.get("recipe_unit_system", "metric"),
        ):
            item.update(id=uuid4().hex, list_id=destination["id"], store=item.get("store") or destination.get("store", ""))
            merge_grocery_item(groceries["items"], item)
            added += 1
        meal["on_list"] = local_now().date().isoformat()
        meals += 1
    await _groceries_added(hass, manager)
    connection.send_result(msg["id"], {"meals": meals, "ingredients": added})


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/staples_to_groceries",
    vol.Required("staple_ids"): [str],
    vol.Required("list_id"): str,
})
@websocket_api.async_response
async def ws_staples_to_groceries(hass, connection, msg):
    """Put the chosen regular groceries on a list, unless they are already on it."""
    manager = _manager(hass)
    user, settings, people = _user(connection), _settings(manager), _people(manager)
    check_capability(user, "groceries", "manage_groceries", settings, people=people)
    groceries = manager["groceries"].data
    if (destination := _shopping_list(manager, msg["list_id"])) is None:
        connection.send_error(msg["id"], "not_found", "Grocery list not found")
        return
    open_names = {
        value.get("name", "").strip().casefold() for value in groceries["items"]
        if value.get("list_id", "default") == destination["id"] and not value.get("checked")
    }
    added = 0
    for staple in groceries.get("staples", []):
        if staple.get("id") in msg["staple_ids"] and staple.get("name", "").strip().casefold() not in open_names:
            groceries["items"].append({
                "id": uuid4().hex, "name": staple.get("name", ""), "quantity": staple.get("quantity") or 1,
                "unit": staple.get("unit", ""), "checked": False, "category": "Other", "list_id": destination["id"],
                "store": destination.get("store", ""), "shared": True, "creator_id": (_person(manager, user) or {}).get("id"),
            })
            added += 1
    await _groceries_added(hass, manager)
    connection.send_result(msg["id"], {"added": added})


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/complete_chore",
    vol.Required("chore_id"): str,
    vol.Optional("person_id"): str,
    vol.Optional("target", default="savings"): str,
})
@websocket_api.async_response
async def ws_complete_chore(hass, connection, msg):
    manager = _manager(hass)
    chore = next(
        (value for value in manager["chores"].data["items"] if value.get("id") == msg["chore_id"]),
        None,
    )
    if chore is None:
        connection.send_error(msg["id"], "not_found", "Chore not found")
        return
    try:
        completion = complete_chore(
            chore, manager["chores"].data, _settings(manager), _people(manager), _user(connection),
            msg.get("person_id"), msg.get("target") or "savings", require_person=True,
        )
    except ChoreError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    await manager["chores"].async_save()
    hass.bus.async_fire(EVENT_UPDATED, {
        "resource": "chores", "collection": "completions",
        "operation": "create", "item": completion,
    })
    connection.send_result(msg["id"], completion)


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/uncomplete_chore",
    vol.Required("chore_id"): str,
    vol.Optional("day"): str,
})
@websocket_api.async_response
async def ws_uncomplete_chore(hass, connection, msg):
    manager = _manager(hass)
    chore = next(
        (value for value in manager["chores"].data["items"] if value.get("id") == msg["chore_id"]),
        None,
    )
    if chore is None:
        connection.send_error(msg["id"], "not_found", "Chore not found")
        return
    settings, people = _settings(manager), _people(manager)
    caps = capabilities_for(_user(connection), settings, people)
    if not caps["complete_any_chore"]:
        check_capability(
            _user(connection), "chores", "complete_own_chores", settings, chore, people
        )
    day = msg.get("day") or local_now().date().isoformat()
    completions = manager["chores"].data.setdefault("completions", [])
    matching = [
        value for value in completions
        if value.get("chore_id") == chore["id"]
        and not value.get("adjustment")
        and local_day(value.get("completed_at", "")) == day
    ]
    if not matching:
        connection.send_error(msg["id"], "not_found", "No completion found for that day")
        return
    removed = max(matching, key=lambda value: value.get("completed_at", ""))
    completions.remove(removed)
    chore["completed"] = [
        value for value in chore.get("completed", []) if value != removed.get("completed_at")
    ]
    await manager["chores"].async_save()
    hass.bus.async_fire(EVENT_UPDATED, {
        "resource": "chores", "collection": "completions",
        "operation": "delete", "item": removed,
    })
    connection.send_result(msg["id"], removed)


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/adjust_points",
    vol.Required("person_id"): str,
    vol.Required("points"): vol.Coerce(int),
    vol.Optional("note", default=""): str,
})
@websocket_api.async_response
async def ws_adjust_points(hass, connection, msg):
    manager = _manager(hass)
    check_capability(
        _user(connection), "chores", "manage_chores", _settings(manager),
        people=_people(manager),
    )
    adjustment = {
        "id": uuid4().hex, "chore_id": "", "person_id": msg["person_id"],
        "completed_at": datetime.now(timezone.utc).isoformat(),
        "points": msg["points"], "note": msg["note"], "adjustment": True,
    }
    manager["chores"].data.setdefault("completions", []).append(adjustment)
    await manager["chores"].async_save()
    hass.bus.async_fire(EVENT_UPDATED, {
        "resource": "chores", "collection": "completions",
        "operation": "adjust", "item": adjustment,
    })
    connection.send_result(msg["id"], adjustment)


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/buy_reward",
    vol.Required("reward_id"): str,
    vol.Required("person_id"): str,
})
@websocket_api.async_response
async def ws_buy_reward(hass, connection, msg):
    manager = _manager(hass)
    settings, people = _settings(manager), _people(manager)
    if not can_view(_user(connection), settings, people):
        raise vol.Invalid("User is not linked to a family person")
    reward = next(
        (value for value in manager["chores"].data.get("rewards", []) if value.get("id") == msg["reward_id"]),
        None,
    )
    if reward is None:
        connection.send_error(msg["id"], "not_found", "Reward not found")
        return
    person = next(
        (value for value in people.get("items", []) if value.get("id") == msg["person_id"]),
        None,
    )
    if person is None:
        connection.send_error(msg["id"], "not_found", "Person not found")
        return
    user = _user(connection)
    own = _person(manager, user)
    if not capabilities_for(user, settings, people)["manage_chores"] and (own or {}).get("id") != person["id"]:
        connection.send_error(msg["id"], "not_own_coins", "You can only spend your own coins")
        return
    cost_coins = max(0, int(reward.get("coins", 0)))
    cost_points = cost_coins * 5
    total_points = sum(
        int(value.get("points", 0))
        for value in manager["chores"].data.get("completions", [])
        if value.get("person_id") == msg["person_id"]
    )
    if total_points < cost_points:
        connection.send_error(msg["id"], "insufficient_points", "Not enough coins for this reward")
        return
    purchase = {
        "id": uuid4().hex, "chore_id": "", "person_id": msg["person_id"],
        "completed_at": datetime.now(timezone.utc).isoformat(),
        "points": -cost_points, "note": reward.get("name", ""),
        "adjustment": True, "reward_id": reward["id"],
    }
    manager["chores"].data.setdefault("completions", []).append(purchase)
    await manager["chores"].async_save()
    hass.bus.async_fire(EVENT_UPDATED, {
        "resource": "chores", "collection": "completions",
        "operation": "purchase", "item": purchase,
    })
    connection.send_result(msg["id"], purchase)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(hass, connection, msg):
    manager = _manager(hass)
    if not can_view(_user(connection), _settings(manager), _people(manager)):
        raise vol.Invalid("User is not linked to a family person")

    @callback
    def forward(event):
        # Only announce what changed. Clients reload through the list command, which
        # applies permissions; the changed item may be private to someone else.
        connection.send_event(msg["id"], {
            key: event.data[key] for key in ("resource", "collection", "operation") if key in event.data
        })

    connection.subscriptions[msg["id"]] = hass.bus.async_listen(EVENT_UPDATED, forward)
    connection.send_result(msg["id"])


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/settings", vol.Required("settings"): dict,
})
@websocket_api.async_response
async def ws_settings(hass, connection, msg):
    manager = _manager(hass)
    check_capability(
        _user(connection), "settings", "manage_settings", _settings(manager),
        people=_people(manager),
    )
    settings = _validate_settings(msg["settings"])
    manager["settings"].data.update(settings)
    await manager["settings"].async_save()
    if "ha_calendars" in settings:
        await manager.ha_calendars.async_configure()
    hass.bus.async_fire(EVENT_UPDATED, {"resource": "settings", "operation": "update"})
    connection.send_result(
        msg["id"], _public_payload("settings", manager["settings"].data, _user(connection), {
            **_settings(manager), "people": _people(manager).get("items", [])
        })
    )


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/verify_pin",
    vol.Required("person_id"): str,
    vol.Required("pin"): str,
})
@websocket_api.async_response
async def ws_verify_pin(hass, connection, msg):
    manager = _manager(hass)
    settings = _settings(manager)
    people = _people(manager)
    if not can_view(_user(connection), settings, people):
        raise vol.Invalid("User is not linked to a family person")
    person = next((item for item in people.get("items", []) if item.get("id") == msg["person_id"]), None)
    if person is None:
        connection.send_error(msg["id"], "not_found", "Family member not found")
        return
    pin_hash = person.get("pin_hash")
    if not pin_hash:
        connection.send_error(msg["id"], "pin_not_set", "This family member has no PIN yet")
        return
    guard = hass.data[DOMAIN].setdefault("pin_guard", PinGuard())
    attempt = (connection.user.id, person["id"])
    if wait := guard.wait_seconds(attempt):
        connection.send_error(
            msg["id"], "pin_locked", f"Too many incorrect PIN attempts. Minutes to wait: {-(-wait // 60)}"
        )
        return
    guard.start_attempt(attempt)
    if not await hass.async_add_executor_job(_verify_pin, pin_hash, msg["pin"]):
        connection.send_error(msg["id"], "invalid_pin", "Incorrect PIN")
        return
    guard.succeeded(attempt)
    key = id(connection)
    _PIN_SESSIONS[key] = person["id"]

    @callback
    def forget():
        _PIN_SESSIONS.pop(key, None)

    connection.subscriptions[msg["id"]] = forget
    connection.send_result(msg["id"], {
        "person_id": person["id"],
        "name": person.get("name", ""),
        "role": person.get("role", "child"),
        "capabilities": _person_capabilities(person),
    })


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/lock_pin"})
@callback
def ws_lock_pin(hass, connection, msg):
    """End the PIN session, so this connection has its own user's rights again."""
    _PIN_SESSIONS.pop(id(connection), None)
    connection.send_result(msg["id"])


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/import_recipe",
    vol.Required("url"): vol.All(str, vol.Match(r"^https?://")),
})
@websocket_api.async_response
async def ws_import_recipe(hass, connection, msg):
    manager = _manager(hass)
    check_capability(
        _user(connection), "recipes", "manage_recipes", _settings(manager),
        people=_people(manager),
    )
    try:
        async with asyncio.timeout(20):
            response = await async_get_clientsession(hass).get(
                msg["url"], headers={"User-Agent": "Mozilla/5.0 (compatible; FamilyOrganizer/1.0)"}
            )
            response.raise_for_status()
            body = await response.text(errors="replace")
    except (asyncio.TimeoutError, aiohttp.ClientError) as err:
        connection.send_error(msg["id"], "fetch_failed", f"Could not download the page: {err}")
        return
    recipe = recipe_from_html(body, msg["url"])
    if recipe is None:
        connection.send_error(
            msg["id"], "no_recipe", "No recipe data was found on that page. Try copying it in manually."
        )
        return
    connection.send_result(msg["id"], recipe)


def _check_event_people(user, settings, people, assigned, item=None) -> str | None:
    """Require calendar rights for these people and return the acting person's ID."""
    person = person_for(user, settings, people)
    if not capabilities_for(user, settings, people)["manage_calendar_all"]:
        check_capability(user, "calendar", "manage_calendar_own", settings, item, people)
        if any(value != (person or {}).get("id") for value in assigned):
            raise vol.Invalid("Cannot assign an event to another person")
    return (person or {}).get("id") or user.id


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/change_occurrence",
    vol.Required("event_id"): str,
    vol.Required("start"): str,
    # The changed event, or nothing to only remove this occurrence.
    vol.Optional("item"): dict,
})
@websocket_api.async_response
async def ws_change_occurrence(hass, connection, msg):
    """Change or remove one occurrence of a repeating event; the rest of the series stays."""
    manager = _manager(hass)
    user, settings, people = _user(connection), _settings(manager), _people(manager)
    items = manager["calendar"].data.setdefault("items", [])
    series = next((value for value in items if value.get("id") == msg["event_id"]), None)
    if series is None or series.get("external_id") or not _can_view(user, "calendar", settings, series, people):
        connection.send_error(msg["id"], "not_found", "Event not found")
        return
    patch = {key: value for key, value in (msg.get("item") or {}).items() if key not in {"id", "creator_id"}}
    creator_id = _check_event_people(
        user, settings, people, patch.get("person_ids", series.get("person_ids") or []), series
    )
    try:
        exclude_occurrence(series, msg["start"])
    except ValueError as err:
        connection.send_error(msg["id"], "not_found", str(err))
        return
    result = None
    if patch:
        result = {
            **{key: value for key, value in series.items() if key not in {"exdates", "recurrence"}}, **patch,
            "id": uuid4().hex, "recurrence": None, "creator_id": series.get("creator_id") or creator_id,
            "series_id": series["id"],
        }
        items.append(result)
    await manager["calendar"].async_save()
    hass.bus.async_fire(EVENT_UPDATED, {"resource": "calendar", "collection": "items", "operation": "update"})
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/travel_time", vol.Required("item"): dict})
@websocket_api.async_response
async def ws_travel_time(hass, connection, msg):
    """Try out the travel time of an event that is being edited."""
    manager = _manager(hass)
    settings = _settings(manager)
    check_capability(
        _user(connection), "calendar", "manage_calendar_own", settings, people=_people(manager),
    )
    travel = hass.data[DOMAIN]["travel"]
    try:
        minutes = travel.fixed_minutes(msg["item"])
        if minutes is None:
            minutes = await travel.async_route(msg["item"])
    except TravelError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], {"minutes": minutes, "preparation": preparation(msg["item"], settings)})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ai_entities"})
@callback
def ws_ai_entities(hass, connection, msg):
    """List the AI services that can look at a photo."""
    manager = _manager(hass)
    check_capability(
        _user(connection), "settings", "manage_settings", _settings(manager), people=_people(manager),
    )
    connection.send_result(msg["id"], ai_entities(hass))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/scan_photo", vol.Required("image"): str})
@websocket_api.async_response
async def ws_scan_photo(hass, connection, msg):
    """Propose events from a photo; nothing is added to the calendar yet."""
    manager = _manager(hass)
    settings = _settings(manager)
    check_capability(
        _user(connection), "calendar", "manage_calendar_own", settings, people=_people(manager),
    )
    try:
        connection.send_result(msg["id"], await async_scan(hass, msg["image"], settings))
    except ScanError as err:
        connection.send_error(msg["id"], err.code, str(err))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/offers"})
@websocket_api.async_response
async def ws_offers(hass, connection, msg):
    """Offers and spelling suggestions for the open items on the lists that ask for them."""
    manager = _manager(hass)
    user, settings, people = _user(connection), _settings(manager), _people(manager)
    lists = {
        value["id"] for value in manager["groceries"].data.get("lists", [])
        if _can_view(user, "groceries", settings, value, people)
    }
    connection.send_result(msg["id"], await hass.data[DOMAIN]["offers"].async_state([
        item for item in manager["groceries"].data.get("items", [])
        if item.get("list_id", "default") in lists and _can_view(user, "groceries", settings, item, people)
    ]))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/offer_stores"})
@websocket_api.async_response
async def ws_offer_stores(hass, connection, msg):
    """List the shops that can be chosen."""
    manager = _manager(hass)
    check_capability(
        _user(connection), "settings", "manage_settings", _settings(manager), people=_people(manager),
    )
    connection.send_result(msg["id"], await hass.data[DOMAIN]["offers"].async_stores())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/offer_choice",
    vol.Required("item_id"): str,
    vol.Required("suggestion"): vol.All(str, vol.Length(min=1, max=120)),
    vol.Required("accept"): bool,
})
@websocket_api.async_response
async def ws_offer_choice(hass, connection, msg):
    """Use or refuse a spelling suggestion; both are remembered."""
    manager = _manager(hass)
    user, settings, people = _user(connection), _settings(manager), _people(manager)
    item = next((value for value in manager["groceries"].data.get("items", []) if value.get("id") == msg["item_id"]), None)
    if item is None or not _can_view(user, "groceries", settings, item, people):
        connection.send_error(msg["id"], "not_found", "Item not found")
        return
    check_capability(user, "groceries", "manage_groceries", settings, item, people)
    try:
        await hass.data[DOMAIN]["offers"].async_choose(item, msg["suggestion"], msg["accept"])
    except OfferError as err:
        connection.send_error(msg["id"], "changed", str(err))
        return
    connection.send_result(msg["id"], _sanitize_item("groceries", item))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/restock"})
@callback
def ws_restock(hass, connection, msg):
    """What is probably running out. Only things from lists that everyone may see are in it."""
    _manager(hass)
    connection.send_result(msg["id"], hass.data[DOMAIN]["restock"].state())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/restock_choice",
    vol.Required("key"): vol.All(str, vol.Length(min=1, max=200)),
    vol.Required("action"): vol.In(("add", "enough", "never", "again")),
})
@websocket_api.async_response
async def ws_restock_choice(hass, connection, msg):
    """Put it on the list, ask again later, or never."""
    manager = _manager(hass)
    user, people = _user(connection), _people(manager)
    check_capability(user, "groceries", "manage_groceries", _settings(manager), people=people)
    if not await hass.data[DOMAIN]["restock"].async_choose(msg["key"], msg["action"], (_person(manager, user) or {}).get("id") or user.id):
        connection.send_error(msg["id"], "not_found", "Item not found")
        return
    connection.send_result(msg["id"], hass.data[DOMAIN]["restock"].state())


# ---- What was bought, and Albert Heijn as the first shop that tells it

def _check_finances(hass, connection, capability="view_finances"):
    manager = _manager(hass)
    user = _user(connection)
    check_capability(user, "settings", "view_finances", _settings(manager), people=_people(manager))
    if capability != "view_finances":
        check_capability(user, "settings", capability, _settings(manager), people=_people(manager))
    return user


def _page_open(hass, connection) -> bool:
    """Who is signed in as an administrator of Home Assistant needs no code for the page. Those of people still count.

    This looks at the Home Assistant account itself: a PIN of a parent on a shared screen does not make it one of an administrator.
    """
    return bool(connection.user.is_admin) or hass.data[DOMAIN]["finance_access"].is_open(id(connection), "page")


def _finance_open(hass, connection, msg) -> bool:
    """A code in front of the page about money is also in front of the receipts."""
    if _page_open(hass, connection):
        return True
    connection.send_error(msg["id"], "finance_locked", "Locked")
    return False


def _ah_state(hass, connection):
    """The state, with the login page only for who can use it."""
    manager = _manager(hass)
    manage = capabilities_for(_user(connection), _settings(manager), _people(manager))["manage_settings"]
    return {**hass.data[DOMAIN]["albert_heijn"].state(), **({"login_url": LOGIN_URL} if manage else {})}


async def _ah_try(connection, msg, work):
    """Answer with the result, or with a reason that the page can explain."""
    try:
        connection.send_result(msg["id"], await work)
    except AhError as err:
        code = "ah_login" if isinstance(err, AhLoginError) else "ah_blocked" if isinstance(err, AhBlockedError) else "ah_error"
        connection.send_error(msg["id"], code, str(err))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ah_state"})
@callback
def ws_ah_state(hass, connection, msg):
    _check_finances(hass, connection)
    connection.send_result(msg["id"], _ah_state(hass, connection))


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/ah_connect", vol.Required("code"): vol.All(str, vol.Length(min=4, max=20000)),
})
@websocket_api.async_response
async def ws_ah_connect(hass, connection, msg):
    """Sign in with the code from the login page of Albert Heijn. The password never comes here."""
    _check_finances(hass, connection, "manage_settings")

    async def work():
        await hass.data[DOMAIN]["albert_heijn"].async_connect(msg["code"])
        return _ah_state(hass, connection)

    await _ah_try(connection, msg, work())


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ah_disconnect", vol.Required("forget"): bool})
@websocket_api.async_response
async def ws_ah_disconnect(hass, connection, msg):
    _check_finances(hass, connection, "manage_settings")
    await hass.data[DOMAIN]["albert_heijn"].async_disconnect(msg["forget"])
    connection.send_result(msg["id"], _ah_state(hass, connection))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ah_sync"})
@callback
def ws_ah_sync(hass, connection, msg):
    _check_finances(hass, connection)
    started = hass.data[DOMAIN]["albert_heijn"].async_sync(by_hand=True)
    connection.send_result(msg["id"], {**_ah_state(hass, connection), "started": started})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ah_list"})
@websocket_api.async_response
async def ws_ah_list(hass, connection, msg):
    """The shopping list in the app of Albert Heijn."""
    _check_finances(hass, connection)
    await _ah_try(connection, msg, hass.data[DOMAIN]["albert_heijn"].async_list())


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ah_bonus"})
@websocket_api.async_response
async def ws_ah_bonus(hass, connection, msg):
    """The personal bonus, and the bonus on what was bought before."""
    _check_finances(hass, connection)
    await _ah_try(connection, msg, hass.data[DOMAIN]["albert_heijn"].async_bonus())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/ah_list_copy", vol.Required("list_id"): str, vol.Required("items"): vol.All([str], vol.Length(min=1, max=300)),
})
@websocket_api.async_response
async def ws_ah_list_copy(hass, connection, msg):
    """Put items of the list of Albert Heijn on a list of the family. The list of Albert Heijn stays as it is."""
    user = _check_finances(hass, connection, "manage_groceries")
    manager = _manager(hass)
    groceries = manager["groceries"].data
    target = next((value for value in groceries.get("lists", []) if value["id"] == msg["list_id"]), None)
    if target is None or target.get("list_type") == "todo" or not _can_view(user, "groceries", _settings(manager), target, _people(manager)):
        connection.send_error(msg["id"], "not_found", "List not found")
        return
    creator = (_person(manager, user) or {}).get("id") or user.id

    async def work():
        added = 0
        for item in await hass.data[DOMAIN]["albert_heijn"].async_list():
            if item["id"] in msg["items"]:
                merge_grocery_item(groceries["items"], {
                    "id": uuid4().hex, "name": item["name"], "quantity": item["quantity"], "unit": "", "checked": False, "category": "Other",
                    "list_id": target["id"], "store": target.get("store", ""), "creator_id": creator, "shared": target.get("shared", True),
                })
                added += 1
        await manager["groceries"].async_save()
        hass.bus.async_fire(EVENT_UPDATED, {"resource": "groceries", "collection": "items", "operation": "create"})
        return {"added": added}

    await _ah_try(connection, msg, work())


_DAY = vol.Match(r"^\d{4}-\d{2}-\d{2}$")


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/purchases", vol.Optional("since", default=""): vol.Any("", _DAY), vol.Optional("until", default=""): vol.Any("", _DAY),
    vol.Optional("search", default=""): vol.All(str, vol.Length(max=80)),
    vol.Optional("offset", default=0): vol.All(int, vol.Range(min=0)), vol.Optional("limit", default=100): vol.All(int, vol.Range(min=1, max=500)),
})
@callback
def ws_purchases(hass, connection, msg):
    """What was bought, newest first, and what was spent per month and per kind."""
    _check_finances(hass, connection)
    if not _finance_open(hass, connection, msg):
        return
    purchases = hass.data[DOMAIN]["purchases"]
    found = purchases.select(msg["since"], msg["until"], msg["search"].strip())
    connection.send_result(msg["id"], {
        "items": found[msg["offset"]:msg["offset"] + msg["limit"]], "count": len(found), "months": purchases.totals(msg["since"], msg["until"]),
    })


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/purchase", vol.Required("purchase_id"): str})
@callback
def ws_purchase(hass, connection, msg):
    """One purchase with everything on the receipt."""
    _check_finances(hass, connection)
    if not _finance_open(hass, connection, msg):
        return
    if (found := hass.data[DOMAIN]["purchases"].detail(msg["purchase_id"])) is None:
        connection.send_error(msg["id"], "not_found", "Purchase not found")
        return
    names, people = hass.data[DOMAIN]["finance_people"], {person["id"] for person in _everybody(hass)}
    lines = [{**line, "for": names.of_line(found["id"], index, line, people)} for index, line in enumerate(found["lines"])]
    connection.send_result(msg["id"], {**found, "lines": lines})


# ---- The money of the household, from Actual

def _check_money_editor(hass, connection):
    """Seeing what is spent is one thing. Changing it is for who may manage the settings as well."""
    return _check_finances(hass, connection, "manage_settings")


def _own_person(hass, connection):
    """The family member of this Home Assistant user. The PIN of a parent on another device does not count here."""
    return person_for(connection.user, _settings(_manager(hass)), _people(_manager(hass)))


def _finance_people(hass) -> list[dict]:
    """Who can have an account of their own: a family member with a Home Assistant user, who may see the page."""
    manager = _manager(hass)
    return [
        person for person in _people(manager).get("items", [])
        if person.get("user_id") and capabilities_for(SimpleNamespace(id=person["user_id"], is_admin=False), _settings(manager), _people(manager))["view_finances"]
    ]


def _everybody(hass) -> list[dict]:
    return _people(_manager(hass)).get("items", [])


def _may_manage(hass, connection) -> bool:
    manager = _manager(hass)
    return capabilities_for(_user(connection), _settings(manager), _people(manager))["manage_settings"]


def _money_parts(hass, connection) -> dict:
    """Which accounts belong together: those of the household, those of every person, and the ones that belong to nobody yet."""
    access, ledger, people = hass.data[DOMAIN]["finance_access"], hass.data[DOMAIN]["actual"].ledger, _everybody(hass)
    accounts, person = ledger.data["accounts"] if ledger else [], _own_person(hass, connection)
    views = {owner: access.accounts(accounts, owner, people) for owner in (FAMILY, *(value["id"] for value in people))}
    return {
        "views": {owner: ids for owner, ids in views.items() if ids or owner == FAMILY}, "nobody": access.accounts(accounts, None, people),
        "me": person["id"] if person else None,
    }


def _access_state(hass, connection, parts=None) -> dict:
    """Which locks there are and which are open, and whose accounts there are. Never a code."""
    access, parts = hass.data[DOMAIN]["finance_access"], parts or _money_parts(hass, connection)
    key, edit = id(connection), _may_manage(hass, connection)
    return {
        "page_code": access.has_code("page"), "page_open": _page_open(hass, connection), "page_digits": access.digits("page"), "me": parts["me"],
        "nobody": len(parts["nobody"]) if edit else 0, "admin": bool(connection.user.is_admin),
        "views": [
            {
                "id": person["id"], "name": person.get("name", ""), "mine": person["id"] == parts["me"], "mode": access.mode(person["id"]),
                "refusal": access.refusal(key, person["id"], parts["me"]), "digits": access.digits(person["id"]),
            }
            for person in _everybody(hass) if person["id"] in parts["views"]
        ],
    }


def _ledger(hass, connection, view=FAMILY):
    """The part of the ledger that this page may show now. Everything about money goes through here."""
    access, parts, people = hass.data[DOMAIN]["finance_access"], _money_parts(hass, connection), _everybody(hass)
    if not _page_open(hass, connection):
        raise AccessError("finance_locked")
    if view not in parts["views"]:
        raise AccessError("not_found")
    if view != FAMILY and (refusal := access.refusal(id(connection), view, parts["me"])):
        raise AccessError(refusal)
    ledger = hass.data[DOMAIN]["actual"].ledger
    return ledger and ledger.part(parts["views"][view], access.categories(ledger.data["categories"], view, people), view == FAMILY)


def _money_choice(hass, ledger) -> frozenset[str]:
    """The categories to choose from: the own ones, and as long as somebody has none those of the household."""
    return ledger.mine or hass.data[DOMAIN]["finance_access"].categories(ledger.data["categories"], FAMILY, _everybody(hass))


def _may_edit_money(hass, connection, view) -> bool:
    """On joint accounts who may manage the settings; on those of a person that person, and who opened them with the code."""
    if view == FAMILY:
        return _may_manage(hass, connection)
    person = _own_person(hass, connection)
    return bool(person and person["id"] == view) or hass.data[DOMAIN]["finance_access"].mode(view) == "code"


def _edit_ledger(hass, connection, view=FAMILY):
    """The same, for somebody who wants to change something."""
    if (ledger := _ledger(hass, connection, view)) is None:
        raise BookGoneError("The budget is not read yet")
    if not _may_edit_money(hass, connection, view):
        raise Unauthorized()
    return ledger


def _actual_state(hass, connection):
    access, parts = hass.data[DOMAIN]["finance_access"], _money_parts(hass, connection)
    state, edit = hass.data[DOMAIN]["actual"].state(), _may_manage(hass, connection)
    # The bank of somebody else is not for this page either.
    seen = {key for view, ids in parts["views"].items() if view == FAMILY or not access.refusal(id(connection), view, parts["me"]) for key in ids}
    report = [item for item in state["bank"]["report"] if item["id"] in seen]
    bank = {key: value for key, value in state["bank"].items() if key != "report"}
    bank.update(problems=[item for item in report if item["problem"]], added=sum(item["added"] for item in report))
    return {**state, "bank": bank, "edit": edit, **({"suggestion": _actual_suggestion(hass)} if edit else {})}


def _actual_suggestion(hass) -> str:
    """Most households run Actual as an app on the same computer as Home Assistant."""
    try:
        host = URL(get_url(hass, allow_external=False, allow_cloud=False)).host
    except NoURLAvailableError:
        host = None
    return f"https://{host or 'homeassistant.local'}:5006"


async def _actual_try(connection, msg, work):
    """Answer with the result, or with a reason that the page can explain."""
    try:
        connection.send_result(msg["id"], await work)
    except (AccessError, BookError) as err:
        connection.send_error(msg["id"], err.code, str(err))
    except Unauthorized:
        connection.send_error(msg["id"], "unauthorized", "Unauthorized")


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/actual_state"})
@callback
def ws_actual_state(hass, connection, msg):
    _check_finances(hass, connection)
    connection.send_result(msg["id"], _actual_state(hass, connection))


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/actual_connect", vol.Required("address"): vol.All(str, vol.Length(min=1, max=300)),
    vol.Required("password"): vol.All(str, vol.Length(min=1, max=500)), vol.Optional("trust"): vol.Match(r"^[0-9a-f]{64}$"),
})
@websocket_api.async_response
async def ws_actual_connect(hass, connection, msg):
    """Sign in at Actual. The password goes to Actual and is not kept."""
    _check_money_editor(hass, connection)
    actual = hass.data[DOMAIN]["actual"]

    async def work():
        try:
            budgets = await actual.async_connect(msg["address"], msg["password"], msg.get("trust"))
        except BookCertificateError:
            return {"certificate": await actual.async_certificate(msg["address"])}
        return {**_actual_state(hass, connection), "budgets": budgets}

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/actual_choose", vol.Required("budget_id"): str})
@websocket_api.async_response
async def ws_actual_choose(hass, connection, msg):
    _check_money_editor(hass, connection)

    async def work():
        await hass.data[DOMAIN]["actual"].async_choose(msg["budget_id"])
        return _actual_state(hass, connection)

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/actual_disconnect"})
@websocket_api.async_response
async def ws_actual_disconnect(hass, connection, msg):
    _check_money_editor(hass, connection)
    await hass.data[DOMAIN]["actual"].async_disconnect()
    connection.send_result(msg["id"], _actual_state(hass, connection))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/actual_sync"})
@websocket_api.async_response
async def ws_actual_sync(hass, connection, msg):
    """Read everything again now."""
    _check_finances(hass, connection)

    async def work():
        await hass.data[DOMAIN]["actual"].async_read(fresh=True)
        return _actual_state(hass, connection)

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/actual_bank", vol.Optional("auto"): bool})
@websocket_api.async_response
async def ws_actual_bank(hass, connection, msg):
    """Ask the bank what is new, or choose that this goes by itself."""
    _check_money_editor(hass, connection)
    actual, started = hass.data[DOMAIN]["actual"], None
    if "auto" in msg:
        await actual.async_bank_auto(msg["auto"])
    else:
        started = actual.async_ask_bank()
    connection.send_result(msg["id"], {**_actual_state(hass, connection), "started": started})


_MONTH = vol.Match(r"^\d{4}-(0[1-9]|1[0-2])$")


# The household, or the id of a family member.
_VIEW = vol.All(str, vol.Length(min=1, max=64))


def _receipts(hass) -> dict[str, str]:
    """Which receipt belongs to which payment, looking at every account. So a receipt is never given to the wrong one."""
    purchases, ledger = hass.data[DOMAIN]["purchases"], hass.data[DOMAIN]["actual"].ledger
    return match_receipts(ledger.transactions, [item for item in purchases.items.values() if item.get("source") == "albert_heijn"])


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance", vol.Optional("month"): _MONTH, vol.Optional("view", default=FAMILY): _VIEW,
})
@callback
def ws_finance(hass, connection, msg):
    """How it goes with the money: the accounts, the months, and one month with its categories."""
    _check_finances(hass, connection)
    hass.data[DOMAIN]["actual"].async_look()
    result = {"state": _actual_state(hass, connection), "access": _access_state(hass, connection), "view": msg["view"]}
    try:
        ledger = _ledger(hass, connection, msg["view"])
    except AccessError as err:
        # Behind a lock there is only the lock.
        connection.send_result(msg["id"], {**result, "locked": err.code})
        return
    result.update(
        edit=_may_edit_money(hass, connection, msg["view"]),
        people=[{"id": person["id"], "name": person.get("name", "")} for person in _everybody(hass)] if msg["view"] == FAMILY else [],
    )
    if ledger is not None:
        today = local_now().date().isoformat()
        result.update(
            accounts=ledger.account_list(), months=ledger.months(today), month=ledger.month(msg.get("month") or today[:7]),
            categories=ledger.category_names(_money_choice(hass, ledger)), planned=bool(ledger.mine),
            unsorted=sum(ledger.unsorted(item) for item in ledger.transactions),
        )
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_items", vol.Optional("month", default=""): vol.Any("", _MONTH), vol.Optional("view", default=FAMILY): _VIEW,
    vol.Optional("search", default=""): vol.All(str, vol.Length(max=80)), vol.Optional("account", default=""): str, vol.Optional("category", default=""): str,
    vol.Optional("offset", default=0): vol.All(int, vol.Range(min=0)), vol.Optional("limit", default=100): vol.All(int, vol.Range(min=1, max=500)),
})
@websocket_api.async_response
async def ws_finance_items(hass, connection, msg):
    """Transactions, newest first. A payment at Albert Heijn knows which receipt belongs to it, and a joint one for whom it was."""
    _check_finances(hass, connection)

    async def work():
        if (ledger := _ledger(hass, connection, msg["view"])) is None:
            return {"items": [], "count": 0, "total": 0}
        found = ledger.select(msg["month"], msg["search"].strip(), msg["account"], msg["category"])
        receipts, names, ids = _receipts(hass), hass.data[DOMAIN]["finance_people"], {person["id"] for person in _everybody(hass)}
        rows = []
        for item in found[msg["offset"]:msg["offset"] + msg["limit"]]:
            row = ledger.row(item, receipts)
            if msg["view"] == FAMILY and ledger.spent(item):
                row["for"] = names.of_transaction(item, ids)
            rows.append(row)
        return {"items": rows, "count": len(found), "total": sum(item["amount"] for item in found if ledger.counts(item))}

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_category", vol.Required("ids"): vol.All([str], vol.Length(min=1, max=200)),
    vol.Required("category_id"): vol.Any(None, str), vol.Optional("remember", default=False): bool, vol.Optional("view", default=FAMILY): _VIEW,
})
@websocket_api.async_response
async def ws_finance_category(hass, connection, msg):
    """Put transactions in a category, in Actual. With remember also the others of the same payee that have none yet."""
    _check_finances(hass, connection)

    async def work():
        ledger = _edit_ledger(hass, connection, msg["view"])
        if any(key not in ledger.by_id for key in msg["ids"]) or msg["category_id"] not in {None, *_money_choice(hass, ledger)}:
            raise BookGoneError("The transaction or the category is not there any more")
        ids = ledger.same_payee(msg["ids"]) if msg["remember"] else msg["ids"]
        await hass.data[DOMAIN]["actual"].async_category(ids, msg["category_id"], msg["remember"])
        return {"changed": len(ids)}

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_budget", vol.Required("month"): _MONTH, vol.Required("category_id"): str,
    vol.Required("amount"): vol.All(int, vol.Range(min=-10**10, max=10**10)), vol.Optional("view", default=FAMILY): _VIEW,
})
@websocket_api.async_response
async def ws_finance_budget(hass, connection, msg):
    """Change what is planned for a category in a month, in Actual. The amount is in cents."""
    _check_finances(hass, connection)

    async def work():
        if msg["category_id"] not in _edit_ledger(hass, connection, msg["view"]).mine:
            raise BookGoneError("The category is not there any more")
        await hass.data[DOMAIN]["actual"].async_budgets(msg["month"], {msg["category_id"]: msg["amount"]})

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_budget_copy", vol.Required("month"): _MONTH, vol.Optional("view", default=FAMILY): _VIEW,
})
@websocket_api.async_response
async def ws_finance_budget_copy(hass, connection, msg):
    """Plan the same as the month before, where nothing is planned yet."""
    _check_finances(hass, connection)

    async def work():
        if amounts := _edit_ledger(hass, connection, msg["view"]).plan_to_copy(msg["month"]):
            await hass.data[DOMAIN]["actual"].async_budgets(msg["month"], amounts)
        return {"changed": len(amounts)}

    await _actual_try(connection, msg, work())


# ---- Categories of the household and of everybody

_NAME = vol.All(str, vol.Strip, vol.Length(min=1, max=60))


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_categories_add", vol.Exclusive("group_id", "group"): str, vol.Exclusive("group_name", "group"): _NAME,
    vol.Required("names"): vol.All([_NAME], vol.Length(min=1, max=30)), vol.Optional("view", default=FAMILY): _VIEW,
})
@websocket_api.async_response
async def ws_finance_categories_add(hass, connection, msg):
    """New categories in Actual, that belong to this page: the household or a person."""
    _check_finances(hass, connection)
    access, actual = hass.data[DOMAIN]["finance_access"], hass.data[DOMAIN]["actual"]

    async def work():
        ledger, group = _edit_ledger(hass, connection, msg["view"]), msg.get("group_id")
        groups = {item["id"]: item for item in ledger.data["groups"]}
        # A group is for this page when one of its categories is. The group for income is for everybody.
        if group is None and "group_name" not in msg or group is not None and not (
            group in groups and (groups[group]["income"] or any(ledger.categories[key]["group"] == group for key in ledger.mine))
        ):
            raise BookGoneError("The group is not there any more")
        ids = await actual.async_add_categories(group, msg.get("group_name", ""), msg["names"])
        await access.async_give_categories(ids, msg["view"])
        _finance_changed(hass)
        return {"added": len(ids)}

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_categories_give", vol.Required("ids"): vol.All([str], vol.Length(min=1, max=200)),
    vol.Required("owner"): _VIEW, vol.Optional("view", default=FAMILY): _VIEW,
})
@websocket_api.async_response
async def ws_finance_categories_give(hass, connection, msg):
    """Say that categories of this page belong to the household or to a person."""
    _check_finances(hass, connection)

    async def work():
        ledger = _edit_ledger(hass, connection, msg["view"])
        if not ledger.mine.issuperset(msg["ids"]):
            raise BookGoneError("The category is not there any more")
        if msg["owner"] not in _money_parts(hass, connection)["views"]:
            raise AccessError("not_found")
        await hass.data[DOMAIN]["finance_access"].async_give_categories(msg["ids"], msg["owner"])
        _finance_changed(hass)

    await _actual_try(connection, msg, work())


# ---- For whom the household paid

def _purchase_detail(hass):
    purchases, known = hass.data[DOMAIN]["purchases"], {}

    def detail(purchase_id):
        if purchase_id not in known:
            known[purchase_id] = purchases.detail(purchase_id)
        return known[purchase_id]

    return detail


def _check_person(hass, person_id) -> None:
    if person_id is not None and person_id not in {person["id"] for person in _everybody(hass)}:
        raise AccessError("not_found")


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_for", vol.Required("transaction_id"): str, vol.Optional("person", default=None): vol.Any(None, str),
    vol.Optional("parts", default=[]): vol.All([{vol.Required("person"): str, vol.Required("amount"): vol.All(int, vol.Range(min=1, max=10**10))}], vol.Length(max=20)),
    vol.Optional("remember", default=False): bool,
})
@websocket_api.async_response
async def ws_finance_for(hass, connection, msg):
    """Say for whom a joint payment was: one person, or amounts for a few of them. With remember always for this payee."""
    _check_finances(hass, connection)

    async def work():
        ledger = _edit_ledger(hass, connection)
        item = ledger.by_id.get(msg["transaction_id"])
        if item is None or not ledger.spent(item):
            raise BookGoneError("The transaction is not there any more")
        for person in (msg["person"], *(part["person"] for part in msg["parts"])):
            _check_person(hass, person)
        if sum(part["amount"] for part in msg["parts"]) > max(-item["amount"], 0):
            raise AccessError("finance_parts")
        await hass.data[DOMAIN]["finance_people"].async_transaction(item, msg["person"], msg["parts"], msg["remember"])
        _finance_changed(hass)

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_line_for", vol.Required("purchase_id"): str, vol.Required("index"): vol.All(int, vol.Range(min=0)),
    vol.Optional("person", default=None): vol.Any(None, str), vol.Optional("remember", default=False): bool,
})
@websocket_api.async_response
async def ws_finance_line_for(hass, connection, msg):
    """Say for whom one line of a receipt was. With remember always for this product."""
    _check_money_editor(hass, connection)

    async def work():
        if not _page_open(hass, connection):
            raise AccessError("finance_locked")
        _check_person(hass, msg["person"])
        receipt = hass.data[DOMAIN]["purchases"].detail(msg["purchase_id"])
        if receipt is None or msg["index"] >= len(receipt["lines"]):
            raise AccessError("not_found")
        await hass.data[DOMAIN]["finance_people"].async_line(receipt["id"], msg["index"], receipt["lines"][msg["index"]], msg["person"], msg["remember"])
        _finance_changed(hass)

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/finance_people", vol.Optional("year"): vol.Match(r"^\d{4}$")})
@websocket_api.async_response
async def ws_finance_people(hass, connection, msg):
    """What the household paid for everybody in a year."""
    _check_finances(hass, connection)

    async def work():
        names, purchases, people = hass.data[DOMAIN]["finance_people"], hass.data[DOMAIN]["purchases"], _everybody(hass)
        year, ledger = msg.get("year") or str(local_now().year), _ledger(hass, connection)
        if ledger is None:
            return {"year": year, "years": [year], "rest": 0, "people": [], "waiting": 0}
        receipts, detail = {key: value for key, value in _receipts(hass).items() if key in ledger.by_id}, _purchase_detail(hass)
        return {
            **names.year(ledger, year, receipts, detail, people),
            "waiting": names.waiting(year, set(receipts.values()), list(purchases.items.values()), detail, people),
        }

    await _actual_try(connection, msg, work())


# ---- Comparing months and years

@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/finance_analysis", vol.Optional("view", default=FAMILY): _VIEW})
@websocket_api.async_response
async def ws_finance_analysis(hass, connection, msg):
    """What came in and went out per month and category, how prices changed, and what Nibud says."""
    _check_finances(hass, connection)

    async def work():
        ledger, prices = _ledger(hass, connection, msg["view"]), hass.data[DOMAIN]["finance_prices"]
        if ledger is None:
            return {"ready": False}
        prices.async_look()
        return {
            "ready": True, "edit": _may_edit_money(hass, connection, msg["view"]), "prices": prices.state(),
            **hass.data[DOMAIN]["finance_analysis"].of(ledger, local_now().date().isoformat(), msg["view"] == FAMILY),
        }

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_kind", vol.Required("category_id"): str, vol.Optional("view", default=FAMILY): _VIEW,
    vol.Optional("price"): vol.Any(None, vol.In(["auto", *CODES])), vol.Optional("post"): vol.Any(None, vol.In(["auto", *POSTS])),
})
@websocket_api.async_response
async def ws_finance_kind(hass, connection, msg):
    """Which prices a category follows, and under which heading Nibud counts it."""
    _check_finances(hass, connection)

    async def work():
        ledger = _edit_ledger(hass, connection, msg["view"])
        category = ledger.categories.get(msg["category_id"])
        if category is None or category["income"] or not (category["id"] in ledger.mine or any(item["category"] == category["id"] for item in ledger.transactions)):
            raise AccessError("not_found")
        await hass.data[DOMAIN]["finance_analysis"].async_kind(category["id"], {key: msg[key] for key in ("price", "post") if key in msg})
        _finance_changed(hass)

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_nibud", vol.Required("amounts"): {vol.In(POSTS): vol.All(int, vol.Range(min=0, max=10_000_000))},
})
@websocket_api.async_response
async def ws_finance_nibud(hass, connection, msg):
    """What a household like this one spends per month, typed over from the advice of Nibud."""
    _check_money_editor(hass, connection)

    async def work():
        _edit_ledger(hass, connection)
        await hass.data[DOMAIN]["finance_analysis"].async_nibud(msg["amounts"], local_now().date().isoformat())
        _finance_changed(hass)

    await _actual_try(connection, msg, work())


# ---- Whose account it is, and the codes in front of it

def _finance_changed(hass) -> None:
    hass.bus.async_fire(EVENT_UPDATED, {"resource": "finance", "operation": "access"})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/finance_access"})
@callback
def ws_finance_access(hass, connection, msg):
    """For the settings: every account with its owner, and who can be one. Only names, no amounts."""
    _check_finances(hass, connection)
    access, parts, edit = hass.data[DOMAIN]["finance_access"], _money_parts(hass, connection), _may_manage(hass, connection)
    ledger, own = hass.data[DOMAIN]["actual"].ledger, parts["views"].get(parts["me"], ())
    connection.send_result(msg["id"], {
        **_access_state(hass, connection, parts), "edit": edit,
        "accounts": [
            {"id": item["id"], "name": item["name"], "closed": item["closed"], "owner": access.owner(item["id"], _everybody(hass))}
            for item in (ledger.data["accounts"] if ledger else []) if edit or item["id"] in own
        ],
        "people": [{"id": person["id"], "name": person.get("name", ""), "code": access.has_code(person["id"])} for person in _finance_people(hass)],
    })


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_owner", vol.Required("account_id"): str, vol.Required("owner"): str,
})
@websocket_api.async_response
async def ws_finance_owner(hass, connection, msg):
    """Say whose account it is."""
    _check_finances(hass, connection)
    access, actual, parts = hass.data[DOMAIN]["finance_access"], hass.data[DOMAIN]["actual"], _money_parts(hass, connection)
    if msg["account_id"] not in parts["views"].get(parts["me"], ()):
        _check_money_editor(hass, connection)

    async def work():
        if msg["owner"] != FAMILY and msg["owner"] not in {person["id"] for person in _finance_people(hass)}:
            raise AccessError("not_found")
        mine = parts["me"]
        await access.async_give(
            msg["account_id"], msg["owner"], actual.ledger.data["accounts"] if actual.ledger else [], _everybody(hass), mine,
            bool(mine) and access.is_open(id(connection), mine),
        )
        _finance_changed(hass)

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_unlock", vol.Required("code"): vol.All(str, vol.Length(min=1, max=64)), vol.Optional("view", default=FAMILY): _VIEW,
})
@websocket_api.async_response
async def ws_finance_unlock(hass, connection, msg):
    """Open the page or the accounts of somebody, for this page on this device only. The own code also opens the page."""
    _check_finances(hass, connection)
    access, parts, key = hass.data[DOMAIN]["finance_access"], _money_parts(hass, connection), id(connection)

    async def work():
        own = [parts["me"]] if parts["me"] else []
        if msg["view"] == FAMILY:
            names = ["page", *own]
        elif not _page_open(hass, connection):
            raise AccessError("finance_locked")
        else:
            names = [msg["view"]] if msg["view"] in parts["views"] else []
        right = await access.async_unlock(key, connection.user.id, msg["code"], names)
        if own and own[0] in right:
            access.open_page(key)
        return _access_state(hass, connection)

    _lock_when_gone(hass, connection, msg)
    await _actual_try(connection, msg, work())


def _lock_when_gone(hass, connection, msg) -> None:
    access, key = hass.data[DOMAIN]["finance_access"], id(connection)

    @callback
    def forget():
        access.lock(key)

    connection.subscriptions[msg["id"]] = forget


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/finance_lock"})
@callback
def ws_finance_lock(hass, connection, msg):
    """Somebody left the page."""
    hass.data[DOMAIN]["finance_access"].lock(id(connection))
    connection.send_result(msg["id"])


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/finance_code", vol.Required("which"): vol.In(["page", "own"]), vol.Required("code"): vol.Any(None, vol.All(str, vol.Length(min=4, max=64))),
})
@websocket_api.async_response
async def ws_finance_code(hass, connection, msg):
    """Set, change or remove a code. That needs the lock to be open; an administrator can also replace a forgotten code of the page."""
    _check_finances(hass, connection)
    access, person, key = hass.data[DOMAIN]["finance_access"], _own_person(hass, connection), id(connection)
    if msg["which"] == "page":
        _check_money_editor(hass, connection)

    async def work():
        if msg["which"] == "own" and person is None:
            raise AccessError("not_found")
        name = "page" if msg["which"] == "page" else person["id"]
        if not (_page_open(hass, connection) if name == "page" else access.is_open(key, name)):
            raise AccessError("finance_locked" if name == "page" else "finance_own_locked")
        await access.async_set_code(key, name, msg["code"])
        _finance_changed(hass)
        return _access_state(hass, connection)

    _lock_when_gone(hass, connection, msg)
    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/finance_share", vol.Required("on"): bool})
@websocket_api.async_response
async def ws_finance_share(hass, connection, msg):
    """The own accounts without a code: for everybody who may see the page, or only for the own user."""
    _check_finances(hass, connection)
    access, person = hass.data[DOMAIN]["finance_access"], _own_person(hass, connection)

    async def work():
        if person is None:
            raise AccessError("not_found")
        if access.has_code(person["id"]):
            raise AccessError("finance_own_locked")
        await access.async_share(person["id"], msg["on"])
        _finance_changed(hass)

    await _actual_try(connection, msg, work())


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/finance_code_reset", vol.Required("person_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_finance_code_reset(hass, connection, msg):
    """Remove the forgotten code of somebody. The accounts then are only for the Home Assistant user of that person."""
    _check_finances(hass, connection)
    await hass.data[DOMAIN]["finance_access"].async_forget(msg["person_id"])
    _finance_changed(hass)
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/tags"})
@callback
def ws_tags(hass, connection, msg):
    """List the NFC tags that can be linked to a chore."""
    manager = _manager(hass)
    check_capability(
        _user(connection), "chores", "manage_chores", _settings(manager), people=_people(manager),
    )
    connection.send_result(msg["id"], known_tags(hass))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ha_calendars"})
@callback
def ws_ha_calendars(hass, connection, msg):
    """List the Home Assistant calendars that can be shown."""
    manager = _manager(hass)
    check_capability(
        _user(connection), "settings", "manage_settings", _settings(manager), people=_people(manager),
    )
    connection.send_result(msg["id"], manager.ha_calendars.available())


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/ha_event",
    vol.Required("action"): vol.In(["create", "update", "delete"]),
    vol.Optional("entity_id"): str,
    vol.Optional("event_id"): str,
    vol.Optional("item"): dict,
    vol.Optional("scope", default="one"): vol.In(["one", "all"]),
})
@websocket_api.async_response
async def ws_ha_event(hass, connection, msg):
    """Create, change or delete an event in a Home Assistant calendar."""
    manager = _manager(hass)
    calendars = manager.ha_calendars
    user, settings, people = _user(connection), _settings(manager), _people(manager)
    item = msg.get("item") or {}
    try:
        if msg["action"] == "create":
            source = next((value for value in calendars.sources() if value["id"] == msg.get("entity_id")), {})
            assigned = item.get("person_ids") or []
            # Without rights for everyone, only the person's own calendar can be used.
            creator_id = _check_event_people(user, settings, people, [*assigned, source.get("person_id")] if source else assigned)
            await calendars.async_create(msg.get("entity_id", ""), item, details_from(item, creator_id))
        else:
            current = calendars.get(msg.get("event_id", ""))
            if not _can_view(user, "calendar", settings, current, people):
                raise CalendarError("not_found", "Event not found")
            assigned = item.get("person_ids", current["person_ids"])
            creator_id = _check_event_people(user, settings, people, assigned, current)
            if msg["action"] == "delete":
                await calendars.async_delete(current["id"], msg["scope"])
            else:
                await calendars.async_update(current["id"], {**current, **item}, details_from({**current, **item}, creator_id), msg["scope"])
    except CalendarError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/notify_devices"})
@callback
def ws_notify_devices(hass, connection, msg):
    """List the devices that can be chosen for notifications."""
    manager = _manager(hass)
    check_capability(
        _user(connection), "settings", "manage_settings", _settings(manager), people=_people(manager),
    )
    connection.send_result(msg["id"], notify_devices(hass))


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/test_notification", vol.Required("service"): str,
})
@websocket_api.async_response
async def ws_test_notification(hass, connection, msg):
    manager = _manager(hass)
    settings = _settings(manager)
    check_capability(
        _user(connection), "settings", "manage_settings", settings, people=_people(manager),
    )
    if await async_send(hass, msg["service"], "Family Organizer", texts(settings)["test"], f"{DOMAIN}_test"):
        connection.send_result(msg["id"])
    else:
        connection.send_error(msg["id"], "not_sent", "The notification could not be sent to this device")


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ha_users"})
@websocket_api.async_response
async def ws_ha_users(hass, connection, msg):
    """List Home Assistant users that can be copied into a family member."""
    manager = _manager(hass)
    check_capability(
        _user(connection), "people", "manage_people", _settings(manager),
        people=_people(manager),
    )
    linked = {
        person.get("user_id"): person.get("id")
        for person in _people(manager).get("items", []) if person.get("user_id")
    }
    pictures = _ha_user_pictures(hass)
    users = []
    for user in await hass.auth.async_get_users():
        if user.system_generated or not user.is_active:
            continue
        users.append({
            "id": user.id,
            "name": user.name or "",
            "picture": pictures.get(user.id),
            "person_id": linked.get(user.id),
        })
    users.sort(key=lambda entry: entry["name"].lower())
    connection.send_result(msg["id"], users)


def async_register(hass):
    for command in (
        ws_list, ws_create, ws_update, ws_delete, ws_clear_checked_groceries, ws_recipe_to_groceries,
        ws_complete_chore, ws_uncomplete_chore, ws_adjust_points, ws_buy_reward, ws_subscribe, ws_settings,
        ws_verify_pin, ws_lock_pin, ws_import_recipe, ws_ha_users,
        ws_notify_devices, ws_test_notification, ws_change_occurrence, ws_ha_calendars, ws_ha_event, ws_tags, ws_travel_time, ws_ai_entities, ws_scan_photo,
        ws_meals_to_groceries, ws_staples_to_groceries, ws_offers, ws_offer_stores, ws_offer_choice, ws_restock, ws_restock_choice,
        ws_ah_state, ws_ah_connect, ws_ah_disconnect, ws_ah_sync, ws_ah_list, ws_ah_bonus, ws_ah_list_copy, ws_purchases, ws_purchase,
        ws_actual_state, ws_actual_connect, ws_actual_choose, ws_actual_disconnect, ws_actual_sync, ws_actual_bank,
        ws_finance, ws_finance_items, ws_finance_category, ws_finance_budget, ws_finance_budget_copy,
        ws_finance_access, ws_finance_owner, ws_finance_unlock, ws_finance_lock, ws_finance_code, ws_finance_code_reset,
        ws_finance_share, ws_finance_categories_add, ws_finance_categories_give, ws_finance_for, ws_finance_line_for, ws_finance_people, ws_finance_analysis, ws_finance_kind, ws_finance_nibud,
    ):
        websocket_api.async_register_command(hass, command)
