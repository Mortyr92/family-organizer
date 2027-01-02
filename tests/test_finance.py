"""What comes in, goes out and is left. The amounts of a few months were checked against Actual itself."""
import sqlite3

import pytest

from custom_components.family_organizer.actual_book import BookAddressError, read_database, tidy_address
from custom_components.family_organizer.finance import Ledger, match_receipts, next_month
from custom_components.family_organizer.finance_people import FinancePeople


def item(key, date, amount, category=None, account="bank", **extra):
    return {
        "id": key, "date": date, "amount": amount, "account": account, "category": category, "payee": "Shop", "payee_id": "shop", "transfer": None,
        "notes": "", "start": False, "split": False, "cleared": True, **extra,
    }


def book(transactions, budgets=(), held=None, tracking=False):
    return {
        "tracking": tracking,
        "accounts": [
            {"id": "bank", "name": "Bank", "off_budget": False, "closed": False, "bank": "enableBanking", "synced": None},
            {"id": "save", "name": "Savings", "off_budget": False, "closed": False, "bank": None, "synced": None},
            {"id": "stock", "name": "Stock", "off_budget": True, "closed": False, "bank": None, "synced": None},
        ],
        "groups": [{"id": "g", "name": "Daily", "income": False, "hidden": False}, {"id": "i", "name": "Income", "income": True, "hidden": False}],
        "categories": [
            {"id": "food", "name": "Food", "group": "g", "income": False, "hidden": False}, {"id": "fuel", "name": "Fuel", "group": "g", "income": False, "hidden": False},
            {"id": "old", "name": "Old", "group": "g", "income": False, "hidden": True}, {"id": "pay", "name": "Pay", "group": "i", "income": True, "hidden": False},
        ],
        "budgets": [{"month": month, "category": category, "amount": amount, "carry": carry} for month, category, amount, carry in budgets],
        "held": held or {}, "transactions": transactions,
    }


def rows(ledger, month):
    return {row["id"]: (row["budget"], row["total"], row["left"]) for group in ledger.month(month)["groups"] for row in group["categories"]}


def test_money_between_own_accounts_is_not_spent():
    ledger = Ledger(book([
        item("1", "2026-12-20", 300000, "pay"), item("2", "2026-12-21", -5000, "food"), item("3", "2026-12-22", 1000, "food"),
        item("4", "2026-12-23", -20000, transfer="save"), item("5", "2026-12-23", 20000, account="save", transfer="bank"),
        item("6", "2026-12-24", -10000, transfer="stock"), item("7", "2026-12-01", 99999, start=True), item("8", "2026-12-25", -700), item("9", "2026-12-25", -800, account="stock"),
    ]))
    # What came back from the shop makes the food cheaper. What went to the stocks did leave the budget.
    assert ledger.months("2027-01-02") == [{"month": "2026-12", "in": 300000, "out": 14700}, {"month": "2027-01", "in": 0, "out": 0}]
    assert [value["id"] for value in ledger.select(category="none")] == ["6", "8"]
    assert {value["name"]: value["balance"] for value in ledger.account_list()} == {"Bank": 300000 - 5000 + 1000 - 20000 - 10000 + 99999 - 700, "Savings": 20000, "Stock": -800}
    assert ledger.month("2026-12")["unsorted"] == {"count": 2, "in": 0, "out": 10700}
    assert "old" not in rows(ledger, "2026-12")


def test_what_is_left_goes_along_and_too_much_comes_off_the_next_month():
    spent = [item("1", "2026-10-02", 100000, "pay"), item("2", "2026-10-05", -3000, "food"), item("3", "2026-10-05", -6000, "fuel")]
    plan = [("2026-10", "food", 5000, False), ("2026-10", "fuel", 5000, False), ("2026-12", "food", 1000, False)]
    ledger = Ledger(book(spent, plan))
    assert rows(ledger, "2026-10")["food"] == (5000, 3000, 2000) and rows(ledger, "2026-10")["fuel"] == (5000, 6000, -1000)
    assert ledger.month("2026-10")["to_budget"] == 90000
    assert rows(ledger, "2026-11")["food"] == (0, 0, 2000) and rows(ledger, "2026-11")["fuel"] == (0, 0, 0)
    assert ledger.month("2026-11")["to_budget"] == 89000
    assert rows(ledger, "2026-12")["food"] == (1000, 0, 3000) and ledger.month("2026-12")["to_budget"] == 88000
    # With the choice to carry it along it stays with the category, and what is held waits a month.
    plan[1] = ("2026-10", "fuel", 5000, True)
    ledger = Ledger(book(spent, plan, held={"2026-10": 40000}))
    assert rows(ledger, "2026-11")["fuel"] == (0, 0, -1000)
    assert [ledger.month(month)["to_budget"] for month in ("2026-10", "2026-11")] == [50000, 90000]
    # With the other kind of budget every month stands on its own.
    ledger = Ledger(book(spent, plan[:1], tracking=True))
    assert rows(ledger, "2026-11")["food"] == (0, 0, 0) and ledger.month("2026-11")["to_budget"] is None


