"""Keeps the purchases at Albert Heijn up to date, for a household that signed in."""
from __future__ import annotations

import asyncio
from datetime import timedelta
import logging

from homeassistant.core import callback
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .albert_heijn import PAGE, AhBlockedError, AhClient, AhError, AhLoginError, extract_code
from .const import DOMAIN, EVENT_UPDATED
from .purchases import Purchases, local_day

_LOGGER = logging.getLogger(__name__)
EVERY = timedelta(hours=6)
# After a refusal it stays quiet for a day, instead of knocking on the door again and again.
QUIET = timedelta(hours=24)
AT_ONCE = timedelta(minutes=2)
# One question at a time with a breath in between, like somebody who looks through the receipts in the app.
BREATH = 0.3
SAVE_EVERY, TRIES, PRODUCTS = 20, 3, 25
FRESH = 600
ISSUE = "albert_heijn_login"


class AhSync:
    """The login, what was read, and how it is going."""

    def __init__(self, hass, purchases: Purchases) -> None:
        self.hass, self.purchases = hass, purchases
        # Apart from everything else, and never sent to a page.
        self._store = Store(hass, 1, f"{DOMAIN}.albert_heijn", private=True)
        self.data: dict = {}
        self._client: AhClient | None = None
        self._task: asyncio.Task | None = None
        self._unsubscribe = None
        self._progress: tuple[int, int] | None = None
        self._seen: dict[str, tuple[float, object]] = {}

    async def async_load(self) -> None:
        self.data = await self._store.async_load() or {}

    @callback
    def async_start(self) -> None:
        if self._unsubscribe is None:
            self._unsubscribe = async_track_time_interval(self.hass, self._again, EVERY)
            self._again(None)

    @callback
    def async_stop(self) -> None:
        if self._unsubscribe:
            self._unsubscribe()
            self._unsubscribe = None
        if self._task:
            self._task.cancel()
            self._task = None

    @property
    def connected(self) -> bool:
        return bool(self.data.get("tokens"))

    @property
    def syncing(self) -> bool:
        return self._task is not None and not self._task.done()

    def state(self) -> dict:
        """How it is going, without anything of the login itself."""
        days = [item["date"] for item in self.purchases.items.values() if item.get("source") == "albert_heijn"]
        problem = self.data.get("problem")
        return {
            "connected": self.connected, "problem": problem if self.connected else None, "syncing": self.syncing,
            "done": self._progress[0] if self._progress else None, "total": self._progress[1] if self._progress else None,
            "last": self.data.get("last"), "count": len(days), "since": min(days, default=None),
        }

    def _announce(self) -> None:
        self.hass.bus.async_fire(EVENT_UPDATED, {"resource": "purchases", "operation": "sync"})

    # ---- Signing in and out

    async def _keep_tokens(self, tokens: dict) -> None:
        # Signed out while a new key was on its way: then it is not kept.
        if self.connected:
            self.data["tokens"] = tokens
            await self._store.async_save(self.data)

    def _ask(self) -> AhClient:
        if not self.connected:
            raise AhLoginError("Not signed in")
        if self._client is None:
            self._client = AhClient(self.hass, async_get_clientsession(self.hass), self.data["tokens"], self._keep_tokens)
        return self._client

    async def async_connect(self, text: str) -> None:
        """Sign in with what was copied from the login page."""
        if not (code := extract_code(text)):
            raise AhLoginError("There is no code in this text")
        tokens = await AhClient.async_login(async_get_clientsession(self.hass), code)
        await self._async_quiet()
        self.data = {"tokens": tokens, "last": self.data.get("last"), "complete": self.data.get("complete", False)}
        self._client, self._seen = None, {}
        await self._store.async_save(self.data)
        ir.async_delete_issue(self.hass, DOMAIN, ISSUE)
        self.async_sync()

    async def async_disconnect(self, forget: bool) -> None:
        """Throw the key away, and the receipts too when that is asked."""
        await self._async_quiet()
        self.data, self._client, self._seen = {}, None, {}
        await self._store.async_remove()
        ir.async_delete_issue(self.hass, DOMAIN, ISSUE)
        if forget:
            for key in [key for key, item in self.purchases.items.items() if item.get("source") == "albert_heijn"]:
                del self.purchases.items[key]
            self.purchases.products.clear()
            await self.purchases.async_save()
        self._announce()

    async def _async_quiet(self) -> None:
        if self._task and not self._task.done():
            self._task.cancel()
            await asyncio.gather(self._task, return_exceptions=True)
        self._task = None

    # ---- Reading

    @callback
    def _again(self, _now) -> None:
        if not self.connected or self.data.get("problem") == "login":
            return
        last = dt_util.parse_datetime(self.data.get("tried") or "")
        wait = QUIET if self.data.get("problem") == "blocked" else EVERY - timedelta(minutes=5)
        # A restart halfway through the first time just goes on.
        if self.data.get("problem") is None and not self.data.get("complete"):
            wait = AT_ONCE
        if last is None or dt_util.utcnow() - last >= wait:
            self.async_sync()

    @callback
    def async_sync(self, by_hand: bool = False) -> bool:
        """Start reading in the background. By hand it goes at most once in a few minutes."""
        if not self.connected or self.syncing:
            return self.syncing
        last = dt_util.parse_datetime(self.data.get("tried") or "")
        if by_hand and last and dt_util.utcnow() - last < AT_ONCE:
            return False
        self._task = self.hass.async_create_background_task(self._async_sync(), f"{DOMAIN}_albert_heijn")
        return True

    async def _async_sync(self) -> None:
        self.data["tried"] = dt_util.utcnow().isoformat()
        self._progress, problem = (0, 0), None
        self._announce()
        try:
            await self._async_read()
            self.data.update(complete=True, last=dt_util.utcnow().isoformat())
        except asyncio.CancelledError:
            self._progress = None
            raise
        except AhError as err:
            problem = self._failed(err)
        finally:
            self._progress = None
            await self.purchases.async_save()
        self.data["problem"] = problem
        await self._store.async_save(self.data)
        # The page has to hear that it is finished, and not that it is still busy.
        self._task = None
        self._announce()

    def _failed(self, err: AhError) -> str:
        if isinstance(err, AhLoginError):
            _LOGGER.warning("Albert Heijn asks to sign in again")
            ir.async_create_issue(
                self.hass, DOMAIN, ISSUE, is_fixable=False, severity=ir.IssueSeverity.WARNING, translation_key=ISSUE,
            )
            return "login"
        _LOGGER.warning("The purchases at Albert Heijn could not be read: %s", err)
        return "blocked" if isinstance(err, AhBlockedError) else "error"

    async def _async_read(self) -> None:
        client, items = self._ask(), self.purchases.items
        failed: dict[str, int] = self.data.setdefault("failed", {})
        wanted: list[dict] = []
        offset = 0
        while True:
            page = await client.async_receipts(offset)
            new = [item for item in page if item["id"] not in items]
            wanted += new
            offset += PAGE
            # After the first time only the newest are needed, until there is one that is known.
            if len(page) < PAGE or (self.data.get("complete") and len(new) < len(page)):
                break
            await asyncio.sleep(BREATH)
        for item in wanted:
            item["date"], item["time"] = local_day(item.pop("at"))
        try:
            wanted += [item for item in await client.async_orders(dt_util.now().date()) if item["id"] not in items]
        except (AhLoginError, AhBlockedError):
            raise
        except AhError as err:
            # Not everybody orders online, and receipts are what matters most.
            _LOGGER.info("Online orders at Albert Heijn could not be read: %s", err)
        # The newest first: then there is something to see right away.
        wanted.sort(key=lambda item: item["date"], reverse=True)
        for number, item in enumerate(wanted, 1):
            await asyncio.sleep(BREATH)
            await self._async_one(client, item, failed)
            self._progress = (number, len(wanted))
            if number % SAVE_EVERY == 0:
                await self.purchases.async_save()
                self._announce()
        await self._async_names(client)

    async def _async_one(self, client: AhClient, item: dict, failed: dict[str, int]) -> None:
        """Read what is on one receipt. One that cannot be read does not stop the others."""
        try:
            found = await (
                client.async_receipt(item["id"]) if item["kind"] == "store" else client.async_order(item["id"], item.get("total") is None)
            )
        except (AhLoginError, AhBlockedError):
            raise
        except AhError as err:
            _LOGGER.debug("Purchase %s could not be read: %s", item["id"], err)
            found = None
        if found is None:
            failed[item["id"]] = failed.get(item["id"], 0) + 1
            if failed[item["id"]] < TRIES:
                return
            # Better the total alone than a hole in the month.
            found = {"lines": [], "discounts": [], "payments": []}
        failed.pop(item["id"], None)
        self.purchases.items[item["id"]] = {**item, **found}

    async def _async_names(self, client: AhClient) -> None:
        """The full names are extra: without them the short names of the receipt stay, and it is tried again next time."""
        unknown = self.purchases.unknown_products()
        for start in range(0, len(unknown), PRODUCTS):
            await asyncio.sleep(BREATH)
            try:
                found = await client.async_products(unknown[start:start + PRODUCTS])
            except (AhLoginError, AhBlockedError):
                raise
            except AhError as err:
                _LOGGER.debug("Names of products could not be read: %s", err)
                continue
            self.purchases.products.update({str(number): value for number, value in found.items()})

    async def _async_fresh(self, name: str, read) -> object:
        """What changes all the time is asked when somebody looks, and kept for a few minutes."""
        now = self.hass.loop.time()
        if (known := self._seen.get(name)) and now - known[0] < FRESH:
            return known[1]
        if self.data.get("problem") in ("login", "blocked"):
            raise AhLoginError("Sign in first") if self.data["problem"] == "login" else AhBlockedError("Not now")
        try:
            value = await read(self._ask())
        except (AhLoginError, AhBlockedError) as err:
            self.data["problem"], self.data["tried"] = self._failed(err), dt_util.utcnow().isoformat()
            await self._store.async_save(self.data)
            self._announce()
            raise
        self._seen[name] = (now, value)
        return value

    async def async_list(self) -> list[dict]:
        return await self._async_fresh("list", lambda client: client.async_list())

    async def async_bonus(self) -> dict:
        return await self._async_fresh("bonus", lambda client: client.async_bonus(dt_util.now().date()))
