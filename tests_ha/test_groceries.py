"""Week menu, regular groceries and shop aisles."""


async def test_week_menu_goes_to_the_list_once(admin, stores):
    recipes, groceries = stores["recipes"].data, stores["groceries"].data
    recipes["items"] += [
        {"id": "r1", "title": "Pasta", "servings": 4, "ingredients": [{"name": "Tomaat", "amount": 4, "unit": ""}, {"name": "Pasta", "amount": 400, "unit": "g"}]},
        {"id": "r2", "title": "Soep", "servings": 2, "ingredients": [{"name": "tomaat", "amount": 3, "unit": ""}]},
    ]
    groceries["meal_slots"] += [
        {"id": "m1", "day": "2027-01-04", "slot": "dinner", "recipe_id": "r1", "servings": 2},
        {"id": "m2", "day": "2027-01-05", "slot": "dinner", "recipe_id": "r2", "servings": 4},
        {"id": "m3", "day": "2027-01-06", "slot": "dinner", "title": "Uit eten", "recipe_id": None},
        {"id": "m4", "day": "2027-01-07", "slot": "dinner", "recipe_id": "r2", "servings": 2},
    ]
    result = await admin.call("meals_to_groceries", meal_ids=["m1", "m2", "m3"], list_id="default")
    assert result["result"] == {"meals": 2, "ingredients": 3}
    assert [(item["name"], item["quantity"], item["unit"]) for item in groceries["items"]] == [("Tomaat", 8, ""), ("Pasta", 200, "g")]
    assert [bool(meal.get("on_list")) for meal in groceries["meal_slots"]] == [True, True, False, False]
    await admin.call("update", resource="groceries", collection="meal_slots", item_id="m1", item={"slot": "lunch"})
    assert groceries["meal_slots"][0]["on_list"]
    await admin.call("update", resource="groceries", collection="meal_slots", item_id="m1", item={"servings": 6})
    assert groceries["meal_slots"][0]["on_list"] is None
    assert (await admin.call("meals_to_groceries", meal_ids=["m1"], list_id="nope"))["error"]["code"] == "not_found"


async def test_regular_groceries_skip_what_is_on_the_list(admin, stores):
    ids = [
        (await admin.call("create", resource="groceries", collection="staples", item={"name": name, "quantity": 2}))["result"]["id"]
        for name in ("Melk", "Brood")
    ]
    await admin.call("create", resource="groceries", item={"name": "melk", "quantity": 1, "list_id": "default"})
    assert (await admin.call("staples_to_groceries", staple_ids=ids, list_id="default"))["result"] == {"added": 1}
    assert [(item["name"], item["quantity"]) for item in stores["groceries"].data["items"]] == [("melk", 1), ("Brood", 2)]
    assert (await admin.call("delete", resource="groceries", collection="staples", item_id=ids[0]))["success"]


async def test_chosen_aisle_is_remembered(admin, stores):
    item = (await admin.call("create", resource="groceries", item={"name": "Hummus", "quantity": 1, "list_id": "default"}))["result"]
    await admin.call("update", resource="groceries", item_id=item["id"], item={"aisle": "dairy"})
    assert (await admin.call("list", resource="groceries"))["result"]["aisle_memory"] == {"hummus": "dairy"}