def test_a_part_says_nothing_about_the_rest():
    data = book([
        item("1", "2026-12-20", 300000, "pay", account="save"), item("2", "2026-12-21", -100000, account="save", transfer="bank"), item("3", "2026-12-21", 100000, transfer="save"),
        item("4", "2026-12-22", -5000, "food"), item("5", "2026-12-23", -700, "food", account="save"), item("6", "2026-12-24", -100, account="save"),
    ], [("2026-12", "food", 40000, False)], held={"2026-12": 1000})
    data["categories"].append({"id": "hobby", "name": "Hobby", "group": "g", "income": False, "hidden": False})
    data["budgets"].append({"month": "2026-12", "category": "hobby", "amount": 9000, "carry": False})
    whole, shared = Ledger(data), frozenset({"food", "fuel", "old", "pay"})
    joint, own = whole.part(frozenset({"bank"}), shared), whole.part(frozenset({"save"}), frozenset({"hobby"}), held=False)
    assert whole.part(frozenset({"bank"}), shared) is joint and joint.partial and not whole.partial
    # What somebody puts on the joint account is money that comes in there, and has no category to choose.
    assert joint.months("2026-12-31") == [{"month": "2026-12", "in": 100000, "out": 5000}] and own.months("2026-12-31") == [{"month": "2026-12", "in": 300000, "out": 100800}]
    assert joint.month("2026-12")["moved"] == {"in": 100000, "out": 0} and own.month("2026-12")["moved"] == {"in": 0, "out": 100000}
    assert joint.select(category="none") == [] and [value["id"] for value in own.select(category="none")] == ["6"]
    assert not joint.row(joint.by_id["3"])["sortable"] and not joint.spent(joint.by_id["3"])
    # Everybody has an own plan. What was put in a category of the household still counts, without the plan of the household.
    assert rows(joint, "2026-12") == {"food": (40000, 5000, 35000), "fuel": (0, 0, 0), "pay": (0, 0, 0)} and joint.month("2026-12")["to_budget"] == 100000 - 40000 - 1000
    assert rows(own, "2026-12")["food"] == (0, 700, -700) and rows(own, "2026-12")["hobby"] == (9000, 0, 9000) and own.month("2026-12")["to_budget"] == 300000 - 100000 - 9000
    assert [(row["id"], row["own"]) for row in own.month("2026-12")["groups"][0]["categories"]] == [("food", False), ("hobby", True)]
    assert [group["categories"] for group in own.category_names()] == [[{"id": "hobby", "name": "Hobby"}]] and "hobby" not in str(joint.category_names())
    assert own.plan_to_copy("2027-01") == {"hobby": 9000} and joint.plan_to_copy("2027-01") == {"food": 40000}
    assert whole.part(frozenset({"save"}), frozenset(), False).month("2026-12")["to_budget"] is None
    assert [value["id"] for value in joint.account_list()] == ["bank"] and "1" not in joint.by_id and joint.select(search="shop 7,00") == []
    assert whole.months("2026-12-31") == [{"month": "2026-12", "in": 300000, "out": 5800}]


