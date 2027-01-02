"""What comes in, what goes out and what is left, worked out from the budget in Actual. Amounts are whole cents."""
from __future__ import annotations

from collections import defaultdict
from datetime import date
import re
from typing import Any

MONTHS = 24
# A card payment is booked on the same day or a few days later, and now and then with the day before on it.
RECEIPT_DAYS = (-1, 5)
_ALBERT_HEIJN = re.compile(r"albert\s*heijn|\bah\b|\bah to go\b", re.I)


def next_month(month: str, step: int = 1) -> str:
    year, number = (int(part) for part in month.split("-"))
    whole = year * 12 + number - 1 + step
    return f"{whole // 12:04d}-{whole % 12 + 1:02d}"


class Ledger:
    """One reading of the budget. It never changes; after a change there is a new one.

    With a scope only those accounts are there, and nothing in the answers says anything about the others. In the same way
    only the plan of the own categories is there. The household and everybody with accounts have categories of their own.
    """

    def __init__(self, data: dict[str, Any], scope: frozenset[str] | None = None, mine: frozenset[str] | None = None, held: bool = True) -> None:
        self.data = data
        self._everywhere = {item["id"]: item for item in data["accounts"]}
        self.accounts = {key: item for key, item in self._everywhere.items() if scope is None or key in scope}
        self.categories = {item["id"]: item for item in data["categories"]}
        self.transactions: list[dict] = [item for item in data["transactions"] if item["account"] in self.accounts]
        # Whether Actual counts more accounts in the budget than these.
        self.partial = any(not item["off_budget"] and key not in self.accounts for key, item in self._everywhere.items())
        self.mine = frozenset(self.categories) if mine is None else mine
        self._parts: dict[tuple, Ledger] = {}
        self.by_id = {item["id"]: item for item in self.transactions}
        self._budgets = {(item["month"], item["category"]): item for item in data["budgets"] if item["category"] in self.mine}
        self._held = data["held"] if held else {}
        # What was spent or came in, per month and category. Only accounts that are part of the budget count.
        self._sums: dict[tuple[str, str], int] = defaultdict(int)
        # What came from and went to accounts of the budget that are not in this part.
        self._moved: dict[str, list[int]] = defaultdict(lambda: [0, 0])
        for item in self.transactions:
            if item["category"] and self._on_budget(item["account"]):
                self._sums[item["date"][:7], item["category"]] += item["amount"]
            elif self.counts(item) and self._between(item):
                self._moved[item["date"][:7]][0 if item["amount"] > 0 else 1] += item["amount"]
        self._sheets: dict[str, dict] = {}

    def _on_budget(self, account_id: str | None) -> bool:
        account = self.accounts.get(account_id)
        return bool(account) and not account["off_budget"]

    def part(self, scope: frozenset[str], mine: frozenset[str] | None = None, held: bool = True) -> Ledger:
        """Only these accounts and these categories. What is held for next month belongs to the household."""
        key = (scope, mine, held)
        if key not in self._parts:
            self._parts[key] = Ledger(self.data, *key)
        return self._parts[key]

    def _between(self, item: dict) -> bool:
        """From one account of the budget to another. Actual gives such a transfer no category."""
        other = self._everywhere.get(item["transfer"])
        return bool(other) and not other["off_budget"]

    def counts(self, item: dict) -> bool:
        """Money that really came in or went out: not from one own account to the other, and not what was there at the start."""
        return self._on_budget(item["account"]) and not item["start"] and not (item["transfer"] and self._on_budget(item["transfer"]))

    def spent(self, item: dict) -> bool:
        """Something that was bought, or a bit of it that came back. Not income, and not from one account to the other."""
        if not self.counts(item) or self._between(item):
            return False
        return not self.categories[item["category"]]["income"] if item["category"] else item["amount"] < 0

    def unsorted(self, item: dict) -> bool:
        return item["category"] is None and self.counts(item) and not self._between(item)

    def account_list(self) -> list[dict]:
        balances: dict[str, int] = defaultdict(int)
        for item in self.transactions:
            balances[item["account"]] += item["amount"]
        return [{**item, "balance": balances[item["id"]]} for item in self.accounts.values() if not item["closed"]]

    def months(self, today: str) -> list[dict]:
        """In and out per month, oldest first, from the first month with a transaction up to now."""
        totals: dict[str, list[int]] = defaultdict(lambda: [0, 0])
        for item in self.transactions:
            if self.counts(item):
                came_in = self.categories[item["category"]]["income"] if item["category"] else item["amount"] > 0
                totals[item["date"][:7]][0 if came_in else 1] += item["amount"]
        now = today[:7]
        first = min((month for month in totals if month <= now), default=now)
        result, month = [], max(first, next_month(now, 1 - MONTHS))
        while month <= now:
            came_in, went_out = totals.get(month, (0, 0))
            result.append({"month": month, "in": came_in, "out": -went_out})
            month = next_month(month)
        return result

    def flows(self, today: str) -> dict:
        """Per category what came in or went out in every month, so years can be compared. Together it is the same as `months`.

        What has no category, and what went to and came from accounts that are not in this part, is apart: what came in and what went out.
        """
        categories: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
        loose, moved = ({"in": defaultdict(int), "out": defaultdict(int)} for _ in range(2))
        first, accounts = None, {}
        for item in self.transactions:
            month = item["date"][:7]
            if month > today[:7] or not self._on_budget(item["account"]):
                continue
            if not self.counts(item):
                continue
            accounts[item["account"]] = min(accounts.get(item["account"], item["date"]), item["date"])
            first = min(first or item["date"], item["date"])
            if item["category"]:
                categories[item["category"]][month] += item["amount"]
            else:
                side = (moved if self._between(item) else loose)["in" if item["amount"] > 0 else "out"]
                side[month] += abs(item["amount"])
        return {"first": first, "accounts": accounts, "categories": categories, "loose": loose, "moved": moved}

    # ---- The budget

    def _sheet(self, month: str) -> dict:
        """The sheet of a month like Actual makes it. What is left depends on every month before."""
        if month in self._sheets:
            return self._sheets[month]
        known = [key[0] for key in self._budgets] + [key[0] for key in self._sums] + list(self._held) + list(self._moved)
        start = min([*known, month])
        sheet = {"left": {}, "carry": {}, "to_budget": 0, "held": 0}
        current = start
        while current <= month:
            sheet = self._sheets.setdefault(current, self._next_sheet(current, sheet))
            current = next_month(current)
        return sheet

    def _next_sheet(self, month: str, before: dict) -> dict:
        tracking = self.data["tracking"]
        left, carry, budgeted, income, overspent, ahead = {}, {}, 0, sum(self._moved.get(month, (0, 0))), 0, 0
        for category in self.data["categories"]:
            key = category["id"]
            plan, spent = self._budgets.get((month, key)), self._sums.get((month, key), 0)
            amount = plan["amount"] if plan else 0
            carry[key] = bool(plan and plan["carry"])
            previous = before["left"].get(key, 0)
            if category["income"]:
                income += spent
                ahead += spent if carry[key] else 0
                left[key] = amount - spent + (previous if before["carry"].get(key) else 0)
                continue
            budgeted += amount
            if before["carry"].get(key):
                kept = previous
            else:
                # Too much spent in one category is taken from the whole next month.
                kept = 0 if tracking else max(previous, 0)
                overspent += min(previous, 0)
            left[key] = amount + spent + kept
        held = self._held.get(month, 0) or ahead
        return {
            "left": left, "carry": carry, "held": held,
            "to_budget": 0 if tracking else before["to_budget"] + before["held"] + income + overspent - budgeted - held,
        }

    def month(self, month: str) -> dict:
        """The groups with their categories: planned, spent and left. And how the month as a whole went."""
        sheet, tracking = self._sheet(month), self.data["tracking"]
        groups = []
        for group in self.data["groups"]:
            rows = []
            for category in self.data["categories"]:
                if category["group"] != group["id"]:
                    continue
                total = self._sums.get((month, category["id"]), 0)
                plan = self._budgets.get((month, category["id"]))
                own = category["id"] in self.mine
                # Something that was put in a category of somebody else is still counted, but there is nothing to plan for it here.
                if not own and not total:
                    continue
                row = {
                    "id": category["id"], "name": category["name"], "own": own, "budget": plan["amount"] if plan else 0,
                    "total": total if category["income"] else -total, "left": sheet["left"][category["id"]],
                }
                if (category["hidden"] or group["hidden"]) and not any((row["budget"], row["total"], row["left"])):
                    continue
                rows.append(row)
            if rows:
                groups.append({"id": group["id"], "name": group["name"], "income": group["income"], "categories": rows})
        items = [item for item in self.transactions if item["date"][:7] == month]
        loose = [item for item in items if self.unsorted(item)]
        return {
            "month": month, "tracking": tracking, "partial": self.partial, "groups": groups,
            "moved": {"in": self._moved.get(month, (0, 0))[0], "out": -self._moved.get(month, (0, 0))[1]}, "to_budget": None if tracking or not self.mine else sheet["to_budget"],
            "unsorted": {"count": len(loose), "in": sum(item["amount"] for item in loose if item["amount"] > 0), "out": -sum(item["amount"] for item in loose if item["amount"] < 0)},
        }

    def plan_to_copy(self, month: str) -> dict[str, int]:
        """What was planned the month before, for the categories that have no plan in this month."""
        result = {}
        for category in self.data["categories"]:
            if category["id"] not in self.mine or category["hidden"] or (category["income"] and not self.data["tracking"]):
                continue
            before, now = (self._budgets.get((value, category["id"])) for value in (next_month(month, -1), month))
            if before and before["amount"] and not (now and now["amount"]):
                result[category["id"]] = before["amount"]
        return result

    def category_names(self, among: frozenset[str] | None = None) -> list[dict]:
        """For a list to choose from: the groups in order, with what is not hidden."""
        among = self.mine if among is None else among
        groups = [
            {"id": group["id"], "name": group["name"], "income": group["income"], "categories": [
                {"id": item["id"], "name": item["name"]} for item in self.data["categories"] if item["group"] == group["id"] and item["id"] in among and not item["hidden"]
            ]}
            for group in self.data["groups"] if not group["hidden"]
        ]
        return [group for group in groups if group["categories"]]

    # ---- Transactions

    def select(self, month: str = "", search: str = "", account: str = "", category: str = "") -> list[dict]:
        """Newest first. The category 'none' gives what still has to be sorted."""
        words, result = search.casefold().split(), []
        for item in self.transactions:
            if (month and item["date"][:7] != month) or (account and item["account"] != account):
                continue
            if category and (not self.unsorted(item) if category == "none" else item["category"] != category):
                continue
            if words:
                amount = f"{abs(item['amount']) // 100},{abs(item['amount']) % 100:02d}"
                names = (item["payee"], item["notes"], self.categories[item["category"]]["name"] if item["category"] else "")
                text = f"{' '.join(names)} {amount} {amount.replace(',', '.')}".casefold()
                if not all(word in text for word in words):
                    continue
            result.append(item)
        return result

    def same_payee(self, ids: list[str]) -> list[str]:
        """These, and the others of the same payees that still have to be sorted."""
        payees = {item["payee_id"] for key in ids if (item := self.by_id.get(key)) and item["payee_id"] and not item["transfer"] and not item["split"]}
        return ids + [item["id"] for item in self.transactions if item["payee_id"] in payees and item["id"] not in ids and self.unsorted(item)]

    def row(self, item: dict, receipts: dict[str, str] | None = None) -> dict:
        """A transaction like a page shows it."""
        return {
            **{key: item[key] for key in ("id", "date", "amount", "account", "category", "payee", "notes", "split", "cleared")},
            # Only what counts can be put in a category.
            "sortable": self.counts(item) and not self._between(item), "transfer": bool(item["transfer"]), "start": item["start"],
            # Also when it is not in the list to choose from.
            "category_name": self.categories[item["category"]]["name"] if item["category"] else None, "receipt": (receipts or {}).get(item["id"]), "learns": bool(item["payee_id"]) and not item["split"] and not item["transfer"],
        }


def match_receipts(transactions: list[dict], purchases: list[dict]) -> dict[str, str]:
    """Which receipt of Albert Heijn belongs to which payment: the same amount, around the same day. Every receipt is used once."""
    payments: dict[int, list[dict]] = defaultdict(list)
    for item in transactions:
        if item["amount"] < 0 and not item["split"] and _ALBERT_HEIJN.search(f"{item['payee']} {item['notes']}"):
            payments[-item["amount"]].append(item)
    pairs = []
    for purchase in purchases:
        if not purchase.get("total"):
            continue
        for item in payments.get(round(purchase["total"] * 100), ()):
            days = (date.fromisoformat(item["date"]) - date.fromisoformat(purchase["date"])).days
            if RECEIPT_DAYS[0] <= days <= RECEIPT_DAYS[1]:
                pairs.append((abs(days), item["date"], item["id"], purchase["id"]))
    result: dict[str, str] = {}
    for _days, _date, transaction_id, purchase_id in sorted(pairs):
        if transaction_id not in result and purchase_id not in result.values():
            result[transaction_id] = purchase_id
    return result
