"""Chores that start or end in the house: from automations and NFC tags."""
from __future__ import annotations

from datetime import timedelta
import logging
from uuid import uuid4

from .chore_actions import ChoreError, active_assignee, already_completed, complete_chore
from .const import DOMAIN, EVENT_UPDATED
from .logic import chore_due
from .notifications import async_send, texts
from .timeutil import local_now

_LOGGER = logging.getLogger(__name__)
EVENT_TAG = "tag_scanned"
KEEP_DAYS = 7


def find_people(people: list[dict], wanted: str | list[str] | None) -> list[dict]:
    """Find family members by name or ID."""
    names = [wanted] if isinstance(wanted, str) else wanted or []
    result = []
    for name in (str(value).strip() for value in names):
        if not name:
            continue
        person = next((p for p in people if p.get("id") == name or p.get("name", "").casefold() == name.casefold()), None)
        if person is None:
            known = ", ".join(p.get("name", "") for p in people)
            raise ValueError(f"Family member {name} does not exist. Known: {known}")
        result.append(person)
    return result


def find_chore(chores: dict, title: str, paused: bool = False) -> dict | None:
    """Find a chore by title; one that still has to be done today goes first."""
    now = local_now()
    matches = [value for value in chores.get("items", []) if value.get("title", "").strip().casefold() == title.strip().casefold()]
    done = chores.get("completions", [])
    return next(
        (value for value in matches if chore_due(value, now.date(), paused) and not already_completed(value, done, now)),
        matches[-1] if matches else None,
    )


def add_chore(chores: dict, people: list[dict], data: dict) -> tuple[dict, bool]:
    """Add a one-time chore; return the open one if the same chore still has to be done."""
    now = local_now()
    today = now.date()
    items, completions = chores.setdefault("items", []), chores.setdefault("completions", [])
    title, due_date = data["title"].strip(), str(data.get("due_date") or today.isoformat())
    if not title:
        raise ValueError("Give the chore a title")
    for chore in items:
        if (
            chore.get("schedule") == "once" and chore.get("title", "").casefold() == title.casefold()
            and chore.get("due_date") == due_date and not already_completed(chore, completions, now)
        ):
            return chore, False
    # Chores from automations are many and short-lived; points stay in the history.
    oldest = (today - timedelta(days=KEEP_DAYS)).isoformat()
    items[:] = [value for value in items if not (value.get("from_automation") and value.get("due_date", "") < oldest)]
    assignees = find_people(people, data.get("person"))
    chore = {
        "id": uuid4().hex, "title": title, "description": data.get("description", ""), "points": int(data.get("points", 5)),
        "icon": data.get("icon") or "mdi:check-circle-outline", "schedule": "once", "due_date": due_date,
        "due_time": data.get("due_time") or None, "created": min(today.isoformat(), due_date), "daypart": "custom",
        "assignee_ids": [person["id"] for person in assignees], "is_free": not assignees, "expires_at": due_date if not assignees else None,
        "rotate": False, "rotation_index": 0, "shared": True, "notify_to": data.get("notify_to") or "people",
        "alarm_enabled": False, "alarm_person_ids": [], "from_automation": True,
    }
    items.append(chore)
    return chore, True


class TagListener:
    """Check off a chore when its NFC tag is scanned."""

    def __init__(self, hass, stores) -> None:
        self.hass = hass
        self.stores = stores
        self._unsubscribe = None

    def async_start(self) -> None:
        self._unsubscribe = self._unsubscribe or self.hass.bus.async_listen(EVENT_TAG, self._scanned)

    def async_stop(self) -> None:
        if self._unsubscribe:
            self._unsubscribe()
            self._unsubscribe = None

    async def _scanned(self, event) -> None:
        chores, settings = self.stores["chores"].data, self.stores["settings"].data
        people = self.stores["people"].data
        tag_id = event.data.get("tag_id")
        linked = [value for value in chores.get("items", []) if tag_id and value.get("tag_id") == tag_id]
        if not linked:
            return
        user_id, now = event.context.user_id, local_now()
        scanner = next((value for value in people.get("items", []) if user_id and value.get("user_id") == user_id), None)
        planned = [value for value in linked if chore_due(value, now.date(), bool(settings.get("chores_paused")))]
        results = []
        for chore in planned:
            person_id = active_assignee(chore)
            if scanner and (chore.get("is_free") or (not person_id and scanner["id"] in (chore.get("assignee_ids") or []))):
                person_id = scanner["id"]
            try:
                completion = complete_chore(chore, chores, settings, people, None, person_id, system=True)
            except ChoreError:
                results.append((chore, "already_done"))
                continue
            results.append((chore, "checked_off"))
            await self.stores["chores"].async_save()
            self.hass.bus.async_fire(EVENT_UPDATED, {
                "resource": "chores", "collection": "completions", "operation": "create", "item": completion,
            })
        if scanner and scanner.get("notify_service"):
            # A scan shows nothing by itself, so tell the phone what happened.
            for chore, result in results or [(linked[0], "not_planned")]:
                await async_send(
                    self.hass, scanner["notify_service"], chore.get("title", ""), texts(settings)[result], f"{DOMAIN}_tag_{chore['id']}"
                )


def known_tags(hass) -> list[dict[str, str]]:
    """List the NFC tags that Home Assistant knows."""
    tags = [
        {"id": state.attributes["tag_id"], "name": state.name}
        for state in hass.states.async_all("tag") if state.attributes.get("tag_id")
    ]
    return sorted(tags, key=lambda tag: tag["name"].casefold())
