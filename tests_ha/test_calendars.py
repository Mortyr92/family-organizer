"""Home Assistant calendars (with the real Local Calendar) and single occurrences."""
from datetime import timedelta
from unittest.mock import patch

import pytest
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

DOMAIN = "family_organizer"
ENTITY = "calendar.gezin"


def day(offset):
    return (dt_util.now() + timedelta(days=offset)).date().isoformat()


@pytest.fixture
async def local(hass, entry, tmp_path):
    """Add a writable calendar of another integration."""
    config = MockConfigEntry(domain="local_calendar", data={"calendar_name": "Gezin", "storage_key": "gezin"})
    config.add_to_hass(hass)
    with patch("homeassistant.components.local_calendar.Path", lambda _path: tmp_path / "local.ics"):
        assert await hass.config_entries.async_setup(config.entry_id)
        await hass.async_block_till_done()
    return config


async def choose(admin, **values):
    result = await admin.call("settings", settings={"ha_calendars": [{"entity_id": ENTITY, **values}]})
    assert result["success"], result


async def events(client):
    return sorted((await client.call("list", resource="calendar"))["result"]["items"], key=lambda e: (e["start"], e["title"]))


async def test_only_other_calendars_can_be_chosen(admin, child, local):
    assert (await admin.call("ha_calendars"))["result"] == [{"entity_id": ENTITY, "name": "Gezin", "can_create": True}]
    assert (await child.call("ha_calendars"))["error"]["code"] == "unauthorized"


async def test_create_change_and_delete_in_a_home_assistant_calendar(hass, admin, stores, local):
    await choose(admin, notify="evening")
    result = await admin.call("ha_event", action="create", entity_id=ENTITY, item={
        "title": "Tandarts", "start": f"{day(3)}T10:00:00", "end": f"{day(3)}T10:30:00", "location": "Centrum",
        "person_ids": ["ma"], "category": "home", "reminder_minutes": 60, "notify_to": "people",
    })
    assert result["success"], result
    (event,) = await events(admin)
    assert dt_util.parse_datetime(event["start"]).strftime("%H:%M") == "10:00"
    assert (event["person_ids"], event["category"], event["reminder_minutes"], event["can_update"]) == (["ma"], "home", 60, True)

    # It is really in that calendar, and nothing is stored twice.
    response = await hass.services.async_call("calendar", "get_events", {
        "entity_id": ENTITY, "duration": {"days": 10}}, blocking=True, return_response=True)
    assert [value["summary"] for value in response[ENTITY]["events"]] == ["Tandarts"]
    assert stores["calendar"].data["items"] == []

    result = await admin.call("ha_event", action="update", event_id=event["id"], item={**event, "title": "Orthodontist", "person_ids": []})
    assert result["success"], result
    (event,) = await events(admin)
    assert (event["title"], event["person_ids"], event["reminder_minutes"]) == ("Orthodontist", [], 60)
    # A single event can become a series.
    assert (await admin.call("ha_event", action="update", event_id=event["id"], item={**event, "recurrence": "FREQ=DAILY;COUNT=2"}))["success"]
    series = await events(admin)
    assert len(series) == 2
    assert (await admin.call("ha_event", action="delete", event_id=series[1]["id"], scope="one"))["success"]
    (event,) = await events(admin)
    assert (await admin.call("ha_event", action="delete", event_id=event["id"], scope="all"))["success"]
    assert await events(admin) == []
    assert stores["calendar"].data["ha_details"] == {}


