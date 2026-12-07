import "../../custom_components/family_organizer/panel/family-organizer-panel.js";

const today = new Date();
const day = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
const initial = {
  people: { items: [
    { id: "alex", name: "Alex Morgan", initials: "AM", color: "#4f7a9c", role: "parent_admin", user_id: "demo", permissions: {} },
    { id: "jamie", name: "Jamie Morgan", initials: "JM", color: "#9a6187", role: "parent", permissions: {} },
    { id: "riley", name: "Riley Morgan", initials: "RM", color: "#378265", role: "child", permissions: {} },
  ] },
  calendar: { items: [
    { id: "school", title: "School drop-off", start: `${day}T08:30:00`, end: `${day}T09:00:00`, person_ids: ["alex", "riley"], shared: true, recurrence: "FREQ=WEEKLY", location: "School entrance" },
    { id: "dinner", title: "Dinner with grandparents", start: `${day}T18:00:00`, end: `${day}T19:30:00`, person_ids: ["jamie", "riley"], shared: true, description: "Bring something to share." },
  ], sources: [] },
  groceries: { lists: [{ id: "default", name: "Weekly groceries", store: "Market" }, { id: "pantry", name: "Pantry", store: "" }], items: [
    { id: "milk", name: "Oat milk", quantity: 2, unit: "cartons", list_id: "default", assignee_id: "alex", creator_id: "jamie", checked: false },
    { id: "apples", name: "Apples", quantity: 6, unit: "x", list_id: "default", checked: true, creator_id: "alex" },
  ], meal_slots: [] },
  chores: { items: [{ id: "plants", title: "Water the plants", points: 5, schedule: "daily", created: day, assignee_ids: ["riley"], rotation_index: 0 }], completions: [] },
  recipes: { items: [{ id: "pasta", title: "Weeknight tomato pasta", tags: ["quick", "vegetarian"], servings: 4, prep_time: 10, cook_time: 20, category_ids: ["favorites"], ingredients: [{ amount: 2, unit: "cups", name: "pasta" }, { amount: .5, unit: "tsp", name: "salt" }], steps: ["Bring a pot of salted water to the boil.", "Cook the pasta and toss with tomato sauce."] }], categories: [{ id: "favorites", name: "Family favorites", parent_id: null }] },
  settings: { theme: "light", overview_position: "right", overview_collapsed: false, week_start: "monday", time_format: "24", default_calendar_view: "month", default_grocery_list_id: "default", meal_slots: ["breakfast", "lunch", "dinner"], competition_default: "week", language: "en", stores: ["Market", "Farm stand"], sync_interval: 30 },
};
const panel = document.querySelector("family-organizer-panel");
let data, requests, failNext;
function reset() {
  data = structuredClone(initial); requests = []; failNext = false;
}
reset();
panel.hass = {
  user: { id: "demo", is_admin: true }, locale: { language: "en" }, themes: { darkMode: false },
  connection: { subscribeMessage: async () => () => {} },
  callWS: async message => {
    requests.push(structuredClone(message));
    if (failNext && !["family_organizer/list", "family_organizer/subscribe"].includes(message.type)) { failNext = false; throw new Error("Test save rejected"); }
    const { resource, collection = "items" } = message;
    if (message.type === "family_organizer/list") return structuredClone(data[resource]);
    if (message.type === "family_organizer/settings") { Object.assign(data.settings, message.settings); return structuredClone(data.settings); }
    if (message.type === "family_organizer/create") {
      const item = { ...message.item, id: `test-${requests.length}`, creator_id: "alex" };
      data[resource][collection] ||= []; data[resource][collection].push(item); return structuredClone(item);
    }
    if (message.type === "family_organizer/update") {
      const item = data[resource][collection].find(item => item.id === message.item_id);
      Object.assign(item, message.item); return structuredClone(item);
    }
    if (message.type === "family_organizer/delete") {
      data[resource][collection] = data[resource][collection].filter(item => item.id !== message.item_id); return {};
    }
    if (message.type === "family_organizer/clear_checked_groceries") {
      data.groceries.items = data.groceries.items.filter(item => item.list_id !== message.list_id || !item.checked); return {};
    }
    if (message.type === "family_organizer/complete_chore") {
      data.chores.completions.push({ id: `test-${requests.length}`, chore_id: message.chore_id, person_id: message.person_id || "alex", points: data.chores.items.find(c => c.id === message.chore_id).points, completed_at: new Date().toISOString() }); return {};
    }
    if (message.type === "family_organizer/adjust_points") {
      data.chores.completions.push({ id: `test-${requests.length}`, person_id: message.person_id, points: message.points, note: message.note, adjustment: true, completed_at: new Date().toISOString() }); return {};
    }
    if (message.type === "family_organizer/recipe_to_groceries") return [];
    if (message.type === "family_organizer/import_recipe") return { title: "Imported cake", servings: 4, ingredient_lines: ["1 1/2 ounces flour", "250ml milk", "2 large eggs"], steps: ["Mix"] };
    throw new Error(`Unexpected command ${message.type}`);
  },
};

