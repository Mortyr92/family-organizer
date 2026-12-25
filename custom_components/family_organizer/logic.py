"""Pure business logic."""
from __future__ import annotations

from calendar import monthrange
from datetime import date, datetime, time, timedelta

from .recipe_units import convert_ingredient
from .timeutil import local_day, local_now


def _next_month(day: date) -> date:
    """Return the same day next month, or the last day of a shorter month."""
    year, month = (day.year + 1, 1) if day.month == 12 else (day.year, day.month + 1)
    return date(year, month, min(day.day, monthrange(year, month)[1]))


def _available_again(chore: dict, day: date, following) -> bool:
    """Without a fixed day a chore stays available until it is done, and returns a period later."""
    completed = [value for value in map(local_day, chore.get("completed", [])) if value <= day.isoformat()]
    if not completed:
        return True
    last = date.fromisoformat(max(completed))
    # On the day itself it is still shown, as done.
    return day == last or day >= following(last)


def chore_due(chore: dict, day: date, paused: bool = False) -> bool:
    schedule = chore.get("schedule", "once")
    created = date.fromisoformat(chore.get("created", day.isoformat())[:10])
    if day < created:
        return False
    if schedule in ("", "once"):
        return day == date.fromisoformat((chore.get("due_date") or chore.get("created") or day.isoformat())[:10])
    if paused:
        return False
    if schedule == "daily":
        return True
    if schedule == "weekly":
        weekdays = [int(value) for value in chore.get("weekdays", [])]
        if weekdays:
            return day.weekday() in weekdays
        return _available_again(chore, day, lambda last: last + timedelta(days=7))
    if schedule.startswith("weekly:"):
        return day.strftime("%A").lower() in schedule.split(":", 1)[1].lower().split(",")
    if schedule == "monthly":
        if chore.get("month_day"):
            return day.day == int(chore["month_day"])
        return _available_again(chore, day, _next_month)
    if schedule in ("custom", "interval") or schedule.startswith("interval:"):
        interval = max(1, int(
            chore.get("interval_days") or (
                schedule.split(":", 1)[1] if ":" in schedule else 1
            )
        ))
        return (day - created).days % interval == 0
    return schedule == day.isoformat()


def chore_overdue(chore: dict, day: date, now: datetime | None = None) -> bool:
    """Return whether an incomplete occurrence has passed its due date/time."""
    now = now or local_now()
    if day > now.date() or not chore_due(chore, day):
        return False
    completed = any(local_day(value) == day.isoformat() for value in chore.get("completed", []))
    if completed:
        return False
    if day < now.date():
        return True
    due_time = chore.get("due_time")
    return bool(due_time and now.time().replace(tzinfo=None) > time.fromisoformat(due_time))


DEFAULT_DAYPARTS = {
    "morning": {"start": "07:00", "end": "11:59"},
    "afternoon": {"start": "12:00", "end": "17:59"},
    "evening": {"start": "18:00", "end": "23:59"},
}


def chore_status(
    chore: dict,
    day: date,
    now: datetime | None = None,
    dayparts: dict | None = None,
    completed: bool = False,
) -> str:
    """Return one of: done, expired, retry, late, upcoming, active."""
    now = now or local_now()
    if completed:
        return "done"
    is_free = bool(chore.get("is_free"))
    if is_free:
        expires_at = chore.get("expires_at")
        if expires_at and now.date() > date.fromisoformat(expires_at[:10]):
            return "expired"
    dayparts = dayparts or DEFAULT_DAYPARTS
    daypart = chore.get("daypart") or "custom"
    start_time = end_time = None
    if daypart in dayparts:
        entry = dayparts.get(daypart) or {}
        start_time = time.fromisoformat(entry["start"]) if entry.get("start") else None
        end_time = time.fromisoformat(entry["end"]) if entry.get("end") else None
    due_time = chore.get("due_time")
    deadline_time = time.fromisoformat(due_time) if due_time else end_time
    if day > now.date():
        return "upcoming"
    if day == now.date() and start_time and now.time().replace(tzinfo=None) < start_time:
        return "upcoming"
    if day < now.date() or (deadline_time and now.time().replace(tzinfo=None) > deadline_time):
        if chore.get("retry_allowed"):
            retry_minutes = int(chore.get("retry_minutes") or 60)
            deadline_dt = datetime.combine(day, deadline_time or time(23, 59))
            if hasattr(now, "tzinfo") and now.tzinfo is not None:
                deadline_dt = deadline_dt.replace(tzinfo=now.tzinfo)
            if now <= deadline_dt + timedelta(minutes=retry_minutes):
                return "retry"
        return "expired" if is_free else "late"
    return "active"


