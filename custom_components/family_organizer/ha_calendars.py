"""Show and edit calendars that other integrations already provide in Home Assistant."""
from __future__ import annotations

from datetime import date, datetime, timedelta
import logging

from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.debounce import Debouncer
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_interval
from homeassistant.helpers.start import async_at_started

from .const import DOMAIN, EVENT_UPDATED
from .ics import LOCAL_FIELDS
from .timeutil import local_now, local_zone, parse_datetime

_LOGGER = logging.getLogger(__name__)
REFRESH_INTERVAL = timedelta(minutes=15)
DAYS_BACK, DAYS_AHEAD = 62, 400
CREATE, DELETE, UPDATE = 1, 2, 4
CALENDAR_FIELDS = ("title", "start", "end", "all_day", "description", "location")
# Notification that every event of a calendar gets, unless an event has its own choice.
CALENDAR_NOTIFICATIONS = {
    "": {"reminder_minutes": -1},
    "15": {"reminder_minutes": 15},
    "60": {"reminder_minutes": 60},
    "evening": {"reminder_minutes": 1440, "reminder_time": "20:00"},
}


class CalendarError(HomeAssistantError):
    """The calendar cannot do what was asked."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


def _value(value: date | datetime) -> str:
    if isinstance(value, datetime):
        return (value if value.tzinfo else value.replace(tzinfo=local_zone())).astimezone(local_zone()).isoformat()
    return value.isoformat()


def _event_fields(item: dict) -> dict:
    """Convert a panel event to the arguments of a calendar entity."""
    try:
        start, end = parse_datetime(item["start"]), parse_datetime(item["end"])
    except (KeyError, ValueError, TypeError) as err:
        raise CalendarError("invalid_event", "The start or end of the event is not valid") from err
    if end <= start:
        raise CalendarError("invalid_event", "The event must end after it starts.")
    if item.get("all_day"):
        start, end = start.date(), end.date()
    else:
        start, end = start.astimezone(local_zone()), end.astimezone(local_zone())
    result = {"dtstart": start, "dtend": end, "summary": str(item.get("title") or "")}
    for field in ("description", "location"):
        if item.get(field):
            result[field] = str(item[field])
    if rule := str(item.get("recurrence") or "").removeprefix("RRULE:"):
        result["rrule"] = rule
    return result


class HaCalendars:
    """Keep the events of the chosen calendar entities ready for the panel and reminders."""

    def __init__(self, hass, stores) -> None:
        self.hass = hass
        self.stores = stores
        self._items: dict[str, list[dict]] = {}
        self._failed: set[str] = set()
        self._pending: list[dict] = []
        self._unsubscribe: list = []
        self._watch = None
        self._debouncer = Debouncer(hass, _LOGGER, cooldown=3, immediate=False, function=self.async_refresh)

    # Configuration

    @property
    def chosen(self) -> list[dict]:
        return self.stores["settings"].data.get("ha_calendars") or []

    def _entity(self, entity_id: str):
        component = self.hass.data.get("calendar")
        return component.get_entity(entity_id) if component else None

    def _features(self, entity_id: str) -> int:
        entity = self._entity(entity_id)
        return int(entity.supported_features or 0) if entity else 0

    def _name(self, entity_id: str) -> str:
        state = self.hass.states.get(entity_id)
        return state.name if state else entity_id

    def available(self) -> list[dict]:
        """List the calendars of other integrations."""
        registry = er.async_get(self.hass)
        result = []
        for state in self.hass.states.async_all("calendar"):
            entry = registry.async_get(state.entity_id)
            if entry is None or entry.platform != DOMAIN:
                result.append({
                    "entity_id": state.entity_id, "name": state.name,
                    "can_create": bool(self._features(state.entity_id) & CREATE),
                })
        return sorted(result, key=lambda value: value["name"].casefold())

    def sources(self) -> list[dict]:
        return [
            {
                "id": conf["entity_id"], "name": self._name(conf["entity_id"]), "source_type": "ha", "enabled": True,
                "color": conf.get("color") or "#64748b", "person_id": conf.get("person_id"),
                "can_create": bool(self._features(conf["entity_id"]) & CREATE),
                "failed": conf["entity_id"] in self._failed,
            }
            for conf in self.chosen
        ]

    @property
    def items(self) -> list[dict]:
        return [item for conf in self.chosen for item in self._items.get(conf["entity_id"], [])]

    # Refreshing

    @callback
    def async_start(self) -> None:
        self._unsubscribe = [
            async_at_started(self.hass, self._started),
            async_track_time_interval(self.hass, self.async_refresh, REFRESH_INTERVAL),
        ]

    async def _started(self, _hass) -> None:
        await self.async_configure()

    @callback
    def async_stop(self) -> None:
        for unsubscribe in self._unsubscribe:
            unsubscribe()
        self._unsubscribe = []
        self._debouncer.async_cancel()
        if self._watch:
            self._watch()
            self._watch = None

    async def async_configure(self) -> None:
        """Follow the chosen calendars, also after the choice changed."""
        if self._watch:
            self._watch()
            self._watch = None

        @callback
        def changed(_event) -> None:
            self._debouncer.async_schedule_call()

        if entity_ids := [conf["entity_id"] for conf in self.chosen]:
            self._watch = async_track_state_change_event(self.hass, entity_ids, changed)
        await self.async_refresh()

    async def async_refresh(self, _now=None) -> None:
        before = self.items
        for conf in self.chosen:
            await self._refresh_calendar(conf)
        if self.items != before:
            self.hass.bus.async_fire(EVENT_UPDATED, {"resource": "calendar", "operation": "sync", "count": len(self.items)})

    async def _refresh_calendar(self, conf: dict) -> None:
        entity_id = conf["entity_id"]
        try:
            if (entity := self._entity(entity_id)) is None:
                raise HomeAssistantError("the calendar does not exist or is not loaded yet")
            midnight = local_now().replace(hour=0, minute=0, second=0, microsecond=0)
            events = await entity.async_get_events(
                self.hass, midnight - timedelta(days=DAYS_BACK), midnight + timedelta(days=DAYS_AHEAD)
            )
        except Exception as err:  # noqa: BLE001 - keep the last known events of a calendar that fails
            if entity_id not in self._failed:
                _LOGGER.warning("Could not read %s: %s", entity_id, err)
            self._failed.add(entity_id)
            return
        self._failed.discard(entity_id)
        raw = [self._raw(entity_id, event) for event in events]
        if self._pending and self._match_pending(entity_id, raw):
            await self.stores["calendar"].async_save()
        self._items[entity_id] = self._with_details(conf, raw)

    def _raw(self, entity_id: str, event) -> dict:
        all_day = not isinstance(event.start, datetime)
        return {
            "source_id": entity_id, "external_id": event.uid, "recurrence_id": event.recurrence_id,
            "series": bool(event.rrule or event.recurrence_id),
            "title": event.summary or "", "description": event.description or "", "location": event.location or "",
            "start": _value(event.start), "end": _value(event.end), "all_day": all_day, "recurrence": None,
        }

    def _keys(self, item: dict) -> list[str]:
        """Details belong to one occurrence or to the series; the first key found wins."""
        series = f"{item['source_id']}|{item['external_id'] or '~' + item['title']}"
        return [f"{series}|{item['recurrence_id']}", series] if item["recurrence_id"] else [series]

    @property
    def _details(self) -> dict[str, dict]:
        return self.stores["calendar"].data.setdefault("ha_details", {})

    def _with_details(self, conf: dict, raw: list[dict]) -> list[dict]:
        features, ids, result = self._features(conf["entity_id"]), {}, []
        defaults = {
            "person_ids": [conf["person_id"]] if conf.get("person_id") else [], "shared": True,
            **CALENDAR_NOTIFICATIONS.get(conf.get("notify") or "", CALENDAR_NOTIFICATIONS[""]),
        }
        for item in raw:
            details = next((self._details[key] for key in self._keys(item) if key in self._details), {})
            name = f"ha|{self._keys(item)[-1]}|{item['recurrence_id'] or item['start']}"
            ids[name] = ids.get(name, 0) + 1
            result.append({
                **item, **defaults, **details, "id": name if ids[name] == 1 else f"{name}|{ids[name]}",
                "can_update": bool(features & UPDATE and item["external_id"]),
                "can_delete": bool(features & DELETE and item["external_id"]),
            })
        return result

    def _match_pending(self, entity_id: str, raw: list[dict]) -> bool:
        """Give a just created event the people, category and notification chosen for it."""
        matched = False
        now = local_now()
        self._pending = [value for value in self._pending if value["until"] > now]
        for value in list(self._pending):
            for item in raw:
                key = self._keys(item)[-1]
                if (
                    value["entity_id"] == entity_id and item["title"] == value["title"]
                    and item["start"] == value["start"] and key not in value["known"]
                ):
                    self._details[key] = value["details"]
                    self._pending.remove(value)
                    matched = True
                    break
        return matched

    # Editing

    def get(self, event_id: str) -> dict:
        if item := next((value for value in self.items if value["id"] == event_id), None):
            return item
        raise CalendarError("not_found", "Event not found")

    async def _call(self, entity_id: str, feature: int, method: str, *args, **kwargs) -> None:
        if not self._features(entity_id) & feature:
            raise CalendarError("read_only", "This calendar does not allow that change")
        try:
            await getattr(self._entity(entity_id), method)(*args, **kwargs)
        except CalendarError:
            raise
        except Exception as err:  # noqa: BLE001 - every integration raises its own errors
            raise CalendarError("calendar_failed", f"The calendar reported an error: {err}") from err

    async def _changed(self) -> None:
        await self.async_refresh()
        self.hass.bus.async_fire(EVENT_UPDATED, {"resource": "calendar", "collection": "items", "operation": "update"})

    async def async_create(self, entity_id: str, item: dict, details: dict) -> None:
        conf = next((value for value in self.chosen if value["entity_id"] == entity_id), None)
        if conf is None:
            raise CalendarError("not_found", "Calendar not found")
        fields = _event_fields(item)
        known = {self._keys(value)[-1] for value in self._items.get(entity_id, []) if value["external_id"]}
        await self._call(entity_id, CREATE, "async_create_event", **fields)
        self._pending.append({
            "entity_id": entity_id, "title": fields["summary"], "start": _value(fields["dtstart"]), "known": known,
            "details": details, "until": local_now() + timedelta(hours=1),
        })
        await self._changed()

    async def async_update(self, event_id: str, item: dict, details: dict, scope: str) -> None:
        """Change one occurrence, or only the family details of the whole series (scope "all")."""
        current = self.get(event_id)
        changed = any(
            (item.get(field) or "") != (current.get(field) or "")
            for field in CALENDAR_FIELDS if field not in ("start", "end")
        ) or any(parse_datetime(item[field]) != parse_datetime(current[field]) for field in ("start", "end")) or bool(
            item.get("recurrence") and not current["series"]
        )
        if changed:
            if not current["can_update"]:
                raise CalendarError("read_only", "This calendar does not allow that change")
            if scope == "all" and current["series"]:
                raise CalendarError("series_read_only", "Change the time or text of the whole series in the calendar itself")
            fields = _event_fields({**item, "recurrence": None if current["series"] else item.get("recurrence")})
            kwargs = {}
            if current["recurrence_id"]:
                kwargs["recurrence_id"] = current["recurrence_id"]
            await self._call(current["source_id"], UPDATE, "async_update_event", current["external_id"], fields, **kwargs)
        keys = self._keys(current)
        self._details[keys[0] if scope == "one" else keys[-1]] = details
        if scope != "one" and keys[0] != keys[-1]:
            self._details.pop(keys[0], None)
        await self.stores["calendar"].async_save()
        await self._changed()

    async def async_delete(self, event_id: str, scope: str) -> None:
        current = self.get(event_id)
        if not current["can_delete"]:
            raise CalendarError("read_only", "This calendar does not allow that change")
        kwargs = {"recurrence_id": current["recurrence_id"]} if scope == "one" and current["recurrence_id"] else {}
        await self._call(current["source_id"], DELETE, "async_delete_event", current["external_id"], **kwargs)
        keys = self._keys(current)
        if self._details.pop(keys[0] if kwargs else keys[-1], None) is not None:
            await self.stores["calendar"].async_save()
        await self._changed()


def details_from(item: dict, creator_id: str | None) -> dict:
    """Take the family details from a panel event."""
    details = {key: item[key] for key in LOCAL_FIELDS if key in item}
    if details.get("shared") is False and creator_id:
        details["creator_id"] = creator_id
    return details
