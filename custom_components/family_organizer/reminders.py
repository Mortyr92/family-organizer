"""Event reminders and the daily agenda digest."""
from __future__ import annotations

from datetime import date, datetime, time, timedelta, timezone
import logging

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.event import async_track_time_change

from .const import DOMAIN, EVENT_REMINDER
from .notifications import async_notify, async_send, day_before, event_message, format_time, texts
from .logic import DEFAULT_DAYPARTS, chore_due, chore_overdue
from .recurrence import expand_occurrences
from .travel import LOOK_AHEAD
from .timeutil import event_times, local_day, local_zone, parse_datetime

_LOGGER = logging.getLogger(__name__)
CHECK_INTERVAL = timedelta(seconds=60)
# After a hiccup, reminders up to this old are still sent.
MAX_CATCH_UP = timedelta(minutes=30)
ALL_DAY_TIME = "09:00"


def occurrences_between(items: list[dict], start: datetime, end: datetime) -> list[dict]:
    """Expand calendar items into local-time occurrences overlapping [start, end)."""
    output = []
    zone = local_zone()
    for item in items:
        try:
            first, last = event_times(item)
            duration = last - first
            occurrences = expand_occurrences(first, item.get("recurrence"), end, item.get("exdates"))
        except (KeyError, ValueError, TypeError):
            continue
        for occurrence in occurrences:
            finish = (occurrence + duration).astimezone(zone)
            occurrence = occurrence.astimezone(zone)
            if occurrence < end and (finish > start or occurrence >= start):
                output.append({**item, "occurrence_start": occurrence, "occurrence_end": finish})
    return sorted(output, key=lambda value: value["occurrence_start"])


def reminder_lead(item: dict, default_minutes: int) -> int | None:
    """Return the minutes before the start (whole days for all-day events), or None for no reminder."""
    minutes = item.get("reminder_minutes")
    if minutes in (None, ""):
        # The default is for events with a start time only.
        minutes = -1 if item.get("all_day") else default_minutes
    return None if int(minutes) < 0 else int(minutes)


def due_reminders(items: list[dict], now: datetime, default_minutes: int, lookahead: timedelta = CHECK_INTERVAL) -> list[dict]:
    """Return occurrences whose reminder moment falls within [now, now + lookahead)."""
    due = []
    for item in items:
        try:
            minutes = reminder_lead(item, default_minutes)
            if minutes is None:
                continue
            horizon = now + lookahead + timedelta(minutes=minutes, days=1)
            for occurrence in occurrences_between([item], now, horizon):
                start = occurrence["occurrence_start"]
                if occurrence.get("all_day") or occurrence.get("reminder_time"):
                    at = time.fromisoformat(occurrence.get("reminder_time") or ALL_DAY_TIME)
                    remind_at = datetime.combine(day_before(start.date(), minutes), at, tzinfo=start.tzinfo)
                else:
                    remind_at = start.astimezone(timezone.utc) - timedelta(minutes=minutes)
                if now <= remind_at < now + lookahead:
                    due.append({**occurrence, "reminder_minutes": minutes, "remind_at": remind_at})
        except (ValueError, TypeError):
            # One damaged event must not stop the reminders of the others.
            _LOGGER.debug("Skipped the reminder of event %s", item.get("id"), exc_info=True)
    return due


def agenda_message(occurrences: list[dict], time_format: str, language: str = "en") -> str:
    text = texts({"language": language})
    if not occurrences:
        return text["nothing"]
    lines = []
    for occurrence in occurrences:
        when = text["all_day"] if occurrence.get("all_day") else format_time(occurrence["occurrence_start"], time_format)
        location = f" · {occurrence['location']}" if occurrence.get("location") else ""
        lines.append(f"{when} {occurrence.get('title', '')}{location}")
    return "\n".join(lines)


