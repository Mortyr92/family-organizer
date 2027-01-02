// Money of the household, in words and numbers. Only plain functions here. Amounts are whole cents.
type Say = (en: string, nl: string) => string;
export type Account = { id: string; name: string; off_budget: boolean; bank: string | null; synced: string | null; balance: number };
export type FlowMonth = { month: string; in: number; out: number };
export type BudgetRow = { id: string; name: string; own?: boolean; budget: number; total: number; left: number };
export type BudgetGroup = { id: string; name: string; income: boolean; categories: BudgetRow[] };
export type MonthSheet = { month: string; tracking: boolean; partial: boolean; moved: { in: number; out: number }; groups: BudgetGroup[]; to_budget: number | null; unsorted: { count: number; in: number; out: number } };
export type Choice = { id: string; name: string; income: boolean; categories: { id: string; name: string }[] };
export type BankProblem = { id: string; name: string; added: number; problem: "login" | "limit" | "first" | "unknown" | "failed" };
export type ActualState = {
  connected: boolean; address: string | null; budget: string | null; problem: string | null; loading: boolean; ready: boolean; last: string | null; edit: boolean; suggestion?: string; started?: boolean | null;
  bank: { possible: boolean; busy: boolean; auto: boolean; last: string | null; problems: BankProblem[]; added: number };
  budgets?: { id: string; name: string; locked: boolean }[]; certificate?: string;
};
/** The household, or the id of a family member. */
export type View = string;
export const FAMILY = "family";
/** The accounts of one person: who can open them, and why this page cannot. */
export type OwnView = { id: string; name: string; mine: boolean; mode: "me" | "code" | "open"; refusal: string | null; digits: boolean };
/** Which locks there are and which are open. */
export type Access = { page_code: boolean; page_open: boolean; page_digits: boolean; me: string | null; views: OwnView[]; nobody: number; admin: boolean };
export type Person = { id: string; name: string };
export type For = { person: string | null; parts: { person: string; amount: number }[]; auto: boolean };
export type PersonYear = { year: string; years: string[]; rest: number; waiting: number; people: (Person & { total: number; categories: { id: string | null; name: string | null; total: number; items: { id: string; date: string; text: string; amount: number }[] }[] })[] };
/** Names between commas, without empty ones and without the same one twice. */
export const splitNames = (text: string) => [...new Map(text.split(/[,\n]/).map(name => name.trim()).filter(Boolean).map(name => [name.toLowerCase(), name])).values()];
export type Owners = Access & { edit: boolean; accounts: { id: string; name: string; closed: boolean; owner: string | null }[]; people: { id: string; name: string; code: boolean }[] };
export type Finance = { state: ActualState; access: Access; view: View; locked?: "finance_locked" | "finance_own_locked" | "finance_private"; edit?: boolean; planned?: boolean; people?: Person[]; accounts?: Account[]; months?: FlowMonth[]; month?: MonthSheet; categories?: Choice[]; unsorted?: number };
export type Transaction = { id: string; date: string; amount: number; account: string; category: string | null; category_name?: string | null; for?: For; payee: string; notes: string; split: boolean; cleared: boolean; sortable: boolean; transfer: boolean; start: boolean; receipt: string | null; learns: boolean };

