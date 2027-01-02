"""The purchases at Albert Heijn, read from a made up one on this computer."""
import json

from homeassistant.helpers import issue_registry as ir
from homeassistant.util import dt as dt_util
import pytest

from custom_components.family_organizer import ah_sync, albert_heijn
from custom_components.family_organizer.albert_heijn import extract_code
from custom_components.family_organizer.purchases import kind_of, shares

from .fake_ah import FakeAh

LINK = "appie://login-exit?code=good-code"


@pytest.fixture
async def shop(hass, aiohttp_server, monkeypatch):
    fake = FakeAh()
    server = await aiohttp_server(fake.app())
    monkeypatch.setattr(albert_heijn, "API", str(server.make_url("")).rstrip("/"))
    monkeypatch.setattr(ah_sync, "BREATH", 0)
    fake.add(1, "2026-10-03T09:00:00Z", [(11, "AH VTWSZOUT", 1, 1.49), (12, "HV MELK", 2, 2.50)], [("BONUS", 0.50)])
    # Half past eleven in the evening in UTC is the next month already in the Netherlands.
    fake.add(2, "2026-10-31T23:30:00Z", [(13, "HJ PILS", 1, 17.99, 3.90), (99, "STATIEGELD", 1, -2.00), (12, "HV MELK", 1, 1.25)])
    return fake


@pytest.fixture
def sync(hass, entry):
    return hass.data["family_organizer"]["albert_heijn"]


async def done(hass):
    await hass.async_block_till_done(wait_background_tasks=True)


async def test_the_whole_way(hass, admin, shop, sync):
    assert (await admin.call("ah_state"))["result"] == {
        "connected": False, "problem": None, "syncing": False, "done": None, "total": None, "last": None, "count": 0, "since": None,
        "login_url": albert_heijn.LOGIN_URL,
    }
    assert (await admin.call("ah_connect", code="wrong-code"))["error"]["code"] == "ah_login"
    assert (await admin.call("ah_connect", code="geen code hier!"))["error"]["code"] == "ah_login"
    assert (await admin.call("ah_connect", code=f'0:["$","{LINK}"]'))["result"]["connected"]
    await done(hass)
    state = (await admin.call("ah_state"))["result"]
    assert (state["count"], state["since"], state["problem"], state["syncing"]) == (2, "2026-10-03", None, False) and state["last"]
    # The key is nowhere in what a page can ask for.
    assert "access" not in json.dumps(state) and "refresh" not in json.dumps(state)

    result = (await admin.call("purchases"))["result"]
    assert [(item["id"], item["date"], item["time"], item["total"], item["place"], item["count"]) for item in result["items"]] == [
        ("ah:2", "2026-11-01", "00:30", 21.14, "Dorpsstraat 1, Voorbeeld", 3), ("ah:1", "2026-10-03", "11:00", 3.49, "Dorpsstraat 1, Voorbeeld", 2)]
    assert [(month["month"], month["total"], month["saved"], month["count"]) for month in result["months"]] == [("2026-11", 21.14, 0, 1), ("2026-10", 3.49, 0.5, 1)]
    # What was paid is divided completely, also with a discount and empty bottles.
    for month in result["months"]:
        assert sum(month["kinds"].values()) == pytest.approx(month["total"], abs=0.02)
    assert list(result["months"][0]["kinds"]) == ["alcohol", "dairy"]

    receipt = (await admin.call("purchase", purchase_id="ah:1"))["result"]
    assert receipt["lines"][0] == {
        "name": "AH Vaatwaszout", "receipt_name": "AH VTWSZOUT", "quantity": 1.0, "amount": 1.49, "price": 1.49, "pos_id": 11, "size": "2 kg",
        "category": "Huishouden/Vaatwas", "product_id": 111, "kind": "household", "for": {"person": None, "auto": False}}
    assert receipt["discounts"] == [{"name": "BONUS", "amount": 0.5}] and receipt["payments"] == [{"method": "PINNEN", "amount": 3.49}]
    found = (await admin.call("purchases", search="melk"))["result"]["items"]
    assert [(item["date"], [line["amount"] for line in item["found"]]) for item in found] == [("2026-11-01", [1.25]), ("2026-10-03", [2.5])]
    assert (await admin.call("purchases", since="2026-11-01"))["result"]["count"] == 1
    assert (await admin.call("purchase", purchase_id="ah:9"))["error"]["code"] == "not_found"

    # The next time only what is new is read, and a number that the shop does not know is not asked again.
    shop.asked.clear()
    shop.add(3, "2026-11-05T10:00:00Z", [(12, "HV MELK", 1, 1.25)])
    assert not (await admin.call("ah_sync"))["result"]["started"]  # Twice in two minutes is not needed.
    sync.async_sync()
    await done(hass)
    assert shop.asked == ["receipts 0", "orders", "receipt 3"]


