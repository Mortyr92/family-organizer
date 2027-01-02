"""The budget in Actual: connecting, who may see it, changing it, and new transactions from the bank."""
from datetime import date
import json
from pathlib import Path
from types import SimpleNamespace

from homeassistant.helpers import issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import MockUser

from custom_components.family_organizer import actual_book, actual_sync
from custom_components.family_organizer.actual_book import BookAddressError, BookCertificateError, BookExistsError, BookGoneError, BookLoginError
from custom_components.family_organizer.cbs import TABLE

from .conftest import Client

ADDRESS, PASSWORD, SEAL = "https://192.168.1.5:5006", "the-secret-password", "ab" * 32


class FakeActual:
    """One server with budgets, in place of the real one."""

    def __init__(self) -> None:
        self.budgets = [{"id": "home", "name": "Gezin", "locked": False}]
        self.trusted = self.problem = None
        self.done: list = []
        self.more = {"x": "ABN"}
        self.groups = [{"id": "g", "name": "Daily", "income": False, "hidden": False}, {"id": "i", "name": "In", "income": True, "hidden": False}]
        self.categories = [{"id": "food", "name": "Food", "group": "g", "income": False, "hidden": False}, {"id": "pay", "name": "Pay", "group": "i", "income": True, "hidden": False}]
        self.transactions = [self.item("1", "2026-10-05", -2000, None, "Albert Heijn 1"), self.item("2", "2026-10-04", -3000, None, "Shell"), self.item("3", "2026-10-02", 250000, "pay", "Boss")]
        self.plan = [{"month": "2026-10", "category": "food", "amount": 40000, "carry": False}]

    @staticmethod
    def item(key, day, amount, category, payee):
        return {"id": key, "date": day, "amount": amount, "account": "bank", "category": category, "payee": payee, "payee_id": payee, "transfer": None, "notes": "", "start": False, "split": False, "cleared": True}

    def sign_in(self, address, password, certificate):
        if address != ADDRESS:
            raise BookAddressError("nobody")
        if certificate is None:
            raise BookCertificateError("home made")
        if password != PASSWORD:
            raise BookLoginError("no")
        return "the-key", self.budgets

    def book(self, folder, address, token, budget_id, certificate=None):
        fake = self

        class Book:
            def _data(self):
                if fake.problem:
                    raise fake.problem
                assert (address, token, certificate) == (ADDRESS, "the-key", "PEM")
                return {
                    "tracking": False, "accounts": [{"id": "bank", "name": "Revolut", "off_budget": False, "closed": False, "bank": "enableBanking", "synced": None}] + [
                        {"id": key, "name": name, "off_budget": False, "closed": False, "bank": "enableBanking", "synced": None} for key, name in fake.more.items()],
                    "groups": [dict(value) for value in fake.groups], "categories": [dict(value) for value in fake.categories],
                    "budgets": [dict(value) for value in fake.plan], "held": {}, "transactions": [dict(value) for value in fake.transactions],
                }

            def forget(self):
                fake.done.append("forget")

            def read(self, fresh=False):
                fake.done.append(("read", fresh))
                return self._data()

            def set_category(self, ids, category_id, remember):
                if "gone" in ids:
                    raise BookGoneError("gone")
                fake.done.append(("category", ids, category_id, remember))
                for value in fake.transactions:
                    if value["id"] in ids:
                        value["category"] = category_id
                return self._data()

            def set_budgets(self, month, amounts):
                fake.done.append(("plan", month, amounts))
                fake.plan += [{"month": month, "category": key, "amount": amount, "carry": False} for key, amount in amounts.items()]
                return self._data()

            def add_categories(self, group_id, group_name, names):
                if "Food" in names:
                    raise BookExistsError("twice")
                group = group_id or f"g{len(fake.groups)}"
                if not group_id:
                    fake.groups.append({"id": group, "name": group_name, "income": False, "hidden": False})
                fake.categories += [{"id": name.lower(), "name": name, "group": group, "income": group == "i", "hidden": False} for name in names]
                return self._data(), [name.lower() for name in names]

            def fetch_bank(self, today):
                fake.done.append(("bank", today))
                fake.transactions.insert(0, fake.item("9", today.isoformat(), -999, None, "Spotify"))
                return self._data(), [{"id": "bank", "name": "Revolut", "added": 1, "problem": None}, {"id": "x", "name": "ABN", "added": 0, "problem": "login"}]

        return Book()


@pytest.fixture
def actual(monkeypatch, freezer):
    freezer.move_to("2026-10-10T10:00:00+00:00")
    fake = FakeActual()
    monkeypatch.setattr(actual_sync, "sign_in", fake.sign_in)
    monkeypatch.setattr(actual_sync, "Book", fake.book)
    monkeypatch.setattr(actual_sync, "fetch_certificate", lambda address: ("PEM", SEAL))

    async def nothing(*_args):
        return None

    monkeypatch.setattr(actual_sync, "async_process_requirements", nothing)
    return fake


@pytest.fixture
def sync(hass, entry):
    return hass.data["family_organizer"]["actual"]


async def done(hass):
    await hass.async_block_till_done(wait_background_tasks=True)


