"""List-scoped removal of checked shopping items."""
import ast
import asyncio
from pathlib import Path
from types import SimpleNamespace

import pytest
from homeassistant.exceptions import Unauthorized

from custom_components.family_organizer.permissions import check_capability


class Invalid(Exception):
    pass


class Store:
    def __init__(self):
        self.data = {
            "lists": [{"id": "default"}, {"id": "other"}, {"id": "tasks", "list_type": "todo"}],
            "items": [
                {"id": "checked", "list_id": "default", "checked": True},
                {"id": "legacy", "checked": True},
                {"id": "open", "list_id": "default", "checked": False},
                {"id": "other", "list_id": "other", "checked": True},
                {"id": "task", "list_id": "tasks", "checked": True},
            ],
        }
        self.saves = 0

    async def async_save(self):
        self.saves += 1


def command(store):
    source = Path(__file__).parents[1] / "custom_components" / "family_organizer" / "websocket_api.py"
    module = ast.parse(source.read_text(encoding="utf-8"))
    function = next(node for node in module.body if isinstance(node, ast.AsyncFunctionDef) and node.name == "ws_clear_checked_groceries")
    function.decorator_list = []
    manager = {"groceries": store}
    namespace = {
        "_manager": lambda hass: manager,
        "_user": lambda connection: connection.user,
        "_settings": lambda manager: {},
        "_people": lambda manager: {"items": []},
        "check_capability": check_capability,
        "vol": SimpleNamespace(Invalid=Invalid),
        "EVENT_UPDATED": "updated",
    }
    exec(compile(ast.Module(body=[function], type_ignores=[]), str(source), "exec"), namespace)
    return namespace["ws_clear_checked_groceries"]


def run(store, list_id, user):
    events, results = [], []
    hass = SimpleNamespace(bus=SimpleNamespace(async_fire=lambda *args: events.append(args)))
    connection = SimpleNamespace(user=user, send_result=lambda *args: results.append(args))
    asyncio.run(command(store)(hass, connection, {"id": 1, "list_id": list_id}))
    return events, results


def test_removes_only_checked_items_from_selected_list():
    store = Store()
    events, results = run(store, "default", SimpleNamespace(id="user", is_admin=True))
    assert [item["id"] for item in store.data["items"]] == ["open", "other", "task"]
    assert store.saves == 1 and results == [(1, {"removed": 2})]
    assert events[0][1]["operation"] == "clear_checked"


@pytest.mark.parametrize("list_id", ["missing", "tasks"])
def test_rejects_missing_and_todo_lists(list_id):
    store = Store()
    with pytest.raises(Invalid):
        run(store, list_id, SimpleNamespace(id="user", is_admin=True))
    assert len(store.data["items"]) == 5 and store.saves == 0


def test_requires_permission():
    store = Store()
    with pytest.raises(Unauthorized):
        run(store, "default", None)
    assert len(store.data["items"]) == 5 and store.saves == 0
