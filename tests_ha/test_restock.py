"""Asking in time whether something is running out."""
from datetime import date, datetime, timedelta
from types import SimpleNamespace

from custom_components.family_organizer import restock
from custom_components.family_organizer.restock import product_key, rhythm, running_out


def days(start, *steps):
    result = [date.fromisoformat(start)]
    for step in steps:
        result.append(result[-1] + timedelta(days=step))
    return [value.isoformat() for value in result]


def test_rhythm():
    assert product_key("2x Zout") == product_key("zout (grof)") == product_key("ZOUT")
    assert product_key("tomaten") == product_key("tomaat")
    assert rhythm(days("2026-01-01", 90, 92)) == (date(2026, 7, 2), 91)
    assert rhythm(days("2026-01-01", 90)) == (date(2026, 4, 1), 90)
    assert rhythm(days("2026-01-01", 14)) is None  # Twice says too little about something bought often.
    assert rhythm(days("2026-01-01", 14, 14)) == (date(2026, 1, 29), 14)
    assert rhythm(days("2026-01-01", 7, 7, 7)) is None  # Every week: on the list anyway.
    assert rhythm(days("2026-01-01", 1, 60)) == (date(2026, 3, 3), 60)
    assert rhythm(["2026-01-01"]) is None


def test_when_to_ask():
    bought = {"zout": {"name": "Zout", "dates": days("2026-01-01", 90, 90)}}  # Next around 28 September.
    due = date(2026, 6, 30) + timedelta(days=90)
    ask = lambda day, values=bought, open_keys=frozenset(): [value["key"] for value in running_out(values, open_keys, day)]
    assert ask(due - timedelta(days=8)) == []
    assert ask(due - timedelta(days=7)) == ["zout"]
    assert ask(due + timedelta(days=20)) == ["zout"]
    assert ask(due + timedelta(days=100)) == []
    assert ask(due, open_keys={"zout"}) == []
    assert ask(due, {"zout": {**bought["zout"], "never": True}}) == []
    assert ask(due, {"zout": {**bought["zout"], "later": (due + timedelta(days=5)).isoformat()}}) == []


async def buy(client, name, **values):
    item = (await client.call("create", resource="groceries", item={"name": name, "quantity": 1, "list_id": "default", **values}))["result"]["id"]
    assert (await client.call("update", resource="groceries", item_id=item, item={"checked": True}))["success"]
    return item


async def test_the_whole_way(hass, admin, child, stores, monkeypatch):
    def on(day):
        """Only the calendar of the restock moves; the connection would not survive half a year."""
        monkeypatch.setattr(restock, "dt_util", SimpleNamespace(now=lambda: datetime.fromisoformat(f"{day}T12:00:00")))

    on("2026-01-01")
    await buy(admin, "Peper")
    assert (await admin.call("restock"))["result"] == {"enabled": False, "items": [], "never": [], "known": 0}
    assert "purchases" not in stores["groceries"].data
    assert (await admin.call("settings", settings={"restock_enabled": True}))["success"]
    # What was checked before is not a purchase of today.
    assert not stores["groceries"].data.get("purchases")

    salt = await buy(admin, "Zout")
    assert stores["groceries"].data["purchases"]["zout"]["dates"] == ["2026-01-01"]
    # By mistake: checked off and back again.
    await admin.call("update", resource="groceries", item_id=salt, item={"checked": False})
    assert "zout" not in stores["groceries"].data["purchases"]
    await admin.call("update", resource="groceries", item_id=salt, item={"checked": True})
    assert (await admin.call("clear_checked_groceries", list_id="default"))["success"]
    on("2026-04-01")
    await buy(admin, "zout (grof)")
    await admin.call("clear_checked_groceries", list_id="default")
    assert stores["groceries"].data["purchases"]["zout"]["dates"] == ["2026-01-01", "2026-04-01"]
    assert (await admin.call("restock"))["result"]["items"] == []

    on("2026-06-25")
    state = (await admin.call("restock"))["result"]
    assert [(value["name"], value["due"], value["interval"]) for value in state["items"]] == [("zout (grof)", "2026-06-30", 90)]
    assert state["known"] == 1
    assert (await admin.call("restock_choice", key="zout", action="enough"))["result"]["items"] == []
    on("2026-07-18")
    assert len((await admin.call("restock"))["result"]["items"]) == 1
    # On the list: no question any more, and bought again it counts.
    assert (await child.call("restock_choice", key="zout", action="add"))["result"]["items"] == []
    item = next(value for value in stores["groceries"].data["items"] if not value["checked"])
    assert item["name"] == "zout (grof)" and item["list_id"] == "default"
    assert (await admin.call("restock_choice", key="zout", action="never"))["result"]["never"] == [{"key": "zout", "name": "zout (grof)"}]
    assert (await admin.call("restock_choice", key="zout", action="again"))["result"]["never"] == []
    assert (await admin.call("restock_choice", key="nothing", action="add"))["error"]["code"] == "not_found"
    assert not (await child.call("settings", settings={"restock_enabled": False}))["success"]


async def test_private_lists_and_todos_are_left_out(admin, stores):
    await admin.call("settings", settings={"restock_enabled": True})
    for values in ({"list_type": "todo"}, {"list_type": "shopping", "shared": False}):
        made = (await admin.call("create", resource="groceries", collection="lists", item={"name": "Lijst", **values}))["result"]["id"]
        await buy(admin, "Cadeau", list_id=made)
    assert not stores["groceries"].data.get("purchases")
