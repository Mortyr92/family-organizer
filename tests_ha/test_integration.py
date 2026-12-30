"""Behaviour that only shows up inside Home Assistant."""
from datetime import timedelta

import pytest
from homeassistant.core import Context, callback
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.helpers.entity_component import async_update_entity
from homeassistant.util import dt as dt_util

DOMAIN = "family_organizer"


async def test_contacts_are_for_everyone_but_managed_by_parents(admin, child, stores):
    created = await admin.call("create", resource="contacts", item={"name": "Opa", "address": "Dorpsstraat 1, Utrecht"})
    assert created["success"]
    assert (await child.call("create", resource="contacts", item={"name": "X"}))["error"]["code"] == "unauthorized"
    (contact,) = (await child.call("list", resource="contacts"))["result"]["items"]
    assert contact["address"] == "Dorpsstraat 1, Utrecht"
    assert (await admin.call("delete", resource="contacts", item_id=contact["id"]))["success"]


async def test_panel_event_has_local_time_and_category(hass, admin):
    result = await admin.call("create", resource="calendar", item={
        "title": "Swim", "start": "2027-07-07T19:00:00", "end": "2027-07-07T20:00:00", "category": "sport",
    })
    assert result["result"]["category"] == "sport"
    await admin.call("create", resource="calendar", item={
        "title": "Off", "start": "2027-07-06", "end": "2027-07-07", "all_day": True,
    })
    entity = hass.states.async_entity_ids("calendar")[0]
    # Home Assistant may ask in any zone, here in UTC.
    response = await hass.services.async_call("calendar", "get_events", {
        "entity_id": entity, "start_date_time": "2027-07-06T22:00:00+00:00", "end_date_time": "2027-07-07T22:00:00+00:00",
    }, blocking=True, return_response=True)
    assert [(e["summary"], e["start"]) for e in response[entity]["events"]] == [("Swim", "2027-07-07T19:00:00+02:00")]


async def test_automation_can_use_services(hass, stores):
    today = dt_util.now().date().isoformat()
    stores["people"].data["items"].append({"id": "kid", "name": "Kid", "role": "child"})
    stores["chores"].data["items"].append({"id": "c", "title": "Laundry", "points": 5, "assignee_ids": ["kid"], "schedule": "once", "due_date": today, "created": today})

    async def call(service, **data):
        await hass.services.async_call(DOMAIN, service, data, blocking=True, context=Context())

    await call("add_grocery_item", name="Soap")
    await call("add_event", title="Bins", start="2027-01-06 07:00:00", end="2027-01-06 07:15:00")
    await call("complete_chore", chore_id="c")
    await call("sync_calendar")
    assert stores["groceries"].data["items"][0]["name"] == "Soap"
    assert stores["calendar"].data["items"][0]["title"] == "Bins"
    assert stores["chores"].data["completions"][0]["person_id"] == "kid"
    with pytest.raises(ServiceValidationError):
        await call("complete_chore", chore_id="c")


async def test_user_permissions_still_apply_to_services(hass, stores, child_user):
    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            DOMAIN, "add_event", {"title": "X", "start": "2027-01-06", "end": "2027-01-07", "person_ids": ["sis"]},
            blocking=True, context=Context(user_id=child_user.id),
        )
    with pytest.raises(Unauthorized):
        await hass.services.async_call(DOMAIN, "sync_calendar", {}, blocking=True, context=Context(user_id=child_user.id))
    assert stores["calendar"].data["items"] == []


async def test_pin_hash_and_private_items_stay_on_the_server(hass, admin, child, stores):
    fired = []
    hass.bus.async_listen(f"{DOMAIN}_updated", callback(lambda event: fired.append(event.data)))
    await child.call("subscribe")
    result = await admin.call("update", resource="people", item_id="ma", item={"pin": "4821", "pin_hash": "forged"})
    assert result["result"]["has_pin"] and "pin_hash" not in result["result"]
    assert stores["people"].data["items"][2]["pin_hash"] not in (None, "forged")
    await child.call("list", resource="people")
    assert child.events == [{"resource": "people", "collection": "items", "operation": "update"}]
    assert "pin_hash" not in fired[0]["item"]


async def test_wrong_pins_cause_a_wait_only_for_that_user(admin, child):
    await admin.call("update", resource="people", item_id="ma", item={"pin": "4821"})
    codes = [(await child.call("verify_pin", person_id="ma", pin=f"{n:04d}"))["error"]["code"] for n in range(6)]
    assert codes == ["invalid_pin"] * 5 + ["pin_locked"]
    assert (await child.call("verify_pin", person_id="ma", pin="4821"))["error"]["code"] == "pin_locked"
    assert (await admin.call("verify_pin", person_id="ma", pin="4821"))["success"]


