"""Recipients, texts and timing of notifications (stubbed zone: Europe/Amsterdam)."""
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from custom_components.family_organizer.notifications import event_message, recipients
from custom_components.family_organizer.reminders import ReminderScheduler, agenda_message, due_reminders
from custom_components.family_organizer.store import migrate_payload

TZ = ZoneInfo("Europe/Amsterdam")
MA, KID = {"id": "ma", "notify_service": "mobile_app_ma"}, {"id": "kid"}
SETTINGS = {"family_notify_services": ["mobile_app_tablet"]}


def test_recipients():
    assert recipients([MA], SETTINGS) == recipients([MA, KID], SETTINGS, "people") == {"mobile_app_ma": False}
    assert recipients([MA], SETTINGS, "family") == {"mobile_app_tablet": True}
    assert recipients([MA], SETTINGS, "both") == {"mobile_app_ma": False, "mobile_app_tablet": True}
    assert recipients([], SETTINGS) == recipients([KID], SETTINGS, "people") == {"mobile_app_tablet": True}
    assert recipients([MA], {"family_notify_services": ["mobile_app_ma"]}, "both") == {"mobile_app_ma": False}


def test_private_item_only_reaches_the_family_device_when_chosen():
    assert recipients([KID], SETTINGS, "people", private=True) == {}
    assert recipients([KID], SETTINGS, "family", private=True) == {"mobile_app_tablet": True}


def test_texts_follow_the_language():
    start = datetime(2027, 1, 6, 19, 0, tzinfo=TZ)
    event = {"occurrence_start": start, "location": "Zwembad"}
    nl, en = {"language": "nl"}, {"language": "en", "time_format": "12"}
    assert event_message(event, date(2027, 1, 6), nl) == "Om 19:00 · Zwembad"
    assert event_message(event, date(2027, 1, 5), nl) == "Morgen om 19:00 · Zwembad"
    assert event_message(event, date(2027, 1, 5), en) == "Tomorrow at 7:00 PM · Zwembad"
    assert event_message({"occurrence_start": start, "all_day": True}, date(2027, 1, 4), nl) == "6-1"
    assert agenda_message([], "24", "nl") == "Vandaag staat er niets in de gezinsagenda."


def test_all_day_reminder_on_the_chosen_day_and_time():
    def due(at, **values):
        item = {"id": "a", "title": "Trip", "start": "2027-01-06", "end": "2027-01-08", "all_day": True, **values}
        return bool(due_reminders([item], at.replace(tzinfo=TZ), 15))

    assert due(datetime(2027, 1, 6, 9, 0), reminder_minutes=0)
    assert not due(datetime(2027, 1, 7, 9, 0), reminder_minutes=0)
    assert due(datetime(2027, 1, 5, 20, 0), reminder_minutes=1440, reminder_time="20:00")
    assert due(datetime(2026, 12, 30, 7, 30), reminder_minutes=10080, reminder_time="07:30")
    assert not due(datetime(2027, 1, 6, 9, 0)) and not due(datetime(2027, 1, 6, 9, 0), reminder_minutes=-1)


def test_default_can_be_off_and_damaged_events_are_skipped():
    items = [
        {"id": "bad", "start": "2027-01-06T19:00:00", "end": "2027-01-06T20:00:00", "reminder_minutes": "soon"},
        {"id": "own", "start": "2027-01-06T19:00:00", "end": "2027-01-06T20:00:00", "reminder_minutes": 15},
        {"id": "default", "start": "2027-01-06T19:00:00", "end": "2027-01-06T20:00:00"},
    ]
    now = datetime(2027, 1, 6, 18, 45, tzinfo=TZ)
    assert [value["id"] for value in due_reminders(items, now, 15)] == ["own", "default"]
    assert [value["id"] for value in due_reminders(items, now, -1)] == ["own"]


def test_checks_follow_each_other_without_gaps():
    scheduler = ReminderScheduler(None, {})
    now = datetime(2027, 1, 6, 12, 0, 0, 20000, tzinfo=TZ)
    first, period = scheduler._window(now)
    assert first == now.replace(microsecond=0)
    second, _ = scheduler._window(now + timedelta(seconds=63))
    assert second == first + period
    late, period = scheduler._window(now + timedelta(hours=5))
    assert period == timedelta(minutes=30)


def test_earlier_notify_service_becomes_the_family_device():
    old = {"notification_mode": "notify", "notify_service": "mobile_app_tablet"}
    assert migrate_payload("settings", 5, old)["family_notify_services"] == ["mobile_app_tablet"]
    assert migrate_payload("settings", 5, {**old, "notification_mode": "persistent"})["family_notify_services"] == []
    assert migrate_payload("settings", 5, {**old, "family_notify_services": []})["family_notify_services"] == []
