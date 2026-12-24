"""Family calendar entity."""
from __future__ import annotations

from datetime import timedelta

from homeassistant.components.calendar import CalendarEntity, CalendarEvent

from .const import DOMAIN
from .reminders import occurrences_between
from .timeutil import local_now


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([FamilyCalendar(hass.data[DOMAIN]["stores"])])


class FamilyCalendar(CalendarEntity):
    _attr_name = "Family Organizer"
    _attr_unique_id = "family_organizer_calendar"

    def __init__(self, stores):
        self.stores = stores

    @property
    def event(self):
        now = local_now()
        events = self._events(now, now + timedelta(days=365))
        return events[0] if events else None

    def _events(self, start_date, end_date):
        return [
            CalendarEvent(
                start=item["occurrence_start"].date() if item.get("all_day") else item["occurrence_start"],
                end=item["occurrence_end"].date() if item.get("all_day") else item["occurrence_end"],
                summary=item.get("title", ""),
                description=item.get("description"),
                location=item.get("location"),
                uid=item.get("id"),
                recurrence_id=None,
                rrule=item.get("recurrence"),
            )
            for item in occurrences_between(
                self.stores["calendar"].data.get("items", []), start_date, end_date
            )
        ]

    async def async_get_events(self, hass, start_date, end_date):
        return self._events(start_date, end_date)