async def test_many_receipts_and_one_that_is_broken(hass, admin, shop, sync):
    for number in range(10, 240):
        shop.add(number, "2026-11-10T10:00:00Z", [(12, "HV MELK", 1, 1.25)])
    shop.broken = {"100"}
    await admin.call("ah_connect", code=LINK)
    await done(hass)
    assert [value for value in shop.asked if value.startswith("receipts")] == ["receipts 0", "receipts 100", "receipts 200"]
    assert sync.state()["count"] == 231 and sync.state()["problem"] is None
    for _ in range(2):
        sync.data["complete"] = False
        sync.async_sync()
        await done(hass)
    # After three times the total is kept without the lines, so the month is right.
    assert (await admin.call("purchase", purchase_id="ah:100"))["result"]["lines"] == []
    assert sync.state()["count"] == 232
    assert (await admin.call("purchases", limit=5, offset=230))["result"]["count"] == 232


async def test_online_orders(hass, admin, shop, sync):
    shop.orders = [{"id": 501, "date": "2026-11-20", "total": 60.25}, {"id": 502, "date": "2026-11-21", "total": 9, "status": "CANCELLED"}, {"id": 503, "date": "2099-01-01", "total": 9}]
    await admin.call("ah_connect", code=LINK)
    await done(hass)
    order = (await admin.call("purchase", purchase_id="ah-order:501"))["result"]
    assert (order["total"], order["kind"], order["saved"], order["estimated"]) == (60.25, "online", 1.5, True)
    assert [(line["name"], line["quantity"], line["amount"], line["kind"]) for line in order["lines"]] == [("AH Komkommer", 2, 1.78, "vegetables")]
    assert "Geheim" not in json.dumps(hass.data["family_organizer"]["purchases"].data)
    assert sync.state()["count"] == 3
    # Without the costs in one go they are asked per order.
    await admin.call("ah_disconnect", forget=True)
    shop.code, shop.costs = "good-code", False
    await admin.call("ah_connect", code=LINK)
    await done(hass)
    assert (await admin.call("purchase", purchase_id="ah-order:501"))["result"]["total"] == 33.3


async def test_a_new_key_in_time(hass, admin, shop, sync):
    shop.lasts = 30  # Shorter than the margin: every question needs a new one first.
    await admin.call("ah_connect", code=LINK)
    await done(hass)
    assert sync.state()["count"] == 2 and shop.asked.count("renew") > 2
    assert sync.data["tokens"]["refresh"] == shop.refresh
    shop.lasts = 604800
    shop.access = "changed by the shop"
    sync._client = None
    assert (await admin.call("ah_list"))["success"]
    assert sync.data["tokens"]["refresh"] == shop.refresh


async def test_the_login_ends(hass, admin, shop, sync):
    await admin.call("ah_connect", code=LINK)
    await done(hass)
    shop.access, shop.refresh = "x", "y"
    sync.async_sync()
    await done(hass)
    assert sync.state()["problem"] == "login" and sync.state()["count"] == 2
    assert ir.async_get(hass).async_get_issue("family_organizer", ah_sync.ISSUE)
    # It does not keep trying.
    shop.asked.clear()
    sync._again(None)
    await done(hass)
    assert (await admin.call("ah_list"))["error"]["code"] == "ah_login" and shop.asked == []
    shop.code = "good-code"
    assert (await admin.call("ah_connect", code=LINK))["success"]
    await done(hass)
    assert sync.state()["problem"] is None and not ir.async_get(hass).async_get_issue("family_organizer", ah_sync.ISSUE)


