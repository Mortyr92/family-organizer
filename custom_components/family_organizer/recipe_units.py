"""Convert recipe units without changing stored recipes.

Volume conversions use US customary recipe measurements, not UK imperial volumes.
"""

_UNITS = {
    "g": ("metric", "mass", 1), "gr": ("metric", "mass", 1), "gram": ("metric", "mass", 1), "grams": ("metric", "mass", 1),
    "gramme": ("metric", "mass", 1), "grammes": ("metric", "mass", 1),
    "kg": ("metric", "mass", 1000), "kilogram": ("metric", "mass", 1000),
    "kilograms": ("metric", "mass", 1000), "kilogramme": ("metric", "mass", 1000),
    "kilogrammes": ("metric", "mass", 1000), "kilo": ("metric", "mass", 1000),
    "mg": ("metric", "mass", .001), "milligram": ("metric", "mass", .001), "milligrams": ("metric", "mass", .001),
    "ml": ("metric", "volume", 1), "milliliter": ("metric", "volume", 1),
    "milliliters": ("metric", "volume", 1), "millilitre": ("metric", "volume", 1), "millilitres": ("metric", "volume", 1),
    "l": ("metric", "volume", 1000), "liter": ("metric", "volume", 1000), "liters": ("metric", "volume", 1000),
    "litre": ("metric", "volume", 1000), "litres": ("metric", "volume", 1000),
    "cl": ("metric", "volume", 10), "centiliter": ("metric", "volume", 10),
    "centiliters": ("metric", "volume", 10), "centilitre": ("metric", "volume", 10), "centilitres": ("metric", "volume", 10),
    "dl": ("metric", "volume", 100), "deciliter": ("metric", "volume", 100), "deciliters": ("metric", "volume", 100),
    "decilitre": ("metric", "volume", 100), "decilitres": ("metric", "volume", 100),
    "oz": ("imperial", "mass", 28.349523125), "ounce": ("imperial", "mass", 28.349523125), "ounces": ("imperial", "mass", 28.349523125),
    "lb": ("imperial", "mass", 453.59237), "lbs": ("imperial", "mass", 453.59237),
    "pound": ("imperial", "mass", 453.59237), "pounds": ("imperial", "mass", 453.59237),
    "fl oz": ("imperial", "volume", 29.5735295625), "fl. oz": ("imperial", "volume", 29.5735295625),
    "fluid ounce": ("imperial", "volume", 29.5735295625), "fluid ounces": ("imperial", "volume", 29.5735295625),
    "cup": ("imperial", "volume", 236.5882365), "cups": ("imperial", "volume", 236.5882365),
    **{key: ("imperial", "volume", 14.78676478125) for key in ("tbsp", "tablespoon", "tablespoons", "eetlepel", "eetlepels", "el")},
    **{key: ("imperial", "volume", 4.92892159375) for key in ("tsp", "teaspoon", "teaspoons", "theelepel", "theelepels", "tl")},
    **{key: ("imperial", "volume", 473.176473) for key in ("pint", "pints", "pt")},
    **{key: ("imperial", "volume", 946.352946) for key in ("quart", "quarts", "qt")},
    **{key: ("imperial", "volume", 3785.411784) for key in ("gallon", "gallons", "gal")},
}


def convert_ingredient(ingredient: dict, system: str) -> dict:
    """Return a converted copy, preserving unrecognised units and metadata."""
    unit = _UNITS.get(str(ingredient.get("unit") or "").strip().lower().removesuffix("."))
    if not unit or unit[0] == system:
        return dict(ingredient)
    _, dimension, factor = unit
    if system == "imperial":
        target, divisor = ("oz", 28.349523125) if dimension == "mass" else ("fl oz", 29.5735295625)
    else:
        target, divisor = ("g", 1) if dimension == "mass" else ("ml", 1)
    return {**ingredient, "amount": float(ingredient.get("amount", 0)) * factor / divisor, "unit": target}
