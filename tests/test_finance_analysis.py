"""Comparing months and years: the amounts are the same as on the page about money, and a category finds its prices."""
from pathlib import Path
import re

import pytest

from custom_components.family_organizer.cbs import ALL, CODES, question, read_answer
from custom_components.family_organizer.finance import Ledger
from custom_components.family_organizer.finance_analysis import POSTS, FinanceAnalysis, guess

from test_finance import book, item


def ledger(**more):
    return Ledger(book([
        item("1", "2024-11-20", 300000, "pay"), item("2", "2024-12-21", -5000, "food"), item("3", "2024-12-22", 1000, "food"), item("4", "2026-12-23", -20000, transfer="save"),
        item("5", "2026-12-23", 20000, account="save", transfer="bank"), item("6", "2026-12-25", -700), item("7", "2026-12-26", 250), item("8", "2024-11-01", 99999, start=True),
        item("9", "2027-01-20", -100, "fuel"), item("10", "2027-02-01", -999, "fuel"), item("11", "2026-12-25", -800, account="stock"),
    ]), **more)


def test_the_flows_are_the_same_as_the_months():
    book_, flows = ledger(), ledger().flows("2027-01-02")
    for month in book_.months("2027-01-02"):
        key = month["month"]
        income = sum(months.get(key, 0) for name, months in flows["categories"].items() if name == "pay") + flows["loose"]["in"].get(key, 0) + flows["moved"]["in"].get(key, 0)
        spent = -sum(months.get(key, 0) for name, months in flows["categories"].items() if name != "pay") + flows["loose"]["out"].get(key, 0) + flows["moved"]["out"].get(key, 0)
        assert (income, spent) == (month["in"], month["out"]), key
    # Further back than the page about money goes, without what is not there yet and without what was there at the start.
    assert flows["first"] == "2024-11-20" and flows["categories"]["pay"] == {"2024-11": 300000} and "2027-02" not in flows["categories"]["fuel"]
    assert flows["accounts"] == {"bank": "2024-11-20"}


def test_what_goes_to_an_account_of_somebody_is_apart():
    flows = ledger(scope=frozenset({"bank"})).flows("2027-01-02")
    assert flows["moved"]["out"] == {"2026-12": 20000} and flows["moved"]["in"] == {}
    assert ledger(scope=frozenset({"save"})).flows("2027-01-02")["moved"]["in"] == {"2026-12": 20000}


def test_only_whole_months():
    analysis = FinanceAnalysis.__new__(FinanceAnalysis)
    analysis.data = FinanceAnalysis._empty()
    found = analysis.of(ledger(), "2027-01-02", True)
    assert found["whole"] == {"from": "2024-12", "until": "2026-12"} and found["nibud"] == {"amounts": {}, "saved": None}
    assert [(row["id"], row["price"], row["post"], row["chosen"]) for row in found["spending"]] == [("food", "CPI010000", "household", []), ("fuel", "CPI072000", "transport", [])]
    assert found["spending"][0]["months"] == {"2024-12": 4000} and "nibud" not in analysis.of(ledger(), "2027-01-02", False)
    early = Ledger(book([item("1", "2026-12-03", -100, "food")]))
    assert analysis.of(early, "2027-01-02", True)["whole"] == {"from": "2026-12", "until": "2026-12"}
    assert analysis.of(early, "2026-12-30", True)["whole"] == {"from": None, "until": None}
    assert analysis.of(Ledger(book([])), "2026-12-30", True)["first"] is None


def test_a_choice_goes_before_the_name_and_none_is_a_choice():
    analysis = FinanceAnalysis.__new__(FinanceAnalysis)
    analysis.data = {"kinds": {"a": {"price": None}, "b": {"post": None, "price": ALL}, "c": {"price": "gone", "post": "gone"}}, "nibud": {}}
    assert analysis.kind("a", "Boodschappen", "") == {"price": None, "post": "household", "chosen": ["price"]}
    assert analysis.kind("b", "Boodschappen", "") == {"price": ALL, "post": None, "chosen": ["post", "price"]}
    assert analysis.kind("c", "Boodschappen", "")["price"] == "CPI010000" and analysis.kind("c", "Boodschappen", "")["post"] == "household"


