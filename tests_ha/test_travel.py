"""Travel notifications with a stand-in for the Waze action."""
import pytest
from homeassistant.core import SupportsResponse
from homeassistant.exceptions import HomeAssistantError

DAY = "2027-01-06"


@pytest.fixture
def waze(hass):
    """Answer like Waze Travel Time; ``minutes`` can change, None means no route."""
    state = {"minutes": 30, "calls": []}

    async def answer(call):
        state["calls"].append(dict(call.data))
        if state["minutes"] is None:
            raise HomeAssistantError("no route")
        return {"routes": [{"duration": state["minutes"] + 9.0, "name": "b"}, {"duration": float(state["minutes"]), "name": "a"}]}

    hass.services.async_register("waze_travel_time", "get_travel_times", answer, supports_response=SupportsResponse.ONLY)
    return state


def swim(**values):
    return {"id": "swim", "title": "Zwemles", "start": f"{DAY}T19:00:00", "end": f"{DAY}T20:00:00", "location": "Zwembad, Badweg 1",
            "person_ids": ["kid"], "reminder_minutes": -1, "travel_notify": True, **values}


async def test_thirty_minutes_travel_and_fifteen_to_get_ready(stores, devices, run_until, waze):
    stores["calendar"].data["items"].append(swim())
    await run_until(f"{DAY}T18:00:00", f"{DAY}T18:14:00")
    assert devices["kid"] == []
    await run_until(f"{DAY}T18:15:00", f"{DAY}T19:05:00")
    (call,) = devices["kid"]
    assert (call.data["title"], call.data["message"]) == ("Zwemles", "Vertrek om 18:30 · 30 min reistijd · Zwembad, Badweg 1")
    assert [value["title"] for value in call.data["data"]["actions"]] == ["Over 10 minuten", "Route"]
    assert waze["calls"][0]["destination"] == "Zwembad, Badweg 1" and waze["calls"][0]["realtime"]
    assert len(waze["calls"]) <= 3


async def test_traffic_makes_the_notification_earlier(stores, devices, run_until, waze):
    stores["calendar"].data["items"].append(swim())
    await run_until(f"{DAY}T17:30:00", f"{DAY}T17:40:00")
    waze["minutes"] = 50
    await run_until(f"{DAY}T17:41:00", f"{DAY}T18:00:00")
    assert devices["kid"][0].data["message"].startswith("Vertrek om 18:10 · 50 min")


async def test_contact_address_and_own_times(stores, devices, run_until, waze):
    stores["contacts"].data["items"] += [{"id": "opa", "name": "Opa", "address": "Dorpsstraat 1"}, {"id": "bike", "name": "School", "address": "Laan 2", "travel_minutes": 8}]
    stores["settings"].data["travel_prep_minutes"] = 5
    stores["calendar"].data["items"] += [
        swim(contact_id="opa", location="Opa"), swim(id="b", title="Judo", contact_id="bike"), swim(id="c", title="Bieb", travel_minutes=0, prep_minutes=0),
        swim(id="off", title="Uit", travel_notify=False), swim(id="day", title="Dag", all_day=True, start=DAY, end="2027-01-07"),
    ]
    await run_until(f"{DAY}T18:20:00", f"{DAY}T18:59:00")
    assert [(call.data["title"], call.data["message"].split(" · ")[0]) for call in devices["kid"]] == [("Zwemles", "Vertrek om 18:30"), ("Judo", "Vertrek om 18:52")]
    assert {call["destination"] for call in waze["calls"]} == {"Dorpsstraat 1"}


async def test_unknown_travel_time_is_reported(stores, devices, run_until, waze):
    waze["minutes"] = None
    stores["calendar"].data["items"].append(swim())
    await run_until(f"{DAY}T17:30:00", f"{DAY}T17:50:00")
    (call,) = devices["kid"]
    assert call.data["message"].startswith("Reistijd onbekend · begint om 19:00")
    assert len(waze["calls"]) <= 3


async def test_not_sent_again_after_a_restart(hass, stores, devices, run_until, waze):
    stores["calendar"].data["items"].append(swim())
    await run_until(f"{DAY}T18:10:00", f"{DAY}T18:16:00")
    from custom_components.family_organizer.travel import TravelPlanner
    reminders = hass.data["family_organizer"]["reminders"]
    fresh = reminders.travel = TravelPlanner(hass, stores)
    await fresh.async_load()
    await run_until(f"{DAY}T18:17:00", f"{DAY}T18:20:00")
    assert len(devices["kid"]) == 1


async def test_try_travel_time(admin, waze, hass):
    async def attempt(**item):
        value = await admin.call("travel_time", item=item)
        return value.get("result") or value["error"]["code"]

    assert await attempt(location="Badweg 1") == {"minutes": 30, "preparation": 15}
    assert await attempt(travel_minutes=10, prep_minutes=0) == {"minutes": 10, "preparation": 0}
    assert await attempt(location="https://meet.example") == "no_address"
    waze["minutes"] = None
    assert await attempt(location="Nergens") == "no_route"
    hass.services.async_remove("waze_travel_time", "get_travel_times")
    assert await attempt(location="Badweg 1") == "no_waze"
