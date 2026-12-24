"""Buttons in notifications, chores from automations and NFC tags."""
import pytest
from homeassistant.core import Context
from homeassistant.exceptions import ServiceValidationError

DOMAIN = "family_organizer"
DAY = "2027-01-06"


@pytest.fixture
def press(hass, child_user):
    async def press(call, title):
        action = next(value for value in call.data["data"]["actions"] if value["title"] == title)
        hass.bus.async_fire("mobile_app_notification_action", {"action": action["action"]}, context=Context(user_id=child_user.id))
        await hass.async_block_till_done(wait_background_tasks=True)
    return press


def titles(call):
    return [value["title"] for value in call.data["data"]["actions"]]


def daily(**values):
    return {"id": "c", "title": "Kamer", "points": 5, "schedule": "daily", "created": "2026-01-01", "assignee_ids": ["kid"],
            "alarm_enabled": True, "alarm_time": "16:00", **values}


async def test_done_button_gives_points_once_and_clears_every_device(stores, devices, run_until, press):
    stores["chores"].data["items"].append(daily(notify_to="both"))
    await run_until(f"{DAY}T15:59:00", f"{DAY}T16:00:00")
    (kid,), (tablet,) = devices["kid"], devices["tablet"]
    assert titles(kid) == titles(tablet) == ["Klaar", "Over een uur"]
    await press(tablet, "Klaar")
    await press(kid, "Klaar")
    assert [(value["person_id"], value["points"]) for value in stores["chores"].data["completions"]] == [("kid", 5)]
    for calls in devices.values():
        assert calls[1].data["message"] == "clear_notification" and calls[1].data["data"]["tag"] == kid.data["data"]["tag"]


async def test_checking_off_in_the_panel_clears_the_notification(admin, stores, devices, run_until, freezer):
    stores["chores"].data["items"].append(daily())
    await run_until(f"{DAY}T16:00:00", f"{DAY}T16:00:00")
    assert (await admin.call("complete_chore", chore_id="c", person_id="kid"))["success"]
    await admin.call("list", resource="chores")
    assert [call.data["message"] for call in devices["kid"]][-1] == "clear_notification"


async def test_later_button_reminds_again_unless_it_is_done(hass, stores, devices, run_until, press):
    stores["chores"].data["items"] += [daily(), daily(id="d", title="Afwas")]
    await run_until(f"{DAY}T16:00:00", f"{DAY}T16:00:00")
    for call in list(devices["kid"]):
        await press(call, "Over een uur")
    await hass.services.async_call(DOMAIN, "complete_chore", {"chore": "afwas"}, blocking=True, context=Context())
    before = len(devices["kid"])
    await run_until(f"{DAY}T16:01:00", f"{DAY}T16:59:00")
    assert len(devices["kid"]) == before
    await run_until(f"{DAY}T17:00:00", f"{DAY}T17:01:00")
    (again,) = devices["kid"][before:]
    assert again.data["title"] == "Kamer" and titles(again) == ["Klaar", "Over een uur"]
    await press(again, "Klaar")
    assert len(stores["chores"].data["completions"]) == 2


async def test_shared_chore_on_family_device_opens_the_organizer(stores, devices, run_until):
    stores["chores"].data["items"].append(daily(assignee_ids=["kid", "sis"], notify_to="family"))
    await run_until(f"{DAY}T16:00:00", f"{DAY}T16:00:00")
    assert titles(devices["tablet"][0]) == ["Openen", "Over een uur"]


async def test_event_buttons_and_old_buttons(hass, stores, devices, run_until, press):
    event = {"person_ids": ["kid"], "reminder_minutes": 120}
    stores["calendar"].data["items"] += [
        {"id": "a", "title": "Zwemles", "start": f"{DAY}T18:00:00", "end": f"{DAY}T19:00:00", "location": "Zwembad 1, Utrecht", **event},
        {"id": "b", "title": "Overleg", "start": f"{DAY}T16:30:00", "end": f"{DAY}T17:00:00", "location": "https://meet.example/x", **event, "reminder_minutes": 30},
        {"id": "c", "title": "Nu", "start": f"{DAY}T16:00:00", "end": f"{DAY}T17:00:00", **event, "reminder_minutes": 0},
    ]
    await run_until(f"{DAY}T16:00:00", f"{DAY}T16:00:00")
    calls = {call.data["title"]: call for call in devices["kid"]}
    assert titles(calls["Zwemles"]) == ["Over een uur", "Route"]
    assert calls["Zwemles"].data["data"]["actions"][1]["uri"].endswith("destination=Zwembad%201%2C%20Utrecht")
    assert titles(calls["Overleg"]) == ["Over 10 minuten", "Link openen"]
    assert "actions" not in calls["Nu"].data["data"]
    await press(calls["Zwemles"], "Over een uur")
    await run_until(f"{DAY}T17:00:00", f"{DAY}T17:00:00")
    assert devices["kid"][-1].data["message"] == "Om 18:00 · Zwembad 1, Utrecht"
    # A day later the button only explains itself.
    await run_until("2027-01-07T08:00:00", "2027-01-07T08:00:00")
    await press(calls["Zwemles"], "Over een uur")
    assert "werkt niet meer" in devices["kid"][-1].data["message"]