@pytest.mark.parametrize(("name", "price", "post"), [
    ("Hypotheek", None, "housing"), ("Huur", "CPI041000", "housing"), ("Energie", "CPI045000", "energy"), ("Gas en licht", "CPI045000", "energy"), ("Water", "CPI044000", "energy"), ("Gemeentelijke belastingen", "CPI044000", "energy"),
    ("Zorgverzekering", "CPI121000", "insurance"), ("Autoverzekering", "CPI121000", "transport"), ("Health care insurance", "CPI121000", "insurance"), ("Internet & TV", "CPI080000", "subscriptions"), ("Abonnementen", "CPI094000", "subscriptions"),
    ("Sport", "CPI094000", "subscriptions"), ("Transport", "CPI070000", "transport"), ("Kinderopvang", "CPI133000", "other"), ("BSO", "CPI133000", "other"), ("Tanken", "CPI072000", "transport"), ("Auto", "CPI072000", "transport"),
    ("Openbaar vervoer", "CPI073000", "transport"), ("OV", "CPI073000", "transport"), ("Wegenbelasting", None, "transport"), ("Kleding", "CPI030000", "clothing"), ("Uit eten", "CPI111000", "leisure"), ("Eten en drinken", "CPI010000", "household"),
    ("Boodschappen", "CPI010000", "household"), ("Groceries", "CPI010000", "household"), ("Grocery", "CPI010000", "household"), ("Vakantie", "CPI098000", "leisure"), ("Reisverzekering", "CPI121000", "insurance"), ("Uitjes", "CPI090000", "leisure"),
    ("Persoonlijke verzorging", "CPI131000", "household"), ("Zorg", "CPI060000", "health"), ("Medicijnen", "CPI060000", "health"), ("Huisdieren", "CPI093000", "household"), ("Huis en tuin", "CPI050000", "home"), ("Onderhoud huis", "CPI043000", "home"),
    ("Cadeaus", ALL, "household"), ("Luiers", ALL, "household"), ("Training", ALL, None), ("Buffer", None, None), ("Sparen", None, None), ("Iets heel anders", ALL, None),
])
def test_the_name_of_a_category_says_what_it_is(name, price, post):
    assert guess(name) == (price, post)


def test_the_group_helps_when_the_name_says_nothing():
    assert guess("Maandelijks", "Vervoer") == ("CPI070000", "transport")


def test_every_choice_exists_on_the_page_too():
    page = (Path(__file__).parent.parent / "frontend/src/analysis.ts").read_text()
    assert re.findall(r'"(\w+)"', re.search(r"POSTS = \[(.*?)\]", page)[1]) == list(POSTS)
    assert set(re.findall(r"\b(CPI\d{6}|T\d{6}): s\(", page)) == set(CODES)
    assert all(price in (None, *CODES) and post in (None, *POSTS) for price, post in map(guess, ("x", "huur", "sparen")))


def test_the_table_of_cbs():
    rows = [
        {"ID": 1, "Bestedingscategorieen": "T001112  ", "Perioden": "2026MM01", "CPI_1": 99.99}, {"ID": 2, "Bestedingscategorieen": "T001112", "Perioden": "2026JJ00", "CPI_1": 103.1},
        {"ID": 3, "Bestedingscategorieen": "CPI010000", "Perioden": "2026MM02", "CPI_1": None}, {"ID": 4, "Bestedingscategorieen": "CPI999999", "Perioden": "2026MM02", "CPI_1": 100}, {"ID": 5, "Bestedingscategorieen": "CPI010000", "Perioden": "2026MM03", "CPI_1": 101},
    ]
    assert read_answer({"value": rows}) == {ALL: {"2026-01": 99.99}, "CPI010000": {"2026-03": 101}}
    for wrong in ({}, {"value": [{"ID": 1}]}, None):
        with pytest.raises((KeyError, TypeError)):
            read_answer(wrong)
    assert question(("A", "B"))["$filter"] == "(startswith(Bestedingscategorieen,'A') or startswith(Bestedingscategorieen,'B')) and Perioden ge '2015'"
