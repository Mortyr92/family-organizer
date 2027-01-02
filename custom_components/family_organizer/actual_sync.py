"""Keeps the budget in Actual at hand, for a household that connected it."""
from __future__ import annotations

import asyncio
from datetime import timedelta
import logging
from pathlib import Path
import shutil
import tempfile

from homeassistant.const import EVENT_HOMEASSISTANT_STOP
from homeassistant.core import callback
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.requirements import RequirementsNotFound, async_process_requirements
from homeassistant.util import dt as dt_util

from .actual_book import (
    LIBRARY, Book, BookAddressError, BookBudgetError, BookCertificateError, BookError, BookGoneError, BookLockedError, BookLoginError,
    fetch_certificate, sign_in, tidy_address,
)
from .const import DOMAIN, EVENT_UPDATED
from .finance import Ledger

_LOGGER = logging.getLogger(__name__)
EVERY = timedelta(minutes=30)
# Somebody who opens the page sees what was changed in Actual just now.
STALE = timedelta(minutes=2)
# Now and then everything is fetched again: a phone that was offline can add something from before the last time.
WHOLE = timedelta(hours=6)
# Without somebody at the screen a bank may be asked four times a day.
BANK_EVERY = timedelta(hours=8)
BANK_AGAIN = timedelta(minutes=2)
ISSUE = "actual_login"


