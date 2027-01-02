"""What a category is, to compare it: which prices it follows, and under which heading Nibud counts it.

Both are guessed from the name, and somebody can say it better. The amounts of Nibud are typed over from its own free advice:
they depend on the house, the family and the income, and Nibud does not publish them to read automatically.
"""
from __future__ import annotations

import re
from typing import Any

from homeassistant.helpers.storage import Store

from .cbs import ALL, CODES
from .const import DOMAIN
from .finance import Ledger, next_month

# The headings of the advice of Nibud, in the same order.
POSTS = ("housing", "energy", "insurance", "subscriptions", "education", "transport", "other", "clothing", "home", "health", "leisure", "household")
# After these days the first month is not whole: then the rent or the mortgage is missing, for example.
WHOLE = 3

# The first one that fits counts, so what is more precise comes first. Without a code there are no prices to compare with.
_RULES: tuple[tuple[re.Pattern, str | None, str | None], ...] = tuple((re.compile(pattern, re.I), price, post) for pattern, price, post in (
    (r"spar(en|ing)|\bsav(e|ing)|buffer|beleg|invest|aflossing|lening|\bloan|\bdebt", None, None),
    (r"hypothe|mortgage", None, "housing"),
    (r"huisdier|\bhond|\bkat(ten)?\b|dierenarts|\bpets?\b|\bvet\b", "CPI093000", "household"),
    (r"\b(auto|motor|car) ?(verzeker|insur)", "CPI121000", "transport"),
    (r"wegenbelasting|motorrijtuig|road tax", None, "transport"),
    (r"verzeker|insur|uitvaart", "CPI121000", "insurance"),
    (r"energ|\bgas\b|stroom|elektr|electr|verwarming|heating|utilit|nutsvoorz", "CPI045000", "energy"),
    (r"\bwater|waterschap|riool|afval|\bozb\b|gemeente|lokale|onroerende|council tax", "CPI044000", "energy"),
    (r"belasting|\btax", None, "other"),
    (r"kinderopvang|opvang|\bbso\b|cr[eè]che|gastouder|child ?care|day ?care", "CPI133000", "other"),
    (r"alimentatie|alimony", None, "other"),
    (r"internet|telefo|mobiel|\btv\b|telecom|phone|mobile", "CPI080000", "subscriptions"),
    (r"abonnement|subscription|streaming|netflix|spotify|contributie|membership|\bsport|fitness|\bgym\b|zwem", "CPI094000", "subscriptions"),
    (r"goede doel|donatie|charit|loterij|lottery|\bgiften\b", ALL, "subscriptions"),
    (r"school|studie|onderwijs|educat|tuition|cursus|\bles(sen)?\b", "CPI100000", "education"),
    (r"brandstof|tank(en|stat)|benzine|diesel|\bfuel|laadpa|opladen|\bauto|\bcar\b|garage|parkeren|parking", "CPI072000", "transport"),
    (r"openbaar vervoer|\bov\b|trein|\bbus\b|\btrains?\b|public trans|taxi", "CPI073000", "transport"),
    (r"fiets|\bbike|vervoer|transport|lease", "CPI070000", "transport"),
    (r"kleding|kleren|schoen|cloth|shoes", "CPI030000", "clothing"),
    (r"vakantie|\breis|reizen|weekendje|holiday|vacation|travel|\btrip", "CPI098000", "leisure"),
    (r"uit ?eten|restaurant|horeca|caf[eé]|afhaal|bezorg|takeaway|dining|eating out|lunch", "CPI111000", "leisure"),
    (r"uitje|uitgaan|hobb|vrije ?tijd|speelgoed|entertain|boeken|books|games?\b|cultuur|museum|\bfun\b|leisure|toys", "CPI090000", "leisure"),
    (r"verzorging|kapper|drogist|cosmetic|toilet|haircut|personal care", "CPI131000", "household"),
    (r"zorg|dokter|huisarts|apothe|tandarts|medi[cs]|eigen risico|ziek|health|doctor|dentist|pharma", "CPI060000", "health"),
    (r"alcohol|drank|roken|tabak|tobacco|smoking|wine|beer", "CPI020000", "household"),
    (r"boodschap|supermarkt|grocer|\beten\b|voeding|\bfood", "CPI010000", "household"),
    (r"huishoud", "CPI050000", "household"),
    (r"\bvve\b|servicekosten|onderhoud|klus|verbouw|maintenance|repair", "CPI043000", "home"),
    (r"\bhuur|\brent\b", "CPI041000", "housing"),
    (r"meubel|inricht|inboedel|apparat|tuin|furni|garden|\bhome\b|\bhuis\b|woning|household goods", "CPI050000", "home"),
    (r"cadeau|gift|zakgeld|pocket money|kinderen|\bkids?\b|baby|luier|divers|overig|\bmisc|general|algemeen", ALL, "household"),
))


