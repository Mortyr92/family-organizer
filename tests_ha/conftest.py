"""Run the integration inside a real (in-memory) Home Assistant."""
from pathlib import Path
import sys
from unittest.mock import patch

import pytest

# Import this first, so the test harness does not use its own custom_components folder.
sys.path.insert(0, str(Path(__file__).parents[1]))
import custom_components  # noqa: E402, F401
from homeassistant.setup import async_setup_component  # noqa: E402
from pytest_homeassistant_custom_component.common import MockConfigEntry, MockUser  # noqa: E402

DOMAIN = "family_organizer"


@pytest.fixture
async def entry(hass, enable_custom_integrations):
    """Set up the integration; the frontend itself is not needed."""
    await hass.config.async_set_time_zone("Europe/Amsterdam")
    hass.config.components.update({"frontend", "panel_custom"})
    for component in ("http", "websocket_api"):
        assert await async_setup_component(hass, component, {})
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
