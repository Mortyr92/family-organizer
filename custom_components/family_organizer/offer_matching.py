"""Find the supermarket offers that belong to an item on a shopping list.

Works without Home Assistant. Reading the source, the discount rules and the brand offers are
based on HA BonusScanner (MIT License, Copyright (c) 2026 AlexAX135), see THIRD_PARTY_NOTICES.md.
"""
from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass, field
from datetime import date
import math
import re
from typing import Any
import unicodedata

MAX_OFFERS = 8
_WORD_SPLIT = re.compile(r"[^0-9a-z]+")
# "2 melk", "2x melk", "3 st. appels": only the product counts.
LEADING_QUANTITY = re.compile(r"^\s*\d+(?:[.,]\d+)?\s*(?:x|×|st\.?|stuks)?\s+", re.IGNORECASE)
# Words that say nothing about the product.
FILLERS = frozenset(
    "de het een en of van voor met zonder per in uit op naar bij ook wat veel klein kleine groot grote extra "
    "pak pakje pakken zak zakje zakken blik blikje blikjes fles flesje flessen doos doosje pot potje "
    "bak bakje krat kratje tros stuk stuks gram kilo kg ml cl liter liters "
    "the a an of for with and or some".split()
)
_NUMBER = r"(\d+(?:[.,]\d+)?)"


def _float(text: str) -> float:
    return float(text.replace(",", "."))


_DEAL_RULES = [
    # 1+1 gratis, 2+1 gratis
    (re.compile(r"(\d+)\s*\+\s*(\d+)(?:\s*gratis)?"), lambda m: int(m[2]) / (int(m[1]) + int(m[2]))),
    # 3 halen 2 betalen, 3 voor de prijs van 2
    (re.compile(r"(\d+)\s*halen\s*,?\s*(\d+)\s*betalen"), lambda m: (int(m[1]) - int(m[2])) / int(m[1])),
    (re.compile(r"(\d+)\s*voor de prijs van\s*(\d+)"), lambda m: (int(m[1]) - int(m[2])) / int(m[1])),
    # 2e gratis, 2e halve prijs, 2e 70% korting
    (re.compile(r"(\d+)e\s*(?:artikel\s*)?gratis"), lambda m: 1 / int(m[1])),
    (re.compile(r"(\d+)e\s*(?:artikel\s*)?(?:halve prijs|voor de helft|half geld)"), lambda m: 0.5 / int(m[1])),
    (re.compile(r"(\d+)e\s*(?:artikel\s*)?" + _NUMBER + r"\s*%"), lambda m: _float(m[2]) / 100 / int(m[1])),
    # 25% korting
    (re.compile(_NUMBER + r"\s*%"), lambda m: _float(m[1]) / 100),
]
_FOR_PRICE = re.compile(r"(\d+)\s*(?:stuks|st\.?|x)?\s*voor\s*(?:€|eur|euro)?\s*" + _NUMBER)
_EURO_OFF = re.compile(r"(?:€|eur|euro)\s*" + _NUMBER + r"\s*korting|" + _NUMBER + r"\s*(?:€|euro)\s*korting")

# Offers for whole brands: "Alle Grolsch, Amstel of Warsteiner", "Heineken en Amstel (Bijv. ...)".
_GENERAL_PREFIX = {"alle", "diverse", "div", "geselecteerde", "verschillende"}
_FOR_EXAMPLE = re.compile(r"\(\s*(?:bijv|bv|o\.?a)\b", re.IGNORECASE)
_LIST_SEPARATOR = re.compile(r"\s(?:of|en)\s")
# Names of shops and kinds of products do not tell which brand it is.
_NO_BRAND = frozenset(
    "ah albert heijn jumbo plus lidl aldi dirk hoogvliet deka dekamarkt spar etos kruidvat action makro vomar "
    "excellent biologisch bio merk gwoon beste basic huismerk nieuw professional terra smaakt "
    "pils pilsener pilsner bier bieren speciaalbier speciaalbieren wijn wijnen kaas premium multipack multipacks "
    "krat kratten giga pack packs desserts dessert gebak sauzen saus port olijfolie azijn vleeswaren vleesvervangers "
    "ontbijtgranen zero light original classic mini maxi family xl the and alcoholvrije radler shandy tripel dubbel "
    "gesneden italiaanse chinese zoet large doos speciaal".split()
)


