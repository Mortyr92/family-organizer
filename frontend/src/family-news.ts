// Shared by Family Home and Family Organizer: this file is the same in both. It reads what the house and the family are doing
// from Home Assistant, for the bar at the top of both pages: washing machines, the air in a room, the agenda, the weather.
// Only plain functions here; the bar itself is family-bar.ts.

export type State = { entity_id: string; state: string; attributes: Record<string, any> };
export type States = Record<string, State | undefined>;
const GONE = ["unavailable", "unknown"];
const nameOf = (states: States, entity?: string) => entity ? String(states[entity]?.attributes.friendly_name || entity) : "";
/** Dutch or English. */
type Say = (en: string, nl: string) => string;

/* ---- Washing machines, dryers and dishwashers ---- */
/** What a machine is doing. */
export type Stage = "run" | "pause" | "wait" | "done" | "idle" | "off" | "error";
export type Machine = { stage: Stage; /** Minutes left. */ left?: number; /** Percent done. */ progress?: number; program?: string; phase?: string; /** The entity that says what it does. */ status?: string; /** All entities of the machine. */ ids: string[] };
/** The words that machines use for what they do: WashData, Home Connect, Miele, LG, Samsung, Electrolux and others. */
const STAGE_WORDS: Record<Exclude<Stage, "off"> | "off", string> = {
  error: "error failure fault alarm exception power_fail power_failure aborting program_interrupted blocked service actionrequired action_required",
  pause: "pause paused user_paused paused_program delay_paused smart_grid_pause rinse_hold hold stopping",
  wait: "delayedstart delayed_start delay_wait reserved reservation programmed waiting_to_start waiting_for_start delay_countdown smart_delay delay_wash scheduled_start appointing delay waiting scheduled",
  done: "finished finish complete completed done end ended end_of_cycle program_ended process_finished cycle_complete cycle_finished washing_complete drying_complete clean interrupted",
  off: "off power_off inactive not_running not_connected powered_off",
  idle: "idle ready standby stop stopped initial initializing ready_to_start none power_on on_idle setting force_stopped cancel cancelled sleep",
  run: "run start starting running ending in_use active working process_running program_running wash washing main_wash pre_wash prewash mainwash rinse rinsing spin spinning drain draining dry drying pre_drying timed_drying extra_dry anticrease anti_crease anti_wrinkle wrinkle_prevent wrinkle_care refreshing sanitizing hygiene soak soaking softening steam heating heat cooling cool_down detecting weight_sensing sensing filling cycle_filling cycle_rinsing cycle_spinning cycle_washing running_maincycle running_postcycle cleaning",
};
const STAGE_OF: Record<string, Stage> = Object.fromEntries(Object.entries(STAGE_WORDS).flatMap(([stage, words]) => words.split(" ").map(word => [word, stage as Stage])));
const word = (value: unknown) => String(value ?? "").trim().replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase().replace(/[\s.-]+/g, "_");
export const stageOf = (value: unknown): Stage | undefined => STAGE_OF[word(value)];