def test_for_whom_the_household_paid():
    people = [{"id": "lot", "name": "Lot"}, {"id": "anna", "name": "Anna"}, {"id": "joost", "name": "Joost"}]
    ledger = Ledger(book([
        item("ins", "2026-12-01", -30000, "fuel", payee="Insurance", payee_id="ins"), item("before", "2026-11-01", -30000, "fuel", payee="Insurance", payee_id="ins"),
        item("ah", "2026-12-02", -2700, "food", payee="Albert Heijn"), item("shoes", "2026-12-03", -6000, None), item("back", "2026-12-04", 1000, "food", payee_id="x"),
        item("pay", "2026-12-05", 99900, "pay"), item("move", "2026-12-05", -99900, transfer="save"), item("last", "2025-12-31", -700, "food", payee_id="ins"),
    ]))
    names = FinancePeople(None)
    receipt = {"id": "ah:1", "total": 27.0, "lines": [{"name": "Nappies", "pos_id": 7, "amount": 20.0}, {"name": "Beer", "amount": 10.0}, {"name": "Bottles", "amount": -3.0}]}
    names.data.update(
        products={"#7": "lot", "beer": "gone"}, payees={"ins": "anna"},
        transactions={"ins": {"parts": [{"person": "anna", "amount": 12000}, {"person": "joost", "amount": 13000}]}, "shoes": {"person": "lot"}, "back": {"person": "lot"}},
    )
    found = names.year(ledger, "2026", {"ah": "ah:1"}, {"ah:1": receipt}.get, people)
    totals = {person["name"]: person["total"] for person in found["people"]}
    # Three euro less was paid than what is on the lines, so the nappies were a tenth cheaper. Income and own accounts do not count.
    assert totals == {"Lot": 1800 + 6000 - 1000, "Anna": 12000 + 30000, "Joost": 13000} and found["rest"] == 5000 + 900 and found["years"] == ["2026", "2025"]
    assert sum(totals.values()) + found["rest"] == 30000 + 30000 + 2700 + 6000 - 1000
    assert [(group["name"], group["total"]) for group in found["people"][0]["categories"]] == [(None, 6000), ("Food", 800)]
    assert [entry["text"] for entry in found["people"][0]["categories"][1]["items"]] == ["Nappies", "Shop"]
    # A name with the payment gets what has no name of its own on the receipt.
    names.data["transactions"]["ah"] = {"person": "joost"}
    assert {person["name"]: person["total"] for person in names.year(ledger, "2026", {"ah": "ah:1"}, {"ah:1": receipt}.get, people)["people"]}["Joost"] == 13900
    assert names.waiting("2026", set(), [{"id": "ah:1", "date": "2026-12-02"}], {"ah:1": receipt}.get, people) == 1
    assert names.waiting("2026", {"ah:1"}, [{"id": "ah:1", "date": "2026-12-02"}], {"ah:1": receipt}.get, people) == 0


def test_take_over_the_plan_of_last_month():
    ledger = Ledger(book([], [("2026-12", "food", 5000, False), ("2026-12", "fuel", 700, False), ("2026-12", "old", 9, False), ("2027-01", "fuel", 1, False)]))
    assert ledger.plan_to_copy("2027-01") == {"food": 5000} and ledger.plan_to_copy("2026-12") == {}


def test_search_and_the_same_payee():
    ledger = Ledger(book([
        item("1", "2026-12-03", -1250, payee="Shell Zutphen", payee_id="a", notes="tanken"), item("2", "2026-12-02", -3000, "fuel", payee="Shell Zutphen", payee_id="a"),
        item("3", "2026-11-02", -3100, payee="Shell Zutphen", payee_id="a"), item("4", "2026-11-01", -5, payee="Other", payee_id="b"), item("5", "2026-11-01", -5, payee=None or "", payee_id=None),
    ]))
    assert [value["id"] for value in ledger.select(search="shell 12,50")] == ["1"] == [value["id"] for value in ledger.select(search="12.50 TANKEN")]
    assert [value["id"] for value in ledger.select(search="fuel")] == ["2"] and [value["id"] for value in ledger.select(month="2026-11", account="bank")] == ["3", "4", "5"]
    assert ledger.same_payee(["2"]) == ["2", "1", "3"] and ledger.same_payee(["5"]) == ["5"]
    row = ledger.row(ledger.by_id["1"], {"1": "ah:1"})
    assert row["sortable"] and row["learns"] and row["receipt"] == "ah:1" and "payee_id" not in row


def test_receipts_find_their_payment():
    payments = [
        item("late", "2026-12-08", -2000, payee="Albert Heijn 1523"), item("same", "2026-12-05", -2000, payee="AH to go"), item("other", "2026-12-05", -2000, payee="Jumbo"),
        item("weeks", "2026-12-30", -3000, payee="ALBERT HEIJN"), item("word", "2026-12-05", -4000, payee="Sahara"),
    ]
    receipts = [{"id": f"ah:{number}", "date": date, "total": total} for number, date, total in ((1, "2026-12-05", 20), (2, "2026-12-06", 20.0), (3, "2026-12-05", 30), (4, "2026-12-05", 40), (5, "2026-12-05", None))]
    assert match_receipts(payments, receipts) == {"same": "ah:1", "late": "ah:2"}


def test_months():
    assert next_month("2026-12") == "2027-01" and next_month("2027-01", -1) == "2026-12" and next_month("2026-03", -14) == "2025-01"


@pytest.mark.parametrize(("typed", "found"), [
    (" 192.168.1.5:5006/ ", "https://192.168.1.5:5006"), ("http://box:5006", "http://box:5006"), ("https://budget.example.com/", "https://budget.example.com"), ("[fd00::1]:5006", "https://[fd00::1]:5006"),
])
def test_address(typed, found):
    assert tidy_address(typed) == found


@pytest.mark.parametrize("typed", ["", "ftp://x", "javascript:alert(1)", "https://user:pass@box", "https://box:99999", "https://"])
def test_address_that_is_none(typed):
    with pytest.raises(BookAddressError):
        tidy_address(typed)