async def test_points_and_coins(admin, child, stores):
    chores = stores["chores"].data
    chores["items"].append({"id": "c", "title": "Room", "points": 5, "assignee_ids": ["kid"], "schedule": "daily", "created": "2026-01-01"})
    assert (await child.call("complete_chore", chore_id="c"))["success"]
    assert (await child.call("complete_chore", chore_id="c"))["error"]["code"] == "already_completed"
    # Undo and do again keeps working and counts once.
    today = dt_util.now().date().isoformat()
    assert (await child.call("uncomplete_chore", chore_id="c", day=today))["success"]
    assert (await child.call("complete_chore", chore_id="c"))["success"]
    assert sum(value["points"] for value in chores["completions"]) == 5

    chores["rewards"].append({"id": "r", "name": "Ice cream", "coins": 1})
    chores["completions"].append({"id": "s", "person_id": "sis", "points": 50, "completed_at": (dt_util.utcnow() - timedelta(days=9)).isoformat()})
    assert (await child.call("buy_reward", reward_id="r", person_id="sis"))["error"]["code"] == "not_own_coins"
    assert (await child.call("buy_reward", reward_id="r", person_id="kid"))["success"]
    assert (await admin.call("buy_reward", reward_id="r", person_id="sis"))["success"]


async def test_sync_keeps_family_details(hass, entry, stores, monkeypatch):
    from custom_components.family_organizer.caldav_sync import CalendarSyncCoordinator

    text = "\r\n".join((
        "BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", "UID:u1", "SUMMARY:Dentist",
        "DTSTART:20270106T090000Z", "DTEND:20270106T100000Z", "END:VEVENT", "END:VCALENDAR", "",
    ))

    async def payloads(*_args):
        return [text]

    coordinator = CalendarSyncCoordinator(hass, entry, stores)
    monkeypatch.setattr(coordinator, "_payloads", payloads)
    monkeypatch.setattr(coordinator, "_config", lambda key, default="": {"calendar_url": "https://example.test/a.ics"}.get(key, default))
    await coordinator._async_update_data()
    stores["calendar"].data["items"][0].update(person_ids=["kid"], reminder_minutes=60, category="other")
    await coordinator._async_update_data()
    (event,) = stores["calendar"].data["items"]
    assert (event["person_ids"], event["reminder_minutes"], event["category"]) == (["kid"], 60, "other")


async def test_parent_rights_end_after_locking(admin, child):
    await admin.call("update", resource="people", item_id="ma", item={"pin": "4821"})

    async def add_chore():
        return await child.call("create", resource="chores", item={"title": "X"})

    assert (await add_chore())["error"]["code"] == "unauthorized"
    assert (await child.call("verify_pin", person_id="ma", pin="4821"))["success"]
    assert (await add_chore())["success"]
    assert (await child.call("list", resource="settings"))["result"]["current_user"]["person_id"] == "ma"
    assert (await child.call("lock_pin"))["success"]
    assert (await add_chore())["error"]["code"] == "unauthorized"
    assert (await child.call("list", resource="settings"))["result"]["current_user"]["person_id"] == "kid"


async def test_points_sensor_credits_who_did_a_rotating_chore(hass, stores, child_user):
    stores["chores"].data["items"].append({
        "id": "c", "title": "Dishes", "points": 5, "assignee_ids": ["kid", "sis"], "rotate": True,
        "rotation_index": 0, "schedule": "daily", "created": "2026-01-01",
    })
    await hass.services.async_call(DOMAIN, "complete_chore", {"chore_id": "c"}, blocking=True, context=Context())
    await async_update_entity(hass, "sensor.family_chore_points")
    state = hass.states.get("sensor.family_chore_points")
    assert (state.state, state.attributes["people"], state.attributes["month"]) == ("5", {"kid": 5}, {"kid": 5})


async def test_tasks_sensor_lists_what_is_still_to_do_today(hass, stores, child_user):
    stores["chores"].data["items"] += [
        {"id": "a", "title": "Planten", "schedule": "daily", "created": "2026-01-01", "assignee_ids": ["kid"]},
        {"id": "b", "title": "Afwas", "schedule": "daily", "created": "2026-01-01", "due_time": "19:00"},
        {"id": "c", "title": "Later", "schedule": "once", "due_date": "2099-01-01", "created": "2026-01-01"},
    ]
    await hass.services.async_call(DOMAIN, "complete_chore", {"chore_id": "a"}, blocking=True, context=Context())
    await async_update_entity(hass, "sensor.family_tasks_today")
    state = hass.states.get("sensor.family_tasks_today")
    assert state.state == "1"
    assert [(t["title"], t["done"]) for t in state.attributes["tasks"]] == [("Afwas", False), ("Planten", True)]
    assert state.attributes["tasks"][1]["people"]


async def test_day_agenda_can_be_switched_off(stores, admin):
    assert (await admin.call("settings", settings={"overview_position": "hidden"}))["success"]
    assert stores["settings"].data["overview_position"] == "hidden"
    assert not (await admin.call("settings", settings={"overview_position": "nowhere"}))["success"]
