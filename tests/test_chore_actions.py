"""Points, ownership and PIN waiting times."""
from datetime import timedelta
from types import SimpleNamespace

import pytest
from homeassistant.exceptions import Unauthorized

from custom_components.family_organizer.chore_actions import ChoreError, complete_chore
from custom_components.family_organizer.pin_guard import PinGuard
from custom_components.family_organizer.timeutil import local_now

PEOPLE = {"items": [
    {"id": "kid", "role": "child", "user_id": "u-kid"}, {"id": "sis", "role": "child"},
    {"id": "ma", "role": "parent", "user_id": "u-ma"},
]}
KID, PARENT = SimpleNamespace(id="u-kid", is_admin=False), SimpleNamespace(id="u-ma", is_admin=False)


def chore(**values):
    return {"id": "c", "points": 5, "schedule": "daily", "created": "2026-01-01", "assignee_ids": ["kid"], **values}


def run(item, data, user=KID, **values):
    return complete_chore(item, data, {}, PEOPLE, user, **values)


def code(*args, **values):
    with pytest.raises(ChoreError) as error:
        run(*args, **values)
    return error.value.code


def test_chore_counts_once_a_day_for_everyone():
    item, data = chore(), {}
    assert run(item, data)["person_id"] == "kid"
    assert code(item, data) == code(item, data, PARENT) == code(item, data, None, system=True) == "already_completed"
    data["completions"][0]["completed_at"] = (local_now() - timedelta(days=1)).isoformat()
    run(item, data)
    assert sum(value["points"] for value in data["completions"]) == 10


def test_continuous_chore_repeats_after_a_short_delay():
    item, data = chore(continuous=True), {}
    run(item, data)
    assert code(item, data) == "already_completed"
    data["completions"][0]["completed_at"] = (local_now() - timedelta(seconds=30)).isoformat()
    run(item, data)


def test_child_is_limited_to_own_chores_planned_today():
    with pytest.raises(Unauthorized):
        run(chore(assignee_ids=["sis"]), {})
    with pytest.raises(Unauthorized):
        run(chore(), {}, person_id="sis")
    assert code(chore(schedule="once", due_date="2026-01-01"), {}) == "not_due"
    run(chore(schedule="once", due_date="2026-01-01"), {}, PARENT, person_id="kid")
    assert run(chore(is_free=True, assignee_ids=[]), {}, person_id="sis")["person_id"] == "sis"


def test_automation_credits_whose_turn_it_is():
    item, data = chore(assignee_ids=["kid", "sis"], rotate=True, rotation_index=1), {}
    assert run(item, data, None, system=True)["person_id"] == "sis"
    assert item["rotation_index"] == 0
    assert run(chore(assignee_ids=["kid", "sis"]), {}, None, system=True)["person_id"] is None
    assert code(chore(), {}, None, system=True, person_id="nobody") == "invalid_person"


def test_pin_guard_waits_longer_and_only_for_the_same_user():
    now = [1000.0]
    guard, key = PinGuard(lambda: now[0]), ("u-kid", "ma")
    for _ in range(4):
        guard.start_attempt(key)
        assert guard.wait_seconds(key) == 0
    guard.start_attempt(key)
    assert guard.wait_seconds(key) == 60 and guard.wait_seconds(("u-ma", "ma")) == 0
    now[0] += 61
    assert guard.wait_seconds(key) == 0
    guard.start_attempt(key)
    assert guard.wait_seconds(key) == 120
    for _ in range(30):
        guard.start_attempt(key)
    assert guard.wait_seconds(key) == 3600
    guard.succeeded(key)
    assert guard.wait_seconds(key) == 0