type Entry = { area_id?: string | null; device_id?: string | null; translation_key?: string | null; platform?: string; hidden?: boolean; entity_category?: string | null };
export type Known = { entities?: Record<string, Entry | undefined>; devices?: Record<string, { area_id?: string | null; name?: string | null; name_by_user?: string | null; model?: string | null } | undefined> };
/** The entities of the device an entity is part of, with the entity itself first. */
export function deviceOf(known: Known | undefined, states: States, entity: string): string[] {
  const device = known?.entities?.[entity]?.device_id, all = device ? Object.entries(known!.entities!).filter(([id, entry]) => entry?.device_id === device && states[id]).map(([id]) => id) : [];
  return [entity, ...all.filter(id => id !== entity)];
}
/** What an entity is, in a few words: its translation key when there is one, else its own name without the domain. */
const keyOf = (known: Known | undefined, id: string) => `${known?.entities?.[id]?.translation_key || ""} ${id.split(".")[1] || ""}`.toLowerCase();
const number = (state?: State) => state && !GONE.includes(state.state) && state.state !== "" && Number.isFinite(Number(state.state)) ? Number(state.state) : undefined;
/** Minutes from a duration in any unit, a text like 1:05, or a time when it will be ready. */
function minutes(state?: State): number | undefined {
  if (!state || GONE.includes(state.state)) return undefined;
  if (state.attributes.device_class === "timestamp") { const at = Date.parse(state.state); return Number.isFinite(at) ? Math.max(0, (at - Date.now()) / 60000) : undefined; }
  const clock = /^(\d+):([0-5]?\d)(?::([0-5]?\d))?$/.exec(state.state.trim()); if (clock) return Number(clock[1]) * 60 + Number(clock[2]) + (clock[3] ? Number(clock[3]) / 60 : 0);
  const value = number(state); if (value === undefined) return undefined;
  const unit = String(state.attributes.unit_of_measurement || "min").toLowerCase();
  return value * (/^(s|sec|seconds?)$/.test(unit) ? 1 / 60 : /^(h|hr|hours?)$/.test(unit) ? 60 : 1);
}
const NOTHING = ["detecting", "unknown", "none", "", "off", "idle"];
/** What a washing machine, dryer or dishwasher does, from the entity it is linked to and the other entities of its device. */
export function machineOf(states: States, known: Known | undefined, entity?: string): Machine {
  if (!entity || !states[entity]) return { stage: "off", ids: entity ? [entity] : [] };
  const ids = deviceOf(known, states, entity), key = (id: string) => keyOf(known, id), find = (test: RegExp, domains = ["sensor"]) => ids.find(id => domains.includes(id.split(".")[0]) && test.test(key(id)));
  const words = (id?: string) => !!id && number(states[id]) === undefined && !GONE.includes(states[id]!.state);
  // The entity that says best what it does: a status, then a running sensor, then the power.
  const status = [find(/(^|_|\s)(state|status|operation_state|operating_state|machine_state|run_state|appliance_state|toestand)(\s|$)/), entity].find(id => id && words(id) && ["sensor", "binary_sensor", "switch", "input_boolean"].includes(id.split(".")[0]))
    , running = find(/running|in_use|active|draait|bezig/, ["binary_sensor"]), power = ids.find(id => id.startsWith("sensor.") && (states[id]!.attributes.device_class === "power" || ["W", "kW"].includes(states[id]!.attributes.unit_of_measurement)));
  let stage: Stage = "off";
  const value = status ? states[status]!.state : undefined, domain = status?.split(".")[0];
  if (status && domain === "sensor") stage = stageOf(value) || (value === "unknown" || value === "detecting" ? (states[running || ""]?.state === "on" ? "run" : "off") : "idle");
  else if (status && domain === "binary_sensor") stage = value === "on" ? "run" : "off";
  if ((!status || domain === "switch" || domain === "binary_sensor" && !running && stage === "off") && power) { const watt = (number(states[power]) ?? 0) * (states[power]!.attributes.unit_of_measurement === "kW" ? 1000 : 1); stage = watt > 5 ? "run" : states[entity]?.state === "on" ? "idle" : "off"; }
  else if (status && domain === "switch") stage = value === "on" ? "idle" : "off";
  if (stage === "off" && running && states[running]?.state === "on") stage = "run";
  const left = minutes(states[find(/time_remaining|remaining|time_left|remain|resterend|tijd_over|finish|end_time|klaar/) || ""]), progress = number(states[find(/progress|voortgang/) || ""]);
  const text = (id?: string) => { const v = id ? states[id]!.state : ""; return id && !NOTHING.includes(word(v)) && number(states[id]) === undefined ? v : undefined; };
  return { stage, ids, status, left: stage === "run" || stage === "pause" || stage === "wait" ? left : undefined, progress: stage === "run" || stage === "pause" ? progress : stage === "done" ? 100 : undefined,
    program: text(find(/(^|_|\s)(program|programme|current_program|active_program|selected_program|programma|cycle_program)(\s|$)/, ["sensor", "select"])), phase: text(find(/phase|fase/)) };
}
/** Machines that come alive in the house. */
export const MACHINES = ["washer", "dryer", "dishwasher"];