async def test_the_whole_way(hass, actual, admin, sync, hass_storage):
    state = (await admin.call("actual_state"))["result"]
    assert not state["connected"] and state["edit"] and state["suggestion"].endswith(":5006")
    assert "month" not in (await admin.call("finance"))["result"]
    assert (await admin.call("actual_connect", address="nowhere", password=PASSWORD))["error"]["code"] == "actual_address"
    # A certificate that was made at home is only accepted after somebody said so, and only that one.
    assert (await admin.call("actual_connect", address=ADDRESS, password=PASSWORD))["result"] == {"certificate": SEAL}
    assert (await admin.call("actual_connect", address=ADDRESS, password=PASSWORD, trust="cd" * 32))["result"] == {"certificate": SEAL}
    assert (await admin.call("actual_connect", address=ADDRESS, password="wrong", trust=SEAL))["error"]["code"] == "actual_login"
    state = (await admin.call("actual_connect", address=ADDRESS, password=PASSWORD, trust=SEAL))["result"]
    assert state["connected"] and state["budget"] == "Gezin" and state["budgets"] == [] and state["problem"] is None
    # The password is nowhere, and the key never goes to a page.
    assert PASSWORD not in json.dumps(hass_storage) and "the-key" in json.dumps(hass_storage["family_organizer.actual"])
    assert "the-key" not in json.dumps([state, (await admin.call("finance"))["result"], (await admin.call("list", resource="settings"))["result"]])

    result = (await admin.call("finance"))["result"]
    assert result["month"]["month"] == "2026-10" and result["months"] == [{"month": "2026-10", "in": 250000, "out": 5000}] and result["unsorted"] == 2
    assert result["accounts"][0]["balance"] == 245000 and [group["name"] for group in result["categories"]] == ["Daily", "In"]
    found = (await admin.call("finance_items", category="none"))["result"]
    assert [value["id"] for value in found["items"]] == ["1", "2"] and found["count"] == 2 and found["total"] == -5000

    assert (await admin.call("finance_category", ids=["2"], category_id="food", remember=True))["result"] == {"changed": 1}
    assert actual.done[-1] == ("category", ["2"], "food", True)
    assert (await admin.call("finance"))["result"]["month"]["groups"][0]["categories"][0] == {"id": "food", "name": "Food", "own": True, "budget": 40000, "total": 3000, "left": 37000}
    await admin.call("finance_budget", month="2026-10", category_id="food", amount=123)
    assert (await admin.call("finance_budget_copy", month="2026-11"))["result"] == {"changed": 1}
    assert (await admin.call("finance_budget", month="2026-13", category_id="food", amount=123))["error"]["code"] == "invalid_format"
    # Something that was removed in Actual says nothing about the connection.
    assert (await admin.call("finance_category", ids=["gone"], category_id="food"))["error"]["code"] == "actual_gone"
    assert (await admin.call("actual_state"))["result"]["problem"] is None

    assert not (await admin.call("actual_disconnect"))["result"]["connected"]
    assert "family_organizer.actual" not in hass_storage and sync.ledger is None and actual.done[-1] == "forget"


async def test_the_working_copy_does_not_stay_behind(hass, actual, entry, admin, sync):
    await admin.call("actual_connect", address=ADDRESS, password=PASSWORD, trust=SEAL)
    folder = Path(sync._folder)
    assert folder.is_dir()
    assert await hass.config_entries.async_unload(entry.entry_id)
    await done(hass)
    assert not folder.exists() and sync.connected


async def test_more_than_one_budget(admin, actual, sync, hass_storage):
    actual.budgets += [{"id": "club", "name": "Club", "locked": False}, {"id": "safe", "name": "Safe", "locked": True}]
    state = (await admin.call("actual_connect", address=ADDRESS, password=PASSWORD, trust=SEAL))["result"]
    assert [value["name"] for value in state["budgets"]] == ["Gezin", "Club", "Safe"] and not state["connected"] and "family_organizer.actual" not in hass_storage
    assert (await admin.call("actual_choose", budget_id="safe"))["error"]["code"] == "actual_locked"
    await admin.call("actual_connect", address=ADDRESS, password=PASSWORD, trust=SEAL)
    assert (await admin.call("actual_choose", budget_id="club"))["result"]["budget"] == "Club"
    # Signing in again keeps the choice.
    assert (await admin.call("actual_connect", address=ADDRESS, password=PASSWORD, trust=SEAL))["result"]["budget"] == "Club"


async def test_who_may_see_and_change_it(actual, hass, hass_ws_client, admin, child, stores):
    await admin.call("actual_connect", address=ADDRESS, password=PASSWORD, trust=SEAL)
    user = MockUser(groups=[]).add_to_hass(hass)
    token = await hass.auth.async_create_refresh_token(user, "https://example.test")
    wall = Client(await hass_ws_client(hass, hass.auth.async_create_access_token(token)))
    commands = {
        "actual_state": {}, "finance": {}, "finance_items": {}, "actual_sync": {}, "actual_bank": {}, "actual_disconnect": {}, "actual_connect": {"address": ADDRESS, "password": "x"},
        "actual_choose": {"budget_id": "home"}, "finance_category": {"ids": ["1"], "category_id": None}, "finance_budget": {"month": "2026-10", "category_id": "food", "amount": 1}, "finance_budget_copy": {"month": "2026-10"},
        "finance_analysis": {}, "finance_kind": {"category_id": "food", "price": None}, "finance_nibud": {"amounts": {}},
    }
    for client in (child, wall):
        for command, values in commands.items():
            assert (await client.call(command, **values))["error"]["code"] == "unauthorized", command
    # Somebody who may see it without managing the settings only looks.
    stores["people"].data["items"][0]["permissions"] = {"view_finances": True}
    state = (await child.call("actual_state"))["result"]
    assert state["connected"] and not state["edit"] and "suggestion" not in state and (await child.call("finance_items"))["result"]["count"] == 3
    for command in ("actual_bank", "actual_disconnect", "finance_category", "finance_budget", "finance_budget_copy", "finance_kind", "finance_nibud", "actual_connect"):
        assert (await child.call(command, **commands[command]))["error"]["code"] == "unauthorized", command


