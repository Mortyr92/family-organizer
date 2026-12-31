"""Offers on the shopping list, with a stand-in for the web page and the AI."""
import json

import pytest
from homeassistant.components import ai_task
from homeassistant.setup import async_setup_component

from custom_components.family_organizer.offers import SOURCE_URL

DEALS = {"generated": "2026-12-30T15:00", "stores": {"Jumbo": {"ok": True}, "Lidl": {"ok": True}, "Vomar": {"ok": False}}, "deals": [
    {"store": "Jumbo", "title": "Campina Yoghurt", "deal_text": "1+1 gratis", "week": "deze"},
    {"store": "Lidl", "title": "Griekse yoghurt", "deal_text": "25% korting", "week": "deze"},
    {"store": "Lidl", "title": "Page toiletpapier 16 rollen", "deal_text": "2e gratis", "week": "deze"},
]}


class Model(ai_task.AITaskEntity):
    _attr_name = "Text"
    _attr_supported_features = ai_task.AITaskEntityFeature.GENERATE_DATA
    answer = '{"items": [{"item": "wc-rollen", "better": "Toiletpapier"}, {"item": "zeldzaam ding", "better": null}, {"item": "iets anders", "better": "x"}]}'
    asked = ()

    async def _async_generate_data(self, task, chat_log):
        self.asked = (*self.asked, task.instructions)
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


@pytest.fixture
def web(aioclient_mock):
    aioclient_mock.get(SOURCE_URL, text=json.dumps(DEALS))
    return aioclient_mock


async def add(client, name, **values):
    return (await client.call("create", resource="groceries", item={"name": name, "quantity": 1, "list_id": "default", **values}))["result"]["id"]


async def turn_on(client):
    assert (await client.call("update", resource="groceries", collection="lists", item_id="default", item={"offers": True}))["success"]


async def state(hass, client):
    """The first answer comes before the download is done; the page then asks again."""
    await client.call("offers")
    await hass.async_block_till_done(wait_background_tasks=True)
    return (await client.call("offers"))["result"]


async def test_nothing_is_downloaded_until_a_list_asks_for_it(hass, admin, stores, web):
    await add(admin, "Yoghurt")
    assert (await state(hass, admin)) == {"enabled": False, "items": {}, "suggestions": {}}
    assert web.call_count == 0


async def test_offers_per_list_and_shop(hass, admin, stores, web):
    await admin.call("create", resource="groceries", collection="lists", item={"id": "other", "name": "Other"})
    here, there, done = await add(admin, "Yoghurt"), await add(admin, "Yoghurt", list_id="other"), await add(admin, "Toiletpapier", checked=True)
    await turn_on(admin)
    await admin.call("subscribe")
    result = await state(hass, admin)
    assert {"resource": "groceries", "collection": "offers", "operation": "refresh"} in admin.events
    assert set(result["items"]) == {here} and result["items"][here]["count"] == 2
    assert result["items"][here]["offers"][0]["store"] == "Jumbo"
    await admin.call("settings", settings={"offer_stores": ["Lidl", "Lidl", " "]})
    assert stores["settings"].data["offer_stores"] == ["Lidl"]
    result = await state(hass, admin)
    assert [offer["store"] for offer in result["items"][here]["offers"]] == ["Lidl"]
    assert web.call_count == 1
    shops = (await admin.call("offer_stores"))["result"]
    assert shops["stores"] == [{"name": "Jumbo", "failed": False}, {"name": "Lidl", "failed": False}, {"name": "Vomar", "failed": True}]
    assert not shops["ai"]


async def test_failed_download_is_reported_and_not_repeated(hass, admin, stores, aioclient_mock):
    aioclient_mock.get(SOURCE_URL, status=503)
    await add(admin, "Yoghurt")
    await turn_on(admin)
    result = await state(hass, admin)
    assert result["failed"] and not result["loading"] and result["items"] == {}
    await state(hass, admin)
    assert aioclient_mock.call_count == 1


async def test_misspelled_item_is_corrected_after_a_yes(hass, admin, stores, web):
    item = await add(admin, "2 Jogurt")
    await turn_on(admin)
    result = await state(hass, admin)
    assert result["suggestions"] == {item: "2 Yoghurt"} and not result["items"]
    # Nothing changes by itself.
    assert stores["groceries"].data["items"][0]["name"] == "2 Jogurt"
    assert (await admin.call("offer_choice", item_id=item, suggestion="2 Yoghurt", accept=True))["result"]["name"] == "2 Yoghurt"
    result = await state(hass, admin)
    assert result["suggestions"] == {} and result["items"][item]["count"] == 2
    # Next time the offers are there at once.
    again = await add(admin, "jogurt")
    result = await state(hass, admin)
    assert result["suggestions"] == {again: "yoghurt"} and result["items"][again]["count"] == 2
    assert "offer_words" not in (await admin.call("list", resource="groceries"))["result"]


async def test_refused_suggestion_stays_away(hass, admin, stores, web):
    item = await add(admin, "Jogurt")
    await turn_on(admin)
    await admin.call("offer_choice", item_id=item, suggestion="Yoghurt", accept=False)
    assert (await state(hass, admin))["suggestions"] == {}
    assert stores["groceries"].data["items"][0]["name"] == "Jogurt"
    assert (await admin.call("offer_choice", item_id=item, suggestion="jogurt", accept=True))["error"]["code"] == "changed"
    assert (await admin.call("offer_choice", item_id="nope", suggestion="x", accept=True))["error"]["code"] == "not_found"


async def test_ai_is_asked_once_and_only_about_unknown_items(hass, admin, stores, web, model):
    item, _, _ = await add(admin, "Wc-rollen"), await add(admin, "Melk"), await add(admin, "Jogurt")
    await add(admin, "Zeldzaam ding")
    await turn_on(admin)
    await state(hass, admin)
    await hass.async_block_till_done(wait_background_tasks=True)
    result = await state(hass, admin)
    assert result["suggestions"][item] == "Toiletpapier" and len(result["suggestions"]) == 2
    assert len(model.asked) == 1 and 'Items: ["wc-rollen", "zeldzaam ding"]' in model.asked[0]
    await admin.call("offer_choice", item_id=item, suggestion="Toiletpapier", accept=True)
    assert (await state(hass, admin))["items"][item]["offers"][0]["title"] == "Page toiletpapier 16 rollen"
    assert (await admin.call("offer_stores"))["result"]["ai"]


async def test_ai_can_be_off_or_broken(hass, admin, stores, web, model):
    await add(admin, "Wc-rollen")
    await turn_on(admin)
    await admin.call("settings", settings={"offer_ai": False})
    await state(hass, admin)
    await state(hass, admin)
    assert not model.asked
    model.answer = None
    await admin.call("settings", settings={"offer_ai": True})
    for _ in range(3):
        result = await state(hass, admin)
    assert len(model.asked) == 1 and result["suggestions"] == {}


async def test_rights(hass, admin, child, stores, web):
    stores["people"].data["items"][0]["permissions"] = {"manage_groceries": False}
    item, private = await add(admin, "Jogurt"), await add(admin, "Yoghurt", shared=False)
    await turn_on(admin)
    result = await state(hass, child)
    assert result["suggestions"] == {item: "Yoghurt"} and private not in result["items"]
    assert (await child.call("offer_choice", item_id=item, suggestion="Yoghurt", accept=True))["error"]["code"] == "unauthorized"
    assert (await child.call("offer_choice", item_id=private, suggestion="x", accept=True))["error"]["code"] == "not_found"
    assert (await child.call("offer_stores"))["error"]["code"] == "unauthorized"
