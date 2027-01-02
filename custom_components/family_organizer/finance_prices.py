"""How prices change, from Statistics Netherlands (CBS): one number per month for everything together and per kind of spending.

It is open data (CC BY 4.0) of table 86141NED. Nothing about the household is asked or sent: every household gets the same table.
"""
from __future__ import annotations

import asyncio
import logging

from aiohttp import ClientError, ClientTimeout
from homeassistant.core import callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .cbs import ALL, CODES, TABLE, question, read_answer
from .const import DOMAIN, EVENT_UPDATED

_LOGGER = logging.getLogger(__name__)
# There are new numbers twice a month. When it does not work it is tried again after an hour.
DAY, HOUR = 86400, 3600
# So many kinds in one question.
AT_ONCE = 7


class FinancePrices:
    def __init__(self, hass) -> None:
        self.hass = hass
        self._store = Store(hass, 1, f"{DOMAIN}.finance_prices")
        self.index: dict[str, dict[str, float]] = {}
        self._checked = self._tried = 0.0
        self._task: asyncio.Task | None = None
        self.failed = False

    async def async_load(self) -> None:
        data = await self._store.async_load() or {}
        self.index, self._checked = data.get("index") or {}, data.get("checked") or 0.0

    def state(self) -> dict:
        """What a page gets. Until it was read once there is no index."""
        return {"index": self.index, "busy": bool(self._task and not self._task.done()), "failed": self.failed}

    @callback
    def async_look(self) -> None:
        """Somebody looks at the page: read the table when it is old. The page does not wait for it."""
        now = dt_util.utcnow().timestamp()
        if (self._task and not self._task.done()) or now - self._checked < DAY or now - self._tried < HOUR:
            return
        self._tried = now
        self._task = self.hass.async_create_background_task(self._async_read(), f"{DOMAIN}_prices")

    async def _async_read(self) -> None:
        found: dict[str, dict[str, float]] = {}
        try:
            session = async_get_clientsession(self.hass)
            for start in range(0, len(CODES), AT_ONCE):
                async with session.get(TABLE, params=question(CODES[start:start + AT_ONCE]), headers={"Accept": "application/json"}, timeout=ClientTimeout(total=60)) as response:
                    response.raise_for_status()
                    found.update(read_answer(await response.json(content_type=None)))
            if len(found.get(ALL, ())) < 12:
                raise ValueError("the table has another shape")
        except (ClientError, TimeoutError, ValueError, KeyError, TypeError) as err:
            _LOGGER.warning("Could not read the prices of CBS: %s", err or type(err).__name__)
            self.failed = True
        else:
            self.index, self._checked, self.failed = found, dt_util.utcnow().timestamp(), False
            await self._store.async_save({"index": self.index, "checked": self._checked})
        self._task = None
        self.hass.bus.async_fire(EVENT_UPDATED, {"resource": "finance", "operation": "prices"})