async def test_problems_and_looking_again(hass, actual, admin, sync, freezer):
    await admin.call("actual_connect", address=ADDRESS, password=PASSWORD, trust=SEAL)
    actual.done.clear()
    await admin.call("finance")
    await done(hass)
    assert actual.done == []  # It was read a moment ago.
    freezer.tick(180)
    actual.problem = BookAddressError("off")
    await admin.call("finance")
    await done(hass)
    result = (await admin.call("finance"))["result"]
    # The last reading stays, and a server that is off is not asked again and again.
    assert result["state"]["problem"] == "actual_address" and result["unsorted"] == 2 and actual.done == [("read", False)]
    await done(hass)
    assert actual.done == [("read", False)]
    actual.problem = BookLoginError("expired")
    assert (await admin.call("actual_sync"))["error"]["code"] == "actual_login"
    assert ir.async_get(hass).async_get_issue("family_organizer", "actual_login")
    actual.done.clear()
    freezer.tick(3600)
    sync._again(None)
    sync.async_look()
    await done(hass)
    assert actual.done == []
    actual.problem = None
    await admin.call("actual_connect", address=ADDRESS, password=PASSWORD, trust=SEAL)
    assert not ir.async_get(hass).async_get_issue("family_organizer", "actual_login") and (await admin.call("actual_state"))["result"]["problem"] is None


async def test_asking_the_bank(hass, actual, admin, sync, freezer):
    await admin.call("actual_connect", address=ADDRESS, password=PASSWORD, trust=SEAL)
    sync._again(None)
    await done(hass)
    assert not any(value[0] == "bank" for value in actual.done)  # Only when somebody chose it.
    assert (await admin.call("actual_bank"))["result"]["started"]
    await done(hass)
    bank = (await admin.call("actual_state"))["result"]["bank"]
    assert bank["added"] == 1 and [value["name"] for value in bank["problems"]] == ["ABN"] and not bank["busy"] and ("bank", date(2026, 10, 10)) in actual.done
    assert not (await admin.call("actual_bank"))["result"]["started"]
    assert (await admin.call("actual_bank", auto=True))["result"]["bank"]["auto"]
    actual.done.clear()
    for hours in (4, 4, 4, 4, 4, 4):
        freezer.tick(hours * 3600)
        sync._again(None)
        await done(hass)
    assert sum(value[0] == "bank" for value in actual.done) == 3


# ---- Whose account it is, and the codes


@pytest.fixture
async def home(hass, actual, hass_ws_client, admin, stores, hass_admin_user):
    """A household with a joint account, and one of each of the parents."""
    actual.more = {"his": "Mine", "hers": "Anna private"}
    actual.transactions += [{**actual.item(f"{key}1", "2026-10-06", -amount, None, "Secret shop"), "account": key} for key, amount in (("his", 1100), ("hers", 2200))]
    anna = MockUser(groups=[]).add_to_hass(hass)
    stores["people"].data["items"] += [
        {"id": "joost", "name": "Joost", "role": "parent_admin", "user_id": hass_admin_user.id}, {"id": "anna", "name": "Anna", "role": "parent", "user_id": anna.id},
        {"id": "child", "name": "Child", "role": "child", "user_id": "nobody"}, {"id": "loose", "name": "Loose", "role": "parent"},
    ]
    token = await hass.auth.async_create_refresh_token(anna, "https://example.test")

    async def another():
        return Client(await hass_ws_client(hass, hass.auth.async_create_access_token(token)))

    await admin.call("actual_connect", address=ADDRESS, password=PASSWORD, trust=SEAL)
    return SimpleNamespace(joost=admin, anna=await another(), another=another, actual=actual)


async def give(client, **owners):
    for account, owner in owners.items():
        assert (await client.call("finance_owner", account_id=account, owner=owner))["success"], account


def views(result):
    return {value["name"]: (value["mine"], value["mode"], value["refusal"]) for value in result["access"]["views"]}


async def test_an_account_of_one_person_is_only_for_that_person(home):
    for client in (home.joost, home.anna):
        result = (await client.call("finance"))["result"]
        assert len(result["accounts"]) == 3 and result["access"]["views"] == []  # Before the first choice everything is joint.
    await give(home.joost, his="joost", hers="anna")
    for client, own, other, me, them in ((home.joost, "his", "hers", "joost", "anna"), (home.anna, "hers", "his", "anna", "joost")):
        joint = (await client.call("finance"))["result"]
        assert [value["id"] for value in joint["accounts"]] == ["bank"] and joint["month"]["partial"]
        # Every name is there, and only the own one opens.
        assert views(joint) == {me.title(): (True, "me", None), them.title(): (False, "me", "finance_private")}
        mine = (await client.call("finance", view=me))["result"]
        assert [value["id"] for value in mine["accounts"]] == [own] and mine["edit"] and not mine["planned"] and mine["people"] == []
        closed = (await client.call("finance", view=them))["result"]
        assert closed["locked"] == "finance_private" and "accounts" not in closed and "month" not in closed
        # Nothing of the other one in any answer, whatever is asked for. An administrator is no exception.
        answers = [joint, mine, closed] + [(await client.call("finance_items", view=view, **values))["result"] for view in ("family", me) for values in ({}, {"search": "secret"}, {"account": other}, {"category": "none"})]
        answers += [(await client.call("finance_analysis", view=view))["result"] for view in ("family", me)]
        assert (await client.call("finance_analysis", view=them))["error"]["code"] == "finance_private"
        text = json.dumps([answers, (await client.call("finance_people"))["result"]])
        assert f'"{other}' not in text and {"his": "11", "hers": "22"}[other] + "00" not in text
        for command, values in {"finance_items": {}, "finance_category": {"ids": [f"{other}1"], "category_id": "food"}, "finance_budget": {"month": "2026-10", "category_id": "food", "amount": 1}, "finance_budget_copy": {"month": "2026-10"}, "finance_categories_add": {"group_name": "x", "names": ["x"]}}.items():
            assert (await client.call(command, view=them, **values))["error"]["code"] == "finance_private", command
        for view in ("family", me):
            assert (await client.call("finance_category", ids=[f"{other}1"], category_id="food", view=view))["error"]["code"] == "actual_gone"
        assert (await client.call("finance_category", ids=[f"{own}1"], category_id="food"))["error"]["code"] == "actual_gone"
        assert (await client.call("finance_items", view="stranger"))["error"]["code"] == "not_found"
    # The same shop on the account of somebody else is not touched either.
    assert (await home.joost.call("finance_category", ids=["his1"], category_id="food", view="joost", remember=True))["result"] == {"changed": 1}
    assert home.actual.done[-1] == ("category", ["his1"], "food", True)


