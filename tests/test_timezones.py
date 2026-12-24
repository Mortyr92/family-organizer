"""Local times, daylight saving time and all-day events (stubbed zone: Europe/Amsterdam)."""
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from custom_components.family_organizer.ics import build_ics, keep_local_details, parse_ics
from custom_components.family_organizer.reminders import (
    agenda_message, due_list_deadlines, due_reminders, occurrences_between,
)
from custom_components.family_organizer.timeutil import local_day

TZ = ZoneInfo("Europe/Amsterdam")


def day(value):
    start = datetime.fromisoformat(value).replace(tzinfo=TZ)
    return start, start + timedelta(days=1)


def times(items, value):
    return [o["occurrence_start"].strftime("%H:%M") for o in occurrences_between(items, *day(value))]


def test_panel_times_are_local_and_follow_dst():
    items = [{"id": "s", "title": "Swim", "start": "2027-01-06T19:00:00", "end": "2027-01-06T20:00:00", "recurrence": "FREQ=WEEKLY"}]
    assert times(items, "2027-01-06") == times(items, "2027-07-07") == ["19:00"]
    assert due_reminders(items, datetime(2027, 1, 6, 18, 45, tzinfo=TZ), 15)
    assert due_reminders(items, datetime(2027, 7, 7, 18, 45, tzinfo=TZ), 15)
    assert not due_reminders(items, datetime(2027, 1, 6, 19, 45, tzinfo=TZ), 15)


def test_all_day_event_stays_on_its_own_day():
    items = [{"id": "a", "title": "Off", "start": "2027-01-05", "end": "2027-01-06", "all_day": True}]
    assert [len(occurrences_between(items, *day(f"2027-01-0{n}"))) for n in (4, 5, 6)] == [0, 1, 0]


def test_all_day_series_with_excluded_date():
    items = [{"id": "a", "title": "Off", "start": "2027-03-27", "end": "2027-03-28", "all_day": True,
              "recurrence": "FREQ=DAILY;COUNT=4", "exdates": ["2027-03-29"]}]
    found = [len(occurrences_between(items, *day(value))) for value in ("2027-03-27", "2027-03-28", "2027-03-29", "2027-03-30", "2027-03-31")]
    assert found == [1, 1, 0, 1, 0]


def test_utc_event_is_announced_in_local_time():
    items = [{"id": "d", "title": "Dentist", "start": "2027-01-06T09:00:00+00:00", "end": "2027-01-06T10:00:00+00:00"}]
    assert agenda_message(occurrences_between(items, *day("2027-01-06")), "24") == "10:00 Dentist"


def test_invalid_recurrence_does_not_hide_other_events():
    items = [
        {"id": "x", "title": "Bad", "start": "2027-01-06T09:00:00", "end": "2027-01-06T10:00:00", "recurrence": "FREQ=NOPE"},
        {"id": "y", "title": "Good", "start": "2027-01-06T11:00:00", "end": "2027-01-06T12:00:00"},
    ]
    assert times(items, "2027-01-06") == ["11:00"]


def test_list_deadline_is_local():
    lists = [{"id": "l", "name": "Shop", "deadline": "2027-07-01T12:00"}]
    assert due_list_deadlines(lists, [], datetime(2027, 7, 1, 11, 0, tzinfo=TZ))


def test_local_day_uses_local_midnight():
    assert local_day("2027-01-05T23:30:00+00:00") == "2027-01-06"
    assert local_day("2027-01-05") == local_day("2027-01-05T10:00:00") == "2027-01-05"


ICS = """BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
UID:swim
SUMMARY:Swim
DTSTART;TZID=Europe/Amsterdam:20270106T190000
DTEND;TZID=Europe/Amsterdam:20270106T200000
RRULE:FREQ=WEEKLY
EXDATE;TZID=Europe/Amsterdam:20270714T190000
END:VEVENT
BEGIN:VEVENT
UID:swim
SUMMARY:Swim (moved)
RECURRENCE-ID;TZID=Europe/Amsterdam:20270113T190000
DTSTART;TZID=Europe/Amsterdam:20270113T203000
DTEND;TZID=Europe/Amsterdam:20270113T213000
END:VEVENT
BEGIN:VEVENT
UID:floating
SUMMARY:Floating
DTSTART:20270107T080000
DTEND:20270107T090000
END:VEVENT
END:VCALENDAR
"""


def test_synced_series_follows_dst_with_exclusions_and_moved_occurrence():
    items = parse_ics(ICS)
    assert times(items, "2027-01-06") == times(items, "2027-07-07") == ["19:00"]
    assert times(items, "2027-07-14") == []
    assert times(items, "2027-01-13") == ["20:30"]
    assert times(items, "2027-01-07") == ["08:00"]
    assert len({item["id"] for item in items}) == 3


def test_export_keeps_local_times_and_exclusions():
    items = parse_ics(build_ics(parse_ics(ICS)).decode())
    assert times(items, "2027-07-07") == ["19:00"]
    assert times(items, "2027-07-14") == []
    assert b"BEGIN:VTIMEZONE" in build_ics(items)


def test_sync_keeps_family_details_but_takes_calendar_changes():
    previous = parse_ics(ICS)
    previous[0].update(person_ids=["kid"], category="sport", reminder_minutes=60, shared=False, title="Local title")
    del previous[1]  # The moved occurrence is new.
    fresh = parse_ics(ICS)
    keep_local_details(fresh, previous)
    for event in fresh[:2]:
        assert (event["person_ids"], event["category"], event["reminder_minutes"], event["shared"]) == (["kid"], "sport", 60, False)
    assert fresh[0]["title"] == "Swim"
    assert fresh[2]["person_ids"] == [] and "category" not in fresh[2]


def test_export_of_a_removed_day():
    items = [{"id": "s", "title": "Swim", "start": "2027-01-06T19:00:00", "end": "2027-01-06T20:00:00",
              "recurrence": "FREQ=WEEKLY", "exdates": ["2027-07-14"]}]
    exported = parse_ics(build_ics(items).decode())
    assert times(items, "2027-07-14") == times(exported, "2027-07-14") == []
    assert times(items, "2027-07-21") == times(exported, "2027-07-21") == ["19:00"]