def normalize(text: Any) -> str:
    """Lower case, without accents and double spaces."""
    decomposed = unicodedata.normalize("NFKD", str(text or ""))
    return " ".join("".join(char for char in decomposed if not unicodedata.combining(char)).casefold().split())


def words(text: Any) -> list[str]:
    return [word for word in _WORD_SPLIT.split(normalize(text)) if word]


def item_term(name: Any) -> str:
    """The product in the name of an item: without a quantity in front or a remark in brackets."""
    text = LEADING_QUANTITY.sub("", str(name or ""))
    return normalize(re.sub(r"\([^)]*\)", " ", text)) or normalize(text)


def product_words(term: str) -> list[str]:
    found = words(term)
    return [word for word in found if word not in FILLERS and not word.isdigit()] or found


def stem(word: str) -> str:
    """Make singular and plural in Dutch the same: tomaat/tomaten, druif/druiven, fles/flessen."""
    if word in ("ei", "eieren", "eitjes"):
        return "ei"
    if len(word) > 4 and word.endswith("en"):
        word = word[:-2]
    elif len(word) > 4 and word.endswith("s") and word[-2] not in "aiousz":
        word = word[:-1]
    word = re.sub(r"(.)\1", r"\1", word)
    return word[:-1] + {"v": "f", "z": "s"}[word[-1]] if word[-1:] in ("v", "z") else word


def _word_rank(word: str, title: list[str], stems: list[str]) -> int | None:
    """0: the word itself, 1: the end of a longer word (karnemelk), 2: elsewhere (melkchocolade)."""
    base = stem(word)
    if word in title or base in stems:
        return 0
    if len(word) >= 4:
        if any(value.endswith(word) for value in title) or (len(base) >= 4 and any(value.endswith(base) for value in stems)):
            return 1
        return 2 if any(word in value for value in title) else None
    # "ei" must not find "eindejaar"; "kip" does find "kipfilet".
    return 2 if len(word) == 3 and any(value.startswith(word) for value in title) else None


def match_rank(term_words: list[str], title: list[str], stems: list[str]) -> int | None:
    """How well a title fits, or None. Every word of the item has to be in the title."""
    if not term_words:
        return None
    ranks = [_word_rank(word, title, stems) for word in term_words]
    if None not in ranks:
        return max(ranks)
    # "pepsi max" is also "PepsiMax", and "aardbeienjam" is also "aardbeien jam".
    joined = "".join(term_words)
    return 1 if len(joined) >= (6 if len(term_words) > 1 else 8) and joined in "".join(title) else None


def general_brands(title: Any) -> list[list[str]]:
    """The brands in an offer for whole brands; empty for an offer for one product."""
    parts = _FOR_EXAMPLE.split(str(title or ""), maxsplit=1)
    head = parts[0].replace("*", " ").strip()
    first = normalize(head.split(" ", 1)[0]) if head else ""
    if not (len(parts) > 1 or first in _GENERAL_PREFIX or ("," in head and _LIST_SEPARATOR.search(head))):
        return []
    phrases, current = [], []
    for token in [*re.findall(r"[^\s,]+|,", head), ","]:
        if token != "," and token[:1].isupper() and normalize(token) not in _GENERAL_PREFIX:
            current.extend(words(token))
        else:
            phrases.append(current)
            current = []
    brands = []
    for phrase in phrases:
        kept = [word for word in phrase if len(word) > 1 and word not in _NO_BRAND and not word.isdigit()]
        if kept and kept not in brands:
            brands.append(kept)
    return brands


def _brand_in(brands: list[list[str]], term_words: list[str]) -> bool:
    for brand in brands:
        hits = [word for word in brand if word in term_words]
        if hits and (len(hits) == len(brand) or any(len(word) >= 4 for word in hits)):
            return True
    return False


def _price(value: Any) -> float | None:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or value <= 0:
        return None
    return float(value)


def discount(deal: dict) -> int:
    """Discount in percent when you buy what the offer asks for; 0 when it is unknown."""
    for key in ("effective_pct", "discount_pct"):
        if (value := _price(deal.get(key))) and value < 100:
            return round(value)
    text, was, now = normalize(deal.get("deal_text")), _price(deal.get("price_was")), _price(deal.get("price_now"))
    share = None
    try:
        if was and (match := _FOR_PRICE.search(text)):
            share = 1 - _float(match[2]) / (int(match[1]) * was)
        elif was and (match := _EURO_OFF.search(text)):
            share = _float(match[1] or match[2]) / was
        else:
            for pattern, rule in _DEAL_RULES:
                if match := pattern.search(text):
                    share = rule(match)
                    break
    except ZeroDivisionError:
        share = None
    if share is None and was and now and was > now:
        share = 1 - now / was
    return round(share * 100) if share and 0 < share < 1 else 0


