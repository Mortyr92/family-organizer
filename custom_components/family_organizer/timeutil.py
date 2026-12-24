"""Time zone helpers: values without an offset are Home Assistant local time."""
from __future__ import annotations

from datetime import datetime
from functools import lru_cache
from zoneinfo import ZoneInfo

from homeassistant.util import dt as dt_util


def local_zone():
    """Return the time zone configured in Home Assistant."""
    return dt_util.DEFAULT_TIME_ZONE


def local_now() -> datetime:
    return datetime.now(local_zone())


@lru_cache(maxsize=None)
def get_zone(name: str | None) -> ZoneInfo | None:
    """Return a cached zone. The first lookup of a name reads from disk."""
    if not name:
        return None
    try:
        return ZoneInfo(name)
    except (KeyError, ValueError, OSError):
        return None


def parse_datetime(value: str) -> datetime:
    """Parse an ISO date or date-time; the panel stores local times without an offset."""
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=local_zone())


def event_times(item: dict) -> tuple[datetime, datetime]:
    """Return start and end in the zone the event was made in, so repeats follow DST."""
    start, end = parse_datetime(item["start"]), parse_datetime(item["end"])
    if item.get("all_day"):
        return start, end
    zone = get_zone(item.get("timezone"))
    return (start.astimezone(zone), end.astimezone(zone)) if zone else (start, end)


def local_day(value: str) -> str:
    """Return the local calendar day (YYYY-MM-DD) of a stored timestamp."""
    if len(value) <= 10:
        return value
    try:
        return parse_datetime(value).astimezone(local_zone()).date().isoformat()
    except ValueError:
        return value[:10]