def due_list_deadlines(lists: list[dict], items: list[dict], now: datetime, lookahead: timedelta = CHECK_INTERVAL) -> list[dict]:
    """Return list/item deadlines whose one-hour-before moment falls within [now, now + lookahead)."""
    due = []
    list_names = {lst["id"]: lst.get("name", "") for lst in lists}
    for entry, kind in [(lst, "list") for lst in lists] + [(item, "item") for item in items]:
        deadline = entry.get("deadline")
        if not deadline:
            continue
        try:
            when = parse_datetime(deadline)
        except (ValueError, TypeError):
            continue
        remind_at = when.astimezone(timezone.utc) - timedelta(hours=1)
        if now <= remind_at < now + lookahead:
            due.append({
                "id": entry.get("id"), "kind": kind, "deadline": when,
                "title": entry.get("title") or entry.get("name", ""),
                "list_id": entry.get("list_id") or entry.get("id"),
                "list_name": list_names.get(entry.get("list_id") or entry.get("id"), ""),
                "assignee_id": entry.get("assignee_id"), "creator_id": entry.get("creator_id"),
                "private": not entry.get("shared", True)
                or any(lst["id"] == entry.get("list_id") and not lst.get("shared", True) for lst in lists),
            })
    return due


class ReminderScheduler:
    """Checks once a minute for reminders and the daily agenda."""

    def __init__(self, hass: HomeAssistant, stores) -> None:
        self.hass = hass
        self.stores = stores
        # Makes the buttons in notifications.
        self.actions = None
        self.travel = None
        self._sent: set[str] = set()
        self._agenda_day: str | None = None
        self._unsub = None
        self._checked_until: datetime | None = None

    @callback
    def async_start(self) -> None:
        if self._unsub is None:
            self._unsub = async_track_time_change(self.hass, self._tick, second=0)

    @callback
    def async_stop(self) -> None:
        if self._unsub:
            self._unsub()
            self._unsub = None

    @property
    def settings(self) -> dict:
        return self.stores["settings"].data

    def _window(self, now: datetime) -> tuple[datetime, timedelta]:
        """Return the period since the previous check, so no minute is skipped or sent early."""
        end = now + timedelta(seconds=1)
        start = max(self._checked_until or now.replace(second=0, microsecond=0), end - MAX_CATCH_UP)
        self._checked_until = end
        return start, end - start

    async def _tick(self, now: datetime) -> None:
        settings = self.settings
        now = now.astimezone(local_zone())
        start, period = self._window(now)
        if period <= timedelta(0) or not settings.get("reminders_enabled", True):
            return
        items = self.stores.events
        default = settings.get("default_reminder_minutes", 15)
        for reminder in due_reminders(items, start, 15 if default in (None, "") else int(default), period):
            key = f"{reminder.get('id')}|{reminder['occurrence_start'].isoformat()}|{reminder['reminder_minutes']}"
            if key in self._sent:
                continue
            self._sent.add(key)
            await self._deliver(reminder, settings, now.date())
        if len(self._sent) > 2000:
            self._sent = set(list(self._sent)[-1000:])
        groceries = self.stores["groceries"].data
        for reminder in due_list_deadlines(groceries.get("lists", []), groceries.get("items", []), start, period):
            key = f"list|{reminder['kind']}|{reminder['id']}|{reminder['deadline'].isoformat()}"
            if key in self._sent:
                continue
            self._sent.add(key)
            await self._deliver_list_reminder(reminder, settings)
        await self._check_chore_alarms(now, settings, start, period)
        if self.actions:
            await self.actions.async_send_snoozed(now)
        if settings.get("chore_overdue_notify_enabled"):
            await self._check_overdue_chores(now, settings)
        digest = settings.get("daily_agenda_time") or ""
        if digest and now.strftime("%H:%M") == digest and self._agenda_day != now.date().isoformat():
            self._agenda_day = now.date().isoformat()
            day_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
            today = occurrences_between(items, day_start, day_start + timedelta(days=1))
            # This goes to everyone, so leave private events out.
            today = [item for item in today if item.get("shared", True)]
            message = agenda_message(today, str(settings.get("time_format", "24")), str(settings.get("language", "en")))
            await async_notify(self.hass, settings, texts(settings)["agenda"], message, f"{DOMAIN}_agenda", to="family")
        if self.travel:
            # Last, because looking up a route can take a while.
            trips = [item for item in items if item.get("travel_notify") and not item.get("all_day")]
            await self.travel.async_check(now, occurrences_between(trips, now, now + LOOK_AHEAD), settings)

    async def _deliver(self, reminder: dict, settings: dict, today: date) -> None:
        everyone = self.stores["people"].data.get("items", [])
        private = not reminder.get("shared", True)
        ids = reminder.get("person_ids") or ([reminder.get("creator_id")] if private else [])
        people = [person for person in everyone if person.get("id") in ids]
        title, message = str(reminder.get("title") or "Family Organizer"), event_message(reminder, today, settings)
        self.hass.bus.async_fire(EVENT_REMINDER, {
            "event_id": reminder.get("id"), "title": reminder.get("title", ""),
            "start": reminder["occurrence_start"].isoformat(), "location": reminder.get("location"),
            "person_ids": reminder.get("person_ids") or [], "people": [p.get("name", "") for p in people], "message": message,
        })
        tag = f"{DOMAIN}_{reminder.get('id')}"

        def buttons(service, _owners, text):
            return self.actions and self.actions.event_buttons(reminder, service, {
                "title": title, "message": text, "tag": tag, "event_id": reminder.get("id"),
                "start": reminder["occurrence_start"].isoformat(),
            })

        await async_notify(self.hass, settings, title, message, tag, people, reminder.get("notify_to"), private, buttons)

    async def _deliver_list_reminder(self, reminder: dict, settings: dict) -> None:
        text = texts(settings)
        when = format_time(reminder["deadline"].astimezone(local_zone()), str(settings.get("time_format", "24")))
        suffix = f" ({reminder['list_name']})" if reminder["kind"] == "item" and reminder["list_name"] else ""
        message = f"{text['deadline']} {text['at']} {when}{suffix}"
        self.hass.bus.async_fire(EVENT_REMINDER, {
            "list_reminder": True, "item_id": reminder["id"], "kind": reminder["kind"],
            "deadline": reminder["deadline"].isoformat(), "title": reminder.get("title", ""),
            "list_id": reminder.get("list_id"), "message": message,
        })
        person_id = reminder["assignee_id"] or (reminder["creator_id"] if reminder["private"] else None)
        people = [p for p in self.stores["people"].data.get("items", []) if person_id and p.get("id") == person_id]
        await async_notify(
            self.hass, settings, reminder.get("title") or "Family Organizer", message,
            f"{DOMAIN}_list_{reminder['id']}", people, private=reminder["private"],
        )

    def _chore_deadline(self, chore: dict, day: date, dayparts: dict, tzinfo) -> datetime | None:
        due_time = chore.get("due_time")
        if due_time:
            try:
                deadline_time = time.fromisoformat(due_time)
            except ValueError:
                return None
        else:
            daypart = chore.get("daypart") or "custom"
            entry = (dayparts or {}).get(daypart) or (DEFAULT_DAYPARTS.get(daypart) or {})
            end = entry.get("end") if isinstance(entry, dict) else None
            deadline_time = time.fromisoformat(end) if end else None
        if deadline_time is None:
            return None
        return datetime.combine(day, deadline_time, tzinfo=tzinfo)

    def _chore_alarm_people(self, chore: dict, people: dict[str, dict]) -> list[dict]:
        if chore.get("is_free"):
            ids = [value for value in (chore.get("alarm_person_ids") or []) if value in people]
            return [people[value] for value in ids]
        ids = list(chore.get("assignee_ids") or [])
        if ids and chore.get("rotate"):
            ids = [ids[int(chore.get("rotation_index", 0)) % len(ids)]]
        return [people[value] for value in ids if value in people]

    def _chore_notify_at(self, chore: dict, day: date, dayparts: dict, tzinfo) -> datetime | None:
        """Return the chosen time, or for older chores a number of minutes before the deadline."""
        if chore.get("alarm_time"):
            return datetime.combine(day, time.fromisoformat(chore["alarm_time"]), tzinfo=tzinfo)
        deadline = self._chore_deadline(chore, day, dayparts, tzinfo)
        return deadline and deadline - timedelta(minutes=max(1, int(chore.get("alarm_minutes") or 30)))

    async def _check_chore_alarms(self, now: datetime, settings: dict, start: datetime, period: timedelta) -> None:
        """Send the notifications of chores and routines planned for today."""
        chores = self.stores["chores"].data.get("items", [])
        completions = self.stores["chores"].data.get("completions", [])
        people = {p.get("id"): p for p in self.stores["people"].data.get("items", []) if p.get("id")}
        dayparts = settings.get("chore_dayparts") or DEFAULT_DAYPARTS
        today = now.date()
        for chore in chores:
            if not chore.get("alarm_enabled"):
                continue
            try:
                if not chore_due(chore, today, bool(settings.get("chores_paused"))):
                    continue
                notify_at = self._chore_notify_at(chore, today, dayparts, now.tzinfo)
            except (ValueError, TypeError):
                continue
            if notify_at is None or not start <= notify_at < start + period:
                continue
            if any(
                value.get("chore_id") == chore.get("id")
                and not value.get("adjustment")
                and local_day(value.get("completed_at", "")) == today.isoformat()
                for value in completions
            ):
                continue
            key = f"chore_alarm|{chore.get('id')}|{notify_at.isoformat()}"
            if key in self._sent:
                continue
            self._sent.add(key)
            people_to_notify = self._chore_alarm_people(chore, people)
            text = texts(settings)
            message = text["chore"]
            if chore.get("due_time"):
                due = format_time(datetime.combine(today, time.fromisoformat(chore["due_time"])), str(settings.get("time_format", "24")))
                message = f"{message}, {text['before']} {due}"
            self.hass.bus.async_fire(EVENT_REMINDER, {
                "chore_alarm": True, "chore_id": chore.get("id"),
                "title": chore.get("title", ""),
                "person_ids": [person.get("id") for person in people_to_notify],
                "message": message,
            })
            await self._notify_chore(chore, message, people_to_notify, settings, chore.get("notify_to"))

    async def async_chore_added(self, chore: dict) -> None:
        """Tell right away that an automation added a chore."""
        people = {p.get("id"): p for p in self.stores["people"].data.get("items", []) if p.get("id")}
        settings = self.settings
        if settings.get("reminders_enabled", True):
            await self._notify_chore(
                chore, chore.get("description") or texts(settings)["new_chore"], self._chore_alarm_people(chore, people),
                settings, chore.get("notify_to"),
            )

    async def _notify_chore(self, chore: dict, message: str, people: list[dict], settings: dict, to: str | None) -> None:
        title, tag = str(chore.get("title") or "Family Organizer"), f"{DOMAIN}_chore_{chore.get('id')}"

        def buttons(service, owners, text):
            return self.actions and self.actions.chore_buttons(chore, service, owners, {
                "title": title, "message": text, "tag": tag, "chore_id": chore["id"], "owners": [p["id"] for p in owners],
            })

        await async_notify(
            self.hass, settings, title, message, tag, people, to, not chore.get("shared", True), buttons
        )

    async def _check_overdue_chores(self, now: datetime, settings: dict) -> None:
        """Notify the assignee (and an optional extra device) when a chore becomes overdue."""
        chores = self.stores["chores"].data.get("items", [])
        people = {p.get("id"): p for p in self.stores["people"].data.get("items", [])}
        day = now.date()
        for chore in chores:
            try:
                if not chore_overdue(chore, day, now):
                    continue
            except (ValueError, TypeError):
                continue
            key = f"chore_overdue|{chore.get('id')}|{day.isoformat()}"
            if key in self._sent:
                continue
            self._sent.add(key)
            assignees = chore.get("assignee_ids") or []
            if assignees and chore.get("rotate"):
                assignees = [assignees[int(chore.get("rotation_index", 0)) % len(assignees)]]
            assigned_people = [people[pid] for pid in assignees if pid in people]
            title, message = str(chore.get("title") or "Family Organizer"), texts(settings)["overdue"]
            self.hass.bus.async_fire(EVENT_REMINDER, {
                "chore_overdue": True, "chore_id": chore.get("id"),
                "title": chore.get("title", ""), "person_ids": assignees, "message": message,
            })
            tag = f"{DOMAIN}_chore_{chore.get('id')}"
            await self._notify_chore(chore, message, assigned_people, settings, None)
            if extra := str(settings.get("chore_overdue_extra_service") or "").strip():
                names = ", ".join(p.get("name", "") for p in assigned_people)
                await async_send(self.hass, extra, title, f"{message} · {names}" if names else message, tag)