async def test_whose_account_it_is(home, child):
    await give(home.joost, hers="anna")
    found = (await home.joost.call("finance_access"))["result"]
    assert {value["id"]: value["owner"] for value in found["accounts"]} == {"bank": "family", "his": "family", "hers": "anna"}
    assert [value["id"] for value in found["people"]] == ["joost", "anna"]  # A child, or somebody without a user, cannot open it.
    for owner in ("joost", "family"):
        assert (await home.joost.call("finance_owner", account_id="hers", owner=owner))["error"]["code"] == "finance_not_yours"
    for owner in ("child", "loose", "stranger"):
        assert (await home.joost.call("finance_owner", account_id="bank", owner=owner))["error"]["code"] == "not_found"
    assert (await home.joost.call("finance_owner", account_id="nothing", owner="family"))["error"]["code"] == "not_found"
    for command, values in {
        "finance_access": {}, "finance_owner": {"account_id": "bank", "owner": "family"}, "finance_unlock": {"code": "1234"}, "finance_code": {"which": "own", "code": "1234"}, "finance_share": {"on": True},
        "finance_people": {}, "finance_analysis": {}, "finance_kind": {"category_id": "food", "price": None}, "finance_nibud": {"amounts": {}}, "finance_for": {"transaction_id": "1", "person": "kid"}, "finance_line_for": {"purchase_id": "x", "index": 0}, "finance_categories_add": {"group_name": "x", "names": ["x"]},
        "finance_categories_give": {"ids": ["food"], "owner": "family"},
    }.items():
        assert (await child.call(command, **values))["error"]["code"] == "unauthorized", command
    # A new account waits until somebody says whose it is, and its name is only for who can do that.
    home.actual.more["new"] = "New one"
    await home.joost.call("actual_sync")
    result = (await home.joost.call("finance"))["result"]
    assert result["access"]["nobody"] == 1 and "new" not in [value["id"] for value in result["accounts"]]
    await give(home.joost, new="family")
    assert "new" in [value["id"] for value in (await home.anna.call("finance"))["result"]["accounts"]]
    await give(home.anna, hers="family")
    assert (await home.anna.call("finance"))["result"]["access"]["views"] == []


async def test_who_opens_it_is_up_to_the_owner(home):
    await give(home.joost, hers="anna")
    assert (await home.anna.call("finance_share", on=True))["success"]
    seen = (await home.joost.call("finance", view="anna"))["result"]
    assert [value["id"] for value in seen["accounts"]] == ["hers"] and not seen["edit"]  # Open to look at, not to change.
    assert (await home.joost.call("finance_category", ids=["hers1"], category_id="food", view="anna"))["error"]["code"] == "unauthorized"
    # With a code it is for who knows the code, also on another device.
    assert (await home.anna.call("finance_code", which="own", code="2468"))["success"]
    assert views((await home.joost.call("finance"))["result"])["Anna"] == (False, "code", "finance_own_locked")
    assert (await home.joost.call("finance", view="anna"))["result"]["locked"] == "finance_own_locked"
    assert (await home.joost.call("finance_unlock", code="2468", view="anna"))["success"]
    seen = (await home.joost.call("finance", view="anna"))["result"]
    assert [value["id"] for value in seen["accounts"]] == ["hers"] and seen["edit"]
    # Only the person decides; and without the code it is closed again, and not open for everybody.
    assert (await home.anna.call("finance_share", on=True))["error"]["code"] == "finance_own_locked"
    assert (await home.anna.call("finance_code", which="own", code=None))["success"]
    assert views((await home.joost.call("finance"))["result"])["Anna"] == (False, "me", "finance_private")
    assert (await home.anna.call("finance", view="anna"))["result"]["edit"]