class ActualSync:
    """The connection, the last reading, and how it is going."""

    def __init__(self, hass) -> None:
        self.hass = hass
        # Apart from everything else, and never sent to a page. It has a key, and not the password.
        self._store = Store(hass, 1, f"{DOMAIN}.actual", private=True)
        self.data: dict = {}
        self.ledger: Ledger | None = None
        self._folder: str | None = None
        self._lock = asyncio.Lock()
        self._tasks: set[asyncio.Task] = set()
        self._unsubscribe = self._stopping = None
        self._loading = self._asking_bank = False
        self._read_at = self._whole_at = self._looked_at = None
        # Raised when the connection changes, so an answer of the one before is thrown away.
        self._turn = 0

    async def async_load(self) -> None:
        self.data = await self._store.async_load() or {}

    @callback
    def async_start(self) -> None:
        if self._unsubscribe is None:
            self._unsubscribe = async_track_time_interval(self.hass, self._again, EVERY)
            if self._stopping is None:
                self._stopping = self.hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, self._async_tidy)
            self._again(None)

    @callback
    def async_stop(self) -> None:
        if self._unsubscribe:
            self._unsubscribe()
            self._unsubscribe = None
        for task in list(self._tasks):
            task.cancel()
        self.hass.async_create_task(self._async_tidy())

    async def _async_tidy(self, _event=None) -> None:
        """The working copy has what the bank said in it, so it does not stay behind."""
        if self._folder:
            folder, self._folder, self._whole_at = self._folder, None, None
            await self.hass.async_add_executor_job(shutil.rmtree, folder, True)

    @property
    def connected(self) -> bool:
        return bool(self.data.get("token") and self.data.get("budget_id"))

    def state(self) -> dict:
        """How it is going, without anything of the login itself."""
        accounts = self.ledger.account_list() if self.ledger else []
        return {
            "connected": self.connected, "address": self.data.get("address") if self.connected else None,
            "budget": self.data.get("budget_name") if self.connected else None, "problem": self.data.get("problem") if self.connected else None,
            "loading": self._loading, "ready": self.ledger is not None, "last": self._read_at.isoformat() if self._read_at else None,
            "bank": {
                "possible": any(item["bank"] for item in accounts), "busy": self._asking_bank, "auto": bool(self.data.get("bank_auto")),
                "last": self.data.get("bank_last"), "problems": [item for item in self.data.get("bank_report", []) if item["problem"]],
                "added": sum(item["added"] for item in self.data.get("bank_report", [])),
            },
        }

    def _announce(self) -> None:
        self.hass.bus.async_fire(EVENT_UPDATED, {"resource": "finance", "operation": "sync"})

    async def _save(self) -> None:
        await self._store.async_save(self.data)

    # ---- Connecting

    async def _library(self) -> None:
        """Only a household that uses this needs it. So when it cannot be installed, the agenda still works."""
        try:
            await async_process_requirements(self.hass, DOMAIN, [LIBRARY])
        except RequirementsNotFound as err:
            raise BookError("The library for Actual could not be installed") from err

    async def async_connect(self, address: str, password: str, trust: str | None) -> list[dict]:
        """Sign in. With more than one budget somebody has to choose first."""
        address = tidy_address(address)
        await self._library()
        certificate = None
        if trust:
            certificate, shown = await self.hass.async_add_executor_job(fetch_certificate, address)
            if shown != trust:
                raise BookCertificateError("Another certificate than a moment ago")
        token, budgets = await self.hass.async_add_executor_job(sign_in, address, password, certificate)
        if not budgets:
            raise BookBudgetError("There is no budget yet")
        known = self.data if self.data.get("address") == address else {}
        await self._async_quiet()
        self.data = {"address": address, "certificate": certificate, "token": token, "budgets": budgets, "bank_auto": known.get("bank_auto", False)}
        again = next((item for item in budgets if item["id"] == known.get("budget_id")), None)
        open_budgets = [item for item in budgets if not item["locked"]]
        if again or len(budgets) == 1:
            await self.async_choose((again or budgets[0])["id"])
            return []
        if not open_budgets:
            self.data = {}
            raise BookLockedError("The budgets are encrypted")
        # Nothing is kept until somebody chose one.
        return budgets

    async def async_choose(self, budget_id: str) -> None:
        budget = next((item for item in self.data.get("budgets", []) if item["id"] == budget_id), None)
        if budget is None:
            raise BookBudgetError("Unknown budget")
        if budget["locked"]:
            if not self.connected:
                self.data = {}
            raise BookLockedError("The budget is encrypted")
        await self._async_quiet()
        self.data.pop("budgets", None)
        self.data.update(budget_id=budget["id"], budget_name=budget["name"], problem=None)
        await self._save()
        ir.async_delete_issue(self.hass, DOMAIN, ISSUE)
        await self.async_read(fresh=True)

    async def async_certificate(self, address: str) -> str:
        """The fingerprint of a certificate that nobody vouches for, for somebody to say yes to."""
        return (await self.hass.async_add_executor_job(fetch_certificate, tidy_address(address)))[1]

    async def async_disconnect(self) -> None:
        """Throw the key and the working copy away. In Actual everything stays."""
        await self._async_quiet()
        self.data = {}
        await self._store.async_remove()
        ir.async_delete_issue(self.hass, DOMAIN, ISSUE)
        self._announce()

    async def _async_quiet(self) -> None:
        """Wait for what is going on, and forget what was read."""
        self._turn += 1
        async with self._lock:
            if self._folder:
                await self.hass.async_add_executor_job(self._book().forget)
            self.ledger = self._read_at = self._whole_at = None

    def _book(self) -> Book:
        # A temporary folder: what the bank says is not in a second place in the backups.
        self._folder = self._folder or tempfile.mkdtemp(prefix=f"{DOMAIN}_")
        return Book(Path(self._folder) / "budget", self.data.get("address", ""), self.data.get("token", ""), self.data.get("budget_id", ""), self.data.get("certificate"))

    # ---- Reading

    @callback
    def _again(self, _now) -> None:
        if not self.connected or self.data.get("problem") == "actual_login":
            return
        last = dt_util.parse_datetime(self.data.get("bank_tried") or "")
        if self.data.get("bank_auto") and (last is None or dt_util.utcnow() - last >= BANK_EVERY - timedelta(minutes=5)):
            self._background(self.async_bank())
        else:
            self._background(self._async_read_quietly())

    def _background(self, work) -> None:
        task = self.hass.async_create_background_task(work, f"{DOMAIN}_actual")
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)

    @callback
    def async_look(self) -> None:
        """Somebody looks at the page: read again when the last time is a while ago."""
        now = dt_util.utcnow()
        last = max((value for value in (self._read_at, self._looked_at) if value), default=None)
        if self.connected and not self._loading and self.data.get("problem") != "actual_login" and (last is None or now - last >= STALE):
            # Kept, so that two pages that open together ask once, and a server that is off is not asked all the time.
            self._looked_at = now
            self._background(self._async_read_quietly())

    async def _async_read_quietly(self) -> None:
        try:
            await self.async_read()
        except BookError:
            pass  # It is in the state, and the next time it is tried again.

    async def async_read(self, fresh: bool = False) -> None:
        now = dt_util.utcnow()
        whole = fresh or self._whole_at is None or now - self._whole_at >= WHOLE
        await self._async_work(lambda book: (book.read(whole), None))
        if whole:
            self._whole_at = now

    async def _async_work(self, work):
        """Do one thing at a time with the budget, and keep the new reading."""
        if not self.connected:
            raise BookLoginError("Not connected")
        turn = self._turn
        async with self._lock:
            if turn != self._turn:
                raise BookError("The connection was changed")
            self._loading, before, problem = True, self.ledger and self.ledger.data, self.data.get("problem")
            result = None
            try:
                await self._library()
                data, result = await self.hass.async_add_executor_job(work, self._book())
                self.ledger, self._read_at = Ledger(data), dt_util.utcnow()
                self._settle(None)
            except BookError as err:
                self._settle(err)
                raise
            finally:
                self._loading = False
                if problem != self.data.get("problem"):
                    await self._save()
                if problem != self.data.get("problem") or before != (self.ledger and self.ledger.data):
                    self._announce()
            return result

    def _settle(self, err: BookError | None) -> None:
        """Keep what is wrong. A transaction that is gone is not a problem of the connection."""
        if err is None or isinstance(err, BookGoneError):
            self.data["problem"] = None
            return
        if self.data.get("problem") != err.code:
            _LOGGER.warning("The budget in Actual could not be read: %s", err)
        self.data["problem"] = err.code
        if isinstance(err, BookLoginError):
            ir.async_create_issue(self.hass, DOMAIN, ISSUE, is_fixable=False, severity=ir.IssueSeverity.WARNING, translation_key=ISSUE)

    # ---- Changing

    async def async_category(self, ids: list[str], category_id: str | None, remember: bool) -> int:
        """Put transactions in a category. With remember also the others of the same payee that have none yet."""
        if remember and self.ledger:
            ids = self.ledger.same_payee(ids)
        await self._async_work(lambda book: (book.set_category(ids, category_id, remember), None))
        return len(ids)

    async def async_budget(self, month: str, category_id: str, amount: int) -> None:
        await self._async_work(lambda book: (book.set_budgets(month, {category_id: amount}), None))

    async def async_copy_budget(self, month: str) -> int:
        """Plan the same as the month before, for every category that has nothing planned yet."""
        amounts = self.ledger.plan_to_copy(month) if self.ledger else {}
        if amounts:
            await self._async_work(lambda book: (book.set_budgets(month, amounts), None))
        return len(amounts)

    async def async_bank_auto(self, on: bool) -> None:
        self.data["bank_auto"] = on
        await self._save()
        self._announce()

    @callback
    def async_ask_bank(self) -> bool:
        """By hand, and not again and again: a bank counts the questions."""
        last = dt_util.parse_datetime(self.data.get("bank_tried") or "")
        if not self.connected or self._asking_bank or (last and dt_util.utcnow() - last < BANK_AGAIN):
            return False
        self._background(self.async_bank())
        return True

    async def async_bank(self) -> None:
        """Ask the bank what is new, by way of Actual."""
        if self._asking_bank:
            return
        self._asking_bank = True
        self.data["bank_tried"] = dt_util.utcnow().isoformat()
        today = dt_util.now().date()
        self._announce()
        try:
            self.data["bank_report"] = await self._async_work(lambda book: book.fetch_bank(today))
            self.data["bank_last"] = self.data["bank_tried"]
            self._whole_at = dt_util.utcnow()
        except BookError:
            pass  # It is in the state.
        finally:
            self._asking_bank = False
            if self.connected:
                await self._save()
            self._announce()
