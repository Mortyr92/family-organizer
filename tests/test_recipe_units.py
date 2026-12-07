"""Recipe conversion and grocery transfer."""
import pytest

from custom_components.family_organizer.logic import recipe_items
from custom_components.family_organizer.recipe_units import convert_ingredient


@pytest.mark.parametrize(("unit", "amount", "system", "expected_unit", "expected"), [
    ("ounces", 1.5, "metric", "g", 42.5242846875),
    ("fl oz", 1, "metric", "ml", 29.5735295625),
    ("cups", 0.5, "metric", "ml", 118.29411825),
    ("gram", 100, "imperial", "oz", 100 / 28.349523125),
    ("liter", 1, "imperial", "fl oz", 1000 / 29.5735295625),
])
def test_converts_known_units(unit, amount, system, expected_unit, expected):
    result = convert_ingredient({"amount": amount, "unit": unit, "name": "food", "id": "a"}, system)
    assert result["amount"] == pytest.approx(expected)
    assert result["unit"] == expected_unit and result["id"] == "a"


def test_unknown_unit_is_unchanged():
    item = {"amount": 2, "unit": "pinches", "name": "salt"}
    assert convert_ingredient(item, "metric") == item


def test_grocery_transfer_scales_converted_quantities():
    recipe = {"servings": 4, "ingredients": [{"amount": 1, "unit": "ounce", "name": "butter"}, {"amount": 2, "unit": "x", "name": "eggs"}]}
    result = recipe_items(recipe, 8, None, "default", "user", "metric")
    assert result[0]["quantity"] == pytest.approx(56.699) and result[0]["unit"] == "g"
    assert result[1]["quantity"] == 4 and result[1]["unit"] == "x"
    assert recipe["ingredients"][0]["unit"] == "ounce"
