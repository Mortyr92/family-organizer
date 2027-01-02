"""For whom the household paid: a name with a transaction, or with one line of a receipt.

Actual does not know this, so it is kept here. What is remembered for a payee or a product also counts for what was bought
before, and a choice for one transaction or one line goes before it.
"""
from __future__ import annotations

from typing import Any

from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .finance import Ledger


def product_key(line: dict) -> str:
    """The number of the shop, or else the name on the receipt."""
    return f"#{line['pos_id']}" if line.get("pos_id") else str(line.get("receipt_name") or line.get("name") or "").casefold()


def paid_lines(receipt: dict) -> list[int]:
    """What was really paid for every line, in cents. A receipt says the discount as a whole, so everything becomes a bit cheaper."""
    amounts = [max(line.get("amount") or 0, 0) for line in receipt["lines"]]
    whole, total = sum(amounts), receipt.get("total") or 0
    # Empty bottles that came back can make the total lower as well. It never becomes more than what the line says.
    return [round(amount * min(total / whole, 1) * 100) if whole and total > 0 else 0 for amount in amounts]


class FinancePeople:
    def __init__(self, hass) -> None:
        self._store = Store(hass, 1, f"{DOMAIN}.finance_people", private=True)
        self.data: dict[str, Any] = self._empty()

    @staticmethod
    def _empty() -> dict[str, Any]:
        return {"transactions": {}, "lines": {}, "payees": {}, "products": {}}

    async def async_load(self) -> None:
        self.data = {**self._empty(), **(await self._store.async_load() or {})}

    async def _save(self) -> None:
        await self._store.async_save(self.data)

    # ---- What was chosen

    def of_transaction(self, item: dict, people: set[str]) -> dict:
        """For whom a transaction is: one person, or parts with amounts. 'auto' when it comes from the payee."""
        found = self.data["transactions"].get(item["id"])
        if found is not None:
            parts = [part for part in found.get("parts") or [] if part["person"] in people]
            person = found.get("person")
            return {"person": person if person in people else None, "parts": parts, "auto": False}
        person = self.data["payees"].get(item.get("payee_id") or "")
        return {"person": person if person in people else None, "parts": [], "auto": person in people}

    def of_line(self, purchase_id: str, index: int, line: dict, people: set[str]) -> dict:
        chosen = self.data["lines"].get(purchase_id, {})
        if str(index) in chosen:
            return {"person": chosen[str(index)] if chosen[str(index)] in people else None, "auto": False}
        person = self.data["products"].get(product_key(line))
        return {"person": person if person in people else None, "auto": person in people}

    async def async_transaction(self, item: dict, person: str | None, parts: list[dict], remember: bool) -> None:
        payee, known = item.get("payee_id") or "", self.data["payees"]
        if remember and payee and not parts:
            # The payee says it from now on, also for this one.
            if person:
                known[payee] = person
            else:
                known.pop(payee, None)
            self.data["transactions"].pop(item["id"], None)
        elif parts:
            self.data["transactions"][item["id"]] = {"parts": parts}
        elif person == known.get(payee):
            self.data["transactions"].pop(item["id"], None)
        else:
            self.data["transactions"][item["id"]] = {"person": person}
        await self._save()

    async def async_line(self, purchase_id: str, index: int, line: dict, person: str | None, remember: bool) -> None:
        key, known, chosen = product_key(line), self.data["products"], self.data["lines"].setdefault(purchase_id, {})
        if remember and key:
            if person:
                known[key] = person
            else:
                known.pop(key, None)
        if person == known.get(key):
            chosen.pop(str(index), None)
        else:
            chosen[str(index)] = person
        if not chosen:
            del self.data["lines"][purchase_id]
        await self._save()

    # ---- Together

    def year(self, ledger: Ledger, year: str, receipts: dict[str, str], detail, people: list[dict]) -> dict:
        """What was spent for everybody in a year, per category, and what has no name.

        `receipts` says which receipt belongs to which transaction and `detail` gives what is on it.
        """
        ids, totals, rest = {person["id"] for person in people}, {}, 0

        def add(person: str, item: dict, text: str, amount: int) -> None:
            if not amount:
                return
            category = ledger.categories.get(item["category"]) or {"id": None, "name": None}
            group = totals.setdefault(person, {}).setdefault(category["id"], {"id": category["id"], "name": category["name"], "total": 0, "items": []})
            group["total"] += amount
            group["items"].append({"id": item["id"], "date": item["date"], "text": text, "amount": amount})

        for item in ledger.transactions:
            if item["date"][:4] != year or not ledger.spent(item):
                continue
            cost, mark = -item["amount"], self.of_transaction(item, ids)
            left = cost
            if mark["parts"]:
                for part in mark["parts"]:
                    add(part["person"], item, item["payee"], part["amount"])
                    left -= part["amount"]
            else:
                receipt = detail(receipts[item["id"]]) if item["id"] in receipts else None
                if receipt:
                    for index, (line, amount) in enumerate(zip(receipt["lines"], paid_lines(receipt), strict=True)):
                        if person := self.of_line(receipt["id"], index, line, ids)["person"]:
                            add(person, item, line["name"], amount)
                            left -= amount
                if mark["person"]:
                    add(mark["person"], item, item["payee"], left)
                    left = 0
            rest += left
        return {
            "year": year, "years": sorted({item["date"][:4] for item in ledger.transactions if ledger.spent(item)} | {year}, reverse=True), "rest": rest,
            "people": [
                {
                    "id": person["id"], "name": person.get("name", ""), "total": sum(group["total"] for group in totals.get(person["id"], {}).values()),
                    "categories": sorted(totals.get(person["id"], {}).values(), key=lambda group: -group["total"]),
                }
                for person in people
            ],
        }

    def waiting(self, year: str, used: set[str], purchases: list[dict], detail, people: list[dict]) -> int:
        """How many receipts have a name on a line, while there is no joint payment that belongs to it. Those do not count yet."""
        ids, count = {person["id"] for person in people}, 0
        for purchase in purchases:
            if purchase["date"][:4] == year and purchase["id"] not in used:
                lines = detail(purchase["id"])["lines"]
                count += any(self.of_line(purchase["id"], index, line, ids)["person"] for index, line in enumerate(lines))
        return count
