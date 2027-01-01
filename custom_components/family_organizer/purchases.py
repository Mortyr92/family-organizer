"""Everything that was bought, with what was on the receipt.

Not only for one shop: a page about money can read the same list, whatever filled it. An amount is what a line costs
before discounts; what was really paid is the total.
"""
from __future__ import annotations

from collections import defaultdict
from datetime import datetime
import re
from typing import Any

from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN

OTHER = "other"
# The groups of the shop, in the few kinds that say something about a household. The first that fits counts.
KINDS = (
    ("care", r"drogisterij|verzorging|baby|gezondheid|sport"), ("household", r"huishoud|schoonma|wasmiddel|huisdier"),
    ("home", r"koken|tafelen|vrije tijd|non.?food|kantoor|speelgoed|bloemen"),
    ("alcohol", r"\bbier|\bwijn|sterke drank|aperitie"), ("meals", r"maaltijd|pizza|gemak|diepvries"),
    ("vegetables", r"groente|aardappel|fruit|salades"), ("dairy", r"zuivel|eieren|kaas|boter"),
    ("meat", r"vlees|vis\b|\bkip|gevogelte|vegetarisch|vegan|plantaardig"), ("bread", r"bakkerij|brood|ontbijt|beleg|granen"),
    ("snacks", r"borrel|chips|snack|koek|snoep|chocola|gebak|tussendoor"), ("drinks", r"frisdrank|sappen|\bwater|koffie|thee"),
    ("pantry", r"pasta|rijst|wereldkeuken|soepen|sauzen|kruiden|olie|conserven"),
)


def kind_of(category: Any) -> str:
    """'Groente, aardappelen/Verspakket' becomes 'vegetables'."""
    top = str(category or "").split("/")[0].lower()
    return next((kind for kind, words in KINDS if re.search(words, top)), OTHER) if top else OTHER


class Purchases:
    """A file of its own, so it is never sent along with the lists of the family."""

    def __init__(self, hass) -> None:
        self._store = Store(hass, 1, f"{DOMAIN}.purchases", private=True)
        self.data: dict[str, Any] = {"items": {}, "products": {}}

    async def async_load(self) -> None:
        self.data = {"items": {}, "products": {}, **(await self._store.async_load() or {})}

    async def async_save(self) -> None:
        await self._store.async_save(self.data)

    @property
    def items(self) -> dict[str, dict]:
        return self.data["items"]

    @property
    def products(self) -> dict[str, dict]:
        """What the shop knows about a number on a receipt."""
        return self.data["products"]

    def unknown_products(self) -> list[int]:
        return sorted({
            line["pos_id"] for item in self.items.values() for line in item.get("lines") or []
            if "pos_id" in line and str(line["pos_id"]) not in self.products
        })

    def lines(self, item: dict) -> list[dict]:
        """The lines with full names. The short name from the receipt stays with it."""
        result = []
        for line in item.get("lines") or []:
            known = self.products.get(str(line.get("pos_id"))) or {}
            line = {**line, "receipt_name": line["name"], **known} if known else dict(line)
            line["kind"] = kind_of(line.get("category"))
            result.append(line)
        return result

    def select(self, since: str = "", until: str = "", search: str = "") -> list[dict]:
        """Newest first, without the lines; with a search the lines that fit are in it."""
        words, result = search.casefold().split(), []
        for item in self.items.values():
            if (since and item["date"] < since) or (until and item["date"] > until):
                continue
            row = {key: value for key, value in item.items() if key not in ("lines", "discounts", "payments")}
            row["count"] = len(item.get("lines") or [])
            row["saved"] = saved(item)
            if words:
                row["found"] = [
                    line for line in self.lines(item)
                    if all(word in f"{line['name']} {line.get('receipt_name', '')}".casefold() for word in words)
                ]
                if not row["found"]:
                    continue
            result.append(row)
        return sorted(result, key=lambda row: (row["date"], row.get("time") or "", row["id"]), reverse=True)

    def detail(self, purchase_id: str) -> dict | None:
        item = self.items.get(purchase_id)
        return item and {**item, "lines": self.lines(item), "saved": saved(item)}

    def totals(self, since: str = "", until: str = "") -> list[dict]:
        """What was spent per month, and on which kinds of things. Newest month first."""
        months: dict[str, dict] = {}
        for item in self.items.values():
            if (since and item["date"] < since) or (until and item["date"] > until):
                continue
            month = months.setdefault(item["date"][:7], {"total": 0.0, "saved": 0.0, "count": 0, "kinds": defaultdict(float)})
            month["count"] += 1
            month["total"] += item.get("total") or 0
            month["saved"] += saved(item)
            for kind, value in shares(item, self.lines(item)).items():
                month["kinds"][kind] += value
        return [
            {
                "month": key, "count": value["count"], "total": round(value["total"], 2), "saved": round(value["saved"], 2),
                "kinds": {kind: round(total, 2) for kind, total in sorted(value["kinds"].items(), key=lambda entry: -entry[1]) if round(total, 2)},
            }
            for key, value in sorted(months.items(), reverse=True)
        ]


def saved(item: dict) -> float:
    return round(item.get("discount") or sum(value["amount"] for value in item.get("discounts") or []), 2)


def shares(item: dict, lines: list[dict]) -> dict[str, float]:
    """Divide what was paid over the kinds. A receipt says the discount as a whole, so everything becomes a bit cheaper."""
    total, kinds = item.get("total") or 0, defaultdict(float)
    for line in lines:
        # Empty bottles that were brought back say nothing about what the groceries were.
        if (line.get("amount") or 0) > 0:
            kinds[line["kind"]] += line["amount"]
    whole = sum(kinds.values())
    if not whole or total <= 0:
        return {OTHER: total} if total else {}
    return {kind: value * total / whole for kind, value in kinds.items()}


def local_day(value: datetime) -> tuple[str, str]:
    """Day and time in the time zone of the household."""
    found = dt_util.as_local(value)
    return found.date().isoformat(), found.strftime("%H:%M")

