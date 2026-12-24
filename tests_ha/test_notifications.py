"""Notifications sent by the clock of a real Home Assistant."""
from datetime import timedelta

import pytest
from homeassistant.exceptions import HomeAssistantError
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry, async_fire_time_changed, async_get_persistent_notifications, async_mock_service,
)

DOMAIN = "family_organizer"


@pytest.fixture
def devices(hass, stores, child_user):
    """Give the child and the family a device."""
    stores["people"].data["items"][0]["notify_service"] = "mobile_app_kid"
    stores["settings"].data.update(family_notify_services=["mobile_app_tablet"], language="nl")
    return {name: async_mock_service(hass, "notify", f"mobile_app_{name}") for name in ("kid", "tablet")}


@pytest.fixture
def run_until(hass, freezer):
    """Let the clock tick every minute up to a time today or on another date."""
    async def run(start, end):
        now = dt_util.parse_datetime(f"{start}+01:00")
        while now <= dt_util.parse_datetime(f"{end}+01:00"):
            freezer.move_to(now)
            async_fire_time_changed(hass, now)
            await hass.async_block_till_done(wait_background_tasks=True)
            now += timedelta(minutes=1)
    return run


async def test_event_reaches_only_the_chosen_device_at_the_right_minute(hass, stores, devices, run_until):
    stores["calendar"].data["items"] += [
        {"id": "swim", "title": "Zwemles", "start": "2027-01-06T19:00:00", "end": "2027-01-06T20:00:00", "person_ids": ["kid"], "reminder_minutes": 30, "notify_to": "people", "location": "Zwembad"},
        {"id": "off", "title": "Stil", "start": "2027-01-06T19:00:00", "end": "2027-01-06T20:00:00", "person_ids": ["kid"], "reminder_minutes": -1},
    ]
    await run_until("2027-01-06T18:20:00", "2027-01-06T18:29:00")
    assert devices["kid"] == []
    await run_until("2027-01-06T18:30:00", "2027-01-06T18:35:00")
    (call,) = devices["kid"]
    assert (call.data["title"], call.data["message"]) == ("Zwemles", "Om 19:00 · Zwembad")
    assert call.data["data"]["priority"] == "high"
    assert devices["tablet"] == []


async def test_family_event_and_all_day_event(stores, devices, run_until):
    stores["calendar"].data["items"] += [
        {"id": "opa", "title": "Eten bij opa", "start": "2027-01-06T18:00:00", "end": "2027-01-06T20:00:00", "person_ids": ["kid"], "reminder_minutes": 0, "notify_to": "both"},
        {"id": "bins", "title": "Vuilnis", "start": "2027-01-07", "end": "2027-01-08", "all_day": True, "reminder_minutes": 1440, "reminder_time": "18:01"},
    ]
    await run_until("2027-01-06T17:58:00", "2027-01-06T18:03:00")
    assert [call.data["message"] for call in devices["kid"]] == ["Om 18:00"]
    assert [(call.data["title"], call.data["message"]) for call in devices["tablet"]] == [("Eten bij opa", "Om 18:00 · Kid"), ("Vuilnis", "Morgen")]


async def test_chore_at_the_chosen_time_unless_it_is_done(hass, stores, devices, run_until):
    chore = {"points": 5, "schedule": "daily", "created": "2026-01-01", "assignee_ids": ["kid"], "alarm_enabled": True}
    stores["chores"].data["items"] += [
        {"id": "a", "title": "Kamer", "alarm_time": "16:00", **chore},
        {"id": "b", "title": "Afwas", "alarm_time": "16:01", **chore},
        {"id": "c", "title": "Oud", "due_time": "16:32", "alarm_minutes": 30, **chore},
    ]
    stores["chores"].data["completions"].append({"id": "x", "chore_id": "b", "person_id": "kid", "points": 5, "completed_at": "2027-01-06T08:00:00+00:00"})
    await run_until("2027-01-06T15:58:00", "2027-01-06T16:05:00")
    assert [(call.data["title"], call.data["message"]) for call in devices["kid"]] == [
        ("Kamer", "Staat vandaag op de planning"), ("Oud", "Staat vandaag op de planning, vóór 16:32"),
    ]


async def test_unreachable_device_falls_back_but_private_stays_private(hass, stores, devices, run_until):
    assert await async_setup_component(hass, "persistent_notification", {})
    stores["settings"].data["family_notify_services"] = ["mobile_app_gone"]
    event = {"start": "2027-01-06T18:00:00", "end": "2027-01-06T19:00:00", "person_ids": ["sis"], "reminder_minutes": 0}
    stores["calendar"].data["items"] += [
        {"id": "open", "title": "Open", **event}, {"id": "secret", "title": "Geheim", "shared": False, **event},
    ]
    await run_until("2027-01-06T17:59:00", "2027-01-06T18:01:00")
    assert [value["title"] for value in async_get_persistent_notifications(hass).values()] == ["Open"]


async def test_choose_and_test_devices(hass, admin, child, stores):
    phone = async_mock_service(hass, "notify", "mobile_app_pixel_van_ma")
    async_mock_service(hass, "notify", "notify")
    async_mock_service(hass, "notify", "huiskamer_tv")

    def fail(_call):
        raise HomeAssistantError("offline")

    hass.services.async_register("notify", "mobile_app_broken", fail)
    MockConfigEntry(domain="mobile_app", data={"device_name": "Pixel van Ma"}).add_to_hass(hass)
    assert (await admin.call("notify_devices"))["result"] == [
        {"id": "mobile_app_broken", "name": "Broken"}, {"id": "mobile_app_pixel_van_ma", "name": "Pixel van Ma"},
        {"id": "huiskamer_tv", "name": "Huiskamer tv"},
    ]
    assert (await child.call("notify_devices"))["error"]["code"] == "unauthorized"
    assert (await child.call("test_notification", service="mobile_app_pixel_van_ma"))["error"]["code"] == "unauthorized"
    assert (await admin.call("test_notification", service="mobile_app_pixel_van_ma"))["success"] and len(phone) == 1
    for service in ("mobile_app_broken", "mobile_app_gone"):
        assert (await admin.call("test_notification", service=service))["error"]["code"] == "not_sent"
    result = await admin.call("settings", settings={"family_notify_services": ["mobile_app_pixel_van_ma"], "default_reminder_minutes": -1})
    assert result["result"]["family_notify_services"] == ["mobile_app_pixel_van_ma"]