/* ---- The air in a room ---- */
export type AirKind = "co2" | "pm25" | "pm10" | "voc" | "humidity" | "aqi";
/** 0 is fine, 1 is not so good, 2 is bad. */
export type Level = 0 | 1 | 2;
export type Reading = { entity: string; kind: AirKind; value: number; unit: string; level: Level; low?: boolean };
export type Air = { level: Level; readings: Reading[]; /** The worst one, with what to do about it. */ worst?: Reading };
const AIR_CLASS: Record<string, AirKind> = { carbon_dioxide: "co2", pm25: "pm25", pm10: "pm10", volatile_organic_compounds: "voc", volatile_organic_compounds_parts: "voc", humidity: "humidity", aqi: "aqi" };
/** What a sensor measures, by its device class or else by its name. */
export function airKind(state?: State): AirKind | undefined {
  if (!state || !state.entity_id.startsWith("sensor.")) return undefined;
  const known = AIR_CLASS[state.attributes.device_class]; if (known) return known;
  const name = state.entity_id.split(".")[1];
  return /(^|_)co2($|_)|carbon_dioxide|koolstofdioxide/.test(name) ? "co2" : /pm2_?5|pm25|fijnstof/.test(name) ? "pm25" : /pm10/.test(name) ? "pm10" : /(^|_)t?voc($|_)/.test(name) ? "voc" : /(^|_)aqi($|_)|air_quality_index/.test(name) ? "aqi" : undefined;
}
/** Where good ends and bad begins. VOC comes as an index, in ppb or in µg/m³. */
function limits(kind: AirKind, unit: string): [number, number] {
  if (kind === "co2") return [1000, 1400];
  if (kind === "pm25") return [15, 35];
  if (kind === "pm10") return [45, 100];
  if (kind === "aqi") return [100, 150];
  if (kind === "humidity") return [70, 80];
  return unit === "ppb" ? [500, 1000] : /mg/.test(unit) ? [0.5, 1.5] : /µg|ug/.test(unit) ? [500, 1500] : [150, 250];
}
export function reading(states: States, entity: string): Reading | undefined {
  const state = states[entity], kind = airKind(state); if (!state || !kind || GONE.includes(state.state)) return undefined;
  const value = Number(state.state); if (!Number.isFinite(value)) return undefined;
  const unit = String(state.attributes.unit_of_measurement || ""), [warn, bad] = limits(kind, unit);
  // Air that is too dry is not unhealthy in the short run: only a warning.
  if (kind === "humidity" && value < 30) return { entity, kind, value, unit, level: 1, low: true };
  return { entity, kind, value, unit, level: value >= bad ? 2 : value >= warn ? 1 : 0 };
}
export function airOfRoom(states: States, entities: string[] = []): Air {
  const readings = entities.map(id => reading(states, id)).filter((r): r is Reading => !!r);
  const order: AirKind[] = ["co2", "pm25", "pm10", "voc", "aqi", "humidity"], worst = [...readings].sort((a, b) => b.level - a.level || order.indexOf(a.kind) - order.indexOf(b.kind))[0];
  return { level: worst?.level ?? 0, readings, worst: worst?.level ? worst : undefined };
}
/** The name of what is measured, and what to do about too much of it. */
export function airWords(r: Reading, s: Say): { name: string; value: string; advice: string } {
  const value = `${Math.round(r.value * 10) / 10}${r.unit ? r.kind === "humidity" ? "%" : ` ${r.unit}` : ""}`;
  switch (r.kind) {
    case "co2": return { name: "CO₂", value, advice: r.level === 2 ? s("Too much CO₂: open a window now", "Te veel CO₂: zet nu een raam open") : s("Ventilate: open a window or turn up the ventilation", "Ventileren: zet een raam open of de ventilatie hoger") };
    case "pm25": case "pm10": return { name: r.kind === "pm25" ? s("Fine dust", "Fijnstof") : "PM10", value, advice: s("Fine dust: turn on the air purifier, and only air out when it is clean outside", "Fijnstof: zet de luchtreiniger aan en lucht alleen als het buiten schoon is") };
    case "voc": return { name: "VOC", value, advice: s("Ventilate: fumes from cooking, cleaning or paint", "Ventileren: dampen van koken, schoonmaken of verf") };
    case "aqi": return { name: s("Air quality", "Luchtkwaliteit"), value, advice: s("Ventilate, or turn on the air purifier", "Ventileren of de luchtreiniger aanzetten") };
    default: return { name: s("Humidity", "Vochtigheid"), value, advice: r.low ? s("Very dry: a humidifier, or heat a bit less", "Erg droog: luchtbevochtiger, of iets minder stoken") : s("Too humid: ventilate or turn on the extractor", "Te vochtig: ventileren of de afzuiging aan") };
  }
}