const assert = (condition, message) => { if (!condition) throw new Error(message); };
const pause = () => new Promise(resolve => setTimeout(resolve, 15));
async function settled() {
  for (let i = 0; i < 100; i++) { await panel.updateComplete; await pause(); if (!panel.saving && !panel.loading) return; }
  throw new Error("Panel did not settle");
}
const root = () => panel.shadowRoot;
const query = selector => root().querySelector(selector);
function button(text, scope = root()) {
  const match = [...scope.querySelectorAll("button")].find(element => element.textContent.trim() === text);
  assert(match, `Button not found: ${text}`); return match;
}
async function click(element) { element.click(); await settled(); }
async function go(page) {
  const navigation = innerWidth < 700 ? ".mobile-nav" : ".sidebar nav";
  const label = {
    calendar: ["Calendar", "Agenda"],
    groceries: ["Shopping", "Boodschappen"],
    chores: ["Chores", "Klussen"],
    recipes: ["Meals", "Maaltijden"],
    settings: ["Settings", "Instellingen"],
  }[page];
  await click([...root().querySelectorAll(`${navigation} button`)].find(element => label.some(value => element.textContent.trim().endsWith(value))));
  assert(document.documentElement.scrollWidth <= innerWidth, `${page} must not overflow the viewport`);
}
async function open(kind, fields = {}) {
  await click(query(".quick-add"));
  const title = { event: "Calendar event", grocery: "Grocery item", meal: "Planned meal", chore: "Family chore", recipe: "Favorite recipe" }[kind];
  const entry = [...query("dialog").querySelectorAll(".quick-menu button")].find(element => element.querySelector("strong").textContent === title);
  await click(entry);
  fill(fields);
}
function fill(fields) {
  for (const [name, value] of Object.entries(fields)) {
    const input = query(`dialog [name="${name}"]`);
    assert(input, `Field not found: ${name}`);
    if (input.type === "checkbox") input.checked = value; else input.value = String(value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
}
async function submit() {
  const form = query("dialog form");
  assert(form.checkValidity(), "Dialog form must be valid");
  form.requestSubmit(); await settled();
}
async function close() { const dialog = query("dialog"); if (dialog) await click(dialog.querySelector('[aria-label="Close dialog"]')); }

window.runGroceryTests = async () => {
  reset(); await panel.load(); await settled(); await close();
  panel.navigate("lists"); await settled();
  const card = name => [...root().querySelectorAll(".list-card")].find(element => element.querySelector("h3").textContent === name);
  const defaultCard = () => card("Weekly groceries"), pantryCard = () => card("Pantry");
  await click(button("+ Add", pantryCard()));
  assert([...query("dialog form").querySelectorAll("input,select,textarea")].map(input => input.name).join(",") === "name,quantity", "Shopping editor must contain only name and quantity");
  fill({ name: "Bread", quantity: 3 }); await submit();
  assert(data.groceries.items.some(item => item.name === "Bread" && item.list_id === "pantry" && item.quantity === 3), "Item must be saved to the originating list");
  await click(pantryCard().querySelector('[aria-label="Increase Bread"]'));
  assert(data.groceries.items.find(item => item.name === "Bread").quantity === 4, "Quantity stepper must work");
  await click(defaultCard().querySelector('[aria-label="Edit Oat milk"]'));
  fill({ name: "Oat milk", quantity: 3 }); await submit();
  assert(data.groceries.items.find(item => item.id === "milk").unit === "cartons" && data.groceries.items.find(item => item.id === "milk").assignee_id === "alex", "Editing must preserve existing metadata");
  const initialOrder = [...defaultCard().querySelectorAll(".list-item-row label span")].map(element => element.textContent).join(",");
  await click(defaultCard().querySelector('[aria-label="Mark Oat milk bought"]'));
  assert(data.groceries.items.find(item => item.id === "milk").checked && data.groceries.items.find(item => item.id === "apples").checked, "Only clicked item should change");
  assert(defaultCard().querySelector(".list-item-row.checked label span").textContent === "Oat milk", "Checked item stays struck through in place");
  assert([...defaultCard().querySelectorAll(".list-item-row label span")].map(element => element.textContent).join(",") === initialOrder, "Checking must not reorder items");
  await click(defaultCard().querySelector('[aria-label="Mark Oat milk to buy"]'));
  assert(!data.groceries.items.find(item => item.id === "milk").checked, "Second click must uncheck item");
  failNext = true; await click(defaultCard().querySelector('[aria-label="Mark Oat milk bought"]'));
  assert(!defaultCard().querySelector('[aria-label="Mark Oat milk bought"]').checked && !data.groceries.items.find(item => item.id === "milk").checked, "Failed update must restore checkbox");
  await click(pantryCard().querySelector('[aria-label="Mark Bread bought"]'));
  const filter = query('.lists-toolbar select'); filter.value = "alex"; filter.dispatchEvent(new Event("change", { bubbles: true })); await settled();
  failNext = true; await click(defaultCard().querySelector('[aria-label="Remove checked items: Weekly groceries"]'));
  assert(data.groceries.items.some(item => item.id === "apples") && query('.error').textContent.includes('Test save rejected'), "Failed removal must report the error without deleting items");
  await click(defaultCard().querySelector('[aria-label="Remove checked items: Weekly groceries"]'));
  assert(!data.groceries.items.some(item => item.id === "apples") && data.groceries.items.some(item => item.id === "milk") && data.groceries.items.some(item => item.name === "Bread"), "Removal must delete even filtered checked items only from the chosen list");
  await panel.load(); await settled();
  assert(!data.groceries.items.some(item => item.id === "apples") && !defaultCard().querySelector(".list-card-done"), "Removed items must stay removed and shopping lists must not retain a completed section");
  filter.value = ""; filter.dispatchEvent(new Event("change", { bubbles: true })); await settled();
  return true;
};

window.runRecipeUnitsTests = async () => {
  reset(); await panel.load(); await settled(); await close();
  panel.openEditor("preferences", data.settings); await settled();
  fill({ recipe_unit_system: "imperial" }); await submit();
  assert(data.settings.recipe_unit_system === "imperial", "Settings must persist the unit system");
  panel.navigate("recipes", "pasta"); await settled();
  const parts = () => [...root().querySelectorAll(".ingredient-row .ingredient-parts")];
  assert(parts()[0].children.length === 3 && parts()[0].children[1].textContent === "cups", "Ingredient fields must be distinct");
  await click(query('[aria-label="Increase servings"]'));
  assert(parts()[0].children[0].textContent === "2½", "Increasing servings must scale ingredient quantities");
  await click(button("Edit recipe"));
  assert(query(".ingredient-edit-row").querySelectorAll("input").length === 3, "Editor needs three separate fields");
  await submit();
  assert(data.recipes.items[0].ingredients[0].amount === 2 && data.recipes.items[0].ingredients[0].unit === "cups", "No-op edit preserves ingredient values");
  panel.openEditor("recipe-import", {}); await settled(); fill({ url: "https://example.com/recipe" }); await submit();
  let rows = [...root().querySelectorAll(".ingredient-edit-row")];
  assert(query("dialog").scrollWidth <= query("dialog").clientWidth, "Ingredient editor must fit in the dialog");
  assert(rows.length === 3 && rows[0].querySelectorAll("input")[1].value === "ounces", "Import must recognize ounces");
  assert(rows[1].querySelectorAll("input")[1].value === "fl oz" && Math.abs(Number(rows[1].querySelectorAll("input")[0].value) - 8.4535) < .001, "Import must convert milliliters to fluid ounces");
  assert(rows[2].querySelectorAll("input")[2].value === "large eggs" && rows[2].querySelectorAll("input")[1].value === "", "Unknown unit must remain part of the name");
  await click(button("+ Add ingredient", query("dialog")));
  rows = [...root().querySelectorAll(".ingredient-edit-row")];
  const added = rows[3].querySelectorAll("input"); added[0].value = "2"; added[1].value = "g"; added[2].value = "salt"; added.forEach(input => input.dispatchEvent(new Event("input", { bubbles: true })));
  await click(rows[2].querySelector("button")); await submit();
  const recipe = data.recipes.items.find(item => item.title === "Imported cake");
  assert(recipe.ingredients.length === 3 && recipe.ingredients[2].name === "salt" && recipe.ingredients[2].amount === 2, "Adding and removing ingredient rows must save the right data");
  panel.openEditor("preferences", data.settings); await settled(); fill({ recipe_unit_system: "metric" }); await submit();
  panel.navigate("recipes", recipe.id); await settled();
  assert(parts()[0].children[1].textContent === "g" && Math.abs(parseFloat(parts()[0].children[0].textContent) - 42.524) < .01, "Changing settings must convert existing recipes");
  await click(button("Edit recipe")); await submit();
  assert(data.recipes.items.find(item => item.id === recipe.id).ingredients[0].unit === "ounces", "No-op edit must not rewrite source units");
  await click(button("Edit recipe"));
  const quantity = query(".ingredient-edit-row input"); quantity.value = "50"; quantity.dispatchEvent(new Event("input", { bubbles: true })); await submit();
  assert(data.recipes.items.find(item => item.id === recipe.id).ingredients[0].amount === 50 && data.recipes.items.find(item => item.id === recipe.id).ingredients[0].unit === "g", "Edited quantity and unit must persist");
  const servings = query(".serving-control input"); servings.value = "8"; servings.dispatchEvent(new Event("change", { bubbles: true })); await settled();
  assert(parts()[0].children[0].textContent === "100", "Edited ingredients must scale with servings");
  return true;
};

window.runInteractionTests = async () => {
  const passed = [];
  const check = async (name, work) => { await work(); passed.push(name); document.querySelector("#results").textContent = `${passed.length} passed`; };
  try {
    reset(); await panel.load(); await settled(); await close(); await go("calendar");
    await check("Month grid, localized headings, agenda and family filters", async () => {
      assert(query(".month-grid").children.length === 42, "Expected complete month grid");
      if (innerWidth < 700) assert(getComputedStyle(query(".mobile-nav")).display === "grid", "Mobile navigation must be visible");
      const menuEvents = [];
      const menuListener = event => menuEvents.push({ bubbles: event.bubbles, composed: event.composed });
      document.addEventListener("hass-toggle-menu", menuListener);
      await click(query(innerWidth < 700 ? ".mobile-nav .ha-shell-menu" : ".sidebar-ha-menu"));
      document.removeEventListener("hass-toggle-menu", menuListener);
      assert(menuEvents.length === 1 && menuEvents[0].bubbles && menuEvents[0].composed, "HA menu control must dispatch the supported event beyond the shadow root");
      if (innerWidth < 700) {
        const targets = [...root().querySelectorAll("button,input,select,textarea")].filter(element => element.getClientRects().length && !element.classList.contains("event-chip"));
        for (const target of targets) assert(target.getBoundingClientRect().height >= 44 && target.getBoundingClientRect().width >= 44, `Touch target below 44px: ${target.getAttribute("aria-label") || target.textContent}`);
        assert(getComputedStyle(query(".date-add")).display !== "none" && getComputedStyle(query(".date-add")).opacity === "1", "Date-add must remain visible on touch");
      }
      assert(query(".weekday-row").textContent.includes("Mon"), "Expected localized Monday");
      assert(query(".agenda").textContent.includes("School drop-off"), "Expected selected day agenda");
      await click([...root().querySelectorAll(".family-filters button")].find(b => b.textContent.includes("Jamie")));
      assert(!query(".agenda").textContent.includes("School drop-off"), "Person filter must hide unrelated events");
      await click(button("Everyone"));
      const previous = new Date(`${day}T12:00:00`), next = new Date(previous);
      previous.setDate(previous.getDate() - 1); next.setDate(next.getDate() + 1);
      const localDay = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      data.calendar.items.push(
        { id: "overnight", title: "Overnight fixture event", start: `${localDay(previous)}T23:00:00`, end: `${day}T01:00:00`, person_ids: ["alex"] },
        { id: "all-day", title: "All-day fixture event", start: day, end: localDay(next), all_day: true, person_ids: ["alex"] },
        { id: "advanced", title: "Advanced monthly fixture", start: "2020-01-01T09:00:00", end: "2020-01-01T10:00:00", recurrence: "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1", person_ids: ["alex"] },
      );
      await panel.load(); await settled();
      assert(query(".agenda").textContent.includes("Overnight fixture event") && query(".agenda").textContent.includes("All-day fixture event"), "Overnight and all-day events must appear in the selected agenda");
      assert(query(".recurrence-warning").textContent.includes("BYSETPOS=-1"), "Advanced rules must warn even when their original event is outside the current period");
      assert(![...root().querySelectorAll(".event-chip")].some(chip => chip.textContent.includes("Advanced monthly fixture")), "Unsupported recurrence must not fabricate events");
      data.settings.default_grocery_list_id = "pantry";
      const freshPanel = document.createElement("family-organizer-panel");
      freshPanel.style.display = "none"; document.body.append(freshPanel); freshPanel.hass = panel._hass;
      for (let i = 0; i < 100 && freshPanel.loading; i++) { await freshPanel.updateComplete; await pause(); }
      assert(freshPanel.listId === "pantry", "Initial load must use a custom saved grocery default even if default list exists");
      freshPanel.remove(); data.settings.default_grocery_list_id = "default";
    });
    await check("Create repeating event, focus entry/return, detail, edit and duplicate", async () => {
      const trigger = query(".quick-add"); trigger.focus();
      await open("event", { title: "Test family picnic", recurrence: "FREQ=WEEKLY", day, end_day: day, start: "12:00", end: "13:00", location: "Park" });
      assert(query("dialog").open, "Native modal must be open");
      assert(root().activeElement.name === "title", "Event title should receive focus");
      await submit();
      assert(!query("dialog"), "Successful save must close modal");
      assert(root().activeElement === trigger, "Focus must return to quick-add");
      assert(data.calendar.items.some(e => e.title === "Test family picnic"), "Event must persist");
      await click([...root().querySelectorAll(".event-chip")].find(b => b.textContent.includes("Test family picnic")));
      await click(button("Edit series", query("dialog")));
      fill({ title: "Updated picnic" }); await submit();
      assert(data.calendar.items.some(e => e.title === "Updated picnic"), "Edit must update series");
      const editRequest = requests.findLast(r => r.type === "family_organizer/update" && r.resource === "calendar");
      assert(!["occurrence_start", "occurrence_end", "unsupported_recurrence", "recurrence_id"].some(key => key in editRequest.item), "Calendar edits must not persist occurrence presentation or detached import fields");
      await click([...root().querySelectorAll(".event-chip")].find(b => b.textContent.includes("Updated picnic")));
      await click(button("Duplicate", query("dialog"))); await submit();
      assert(data.calendar.items.some(e => e.title === "Updated picnic (copy)"), "Duplicate must create new record");
      assert(new Set(data.calendar.items.map(e => e.id)).size === data.calendar.items.length, "Duplicate IDs must remain unique");
      const duplicateRequest = requests.findLast(r => r.type === "family_organizer/create" && r.resource === "calendar");
      assert(Object.keys(duplicateRequest.item).every(key => ["title", "start", "end", "all_day", "person_ids", "description", "location", "recurrence", "shared", "reminder_minutes"].includes(key)), "Duplicate request must contain only editable backend fields");
    });
    await check("Calendar week/day views and precise navigation", async () => {
      await click(button("Week"));
      assert(root().querySelectorAll(".time-column").length === 7, "Week needs seven time columns");
      assert(query(".all-day-row").textContent.includes("All-day fixture event"), "Week view must show all-day events");
      assert(query(".time-body").textContent.includes("Overnight fixture event"), "Week view must show overnight events");
      await click(button("Day"));
      assert(root().querySelectorAll(".time-column").length === 1, "Day needs one time column");
      assert(query(".all-day-row").textContent.includes("All-day fixture event"), "Day view must show all-day events");
      assert(query(".time-body").textContent.includes("Overnight fixture event"), "Day view must show incoming overnight events");
      const prior = panel.selectedDay;
      await click(query('[aria-label="Next period"]'));
      assert(panel.selectedDay !== prior, "Next day must navigate");
      await click(button("Today")); await click(button("Month"));
    });
    await check("Failed save retains dialog and draft; retry persists grocery item", async () => {
      await go("groceries");
      await open("grocery", { name: "Test oranges", quantity: "3", unit: "x", list_id: "default" });
      failNext = true; await submit();
      assert(query("dialog").open && query("dialog .error").textContent.includes("Test save rejected"), "Failure must be visible in open dialog");
      assert(query('dialog [name="name"]').value === "Test oranges", "Draft must survive failure");
      await submit();
      assert(data.groceries.items.some(i => i.name === "Test oranges"), "Retry must persist item");
      const checkbox = query('[aria-label="Mark Test oranges bought"]');
      await click(checkbox);
      assert(data.groceries.items.find(i => i.name === "Test oranges").checked, "Bought toggle must persist");
    });
    await check("Seven-day planner saves recipe slots and prevents duplicate slots", async () => {
      assert(root().querySelectorAll(".meal-day").length === 7, "Planner needs seven days");
      await open("meal", { day, slot: "dinner", recipe_id: "pasta", servings: 4 }); await submit();
      assert(data.groceries.meal_slots.some(m => m.recipe_id === "pasta" && m.day === day), "Meal must persist");
      await open("meal", { day, slot: "dinner", recipe_id: "pasta", servings: 4 }); await submit();
      assert(query("dialog .error").textContent.includes("already planned"), "Occupied slots must not silently duplicate");
      await close();
    });
    await check("Recipe detail, decimal scaling, per-ingredient routing and recipe parsing", async () => {
      await go("recipes"); await click(query(".recipe-card"));
      assert(query(".method-panel").textContent.includes("Bring a pot"), "Recipe detail needs instructions");
      data.recipes.items[0].ingredients.push({ amount: 2, unit: "", name: "ripe tomatoes", category: "Produce", store: "Market", notes: "Juicy", selected: false, id: "tomato-ingredient" });
      const originalIngredients = structuredClone(data.recipes.items[0].ingredients);
      await panel.load(); await settled();
      await click(button("Edit recipe")); await submit();
      assert(JSON.stringify(data.recipes.items[0].ingredients) === JSON.stringify(originalIngredients), "No-op recipe edit must preserve blank units and every ingredient metadata field");
      const servings = query('.serving-control input'); servings.value = "2"; servings.dispatchEvent(new Event("change")); await settled();
      const select = query(".ingredient-row select"); select.value = "pantry"; select.dispatchEvent(new Event("change")); await settled();
      await click(button("+ Add selected to groceries"));
      const request = requests.findLast(r => r.type === "family_organizer/recipe_to_groceries");
      assert(request.servings === 2 && request.routes["0"] === "pantry", "Scaling and routing must reach existing API");
      await click(button("← All recipes"));
      await open("recipe", { title: "Test pancakes", steps: "Mix.\nCook." });
      for (const values of [["1", "cup", "flour"], ["2", "x", "eggs"]]) {
        await click(button("+ Add ingredient", query("dialog")));
        [...root().querySelectorAll(".ingredient-edit-row")].at(-1).querySelectorAll("input").forEach((input, index) => { input.value = values[index]; input.dispatchEvent(new Event("input", { bubbles: true })); });
      }
      await submit();
      const recipe = data.recipes.items.find(r => r.title === "Test pancakes");
      assert(recipe.ingredients.length === 2 && recipe.steps.length === 2, "Recipe ingredient rows and steps must persist");

      for (let i = 1; i <= 11; i++) data.recipes.items.push({ id: `extra-${i}`, title: `Extra recipe ${String(i).padStart(2, "0")}`, servings: 2, prep_time: 5, cook_time: 5, category_ids: i % 2 ? ["favorites"] : [], ingredients: [{ amount: 1, unit: "", name: "egg" }], steps: ["Cook it."] });
      await panel.load(); await settled(); await go("recipes");
      const cards = [...root().querySelectorAll(".recipe-card h3")].map(heading => heading.textContent);
      assert(cards.length === 10 && cards[0] === "Extra recipe 11" && cards[9] === "Extra recipe 02", "Recipes page must show only the ten most recently added recipes, newest first");
      assert(query(".recipe-book-teaser").textContent.includes("3 more recipes"), "Older recipes must be pointed to the recipe book");
      const search = query('.recipe-toolbar input[type="search"]');
      search.value = "tomato"; search.dispatchEvent(new Event("input")); await settled();
      assert(root().querySelectorAll(".recipe-card").length === 1 && !query(".recipe-book-teaser"), "Search must still reach recipes outside the latest ten");
      search.value = ""; search.dispatchEvent(new Event("input")); await settled();

      const single = innerWidth <= 900, position = () => query(".book-position").textContent;
      const next = () => click(button("Next →", query(".book-nav")));
      const entry = text => [...root().querySelectorAll(".book-index-entry")].find(element => element.textContent.includes(text));
      await click(query(".book-button"));
      assert(location.hash === "#fo/recipes/book" && query(".book"), "Recipe book must open on its own route");
      assert(root().querySelectorAll(".book-page").length === (single ? 1 : 2), "Wide screens show a two-page spread, narrow screens one page");
      assert(button("← Previous", query(".book-nav")).disabled, "The cover has no previous page");
      if (single) await next();
      assert(entry("Family favorites") && entry("Other recipes"), "Book contents must list every category chapter and the uncategorized recipes");
      await click(entry("Family favorites"));
      assert(query(".book-chapter h2").textContent === "Family favorites", "A contents entry must open its chapter");
      if (single) await next();
      assert(!entry("Extra recipe 02") && entry("Extra recipe 01"), "A chapter lists only the recipes of its category");
      await click(entry("Weeknight tomato pasta"));
      assert(query(".book-page h2").textContent === "Weeknight tomato pasta" && query(".book-ingredients").textContent.includes("pasta"), "A recipe page shows its ingredients");
      if (single) await next();
      assert(query(".book-steps").textContent.includes("Bring a pot"), "The facing page shows the method");
      const bookmark = position();
      await click(button("Open recipe →"));
      assert(query(".method-panel") && location.hash === "#fo/recipes/pasta", "The book must link to the full recipe");
      await click(button("← Recipe book"));
      assert(position() === bookmark && query(".book-steps"), "Returning from a recipe must reopen the book on the same page");
      query(".book").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); await settled();
      assert(position() !== bookmark, "Arrow keys must turn the page");
      query(".book").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })); await settled();
      assert(position() === bookmark, "Arrow keys must turn the page back");
      assert(document.documentElement.scrollWidth <= innerWidth, "The recipe book must not overflow the viewport");
      await click(button("← Back to recipes"));
      assert(query(".recipe-grid") && location.hash === "#fo/recipes", "Leaving the book returns to the recipes page");
    });
    await check("Chore completion, leaderboard and point adjustments", async () => {
      data.chores.items[0].icon = "mdi:watering-can";
      await panel.load(); await settled(); await go("chores");
      assert(query(".chore-card ha-icon").icon === "mdi:watering-can", "Configured MDI icon must reach the HA icon property");
      if (!customElements.get("ha-icon")) {
        assert(getComputedStyle(query(".chore-icon-fallback")).display !== "none", "Unregistered fixture icon must have a visible fallback");
        customElements.define("ha-icon", class extends HTMLElement { connectedCallback() { this.textContent = "✓"; } });
      }
      assert(getComputedStyle(query(".chore-icon-fallback")).display === "none", "Registered HA icon must replace the fixture fallback");
      await click(button("Complete"));
      assert(data.chores.completions.some(c => c.chore_id === "plants"), "Chore must record completion");
      assert(query(".leaderboard").textContent.includes("5"), "Leaderboard must update");
      await click(button("+ Adjust points"));
      fill({ person_id: "alex", points: "7", note: "Helping out" }); await submit();
      assert(data.chores.completions.some(c => c.adjustment && c.points === 7), "Manual points must persist");
    });
    await check("All display preferences, appearance and per-person permission overrides", async () => {
      await go("settings"); await click(button("+ Edit preferences"));
      fill({ week_start: "sunday", time_format: "12", language: "de", sync_interval: 45, theme: "dark" }); await submit();
      assert(data.settings.week_start === "sunday" && data.settings.sync_interval === 45, "Settings must persist");
      assert(query(".app").dataset.theme === "dark", "Theme must update");
      await click(query(".person-card button"));
      fill({ name: "Alex Updated", manage_calendar_all: "deny" }); await submit();
      assert(data.people.items[0].permissions.manage_calendar_all === false, "Explicit permission deny must persist");
      await click(query(".theme-options button:nth-child(2)"));
    });
    await check("Accessible labels, no inline forms and safe delete confirmation", async () => {
      assert(root().querySelectorAll("main form").length === 0, "Create/edit forms belong in dialogs");
      await go("groceries");
      await click(query('[aria-label="Delete Test oranges"]'));
      assert(query("dialog").textContent.includes("Delete this item?"), "Delete must ask for confirmation");
      await submit();
      assert(!data.groceries.items.some(item => item.name === "Test oranges"), "Confirmed delete must persist");
    });
    await check("Child permissions restrict quick-add and own-event assignments", async () => {
      data.people.items[2].user_id = "child";
      panel.hass = { ...panel._hass, user: { id: "child", is_admin: false } };
      await panel.load(); await settled(); await go("calendar");
      await click(query(".quick-add"));
      assert(!query("dialog").textContent.includes("Family chore"), "Child must not be offered chore management");
      assert(query("dialog").textContent.includes("Favorite recipe"), "Child can manage recipes");
      await close();
      await open("event");
      assert(query("dialog").querySelectorAll('[name="person_ids"]').length === 1, "Own-calendar editor must only offer linked person");
      assert(query('dialog [name="person_ids"]').value === "riley", "Own events must assign the linked person");
      for (const input of query("dialog").querySelectorAll("input,select,textarea")) assert(input.closest("label") || input.labels?.length, `Missing label for ${input.name}`);
      await close();
      await go("settings");
      assert(!root().textContent.includes("+ Add a person"), "Child cannot manage people");
      panel.hass = { ...panel._hass, user: { id: "demo", is_admin: true } };
      await panel.load(); await settled();
      data.settings.current_user = { person_id: "riley", capabilities: Object.fromEntries(["manage_people", "manage_calendar_all", "manage_calendar_own", "manage_groceries", "manage_meal_plan", "manage_chores", "complete_own_chores", "complete_any_chore", "manage_recipes", "manage_settings", "manage_calendar_sync"].map(capability => [capability, false])) };
      await panel.load(); await settled();
      await click(query(".quick-add"));
      assert(query("dialog").textContent.includes("view-only account"), "Authoritative server capabilities must win over HA fallback");
      assert(panel.me.id === "riley", "Authoritative person ID must choose linked person");
      await close();
      delete data.settings.current_user;
      await panel.load(); await settled();
      location.hash = "fo/recipes/%E0%A4%A";
      await pause(); await settled();
      assert(panel.page === "recipes" && panel.recipeId === "", "Malformed recipe routes must recover to the cookbook");
    });
    window.testResult = { passed: passed.length, tests: passed, failed: 0 };
    document.querySelector("#results").textContent = `${passed.length} interaction tests passed`;
    return window.testResult;
  } catch (error) {
    window.testResult = { passed: passed.length, tests: passed, failed: 1, error: error.message, stack: error.stack };
    document.querySelector("#results").textContent = `FAILED after ${passed.length}: ${error.message}`;
    return window.testResult;
  }
};
document.querySelector("#run-tests").addEventListener("click", () => void window.runInteractionTests());
window.demoData = initial;
if (new URLSearchParams(location.search).has("run")) void window.runInteractionTests();