def test_reading_follows_the_rules_of_actual(tmp_path):
    """Merged payees and categories, parts of a receipt that was split, and what was removed."""
    path = tmp_path / "db.sqlite"
    connection = sqlite3.connect(path)
    connection.executescript("""
        CREATE TABLE preferences (id TEXT, value TEXT);
        CREATE TABLE accounts (id TEXT, name TEXT, offbudget INT, closed INT, account_id TEXT, account_sync_source TEXT, last_sync TEXT, tombstone INT, sort_order REAL);
        CREATE TABLE category_groups (id TEXT, name TEXT, is_income INT, hidden INT, sort_order REAL, tombstone INT);
        CREATE TABLE categories (id TEXT, name TEXT, cat_group TEXT, is_income INT, hidden INT, sort_order REAL, tombstone INT);
        CREATE TABLE category_mapping (id TEXT, transferId TEXT); CREATE TABLE payees (id TEXT, name TEXT, transfer_acct TEXT, tombstone INT); CREATE TABLE payee_mapping (id TEXT, targetId TEXT);
        CREATE TABLE zero_budgets (month INT, category TEXT, amount INT, carryover INT); CREATE TABLE zero_budget_months (id TEXT, buffered INT);
        CREATE TABLE transactions (id TEXT, isParent INT, isChild INT, acct TEXT, category TEXT, amount INT, description TEXT, notes TEXT, date INT, imported_description TEXT,
            starting_balance_flag INT, transferred_id TEXT, sort_order REAL, tombstone INT, cleared INT, parent_id TEXT);
        INSERT INTO accounts VALUES ('a','Bank',0,0,'x','enableBanking','1767225600000',0,1), ('b','Savings',0,0,NULL,NULL,NULL,0,2), ('gone','Gone',0,0,NULL,NULL,NULL,1,3);
        INSERT INTO category_groups VALUES ('g','Daily',0,0,1,0); INSERT INTO categories VALUES ('new','Food','g',0,0,1,0), ('away','Away','g',0,0,2,1);
        INSERT INTO category_mapping VALUES ('new','new'), ('merged','new'), ('away','away');
        INSERT INTO payees VALUES ('p','Shop',NULL,0), ('t',NULL,'b',0); INSERT INTO payee_mapping VALUES ('p','p'), ('twin','p'), ('t','t');
        INSERT INTO zero_budgets VALUES (202612,'new',5000,1); INSERT INTO zero_budget_months VALUES ('2026-12',700);
        INSERT INTO transactions VALUES
            ('1',0,0,'a','merged',-100,'twin','n',20261203,'SHOP 1',0,NULL,1,0,1,NULL), ('2',0,0,'a','away',-200,NULL,NULL,20261202,'RAW',0,NULL,1,0,0,NULL),
            ('whole',1,0,'a',NULL,-900,'p','both',20261201,NULL,0,NULL,5,0,1,NULL), ('part',0,1,'a','new',-400,NULL,NULL,20261201,NULL,0,NULL,4,0,1,'whole'), ('rest',0,1,'a','new',-500,NULL,'own',20261201,NULL,0,NULL,3,0,1,'whole'),
            ('deleted',0,0,'a','new',-1,'p',NULL,20261201,NULL,0,NULL,1,1,1,NULL), ('orphan',0,1,'a','new',-1,NULL,NULL,20261201,NULL,0,NULL,1,0,1,'deleted'), ('closed',0,0,'gone','new',-1,'p',NULL,20261201,NULL,0,NULL,1,0,1,NULL),
            ('move',0,0,'a',NULL,-50,'t',NULL,20261130,NULL,0,'other',1,0,1,NULL);
    """)
    connection.commit()
    connection.close()
    data = read_database(path)
    assert [(row["id"], row["date"], row["category"], row["payee"], row["notes"], row["split"], row["transfer"]) for row in data["transactions"]] == [
        ("1", "2026-12-03", "new", "Shop", "n", False, None), ("2", "2026-12-02", None, "RAW", "", False, None), ("part", "2026-12-01", "new", "Shop", "both", True, None),
        ("rest", "2026-12-01", "new", "Shop", "own", True, None), ("move", "2026-11-30", None, "Savings", "", False, "b"),
    ]
    assert data["budgets"] == [{"month": "2026-12", "category": "new", "amount": 5000, "carry": True}] and data["held"] == {"2026-12": 700}
    assert [value["id"] for value in data["accounts"]] == ["a", "b"] and data["accounts"][0]["synced"].startswith(("2026-01-01", "2025-12-31"))
    Ledger(data).month("2026-12")
