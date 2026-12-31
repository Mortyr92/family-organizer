"""Run the integration inside a real (in-memory) Home Assistant."""
from datetime import timedelta
from pathlib import Path
import sys
from unittest.mock import patch

import pytest

# Import this first, so the test harness does not use its own custom_components folder.
sys.path.insert(0, str(Path(__file__).parents[1]))
import custom_components  # noqa: E402, F401
from homeassistant.setup import async_setup_component  # noqa: E402
from homeassistant.util import dt as dt_util  # noqa: E402
from pytest_homeassistant_custom_component.common import (  # noqa: E402
    MockConfigEntry, MockUser, async_fire_time_changed, async_mock_service,
)

DOMAIN = "family_organizer"


@pytest.fixture
async def entry(hass, enable_custom_integrations):
    """Set up the integration; the frontend itself is not needed."""
    await hass.config.async_set_time_zone("Europe/Amsterdam")
    hass.config.components.update({"frontend", "panel_custom"})
    # The calendar tests need file_upload; it cannot be added once a client is connected.
    for component in ("http", "websocket_api", "file_upload"):
        assert await async_setup_component(hass, component, {})
    # Home Assistant does this itself when its server starts, but on a slow computer a test client is there earlier.
    hass.http.app._router.freeze = lambda: None
    value = MockConfigEntry(domain=DOMAIN, data={}, unique_id=DOMAIN)
    value.add_to_hass(hass)
    with (
        patch("homeassistant.components.frontend.add_extra_js_url"),
        patch("homeassistant.components.panel_custom.async_register_panel"),
    ):
        assert await hass.config_entries.async_setup(value.entry_id)
        await hass.async_block_till_done()
    return value


@pytest.fixture
def stores(hass, entry):
    return hass.data[DOMAIN]["stores"]


class Client:
    def __init__(self, socket) -> None:
        self.socket, self.number, self.events = socket, 0, []

    async def call(self, command, **values):
        self.number += 1
        await self.socket.send_json({"id": self.number, "type": f"{DOMAIN}/{command}", **values})
        while True:
            message = await self.socket.receive_json()
            if message["type"] == "event":
                self.events.append(message["event"])
            elif message["id"] == self.number:
                return message


@pytest.fixture
async def child_user(hass, stores):
    user = MockUser(groups=[]).add_to_hass(hass)
    stores["people"].data["items"] += [
        {"id": "kid", "name": "Kid", "role": "child", "user_id": user.id},
        {"id": "sis", "name": "Sis", "role": "child"},
        {"id": "ma", "name": "Ma", "role": "parent"},
    ]
    return user


@pytest.fixture
async def child(hass, hass_ws_client, child_user):
    token = await hass.auth.async_create_refresh_token(child_user, "https://example.test")
    return Client(await hass_ws_client(hass, hass.auth.async_create_access_token(token)))


@pytest.fixture
async def admin(hass, hass_ws_client, stores):
    return Client(await hass_ws_client(hass))


@pytest.fixture
def devices(hass, stores, child_user):
    """Give the child and the family a device."""
    stores["people"].data["items"][0]["notify_service"] = "mobile_app_kid"
    stores["settings"].data.update(family_notify_services=["mobile_app_tablet"], language="nl")
    return {name: async_mock_service(hass, "notify", f"mobile_app_{name}") for name in ("kid", "tablet")}


@pytest.fixture
def run_until(hass, freezer):
    """Let the clock tick every minute up to a time today or on another date."""
    async def run(start, end):
        now = dt_util.parse_datetime(f"{start}+01:00")
        while now <= dt_util.parse_datetime(f"{end}+01:00"):
            freezer.move_to(now)
            async_fire_time_changed(hass, now)
            await hass.async_block_till_done(wait_background_tasks=True)
            now += timedelta(minutes=1)
    return run
