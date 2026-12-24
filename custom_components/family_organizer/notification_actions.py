"""Buttons in notifications: check off a chore, remind again later, or plan a route."""
from __future__ import annotations

from datetime import datetime, timedelta
import logging
import secrets
from urllib.parse import quote

from homeassistant.core import callback
from homeassistant.helpers.storage import Store

from .chore_actions import ChoreError, active_assignee, already_completed, complete_chore
from .const import DOMAIN, EVENT_UPDATED
from .notifications import async_clear, async_send, texts
from .timeutil import local_now, parse_datetime

_LOGGER = logging.getLogger(__name__)
EVENT_ACTION = "mobile_app_notification_action"
PREFIX = "FAMILY_ORGANIZER_"
OPEN_CHORES = "/family-organizer#fo/chores"


def later_minutes(now: datetime, start: datetime | None = None) -> int | None:
    """Return how long "later" is: before the event starts and still on the same day."""
    for minutes in (60, 10):
        moment = now + timedelta(minutes=minutes)
        if moment.date() == now.date() and (start is None or moment + timedelta(minutes=5) <= start):
            return minutes
    return None


class NotificationActions:
    """Remember what each button does, also after a restart of Home Assistant."""

    def __init__(self, hass, stores) -> None:
        self.hass = hass
        self.stores = stores
        self._store = Store(hass, 1, f"{DOMAIN}.notification_actions")
        self.buttons: dict[str, dict] = {}
        self.snoozed: list[dict] = []
        self._unsubscribe: list = []

    async def async_load(self) -> None:
        data = await self._store.async_load() or {}
        self.buttons, self.snoozed = data.get("buttons", {}), data.get("snoozed", [])

    @callback
    def async_start(self) -> None:
        self._unsubscribe = [
            self.hass.bus.async_listen(EVENT_ACTION, self._pressed),
            self.hass.bus.async_listen(EVENT_UPDATED, self._updated),
        ]

    @callback
    def async_stop(self) -> None:
        for unsubscribe in self._unsubscribe:
            unsubscribe()
        self._unsubscribe = []

    @callback
    def _save(self) -> None:
        now = local_now()
        self.buttons = {key: value for key, value in self.buttons.items() if parse_datetime(value["until"]) > now}
        self._store.async_delay_save(lambda: {"buttons": self.buttons, "snoozed": self.snoozed}, 1)

    # Making buttons

    def _button(self, title: str, service: str, notification: dict, **values) -> dict:
        now, token = local_now(), secrets.token_hex(16)
        until = (now + timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0)
        self.buttons[token] = {"service": service, "notification": notification, "until": until.isoformat(), **values}
        self._save()
        return {"action": f"{PREFIX}{token}", "title": title}

    def chore_buttons(self, chore: dict, service: str, people: list[dict], notification: dict) -> list[dict]:
        """``people`` are the owners of the device; it is empty for a family device."""
        text, minutes = texts(self.stores["settings"].data), later_minutes(local_now())
        person_id = people[0]["id"] if len(people) == 1 else active_assignee(chore)
        if person_id:
            result = [self._button(text["done"], service, notification, kind="done", person_id=person_id)]
        else:
            # Someone has to choose who did it.
            result = [{"action": "URI", "title": text["open"], "uri": OPEN_CHORES}]
        if minutes:
            result.append(self._button(text[f"later_{minutes}"], service, notification, kind="later", minutes=minutes))
        return result

    def event_buttons(self, event: dict, service: str, notification: dict) -> list[dict]:
        text, now = texts(self.stores["settings"].data), local_now()
        result = []
        if minutes := later_minutes(now, None if event.get("all_day") else event["occurrence_start"]):
            result.append(self._button(text[f"later_{minutes}"], service, notification, kind="later", minutes=minutes))
        if location := str(event.get("location") or "").strip():
            if location.startswith(("https://", "http://")):
                result.append({"action": "URI", "title": text["link"], "uri": location})
            else:
                uri = f"https://www.google.com/maps/dir/?api=1&destination={quote(location)}"
                result.append({"action": "URI", "title": text["route"], "uri": uri})
        return result

    # Using buttons

    def _chore(self, notification: dict) -> dict | None:
        return next(
            (value for value in self.stores["chores"].data.get("items", []) if value["id"] == notification.get("chore_id")), None
        )

    async def _pressed(self, event) -> None:
        action = str(event.data.get("action") or "")
        if not action.startswith(PREFIX):
            return
        button = self.buttons.get(action.removeprefix(PREFIX))
        settings = self.stores["settings"].data
        if button is None or parse_datetime(button["until"]) <= local_now():
            people = self.stores["people"].data.get("items", [])
            person = next((value for value in people if value.get("user_id") and value["user_id"] == event.context.user_id), {})
            if person.get("notify_service"):
                await async_send(self.hass, person["notify_service"], "Family Organizer", texts(settings)["expired"], f"{DOMAIN}_expired")
            return
        notification = button["notification"]
        if button["kind"] == "later":
            due = local_now() + timedelta(minutes=button["minutes"])
            self.snoozed.append({"due": due.isoformat(), "service": button["service"], "notification": notification})
            self._save()
            return
        if (chore := self._chore(notification)) is None:
            return
        try:
            completion = complete_chore(
                chore, self.stores["chores"].data, settings, self.stores["people"].data, None, button["person_id"], system=True,
            )
        except ChoreError as err:
            _LOGGER.debug("Button had no effect: %s", err)
            await self._clear(chore["id"])
            return
        await self.stores["chores"].async_save()
        self.hass.bus.async_fire(EVENT_UPDATED, {
            "resource": "chores", "collection": "completions", "operation": "create", "item": completion,
        })

    async def _updated(self, event) -> None:
        """Remove the notification everywhere once its chore is done."""
        data = event.data
        if data.get("resource") != "chores":
            return
        item = data.get("item") or {}
        if data.get("operation") == "complete":
            await self._clear(item.get("id"))
        elif data.get("collection") == "completions" and data.get("operation") == "create":
            await self._clear(item.get("chore_id"))

    async def _clear(self, chore_id: str | None) -> None:
        if not chore_id:
            return
        matching = [value for value in self.buttons.values() if value["notification"].get("chore_id") == chore_id]
        for service, tag in {(value["service"], value["notification"]["tag"]) for value in matching}:
            await async_clear(self.hass, service, tag)
        if matching:
            self.buttons = {
                key: value for key, value in self.buttons.items() if value["notification"].get("chore_id") != chore_id
            }
            self._save()

    async def async_send_snoozed(self, now: datetime) -> None:
        """Send the notifications that were postponed until now."""
        due = [value for value in self.snoozed if parse_datetime(value["due"]) <= now]
        if not due:
            return
        self.snoozed = [value for value in self.snoozed if value not in due]
        self._save()
        people = self.stores["people"].data.get("items", [])
        for value in due:
            notification, service = value["notification"], value["service"]
            if parse_datetime(value["due"]).date() != now.date():
                continue
            if notification.get("chore_id"):
                chore = self._chore(notification)
                if chore is None or already_completed(chore, self.stores["chores"].data.get("completions", []), now):
                    continue
                owners = [person for person in people if person["id"] in value["notification"].get("owners", [])]
                buttons = self.chore_buttons(chore, service, owners, notification)
            else:
                event = next((item for item in self.stores.events if item.get("id") == notification.get("event_id")), None)
                if event is None:
                    continue
                buttons = self.event_buttons(
                    {**event, "occurrence_start": parse_datetime(notification["start"])}, service, notification
                )
            await async_send(self.hass, service, notification["title"], notification["message"], notification["tag"], buttons)