async def test_an_own_code(hass, home, freezer):
    await give(home.joost, hers="anna")
    assert (await home.anna.call("finance_code", which="own", code="123"))["error"]["code"] == "invalid_format"
    assert (await home.anna.call("finance_code", which="own", code="2468"))["success"]
    other = await home.another()
    result = (await other.call("finance", view="anna"))["result"]
    assert result["locked"] == "finance_own_locked" and "accounts" not in result and "month" not in result and result["access"]["views"][0]["digits"]
    assert "accounts" in (await other.call("finance"))["result"]
    for command, values in {"finance_items": {"view": "anna"}, "finance_category": {"view": "anna", "ids": ["hers1"], "category_id": None}, "finance_code": {"which": "own", "code": None}, "finance_owner": {"account_id": "hers", "owner": "family"}}.items():
        assert (await other.call(command, **values))["error"]["code"] == "finance_own_locked", command
    assert (await other.call("finance_unlock", code="1111", view="anna"))["error"]["code"] == "finance_wrong"
    assert (await other.call("finance_unlock", code="2468", view="anna"))["result"]["views"][0]["refusal"] is None
    assert (await other.call("finance_items", view="anna"))["result"]["count"] == 1
    await other.call("finance_lock")
    assert (await other.call("finance", view="anna"))["result"]["locked"]
    # An administrator can only remove a forgotten code, and does not see more by it.
    assert (await home.anna.call("finance_code_reset", person_id="anna"))["error"]["code"] == "unauthorized"
    assert (await home.joost.call("finance_code_reset", person_id="anna"))["success"]
    assert (await home.joost.call("finance_items", view="anna"))["error"]["code"] == "finance_private"
    assert (await other.call("finance_items", view="anna"))["result"]["count"] == 1


async def test_guessing_gets_slow_and_an_open_page_closes(hass, home):
    access = hass.data["family_organizer"]["finance_access"]
    now = [1000.0]
    access._clock = access._guard._clock = lambda: now[0]
    await give(home.joost, hers="anna")
    await home.anna.call("finance_code", which="own", code="2468")
    now[0] += 3601
    assert (await home.anna.call("finance", view="anna"))["result"]["locked"]
    for _ in range(5):
        assert (await home.anna.call("finance_unlock", code="0000", view="anna"))["error"]["code"] == "finance_wrong"
    error = (await (await home.another()).call("finance_unlock", code="2468", view="anna"))["error"]
    assert (error["code"], error["message"]) == ("finance_wait", "1")
    now[0] += 61
    assert (await home.anna.call("finance_unlock", code="2468", view="anna"))["success"]


async def test_a_code_for_the_page(hass, home, hass_storage):
    await give(home.joost, hers="anna")
    await home.anna.call("finance_code", which="own", code="2468")
    assert (await home.joost.call("finance_code", which="page", code="open sesame"))["result"]["page_open"]
    other = await home.another()
    for command, values in {
        "finance_items": {}, "purchases": {}, "purchase": {"purchase_id": "x"}, "finance_budget": {"month": "2026-10", "category_id": "food", "amount": 1}, "finance_budget_copy": {"month": "2026-10"},
        "finance_people": {}, "finance_analysis": {}, "finance_kind": {"category_id": "food", "price": None}, "finance_nibud": {"amounts": {}}, "finance_for": {"transaction_id": "1", "person": "kid"}, "finance_line_for": {"purchase_id": "x", "index": 0}, "finance_categories_add": {"group_name": "x", "names": ["x"]},
        "finance_unlock": {"code": "2468", "view": "anna"},
    }.items():
        assert (await other.call(command, **values))["error"]["code"] == "finance_locked", command
    result = (await other.call("finance"))["result"]
    assert result["locked"] == "finance_locked" and "accounts" not in result and not result["access"]["page_digits"]
    # The code of the page does not open what is of one person; the own code opens both.
    assert (await other.call("finance_unlock", code="open sesame"))["result"]["page_open"]
    assert (await other.call("finance", view="anna"))["result"]["locked"] == "finance_own_locked" and (await other.call("purchases"))["success"]
    third = await home.another()
    state = (await third.call("finance_unlock", code="2468"))["result"]
    assert state["page_open"] and state["views"][0]["refusal"] is None
    # Another code closes it everywhere else, and no code is readable anywhere.
    assert (await third.call("finance_code", which="page", code="9999"))["success"]
    assert (await other.call("finance"))["result"]["locked"] == "finance_locked"
    stored = json.dumps(hass_storage["family_organizer.finance_access"])
    assert "sesame" not in stored and hass_storage["family_organizer.finance_access"]["data"]["page"].keys() == {"hash", "digits"}
    assert "2468" not in json.dumps((await home.joost.call("finance_access"))["result"]) and "hash" not in json.dumps((await home.joost.call("finance_access"))["result"])
    await other.call("finance_lock")
    assert (await other.call("finance_code", which="page", code=None))["error"]["code"] == "finance_locked"
    assert (await home.joost.call("finance_code", which="page", code=None))["success"]  # Forgotten: an administrator.
    assert "accounts" in (await other.call("finance"))["result"]


def prices(mock, **more):
    rows = [{"ID": n, "Bestedingscategorieen": code, "Perioden": f"{2025 + n // 12}MM{n % 12 + 1:02d}", "CPI_1": 100 + n} for code in ("T001112  ", "CPI010000") for n in range(21)]
    mock.get(TABLE, **{"text": json.dumps({"value": rows}), **more})


@pytest.fixture(autouse=True)
def cbs(aioclient_mock):
    prices(aioclient_mock)
    return aioclient_mock