def guess(name: str, group: str = "") -> tuple[str | None, str | None]:
    """The prices it follows and the heading of Nibud. What is not recognised follows the prices of everything together."""
    for text in (name, group):
        for pattern, price, post in _RULES:
            if pattern.search(text):
                return price, post
    return ALL, None


class FinanceAnalysis:
    def __init__(self, hass) -> None:
        self._store = Store(hass, 1, f"{DOMAIN}.finance_analysis", private=True)
        self.data: dict[str, Any] = self._empty()

    @staticmethod
    def _empty() -> dict[str, Any]:
        return {"kinds": {}, "nibud": {"amounts": {}, "saved": None}}

    async def async_load(self) -> None:
        self.data = {**self._empty(), **(await self._store.async_load() or {})}

    async def async_kind(self, category_id: str, values: dict[str, str | None]) -> None:
        """Say what a category is. 'auto' goes back to what the name says, and None is a choice as well."""
        kind = {**self.data["kinds"].get(category_id, {}), **values}
        kind = {key: value for key, value in kind.items() if value != "auto"}
        if kind:
            self.data["kinds"][category_id] = kind
        else:
            self.data["kinds"].pop(category_id, None)
        await self._store.async_save(self.data)

    async def async_nibud(self, amounts: dict[str, int], today: str) -> None:
        self.data["nibud"] = {"amounts": amounts, "saved": today if amounts else None}
        await self._store.async_save(self.data)

    def kind(self, category_id: str, name: str, group: str) -> dict:
        price, post = guess(name, group)
        chosen = self.data["kinds"].get(category_id, {})
        return {
            "price": chosen["price"] if chosen.get("price", "") in (None, *CODES) else price, "post": chosen["post"] if chosen.get("post", "") in (None, *POSTS) else post,
            "chosen": sorted(chosen),
        }

    def of(self, ledger: Ledger, today: str, household: bool) -> dict:
        """Everything that the page needs to compare months and years. The page does the sums itself, so it can switch at once."""
        flows, groups = ledger.flows(today), {group["id"]: group for group in ledger.data["groups"]}
        income, spending = [], []
        for category in ledger.data["categories"]:
            if not (months := flows["categories"].get(category["id"])):
                continue
            group = groups[category["group"]]["name"]
            row = {"id": category["id"], "name": category["name"], "group": category["group"], "group_name": group}
            if category["income"]:
                income.append({**row, "months": months})
            else:
                spending.append({**row, "months": {month: -amount for month, amount in months.items()}, **self.kind(category["id"], category["name"], group)})
        first = flows["first"]
        whole = {"from": None, "until": None}
        if first:
            start, end = first[:7] if int(first[8:10]) <= WHOLE else next_month(first[:7]), next_month(today[:7], -1)
            if start <= end:
                whole = {"from": start, "until": end}
        return {
            "today": today, "first": first, "whole": whole, "income": income, "spending": spending, "loose": flows["loose"], "moved": flows["moved"],
            "accounts": [{"name": ledger.accounts[key]["name"], "first": day} for key, day in sorted(flows["accounts"].items(), key=lambda item: item[1])],
            **({"nibud": self.data["nibud"]} if household else {}),
        }
