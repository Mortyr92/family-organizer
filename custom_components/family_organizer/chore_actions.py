"""Chore completion rules shared by the panel and the Home Assistant service."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from uuid import uuid4

from homeassistant.exceptions import Unauthorized

from .logic import chore_due
from .permissions import capabilities_for, check_capability, person_for
from .timeutil import local_day, local_now, parse_datetime

# The panel offers a continuous chore again after the same delay.
CONTINUOUS_DELAY = timedelta(seconds=20)


class ChoreError(ValueError):
    """The chore cannot be completed now."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code


def active_assignee(chore: dict) -> str | None:
    """Return whose turn it is, or None when that is not one person."""
    ids = chore.get("assignee_ids") or []
    if not ids or chore.get("is_free"):
        return None
    if chore.get("rotate"):
        return ids[int(chore.get("rotation_index", 0)) % len(ids)]
    return ids[0] if len(ids) == 1 else None


def already_completed(chore: dict, completions: list[dict], now: datetime) -> bool:
    """A chore counts once a day; a continuous chore can be repeated."""
    done = [
        value.get("completed_at", "") for value in completions
        if value.get("chore_id") == chore["id"] and not value.get("adjustment")
    ]
    if chore.get("continuous"):
        return any(now - parse_datetime(value) < CONTINUOUS_DELAY for value in done if value)
    return any(local_day(value) == now.date().isoformat() for value in done)


def complete_chore(
    chore: dict, chores: dict, settings: dict, people: dict, user,
    person_id: str | None = None, target: str = "savings", *, system: bool = False, require_person: bool = False,
) -> dict:
    """Validate and record a completion. ``system`` is an automation without a user."""
    now = local_now()
    person = None if system else person_for(user, settings, people)
    known = {value.get("id") for value in people.get("items", []) if value.get("id")}
    if person_id and person_id not in known:
        raise ChoreError("invalid_person", "Invalid person")
    completed_by = person_id or (person or {}).get("id") or active_assignee(chore)
    if require_person and not completed_by:
        raise ChoreError("invalid_person", "Invalid person")
    if not system and not capabilities_for(user, settings, people)["complete_any_chore"]:
        check_capability(user, "chores", "complete_own_chores", settings, None if chore.get("is_free") else chore, people)
        # For free chores, allow selecting who completed it.
        if not chore.get("is_free") and completed_by != (person or {}).get("id"):
            raise Unauthorized(context=None)
        if not chore_due(chore, now.date(), bool(settings.get("chores_paused"))):
            raise ChoreError("not_due", "This chore is not planned for today")
    completions = chores.setdefault("completions", [])
    if already_completed(chore, completions, now):
        raise ChoreError("already_completed", "This chore is already completed for today")
    completion = {
        "id": uuid4().hex,
        "chore_id": chore["id"],
        "person_id": completed_by,
        "completed_at": now.astimezone(timezone.utc).isoformat(),
        "points": int(chore.get("points", 0)),
        "adjustment": False,
        "target": target or "savings",
    }
    completions.append(completion)
    # Preserve the old shape for existing automations while history is canonical.
    chore.setdefault("completed", []).append(completion["completed_at"])
    if chore.get("rotate") and chore.get("assignee_ids"):
        chore["rotation_index"] = (int(chore.get("rotation_index", 0)) + 1) % len(chore["assignee_ids"])
    return completion
