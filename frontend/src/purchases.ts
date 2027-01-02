// What was bought, in words and numbers. Only plain functions here.
export type Line = { name: string; receipt_name?: string; quantity: number; amount?: number; price?: number; deposit?: number; weight?: string; size?: string; kind: string; for?: { person: string | null; auto: boolean } };
export type Purchase = { id: string; source: string; kind: "store" | "online"; date: string; time?: string; shop: string; place?: string; total: number | null; count: number; saved: number; found?: Line[]; estimated?: boolean };
export type Receipt = Purchase & { lines: Line[]; discounts: { name: string; amount: number }[]; payments: { method: string; amount: number }[] };
export type Month = { month: string; count: number; total: number; saved: number; kinds: Record<string, number> };
export type AhState = { connected: boolean; problem: "login" | "blocked" | "error" | null; syncing: boolean; done: number | null; total: number | null; last: string | null; count: number; since: string | null; login_url?: string; started?: boolean };
type Say = (en: string, nl: string) => string;

export const kindNames: Record<string, [string, string, string, string]> = {
  vegetables: ["mdi:carrot", "Vegetables and fruit", "Groente en fruit", "#3f8f5f"], meat: ["mdi:food-steak", "Meat, fish and plant-based", "Vlees, vis en vega", "#c0504d"],
  dairy: ["mdi:cheese", "Dairy, cheese and eggs", "Zuivel, kaas en eieren", "#d9a441"], bread: ["mdi:bread-slice-outline", "Bread and breakfast", "Brood en ontbijt", "#b07a3c"],
  drinks: ["mdi:cup-outline", "Drinks", "Drinken", "#4a8fc4"], alcohol: ["mdi:glass-wine", "Beer and wine", "Bier en wijn", "#8a4f7d"], snacks: ["mdi:cookie-outline", "Snacks and sweets", "Snacks en snoep", "#d9775a"],
  meals: ["mdi:pizza", "Ready meals and frozen", "Kant-en-klaar en diepvries", "#6c79c4"], pantry: ["mdi:pasta", "Pasta, rice and sauces", "Pasta, rijst en sauzen", "#a0a04a"],
  household: ["mdi:spray-bottle", "Household and pets", "Huishouden en huisdier", "#5aa3a3"], care: ["mdi:lotion-plus-outline", "Care and baby", "Verzorging en baby", "#b77fb0"], home: ["mdi:flower-outline", "Home and flowers", "Huis en bloemen", "#7da35a"],
  other: ["mdi:basket-outline", "Other", "Overig", "#8b8f98"],
};
export const kindName = (kind: string, s: Say) => { const found = kindNames[kind] || kindNames.other; return s(found[1], found[2]); };

/** The last months up to now, also the ones without a purchase. Oldest first. */
export function lastMonths(months: Month[], today: string, count = 12): Month[] {
  const [year, month] = today.split("-").map(Number), known = new Map(months.map(value => [value.month, value]));
  const all = Array.from({ length: count }, (_, i) => { const n = year * 12 + month - 1 - (count - 1 - i), key = `${Math.floor(n / 12)}-${String(n % 12 + 1).padStart(2, "0")}`; return known.get(key) || { month: key, count: 0, total: 0, saved: 0, kinds: {} }; });
  // A household that only just started does not need a row of empty months.
  const first = all.findIndex(value => value.count); return first < 0 ? all.slice(-1) : all.slice(Math.min(first, count - 1));
}
/** 2 x 1,25 or 0,532 kg. Nothing for a single thing. */
export function howMuch(line: Line, money: (value: number) => string, number: (value: number) => string): string {
  if (line.weight) return line.weight.replace(/[\d.]+/, value => number(Number(value)));
  return line.quantity === 1 ? "" : `${number(line.quantity)} ×${line.price === undefined ? "" : ` ${money(line.price)}`}`;
}
/** Why something did not work. */
export const problemText = (code: string, s: Say) => ({
  ah_login: s("Albert Heijn does not accept this. A code works once and only for a short time: sign in again and paste the new one right away.", "Albert Heijn accepteert dit niet. Een code werkt één keer en maar kort: log opnieuw in en plak de nieuwe meteen."),
  ah_blocked: s("Albert Heijn refuses it at the moment. That is not because of your code; try again tomorrow.", "Albert Heijn weigert het op dit moment. Dat ligt niet aan je code; probeer het morgen opnieuw."),
  ah_error: s("Albert Heijn does not answer as expected. Try again later.", "Albert Heijn geeft geen goed antwoord. Probeer het later opnieuw."),
  finance_locked: s("The page is locked. Open Finance and give the code.", "De pagina is vergrendeld. Open Financiën en geef de code."),
  unauthorized: s("You are not allowed to see what is spent. A parent can change that in Settings, with the family member.", "Je mag de uitgaven niet bekijken. Een ouder kan dat aanpassen in Instellingen, bij het gezinslid."),
})[code] || s("That did not work. Try again.", "Dat lukte niet. Probeer het opnieuw.");