async def test_months_and_years_next_to_each_other(hass, home, hass_storage, cbs):
    await give(home.joost, his="joost")
    await home.joost.call("finance_category", ids=["1"], category_id="food")
    first = (await home.joost.call("finance_analysis"))["result"]
    await hass.async_block_till_done(wait_background_tasks=True)
    result = (await home.joost.call("finance_analysis"))["result"]
    # The page does not wait for CBS, and CBS hears nothing about the household.
    assert first["ready"] and not result["prices"]["busy"] and result["prices"]["index"]["T001112"]["2026-09"] == 120 and len(cbs.mock_calls) == 4
    assert all(call[1].path.endswith("/86141NED/TypedDataSet") and set(call[1].query) == {"$select", "$filter"} and call[2] is None for call in cbs.mock_calls)
    assert hass_storage["family_organizer.finance_prices"]["data"]["index"]["CPI010000"]["2025-01"] == 100
    food = next(row for row in result["spending"] if row["id"] == "food")
    assert (food["price"], food["post"], food["chosen"]) == ("CPI010000", "household", []) and result["nibud"] == {"amounts": {}, "saved": None} and result["edit"]
    # The same amounts as on the page about money.
    page = (await home.joost.call("finance"))["result"]
    for month in page["months"]:
        out = sum(row["months"].get(month["month"], 0) for row in result["spending"]) + sum(result[side]["out"].get(month["month"], 0) for side in ("loose", "moved"))
        assert out == month["out"]
    assert "nibud" not in (await home.joost.call("finance_analysis", view="joost"))["result"]
    # A choice, what Nibud says, and back to the guess.
    assert (await home.joost.call("finance_kind", category_id="food", price=None, post="leisure"))["success"]
    assert (await home.joost.call("finance_nibud", amounts={"household": 77000, "energy": 0}))["success"]
    result = (await home.joost.call("finance_analysis"))["result"]
    food = next(row for row in result["spending"] if row["id"] == "food")
    assert (food["price"], food["post"], food["chosen"]) == (None, "leisure", ["post", "price"]) and result["nibud"]["amounts"] == {"household": 77000, "energy": 0} and result["nibud"]["saved"]
    await home.joost.call("finance_kind", category_id="food", price="auto", post="auto")
    assert hass_storage["family_organizer.finance_analysis"]["data"]["kinds"] == {}
    for command, values, code in (
        ("finance_kind", {"category_id": "gone", "price": None}, "not_found"), ("finance_kind", {"category_id": "food", "price": "other"}, "invalid_format"),
        ("finance_nibud", {"amounts": {"other kind": 1}}, "invalid_format"), ("finance_nibud", {"amounts": {"energy": -1}}, "invalid_format"),
    ):
        assert (await home.joost.call(command, **values))["error"]["code"] == code, values
    assert len(cbs.mock_calls) == 4


async def test_without_cbs_the_page_still_works(hass, home, cbs, freezer):
    cbs.clear_requests()
    prices(cbs, status=503)
    for _ in range(2):
        assert (await home.joost.call("finance_analysis"))["result"]["ready"]
        await hass.async_block_till_done(wait_background_tasks=True)
    state = (await home.joost.call("finance_analysis"))["result"]["prices"]
    assert state == {"index": {}, "busy": False, "failed": True} and len(cbs.mock_calls) == 1
    # It is tried again later, and something else than the table is not kept.
    cbs.clear_requests()
    prices(cbs, text='{"value": []}')
    freezer.tick(3700)
    await home.joost.call("finance_analysis")
    await hass.async_block_till_done(wait_background_tasks=True)
    assert (await home.joost.call("finance_analysis"))["result"]["prices"]["failed"] and hass.data["family_organizer"]["finance_prices"].index == {}


async def test_an_administrator_needs_no_code_for_the_page(hass, home, hass_ws_client, stores):
    from custom_components.family_organizer.pin_guard import hash_pin

    await give(home.joost, his="joost", hers="anna")
    await home.joost.call("finance_code", which="own", code="1111")
    await home.anna.call("finance_code", which="own", code="2468")
    await home.joost.call("finance_code", which="page", code="open sesame")
    # Another device with the same account, where no code was given.
    device = Client(await hass_ws_client(hass))
    for _ in range(2):
        result = (await device.call("finance"))["result"]
        assert "locked" not in result and result["access"]["page_open"] and result["access"]["page_code"] and result["access"]["admin"]
        for command in ("finance_items", "finance_people", "finance_analysis", "purchases"):
            assert (await device.call(command))["success"], command
        # The own code is still asked, and that of somebody else too.
        for view in ("joost", "anna"):
            closed = (await device.call("finance", view=view))["result"]
            assert closed["locked"] == "finance_own_locked" and "accounts" not in closed
            for command in ("finance_items", "finance_analysis"):
                assert (await device.call(command, view=view))["error"]["code"] == "finance_own_locked"
        assert (await device.call("finance_code", which="own", code=None))["error"]["code"] == "finance_own_locked"
        await device.call("finance_lock")
    assert (await device.call("finance_unlock", code="1111", view="joost"))["success"]
    assert [item["id"] for item in (await device.call("finance", view="joost"))["result"]["accounts"]] == ["his"]
    # Everybody else still gives the code, also a family administrator who is none in Home Assistant, and with a PIN on the wall.
    anna = next(value for value in stores["people"].data["items"] if value["id"] == "anna")
    anna.update(role="parent_admin", pin_hash=hash_pin("1357"))
    other = await home.another()
    assert (await other.call("finance"))["result"]["locked"] == "finance_locked"
    assert (await other.call("verify_pin", person_id="anna", pin="1357"))["success"]
    assert (await other.call("finance"))["result"]["locked"] == "finance_locked" and (await other.call("purchases"))["error"]["code"] == "finance_locked"


async def test_a_parent_pin_on_the_wall_does_not_open_an_own_account(hass, home, hass_ws_client, stores):
    from custom_components.family_organizer.pin_guard import hash_pin

    await give(home.joost, hers="anna")
    next(value for value in stores["people"].data["items"] if value["id"] == "anna")["pin_hash"] = hash_pin("1357")
    user = MockUser(groups=[]).add_to_hass(hass)
    token = await hass.auth.async_create_refresh_token(user, "https://example.test")
    wall = Client(await hass_ws_client(hass, hass.auth.async_create_access_token(token)))
    assert (await wall.call("verify_pin", person_id="anna", pin="1357"))["success"]
    assert [value["id"] for value in (await wall.call("finance"))["result"]["accounts"]] == ["bank", "his"]
    assert (await wall.call("finance_items", view="anna"))["error"]["code"] == "finance_private"