async def test_buttons_survive_a_restart(hass, stores, devices, run_until):
    from custom_components.family_organizer.notification_actions import NotificationActions

    stores["chores"].data["items"].append(daily())
    await run_until(f"{DAY}T16:00:00", f"{DAY}T16:02:00")
    fresh = NotificationActions(hass, stores)
    await fresh.async_load()
    assert len(fresh.buttons) == 2


async def test_automation_adds_a_chore_once_and_notifies(hass, stores, devices, freezer):
    freezer.move_to(f"{DAY}T14:00:00+01:00")

    async def add(**data):
        return await hass.services.async_call(
            DOMAIN, "add_chore", {"title": "Was ophangen", **data}, blocking=True, return_response=True, context=Context()
        )

    first = await add(person="kid", points=3, description="De wasmachine is klaar")
    second = await add(person="Kid")
    assert first["added"] and not second["added"] and first["chore_id"] == second["chore_id"]
    (call,) = devices["kid"]
    assert (call.data["title"], call.data["message"], titles(call)) == ("Was ophangen", "De wasmachine is klaar", ["Klaar", "Over een uur"])
    await hass.services.async_call(DOMAIN, "complete_chore", {"chore": "was ophangen"}, blocking=True, context=Context())
    assert stores["chores"].data["completions"][0]["points"] == 3
    # The next wash is a new chore, and old ones disappear.
    freezer.move_to("2027-01-20T14:00:00+01:00")
    assert (await add(notify=False))["added"]
    (chore,) = stores["chores"].data["items"]
    assert chore["is_free"] and len(devices["kid"]) == 2  # the message and its removal
    with pytest.raises(ServiceValidationError, match="Known: Kid, Sis, Ma"):
        await add(title="Anders", person="Piet")


async def test_child_cannot_add_chores(hass, stores, child_user):
    from homeassistant.exceptions import Unauthorized
    with pytest.raises(Unauthorized):
        await hass.services.async_call(DOMAIN, "add_chore", {"title": "X"}, blocking=True, context=Context(user_id=child_user.id))


async def test_nfc_tag_checks_off_the_chore(hass, admin, stores, child_user, devices, freezer):
    freezer.move_to(f"{DAY}T14:00:00+01:00")
    stores["chores"].data["items"] += [
        daily(tag_id="tag-1"), daily(id="free", title="Vuilnis", tag_id="tag-2", assignee_ids=[], is_free=True),
        daily(id="later", title="Later", tag_id="tag-3", schedule="once", due_date="2027-02-01"),
    ]

    async def scan(tag, user_id=None):
        hass.bus.async_fire("tag_scanned", {"tag_id": tag, "device_id": None}, context=Context(user_id=user_id))
        await hass.async_block_till_done(wait_background_tasks=True)

    await scan("tag-1")
    await scan("tag-2", child_user.id)
    await scan("tag-2", child_user.id)
    await scan("tag-3", child_user.id)
    await scan("unknown", child_user.id)
    assert [(value["chore_id"], value["person_id"]) for value in stores["chores"].data["completions"]] == [("c", "kid"), ("free", "kid")]
    assert [(call.data["title"], call.data["message"]) for call in devices["kid"]] == [
        ("Vuilnis", "Afgevinkt"), ("Vuilnis", "Vandaag al gedaan"), ("Later", "Staat vandaag niet gepland"),
    ]
    hass.states.async_set("tag.deur", "x", {"tag_id": "tag-9", "friendly_name": "Deur"})
    assert (await admin.call("tags"))["result"] == [{"id": "tag-9", "name": "Deur"}]