async def test_refused_is_quiet_for_a_day(hass, admin, shop, sync):
    await admin.call("ah_connect", code=LINK)
    await done(hass)
    shop.refuse = 403
    sync.async_sync()
    await done(hass)
    assert sync.state()["problem"] == "blocked" and not ir.async_get(hass).async_get_issue("family_organizer", ah_sync.ISSUE)
    shop.refuse = 0
    shop.asked.clear()
    sync._again(None)
    await done(hass)
    assert shop.asked == []
    sync.data["tried"] = (dt_util.utcnow() - ah_sync.QUIET).isoformat()
    sync._again(None)
    await done(hass)
    assert shop.asked[0] == "receipts 0" and sync.state()["problem"] is None
    # Out of order for a moment is something else: that is tried again at the usual time.
    shop.refuse = 503
    sync.async_sync()
    await done(hass)
    assert sync.state()["problem"] == "error"


async def test_list_and_bonus(hass, admin, shop, stores):
    assert (await admin.call("ah_list"))["error"]["code"] == "ah_login"
    await admin.call("ah_connect", code=LINK)
    await done(hass)
    items = (await admin.call("ah_list"))["result"]
    assert [(item["name"], item["quantity"], item["price"], item["checked"]) for item in items] == [("AH Bananen", 2, 1.99, False), ("taart voor oma", 1, None, False), ("kaas", 1, None, True)]
    assert (await admin.call("ah_list_copy", list_id="default", items=["1", "2"]))["result"] == {"added": 2}
    assert [(item["name"], item["quantity"]) for item in stores["groceries"].data["items"]] == [("AH Bananen", 2), ("taart voor oma", 1)]
    assert shop.asked.count("list") == 1  # Kept for a few minutes.
    assert (await admin.call("ah_list_copy", list_id="none", items=["1"]))["error"]["code"] == "not_found"
    bonus = (await admin.call("ah_bonus"))["result"]
    assert [(item["name"], item["discount"], item["price"], item["was"], item["active"]) for item in bonus["personal"]] == [
        ("Perla Koffie", "VOOR 4.99", 4.99, 6.99, False), ("Alle AH kaas", "2e halve prijs", 3.0, 4.0, None)]
    # An address outside the bonus page never gets the key.
    assert bonus["bought"] == []


async def test_who_may_see_it(hass, admin, child, child_user, shop, stores):
    await admin.call("ah_connect", code=LINK)
    await done(hass)
    for command, values in (("ah_state", {}), ("purchases", {}), ("purchase", {"purchase_id": "ah:1"}), ("ah_list", {}), ("ah_bonus", {}), ("ah_sync", {}), ("ah_connect", {"code": LINK})):
        assert (await child.call(command, **values))["error"]["code"] == "unauthorized", command
    stores["people"].data["items"][0]["permissions"] = {"view_finances": True}
    assert "login_url" not in (await child.call("ah_state"))["result"]
    assert (await child.call("purchases"))["success"]
    assert (await child.call("ah_disconnect", forget=True))["error"]["code"] == "unauthorized"
    # A tablet on the wall that belongs to nobody does not show what is spent.
    stores["people"].data["items"].pop(0)
    assert (await child.call("purchases"))["error"]["code"] == "unauthorized"


async def test_sign_out(hass, admin, shop, sync, hass_storage):
    await admin.call("ah_connect", code=LINK)
    await done(hass)
    assert "family_organizer.albert_heijn" in hass_storage
    assert (await admin.call("ah_disconnect", forget=False))["result"]["count"] == 2
    assert "family_organizer.albert_heijn" not in hass_storage and not sync.connected
    await admin.call("ah_disconnect", forget=True)
    assert hass_storage["family_organizer.purchases"]["data"] == {"items": {}, "products": {}}


async def test_the_key_survives_a_restart(hass, admin, shop, sync, entry):
    await admin.call("ah_connect", code=LINK)
    await done(hass)
    again = ah_sync.AhSync(hass, sync.purchases)
    await again.async_load()
    assert again.connected and again.data["complete"] and len(await again.async_list()) == 3


def test_small_things():
    assert extract_code(" abc_1-2.~ ") == "abc_1-2.~" and extract_code("https://x/?a=1&code=zz9&b=2") == "zz9" and extract_code("nee dit niet") == ""
    assert [kind_of(value) for value in ("Bier, wijn, aperitieven", "Zuivel, eieren/Melk", "Groente, aardappelen", "Iets nieuws", None, "Vlees, kip, vis, vega", "Kaas, vleeswaren, tapas", "Salades, pizza, maaltijden")] == [
        "alcohol", "dairy", "vegetables", "other", "other", "meat", "dairy", "meals"]
    assert shares({"total": 5}, []) == {"other": 5} and shares({"total": None}, []) == {}