/** '2026-12' and one further is '2027-01'. */
export function shiftMonth(month: string, step: number) {
  const [year, number] = month.split("-").map(Number), whole = year * 12 + number - 1 + step;
  return `${Math.floor(whole / 12)}-${String(whole % 12 + 1).padStart(2, "0")}`;
}
/** What somebody types as an amount, in cents: 1.250, 1.250,50 and 12.5 all work. Nothing when it is not an amount. */
export function toCents(text: string): number | undefined {
  let value = text.replace(/[\s€]/g, "");
  if (!/^-?[\d.,]+$/.test(value)) return undefined;
  const last = Math.max(value.lastIndexOf(","), value.lastIndexOf(".")), digits = last < 0 ? 0 : value.length - last - 1;
  // A point or comma with three digits behind it divides the thousands.
  const decimals = last >= 0 && digits <= 2;
  value = decimals ? `${value.slice(0, last).replace(/[.,]/g, "")}.${value.slice(last + 1) || "0"}` : value.replace(/[.,]/g, "");
  const cents = Math.round(Number(value) * 100);
  return Number.isFinite(cents) && value !== "" && value !== "-" ? cents : undefined;
}
/** An amount like it is typed in a field: 125 or 12,50. */
export const typed = (cents: number, language: string) => new Intl.NumberFormat(language, { useGrouping: false, minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(cents / 100);
/** The categories where money went in a month, the most first, and what has no category yet. */
export function spending(sheet: MonthSheet) {
  const rows = sheet.groups.filter(group => !group.income).flatMap(group => group.categories.map(row => ({ ...row, group: group.name }))).filter(row => row.total > 0);
  return rows.sort((a, b) => b.total - a.total);
}
/** Budget, spent and left of all categories together. */
export function sums(rows: BudgetRow[]) { return rows.reduce((all, row) => ({ budget: all.budget + row.budget, total: all.total + row.total, left: all.left + row.left }), { budget: 0, total: 0, left: 0 }); }
/** How full the bar of a category is, and whether it is too much. Without a plan there is no bar. */
export function fill(row: BudgetRow): { part: number; over: boolean } {
  const room = row.total + row.left;
  return { part: room > 0 ? Math.min(Math.max(row.total / room, 0), 1) : row.total > 0 ? 1 : 0, over: row.left < 0 };
}
/** What usually goes out, from the whole months before. */
export function usual(months: FlowMonth[], month: string, count = 6) {
  const before = months.filter(value => value.month < month).slice(-count); return before.length < 2 ? undefined : Math.round(before.reduce((sum, value) => sum + value.out, 0) / before.length);
}
/** Why something did not work. */
export const financeProblem = (code: string, s: Say, detail = "") => ({
  actual_login: s("Actual does not accept the password. Check it and try again.", "Actual accepteert het wachtwoord niet. Controleer het en probeer het opnieuw."),
  actual_address: s("Nothing answers at this address, or it is not Actual. Check the address and the port.", "Op dit adres antwoordt niets, of het is geen Actual. Controleer het adres en de poort."),
  actual_budget: s("There is no budget on this server yet, or it was removed. Make one in Actual first.", "Op deze server staat nog geen budget, of het is verwijderd. Maak er eerst een in Actual."),
  actual_locked: s("This budget is encrypted with a password of its own. Family Organizer cannot open that. Switch encryption off in Actual.", "Dit budget is versleuteld met een eigen wachtwoord. Dat kan Family Organizer niet openen. Zet de versleuteling uit in Actual."),
  actual_certificate: s("The certificate of Actual has changed. Connect again in Settings.", "Het certificaat van Actual is veranderd. Koppel opnieuw in Instellingen."),
  actual_gone: s("This was changed or removed in Actual in the meantime. What you see now is up to date again.", "Dit is intussen in Actual veranderd of verwijderd. Wat je nu ziet is weer bijgewerkt."),
  finance_wrong: s("That code is not right.", "Die code klopt niet."),
  finance_wait: s(`Too many wrong codes. Wait ${detail || "a few"} minutes.`, `Te vaak een verkeerde code. Wacht ${detail || "een paar"} ${detail === "1" ? "minuut" : "minuten"}.`),
  finance_locked: s("The page is locked. Give the code again.", "De pagina is vergrendeld. Geef de code opnieuw."),
  finance_own_locked: s("Open your own accounts first with your code.", "Open eerst je eigen rekeningen met je code."),
  finance_private: s("Only the owner can open these accounts.", "Alleen de eigenaar kan deze rekeningen openen."),
  finance_parts: s("Together that is more than what was paid.", "Samen is dat meer dan er betaald is."),
  actual_exists: s("There is one with this name already in Actual.", "Er is in Actual al een met deze naam."),
  finance_not_yours: s("This account belongs to somebody else. Only that person can give it away.", "Deze rekening is van iemand anders. Alleen diegene kan hem weggeven."),
  unauthorized: s("You are not allowed to do this. A parent can change that in Settings, with the family member.", "Dit mag je niet. Een ouder kan dat aanpassen in Instellingen, bij het gezinslid."),
})[code] || s("That did not work with Actual. Try again later.", "Dat lukte niet met Actual. Probeer het later opnieuw.");
/** What is wrong with the bank of one account. */
export const bankProblem = (item: BankProblem, s: Say) => ({
  login: s(`${item.name}: the bank wants permission again. Do that in Actual.`, `${item.name}: de bank wil opnieuw toestemming. Dat doe je in Actual.`),
  limit: s(`${item.name}: the bank was asked too often today. It works again tomorrow.`, `${item.name}: de bank is vandaag te vaak gevraagd. Morgen lukt het weer.`),
  first: s(`${item.name}: do the first time in Actual, with Bank sync.`, `${item.name}: doe de eerste keer in Actual, met Banksynchronisatie.`),
  unknown: s(`${item.name}: this kind of bank connection only works in Actual itself.`, `${item.name}: dit soort bankkoppeling werkt alleen in Actual zelf.`),
  failed: s(`${item.name}: the bank did not answer. It is tried again later.`, `${item.name}: de bank gaf geen antwoord. Later wordt het opnieuw geprobeerd.`),
})[item.problem];
