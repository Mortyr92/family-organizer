"""Family Organizer summary sensors."""
from __future__ import annotations

from datetime import timedelta

from homeassistant.components.sensor import SensorEntity
from homeassistant.core import callback
from homeassistant.helpers.event import async_track_time_change

from .const import DOMAIN, EVENT_UPDATED
from .logic import chore_due, leaderboard
from .reminders import occurrences_between
from .timeutil import local_day, local_now


async def async_setup_entry(hass, entry, async_add_entities):
    stores = hass.data[DOMAIN]["stores"]
    async_add_entities([GroceryCountSensor(stores), ChorePointsSensor(stores), TodayAgendaSensor(stores), TodayTasksSensor(stores)])


class GroceryCountSensor(SensorEntity):
    _attr_name = "Family groceries"
    _attr_unique_id = "family_organizer_groceries"
    _attr_icon = "mdi:cart"

    def __init__(self, stores):
        self.stores = stores

    @property
    def native_value(self):
        return sum(not item.get("checked", False) for item in self.stores["groceries"].data["items"])


class ChorePointsSensor(SensorEntity):
    _attr_name = "Family chore points"
    _attr_unique_id = "family_organizer_chore_points"
    _attr_icon = "mdi:trophy"

    def __init__(self, stores):
        self.stores = stores

    def _points(self, period):
        data = self.stores["chores"].data
        return leaderboard(data["items"], period, local_now().date(), data.get("completions", []))

    @property
    def native_value(self):
        return sum(self._points("week").values())

    @property
    def extra_state_attributes(self):
        return {"period": "week", "people": self._points("week"), "month": self._points("month")}


class TodayAgendaSensor(SensorEntity):
    """Number of events today, with the full agenda as attributes for dashboard cards."""

    _attr_name = "Family agenda today"
    _attr_unique_id = "family_organizer_agenda_today"
    _attr_icon = "mdi:calendar-today"
    _attr_should_poll = False

    def __init__(self, stores):
        self.stores = stores

    @callback
    def _new_day(self, now) -> None:
        self.async_write_ha_state()

    async def async_added_to_hass(self):
        @callback
        def refresh(event):
            if event.data.get("resource") in (None, "calendar", "people", "settings"):
                self.async_write_ha_state()

        self.async_on_remove(self.hass.bus.async_listen(EVENT_UPDATED, refresh))
        # A new day: a new agenda, also when nothing changed.
        self.async_on_remove(async_track_time_change(self.hass, self._new_day, hour=0, minute=0, second=5))

    def _today(self):
        now = local_now()
        start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        return occurrences_between(self.stores.events, start, start + timedelta(days=1))

    @property
    def native_value(self):
        return len(self._today())

    @property
    def extra_state_attributes(self):
        people = {p.get("id"): p for p in self.stores["people"].data.get("items", [])}
        events = []
        for occurrence in self._today():
            events.append({
                "id": occurrence.get("id"),
                "title": occurrence.get("title", ""),
                "start": occurrence["occurrence_start"].isoformat(),
                "end": occurrence["occurrence_end"].isoformat(),
                "all_day": bool(occurrence.get("all_day")),
                "location": occurrence.get("location"),
                "people": [people[i].get("name") for i in occurrence.get("person_ids") or [] if i in people],
                "colors": [people[i].get("color") for i in occurrence.get("person_ids") or [] if i in people],
            })
        upcoming = next((e for e in events if not e["all_day"] and e["start"] > local_now().isoformat()), None)
        return {"events": events, "next_event": upcoming}


class TodayTasksSensor(SensorEntity):
    """The tasks and routines of today that are still to do, with all of them as attributes (for Family Home and dashboards)."""

    _attr_name = "Family tasks today"
    _attr_unique_id = "family_organizer_tasks_today"
    _attr_icon = "mdi:checkbox-marked-circle-outline"
    _attr_should_poll = False

    def __init__(self, stores):
        self.stores = stores

    @callback
    def _new_day(self, now) -> None:
        self.async_write_ha_state()

    async def async_added_to_hass(self):
        @callback
        def refresh(event):
            if event.data.get("resource") in (None, "chores", "people", "settings"):
                self.async_write_ha_state()

        self.async_on_remove(self.hass.bus.async_listen(EVENT_UPDATED, refresh))
        self.async_on_remove(async_track_time_change(self.hass, self._new_day, hour=0, minute=0, second=5))

    def _tasks(self):
        data = self.stores["chores"].data
        settings = self.stores["settings"].data
        people = {p.get("id"): p for p in self.stores["people"].data.get("items", [])}
        today = local_now().date()
        done = {
            value.get("chore_id") for value in data.get("completions", [])
            if not value.get("adjustment") and local_day(value.get("completed_at", "")) == today.isoformat()
        }
        tasks = []
        for chore in data.get("items", []):
            try:
                if not chore_due(chore, today, bool(settings.get("chores_paused"))):
                    continue
            except (ValueError, TypeError):
                continue
            tasks.append({
                "id": chore.get("id"),
                "title": chore.get("title", ""),
                "people": [people[i].get("name") for i in chore.get("assignee_ids") or [] if i in people],
                "due_time": chore.get("due_time"),
                "done": chore.get("id") in done,
            })
        return sorted(tasks, key=lambda task: (task["done"], task["due_time"] or "99:99", task["title"]))

    @property
    def native_value(self):
        return sum(not task["done"] for task in self._tasks())

    @property
    def extra_state_attributes(self):
        return {"tasks": self._tasks()}
