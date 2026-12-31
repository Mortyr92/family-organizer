"""Offers for shopping list items and help with misspelled products."""
from datetime import date

import pytest

from custom_components.family_organizer.offer_matching import (
    discount, find_offers, general_brands, item_term, parse_source, worth_waiting_for,
)
from custom_components.family_organizer.offer_words import Vocabulary, rename

TODAY = date(2026, 12, 31)


def deal(title, store="Albert Heijn", **values):
    return {"store": store, "title": title, "deal_text": "1+1 gratis", "week": "deze", "valid_until": "2027-01-03", **values}


def titles(name, *deals, stores=()):
    source = parse_source({"deals": list(deals)})
    return [offer["title"] for offer in find_offers(source, item_term(name), stores, TODAY)]


def test_the_product_itself_comes_before_products_made_of_it():
    found = titles(
        "2x Melk", deal("Milka Melkchocolade", discount_pct=70), deal("Campina Karnemelk", discount_pct=20),
        deal("AH Halfvolle melk", discount_pct=10), deal("Brood"),
    )
    assert found == ["AH Halfvolle melk", "Campina Karnemelk", "Milka Melkchocolade"]


@pytest.mark.parametrize(("name", "title"), [
    ("tomaten", "Losse tomaat"), ("tomaat", "Trostomaten"), ("bananen", "Chiquita banaan"), ("druif", "Witte druiven"),
    ("eieren", "Vrije uitloop ei"), ("ei", "Scharreleieren 10 eieren"), ("pepsi max", "PepsiMax 1,5 liter"),
    ("volkoren brood", "Bolletje Volkorenbrood"), ("café", "Douwe Egberts Cafe"), ("kip", "Kipfilet"),
    ("3 flessen cola", "Coca-Cola"), ("yoghurt (voor oma)", "Griekse yoghurt"), ("amstel radler", "Alle Grolsch, Amstel of Bavaria"),
])
def test_finds(name, title):
    assert titles(name, deal(title)) == [title]


@pytest.mark.parametrize(("name", "title"), [
    ("ei", "Eindejaarsmix"), ("ijs", "Radijs"), ("volle melk", "Volle kwark"), ("ah melk", "Alle AH Meloenen"), ("ui", "Fruit"),
])
def test_does_not_find(name, title):
    assert titles(name, deal(title)) == []


def test_shops_and_dates():
    deals = [
        deal("Koffie oud", valid_until="2026-12-30"), deal("Koffie Jumbo", "Jumbo"), deal("Koffie laatste dag", valid_until="2026-12-31"),
        deal("Koffie straks", valid_from="2027-01-04", valid_until="2027-01-10", discount_pct=90), deal("Koffie zonder datum", valid_until="", week="volgende"),
        deal("Koffie laatste dag", valid_until="2026-12-31"),
    ]
    assert titles("koffie", *deals, stores=["albert heijn"]) == ["Koffie laatste dag", "Koffie straks", "Koffie zonder datum"]
    source = parse_source({"deals": deals, "stores": {"Vomar": {"ok": False}, "Jumbo": {"ok": True}}})
    assert (source.stores, source.failed) == (["Albert Heijn", "Jumbo", "Vomar"], ["Vomar"])
    assert [offer["upcoming"] for offer in find_offers(source, "koffie", ["Albert Heijn"], TODAY)] == [False, True, True]


def test_strange_data_is_left_out():
    source = parse_source({"stores": [], "deals": [
        None, {}, {"store": "X", "title": "  "}, deal("Thee", url="javascript:alert(1)", price_now="veel", price_was=float("nan"), valid_until="ooit"),
    ]})
    [offer] = find_offers(source, "thee", [], TODAY)
    assert (offer["url"], offer["price_now"], offer["price_was"], offer["valid_until"]) == ("", None, None, "")
    for broken in ([], {}, {"deals": "x"}):
        with pytest.raises(ValueError):
            parse_source(broken)


@pytest.mark.parametrize(("values", "percent"), [
    ({"deal_text": "1+1 gratis"}, 50), ({"deal_text": "2e halve prijs"}, 25), ({"deal_text": "2 voor 3,00", "price_was": 2}, 25),
    ({"deal_text": "25% korting"}, 25), ({"deal_text": "", "price_was": 4, "price_now": 3}, 25), ({"deal_text": "0 voor 3", "price_was": 2}, 0),
    ({"deal_text": "Actie"}, 0), ({"discount_pct": 40}, 40),
])
def test_discount(values, percent):
    assert discount(values) == percent


def test_general_brands():
    assert general_brands("Alle Birra Moretti, Amstel en Grolsch kratten") == [["birra", "moretti"], ["amstel", "grolsch"]] or \
        ["amstel"] in general_brands("Alle Birra Moretti, Amstel en Grolsch kratten")
    assert general_brands("Amstel krat") == []


@pytest.mark.parametrize(("wrong", "right"), [
    ("jogurt", "yoghurt"), ("spagetti", "spaghetti"), ("sjampoo", "shampoo"), ("aardbijen", "aardbeien"), ("hagelslach", "hagelslag"),
    ("tandpaste", "tandpasta"), ("griekse jogurt", None), ("heiniken", "heineken"),
])
def test_misspelled(wrong, right):
    assert Vocabulary(offers=["heineken"]).correct(wrong) == right


@pytest.mark.parametrize("name", ["melk", "volkorenbrood", "mayo", "eieren", "tomaten", "wc-papier", "rode kool", "schoenen", "cadeau", "robijn"])
def test_right_or_unknown_words_get_no_suggestion(name):
    assert Vocabulary(offers=["robijn"]).correct(name) is None


def test_words_of_the_family_are_known():
    assert Vocabulary().unknown("Calvé") and not Vocabulary(["Calvé pindakaas"]).unknown(item_term("Calvé"))


def test_rename_keeps_quantity_and_capital():
    assert rename("2x Jogurt", "yoghurt") == "2x Yoghurt"
    assert rename("jogurt", "yoghurt") == "yoghurt"


def later(title, percent, **values):
    return deal(title, valid_from="2027-01-04", valid_until="2027-01-10", discount_pct=percent, **values)


@pytest.mark.parametrize(("deals", "expected"), [
    # Better than now, and the best of next week.
    ([deal("Volle melk", discount_pct=25), later("Halfvolle melk", 50), later("Karnemelk", 30)], "Halfvolle melk"),
    # No offer now: every offer is better.
    ([later("Halfvolle melk", 20)], "Halfvolle melk"),
    ([deal("Volle melk", discount_pct=50), later("Halfvolle melk", 50)], None),
    ([deal("Volle melk", discount_pct=50)], None),
    # Unknown discounts, now or later.
    ([deal("Volle melk", deal_text="Actie"), later("Halfvolle melk", 50)], None),
    ([later("Halfvolle melk", None, deal_text="Actie")], None),
    # Something else with milk in it does not count, now or later.
    ([deal("Volle melk", discount_pct=25), later("Melkchocolade", 70)], None),
    ([deal("Melkchocolade", discount_pct=70), later("Halfvolle melk", 25)], "Halfvolle melk"),
    ([], None),
])
def test_wait_tip(deals, expected):
    found = worth_waiting_for(find_offers(parse_source({"deals": deals}), "melk", [], TODAY))
    assert (found and found["title"]) == expected


def test_wait_tip_ignores_other_shops():
    source = parse_source({"deals": [later("Halfvolle melk", 50, store="Jumbo")]})
    assert worth_waiting_for(find_offers(source, "melk", ["Lidl"], TODAY)) is None