def _day(value: Any) -> str:
    try:
        return date.fromisoformat(str(value)[:10]).isoformat()
    except ValueError:
        return ""


@dataclass
class Deal:
    """One offer, with what is needed to search in it."""

    public: dict[str, Any]
    title: list[str]
    stems: list[str]
    brands: list[list[str]]
    key: tuple


@dataclass
class Source:
    """All offers of all shops."""

    generated: str = ""
    stores: list[str] = field(default_factory=list)
    failed: list[str] = field(default_factory=list)
    deals: list[Deal] = field(default_factory=list)


def parse_source(payload: Any) -> Source:
    """Read the file with offers; what cannot be used is left out."""
    if not isinstance(payload, dict) or not isinstance(payload.get("deals"), list):
        raise ValueError("The file has no list of offers")
    deals = []
    for raw in payload["deals"]:
        if not isinstance(raw, dict):
            continue
        store, title = str(raw.get("store") or "").strip()[:60], " ".join(str(raw.get("title") or "").split())[:200]
        title_words = words(title)
        if not store or not title_words:
            continue
        url, start = str(raw.get("url") or ""), _day(raw.get("valid_from"))
        brands = general_brands(title)
        deals.append(Deal({
            "store": store, "title": title, "deal_text": " ".join(str(raw.get("deal_text") or "").split())[:100],
            "price_now": _price(raw.get("price_now")), "price_was": _price(raw.get("price_was")),
            "size": str(raw.get("size") or "").strip()[:60], "valid_from": start, "valid_until": _day(raw.get("valid_until")),
            "next_week": raw.get("week") == "volgende", "discount": discount(raw),
            "url": url if url.startswith("https://") else "", "general": bool(brands),
        }, title_words, [stem(word) for word in title_words], brands, (store, normalize(title), start)))
    status = payload.get("stores") if isinstance(payload.get("stores"), dict) else {}
    return Source(
        generated=str(payload.get("generated") or "")[:40],
        stores=sorted({*map(str, status), *(deal.public["store"] for deal in deals)}, key=str.casefold),
        failed=sorted(str(name) for name, value in status.items() if isinstance(value, dict) and value.get("ok") is False),
        deals=deals,
    )


def find_offers(source: Source, term: str, stores: Iterable[str], today: date) -> list[dict]:
    """The offers for one item, the best first. No chosen shops means all shops."""
    wanted, chosen, day = product_words(term), {normalize(store) for store in stores}, today.isoformat()
    hits, seen = [], set()
    for deal in source.deals:
        public = deal.public
        if chosen and normalize(public["store"]) not in chosen:
            continue
        if public["valid_until"] and public["valid_until"] < day:
            continue
        rank = match_rank(wanted, deal.title, deal.stems)
        if rank is None and _brand_in(deal.brands, wanted):
            rank = 3
        if rank is None or deal.key in seen:
            continue
        seen.add(deal.key)
        upcoming = public["valid_from"] > day if public["valid_from"] else public["next_week"]
        hits.append((upcoming, rank, -public["discount"], public["store"].casefold(), {
            **{key: value for key, value in public.items() if key != "next_week"}, "upcoming": upcoming, "rank": rank,
        }))
    hits.sort(key=lambda hit: hit[:4])
    return [hit[4] for hit in hits]


def worth_waiting_for(offers: list[dict]) -> dict | None:
    """The best offer that still has to start, if its discount is higher than what you get now.

    Only looks at offers that fit the item well: a discount on chocolate milk says nothing about milk.
    """
    fitting = [offer for offer in offers if offer["rank"] < 3]
    if not fitting:
        return None
    limit = max(1, min(offer["rank"] for offer in fitting))
    fitting = [offer for offer in fitting if offer["rank"] <= limit]
    now = [offer["discount"] for offer in fitting if not offer["upcoming"]]
    # With an offer now of which the discount is unknown, nobody can say that waiting is better.
    if now and not all(now):
        return None
    later = [offer for offer in fitting if offer["upcoming"] and offer["discount"] > max(now, default=0)]
    return min(later, key=lambda offer: (-offer["discount"], offer["valid_from"] or "9999"), default=None)
