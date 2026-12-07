import test from "node:test";
import assert from "node:assert/strict";
import { convertIngredient, parseImportedIngredients } from "../src/recipe-units.ts";

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < .00001, `${actual} != ${expected}`);

test("imports quantities, recognized units and ingredient names without guessing", () => {
  const parsed = parseImportedIngredients(["250g flour", "1,5 kg aardappelen", "1 1/2 ounces butter", "½ cup milk", "2 large eggs", "1 fl oz oil", "Fresh herbs", "1-2 cups flour", "2 1/4 tsp salt"], "metric");
  assert.deepEqual(parsed.map(item => item.name), ["flour", "aardappelen", "butter", "milk", "large eggs", "oil", "Fresh herbs", "1-2 cups flour", "salt"]);
  near(parsed[2].amount, 42.5242846875); assert.equal(parsed[2].unit, "g");
  near(parsed[3].amount, 118.29411825); assert.equal(parsed[3].unit, "ml");
  near(parsed[5].amount, 29.5735295625); assert.equal(parsed[5].unit, "ml");
  near(parsed[8].amount, 2.25 * 4.92892159375);
  assert.deepEqual(parsed[4], { amount: 2, unit: "", name: "large eggs" });
  assert.deepEqual(parseImportedIngredients(["2 teentjes knoflook", "1–2 blikken tomaten"], "metric"), [
    { amount: 2, unit: "teentjes", name: "knoflook" },
    { amount: 1, unit: "", name: "1–2 blikken tomaten" },
  ]);
});

test("converts mass and volume separately and retains metadata and unknown units", () => {
  const oz = convertIngredient({ amount: 100, unit: "gram", name: "sugar", id: "a" }, "imperial");
  near(oz.amount, 100 / 28.349523125); assert.equal(oz.unit, "oz"); assert.equal(oz.id, "a");
  const milk = convertIngredient({ amount: 1, unit: "liter", name: "milk" }, "imperial");
  near(milk.amount, 1000 / 29.5735295625); assert.equal(milk.unit, "fl oz");
  assert.deepEqual(convertIngredient({ amount: 3, unit: "pinches", name: "salt" }, "metric"), { amount: 3, unit: "pinches", name: "salt" });
  near(convertIngredient(oz, "metric").amount, 100);
});
