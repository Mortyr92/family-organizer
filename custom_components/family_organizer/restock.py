"""Ask in time whether something in the house is running out, from the rhythm in which it is bought.

Only works when the household turned it on. Checking off an item on a shopping list counts as buying it.
"""
from __future__ import annotations

from datetime import date, timedelta
from statistics import median
from typing import Any
from uuid import uuid4

from homeassistant.core import callback
from homeassistant.util import dt as dt_util

from .const import EVENT_UPDATED
from .logic import merge_grocery_item
from .offer_matching import item_term, product_words, stem

# What is bought more often than this is on the list every week anyway.
SHORTEST, AHEAD, KEEP = 10, 7, 24
# With only two purchases there is one interval; that says little about something bought often.
SURE_AFTER_TWO = 30


def product_key(name: Any) -> str:
    """The same for "Zout", "2x zout" and "zout (grof)"."""
    return " ".join(sorted(stem(word) for word in product_words(item_term(name))))


def rhythm(dates: list[str]) -> tuple[date, int] | None:
    """The last purchase and the usual number of days between two, or None when it is not clear yet."""
    days = sorted({date.fromisoformat(value) for value in dates})
    # Bought twice in a few days is one purchase: the first shop did not have enough.
    kept: list[date] = []
    for day in days:
        if kept and (day - kept[-1]).days <= 2:
            kept[-1] = day
        else:
            kept.append(day)
    if len(kept) < 2:
        return None
    interval = round(median((after - before).days for before, after in zip(kept, kept[1:])))
    if interval < (SURE_AFTER_TWO if len(kept) == 2 else SHORTEST):
        return None
    return kept[-1], interval


def running_out(purchases: dict[str, dict], open_keys: set[str], today: date) -> list[dict]:
    """The products to ask about today, the most urgent first."""
    result = []
    for key, value in purchases.items():
        found = None if value.get("never") or key in open_keys else rhythm(value.get("dates", []))
        if not found:
            continue
        last, interval = found
        due = last + timedelta(days=interval)
        if today < due - timedelta(days=min(AHEAD, interval // 3)):
            continue
        # Nobody bought it for twice the usual time: the household stopped using it.
        if today > due + timedelta(days=max(interval, 30)):
            continue
        if value.get("later") and today < date.fromisoformat(value["later"]):
            continue
        result.append({
            "key": key, "name": value["name"], "last": last.isoformat(), "due": due.isoformat(),
            "interval": interval, "times": len(value["dates"]), "list_id": value.get("list_id", "default"),
        })
    return sorted(result, key=lambda value: (value["due"], value["name"]))


class Restock:
    """Remembers what is bought and when."""

    def __init__(self, hass, stores) -> None:
        self.hass, self.stores = hass, stores
        self._unsubscribe = None

    @callback
    def async_start(self) -> None:
        if self._unsubscribe is None:
            self._unsubscribe = self.hass.bus.async_listen(EVENT_UPDATED, self._updated)
            self._notice()

    @callback
    def async_stop(self) -> None:
        if self._unsubscribe:
            self._unsubscribe()
            self._unsubscribe = None

    @property
    def enabled(self) -> bool:
        return self.stores["settings"].data.get("restock_enabled") is True

    @property
    def _groceries(self) -> dict:
        return self.stores["groceries"].data

    @property
    def purchases(self) -> dict[str, dict]:
        return self._groceries.setdefault("purchases", {})

    def _shopping_lists(self) -> dict[str, dict]:
        """Lists with things to buy. What is on a private list is not remembered."""
        return {
            value["id"]: value for value in self._groceries.get("lists", [])
            if value.get("list_type", "groceries") != "todo" and value.get("shared") is not False
        }

    @callback
    def _updated(self, event) -> None:
        if event.data.get("resource") in ("groceries", "settings"):
            self._notice()

    @callback
    def _notice(self) -> None:
        """Write down what was checked off since the last time."""
        data = self._groceries
        if not self.enabled:
            data.pop("restock_since", None)
            return
        # What was already checked when it was turned on was bought some other day.
        begins = "restock_since" not in data
        today, lists, changed = dt_util.now().date().isoformat(), self._shopping_lists(), begins
        if begins:
            data["restock_since"] = today
        for item in data.get("items", []):
            if item.get("list_id", "default") not in lists or item.get("shared") is False:
                continue
            if item.get("checked") and "bought" not in item:
                item["bought"] = "" if begins else today
                changed = True
                if not begins:
                    self._bought(item, today)
            elif not item.get("checked") and "bought" in item:
                self._not_bought(item, item.pop("bought"))
                changed = True
        if changed:
            self.hass.async_create_task(self.stores["groceries"].async_save(), "family_organizer restock")

    def _bought(self, item: dict, today: str) -> None:
        if not (key := product_key(item.get("name"))):
            return
        value = self.purchases.setdefault(key, {"dates": []})
        value.update(name=str(item["name"]).strip(), list_id=item.get("list_id", "default"), unit=item.get("unit", ""), quantity=item.get("quantity", 1))
        value.pop("later", None)
        if today not in value["dates"]:
            value["dates"] = [*value["dates"], today][-KEEP:]

    def _not_bought(self, item: dict, day: str) -> None:
        """Checked off by mistake."""
        value = self.purchases.get(product_key(item.get("name")))
        if value and day in value["dates"]:
            value["dates"].remove(day)
            if not value["dates"]:
                self.purchases.pop(product_key(item.get("name")), None)

    def state(self) -> dict:
        """What the page shows."""
        if not self.enabled:
            return {"enabled": False, "items": [], "never": [], "known": 0}
        lists = self._shopping_lists()
        open_keys = {
            product_key(item.get("name")) for item in self._groceries.get("items", [])
            if not item.get("checked") and item.get("list_id", "default") in lists
        }
        items = running_out(self.purchases, open_keys, dt_util.now().date())
        for value in items:
            if value["list_id"] not in lists:
                value["list_id"] = next(iter(lists), "default")
        return {
            "enabled": True, "items": items, "since": self._groceries.get("restock_since"),
            "never": sorted(({"key": key, "name": value["name"]} for key, value in self.purchases.items() if value.get("never")), key=lambda value: value["name"]),
            "known": sum(rhythm(value.get("dates", [])) is not None for value in self.purchases.values()),
        }

    async def async_choose(self, key: str, action: str, creator_id: str | None) -> bool:
        """Put it on the list, ask later, or never ask again. False when it is not known."""
        if (value := self.purchases.get(key)) is None:
            return False
        if action == "add":
            lists = self._shopping_lists()
            list_id = value.get("list_id") if value.get("list_id") in lists else next(iter(lists), None)
            if list_id is None:
                return False
            merge_grocery_item(self._groceries["items"], {
                "id": uuid4().hex, "name": value["name"], "quantity": value.get("quantity", 1), "unit": value.get("unit", ""),
                "checked": False, "category": "Other", "list_id": list_id, "store": lists[list_id].get("store", ""),
                "creator_id": creator_id, "shared": True,
            })
        elif action == "enough":
            found = rhythm(value["dates"])
            days = max(AHEAD, round(found[1] / 4)) if found else AHEAD
            value["later"] = (dt_util.now().date() + timedelta(days=days)).isoformat()
        elif action == "never":
            value["never"] = True
        else:
            value.pop("never", None)
        await self.stores["groceries"].async_save()
        self.hass.bus.async_fire(EVENT_UPDATED, {"resource": "groceries", "collection": "restock", "operation": action})
        return True