/* ---- News for the bar ---- */
export type Tone = "info" | "run" | "done" | "warn" | "bad";
export type News = { key: string; icon: string; text: string; detail?: string; tone: Tone; /** A page of Home Assistant to open. */ path?: string; /** Or an entity to show. */ entity?: string };
/** The parts of a house of Family Home that the bar needs. */
export type HouseLike = { floors: { rooms: { id: string; name: string; area?: string; air?: string[]; outdoor?: boolean }[]; items: { id: string; kind: string; entity?: string; name?: string }[] }[] };
type Registry = Known & { areas?: Record<string, { name: string } | undefined> };
const roomTitle = (room: { name: string; area?: string }, registry?: Registry) => room.area && registry?.areas?.[room.area]?.name || room.name;
const clock = (minutes: number) => `${Math.floor(minutes / 60)}:${String(Math.round(minutes % 60)).padStart(2, "0")}`;
const MACHINE_NAMES: Record<string, [string, string, string]> = { washer: ["Washing machine", "Wasmachine", "mdi:washing-machine"], dryer: ["Dryer", "Droger", "mdi:tumble-dryer"], dishwasher: ["Dishwasher", "Vaatwasser", "mdi:dishwasher"] };

/** What is going on in the house: machines that run or are done, rooms with bad air, and the alarm. */
export function homeNews(house: HouseLike | undefined, states: States, registry: Registry | undefined, s: Say, path = "/family-home"): News[] {
  const out: News[] = [];
  for (const state of Object.values(states)) {
    if (!state?.entity_id.startsWith("alarm_control_panel.")) continue;
    if (state.state === "triggered") out.push({ key: state.entity_id, icon: "mdi:alarm-light", text: s("Alarm!", "Alarm!"), detail: nameOf(states, state.entity_id), tone: "bad", entity: state.entity_id });
    else if (state.state === "pending") out.push({ key: state.entity_id, icon: "mdi:shield-alert", text: s("Switch off the alarm", "Schakel het alarm uit"), tone: "bad", entity: state.entity_id });
    else if (state.state.startsWith("armed_")) out.push({ key: state.entity_id, icon: "mdi:shield-lock", text: s("Alarm is on", "Alarm staat aan"), detail: { armed_away: s("Away", "Weg"), armed_home: s("Home", "Thuis"), armed_night: s("Night", "Nacht"), armed_vacation: s("Vacation", "Vakantie") }[state.state], tone: "info", entity: state.entity_id });
  }
  for (const floor of house?.floors || []) {
    for (const item of floor.items) {
      const kind = MACHINE_NAMES[item.kind]; if (!kind || !item.entity) continue;
      const now = machineOf(states, registry, item.entity), name = item.name || s(kind[0], kind[1]);
      if (now.stage === "run") out.push({ key: item.id, icon: kind[2], text: now.left !== undefined ? s(`${name}: ${clock(now.left)} to go`, `${name}: nog ${clock(now.left)}`) : s(`${name} is running`, `${name} draait`), detail: [now.program, now.phase].filter(Boolean).join(" · ") || undefined, tone: "run", path });
      else if (now.stage === "pause") out.push({ key: item.id, icon: kind[2], text: s(`${name} paused`, `${name} gepauzeerd`), detail: now.program, tone: "warn", path });
      else if (now.stage === "done") out.push({ key: item.id, icon: kind[2], text: s(`${name} is done`, `${name} is klaar`), detail: item.kind === "dishwasher" ? s("Can be emptied", "Kan uitgeruimd worden") : s("Take out the laundry", "Haal de was eruit"), tone: "done", path });
      else if (now.stage === "error") out.push({ key: item.id, icon: kind[2], text: s(`${name}: fault`, `${name}: storing`), tone: "bad", path });
    }
    for (const room of floor.rooms) {
      const air = airOfRoom(states, room.air); if (!air.worst) continue;
      const words = airWords(air.worst, s);
      out.push({ key: room.id, icon: air.worst.kind === "humidity" ? "mdi:water-percent-alert" : "mdi:air-filter", text: `${roomTitle(room, registry)}: ${words.name} ${words.value}`, detail: words.advice, tone: air.level === 2 ? "bad" : "warn", path });
    }
  }
  const rank: Record<Tone, number> = { bad: 0, warn: 1, run: 2, done: 3, info: 4 };
  return out.sort((a, b) => rank[a.tone] - rank[b.tone]);
}

