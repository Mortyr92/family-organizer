"""Who gets a notification, what it says, and sending it to their devices."""
from __future__ import annotations

import asyncio
from datetime import date, datetime, timedelta
import logging

from homeassistant.util import slugify

_LOGGER = logging.getLogger(__name__)
MOBILE_PREFIX = "mobile_app_"
# Not a device of someone: the domain's own services and the fallback inside Home Assistant.
_NOT_A_DEVICE = {"notify", "send_message", "persistent_notification"}

TEXTS = {
    "en": {
        "today": "Today", "tomorrow": "Tomorrow", "at": "at", "today_at": "At", "deadline": "Deadline",
        "chore": "Planned for today", "before": "before", "overdue": "Overdue", "new_chore": "New chore for today",
        "leave_at": "Leave at", "leave_now": "Leave now", "travel": "min travel", "no_travel_time": "Travel time unknown", "starts_at": "starts at",
        "agenda": "Today’s family agenda", "nothing": "Nothing on the family calendar today.", "all_day": "All day",
        "test": "Notifications work on this device.",
        "done": "Done", "later_60": "In an hour", "later_10": "In 10 minutes", "open": "Open", "route": "Route", "link": "Open link",
        "expired": "That button no longer works. Open the organizer to see today’s chores.",
        "checked_off": "Checked off", "already_done": "Already done today", "not_planned": "Not planned for today",
    },
    "nl": {
        "today": "Vandaag", "tomorrow": "Morgen", "at": "om", "today_at": "Om", "deadline": "Deadline",
        "chore": "Staat vandaag op de planning", "before": "vóór", "overdue": "Te laat", "new_chore": "Nieuw taakje voor vandaag",
        "leave_at": "Vertrek om", "leave_now": "Vertrek nu", "travel": "min reistijd", "no_travel_time": "Reistijd onbekend", "starts_at": "begint om",
        "agenda": "De gezinsagenda van vandaag", "nothing": "Vandaag staat er niets in de gezinsagenda.", "all_day": "Hele dag",
        "test": "Meldingen werken op dit apparaat.",
        "done": "Klaar", "later_60": "Over een uur", "later_10": "Over 10 minuten", "open": "Openen", "route": "Route", "link": "Link openen",
        "expired": "Die knop werkt niet meer. Open de organizer voor de taakjes van vandaag.",
        "checked_off": "Afgevinkt", "already_done": "Vandaag al gedaan", "not_planned": "Staat vandaag niet gepland",
    },
}


def texts(settings: dict) -> dict[str, str]:
    return TEXTS["nl" if str(settings.get("language", "")).startswith("nl") else "en"]


def format_time(value: datetime, time_format: str) -> str:
    return value.strftime("%I:%M %p").lstrip("0") if time_format == "12" else value.strftime("%H:%M")


def event_message(occurrence: dict, today: date, settings: dict) -> str:
    """Return for example "Morgen om 19:00 · Zwembad"."""
    text = texts(settings)
    start = occurrence["occurrence_start"]
    days = (start.date() - today).days
    when = {0: text["today"], 1: text["tomorrow"]}.get(days, f"{start.day}-{start.month}")
    if not occurrence.get("all_day"):
        clock = format_time(start, str(settings.get("time_format", "24")))
        when = f"{text['today_at']} {clock}" if days == 0 else f"{when} {text['at']} {clock}"
    return f"{when} · {occurrence['location']}" if occurrence.get("location") else when


def recipients(people: list[dict], settings: dict, to: str | None = None, private: bool = False) -> dict[str, list[dict]]:
    """Return the notify services to use with the owners of the device; a family device has none.

    ``to`` is "people", "family" or "both". Without a personal device the family
    device gets the notification, except for a private item.
    """
    services: dict[str, list[dict]] = {}
    if to != "family":
        for person in people:
            if service := str(person.get("notify_service") or "").strip().removeprefix("notify."):
                services.setdefault(service, []).append(person)
    if to in ("family", "both") or (not services and not private):
        for service in settings.get("family_notify_services") or []:
            services.setdefault(service, [])
    return services


async def async_send(hass, service: str, title: str, message: str, tag: str, buttons: list[dict] | None = None) -> bool:
    """Send to one device; return False when that is not possible."""
    if not service or not hass.services.has_service("notify", service):
        _LOGGER.warning("Notification device notify.%s does not exist (any more)", service)
        return False
    data = {"title": title, "message": message}
    if service.startswith(MOBILE_PREFIX):
        data["data"] = {
            "tag": tag, "url": "/family-organizer", "clickAction": "/family-organizer",
            # Without these Android may hold a notification back while the phone sleeps.
            "ttl": 0, "priority": "high",
        }
        if buttons:
            data["data"]["actions"] = buttons
    try:
        await hass.services.async_call("notify", service, data, blocking=True)
    except Exception as err:  # noqa: BLE001 - one broken device must not stop the others
        _LOGGER.warning("notify.%s failed (%s)", service, err)
        return False
    return True


async def async_clear(hass, service: str, tag: str) -> None:
    """Remove a notification from a phone or tablet."""
    if service.startswith(MOBILE_PREFIX) and hass.services.has_service("notify", service):
        try:
            await hass.services.async_call(
                "notify", service, {"message": "clear_notification", "data": {"tag": tag}}, blocking=True
            )
        except Exception as err:  # noqa: BLE001 - an old notification is harmless
            _LOGGER.debug("Could not clear %s on notify.%s: %s", tag, service, err)


async def async_notify(
    hass, settings: dict, title: str, message: str, tag: str,
    people: list[dict] = (), to: str | None = None, private: bool = False, buttons=None,
) -> None:
    """Notify the chosen devices, or show it in Home Assistant if none could be reached."""
    names = ", ".join(person.get("name", "") for person in people if person.get("name"))
    family_message = f"{message} · {names}" if names else message
    sent = await asyncio.gather(*(
        async_send(
            hass, service, title, message if owners else family_message, tag,
            buttons(service, owners, message if owners else family_message) if buttons else None,
        )
        for service, owners in recipients(people, settings, to, private).items()
    ))
    if any(sent):
        return
    if private:
        _LOGGER.warning("A private notification was not sent, because its people have no reachable device")
        return
    await hass.services.async_call(
        "persistent_notification", "create",
        {"title": title, "message": family_message, "notification_id": tag}, blocking=True,
    )


def notify_devices(hass) -> list[dict[str, str]]:
    """List everything that can receive a notification, phones and tablets first."""
    phones = {}
    for entry in hass.config_entries.async_entries("mobile_app"):
        if name := entry.data.get("device_name"):
            phones[slugify(f"{MOBILE_PREFIX}{name}")] = name
    devices = [
        {"id": service, "name": phones.get(service) or service.removeprefix(MOBILE_PREFIX).replace("_", " ").capitalize()}
        for service in hass.services.async_services().get("notify", {}) if service not in _NOT_A_DEVICE
    ]
    return sorted(devices, key=lambda device: (not device["id"].startswith(MOBILE_PREFIX), device["name"].casefold()))


def day_before(day: date, minutes: int) -> date:
    return day - timedelta(days=minutes // 1440)
