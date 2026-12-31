"""Photo to event with Home Assistant's real AI task integration and a stand-in model."""
import base64
from pathlib import Path

import pytest
from homeassistant.components import ai_task
from homeassistant.setup import async_setup_component

DOMAIN = "family_organizer"
PHOTO = base64.b64encode(b"\xff\xd8\xff" + b"photo" * 20).decode()


class Model(ai_task.AITaskEntity):
    _attr_name = "Ollama"
    _attr_supported_features = ai_task.AITaskEntityFeature.GENERATE_DATA | ai_task.AITaskEntityFeature.SUPPORT_ATTACHMENTS
    answer = '{"events": [{"title": "Studiedag", "date": "2030-01-15"}, {"title": "Oud", "date": "2020-01-15", "start": "10:00"}]}'

    async def _async_generate_data(self, task, chat_log):
        self.task = task
        self.path = Path(task.attachments[0].path)
        self.content = self.path.read_bytes()
        if self.answer is None:
            raise RuntimeError("model not found")
        return ai_task.GenDataTaskResult(conversation_id=chat_log.conversation_id, data=self.answer)


@pytest.fixture
async def model(hass, entry):
    assert await async_setup_component(hass, "homeassistant", {})
    assert await async_setup_component(hass, "ai_task", {})
    await hass.async_block_till_done()
    value = Model()
    await hass.data["ai_task"].async_add_entities([value])
    return value


async def test_photo_becomes_proposals_and_is_removed(hass, admin, child, stores, model):
    stores["settings"].data["language"] = "nl"
    result = await child.call("scan_photo", image=PHOTO)
    assert [(value["title"], value["date"], value["past"]) for value in result["result"]] == [("Oud", "2020-01-15", True), ("Studiedag", "2030-01-15", False)]
    assert model.content.startswith(b"\xff\xd8\xff") and not model.path.exists()
    assert "Dutch" in model.task.instructions
    # Nothing is added before someone agrees.
    assert stores["calendar"].data["items"] == [] and not hass.data["family_organizer_scans"]
    assert (await admin.call("ai_entities"))["result"] == [{"id": "ai_task.ollama", "name": "Ollama"}]
    assert (await child.call("ai_entities"))["error"]["code"] == "unauthorized"


async def test_problems_are_explained(admin, model):
    model.answer = None
    failed = await admin.call("scan_photo", image=PHOTO)
    assert failed["error"]["code"] == "ai_failed" and "model not found" in failed["error"]["message"] and not model.path.exists()
    model.answer = "geen idee"
    assert (await admin.call("scan_photo", image=PHOTO))["error"]["code"] == "unreadable_answer"
    assert (await admin.call("scan_photo", image=base64.b64encode(b"GIF89a").decode()))["error"]["code"] == "invalid_photo"


async def test_without_ai(admin):
    assert (await admin.call("scan_photo", image=PHOTO))["error"]["code"] == "no_ai"
    assert (await admin.call("ai_entities"))["result"] == []


async def test_settings(admin):
    chosen = {"ai_task_entity": "ai_task.ollama", "photo_folder": "media-source://media_source/local/gezin", "photo_folder_name": "gezin"}
    result = (await admin.call("settings", settings=chosen))["result"]
    assert {key: result[key] for key in chosen} == chosen
    assert not (await admin.call("settings", settings={"photo_folder": "https://example.test"}))["success"]


async def test_photo_frame_for_users(admin, child):
    """Which users get the photo frame is the same for every device, and everyone can read it."""
    user = "0123456789abcdef0123456789abcdef"
    result = (await admin.call("settings", settings={"photo_frame_users": [user, user], "photo_frame_minutes": 5}))["result"]
    assert result["photo_frame_users"] == [user]
    assert result["photo_frame_minutes"] == 5
    assert (await child.call("list", resource="settings"))["result"]["photo_frame_users"] == [user]
    assert not (await admin.call("settings", settings={"photo_frame_users": ["wallmonitor"]}))["success"]
    assert not (await admin.call("settings", settings={"photo_frame_minutes": 500}))["success"]
    assert not (await child.call("settings", settings={"photo_frame_users": []}))["success"]