/** What is planned in Family Organizer: the agenda and the tasks of today, from its sensors. */
export function familyNews(states: States, s: Say, language: string, twelve = false, path = "/family-organizer"): News[] {
  const out: News[] = [], all = Object.values(states).filter((state): state is State => !!state);
  const agenda = all.find(state => Array.isArray(state.attributes.events) && "next_event" in state.attributes), tasks = all.find(state => Array.isArray(state.attributes.tasks) && state.entity_id.startsWith("sensor."));
  const time = (iso: string) => new Date(iso).toLocaleTimeString(language, { hour: twelve ? "numeric" : "2-digit", minute: "2-digit", ...(twelve ? { hour12: true } : { hourCycle: "h23" }) });
  if (agenda) {
    const now = Date.now(), events = (agenda.attributes.events as { id?: string; title: string; start: string; end: string; all_day?: boolean; people?: string[]; location?: string }[]);
    const busy = events.filter(e => !e.all_day && Date.parse(e.start) <= now && Date.parse(e.end) > now), coming = events.filter(e => !e.all_day && Date.parse(e.start) > now).sort((a, b) => a.start.localeCompare(b.start)), whole = events.filter(e => e.all_day);
    for (const e of busy.slice(0, 1)) out.push({ key: `now-${e.id || e.title}`, icon: "mdi:calendar-clock", text: s(`Now: ${e.title}`, `Nu: ${e.title}`), detail: s(`until ${time(e.end)}`, `tot ${time(e.end)}`) + (e.people?.length ? ` · ${e.people.join(", ")}` : ""), tone: "run", path });
    for (const e of coming.slice(0, busy.length ? 1 : 2)) { const minutes = Math.round((Date.parse(e.start) - now) / 60000); out.push({ key: `next-${e.id || e.title}-${e.start}`, icon: "mdi:calendar-month", text: `${time(e.start)} ${e.title}`, detail: [minutes < 60 ? s(`in ${minutes} min`, `over ${minutes} min`) : "", e.people?.join(", "), e.location].filter(Boolean).join(" · ") || undefined, tone: minutes <= 15 ? "warn" : "info", path }); }
    if (whole.length && !busy.length && !coming.length) out.push({ key: "whole", icon: "mdi:calendar-today", text: whole[0].title, detail: whole.length > 1 ? s(`and ${whole.length - 1} more today`, `en nog ${whole.length - 1} vandaag`) : s("Today", "Vandaag"), tone: "info", path });
    if (!events.length) out.push({ key: "free", icon: "mdi:calendar-check", text: s("Nothing planned today", "Vandaag niets gepland"), tone: "info", path });
  }
  if (tasks) {
    const open = (tasks.attributes.tasks as { title: string; done?: boolean; people?: string[] }[]).filter(task => !task.done);
    if (open.length) out.push({ key: "tasks", icon: "mdi:checkbox-marked-circle-outline", text: open.length === 1 ? open[0].title : s(`${open.length} tasks to do`, `${open.length} taken te doen`), detail: open.length === 1 ? open[0].people?.join(", ") : open.slice(0, 3).map(task => task.title).join(", "), tone: "info", path });
  }
  return out;
}

