// @ts-nocheck
import test from "node:test";
import assert from "node:assert/strict";
import { aisleOf, byAisle } from "../src/aisles.ts";
import { activeAssignee, calendarDates, calendarPayload, choreCompletion, choreDue, choreForPerson, choreNotifyTime, choreStatus, DEFAULT_DAYPARTS, duplicateEvent, eventLayout, eventsOnDay, fraction, isAdminAccount, iso, latestRecipes, localeName, mergeIngredients, moveDate, nextBirthday, occurrences, organizerRoute, parseIngredients, presetCapability, recipeChapters, reminderLead, RECIPE_BOOK_ROUTE, resolveGroceryList, serializeIngredients, shift, unsupportedRecurrence, weekStartIndex } from "../src/helpers.ts";

test("only an administrator's own account skips the parent PIN", () => {
  const people = [{ id: "ma", role: "parent_admin", user_id: "u-ma" }, { id: "pa", role: "parent", user_id: "u-pa" }, { id: "kid", role: "child", user_id: "u-kid" },
    { id: "oma", role: "parent_admin", ha_user_id: "u-oma", permissions: { manage_settings: false } }];
  const skips = (id, is_admin = false, capability = "manage_settings") => isAdminAccount({ id, is_admin }, people, capability);
  assert.equal(skips("tablet", true), true);
  assert.equal(skips("u-ma"), true);
  assert.equal(skips("u-pa"), false);
  assert.equal(skips("u-kid"), false);
  assert.equal(skips("tablet"), false);
  assert.equal(skips("u-oma"), false); assert.equal(skips("u-oma", false, "manage_chores"), true);
  assert.equal(isAdminAccount(undefined, people, "manage_settings"), false);
});
test("month navigation clamps at month end and handles leap years", () => {
  assert.equal(moveDate("2024-01-31", "month", 1), "2024-02-29");
  assert.equal(moveDate("2025-01-31", "month", 1), "2025-02-28");
  assert.equal(moveDate("2025-12-31", "month", 1), "2026-01-31");
  assert.equal(moveDate("2026-03-01", "week", -1), "2026-02-22");
});
test("localized week starts and calendar grids remain contiguous", () => {
  assert.equal(weekStartIndex(undefined, "en-US"), 0);
  assert.equal(weekStartIndex(undefined, "de-DE"), 1);
  assert.equal(weekStartIndex("monday", "en-US"), 1);
  const dates = calendarDates("2026-02-01", "month", 1);
  assert.equal(dates.length, 42);
  assert.equal(dates[0], "2026-01-26");
  assert.equal(dates[41], "2026-03-08");
  assert.deepEqual(calendarDates("2026-02-01", "day"), ["2026-02-01"]);
  assert.equal(localeName("not_a_locale"), "en");
});
test("ingredient parsing uses real line breaks, decimals and fractions", () => {
  assert.deepEqual(parseIngredients("1 cup flour\n1/2 tsp salt\r\n2 x eggs\nFresh herbs"), [
    { amount: 1, unit: "cup", name: "flour" }, { amount: .5, unit: "tsp", name: "salt" },
    { amount: 2, unit: "x", name: "eggs" }, { amount: 1, unit: "", name: "Fresh herbs" },
  ]);
  assert.equal(fraction(1.2), "1.2");
  assert.equal(fraction(2.5), "2½");
  assert.equal(fraction(1 / 3), "⅓");
  assert.equal(fraction(0), "0");
});
test("all-day end is exclusive and spanning events appear each day", () => {
  const events = occurrences([{ id: "holiday", start: "2026-06-01", end: "2026-06-03", all_day: true }], "2026-06-01", "2026-06-07");
  assert.equal(eventsOnDay(events, "2026-06-01").length, 1);
  assert.equal(eventsOnDay(events, "2026-06-02").length, 1);
  assert.equal(eventsOnDay(events, "2026-06-03").length, 0);
  const overnight = occurrences([{ start: "2026-06-01T23:00:00", end: "2026-06-02T01:00:00" }], "2026-06-01", "2026-06-02");
  assert.equal(eventsOnDay(overnight, "2026-06-02").length, 1);
});
test("daily recurrence honors intervals, counts, exclusions and series IDs", () => {
  const events = occurrences([{ id: "series", start: "2026-06-01T10:00:00", end: "2026-06-01T11:00:00", recurrence: "FREQ=DAILY;INTERVAL=2;COUNT=4", exdates: ["2026-06-03"] }], "2026-06-01", "2026-06-30");
  assert.deepEqual(events.map(e => iso(new Date(e.occurrence_start))), ["2026-06-01", "2026-06-05", "2026-06-07"]);
  assert.ok(events.every(e => e.id === "series"));
});
test("weekly recurrence honors BYDAY and UNTIL", () => {
  const events = occurrences([{ start: "2026-06-01T10:00:00", end: "2026-06-01T11:00:00", recurrence: "FREQ=WEEKLY;BYDAY=MO,WE;UNTIL=20260610" }], "2026-06-01", "2026-06-30");
  assert.deepEqual(events.map(e => iso(new Date(e.occurrence_start))), ["2026-06-01", "2026-06-03", "2026-06-08", "2026-06-10"]);
});
test("monthly recurrence skips nonexistent dates and supports ordinal weekdays", () => {
  const endOfMonth = occurrences([{ start: "2026-01-31T10:00:00", recurrence: "FREQ=MONTHLY;COUNT=3" }], "2026-01-01", "2026-06-01");
  assert.deepEqual(endOfMonth.map(e => iso(new Date(e.occurrence_start))), ["2026-01-31", "2026-03-31", "2026-05-31"]);
  const lastFriday = occurrences([{ start: "2026-01-01T10:00:00", recurrence: "FREQ=MONTHLY;BYDAY=-1FR;COUNT=2" }], "2026-01-01", "2026-03-01");
  assert.deepEqual(lastFriday.map(e => iso(new Date(e.occurrence_start))), ["2026-01-30", "2026-02-27"]);
});
test("unsupported rules are explicitly marked instead of inventing recurrences", () => {
  const events = occurrences([{ start: "2026-06-01T10:00:00", recurrence: "FREQ=MONTHLY;BYSETPOS=1;BYDAY=MO" }], "2026-06-01", "2026-06-30");
  assert.equal(events.length, 1);
  assert.equal(events[0].unsupported_recurrence, true);
});
test("unsupported complex rules preserve text, never fabricate dates outside their original occurrence", () => {
  const rules = ["FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1", "FREQ=DAILY;BYHOUR=9,17", "FREQ=WEEKLY;WKST=ZZ", "FREQ=YEARLY;BYDAY=1MO", "FREQ=YEARLY;BYMONTHDAY=15", "FREQ=WEEKLY;BYDAY=2MO"];
  for (const recurrence of rules) {
    assert.equal(unsupportedRecurrence(recurrence), true, recurrence);
    const event = { start: "2026-01-01T09:00:00", end: "2026-01-01T10:00:00", recurrence };
    const original = occurrences([event], "2026-01-01", "2026-01-31");
    assert.equal(original.length, 1);
    assert.equal(original[0].recurrence, recurrence);
    assert.equal(original[0].unsupported_recurrence, true);
    assert.deepEqual(occurrences([event], "2026-02-01", "2026-02-28"), []);
  }
});
test("supported WKST changes weekly interval boundaries accurately", () => {
  const recurrence = "FREQ=WEEKLY;INTERVAL=2;BYDAY=SU,MO;WKST=SU;COUNT=4";
  assert.equal(unsupportedRecurrence(recurrence), false);
  const events = occurrences([{ start: "2026-06-01T09:00:00", end: "2026-06-01T10:00:00", recurrence }], "2026-06-01", "2026-06-30");
  assert.deepEqual(events.map(event => iso(new Date(event.occurrence_start))), ["2026-06-01", "2026-06-14", "2026-06-15", "2026-06-28"]);
});
test("overnight and multi-day all-day events remain visible in week and day ranges", () => {
  const source = [
    { id: "night", start: "2026-06-01T23:00:00", end: "2026-06-02T01:00:00" },
    { id: "holiday", start: "2026-06-02", end: "2026-06-04", all_day: true },
  ];
  for (const view of ["week", "day"]) {
    const dates = calendarDates("2026-06-02", view);
    const events = occurrences(source, dates[0], dates[dates.length - 1]);
    assert.deepEqual(eventsOnDay(events, "2026-06-02").map(event => event.id), ["night", "holiday"]);
  }
  const events = occurrences(source, "2026-06-01", "2026-06-07");
  assert.deepEqual(eventsOnDay(events, "2026-06-03").map(event => event.id), ["holiday"]);
  assert.deepEqual(eventsOnDay(events, "2026-06-04"), []);
});
test("overlapping event chains use stable lanes and nonoverlapping groups reset", () => {
  const layout = eventLayout([
    { id: "a", occurrence_start: "2026-06-01T09:00:00", occurrence_end: "2026-06-01T10:00:00" },
    { id: "b", occurrence_start: "2026-06-01T09:30:00", occurrence_end: "2026-06-01T10:30:00" },
    { id: "c", occurrence_start: "2026-06-01T10:00:00", occurrence_end: "2026-06-01T11:00:00" },
    { id: "d", occurrence_start: "2026-06-01T12:00:00", occurrence_end: "2026-06-01T13:00:00" },
  ]);
  assert.deepEqual(layout.map(({ lane, columns }) => [lane, columns]), [[0, 2], [1, 2], [0, 2], [0, 1]]);
});
test("chore schedules use full weekdays and safe custom intervals", () => {
  const base = { created: "2026-06-01" };
  assert.equal(choreDue({ ...base, schedule: "weekly", weekdays: [0] }, "2026-06-01"), true);
  assert.equal(choreDue({ ...base, schedule: "weekly", weekdays: [0] }, "2026-06-02"), false);
  assert.equal(choreDue({ ...base, schedule: "custom", interval_days: 3 }, "2026-06-04"), true);
  assert.equal(choreDue({ ...base, schedule: "daily" }, "2026-05-31"), false);
  assert.equal(choreDue({ ...base, schedule: "once", due_date: "2026-06-03" }, "2026-06-03"), true);
});
test("chore schedules respect the paused flag for routines but not one-time chores", () => {
  const base = { created: "2026-06-01" };
  assert.equal(choreDue({ ...base, schedule: "daily" }, "2026-06-05", true), false);
  assert.equal(choreDue({ ...base, schedule: "once", due_date: "2026-06-05" }, "2026-06-05", true), true);
});
test("weekly chores without a weekday stay visible until completed, then hide for 7 days", () => {
  const base = { created: "2026-09-01", schedule: "weekly", weekdays: [] };
  assert.equal(choreDue(base, "2026-09-01"), true);
  assert.equal(choreDue(base, "2026-09-05"), true);
  const afterCompletion = { ...base, completed: ["2026-09-13T13:00:00"] };
  assert.equal(choreDue(afterCompletion, "2026-09-14"), false);
  assert.equal(choreDue(afterCompletion, "2026-09-19"), false);
  assert.equal(choreDue(afterCompletion, "2026-09-20"), true);
  assert.equal(choreDue(afterCompletion, "2026-09-21"), true);
  assert.equal(choreDue(afterCompletion, "2026-10-01"), true);
});
test("choreStatus mirrors backend behavior for upcoming, active, late, retry, expired and done", () => {
  assert.equal(choreStatus({}, "2026-06-30", new Date("2026-06-30T08:00:00"), DEFAULT_DAYPARTS, true), "done");
  const morning = { daypart: "morning" };
  assert.equal(choreStatus(morning, "2026-06-30", new Date("2026-06-30T08:00:00")), "active");
  assert.equal(choreStatus(morning, "2026-06-30", new Date("2026-06-30T06:00:00")), "upcoming");
  assert.equal(choreStatus(morning, "2026-07-01", new Date("2026-06-30T08:00:00")), "upcoming");
  assert.equal(choreStatus(morning, "2026-06-29", new Date("2026-06-30T08:00:00")), "late");
  const retryable = { due_time: "08:00", retry_allowed: true, retry_minutes: 60 };
  assert.equal(choreStatus(retryable, "2026-06-30", new Date("2026-06-30T08:30:00")), "retry");
  assert.equal(choreStatus(retryable, "2026-06-30", new Date("2026-06-30T10:00:00")), "late");
  const free = { is_free: true, expires_at: "2026-06-29" };
  assert.equal(choreStatus(free, "2026-06-30", new Date("2026-06-30T10:00:00")), "expired");
});
test("permissions match backend role presets", () => {
  assert.equal(presetCapability("child", "manage_settings"), false);
  assert.equal(presetCapability("child", "manage_calendar_own"), true);
  assert.equal(presetCapability("parent", "manage_people"), true);
  assert.equal(presetCapability("parent", "manage_chores"), true);
  assert.equal(presetCapability("parent_admin", "manage_calendar_sync"), true);
});
test("date shifts and recurrence stay on local dates through DST", () => {
  assert.equal(shift("2026-03-08", 1), "2026-03-09");
  const events = occurrences([{ start: "2026-03-07", end: "2026-03-08", all_day: true, recurrence: "FREQ=DAILY;COUNT=3" }], "2026-03-07", "2026-03-10");
  assert.deepEqual(events.map(e => [iso(new Date(e.occurrence_start)), iso(new Date(e.occurrence_end))]), [["2026-03-07", "2026-03-08"], ["2026-03-08", "2026-03-09"], ["2026-03-09", "2026-03-10"]]);
});
test("duplicate events copy editable fields only, never IDs or external metadata", () => {
  const source = { id: "original", creator_id: "alex", source_id: "remote", external_id: "ical-123", recurrence_id: "20260608T120000Z", etag: "sync-etag", exdates: ["2026-06-02"], title: "Appointment", start: "2026-06-01T12:00:00", end: "2026-06-01T13:00:00", occurrence_start: "2026-06-08T12:00:00", occurrence_end: "2026-06-08T13:00:00", person_ids: ["alex"], all_day: false, description: "Notes", location: "Clinic", recurrence: "FREQ=WEEKLY", shared: true };
  const duplicate = duplicateEvent(source);
  assert.deepEqual(Object.keys(duplicate).sort(), ["all_day", "description", "end", "location", "person_ids", "recurrence", "shared", "start", "title"].sort());
  assert.equal(duplicate.start, source.occurrence_start);
  assert.equal(duplicate.title, "Appointment (copy)");
  assert.equal(source.id, "original");
  assert.deepEqual(calendarPayload({ ...duplicate, day: "2026-06-08", unknown: "ignore", id: "ignore", occurrence_start: source.occurrence_start, occurrence_end: source.occurrence_end, unsupported_recurrence: true, recurrence_id: source.recurrence_id }), duplicate);
});
test("ingredient edit round trips preserve blank units and metadata, including reordered lines", () => {
  const ingredients = [
    { amount: 2, unit: "", name: "ripe apples", category: "Produce", store: "Farm stand", notes: "Organic", selected: false, id: "fruit" },
    { amount: .5, unit: "tsp", name: "salt", category: "Pantry", notes: "Fine", selected: true },
  ];
  const serialized = serializeIngredients(ingredients);
  assert.equal(serialized, "2  ripe apples\n0.5 tsp salt");
  assert.deepEqual(mergeIngredients(serialized, ingredients), ingredients);
  assert.deepEqual(mergeIngredients(serialized.split("\n").reverse().join("\n"), ingredients), [...ingredients].reverse());
  assert.deepEqual(parseIngredients("2 eggs"), [{ amount: 2, unit: "", name: "eggs" }]);
});
test("first load honors a custom grocery default even when default list exists", () => {
  const lists = [{ id: "default" }, { id: "pantry" }];
  assert.equal(resolveGroceryList(lists, "default", "pantry", true), "pantry");
  assert.equal(resolveGroceryList(lists, "default", "pantry", false), "default");
  assert.equal(resolveGroceryList(lists, "deleted", "pantry", false), "pantry");
  assert.equal(resolveGroceryList(lists, "default", "deleted", true), "default");
  assert.equal(resolveGroceryList([], "deleted", "pantry", true), "default");
});
test("recipe routes safely decode valid IDs and handle malformed escapes", () => {
  assert.deepEqual(organizerRoute("#fo/recipes/family%20soup"), { page: "recipes", recipeId: "family soup", malformed: false });
  assert.deepEqual(organizerRoute("#fo/recipes/%E0%A4%A"), { page: "recipes", recipeId: "", malformed: true });
  assert.deepEqual(organizerRoute("#fo/calendar"), { page: "calendar", recipeId: "", malformed: false });
  assert.equal(organizerRoute("#unrelated-home-assistant-route"), undefined);
  assert.deepEqual(organizerRoute("#fo/today"), { page: "today", recipeId: "", malformed: false });
  assert.equal(organizerRoute("#fo/birthdays").page, "contacts");
  // The journal is gone, and to-dos are part of the lists.
  assert.equal(organizerRoute("#fo/journal"), undefined);
  assert.equal(organizerRoute("#fo/todos").page, "lists");
  assert.equal(organizerRoute(`#fo/recipes/${RECIPE_BOOK_ROUTE}`).recipeId, RECIPE_BOOK_ROUTE);
});
test("the recipes page lists the ten most recently added recipes, newest first", () => {
  const recipes = Array.from({ length: 13 }, (_, index) => ({ id: `r${index + 1}` }));
  assert.deepEqual(latestRecipes(recipes).map(recipe => recipe.id), ["r13", "r12", "r11", "r10", "r9", "r8", "r7", "r6", "r5", "r4"]);
  assert.deepEqual(latestRecipes(recipes.slice(0, 2)).map(recipe => recipe.id), ["r2", "r1"]);
  assert.deepEqual(latestRecipes(recipes, 0), []);
  assert.deepEqual(latestRecipes([]), []);
  assert.equal(recipes[0].id, "r1", "The stored order is left untouched");
});
test("recipe book chapters follow the category tree and never lose a recipe", () => {
  const categories = [
    { id: "main", name: "Mains", parent_id: null },
    { id: "dessert", name: "Desserts", parent_id: null },
    { id: "pasta", name: "Pasta", parent_id: "main" },
    { id: "empty", name: "Soups", parent_id: null },
    { id: "orphan", name: "Snacks", parent_id: "deleted" },
    { id: "loop-a", name: "Loop A", parent_id: "loop-b" },
    { id: "loop-b", name: "Loop B", parent_id: "loop-a" },
  ];
  const recipes = [
    { id: "1", title: "Zucchini lasagne", category_ids: ["pasta"] },
    { id: "2", title: "apple pie", category_ids: ["dessert"] },
    { id: "3", title: "Roast chicken", category_ids: ["main"] },
    { id: "4", title: "Carbonara", category_ids: ["pasta", "main"] },
    { id: "5", title: "Mystery stew" },
    { id: "6", title: "Brownies", category_ids: ["dessert"] },
    { id: "7", title: "Old favorite", category_ids: ["removed-category"] },
    { id: "8", title: "Crackers", category_ids: ["orphan"] },
    { id: "9", title: "Looped", category_ids: ["loop-b"] },
  ];
  const chapters = recipeChapters(recipes, categories);
  assert.deepEqual(chapters.map(chapter => [chapter.id, chapter.title, chapter.recipes.map(recipe => recipe.id)]), [
    ["main", "Mains", ["4", "3"]],
    ["pasta", "Mains / Pasta", ["4", "1"]],
    ["dessert", "Desserts", ["2", "6"]],
    ["orphan", "Snacks", ["8"]],
    ["loop-b", "Loop A / Loop B", ["9"]],
    ["", "", ["5", "7"]],
  ]);
  assert.deepEqual(new Set(chapters.flatMap(chapter => chapter.recipes.map(recipe => recipe.id))), new Set(recipes.map(recipe => recipe.id)));
  assert.deepEqual(recipes.map(recipe => recipe.id), ["1", "2", "3", "4", "5", "6", "7", "8", "9"], "Sorting must not reorder the stored recipes");
  assert.deepEqual(recipeChapters([], categories), []);
});
test("nextBirthday counts down and computes the age being turned", () => {
  assert.deepEqual(nextBirthday("2015-03-10", "2026-03-01"), { date: "2026-03-10", days: 9, age: 11 });
  assert.deepEqual(nextBirthday("03-10", "2026-03-11"), { date: "2027-03-10", days: 364, age: undefined });
  const birthday = nextBirthday("2015-03-10", "2026-03-10");
  assert.ok(birthday);
  assert.equal(birthday.days, 0);
  assert.equal(nextBirthday("", "2026-03-10"), undefined);
  assert.equal(nextBirthday("not a date", "2026-03-10"), undefined);
});
test("the category of an event is saved and copied", () => {
  assert.equal(calendarPayload({ title: "Swim", category: "sport" }).category, "sport");
  assert.equal(duplicateEvent({ title: "Swim", category: "sport" }).category, "sport");
});
test("notification lead and chore time include older data", () => {
  assert.equal(reminderLead({ reminder_minutes: null }, 15), 15);
  assert.equal(reminderLead({ reminder_minutes: null, all_day: true }, 15), undefined);
  assert.equal(reminderLead({ reminder_minutes: 0, all_day: true }, -1), 0);
  assert.equal(reminderLead({ reminder_minutes: -1 }, 15), undefined);
  assert.equal(choreNotifyTime({}), "09:00");
  assert.equal(choreNotifyTime({ alarm_enabled: true, due_time: "18:00", alarm_minutes: 45 }), "17:15");
  assert.equal(choreNotifyTime({ alarm_enabled: true, alarm_time: "16:00", due_time: "18:00" }), "16:00");
  assert.equal(calendarPayload({ reminder_time: "20:00", notify_to: "family" }).notify_to, "family");
});
test("groceries are sorted by aisle", () => {
  const expected = { "Rode ui": "produce", "Halfvolle melk": "dairy", "Volkorenbrood": "bakery", "Pindakaas": "pantry", "WC-papier": "household", "wc papier": "household",
    "Kipfilet": "meat", "Diepvriespizza": "frozen", "Appelsap": "drinks", "Tandpasta": "care", "Paprikachips": "snacks", "Olijfolie": "pantry", "Eieren (10)": "dairy", "Iets geks": "other", "Milk": "dairy", "": "other" };
  for (const [name, aisle] of Object.entries(expected)) assert.equal(aisleOf({ name }), aisle, name);
  assert.equal(aisleOf({ name: "Hummus" }, { hummus: "dairy" }), "dairy");
  assert.equal(aisleOf({ name: "Hummus", aisle: "produce" }, { hummus: "dairy" }), "produce");
  assert.deepEqual(byAisle([{ name: "Melk" }, { name: "Appel" }, { name: "Kaas" }]).map(group => [group.id, group.items.length]), [["produce", 1], ["dairy", 2]]);
});
test("turns, finished chores and page links", () => {
  assert.equal(activeAssignee({ assignee_ids: ["a", "b"], rotate: true, rotation_index: 3 }), "b");
  assert.equal(activeAssignee({ assignee_ids: ["a", "b"] }), "");
  assert.equal(choreForPerson({ assignee_ids: ["a", "b"], rotate: true, rotation_index: 0 }, "b"), false);
  const now = new Date();
  assert.ok(choreCompletion({ id: "c" }, iso(now), [{ chore_id: "c", completed_at: now.toISOString() }]));
  assert.equal(choreCompletion({ id: "c", continuous: true }, iso(now), [{ chore_id: "c", completed_at: new Date(now - 30000).toISOString() }]), undefined);
  assert.equal(organizerRoute("#fo/treasury").page, "treasury");
  assert.equal(organizerRoute("#fo/groceries").page, "lists");
});
test("monthly chores without a day return a month after they are done", () => {
  const base = { created: "2026-01-01", schedule: "monthly", month_day: null };
  assert.equal(choreDue(base, "2026-01-20"), true);
  const done = { ...base, completed: ["2026-01-31T10:00:00"] };
  assert.deepEqual(["2026-01-31", "2026-02-27", "2026-02-28", "2026-03-09"].map(day => choreDue(done, day)), [true, false, true, true]);
  assert.equal(choreDue({ ...done, month_day: 15 }, "2026-02-15"), true);
});
test("the photo frame follows the user, unless this device chose something else", async () => {
  const { photoFrameOn } = await import("../src/helpers.ts");
  assert.ok(photoFrameOn("", ["wall"], "wall")); assert.ok(!photoFrameOn("", ["wall"], "me")); assert.ok(!photoFrameOn("", undefined, "me")); assert.ok(!photoFrameOn("", [""], ""));
  assert.ok(photoFrameOn("true", [], "me")); assert.ok(!photoFrameOn("false", ["wall"], "wall"));
});