async def test_one_or_following_occurrences_of_a_home_assistant_series(admin, local):
    await choose(admin)
    await admin.call("ha_event", action="create", entity_id=ENTITY, item={
        "title": "Judo", "start": f"{day(1)}T17:00:00", "end": f"{day(1)}T18:00:00", "recurrence": "FREQ=WEEKLY;COUNT=5", "person_ids": ["kid"],
    })
    series = await events(admin)
    assert len(series) == 5 and all(event["person_ids"] == ["kid"] and event["series"] for event in series)
    assert len({event["id"] for event in series}) == 5

    assert (await admin.call("ha_event", action="delete", event_id=series[1]["id"], scope="one"))["success"]
    changed = {**series[2], "title": "Judo examen", "person_ids": ["kid", "ma"]}
    assert (await admin.call("ha_event", action="update", event_id=series[2]["id"], item=changed, scope="one"))["success"]
    result = await events(admin)
    assert [(event["title"], event["person_ids"]) for event in result] == [
        ("Judo", ["kid"]), ("Judo examen", ["kid", "ma"]), ("Judo", ["kid"]), ("Judo", ["kid"]),
    ]
    first = result[0]
    denied = await admin.call("ha_event", action="update", event_id=first["id"], item={**first, "title": "Karate"}, scope="all")
    assert denied["error"]["code"] == "series_read_only"
    assert (await admin.call("ha_event", action="update", event_id=first["id"], item={**first, "category": "sport"}, scope="all"))["success"]
    assert [event.get("category") for event in await events(admin)] == ["sport", None, "sport", "sport"]
    assert (await admin.call("ha_event", action="delete", event_id=first["id"], scope="all"))["success"]
    assert await events(admin) == []


async def test_calendar_defaults_rights_and_failures(hass, admin, child, stores, local):
    await choose(admin, person_id="kid", notify="evening", color="#112233")
    assert (await child.call("ha_event", action="create", entity_id=ENTITY, item={
        "title": "Spelen", "start": day(2), "end": day(3), "all_day": True,
    }))["success"]
    (event,) = await events(child)
    assert (event["person_ids"], event["reminder_minutes"], event["reminder_time"]) == (["kid"], 1440, "20:00")
    source = (await child.call("list", resource="calendar"))["result"]["sources"][-1]
    assert (source["name"], source["color"], source["can_create"]) == ("Gezin", "#112233", True)
    assert "ha_details" not in (await child.call("list", resource="calendar"))["result"]

    # A child cannot touch the calendar of the whole family.
    await choose(admin)
    denied = await child.call("ha_event", action="create", entity_id=ENTITY, item={"title": "X", "start": day(2), "end": day(3), "all_day": True})
    assert not denied["success"]
    (event,) = await events(child)
    assert not (await child.call("ha_event", action="delete", event_id=event["id"]))["success"]

    # Events stay visible when the calendar is temporarily gone.
    await hass.config_entries.async_unload(local.entry_id)
    await stores.ha_calendars.async_refresh()
    calendar = (await admin.call("list", resource="calendar"))["result"]
    assert len(calendar["items"]) == 1 and calendar["sources"][-1]["failed"]
    assert (await admin.call("ha_event", action="delete", event_id=event["id"]))["error"]["code"] == "read_only"


async def test_change_or_remove_one_own_occurrence(admin, child, stores):
    created = (await admin.call("create", resource="calendar", item={
        "title": "Zwemles", "start": "2027-03-24T19:00:00", "end": "2027-03-24T20:00:00", "recurrence": "FREQ=WEEKLY", "person_ids": ["kid"], "category": "sport",
    }))["result"]
    # 31 March is in summer time; the panel sends UTC.
    assert (await admin.call("change_occurrence", event_id=created["id"], start="2027-03-31T17:00:00.000Z"))["success"]
    moved = await admin.call("change_occurrence", event_id=created["id"], start="2027-04-07T17:00:00.000Z", item={"start": "2027-04-08T19:00:00", "end": "2027-04-08T20:00:00"})
    assert (moved["result"]["title"], moved["result"]["category"], moved["result"]["recurrence"]) == ("Zwemles", "sport", None)
    assert (await admin.call("change_occurrence", event_id=created["id"], start="2027-04-07T17:00:00.000Z"))["error"]["code"] == "not_found"
    assert stores["calendar"].data["items"][0]["exdates"] == ["2027-03-31", "2027-04-07"]

    # Removed days stay removed when the time of the series changes.
    await admin.call("update", resource="calendar", item_id=created["id"], item={"start": "2027-03-24T18:00:00", "end": "2027-03-24T19:00:00"})
    from custom_components.family_organizer.reminders import occurrences_between
    found = occurrences_between(stores.events, dt_util.parse_datetime("2027-03-24T00:00:00+01:00"), dt_util.parse_datetime("2027-04-16T00:00:00+02:00"))
    assert [value["occurrence_start"].strftime("%d-%m %H:%M") for value in found] == ["24-03 18:00", "08-04 19:00", "14-04 18:00"]
    assert (await child.call("change_occurrence", event_id=created["id"], start="2027-04-14T16:00:00.000Z"))["success"]