async def test_everybody_has_own_categories(home):
    await give(home.joost, his="joost", hers="anna")

    async def names(client, view):
        return [(group["name"], [value["name"] for value in group["categories"]]) for group in (await client.call("finance", view=view))["result"]["categories"]]

    shared = [("Daily", ["Food"]), ("In", ["Pay"])]
    # As long as somebody has none, those of the household can be chosen.
    assert await names(home.anna, "anna") == shared
    assert (await home.anna.call("finance_categories_add", view="anna", group_name=" Anna ", names=["Yoga", " Books"]))["result"] == {"added": 2}
    assert await names(home.anna, "anna") == [("Anna", ["Yoga", "Books"])] and await names(home.joost, "joost") == shared == await names(home.joost, "family")
    assert "oga" not in json.dumps([(await home.joost.call("finance", view=view))["result"] for view in ("family", "joost", "anna")])
    result = (await home.anna.call("finance", view="anna"))["result"]
    assert result["planned"] and (await home.anna.call("finance_budget", view="anna", month="2026-10", category_id="yoga", amount=500))["success"]
    # Nobody plans or sorts with the categories of somebody else, or adds to their group.
    assert (await home.joost.call("finance_budget", month="2026-10", category_id="yoga", amount=1))["error"]["code"] == "actual_gone"
    assert (await home.joost.call("finance_category", ids=["1"], category_id="yoga"))["error"]["code"] == "actual_gone"
    assert (await home.joost.call("finance_categories_add", group_id="g2", names=["More"]))["error"]["code"] == "actual_gone"
    assert (await home.joost.call("finance_categories_give", ids=["yoga"], owner="joost"))["error"]["code"] == "actual_gone"
    assert (await home.anna.call("finance_categories_add", view="anna", group_id="i", names=["Gifts"]))["success"]  # Everybody has income.
    assert await names(home.joost, "family") == shared
    assert (await home.joost.call("finance_categories_add", names=["x"]))["error"]["code"] == "actual_gone"
    assert (await home.joost.call("finance_categories_add", group_id="g", names=["Food"]))["error"]["code"] == "actual_exists"
    assert (await home.joost.call("actual_state"))["result"]["problem"] is None
    # One that was already there can be given to a person, and back by that person.
    assert (await home.joost.call("finance_categories_give", ids=["food"], owner="joost"))["success"]
    assert await names(home.joost, "joost") == [("Daily", ["Food"])] and await names(home.joost, "family") == [("In", ["Pay"])]
    assert (await home.joost.call("finance_categories_give", ids=["pay"], owner="child"))["error"]["code"] == "not_found"
    assert (await home.joost.call("finance_categories_give", ids=["food"], owner="family", view="joost"))["success"]
    assert await names(home.joost, "family") == shared


async def test_for_whom_it_was(hass, child_user, home):
    await give(home.joost, his="joost", hers="anna")
    purchases = hass.data["family_organizer"]["purchases"]
    purchases.items["ah:1"] = {
        "id": "ah:1", "source": "albert_heijn", "kind": "store", "date": "2026-10-05", "shop": "Albert Heijn", "total": 20.0, "discounts": [], "payments": [],
        "lines": [{"name": "LUIERS", "quantity": 1, "amount": 15.0, "pos_id": 5}, {"name": "MELK", "quantity": 1, "amount": 5.0}],
    }
    purchases.items["ah:2"] = {**purchases.items["ah:1"], "id": "ah:2", "date": "2026-10-09", "total": 21.0}

    async def totals(client=home.anna, **values):
        result = (await client.call("finance_people", **values))["result"]
        return {person["id"]: person["total"] for person in result["people"] if person["total"]}, result["rest"], result["waiting"]

    assert await totals() == ({}, 5000, 0)
    assert (await home.joost.call("finance_for", transaction_id="2", person="kid"))["success"]
    assert (await home.joost.call("finance_items", search="shell"))["result"]["items"][0]["for"] == {"person": "kid", "parts": [], "auto": False}
    # Always for this product: then another receipt knows it too, and that one waits for its payment.
    assert (await home.joost.call("finance_line_for", purchase_id="ah:1", index=0, person="sis", remember=True))["success"]
    assert [line["for"] for line in (await home.anna.call("purchase", purchase_id="ah:2"))["result"]["lines"]] == [{"person": "sis", "auto": True}, {"person": None, "auto": False}]
    assert await totals() == ({"kid": 3000, "sis": 1500}, 500, 1)
    assert (await home.joost.call("finance_line_for", purchase_id="ah:2", index=0))["success"]  # Not this time.
    assert await totals() == ({"kid": 3000, "sis": 1500}, 500, 0)
    # A few people at once, and never more than what was paid.
    parts = [{"person": "kid", "amount": 1000}, {"person": "sis", "amount": 2000}]
    assert (await home.joost.call("finance_for", transaction_id="2", parts=[*parts, {"person": "ma", "amount": 1}]))["error"]["code"] == "finance_parts"
    assert (await home.joost.call("finance_for", transaction_id="2", parts=parts))["success"]
    assert await totals() == ({"kid": 1000, "sis": 3500}, 500, 0)
    # Always for this payee, and back to nobody.
    assert (await home.joost.call("finance_for", transaction_id="2", person="ma", remember=True))["success"]
    assert (await home.joost.call("finance_items", search="shell"))["result"]["items"][0]["for"] == {"person": "ma", "parts": [], "auto": True}
    assert (await home.joost.call("finance_for", transaction_id="2"))["success"]
    assert await totals() == ({"sis": 1500}, 3500, 0)
    for values, code in (({"transaction_id": "his1", "person": "kid"}, "actual_gone"), ({"transaction_id": "3", "person": "kid"}, "actual_gone"), ({"transaction_id": "1", "person": "stranger"}, "not_found")):
        assert (await home.joost.call("finance_for", **values))["error"]["code"] == code
    assert (await home.joost.call("finance_line_for", purchase_id="ah:1", index=2, person="kid"))["error"]["code"] == "not_found"
    assert await totals(year="2025") == ({}, 0, 0)
    assert all("for" not in value for value in (await home.joost.call("finance_items", view="joost"))["result"]["items"])