def points_by_person(
    chores: list[dict], start: date, days: int = 7, completions: list[dict] | None = None
) -> dict[str, int]:
    valid = {(start + timedelta(days=i)).isoformat() for i in range(days)}
    totals: dict[str, int] = {}
    if completions is not None:
        for completion in completions:
            if local_day(completion.get("completed_at", "")) not in valid:
                continue
            person = completion.get("person_id")
            if person:
                totals[person] = totals.get(person, 0) + int(completion.get("points", 0))
        return totals
    for chore in chores:
        completed = sum(1 for item in chore.get("completed", []) if local_day(item) in valid)
        people = chore.get("assignee_ids") or [chore.get("assignee_id")]
        person = people[int(chore.get("rotation_index", 0)) % len(people)] if people and people[0] else None
        if person and completed:
            totals[person] = totals.get(person, 0) + int(chore.get("points", 0)) * completed
    return totals


def leaderboard(
    chores: list[dict], period: str, today: date | None = None, completions: list[dict] | None = None
) -> dict[str, int]:
    """Calculate the points earned in the calendar week or month.

    The completion history knows who did a chore, also when it rotates. Buying a
    reward spends points but does not make them less earned.
    """
    today = today or local_now().date()
    if period == "month":
        start = today.replace(day=1)
        next_month = (start.replace(day=28) + timedelta(days=4)).replace(day=1)
        days = (next_month - start).days
    else:
        start = today - timedelta(days=today.weekday())
        days = 7
    if completions is not None:
        completions = [value for value in completions if not value.get("reward_id")]
    return points_by_person(chores, start, days, completions)


def merge_grocery_item(items: list[dict], candidate: dict, list_type: str = "groceries") -> tuple[dict, bool]:
    """Merge equivalent unchecked items in the same routed list.

    To-do lists have no quantities, so duplicate to-do titles are never merged;
    only shopping/groceries lists combine matching items by summing quantity.
    """
    if list_type == "todo":
        items.append(candidate)
        return candidate, False
    for item in items:
        same = (
            not item.get("checked")
            and item.get("list_id", "default") == candidate.get("list_id", "default")
            and item.get("name", "").strip().casefold() == candidate.get("name", "").strip().casefold()
            and item.get("unit", "") == candidate.get("unit", "")
        )
        if same:
            item["quantity"] = round(float(item.get("quantity", 1)) + float(candidate.get("quantity", 1)), 3)
            item["store"] = candidate.get("store") or item.get("store", "")
            item["assignee_id"] = candidate.get("assignee_id") or item.get("assignee_id")
            return item, True
    items.append(candidate)
    return candidate, False


def recipe_items(
    recipe: dict, servings: float, selected: list[int] | None, list_id: str, creator_id: str | None,
    unit_system: str | None = None,
) -> list[dict]:
    """Convert selected, scaled recipe ingredients to grocery items."""
    base = float(recipe.get("servings") or 1)
    wanted = set(selected) if selected is not None else None
    output = []
    for index, ingredient in enumerate(recipe.get("ingredients", [])):
        if wanted is not None and index not in wanted:
            continue
        if unit_system:
            ingredient = convert_ingredient(ingredient, unit_system)
        output.append({
            "name": ingredient.get("name", ""),
            "quantity": round(float(ingredient.get("amount", 0)) * servings / base, 3),
            "unit": ingredient.get("unit", ""),
            "category": ingredient.get("category", "Other"),
            "checked": False,
            "list_id": ingredient.get("list_id") or list_id,
            "store": ingredient.get("store", ""),
            "creator_id": creator_id,
            "shared": True,
        })
    return output
