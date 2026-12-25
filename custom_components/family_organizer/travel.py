"""Tell people when to leave for an event."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
import logging

from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .notifications import async_notify, format_time, texts
from .timeutil import local_zone, parse_datetime

_LOGGER = logging.getLogger(__name__)
DEFAULT_PREPARATION = 15
# Look up a route early once, and again with current traffic shortly before leaving.
LOOK_AHEAD = timedelta(hours=12)
REFRESH_BEFORE = timedelta(minutes=30)
REFRESH_AFTER = timedelta(minutes=10)
WAZE = "waze_travel_time"


class TravelError(Exception):
    """The travel time could not be determined."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


def minutes_or_none(value) -> int | None:
    """Return a filled-in number of minutes; an empty field is None."""
    if value in (None, ""):
        return None
    return max(0, int(value))


def preparation(event: dict, settings: dict) -> int:
    for value in (event.get("prep_minutes"), settings.get("travel_prep_minutes")):
        if (minutes := minutes_or_none(value)) is not None:
            return minutes
    return DEFAULT_PREPARATION


class TravelPlanner:
    """Work out travel times and send the "leave at" notifications."""

    def __init__(self, hass, stores) -> None:
        self.hass = hass
        self.stores = stores
        self.actions = None
        self._store = Store(hass, 1, f"{DOMAIN}.travel")
        self._sent: dict[str, str] = {}
        self._routes: dict[str, tuple[int | None, datetime]] = {}
        self._busy = False

    async def async_load(self) -> None:
        self._sent = (await self._store.async_load() or {}).get("sent", {})

    def _contact(self, contact_id: str | None) -> dict:
        items = self.stores["contacts"].data.get("items", [])
        return next((value for value in items if contact_id and value.get("id") == contact_id), {})

    def fixed_minutes(self, event: dict) -> int | None:
        """Return a travel time that was filled in for the event or its contact."""
        own = minutes_or_none(event.get("travel_minutes"))
        return own if own is not None else minutes_or_none(self._contact(event.get("contact_id")).get("travel_minutes"))

    async def async_route(self, event: dict) -> int:
        """Ask Waze for the current driving time from home."""
        destination = str(self._contact(event.get("contact_id")).get("address") or event.get("location") or "").strip()
        if not destination or destination.startswith(("http://", "https://")):
            raise TravelError("no_address", "Fill in an address or choose a contact with an address")
        if not self.hass.services.has_service(WAZE, "get_travel_times"):
            raise TravelError("no_waze", "Add Waze Travel Time in Home Assistant, or fill in the travel time yourself")
        try:
            result = await self.hass.services.async_call(WAZE, "get_travel_times", {
                "origin": f"{self.hass.config.latitude},{self.hass.config.longitude}",
                "destination": destination, "region": "eu", "realtime": True,
            }, blocking=True, return_response=True)
            return max(1, round(min(float(route["duration"]) for route in result["routes"])))
        except Exception as err:  # noqa: BLE001 - unknown address, no route or no connection
            _LOGGER.debug("No route found: %s", err)
            raise TravelError("no_route", "No route found. Check the address or fill in the travel time yourself") from err

    async def _minutes(self, event: dict, key: str, now: datetime) -> int | None:
        if (fixed := self.fixed_minutes(event)) is not None:
            return fixed
        minutes, checked = self._routes.get(key, (None, None))
        start = event["occurrence_start"].astimezone(timezone.utc)
        alert = start - timedelta(minutes=(minutes or 0) + event["preparation"])
        if checked is None or (now - checked >= REFRESH_AFTER and (minutes is None or now >= alert - REFRESH_BEFORE)):
            try:
                minutes = await self.async_route(event)
            except TravelError as err:
                # Keep an earlier answer when a later lookup fails.
                _LOGGER.debug("No travel time for %s: %s", event.get("id"), err)
            self._routes[key] = (minutes, now)
        return minutes

    async def async_check(self, now: datetime, events: list[dict], settings: dict) -> None:
        """Send the notifications that are due; ``events`` are occurrences that still have to start."""
        if self._busy:
            return
        self._busy = True
        try:
            now = now.astimezone(timezone.utc)
            for event in events:
                start = event["occurrence_start"].astimezone(timezone.utc)
                key = f"{event.get('id')}|{start.isoformat()}"
                if start <= now or key in self._sent:
                    continue
                try:
                    event = {**event, "preparation": preparation(event, settings)}
                    minutes = await self._minutes(event, key, now)
                except (ValueError, TypeError):
                    continue
                # Without a travel time, still say so an hour (plus preparation) ahead.
                before = (60 if minutes is None else minutes) + event["preparation"]
                if now < start - timedelta(minutes=before):
                    continue
                self._sent[key] = start.isoformat()
                await self._send(event, minutes, now, settings)
                self._sent = {name: value for name, value in self._sent.items() if parse_datetime(value) > now}
                self._routes = {name: value for name, value in self._routes.items() if name not in self._sent}
                await self._store.async_save({"sent": self._sent})
        finally:
            self._busy = False

    async def _send(self, event: dict, minutes: int | None, now: datetime, settings: dict) -> None:
        text, clock = texts(settings), str(settings.get("time_format", "24"))
        start = event["occurrence_start"].astimezone(timezone.utc)
        if minutes is None:
            leave = start
            message = f"{text['no_travel_time']} · {text['starts_at']} {format_time(start.astimezone(local_zone()), clock)}"
        else:
            leave = start - timedelta(minutes=minutes)
            when = text["leave_now"] if leave <= now else f"{text['leave_at']} {format_time(leave.astimezone(local_zone()), clock)}"
            message = f"{when} · {minutes} {text['travel']}"
        if event.get("location"):
            message = f"{message} · {event['location']}"
        title, tag = str(event.get("title") or "Family Organizer"), f"{DOMAIN}_travel_{event.get('id')}"
        private = not event.get("shared", True)
        ids = event.get("person_ids") or ([event.get("creator_id")] if private else [])
        people = [person for person in self.stores["people"].data.get("items", []) if person.get("id") in ids]

        def buttons(service, _owners, body):
            address = self._contact(event.get("contact_id")).get("address") or event.get("location")
            return self.actions and self.actions.event_buttons(
                {**event, "location": address, "occurrence_start": leave}, service,
                {"title": title, "message": body, "tag": tag, "event_id": event.get("id"), "start": leave.isoformat()},
            )

        await async_notify(self.hass, settings, title, message, tag, people, event.get("notify_to"), private, buttons)
