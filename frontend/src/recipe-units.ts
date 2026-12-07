import type { Item } from "./helpers";

type Unit = { aliases: string[]; system: "metric" | "imperial"; dimension: "mass" | "volume"; factor: number };
const units: Unit[] = [
  { aliases: ["g", "gr", "gram", "grams", "gramme", "grammes"], system: "metric", dimension: "mass", factor: 1 },
  { aliases: ["kg", "kilogram", "kilograms", "kilogramme", "kilogrammes", "kilo"], system: "metric", dimension: "mass", factor: 1000 },
  { aliases: ["mg", "milligram", "milligrams"], system: "metric", dimension: "mass", factor: .001 },
  { aliases: ["ml", "milliliter", "milliliters", "millilitre", "millilitres"], system: "metric", dimension: "volume", factor: 1 },
  { aliases: ["l", "liter", "liters", "litre", "litres"], system: "metric", dimension: "volume", factor: 1000 },
  { aliases: ["cl", "centiliter", "centiliters", "centilitre", "centilitres"], system: "metric", dimension: "volume", factor: 10 },
  { aliases: ["dl", "deciliter", "deciliters", "decilitre", "decilitres"], system: "metric", dimension: "volume", factor: 100 },
  { aliases: ["oz", "ounce", "ounces"], system: "imperial", dimension: "mass", factor: 28.349523125 },
  { aliases: ["lb", "lbs", "pound", "pounds"], system: "imperial", dimension: "mass", factor: 453.59237 },
  { aliases: ["fl oz", "fl. oz", "fluid ounce", "fluid ounces"], system: "imperial", dimension: "volume", factor: 29.5735295625 },
  { aliases: ["cup", "cups"], system: "imperial", dimension: "volume", factor: 236.5882365 },
  { aliases: ["tbsp", "tablespoon", "tablespoons", "eetlepel", "eetlepels", "el"], system: "imperial", dimension: "volume", factor: 14.78676478125 },
  { aliases: ["tsp", "teaspoon", "teaspoons", "theelepel", "theelepels", "tl"], system: "imperial", dimension: "volume", factor: 4.92892159375 },
  { aliases: ["pint", "pints", "pt"], system: "imperial", dimension: "volume", factor: 473.176473 },
  { aliases: ["quart", "quarts", "qt"], system: "imperial", dimension: "volume", factor: 946.352946 },
  { aliases: ["gallon", "gallons", "gal"], system: "imperial", dimension: "volume", factor: 3785.411784 },
];
const findUnit = (name: string) => units.find(unit => unit.aliases.includes(name.toLowerCase().replace(/\.$/, "")));

export function convertIngredient(ingredient: Item, system: string): Item {
  const unit = findUnit(String(ingredient.unit || "").trim());
  if (!unit || unit.system === system || !Number.isFinite(Number(ingredient.amount))) return { ...ingredient };
  const target = system === "imperial"
    ? unit.dimension === "mass" ? { name: "oz", factor: 28.349523125 } : { name: "fl oz", factor: 29.5735295625 }
    : unit.dimension === "mass" ? { name: "g", factor: 1 } : { name: "ml", factor: 1 };
  return { ...ingredient, amount: Number(ingredient.amount) * unit.factor / target.factor, unit: target.name };
}

const fractions: Record<string, number> = { "¼": .25, "½": .5, "¾": .75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": .125, "⅜": .375, "⅝": .625, "⅞": .875 };
const quantityPattern = /^(\d+(?:[.,]\d+)?(?:\s+\d+\/\d+|\/\d+|\s*[¼½¾⅓⅔⅛⅜⅝⅞])?|[¼½¾⅓⅔⅛⅜⅝⅞])(?=\s|[a-zA-Z]|$)\s*/;
function quantity(value: string) {
  const mixed = value.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed && Number(mixed[3])) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const simple = value.match(/^(\d+)\/(\d+)$/);
  if (simple && Number(simple[2])) return Number(simple[1]) / Number(simple[2]);
  const symbol = value.match(/^(\d+)?\s*([¼½¾⅓⅔⅛⅜⅝⅞])$/);
  if (symbol) return Number(symbol[1] || 0) + fractions[symbol[2]];
  return Number(value.replace(",", "."));
}

export function parseImportedIngredients(lines: string[], system: string): Item[] {
  const aliases = [...units.flatMap(unit => unit.aliases), "x", "st", "stuk", "stuks", "piece", "pieces", "can", "cans", "blik", "blikken", "clove", "cloves", "teen", "tenen", "teentje", "teentjes", "slice", "slices", "plak", "plakken", "pinch", "pinches", "snuf", "snufje", "snufjes", "bunch", "bunches", "bos", "bosje", "bosjes", "package", "packages", "pack", "packs", "pak", "pakken"]
    .sort((a, b) => b.length - a.length);
  return lines.map(line => {
    const text = line.trim(), match = text.match(quantityPattern);
    if (!match) return { amount: 1, unit: "", name: text };
    const amount = quantity(match[1]), rest = text.slice(match[0].length).trim();
    if (!Number.isFinite(amount) || !rest || /^(?:[\/\-–—]|to\b|tot\b)\s*\d/i.test(rest)) return { amount: 1, unit: "", name: text };
    const lower = rest.toLowerCase();
    const alias = aliases.find(value => lower.startsWith(value) && (lower.length === value.length || /^[\s.]/.test(lower.slice(value.length))));
    const unit = alias ? rest.slice(0, alias.length) : "";
    const name = alias ? rest.slice(alias.length).replace(/^\.?\s*/, "") : rest;
    if (!name) return { amount: 1, unit: "", name: text };
    return convertIngredient({ amount, unit, name }, system);
  }).filter(item => item.name);
}