/* ---- The buttons on the right ---- */
export type Chip = { key: string; icon: string; text: string; detail?: string; tone: Tone; entity?: string; list?: { entity: string; name: string; value?: string }[] };
const WEATHER: Record<string, [string, string, string]> = {
  "clear-night": ["Clear", "Helder", "mdi:weather-night"], cloudy: ["Cloudy", "Bewolkt", "mdi:weather-cloudy"], exceptional: ["Exceptional", "Uitzonderlijk", "mdi:alert-circle-outline"], fog: ["Fog", "Mist", "mdi:weather-fog"],
  hail: ["Hail", "Hagel", "mdi:weather-hail"], lightning: ["Thunder", "Onweer", "mdi:weather-lightning"], "lightning-rainy": ["Thunderstorm", "Onweersbui", "mdi:weather-lightning-rainy"], partlycloudy: ["Partly cloudy", "Half bewolkt", "mdi:weather-partly-cloudy"],
  pouring: ["Pouring", "Stortregen", "mdi:weather-pouring"], rainy: ["Rainy", "Regenachtig", "mdi:weather-rainy"], snowy: ["Snow", "Sneeuw", "mdi:weather-snowy"], "snowy-rainy": ["Sleet", "Natte sneeuw", "mdi:weather-snowy-rainy"],
  sunny: ["Sunny", "Zonnig", "mdi:weather-sunny"], windy: ["Windy", "Winderig", "mdi:weather-windy"], "windy-variant": ["Windy", "Winderig", "mdi:weather-windy-variant"],
};
const OPENING = ["door", "window", "opening", "garage_door"];
/** Weather, doors and windows, the temperature inside and the climate. `inside` are the thermometers of the rooms, when known. */
export function barChips(states: States, registry: Known | undefined, s: Say, inside: string[] = [], air: News[] = []): Chip[] {
  const out: Chip[] = [], all = Object.values(states).filter((state): state is State => !!state && !GONE.includes(state.state)), shown = (id: string) => { const entry = registry?.entities?.[id]; return !entry?.hidden && !entry?.entity_category; };
  const weather = all.find(state => state.entity_id.startsWith("weather.") && shown(state.entity_id));
  if (weather) { const [en, nl, icon] = WEATHER[weather.state] || [weather.state, weather.state, "mdi:weather-partly-cloudy"], t = Number(weather.attributes.temperature), wet = weather.attributes.humidity; out.push({ key: "weather", icon, text: Number.isFinite(t) ? `${Math.round(t)}${String(weather.attributes.temperature_unit || "°").replace("C", "").replace("F", "")}` : s(en, nl), detail: [Number.isFinite(t) ? s(en, nl) : "", wet !== undefined ? `${wet}%` : ""].filter(Boolean).join(" · "), tone: "info", entity: weather.entity_id }); }
  const openings = all.filter(state => state.entity_id.startsWith("binary_sensor.") && OPENING.includes(state.attributes.device_class) && shown(state.entity_id)), open = openings.filter(state => state.state === "on");
  if (openings.length) out.push({ key: "openings", icon: open.length ? "mdi:door-open" : "mdi:door-closed-lock", text: open.length ? open.length === 1 ? s(`${nameOf(states, open[0].entity_id)} is open`, `${nameOf(states, open[0].entity_id)} staat open`) : s(`${open.length} open`, `${open.length} open`) : s("All doors closed", "Alle deuren gesloten"), detail: open.length > 1 ? open.slice(0, 3).map(state => nameOf(states, state.entity_id)).join(", ") : undefined, tone: open.length ? "warn" : "info", list: open.map(state => ({ entity: state.entity_id, name: nameOf(states, state.entity_id) })) });
  const climates = all.filter(state => state.entity_id.startsWith("climate.") && shown(state.entity_id));
  const temps = (inside.length ? inside : climates.map(state => state.entity_id)).map(id => { const state = states[id]; return Number(id.startsWith("climate.") ? state?.attributes.current_temperature : state?.state); }).filter(Number.isFinite);
  if (temps.length) out.push({ key: "inside", icon: "mdi:home-thermometer-outline", text: s(`${(temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1)}° inside`, `${(temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1).replace(".", ",")}° binnen`), tone: "info" });
  if (air.length) out.push({ key: "air", icon: "mdi:air-filter", text: air[0].text, detail: air[0].detail, tone: air[0].tone, list: [] });
  else {
    const on = climates.filter(state => state.state !== "off"), cool = on.filter(state => state.attributes.hvac_action === "cooling" || state.state === "cool").length, heat = on.filter(state => ["heating", "preheating"].includes(state.attributes.hvac_action) || state.state === "heat" && !state.attributes.hvac_action).length;
    if (climates.length) out.push({ key: "climate", icon: cool ? "mdi:snowflake" : heat ? "mdi:fire" : "mdi:thermostat", text: on.length ? s(`${on.length} on`, `${on.length} aan`) : s("Climate off", "Klimaat uit"), detail: [heat ? s(`${heat} heating`, `${heat} verwarmt`) : "", cool ? s(`${cool} cooling`, `${cool} koelt`) : ""].filter(Boolean).join(" · ") || undefined, tone: "info", list: on.map(state => ({ entity: state.entity_id, name: nameOf(states, state.entity_id), value: state.attributes.current_temperature !== undefined ? `${state.attributes.current_temperature}°` : state.state })) });
  }
  return out;
}
