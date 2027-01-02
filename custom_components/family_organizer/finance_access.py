"""Whose account is whose, and the codes in front of the page about money.

An account of the household is for everybody who may see what is spent. Of an account of one person everybody sees the name of
that person, and that person decides who can open it: only the own Home Assistant user, who knows the code, or everybody. An
administrator is no exception there, but does not need the code of the page. This keeps the page apart; who can open Actual itself, or the files of Home Assistant, can still
see everything.
"""
from __future__ import annotations

import time

from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .pin_guard import PinGuard, hash_pin, verify_pin

FAMILY = "family"
# A page that stays open asks again after an hour; the page itself locks sooner when nobody touches it.
OPEN_SECONDS = 3600


class AccessError(Exception):
    def __init__(self, code: str, text: str = "") -> None:
        super().__init__(text or code)
        self.code = code


class FinanceAccess:
    def __init__(self, hass, clock=time.monotonic) -> None:
        self.hass, self._clock = hass, clock
        # A file of its own, so it stays when Actual is connected again, and never goes to a page.
        self._store = Store(hass, 1, f"{DOMAIN}.finance_access", private=True)
        self.data: dict = self._empty()
        self._guard = PinGuard(clock)
        # Which connections gave which code: {connection: {"page" or a person: until when}}.
        self._open: dict[int, dict[str, float]] = {}

    @staticmethod
    def _empty() -> dict:
        """Accounts and categories with their owner, the code of the page, those of people, and who shares without one."""
        return {"owners": {}, "categories": {}, "page": None, "people": {}, "shared": []}

    async def async_load(self) -> None:
        self.data = {**self._empty(), **(await self._store.async_load() or {})}

    async def _save(self) -> None:
        await self._store.async_save(self.data)

    # ---- Accounts

    def owner(self, account_id: str, people: list[dict]) -> str | None:
        """The household, somebody, or nobody yet. Until the first choice everything is of the household, like before."""
        owners = self.data["owners"]
        if not owners:
            return FAMILY
        found = owners.get(account_id)
        return found if found == FAMILY or any(person["id"] == found for person in people) else None

    def accounts(self, accounts: list[dict], owner: str | None, people: list[dict]) -> frozenset[str]:
        return frozenset(item["id"] for item in accounts if self.owner(item["id"], people) == owner)

    async def async_give(self, account_id: str, owner: str, accounts: list[dict], people: list[dict], mine: str | None, opened: bool) -> None:
        """Say whose account it is. What belongs to somebody else can only be given away by that person."""
        if account_id not in {item["id"] for item in accounts}:
            raise AccessError("not_found")
        now = self.owner(account_id, people)
        if now not in (None, FAMILY) and now != mine:
            raise AccessError("finance_not_yours")
        if now is not None and now == mine and not opened:
            raise AccessError("finance_own_locked")
        if not self.data["owners"]:
            # From now on a new account is not shown to everybody before somebody said whose it is.
            self.data["owners"] = {item["id"]: FAMILY for item in accounts}
        self.data["owners"][account_id] = owner
        await self._save()

    def category_owner(self, category_id: str, people: list[dict]) -> str:
        """Categories are of the household until somebody says something else."""
        found = self.data["categories"].get(category_id, FAMILY)
        return found if any(person["id"] == found for person in people) else FAMILY

    def categories(self, categories: list[dict], owner: str, people: list[dict]) -> frozenset[str]:
        return frozenset(item["id"] for item in categories if self.category_owner(item["id"], people) == owner)

    async def async_give_categories(self, ids: list[str], owner: str) -> None:
        for category_id in ids:
            if owner == FAMILY:
                self.data["categories"].pop(category_id, None)
            else:
                self.data["categories"][category_id] = owner
        await self._save()

    # ---- Who can open the accounts of a person

    def mode(self, person_id: str) -> str:
        """'code', 'open' for everybody, or 'me': only the own user, as long as that person chose nothing."""
        return "code" if self.has_code(person_id) else "open" if person_id in self.data["shared"] else "me"

    def refusal(self, connection_id: int, person_id: str, mine: str | None) -> str | None:
        """Why this page cannot show the accounts of somebody, or nothing when it can."""
        mode = self.mode(person_id)
        if mode == "code":
            return None if self.is_open(connection_id, person_id) else "finance_own_locked"
        return None if mode == "open" or person_id == mine else "finance_private"

    async def async_share(self, person_id: str, on: bool) -> None:
        self.data["shared"] = [value for value in self.data["shared"] if value != person_id] + ([person_id] if on else [])
        await self._save()

    # ---- Codes

    def has_code(self, name: str) -> bool:
        return bool(self._code(name))

    def _code(self, name: str) -> dict | None:
        return self.data["page"] if name == "page" else self.data["people"].get(name)

    def digits(self, name: str) -> bool:
        """Whether the code has only digits, so a phone can show the right keys."""
        return bool((self._code(name) or {}).get("digits"))

    def is_open(self, connection_id: int, name: str) -> bool:
        return not self.has_code(name) or self._open.get(connection_id, {}).get(name, 0) > self._clock()

    def lock(self, connection_id: int) -> None:
        self._open.pop(connection_id, None)

    def _unlock(self, connection_id: int, name: str) -> None:
        self._open.setdefault(connection_id, {})[name] = self._clock() + OPEN_SECONDS

    def open_page(self, connection_id: int) -> None:
        """Who gave the own code does not have to give that of the page as well."""
        self._unlock(connection_id, "page")

    async def async_unlock(self, connection_id: int, user_id: str, code: str, names: list[str]) -> list[str]:
        """Try a code on these locks. Guessing gets slower and slower, per user."""
        if wait := self._guard.wait_seconds((user_id,)):
            raise AccessError("finance_wait", str(-(-wait // 60)))
        names = [name for name in names if self.has_code(name)]
        if not names:
            return []
        self._guard.start_attempt((user_id,))
        right = [name for name in names if await self.hass.async_add_executor_job(verify_pin, self._code(name)["hash"], code)]
        if not right:
            raise AccessError("finance_wrong")
        self._guard.succeeded((user_id,))
        for name in right:
            self._unlock(connection_id, name)
        return right

    async def async_set_code(self, connection_id: int, name: str, code: str | None) -> None:
        """A new code, or none. Everywhere else it has to be given again."""
        value = {"hash": await self.hass.async_add_executor_job(hash_pin, code), "digits": code.isdecimal()} if code else None
        if name == "page":
            self.data["page"] = value
        else:
            # Without a code it is only for the own user again, until that person says it is for everybody.
            self.data["shared"] = [person for person in self.data["shared"] if person != name]
            self.data["people"].pop(name, None)
            if value:
                self.data["people"][name] = value
        for opened in self._open.values():
            opened.pop(name, None)
        self._unlock(connection_id, name)
        await self._save()

    async def async_forget(self, person_id: str) -> None:
        """Without a code, for somebody who does not know it any more."""
        self.data["people"].pop(person_id, None)
        self.data["shared"] = [value for value in self.data["shared"] if value != person_id]
        await self._save()
