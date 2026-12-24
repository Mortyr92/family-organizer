"""ICS and CalDAV synchronization."""
from __future__ import annotations

import asyncio
from datetime import timedelta
import logging

from aiohttp import BasicAuth
import caldav
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import DOMAIN, EVENT_UPDATED
from .ics import keep_local_details, parse_ics

_LOGGER = logging.getLogger(__name__)


def _load_caldav(url: str, username: str, password: str) -> list[str]:
    """Fetch calendar payloads with the blocking caldav client."""
    credentials = {"username": username or None, "password": password or None}
    with caldav.DAVClient(url=url, **credentials) as client:
        calendar = client.calendar(url=url)
        try:
            events = calendar.events()
        except Exception:
            calendars = client.principal().calendars()
            events = [event for value in calendars for event in value.events()]
        return [
            value.data.decode() if isinstance(value.data, bytes) else str(value.data)
            for value in events
        ]


class CalendarSyncCoordinator(DataUpdateCoordinator):
    def __init__(self, hass, entry, stores) -> None:
        self.entry = entry
        self.stores = stores
        interval = entry.options.get("sync_interval", entry.data.get("sync_interval", 30))
        super().__init__(
            hass,
            _LOGGER,
            name=f"{DOMAIN} calendar sync",
            update_interval=timedelta(minutes=max(5, int(interval))),
        )

    def _config(self, key: str, default=""):
        return self.entry.options.get(key, self.entry.data.get(key, default))

    async def _payloads(self, url: str, use_caldav: bool) -> list[str]:
        if use_caldav:
            return await self.hass.async_add_executor_job(
                _load_caldav,
                url,
                self._config("username"),
                self._config("password"),
            )
        auth = None
        if self._config("username"):
            auth = BasicAuth(
                self._config("username"), self._config("password")
            )
        async with asyncio.timeout(30):
            async with async_get_clientsession(self.hass).get(url, auth=auth) as response:
                response.raise_for_status()
                return [await response.text()]

    def _upsert_source(self, calendar_type: str) -> tuple[str, bool]:
        """Ensure a calendar source entry exists for this config entry."""
        source_id = self.entry.entry_id
        sources = self.stores["calendar"].data.setdefault("sources", [])
        existing = next((source for source in sources if source.get("id") == source_id), None)
        if existing:
            changed = existing.get("source_type") != calendar_type
            # Keep user-defined names; only fill in a fallback when missing.
            if not existing.get("name"):
                existing["name"] = self.entry.title or "Calendar"
                changed = True
            existing["source_type"] = calendar_type
        else:
            changed = True
            sources.append({
                "id": source_id,
                "name": self.entry.title or "Calendar",
                "source_type": calendar_type,
                "enabled": True,
                "color": "#64748b",
            })
        return source_id, changed

    async def _async_update_data(self):
        url = self._config("calendar_url")
        if not url:
            return []
        calendar_type = self._config("calendar_type", "ics")
        use_caldav = calendar_type == "caldav" or (
            calendar_type == "auto" and not url.lower().split("?")[0].endswith(".ics")
        )
        source_id, source_changed = self._upsert_source("caldav" if use_caldav else "ics")
        if source_changed:
            # Persist the source right away so it shows up in settings even
            # when the first synchronization attempt fails.
            await self.stores["calendar"].async_save()
            self.hass.bus.async_fire(EVENT_UPDATED, {
                "resource": "calendar", "operation": "source", "count": 1
            })
        try:
            payloads = await self._payloads(url, use_caldav)
            parsed = await asyncio.gather(*(
                self.hass.async_add_executor_job(parse_ics, payload) for payload in payloads
            ))
            events = [event for group in parsed for event in group]
            for event in events:
                event["source_id"] = source_id
        except Exception as err:
            raise UpdateFailed(f"Calendar sync failed: {err}") from err
        current = self.stores["calendar"].data["items"]
        keep_local_details(events, current)
        local = [item for item in current if not item.get("external_id")]
        self.stores["calendar"].data["items"] = local + events
        await self.stores["calendar"].async_save()
        self.hass.bus.async_fire(EVENT_UPDATED, {
            "resource": "calendar", "operation": "sync", "count": len(events)
        })
        return events