# ---- Matching what the bank says with what is there


@pytest.fixture
def session():
    pytest.importorskip("actual")
    from actual.database import Accounts, Payees, PayeeMapping
    from sqlmodel import Session, SQLModel, create_engine

    engine = create_engine("sqlite://")
    SQLModel.metadata.create_all(engine)
    with Session(engine) as value:
        value.add(Accounts(id="bank", name="Revolut", account_id="rev", account_sync_source="enableBanking", offbudget=0, closed=0, tombstone=0))
        for key in ("Shell", "Spotify"):
            value.add_all([Payees(id=key, name=key, tombstone=0), PayeeMapping(id=key, target_id=key)])
        value.commit()
        yield value


def put(session, key, day, amount, payee="Shell", **extra):
    from actual.database import Transactions

    row = Transactions(id=key, acct="bank", date=day, amount=amount, payee_id=payee, **{"tombstone": 0, "is_parent": 0, "is_child": 0, "cleared": 0, "reconciled": 0, **extra})
    session.add(row)
    session.commit()
    return row


def told(key, day, amount, payee="Shell", booked=True, notes=None):
    return {"transactionId": key, "date": day, "transactionAmount": {"amount": amount, "currency": "EUR"}, "payeeName": payee, "booked": booked, "notes": notes}


def bring(session, *found):
    from actual.database import Accounts

    account = session.get(Accounts, "bank")
    added = actual_book._put_in(SimpleNamespace(session=session), account, actual_book._tidy(session, "bank", list(found)))
    session.commit()
    return added


def everything(session):
    from actual.database import Transactions

    return sorted(actual_book._rows(session, Transactions), key=lambda row: (row.date, row.id))


def test_nothing_comes_in_twice(session):
    assert bring(session, told("a", "2026-10-05", "-12.50"), told("b", "2026-10-05", "-12.50"), told("c", "2026-10-06", "1000", "Boss", notes="Salary #1")) == 3
    assert bring(session, told("a", "2026-10-05", "-12.50"), told("b", "2026-10-05", "-12.50"), told("c", "2026-10-06", "1000", "Boss")) == 0
    rows = everything(session)
    assert sorted(row.amount for row in rows) == [-1250, -1250, 100000] and [row.notes for row in rows if row.amount > 0] == ["Salary ##1"]
    assert len({row.payee_id for row in rows}) == 2


def test_a_reservation_becomes_the_payment_and_choices_stay(session):
    assert bring(session, told("", "2026-10-05", "-60.00", booked=False)) == 1
    row = everything(session)[0]
    row.category_id, row.notes = "fuel", "my note"
    session.commit()
    assert not row.cleared
    assert bring(session, told("x", "2026-10-07", "-60.00", "SHELL 123", notes="from the bank")) == 0
    row = everything(session)[0]
    assert (row.cleared, row.financial_id, row.category_id, row.notes, row.payee_id) == (1, "x", "fuel", "my note", "Shell")


def test_the_same_payee_goes_first(session):
    put(session, "other", 20261005, -1000, "Spotify")
    put(session, "right", 20261003, -1000, "Shell")
    put(session, "far", 20260901, -1000, "Shell")
    put(session, "locked", 20261005, -2000, "Shell", reconciled=1, notes="done")
    assert bring(session, told("s", "2026-10-05", "-10"), told("l", "2026-10-05", "-20", notes="new")) == 0
    found = {row.id: row.financial_id for row in everything(session)}
    assert found == {"other": None, "right": "s", "far": None, "locked": None}
    assert bring(session, told("t", "2026-10-05", "-10", "Nobody")) == 0  # What is left with the same amount.
    # A bank tells everything again every time, so what was matched before is taken.
    before = [told("s", "2026-10-05", "-10"), told("t", "2026-10-05", "-10", "Nobody")]
    assert bring(session, *before, told("u", "2026-10-05", "-10", "Nobody")) == 1


def test_choices_for_the_account_and_rules(session):
    from actual.database import Preferences, Rules

    session.add(Preferences(id="sync-import-pending-bank", value="false"))
    session.add(Preferences(id="sync-import-notes-bank", value="false"))
    session.commit()
    actual_book._remember(session, "Spotify", "3f1ff0e6-0c4c-4a55-9a7a-6d1b0f6a1f01")
    actual_book._remember(session, "Spotify", "3f1ff0e6-0c4c-4a55-9a7a-6d1b0f6a1f02")
    session.commit()
    assert len(actual_book._rows(session, Rules)) == 1
    assert bring(session, told("p", "2026-10-05", "-1", booked=False), told("q", "2026-10-05", "-9.99", "spotify", notes="x")) == 1
    row = everything(session)[0]
    assert (row.payee_id, row.notes) == ("Spotify", None)
