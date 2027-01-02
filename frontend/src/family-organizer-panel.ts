import { LitElement, html, nothing, type TemplateResult } from "lit";
import { state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import { live } from "lit/directives/live.js";
import { activeAssignee, assigneeIds, calendarDates, calendarPayload, choreCompletion, choreDue, choreForPerson, choreNotifyTime, choreStatus, DEFAULT_DAYPARTS, dayDate, duplicateEvent, eventCategories, eventLayout, eventsOnDay, fraction, isAdminAccount, iso, latestRecipes, localeName, moveDate, nextBirthday, occurrences, photoFrameOn, organizerRoute, presetCapability, recipeChapters, reminderLead, RECIPE_BOOK_ROUTE, resolveGroceryList, shift, unsupportedRecurrence, weekStart, weekStartIndex, type Item } from "./helpers";
import { defineBar } from "./family-bar";
import { barChips, homeNews, type HouseLike, type States } from "./family-news";
import { babycamOf, babycamOpen, babycamPage, defineBabycam, openBabycam, resumeBabycam, watchBabycam, type BabycamSetting } from "./babycam";
import { bellSeconds, cameraFor, defineDoorbell, findBells, readBell, saveBell, showBell, type BellChoice, type BellHass } from "./doorbell";

defineBar("family-organizer-bar");
defineDoorbell("family-organizer-doorbell");
const BABYCAM = "family-organizer-babycam"; defineBabycam(BABYCAM);
import { convertIngredient, parseImportedIngredients } from "./recipe-units";
import "./purchases-page";
import "./finance-page";
import { registerCards } from "./cards";
import { connectSweetHome, locateSweetHome, openPath, storedSweetHome, storeSweetHome } from "./sweet-home";
import { canKiosk, Kiosk, readKiosk, saveKiosk, type KioskHass } from "./kiosk";
import { knownPalette, type Look, menuPlace, menus, paletteLook, palettes, readLook, saveLook, themeMode, themeModes, watchLook } from "./look";
import { paletteStyles } from "./palette-styles";
import { sweetHomeStyles } from "./sweet-home-styles";
import { aisleIds, aisleName, aisleOf, byAisle } from "./aisles";
import { panelStyles } from "./styles";

type Hass = {
  user?: { id: string; is_admin: boolean; name?: string };
  states?: States;
  entities?: Record<string, { device_id?: string | null; area_id?: string | null; hidden?: boolean; entity_category?: string | null; translation_key?: string | null } | undefined>;
  devices?: Record<string, { area_id?: string | null; name?: string | null; name_by_user?: string | null } | undefined>;
  areas?: Record<string, { name: string } | undefined>;
  locale?: { language?: string };
  themes?: { darkMode?: boolean };
  panels?: Record<string, { component_name?: string; url_path?: string } | undefined>;
  callWS<T>(message: Item): Promise<T>;
  fetchWithAuth(path: string, init?: RequestInit): Promise<Response>;
  connection: { subscribeMessage(cb: () => void, message: Item): Promise<() => void> };
};
type Editor = { kind: string; item: Item; resource?: string; collection?: string };
type BirthdayRow = { person: Item; next: ReturnType<typeof nextBirthday> };
function storedSet(key: string) {
  try { return new Set<string>(JSON.parse(localStorage.getItem(key) || "[]")); }
  catch { return new Set<string>(); }
}
function saveSet(key: string, value: Set<string>) {
  localStorage.setItem(key, JSON.stringify([...value]));
}
const resources = ["people", "calendar", "groceries", "chores", "recipes", "contacts", "settings"];
const capabilities = ["manage_people", "manage_calendar_all", "manage_calendar_own", "manage_groceries", "manage_todos", "manage_meal_plan", "manage_chores", "complete_own_chores", "complete_any_chore", "manage_recipes", "manage_contacts", "manage_settings", "manage_calendar_sync", "view_finances"];
const pages = [
  { id: "today", name: "Today", icon: "☀", subtitle: "Everything your family has going on, at a glance." },
  { id: "calendar", name: "Calendar", icon: "▦", subtitle: "A little less juggling. A little more together." },
  { id: "lists", name: "Lists", icon: "☑", subtitle: "To-do, shopping and grocery lists, all in one place." },
  { id: "recipes", name: "Meals", icon: "♧", subtitle: "Good food worth making again." },
  { id: "chores", name: "Tasks & Routines", icon: "✓", subtitle: "Small contributions. A happier home." },
  { id: "treasury", name: "Treasure Room", icon: "🏆", subtitle: "Trade your hard-earned coins for prizes." },
  { id: "finance", name: "Finance", icon: "€", subtitle: "What comes in, what goes out and what is left." },
  { id: "analysis", name: "Analysis", icon: "≋", subtitle: "Months and years next to each other." },
  { id: "contacts", name: "Contacts", icon: "♡", subtitle: "Addresses and birthdays in one place." },
  { id: "settings", name: "Settings", icon: "⚙", subtitle: "Make your organizer feel like home." },
];
/** Pages that are opened from another page, and are not in the menu. */
const innerPages = [{ id: "purchases", name: "Receipts", icon: "€", subtitle: "What was bought, and what it cost." }];
const pageIcons: Record<string, string> = { today: "mdi:weather-sunny", calendar: "mdi:calendar-month", lists: "mdi:format-list-checks", recipes: "mdi:silverware-fork-knife", chores: "mdi:checkbox-marked-circle-plus-outline", treasury: "mdi:treasure-chest", finance: "mdi:wallet", analysis: "mdi:finance", contacts: "mdi:account-multiple", settings: "mdi:cog" };
const listLooks: Record<string, [string, string]> = { groceries: ["mdi:cart-outline", "var(--violet)"], shopping: ["mdi:shopping-outline", "var(--blue)"], todo: ["mdi:clipboard-check-outline", "var(--amber)"] };
const i18n: Record<string, Record<string, string>> = {
  en: {
    settings: "Settings", shopping: "Shopping", lock: "Lock", unlock_title: "Unlock Family Organizer", unlock_text: "Choose your family profile and enter your PIN.", family_member: "Family member", pin: "PIN", unlock: "Unlock", retry: "Retry", try_again: "Try again", getting_together: "Getting your family together…", loading_copy: "Loading your calendar, lists and favorite recipes.",
    save: "Save", cancel: "Cancel", close_dialog: "Close dialog", delete: "Delete", saving: "Saving…", saving_changes: "Saving your changes…", yes: "Yes", no: "No",
    skip_content: "Skip to content", quick_add: "Quick add", family_sync: "YOUR FAMILY, IN SYNC", our_people: "OUR PEOPLE", family_starts: "Your family starts here.", made_together: "Made for everyday together.",
    could_not_load: "Couldn’t load your organizer", check_connection_permissions: "Check your connection and family permissions.", calendar_exported: "Calendar exported. Import the .ics file into any calendar app.", could_not_export_calendar: "Could not export the calendar", recipe_not_found: "Recipe not found", recipe_missing_access: "It may have been deleted or is no longer shared with you.", all_recipes: "All recipes", view_only: "You have a view-only account", ask_admin_permissions: "Ask a family administrator to adjust your permissions.",
    open_ha_navigation: "Open Home Assistant navigation", ha_menu: "HA menu", home_assistant: "Home Assistant",
    role_parent: "Parent", role_child: "Child", role_admin: "Family administrator", permission_overrides: "permission overrides", ha_linked: "HA account linked", ha_not_linked: "No HA account linked", unassigned: "Unassigned", unknown_error: "Unexpected error",
  },
  nl: {
    settings: "Instellingen", shopping: "Boodschappen", lock: "Vergrendel", unlock_title: "Ontgrendel Family Organizer", unlock_text: "Kies je familieprofiel en voer je pincode in.", family_member: "Familielid", pin: "Pincode", unlock: "Ontgrendelen", retry: "Opnieuw", try_again: "Probeer opnieuw", getting_together: "Familieoverzicht laden…", loading_copy: "Je agenda, lijsten en recepten worden geladen.",
    save: "Opslaan", cancel: "Annuleren", close_dialog: "Dialoog sluiten", delete: "Verwijderen", saving: "Opslaan…", saving_changes: "Wijzigingen worden opgeslagen…", yes: "Ja", no: "Nee",
    skip_content: "Ga naar inhoud", quick_add: "Snel toevoegen", family_sync: "JULLIE GEZIN, IN SYNC", our_people: "ONZE MENSEN", family_starts: "Jullie gezin begint hier.", made_together: "Gemaakt voor elke dag samen.",
    could_not_load: "Organizer kon niet worden geladen", check_connection_permissions: "Controleer je verbinding en gezinsrechten.", calendar_exported: "Agenda geëxporteerd. Importeer het .ics-bestand in je agenda-app.", could_not_export_calendar: "Kon de agenda niet exporteren", recipe_not_found: "Recept niet gevonden", recipe_missing_access: "Het recept is verwijderd of niet meer met je gedeeld.", all_recipes: "Alle recepten", view_only: "Je account heeft alleen-lezen toegang", ask_admin_permissions: "Vraag een gezinsbeheerder om je rechten aan te passen.",
    open_ha_navigation: "Open Home Assistant-navigatie", ha_menu: "HA-menu", home_assistant: "Home Assistant",
    role_parent: "Ouder", role_child: "Kind", role_admin: "Gezinsbeheerder", permission_overrides: "rechten aangepast", ha_linked: "HA-account gekoppeld", ha_not_linked: "Geen HA-account gekoppeld", unassigned: "Niet toegewezen", unknown_error: "Onverwachte fout",
  },
};
const i18nMessages: Record<string, Record<string, string>> = {
  en: {},
  nl: {
    "This recipe link is malformed. Showing your cookbook instead.": "Deze receptenlink is ongeldig. Je kookboek wordt getoond.",
    "Enter a 4 to 8 digit PIN.": "Voer een pincode van 4 tot 8 cijfers in.",
    "Incorrect PIN": "Onjuiste pincode",
    "Too many incorrect PIN attempts. Minutes to wait:": "Te vaak een onjuiste pincode ingevoerd. Aantal minuten wachten:",
    "This chore is already completed for today": "Deze klus is vandaag al afgevinkt",
    "This chore is not planned for today": "Deze klus staat vandaag niet gepland",
    "This calendar does not allow that change": "Deze agenda staat die wijziging niet toe",
    "The calendar reported an error:": "De agenda gaf een fout:",
    "Change the time or text of the whole series in the calendar itself": "Wijzig de tijd of tekst van de hele reeks in de agenda zelf",
    "Home Assistant has no AI yet that can look at photos": "Home Assistant heeft nog geen AI die foto’s kan bekijken. Stel die in bij Instellingen → AI voor foto’s",
    "This photo cannot be used": "Deze foto kan niet worden gebruikt",
    "The AI gave an answer that could not be used. Try again or choose another model": "Het antwoord van de AI was niet bruikbaar. Probeer het opnieuw of kies een ander model",
    "The AI took too long. Try again or choose a smaller model": "De AI deed er te lang over. Probeer het opnieuw of kies een kleiner model",
    "The AI reported an error:": "De AI gaf een fout:",
    "Fill in an address or choose a contact with an address": "Vul een adres in of kies een contact met een adres",
    "Add Waze Travel Time in Home Assistant, or fill in the travel time yourself": "Voeg Waze Travel Time toe in Home Assistant, of vul de reistijd zelf in",
    "No route found. Check the address or fill in the travel time yourself": "Geen route gevonden. Controleer het adres of vul de reistijd zelf in",
    "Grocery list not found": "Boodschappenlijst niet gevonden",
    "The notification could not be sent to this device": "De melding kon niet naar dit apparaat worden gestuurd",
    "You can only spend your own coins": "Je kunt alleen je eigen muntjes uitgeven",
    "This family member has no PIN yet": "Dit familielid heeft nog geen pincode",
    "User is not linked to a family person": "Gebruiker is niet gekoppeld aan een familielid",
    "Home Assistant user is already linked": "Deze Home Assistant-gebruiker is al gekoppeld",
    "The event must end after it starts.": "De afspraak moet eindigen na de start.",
    "Choose a recipe or enter a meal name.": "Kies een recept of voer een maaltijdnaam in.",
    "That meal slot is already planned. Edit it from the planner instead.": "Dit maaltijdslot is al ingepland. Bewerk het vanuit de planner.",
    "Enter at least one meal slot.": "Kies minimaal één maaltijdslot.",
    "Enter a valid language code, such as en, de or fr.": "Kies een geldige taalcode, zoals en of nl.",
    "Could not download the page": "Kon de pagina niet downloaden",
    "Could not download the image: the request timed out": "Kon de afbeelding niet downloaden: het duurde te lang",
    "Could not download the image": "Kon de afbeelding niet downloaden",
    "Could not save the image": "Kon de afbeelding niet opslaan",
    "The image is not a supported picture (JPEG, PNG, GIF, WebP or AVIF)": "De afbeelding heeft geen ondersteund formaat (JPEG, PNG, GIF, WebP of AVIF)",
    "The image is larger than": "De afbeelding is groter dan",
    "No recipe data was found on that page. Try copying it in manually.": "Er is geen receptdata gevonden op die pagina. Voeg het recept handmatig toe.",
  },
};
const nlStrings: Record<string, string> = {
  // Shared
  "Saved": "Opgeslagen", "Edit": "Bewerken", "Delete": "Verwijderen", "Remove": "Verwijderen", "Anyone": "Iedereen", "Everyone": "Iedereen", "Family member": "Familielid", "Family members": "Familieleden", "Notes": "Notities", "Name": "Naam", "Date": "Datum", "Title": "Titel", "Description": "Omschrijving", "Assigned to": "Toegewezen aan", "Share with the family": "Delen met het gezin", "All day": "Hele dag", "Not planned": "Niet gepland", "Done ✓": "Klaar ✓", "pts": "ptn", "servings": "porties", "more": "meer", "Main navigation": "Hoofdnavigatie", "Mobile navigation": "Mobiele navigatie", "Dismiss notification": "Melding sluiten", "Household": "Huishouden", "Keep in touch": "Contact houden", "Discover": "Ontdekken", "App only": "Alleen app", "Premium": "Premium", "Help & contact": "Hulp & contact", "Daily planning made calm": "Rustig en overzichtelijk plannen", "A calm, editorial home for everything your family needs.": "Een rustige, redactionele start voor alles wat je gezin nodig heeft.", "Calendar, daily planning and meals.": "Agenda, dagplanning en maaltijden.", "Groceries, todos and chores.": "Boodschappen, taken en klussen.", "Use the organizer on your own tablet or phone.": "Gebruik de organizer op je eigen tablet of telefoon.", "Tidy extras and calmer defaults.": "Handige extra's en rustiger standaardinstellingen.", "Questions, manuals and support.": "Vragen, handleidingen en support.", "Our family in one calm place": "Ons gezin op één rustige plek", "Home": "Home", "Shop": "Winkel", "Support": "Support",
  "people. One shared home.": "mensen. Eén gedeeld thuis.", "Welcome": "Welkom",
  "Copy from Home Assistant user": "Kopiëren van Home Assistant-gebruiker", "Don’t link a Home Assistant user": "Geen Home Assistant-gebruiker koppelen",
  "Keep profile picture in sync with Home Assistant": "Profielfoto synchroon houden met Home Assistant",
  "Only users that aren’t linked to another family member are listed. The name and profile picture are copied over.": "Alleen gebruikers die nog niet aan een ander familielid zijn gekoppeld worden getoond. De naam en profielfoto worden overgenomen.",
  // Groceries
  "SHOPPING LIST": "BOODSCHAPPENLIJST", "Groceries": "Boodschappen", "to buy": "te kopen", "in the basket": "in de mand", "Add item": "Item toevoegen", "Grocery lists": "Boodschappenlijsten", "Group by store": "Groeperen op winkel", "Clear bought": "Gekochte wissen", "Bought items cleared": "Gekochte items gewist", "No store": "Geen winkel", "Moved back to your list": "Terug op je lijst gezet", "Added to the basket": "In de mand gelegd", "A fresh start": "Een frisse start", "No items assigned to this person.": "Geen items toegewezen aan deze persoon.", "Add an item or send ingredients from a recipe.": "Voeg een item toe of stuur ingrediënten vanuit een recept.", "Add your first item": "Voeg je eerste item toe", "A LITTLE ORGANIZATION": "EEN BEETJE ORDE", "One list for every stop": "Eén lijst voor elke winkel", "Keep the supermarket, farmers’ market and pantry runs separate. Matching items merge automatically.": "Houd supermarkt, markt en voorraadkast gescheiden. Gelijke items worden automatisch samengevoegd.", "New list": "Nieuwe lijst", "Edit list": "Lijst bewerken", "Delete list": "Lijst verwijderen", "Deleting a list also removes its grocery items. Keep at least one list.": "Als je een lijst verwijdert, verdwijnen ook de items. Houd minimaal één lijst.", "What’s cooking?": "Wat eten we?", "Plan the week and shop recipe ingredients straight into this list.": "Plan de week en zet receptingrediënten direct op deze lijst.", "Meal planner & recipes →": "Maaltijdplanner & recepten →", "Mark": "Markeer", "bought": "gekocht", "Created by": "Gemaakt door", "a family member": "een familielid",
  // Meal planner
  "Not for this account": "Niet voor dit account", "A parent can change that in Settings, with the family member.": "Een ouder kan dat aanpassen in Instellingen, bij het gezinslid.",
  "LESS “WHAT’S FOR DINNER?”": "MINDER “WAT ETEN WE VANAVOND?”", "Your weekly meal plan": "Jullie weekmenu", "Previous meal week": "Vorige maaltijdweek", "Next meal week": "Volgende maaltijdweek", "This week": "Deze week", "Recipe →": "Recept →", "Plan meal": "Maaltijd plannen", "on": "op", "from": "van", "breakfast": "ontbijt", "lunch": "lunch", "dinner": "diner",
  // Chores
  "TEAMWORK MAKES HOME WORK": "SAMENWERKEN LAAT HET THUIS WERKEN", "The chore board": "Het klussenbord", "New chore": "Nieuwe klus", "Chores for": "Klussen voor", "scheduled": "gepland", "completed": "afgerond", "Nice work!": "Goed gedaan!", "Overdue": "Te laat", "Due": "Uiterlijk", "today": "vandaag", "rotating": "roulerend", "Complete": "Afronden", "Completions are recorded for today": "Afrondingen worden voor vandaag geregistreerd", "Chore completed. Thank you!": "Klus afgerond. Dankjewel!", "All clear for this day": "Alles gedaan voor deze dag", "Schedule a chore to share the load.": "Plan een klus om het werk te verdelen.", "Create a chore": "Klus maken", "You’re browsing another day. Chore completions are recorded for today only.": "Je bekijkt een andere dag. Klusafrondingen worden alleen voor vandaag geregistreerd.", "All scheduled chores": "Alle geplande klussen", "A FRIENDLY LITTLE COMPETITION": "EEN VRIENDELIJKE KLEINE COMPETITIE", "Family leaderboard": "Familieklassement", "Score period": "Scoreperiode", "This month": "Deze maand", "points": "punten", "Meet your team": "Maak kennis met je team", "Add family members in Settings.": "Voeg familieleden toe in Instellingen.", "Last week’s star": "Ster van vorige week", "Last month’s star": "Ster van vorige maand", "A fresh start for everyone": "Een frisse start voor iedereen", "EVERY CONTRIBUTION COUNTS": "ELKE BIJDRAGE TELT", "Recent activity": "Recente activiteit", "Adjust points": "Punten aanpassen", "Manual adjustment": "Handmatige aanpassing", "Completed chore": "Afgeronde klus", "Your story starts here": "Jullie verhaal begint hier", "Completed chores and point adjustments will appear here.": "Afgeronde klussen en puntenaanpassingen verschijnen hier.", "daily": "dagelijks", "weekly": "wekelijks", "monthly": "maandelijks", "one_time": "eenmalig", "interval": "interval",
  // Recipes
  "THE FAMILY COOKBOOK": "HET GEZINSKOOKBOEK", "Favorites, all in one place": "Favorieten, allemaal op één plek", "Import from web": "Importeren van internet", "New recipe": "Nieuw recept", "Search recipes or tags": "Zoek recepten of tags", "Search recipes or tags…": "Zoek recepten of tags…", "Category": "Categorie", "All categories": "Alle categorieën", "Manage categories": "Categorieën beheren", "FROM OUR KITCHEN": "UIT ONZE KEUKEN", "Family favorite": "Gezinsfavoriet", "min": "min", "No recipes match": "Geen recepten gevonden", "Start your family cookbook": "Begin jullie gezinskookboek", "Save a favorite recipe, scale its servings and send ingredients to your lists.": "Bewaar een favoriet recept, pas de porties aan en stuur ingrediënten naar je lijsten.", "Add a recipe": "Recept toevoegen", "All recipes": "Alle recepten", "Edit recipe": "Recept bewerken", "FROM THE FAMILY COOKBOOK": "UIT HET GEZINSKOOKBOEK", "Prep": "Voorbereiding", "Cook": "Bereiding", "Plan this meal": "Deze maaltijd plannen", "Ingredients": "Ingrediënten", "Decrease servings": "Minder porties", "Increase servings": "Meer porties", "Servings": "Porties", "automatically scaled from": "automatisch omgerekend vanaf", "Check ingredients to send to your grocery lists.": "Vink ingrediënten aan om ze naar je boodschappenlijsten te sturen.", "List for": "Lijst voor", "ingredients sent to your grocery lists": "ingrediënten naar je boodschappenlijsten gestuurd", "Add selected to groceries": "Selectie aan boodschappen toevoegen", "LET’S MAKE SOMETHING GOOD": "LATEN WE IETS LEKKERS MAKEN", "Method": "Bereidingswijze", "No instructions yet. Edit this recipe to add the method.": "Nog geen bereidingswijze. Bewerk dit recept om stappen toe te voegen.", "New category": "Nieuwe categorie",
  // Today
  "Good morning": "Goedemorgen", "Good afternoon": "Goedemiddag", "Good evening": "Goedenavond", "A quiet calendar": "Een rustige agenda", "event": "afspraak", "events": "afspraken", "chore": "klus", "chores": "klussen", "to do": "te doen", "turns": "wordt", "soon turns": "wordt binnenkort", "another year": "een jaar ouder", "today 🎉": "vandaag 🎉", "in": "over", "day": "dag", "days": "dagen", "TODAY’S AGENDA": "AGENDA VAN VANDAAG", "Calendar": "Agenda", "Open calendar →": "Agenda openen →", "Nothing scheduled today.": "Niets gepland vandaag.", "COMING UP": "BINNENKORT", "Add an event": "Afspraak toevoegen", "WHAT’S FOR DINNER?": "WAT ETEN WE VANAVOND?", "Meals": "Maaltijden", "Meal planner →": "Maaltijdplanner →", "SHOPPING": "BOODSCHAPPEN", "Shopping lists →": "Boodschappenlijsten →", "TO DO": "TAKEN", "open": "open", "To-do lists →": "Takenlijsten →", "Nice, one less thing": "Mooi, weer één minder", "Add to-do": "Taak toevoegen", "CHORES": "KLUSSEN", "Chore board →": "Klussenbord →", "No chores due today.": "Geen klussen voor vandaag.", "FAMILY JOURNAL": "GEZINSDAGBOEK", "Latest moment": "Laatste moment", "Journal →": "Dagboek →", "Write down something worth remembering.": "Schrijf iets op dat je wilt onthouden.", "New entry": "Nieuw item",
  // Todos
  "Need groceries instead?": "Toch boodschappen nodig?",
  // Journal
  "Record first words, big wins and ordinary days you don’t want to forget.": "Leg eerste woordjes, grote overwinningen en gewone dagen vast die je niet wilt vergeten.", "No entries for this family member yet.": "Nog geen items voor dit familielid.", "Write the first entry": "Schrijf het eerste item",
  // Shared fallback
  "Other": "Overig",
  // Birthdays
  "CELEBRATE TOGETHER": "SAMEN VIEREN", "Upcoming birthdays": "Aankomende verjaardagen", "Add a person": "Persoon toevoegen", "Today 🎉": "Vandaag 🎉", "Tomorrow": "Morgen", "No birthdays yet": "Nog geen verjaardagen", "Add a birthday to each family member in Settings and we’ll count down for you.": "Voeg bij Instellingen een verjaardag toe aan elk familielid en wij tellen af.", "Family members without a birthday": "Familieleden zonder verjaardag", "Add birthday": "Verjaardag toevoegen",
  // Dialog
  "FAMILY ORGANIZER": "FAMILY ORGANIZER", "Calendar event": "Agenda-afspraak", "Make time for what matters": "Maak tijd voor wat belangrijk is", "Shopping item": "Boodschap", "Remember it before you forget it": "Noteer het voor je het vergeet", "To-do": "Taak", "Get it off your mind and onto the list": "Uit je hoofd, op de lijst", "Planned meal": "Geplande maaltijd", "Give dinner a little direction": "Geef het avondeten richting", "Family chore": "Gezinsklus", "Share the load, celebrate the effort": "Verdeel het werk, vier de inzet", "Favorite recipe": "Favoriet recept", "Keep a good thing close": "Bewaar wat lekker is", "Journal entry": "Dagboekitem", "Save a moment worth remembering": "Bewaar een moment om te onthouden",
  "All to-dos on this list will also be removed.": "Alle taken op deze lijst worden ook verwijderd.", "All grocery items on this list will also be removed.": "Alle boodschappen op deze lijst worden ook verwijderd.", "Recipes are kept. Child categories move to the parent.": "Recepten blijven bewaard. Subcategorieën gaan naar de bovenliggende categorie.", "This removes the entire repeating event series.": "Hiermee verwijder je de hele herhalende reeks.", "This cannot be undone.": "Dit kan niet ongedaan worden gemaakt.", "this item": "dit item",
  // Event form
  "Does not repeat": "Herhaalt niet", "Every day": "Elke dag", "Every week": "Elke week", "Every month": "Elke maand", "Every year": "Elk jaar", "Keep existing:": "Huidige behouden:", "Event title": "Titel afspraak", "Location": "Locatie", "Starts on": "Begint op", "Ends on (inclusive for all-day)": "Eindigt op (inclusief bij hele dag)", "Start time": "Starttijd", "End time": "Eindtijd", "All-day event (time fields are ignored)": "Hele dag (tijden worden genegeerd)", "Repeat": "Herhalen", "Reminder": "Herinnering", "Family default": "Gezinsstandaard", "No reminder": "Geen herinnering", "At start": "Bij aanvang", "5 minutes before": "5 minuten vooraf", "15 minutes before": "15 minuten vooraf", "30 minutes before": "30 minuten vooraf", "1 hour before": "1 uur vooraf", "2 hours before": "2 uur vooraf", "1 day before": "1 dag vooraf",
  // Grocery / list / todo forms
  "Item name": "Naam item", "Quantity": "Aantal", "Unit": "Eenheid", "cups, kg, packs…": "stuks, kg, pakken…", "Grocery list": "Boodschappenlijst", "Store": "Winkel", "List name": "Naam lijst", "Default store": "Standaardwinkel", "What needs doing?": "Wat moet er gebeuren?", "List": "Lijst", "Due date": "Deadline",
  // Recipe import / journal forms
  "Recipe page URL": "URL van de receptpagina", "We read the recipe details most cooking sites publish, then let you review before saving.": "We lezen de receptgegevens die de meeste kooksites publiceren en laten je alles controleren voordat je opslaat.", "What happened?": "Wat is er gebeurd?", "First steps, a big win, a funny thing someone said…": "Eerste stapjes, een grote overwinning, iets grappigs dat iemand zei…", "Photo URLs (one per line)": "Foto-URL’s (één per regel)",
  // Meal / chore / points forms
  "Points (negative to subtract)": "Punten (negatief om af te trekken)", "Reason": "Reden", "Type to search your recipes…": "Zoek in recepten",
  // Recipe / category / person forms
  "Recipe title": "Titel recept", "Tags (comma separated)": "Tags (gescheiden door komma’s)", "Image URL": "Afbeeldings-URL", "Base servings": "Basisporties", "Prep time (minutes)": "Voorbereidingstijd (minuten)", "Cook time (minutes)": "Bereidingstijd (minuten)", "Categories": "Categorieën", "Ingredients (one per line: quantity, optional unit, name)": "Ingrediënten (één per regel: hoeveelheid, eventueel eenheid, naam)", "Method (one step per line)": "Bereidingswijze (één stap per regel)", "Category name": "Naam categorie", "Parent category": "Bovenliggende categorie", "Root category": "Hoofdcategorie", "Family color": "Gezinskleur", "Home Assistant user ID": "Home Assistant-gebruikers-ID", "Profile picture URL": "URL profielfoto", "Birthday": "Verjaardag", "Role preset": "Rol", "Parent (all rights)": "Ouder (alle rechten)", "Child (limited rights)": "Kind (beperkte rechten)", "PIN code (4-8 digits)": "Pincode (4-8 cijfers)", "Enter new PIN to change": "Voer een nieuwe pincode in om te wijzigen", "Set a PIN": "Stel een pincode in", "Remove existing PIN for this family member": "Bestaande pincode van dit familielid verwijderen", "The user ID links this person’s Home Assistant account. Permission overrides take priority over their role preset.": "Het gebruikers-ID koppelt het Home Assistant-account van deze persoon. Aangepaste rechten gaan vóór de rol.", "Permission overrides": "Aangepaste rechten", "Use role preset": "Volg rol", "Allow": "Toestaan", "Deny": "Weigeren",
  // Preferences form
  "Appearance default": "Standaarduiterlijk", "Follow Home Assistant": "Volg Home Assistant", "Light": "Licht", "Dark": "Donker", "Day overview position": "Positie dagoverzicht", "Left": "Links", "Right": "Rechts", "Collapse day overview by default": "Dagoverzicht standaard inklappen", "Week starts": "Week begint op", "Monday": "Maandag", "Sunday": "Zondag", "Time format": "Tijdnotatie", "24 hour": "24 uur", "12 hour": "12 uur", "Default calendar view": "Standaard agendaweergave", "Month": "Maand", "Week": "Week", "Day": "Dag", "Grocery default": "Standaard boodschappenlijst", "Weekly groceries": "Wekelijkse boodschappen", "Daily groceries": "Dagelijkse boodschappen", "Random list": "Willekeurige lijst", "Meal slots": "Maaltijdvakken", "Breakfast": "Ontbijt", "Lunch": "Lunch", "Dinner": "Diner", "Stores (comma separated)": "Winkels (gescheiden door komma’s)", "Competition default": "Standaard competitie", "Language": "Taal", "Calendar sync interval (minutes)": "Synchronisatie-interval agenda (minuten)", "Send event reminders": "Herinneringen voor afspraken sturen", "Default reminder (minutes before)": "Standaardherinnering (minuten vooraf)", "Notify service (e.g. mobile_app_phone)": "Notificatiedienst (bijv. mobile_app_phone)", "Leave empty for Home Assistant notifications": "Laat leeg voor Home Assistant-meldingen", "Daily agenda time (optional)": "Tijd dagelijkse agenda (optioneel)",
  // Permission capability labels
  "manage contacts": "contacten beheren", "manage people": "personen beheren", "manage calendar all": "hele agenda beheren", "manage calendar own": "eigen agenda beheren", "manage groceries": "boodschappen beheren", "manage todos": "taken beheren", "manage meal plan": "maaltijdplanning beheren", "manage chores": "klussen beheren", "complete own chores": "eigen klussen afronden", "complete any chore": "alle klussen afronden", "manage recipes": "recepten beheren", "manage journal": "dagboek beheren", "view finances": "uitgaven en bonnen bekijken", "manage settings": "instellingen beheren", "manage calendar sync": "agendasynchronisatie beheren",
};
const pageText: Record<string, { en: [string, string]; nl: [string, string] }> = {
  today: { en: ["Today", "Everything your family has going on, at a glance."], nl: ["Vandaag", "Alles wat je gezin gepland heeft, in één oogopslag."] },
  calendar: { en: ["Calendar", "A little less juggling. A little more together."], nl: ["Agenda", "Minder gedoe. Meer samen."] },
  groceries: { en: ["Shopping", "From the weekly plan to the shopping basket."], nl: ["Boodschappen", "Van weekplanning naar boodschappenmand."] },
  todos: { en: ["To Do", "Lists for everything that isn’t groceries."], nl: ["Taken", "Lijstjes voor alles behalve boodschappen."] },
  recipes: { en: ["Meals", "Good food worth making again."], nl: ["Maaltijden", "Lekkere recepten om vaker te maken."] },
  chores: { en: ["Tasks & Routines", "Small contributions. A happier home."], nl: ["Taakjes & Routines", "Kleine bijdragen, een fijner thuis."] },
  lists: { en: ["Lists", "To-do, shopping and grocery lists, all in one place."], nl: ["Lijstjes", "Taken, boodschappen en winkellijstjes, allemaal op \u00e9\u00e9n plek."] },
  contacts: { en: ["Contacts", "Addresses and birthdays in one place."], nl: ["Contacten", "Adressen en verjaardagen op één plek."] },
  treasury: { en: ["Treasure Room", "Trade your hard-earned coins for prizes."], nl: ["Schatkamer", "Wissel je verdiende muntjes in voor prijzen."] },
  finance: { en: ["Finance", "What comes in, what goes out and what is left."], nl: ["Financiën", "Wat er binnenkomt, wat eruit gaat en wat er over is."] },
  analysis: { en: ["Analysis", "Months and years next to each other."], nl: ["Analyse", "Maanden en jaren naast elkaar."] },
  purchases: { en: ["Receipts", "What was bought, and what it cost."], nl: ["Bonnen", "Wat er gekocht is, en wat het kostte."] },
  settings: { en: ["Settings", "Make your organizer feel like home."], nl: ["Instellingen", "Maak je organizer helemaal van jullie."] },
};

export class FamilyOrganizerPanel extends LitElement {
  @state() private page = "today";
  @state() private data: Record<string, Item> = {};
  @state() private selectedDay = iso(new Date());
  @state() private calendarView = "list";
  @state() private personFilter = new Set<string>();
  @state() private listId = "default";
  @state() private groceryAssignee = "";
  @state() private groupAisles = localStorage.getItem("family-organizer-group-aisles") !== "false";
  @state() private idleMinutes = Number(localStorage.getItem("family-organizer-idle-minutes")) || 0;
  @state() private haCalendars?: Item[];
  @state() private contactQuery = "";
  @state() private travelResult = "";
  @state() private scanned?: Item[];
  @state() private scanning = false;
  @state() private aiEntities?: Item[];
  /** Supermarket offers and spelling suggestions per item, for the lists that ask for them. */
  @state() private offers: Item = {};
  @state() private offerStores?: Item;
  /** What is probably running out, for who turned that on. */
  @state() private restock: Item = {};
  @state() private folder?: Item;
  @state() private frame?: { photos: string[]; index: number; url: string };
  /** The photo frame on this device: "true", "false", or "" to do what is chosen for the user. */
  @state() private framePhotos = localStorage.getItem("family-organizer-idle-photos") || "";
  private askedUsers = false;
  private askedDevices = false;
  private folderPath: Item[] = [];
  private frameTimer?: number;
  @state() private tags?: Item[];
  private lastActivity = Date.now();
  private idleTimer?: number;
  private noteActivity = () => { this.lastActivity = Date.now(); };
  @state() private mealWeek = 0;
  @state() private scorePeriod = "week";
  @state() private recipeSearch = "";
  @state() private recipeCategory = "";
  @state() private recipeId = "";
  @state() private recipeBook = false;
  @state() private recipeFromBook = false;
  @state() private bookPage = 0;
  @state() private bookSingle = false;
  @state() private servings: Record<string, number> = {};
  @state() private selectedIngredients: Record<string, Set<number>> = {};
  @state() private routes: Record<string, Record<string, string>> = {};
  @state() private look: Look = readLook();
  private kiosk = new Kiosk(this, () => this._hass as KioskHass | undefined);
  @state() private sweetHome = storedSweetHome();
  @state() private error = "";
  @state() private calendarOverlay: "date" | "filters" | "views" | null = null;
  @state() private hiddenCalendarSources = storedSet("family-organizer-hidden-calendar-sources");
  @state() private hiddenCalendarCategories = storedSet("family-organizer-hidden-calendar-categories");
  @state() private notice = "";
  @state() private pinPersonId = localStorage.getItem("family-organizer-person-id") || "";
  @state() private todayPersonId = localStorage.getItem("family-organizer-today-person-id") || "";
  @state() private settingsPinPersonId = localStorage.getItem("family-organizer-settings-person-id") || "";
  @state() private settingsUnlocked = false;
  @state() private pinCapabilites?: Record<string, boolean>;
  @state() private loading = true;
  @state() private saving = false;
  @state() private editor?: Editor;
  private ingredientDraft: Item[] = [];
  @state() private mealTitleQuery = "";
  @state() private haUsers: Item[] = [];
  @state() private notifyDevices?: Item[];
  @state() private calendarSearch = "";
  @state() private celebrate = false;
  @state() private coinCelebration = false;
  @state() private choresManageOpen = false;
  @state() private choresManageUnlocked = false;
  @state() private choresPinPersonId = localStorage.getItem("family-organizer-chores-person-id") || "";
  @state() private treasuryManageOpen = false;
  @state() private treasuryManageUnlocked = false;
  @state() private treasuryPersonId = "";
  @state() private pendingFreeCompletion?: Item;
  @state() private pointsCelebration?: { personId: string; from: number; to: number; progress: number };
  private _hass?: Hass;
  private unsubscribe?: () => void;
  /** The house of Family Home, for what it has to tell in the bar. */
  @state() private homeHouse?: HouseLike;
  private stopHome?: () => void;
  /** The baby cam, as it is set in Family Home. */
  @state() private babycam: BabycamSetting = {};
  private stopBabycam?: () => void;
  private stopLook?: () => void;
  private subscribing = false;
  private initialized = false;
  private loadSequence = 0;
  private returnFocus?: HTMLElement;
  private localOverview?: boolean;
  private bookTurn: "" | "next" | "prev" = "";
  private bookPageCount = 0;
  private bookTouch?: { x: number; y: number };
  // Below this width the recipe book shows one page at a time instead of a two-page spread.
  private bookMedia = window.matchMedia("(max-width:900px)");
  private syncBookLayout = () => { this.bookTurn = ""; this.bookSingle = this.bookMedia.matches; };
  private bookTouchStart = { passive: true, handleEvent: (event: TouchEvent) => {
    const touch = event.touches[0];
    this.bookTouch = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : undefined;
  } };
  private bookTouchEnd = { passive: true, handleEvent: (event: TouchEvent) => {
    const start = this.bookTouch, touch = event.changedTouches[0];
    this.bookTouch = undefined;
    if (!start || !touch) return;
    const dx = touch.clientX - start.x, dy = touch.clientY - start.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) this.turnBook(dx < 0 ? 1 : -1);
  } };

  set hass(value: Hass) {
    const first = !this._hass;
    this._hass = value;
    if (first) { if (this.isConnected) resumeBabycam(BABYCAM, value as unknown as BellHass); this.kiosk.apply(); void this.load(); void this.findSweetHome(); void this.loadHome(); }
    this.requestUpdate();
  }
  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("hashchange", this.readRoute);
    this.syncLook();
    this.stopBabycam = watchBabycam(this.babycamChanged); this.babycamChanged(); if (this._hass) resumeBabycam(BABYCAM, this._hass as unknown as BellHass);
    this.stopLook = watchLook(this.syncLook); this.kiosk.connect();
    this.bookMedia.addEventListener("change", this.syncBookLayout);
    this.syncBookLayout();
    for (const name of ["pointerdown", "keydown", "wheel", "touchmove"]) window.addEventListener(name, this.noteActivity, { passive: true });
    this.idleTimer = window.setInterval(() => this.checkIdle(), 15000);
    this.readRoute();
    if (this._hass) { void this.load(); void this.findSweetHome(); void this.loadHome(); }
  }
  /** The house of Family Home: which device is the washing machine, which sensors measure the air of a room. */
  private async loadHome() {
    if (this.homePanel !== "family-home" || !this._hass) return;
    try {
      const home = await this._hass.callWS<{ house?: HouseLike; babycam?: BabycamSetting }>({ type: "family_home/get" }); this.homeHouse = home.house || undefined; this.babycam = home.babycam || {};
      if (!this.stopHome && this.isConnected) { const stop = await this._hass.connection.subscribeMessage(() => void this.loadHome(), { type: "family_home/subscribe" }); if (this.isConnected) this.stopHome = stop; else stop(); }
    } catch { this.homeHouse = undefined; }
  }
  /** It starts or stops: this page becomes small or normal again, and the photo frame goes away. */
  private babycamChanged = () => { this.toggleAttribute("babycam", babycamOpen()); if (babycamOpen() && this.frame) this.stopFrame(); this.requestUpdate(); };
  private openBabycam = () => { const camera = babycamOf(this.babycam); if (camera && this._hass) openBabycam(BABYCAM, this._hass as unknown as BellHass, { camera, language: this.locale }); };
  /** The bar at the top: the time, what is going on in the house, and the weather, doors and climate. */
  private bar() {
    const hass = this._hass; if (!hass) return nothing;
    const states = hass.states || {}, s = (en: string, nl: string) => this.s(en, nl), inside = (this.homeHouse?.floors || []).flatMap(floor => floor.rooms).filter(room => !room.outdoor && (room as { sensor?: string }).sensor).map(room => (room as { sensor?: string }).sensor!);
    return html`<family-organizer-bar class="top-bar" ?babycam=${!!babycamOf(this.babycam)} ?dark=${paletteLook(this.look.palette, this.look.theme, this._hass?.themes?.darkMode).look === "dark"} @babycam=${this.openBabycam} .hass=${hass} .language=${this.locale} ?twelve=${this.settingsData.time_format === "12"} news-title="Family Home" .news=${homeNews(this.homeHouse, states, hass, s, this.housePath || "/family-home")} .chips=${barChips(states, hass, s, inside)}></family-organizer-bar>`;
  }
  private syncLook = () => { this.look = readLook(this.settingsData); };
  /** Where the dashboard of the house is; looked up each time the page opens. */
  private async findSweetHome() {
    const home = await locateSweetHome(this._hass!);
    this.sweetHome = home;
    storeSweetHome(home);
  }
  protected updated() {
    if (this.page === "settings" && !this.loading && !this.askedDevices && this.adminAccount("manage_settings")) { this.askedDevices = true; void this.loadNotifyDevices(); }
    const frame = this.renderRoot.querySelector<HTMLDialogElement>("dialog.photo-frame");
    if (frame && !frame.open) frame.showModal();
    const scroll = this.renderRoot.querySelector(".time-scroll") as HTMLElement | null;
    if (scroll && !scroll.dataset.scrolled) { scroll.dataset.scrolled = "1"; scroll.scrollTop = 7 * 60; }
  }
  disconnectedCallback() {
    this.lockPin();
    for (const name of ["pointerdown", "keydown", "wheel", "touchmove"]) window.removeEventListener(name, this.noteActivity);
    window.clearInterval(this.idleTimer);
    this.stopFrame();
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.stopHome?.();
    this.stopHome = undefined;
    window.removeEventListener("hashchange", this.readRoute);
    this.stopBabycam?.(); this.stopLook?.(); this.kiosk.disconnect();
    this.bookMedia.removeEventListener("change", this.syncBookLayout);
    super.disconnectedCallback();
  }
  private readRoute = () => {
    const route = organizerRoute(location.hash);
    if (route) {
      this.page = route.page; this.showRecipeRoute(route.recipeId);
      this.lockPin();
      if (route.malformed) this.notice = this.tm("This recipe link is malformed. Showing your cookbook instead.");
    }
  };
  private navigate(page: string, id = "") {
    this.page = page; this.showRecipeRoute(id);
    this.lockPin();
    location.hash = `fo/${page}${id ? `/${encodeURIComponent(id)}` : ""}`;
  }
  /** A tablet on the wall goes back to today's page when nobody uses it. */
  private checkIdle() {
    if (this.look.menu === "top" && !this.editor) this.requestUpdate(); // Keep the clock at the top running.
    if (this.saving) return;
    const idle = Date.now() - this.lastActivity, frame = this.frameOn && !babycamOpen() && idle >= this.frameMinutes * 60000;
    if (!frame && !(this.idleMinutes && idle >= this.idleMinutes * 60000)) return;
    const today = iso(new Date());
    if (this.editor) this.closeEditor();
    if (this.selectedDay !== today) this.selectedDay = today;
    if (this.page !== "today") this.navigate("today");
    if (frame && !this.frame) void this.startFrame();
    else if (this.frame) this.requestUpdate(); // Keep the clock running.
  }
  private get userId() { return String(this._hass?.user?.id || ""); }
  private get frameOn() { return photoFrameOn(this.framePhotos, this.settingsData.photo_frame_users, this.userId); }
  private get frameMinutes() { return this.settingsData.photo_frame_minutes || this.idleMinutes || 5; }
  private setFrame(value: string) {
    this.framePhotos = value; this.lastActivity = Date.now();
    if (value) localStorage.setItem("family-organizer-idle-photos", value); else localStorage.removeItem("family-organizer-idle-photos");
  }
  /** The photo frame: for which users, whether this device does something else, and which photos. */
  /** The camera of the doorbell on the whole screen when somebody rings; every tablet and phone has its own choice. */
  private bellChoice() {
    const hass = this._hass as unknown as BellHass | undefined, states = hass?.states || {}, name = (id: string) => String(states[id]?.attributes.friendly_name || id), bells = findBells(states, hass), value = readBell(), own = cameraFor(bells[0], states, hass), title = this.s("When somebody rings", "Als er wordt aangebeld"), save = (change: Partial<BellChoice>) => { saveBell(change); this.requestUpdate(); };
    const cameras = Object.keys(states).filter(id => id.startsWith("camera.")).sort((a, b) => name(a).localeCompare(name(b)));
    return html`<hr><span class="eyebrow">${this.s("AT THE DOOR", "AAN DE DEUR")}</span><h3>${this.titleIcon("mdi:doorbell-video", "var(--blue)")}${title}</h3><p class="muted">${this.s("The camera of the doorbell fills the screen, on every page of Family Organizer and Family Home. Only for this device.", "De camera van de deurbel komt groot in beeld, op elke pagina van Family Organizer en Family Home. Alleen voor dit apparaat.")}</p>
      <div class="theme-options layout-options" role="group" aria-label=${title}>${[true, false].map(on => html`<button class=${value.on === on ? "active" : ""} aria-pressed=${value.on === on} @click=${() => save({ on })}><ha-icon icon=${on ? "mdi:doorbell-video" : "mdi:bell-off-outline"} aria-hidden="true"></ha-icon>${on ? this.s("Show the camera", "Camera tonen") : this.s("Nothing", "Niets doen")}</button>`)}</div>
      ${value.on ? html`<label class="idle-choice">${this.s("Camera", "Camera")}<select @change=${(e: Event) => save({ camera: (e.target as HTMLSelectElement).value })}><option value="" ?selected=${!value.camera}>${this.s("Automatic", "Automatisch")}${own ? ` (${name(own)})` : ""}</option>${cameras.map(id => html`<option value=${id} ?selected=${value.camera === id}>${name(id)}</option>`)}</select></label>
        <label class="idle-choice">${this.s("Closes after", "Sluit na")}<select @change=${(e: Event) => save({ seconds: Number((e.target as HTMLSelectElement).value) })}>${bellSeconds.map(seconds => html`<option value=${seconds} ?selected=${value.seconds === seconds}>${seconds < 60 ? `${seconds} s` : `${seconds / 60} min`}</option>`)}</select></label>` : nothing}
      ${bells.length ? nothing : html`<p class="muted">${this.s("No doorbell was found in Home Assistant.", "Er is geen deurbel gevonden in Home Assistant.")}</p>`}
      <div class="toolbar-actions"><button @click=${showBell}>${this.s("Show now", "Nu bekijken")}</button></div>`;
  }
  private frameChoice(settings: Item) {
    const manage = this.can("manage_settings"), users: string[] = settings.photo_frame_users || [], follows = users.includes(this.userId), title = this.s("Photo frame", "Fotolijst");
    if (manage && this.can("manage_people") && !this.askedUsers) { this.askedUsers = true; void this.loadHaUsers(); }
    const save = (values: Item) => void this.action(() => this._hass!.callWS({ type: "family_organizer/settings", settings: values }), this.s("Saved", "Opgeslagen"));
    const choices: [string, string, string][] = [["", "mdi:account", follows ? this.s("As the user (on)", "Als de gebruiker (aan)") : this.s("As the user (off)", "Als de gebruiker (uit)")], ["true", "mdi:image-frame", this.s("On", "Aan")], ["false", "mdi:image-off-outline", this.s("Off", "Uit")]];
    return html`<hr><span class="eyebrow">${this.s("WHEN NOBODY IS THERE", "ALS ER NIEMAND IS")}</span><h3>${this.titleIcon("mdi:image-frame", "var(--amber)")}${title}</h3><p class="muted">${this.s("Shows photos with the time and the next events when nobody touches the screen.", "Toont foto’s met de tijd en de volgende afspraken als niemand het scherm aanraakt.")}</p>
      ${manage && this.haUsers.length ? html`<h4 class="layout-title">${this.s("Users with the photo frame", "Gebruikers met de fotolijst")}</h4><div class="frame-users" role="group" aria-label=${this.s("Users with the photo frame", "Gebruikers met de fotolijst")}>${this.haUsers.map((user: Item) => html`<label class="check"><input type="checkbox" .checked=${users.includes(user.id)} ?disabled=${this.saving} @change=${(e: Event) => save({ photo_frame_users: this.haUsers.map((other: Item) => other.id).filter(id => id === user.id ? (e.target as HTMLInputElement).checked : users.includes(id)) })}>${user.name || user.id}${user.id === this.userId ? html` <small class="muted">${this.s("signed in here", "hier ingelogd")}</small>` : nothing}</label>`)}</div>` : nothing}
      <h4 class="layout-title">${this.s("On this device", "Op dit apparaat")}</h4><div class="theme-options layout-options" role="group" aria-label=${this.s("Photo frame on this device", "Fotolijst op dit apparaat")}>${choices.map(([value, icon, name]) => html`<button class=${this.framePhotos === value ? "active" : ""} aria-pressed=${this.framePhotos === value} @click=${() => this.setFrame(value)}><ha-icon icon=${icon} aria-hidden="true"></ha-icon>${name}</button>`)}</div>
      ${manage ? html`<label class="idle-choice">${this.s("Starts after", "Begint na")}<select ?disabled=${this.saving} @change=${(e: Event) => save({ photo_frame_minutes: Number((e.target as HTMLSelectElement).value) })}>${[...new Set([1, 2, 5, 10, 15, 30, 60, this.frameMinutes])].sort((a, b) => a - b).map(minutes => html`<option value=${minutes} ?selected=${minutes === this.frameMinutes}>${minutes} min</option>`)}</select></label>` : nothing}
      <div class="toolbar-actions">${this.addButton(settings.photo_folder ? `${this.s("Photo folder", "Fotomap")}: ${settings.photo_folder_name}` : this.s("Choose photo folder", "Fotomap kiezen"), "photo-frame", manage)}<button @click=${() => void this.startFrame()}>${this.s("Show now", "Nu bekijken")}</button></div>`;
  }
  /** Images in the chosen folder and the folders directly in it. */
  private async listPhotos(folder: string, deep = true): Promise<string[]> {
    const result = await this._hass!.callWS<Item>({ type: "media_source/browse_media", media_content_id: folder });
    const children: Item[] = result.children || [];
    const photos = children.filter(child => this.isPhoto(child)).map(child => child.media_content_id);
    if (deep) for (const child of children.filter(value => value.can_expand).slice(0, 25)) photos.push(...await this.listPhotos(child.media_content_id, false).catch(() => []));
    return photos;
  }
  private isPhoto(child: Item) { return child.media_class === "image" || String(child.media_content_type || "").startsWith("image/"); }
  private async startFrame() {
    if (babycamOpen()) return;
    this.frame = { photos: [], index: -1, url: "" };
    try {
      const photos = this.settingsData.photo_folder ? await this.listPhotos(this.settingsData.photo_folder) : [];
      for (let i = photos.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [photos[i], photos[j]] = [photos[j], photos[i]]; }
      if (!this.frame) return;
      this.frame = { photos, index: -1, url: "" };
      await this.nextPhoto();
    } catch { /* Without photos the frame still shows the time and the calendar. */ }
    window.clearInterval(this.frameTimer);
    if (this.frame) this.frameTimer = window.setInterval(() => void this.nextPhoto(), 30000);
  }
  private async nextPhoto() {
    const frame = this.frame;
    if (!frame?.photos.length) return;
    const index = (frame.index + 1) % frame.photos.length;
    this.frame = { ...frame, index };
    try {
      const media = await this._hass!.callWS<Item>({ type: "media_source/resolve_media", media_content_id: frame.photos[index] });
      if (this.frame?.index === index) this.frame = { ...this.frame, url: media.url };
    } catch { /* The next photo follows by itself. */ }
  }
  private stopFrame() { window.clearInterval(this.frameTimer); this.frame = undefined; this.lastActivity = Date.now(); }
  private photoFrame() {
    const now = new Date(), today = iso(now);
    const events = occurrences((this.data.calendar?.items || []).filter((event: Item) => event.shared !== false), today, shift(today, 1))
      .filter(event => new Date(event.occurrence_end) > now).slice(0, 4);
    return html`<dialog class="photo-frame" aria-label=${this.s("Photo frame", "Fotolijst")} @click=${() => this.stopFrame()} @cancel=${() => this.stopFrame()} @keydown=${() => this.stopFrame()}>
      ${this.frame!.url ? html`<img class="frame-back" src=${this.frame!.url} alt=""><img class="frame-photo" src=${this.frame!.url} alt="" @error=${() => { if (this.frame) this.frame = { ...this.frame, url: "" }; }}>` : nothing}
      <div class="frame-info"><div><strong class="frame-clock">${this.time(now.toISOString())}</strong><span>${this.date(today)}</span></div>
        ${events.length ? html`<ul>${events.map(event => { const day = iso(new Date(event.occurrence_start)); return html`<li><span class="event-dot" style=${`background:${this.eventColor(event)}`}></span>${day > today ? `${this.x("Tomorrow")} ` : ""}${event.all_day ? "" : `${this.time(event.occurrence_start)} `}${event.title}</li>`; })}</ul>` : nothing}</div>
    </dialog>`;
  }
  private async browse(folder?: Item) {
    if (folder) { const at = this.folderPath.indexOf(folder); this.folderPath = at < 0 ? [...this.folderPath, folder] : this.folderPath.slice(0, at + 1); } else this.folderPath = [];
    this.folder = undefined;
    try { this.folder = await this._hass!.callWS<Item>({ type: "media_source/browse_media", ...(folder ? { media_content_id: folder.media_content_id } : {}) }); }
    catch (error) { this.folder = { children: [] }; this.error = this.message(error); }
  }
  private folderFields() {
    const children: Item[] = this.folder?.children || [], here = this.folderPath.at(-1), photos = children.filter(child => this.isPhoto(child)).length;
    return html`<p class="muted full">${this.s("Choose a folder from the Home Assistant media page. You can upload photos there too.", "Kies een map van de Media-pagina van Home Assistant. Daar kun je ook foto’s uploaden.")}</p>
      <div class="full folder-path"><button type="button" @click=${() => void this.browse()}>${this.s("Media", "Media")}</button>${this.folderPath.map(folder => html` › <button type="button" @click=${() => void this.browse(folder)}>${folder.title}</button>`)}</div>
      <div class="full folder-list">${!this.folder ? html`<p class="muted" role="status">…</p>` : children.filter(child => child.can_expand).map(child => html`<button type="button" @click=${() => void this.browse(child)}>📁 ${child.title}</button>`)}</div>
      <p class="full" role="status">${this.folder && here ? this.s(`${photos} photos in “${here.title}”. Folders in it are used too. Save to choose this folder.`, `${photos} foto’s in “${here.title}”. Mappen daarin doen ook mee. Kies Opslaan om deze map te gebruiken.`) : this.settingsData.photo_folder ? this.s(`Now: ${this.settingsData.photo_folder_name}`, `Nu: ${this.settingsData.photo_folder_name}`) : nothing}</p>`;
  }
  /** Make the photo small enough to send, also when the phone took a large one. */
  private async shrink(file: File) {
    const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1800 / Math.max(picture.width, picture.height)), canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale); canvas.height = Math.round(picture.height * scale);
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#fff"; context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(picture, 0, 0, canvas.width, canvas.height); picture.close();
    return canvas.toDataURL("image/jpeg", .85).split(",")[1];
  }
  private async scan(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0], editor = this.editor;
    if (!file || this.scanning) return;
    this.scanning = true; this.scanned = undefined; this.error = "";
    try {
      let image: string;
      try { image = await this.shrink(file); } catch { throw new Error("This photo cannot be used"); }
      const found = await this._hass!.callWS<Item[]>({ type: "family_organizer/scan_photo", image });
      if (this.editor === editor) this.scanned = found;
    } catch (error) { if (this.editor === editor) this.error = this.message(error); }
    finally { this.scanning = false; }
  }
  private scanFields() {
    const found = this.scanned;
    return html`<label class="full">${this.s("Take a photo or choose one, for example of a letter from school", "Maak een foto of kies er een, bijvoorbeeld van een brief van school")}<input name="photo" type="file" accept="image/*" ?disabled=${this.scanning} @change=${(e: Event) => void this.scan(e)}></label>
      ${this.scanning ? html`<p class="full" role="status"><strong>${this.s("Reading the photo… With a local AI this can take a few minutes.", "Foto lezen… Met een lokale AI kan dit een paar minuten duren.")}</strong></p>` : nothing}
      ${found && !found.length ? html`<p class="full" role="status">${this.s("No dates found in this photo. Try a sharper photo from closer by.", "Geen datums gevonden op deze foto. Probeer een scherpere foto van dichterbij.")}</p>` : nothing}
      ${found?.length ? html`<p class="full" role="status">${this.s("Check the dates and times. Only what you tick is added.", "Controleer de datums en tijden. Alleen wat je aanvinkt, wordt toegevoegd.")}</p>${found.map((event, i) => html`<fieldset class="full notify-box"><legend>${this.s("Event", "Afspraak")} ${i + 1}</legend>
        <label class="check full"><input name=${`use_${i}`} type="checkbox" ?checked=${!event.past}>${this.s("Add", "Toevoegen")}${event.past ? html`<span class="muted">${this.s("This date is in the past", "Deze datum is al voorbij")}</span>` : nothing}</label>
        ${this.field("Event title", `title_${i}`, event.title, "text", true)}${this.field("Location", `location_${i}`, event.location)}
        ${this.field(this.s("Date", "Datum"), `date_${i}`, event.date, "date", true)}${this.field(this.s("Until", "Tot en met"), `end_date_${i}`, event.end_date, "date", true)}
        ${this.field(this.s("Start (empty: all day)", "Begin (leeg: hele dag)"), `start_${i}`, event.start, "time")}${this.field(this.s("End (empty: one hour)", "Einde (leeg: een uur)"), `end_${i}`, event.end, "time")}
        <div class="full">${this.field("Notes", `notes_${i}`, event.notes)}</div></fieldset>`)}
      ${this.personChecks("person_ids", this.can("manage_calendar_all") ? [] : [this.me?.id], !this.can("manage_calendar_all"))}
      ${this.select(this.s("Notification", "Melding"), "scan_notify", "", [["", this.s("No notification", "Geen melding")], ["60", this.s("1 hour before", "1 uur ervoor")], ["evening", this.s("The evening before at 20:00", "De avond ervoor om 20:00")]])}` : nothing}`;
  }
  /** Turn the checked proposals into events, or return what still has to be corrected. */
  private scannedEvents(text: (name: string) => string, people: string[]): Item[] | string {
    const events: Item[] = [], notify = text("scan_notify");
    for (const i of (this.scanned || []).keys()) {
      if (!text(`use_${i}`)) continue;
      const day = text(`date_${i}`), last = text(`end_date_${i}`) || day, start = text(`start_${i}`), title = text(`title_${i}`);
      let end = text(`end_${i}`), endDay = last;
      if (start && !end) { const until = new Date(`${last}T${start}:00`); until.setHours(until.getHours() + 1); end = until.toTimeString().slice(0, 5); endDay = iso(until); }
      const event: Item = { title, location: text(`location_${i}`), description: text(`notes_${i}`), all_day: !start, start: start ? `${day}T${start}:00` : day, end: start ? `${endDay}T${end}:00` : shift(last, 1), person_ids: people, shared: true, notify_to: "people",
        // An hour before does not exist for a whole day; use the morning.
        ...(notify === "evening" ? { reminder_minutes: 1440, reminder_time: "20:00" } : notify ? start ? { reminder_minutes: 60 } : { reminder_minutes: 0, reminder_time: "08:00" } : { reminder_minutes: -1 }) };
      if (new Date(event.end) <= new Date(event.start)) return `${title}: ${this.tm("The event must end after it starts.")}`;
      events.push(event);
    }
    return events.length ? events : this.s("Choose a photo and tick at least one event.", "Kies een foto en vink minimaal één afspraak aan.");
  }
  private setIdleMinutes(minutes: number) {
    this.idleMinutes = minutes; this.lastActivity = Date.now();
    localStorage.setItem("family-organizer-idle-minutes", String(minutes));
  }
  private get pinUnlocked() { return this.settingsUnlocked || this.choresManageUnlocked || this.treasuryManageUnlocked; }
  /** An administrator's own account already has these rights, so it needs no PIN. Anyone else's device asks for one. */
  private adminAccount(capability: string) { return isAdminAccount(this._hass?.user, this.people, capability); }
  private get settingsOpen() { return this.settingsUnlocked || this.adminAccount("manage_settings"); }
  private get choresManageAllowed() { return this.choresManageUnlocked || this.adminAccount("manage_chores"); }
  private get treasuryManageAllowed() { return this.treasuryManageUnlocked || this.adminAccount("manage_chores"); }
  /** A parent PIN gives this connection the parent's rights; give them back when the protected part closes. */
  private lockPin() {
    const wasUnlocked = this.pinUnlocked;
    this.settingsUnlocked = this.choresManageUnlocked = this.treasuryManageUnlocked = false;
    this.pinCapabilites = undefined;
    // Reload afterwards, because the loaded data was filtered with the parent's rights.
    if (wasUnlocked && this._hass) void this._hass.callWS({ type: "family_organizer/lock_pin" }).catch(() => {}).then(() => this.load());
  }
  private showRecipeRoute(id: string) {
    this.recipeBook = this.page === "recipes" && id === RECIPE_BOOK_ROUTE;
    this.recipeId = this.recipeBook ? "" : id;
    if (!this.recipeId) this.recipeFromBook = false;
    this.bookTurn = "";
  }
  private get settingsData() { return this.data.settings || {}; }
  private get languageCode() { return this.settingsData.language === "nl" ? "nl" : "en"; }
  private t(key: string) { return i18n[this.languageCode][key] || i18n.en[key] || key; }
  private s(en: string, nl: string) { return this.languageCode === "nl" ? nl : en; }
  private x(en: string) { return this.languageCode === "nl" ? nlStrings[en] ?? en : en; }
  private tm(message: string) {
    if (!message) return message;
    const table = i18nMessages[this.languageCode] || {};
    if (table[message]) return table[message];
    for (const [source, translated] of Object.entries(table)) {
      if (message.includes(source)) return message.replace(source, translated);
    }
    return message;
  }
  private pageName(id: string, fallback: string) { return pageText[id]?.[this.languageCode]?.[0] || fallback; }
  private pageSubtitle(id: string, fallback: string) { return pageText[id]?.[this.languageCode]?.[1] || fallback; }
  private get people() { return this.data.people?.items || []; }
  private get locale() { return localeName(this.settingsData.language || this._hass?.locale?.language); }
  private get firstDay() { return weekStartIndex(this.settingsData.week_start, this.locale); }
  private get me() {
    if (this.pinPersonId) return this.people.find((p: Item) => p.id === this.pinPersonId) || this.people.find((p: Item) => p.id === this.settingsData.current_user?.person_id);
    if (this.settingsData.current_user) return this.people.find((p: Item) => p.id === this.settingsData.current_user.person_id);
    const userId = this._hass?.user?.id;
    return userId ? this.people.find((p: Item) => (p.user_id || p.ha_user_id) === userId) : undefined;
  }
  private can(capability: string) {
    const local = this.pinCapabilites?.[capability];
    if (typeof local === "boolean") return local;
    const person = this.me;
    if (person?.role === "parent" || person?.role === "parent_admin" || this._hass?.user?.is_admin) return true;
    const authoritative = this.settingsData.current_user?.capabilities?.[capability];
    if (typeof authoritative === "boolean") return authoritative;
    return person ? person.permissions?.[capability] ?? presetCapability(person.role, capability) : false;
  }
  /** What the household spends is not for a tablet on the wall, or for children. The server decides. */
  /** What is spent is not for everybody, so for them the page is not in the menu either. */
  private get menuPages() { return pages.filter(page => !["finance", "analysis"].includes(page.id) || this.seesFinances); }
  private get seesFinances() { return this.pinCapabilites?.view_finances ?? this.settingsData.current_user?.capabilities?.view_finances === true; }
  private canEvent(item?: Item) {
    return this.can("manage_calendar_all") || (this.can("manage_calendar_own") && (!item || (item.person_ids || []).includes(this.me?.id) || [this.me?.id, this._hass?.user?.id].includes(item.creator_id)));
  }
  private person(id?: string) { return this.people.find((p: Item) => p.id === id); }
  private avatar(id?: string) {
    const person = this.person(id), picture = person?.profile_picture || person?.avatar_url;
    return picture ? html`<img class="avatar" src=${picture} alt=${person.name} style=${`--person-color:${this.color(person?.color)}`} loading="lazy" referrerpolicy="no-referrer">`
      : html`<span class="avatar fallback" style=${`--person-color:${this.color(person?.color)}`} aria-label=${person?.name || this.t("unassigned")}>${person?.initials || person?.name?.split(/\s+/).map((x: string) => x[0]).join("").slice(0, 2).toUpperCase() || "?"}</span>`;
  }
  private color(value?: string) { return /^#[0-9a-f]{3,8}$/i.test(value || "") ? value! : "#64748b"; }
  private date(day: string, options: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric" }) { return dayDate(day).toLocaleDateString(this.locale, options); }
  private time(value: string) { return new Date(value).toLocaleTimeString(this.locale, { hour: "numeric", minute: "2-digit", hour12: this.settingsData.time_format === "12" }); }

  private peopleOptions(selected?: string) { return this.people.map((p: Item) => html`<option value=${p.id} ?selected=${p.id === selected}>${p.name}</option>`); }
  private groceryDefaultLabel(value?: string) {
    const fixed: Record<string, string> = { weekly: this.s("Weekly groceries", "Wekelijkse boodschappen"), daily: this.s("Daily groceries", "Dagelijkse boodschappen"), random: this.s("Random list", "Willekeurige lijst") };
    return fixed[value || ""] || (this.data.groceries?.lists || []).find((x: Item) => x.id === value)?.name || this.s("First list", "Eerste lijst");
  }
  private async load() {
    if (!this._hass) return;
    const sequence = ++this.loadSequence;
    try {
      const values = await Promise.all(resources.map(resource => this._hass!.callWS<Item>({ type: "family_organizer/list", resource })));
      if (sequence !== this.loadSequence) return;
      this.data = Object.fromEntries(resources.map((resource, i) => [resource, values[i]]));
      const settings = this.settingsData;
      this.listId = resolveGroceryList(this.data.groceries.lists || [], this.listId, settings.default_grocery_list_id, !this.initialized);
      if (!this.initialized) {
        this.calendarView = this.normalizedCalendarView(settings.default_calendar_view || "list", settings);
        this.scorePeriod = settings.competition_default || "week";
        this.syncLook();
        this.initialized = true;
      }
      this.error = "";
      void this.loadOffers(sequence);
      void this.loadRestock(sequence);
      if (!this.pinPersonId && !this.pinUnlocked) this.pinPersonId = this.settingsData.current_user?.person_id || "";
      const fallbackTodayPerson = this.pinPersonId || this.me?.id || this.people[0]?.id || "";
      if (!this.people.some((p: Item) => p.id === this.todayPersonId)) this.todayPersonId = fallbackTodayPerson;
      const admins = this.people.filter((p: Item) => ["parent", "parent_admin"].includes(p.role));
      if (!admins.some((p: Item) => p.id === this.settingsPinPersonId)) this.settingsPinPersonId = admins[0]?.id || "";
      if (!admins.some((p: Item) => p.id === this.choresPinPersonId)) this.choresPinPersonId = admins[0]?.id || "";
      if (!this.unsubscribe && !this.subscribing && this.isConnected) {
        this.subscribing = true;
        try {
          const unsubscribe = await this._hass.connection.subscribeMessage(() => void this.load(), { type: "family_organizer/subscribe" });
          if (this.isConnected) this.unsubscribe = unsubscribe; else unsubscribe();
        } finally { this.subscribing = false; }
      }
    } catch (error) { if (sequence === this.loadSequence) this.error = this.message(error); }
    finally { if (sequence === this.loadSequence) this.loading = false; }
  }
  private async loadRestock(sequence: number) {
    if (!this.settingsData.restock_enabled) { this.restock = {}; return; }
    try { const value = await this._hass!.callWS<Item>({ type: "family_organizer/restock" }); if (sequence === this.loadSequence) this.restock = value; }
    catch { if (sequence === this.loadSequence) this.restock = {}; }
  }
  private restockChoice(item: Item, action: string, done: string) {
    return () => void this.action(() => this._hass!.callWS({ type: "family_organizer/restock_choice", key: item.key, action }), done);
  }
  /** Ask a week ahead whether something in the house is running out. */
  private restockCard(can: boolean) {
    const items: Item[] = this.restock.items || []; if (!items.length) return nothing;
    const today = iso(new Date()), every = (days: number) => days >= 60 ? this.s(`every ${Math.round(days / 30.4)} months`, `elke ${Math.round(days / 30.4)} maanden`) : days >= 14 ? this.s(`every ${Math.round(days / 7)} weeks`, `elke ${Math.round(days / 7)} weken`) : this.s(`every ${days} days`, `elke ${days} dagen`);
    const list = (id: string) => (this.data.groceries.lists || []).find((value: Item) => value.id === id)?.name || "";
    return html`<article class="surface restock" aria-label=${this.s("Running out", "Raakt bijna op")}><h3>${this.titleIcon("mdi:basket-clock-outline", "var(--amber)")}${this.s("Running out?", "Raakt dit bijna op?")}</h3>
      <ul>${items.slice(0, 6).map(item => html`<li><div><strong>${item.name}</strong><small class="muted">${this.s(`You buy this ${every(item.interval)}, last on ${this.date(item.last)}.`, `Jullie kopen dit ${every(item.interval)}, laatst op ${this.date(item.last)}.`)}${item.due < today ? ` ${this.s("It may already be gone.", "Misschien is het al op.")}` : ""}</small></div>
        ${can ? html`<div class="restock-acts"><button class="primary" title=${list(item.list_id)} ?disabled=${this.saving} @click=${this.restockChoice(item, "add", this.s("On the list", "Op het lijstje gezet"))}>${this.s("Put on the list", "Zet op de lijst")}</button><button ?disabled=${this.saving} @click=${this.restockChoice(item, "enough", this.s("I will ask again later", "Ik vraag het later nog eens"))}>${this.s("Still enough", "Nog genoeg")}</button><button class="text-button" ?disabled=${this.saving} @click=${this.restockChoice(item, "never", this.s("I will not ask about this again", "Ik vraag hier niet meer naar"))}>${this.s("Never ask", "Niet meer vragen")}</button></div>` : nothing}</li>`)}</ul></article>`;
  }
  /** The option in the settings. */
  private restockSetting(settings: Item) {
    const on = !!settings.restock_enabled, manage = this.can("manage_settings"), never: Item[] = this.restock.never || [], known = this.restock.known || 0;
    const set = (value: boolean) => void this.action(() => this._hass!.callWS({ type: "family_organizer/settings", settings: { restock_enabled: value } }), this.s("Saved", "Opgeslagen"));
    return html`<article class="surface"><span class="eyebrow">${this.s("SHOPPING", "BOODSCHAPPEN")}</span><h3>${this.titleIcon("mdi:basket-clock-outline", "var(--amber)")}${this.s("Running out", "Raakt bijna op")}</h3><p class="muted">${this.s("Remembers when you check off groceries, and asks about a week ahead whether something is running out. Things you buy every week are left out.", "Onthoudt wanneer jullie boodschappen afvinken, en vraagt ongeveer een week van tevoren of iets bijna op is. Wat jullie elke week kopen blijft weg.")}</p>
      <div class="theme-options layout-options" role="group" aria-label=${this.s("Running out", "Raakt bijna op")}>${[false, true].map(value => html`<button class=${on === value ? "active" : ""} aria-pressed=${on === value} ?disabled=${!manage || this.saving} @click=${() => set(value)}>${value ? this.s("On", "Aan") : this.s("Off", "Uit")}</button>`)}</div>
      ${on ? html`<p class="muted">${known ? this.s(`Knows the rhythm of ${known} ${known === 1 ? "product" : "products"}.`, `Kent het ritme van ${known} ${known === 1 ? "product" : "producten"}.`) : this.s("It is still learning: something has to be bought two or three times first.", "Het leert nog: iets moet eerst twee of drie keer gekocht zijn.")}</p>` : nothing}
      ${on && never.length ? html`<h4 class="layout-title">${this.s("Never ask about", "Niet meer vragen over")}</h4><ul class="restock-never">${never.map(item => html`<li><span>${item.name}</span><button ?disabled=${!this.can("manage_groceries") || this.saving} @click=${this.restockChoice(item, "again", this.s("I will ask about it again", "Ik vraag er weer naar"))}>${this.s("Ask again", "Weer vragen")}</button></li>`)}</ul>` : nothing}</article>`;
  }
  /** Offers are an extra: the lists work without them. */
  private async loadOffers(sequence: number) {
    if (!(this.data.groceries.lists || []).some((list: Item) => list.offers)) { this.offers = {}; return; }
    try {
      const offers = await this._hass!.callWS<Item>({ type: "family_organizer/offers" });
      if (sequence === this.loadSequence) this.offers = offers;
    } catch { if (sequence === this.loadSequence) this.offers = { failed: true }; }
  }
  private message(error: unknown) { return this.tm((error as Item)?.message || String(error) || this.t("unknown_error")); }
  private async verifySettingsPin(event: SubmitEvent) {
    event.preventDefault();
    if (!this._hass || !this.settingsPinPersonId) return;
    const form = event.currentTarget as HTMLFormElement;
    const pin = String(new FormData(form).get("pin") || "").trim();
    if (!/^\d{4,8}$/.test(pin)) { this.error = this.tm("Enter a 4 to 8 digit PIN."); return; }
    this.error = "";
    this.saving = true;
    try {
      const person = this.people.find((p: Item) => p.id === this.settingsPinPersonId);
      if (!person || !["parent", "parent_admin"].includes(person.role)) {
        this.error = this.s("Choose a parent or family administrator.", "Kies een ouder of gezinsbeheerder.");
        return;
      }
      const result = await this._hass.callWS<Item>({ type: "family_organizer/verify_pin", person_id: this.settingsPinPersonId, pin });
      this.pinCapabilites = result.capabilities || {};
      this.settingsUnlocked = true;
      // The page may have been left while the PIN was being checked.
      if (!this.isConnected || this.page !== "settings") { this.lockPin(); return; }
      localStorage.setItem("family-organizer-settings-person-id", this.settingsPinPersonId);
      this.notice = `${this.x("Welcome")} ${result.name || ""}`.trim();
      void this.loadNotifyDevices();
    } catch (error) { this.error = this.message(error); }
    finally { this.saving = false; }
  }
  private switchSettingsPinPerson(id: string) {
    this.settingsPinPersonId = id;
    localStorage.setItem("family-organizer-settings-person-id", id || "");
  }
  private switchChoresPinPerson(id: string) {
    this.choresPinPersonId = id;
    localStorage.setItem("family-organizer-chores-person-id", id || "");
  }
  private selectTodayPerson(id: string) {
    this.todayPersonId = id;
    localStorage.setItem("family-organizer-today-person-id", id || "");
  }
  private previousPersonId(currentId: string) {
    if (!this.people.length) return "";
    const index = Math.max(0, this.people.findIndex((person: Item) => person.id === currentId));
    return this.people[(index - 1 + this.people.length) % this.people.length]?.id || "";
  }
  private nextPersonId(currentId: string) {
    if (!this.people.length) return "";
    const index = Math.max(0, this.people.findIndex((person: Item) => person.id === currentId));
    return this.people[(index + 1) % this.people.length]?.id || "";
  }
  private async action(work: () => Promise<unknown>, success = "Saved", close = false) {
    if (this.saving) return false;
    this.saving = true; this.error = ""; this.notice = "";
    try {
      await work();
      await this.load();
      this.notice = this.x(success);
      if (close) this.closeEditor(true);
      return true;
    } catch (error) { this.error = this.message(error); return false; }
    finally { this.saving = false; }
  }
  private mutate(resource: string, item: Item, collection = "items") {
    const payload = resource === "calendar" && collection === "items" ? calendarPayload(item) : item;
    return this._hass!.callWS({ type: `family_organizer/${item.id ? "update" : "create"}`, resource, collection, ...(item.id ? { item_id: item.id } : {}), item: payload });
  }
  private confirmDelete(resource: string, item: Item, collection = "items") {
    this.openEditor("delete", item, resource, collection);
  }
  private openEditor(kind: string, item: Item = {}, resource?: string, collection?: string) {
    if (this.saving) return;
    if (!this.editor) this.returnFocus = (this.renderRoot as ShadowRoot).activeElement as HTMLElement;
    this.error = "";
    this.editor = { kind, item: { ...item }, resource, collection };
    if (kind === "recipe") this.ingredientDraft = (item.ingredients || []).map((ingredient: Item) => ({ ...convertIngredient(ingredient, this.settingsData.recipe_unit_system || "metric"), _originalIngredient: ingredient }));
    this.mealTitleQuery = "";
    this.travelResult = "";
    this.scanned = undefined;
    if (kind === "photo-frame") void this.browse();
    if (kind === "ai") void this.loadList("ai_entities").then(value => this.aiEntities = value);
    if (kind === "offers") {
      this.offerStores = undefined;
      void this._hass!.callWS<Item>({ type: "family_organizer/offer_stores" }).then(value => this.offerStores = value, error => { this.offerStores = { stores: [], failed: true }; this.error = this.message(error); });
    }
    if (kind === "person") void this.loadHaUsers();
    if (kind === "ha-calendars") void this.loadList("ha_calendars").then(value => this.haCalendars = value);
    if (kind === "chore") void this.loadList("tags").then(value => this.tags = value);
    if (kind === "notifications") { this.notice = ""; void this.loadNotifyDevices(); }
    void this.updateComplete.then(() => {
      const dialog = this.renderRoot.querySelector("dialog") as HTMLDialogElement;
      if (!dialog.open) dialog.showModal();
      (dialog.querySelector("[autofocus]") as HTMLElement || dialog.querySelector("input,select,button") as HTMLElement)?.focus();
    });
  }
  private closeEditor(force = false) {
    if (this.saving && !force) return;
    (this.renderRoot.querySelector("dialog") as HTMLDialogElement)?.close();
    this.editor = undefined;
    this.mealTitleQuery = "";
    void this.updateComplete.then(() => this.returnFocus?.isConnected ? this.returnFocus.focus() : (this.renderRoot.querySelector(".quick-add") as HTMLElement)?.focus());
  }
  private async loadList(type: string) {
    try { return await this._hass!.callWS<Item[]>({ type: `family_organizer/${type}` }); }
    catch (error) { this.error = this.message(error); return []; }
  }
  private async loadHaUsers() {
    try { this.haUsers = await this._hass!.callWS<Item[]>({ type: "family_organizer/ha_users" }); } catch { this.haUsers = []; }
  }
  private applyHaUser(userId: string) {
    if (!this.editor) return;
    const user = this.haUsers.find((u: Item) => u.id === userId);
    const item: Item = { ...this.editor.item, user_id: userId || null, sync_picture: !!user };
    if (user) { if (!item.name) item.name = user.name; if (user.picture) item.profile_picture = user.picture; }
    this.editor = { ...this.editor, item };
  }
  private async pickChoreImage(event: Event) {
    if (!this.editor) return;
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      this.error = this.s("Please choose an image file.", "Kies een afbeeldingsbestand.");
      input.value = "";
      return;
    }
    try {
      const image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("read_failed"));
        reader.readAsDataURL(file);
      });
      this.editor = { ...this.editor, item: { ...this.editor.item, chore_image: image } };
      this.notice = this.s("Image selected", "Afbeelding geselecteerd");
      this.error = "";
    } catch {
      this.error = this.s("Could not read image file.", "Kon het afbeeldingsbestand niet lezen.");
    }
  }
  private clearChoreImage() {
    if (!this.editor) return;
    this.editor = { ...this.editor, item: { ...this.editor.item, chore_image: null } };
  }
  private remoteImage(value: unknown) { return /^https?:\/\//i.test(String(value || "")); }
  /** A web address is edited in the URL field; an image that is already stored is kept until replaced or removed. */
  private recipeImageFields(item: Item) {
    const remote = this.remoteImage(item.image), stored = !!item.image && !remote;
    return html`${this.field(stored ? this.s("Replace image (URL)", "Afbeelding vervangen (URL)") : "Image URL", "image", remote ? item.image : "", "url", false, { placeholder: "https://…" })}
      ${item.image ? html`<div class="chore-image-preview recipe-image-preview full"><img src=${item.image} alt="" loading="lazy" referrerpolicy="no-referrer">${String(item.image).startsWith("/api/family_organizer/recipe_image/") ? html`<span class="muted">${this.s("Stored locally in Home Assistant", "Lokaal opgeslagen in Home Assistant")}</span>` : nothing}<button type="button" class="subtle" @click=${() => { if (this.editor) this.editor = { ...this.editor, item: { ...this.editor.item, image: null } }; }}>${this.s("Remove image", "Afbeelding verwijderen")}</button></div>` : nothing}
      <p class="muted full">${this.s("When you save, the image is downloaded once and stored locally in Home Assistant.", "Bij het opslaan wordt de afbeelding één keer gedownload en lokaal in Home Assistant opgeslagen.")}</p>`;
  }
  private async pickRewardImage(event: Event) {
    if (!this.editor) return;
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      this.error = this.s("Please choose an image file.", "Kies een afbeeldingsbestand.");
      input.value = "";
      return;
    }
    if (file.size > 1500000) {
      this.error = this.s("Image too large (max 1.5 MB).", "Afbeelding is te groot (max 1,5 MB).");
      input.value = "";
      return;
    }
    try {
      const image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("read_failed"));
        reader.readAsDataURL(file);
      });
      this.editor = { ...this.editor, item: { ...this.editor.item, image } };
      this.notice = this.s("Image selected", "Afbeelding geselecteerd");
      this.error = "";
    } catch {
      this.error = this.s("Could not read image file.", "Kon het afbeeldingsbestand niet lezen.");
    }
  }
  private clearRewardImage() {
    if (!this.editor) return;
    this.editor = { ...this.editor, item: { ...this.editor.item, image: null } };
  }
  private async pickCompletionSound(event: Event) {
    if (!this.editor) return;
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const isMp3 = file.type === "audio/mpeg" || file.name.toLowerCase().endsWith(".mp3");
    if (!isMp3) {
      this.error = this.s("Please choose an MP3 file.", "Kies een MP3-bestand.");
      input.value = "";
      return;
    }
    if (file.size > 1500000) {
      this.error = this.s("Audio clip too large (max 1.5 MB).", "Audioclip is te groot (max 1,5 MB).");
      input.value = "";
      return;
    }
    try {
      const sound = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("read_failed"));
        reader.readAsDataURL(file);
      });
      if (!sound.startsWith("data:audio/mpeg;base64,")) throw new Error("invalid_audio");
      this.editor = { ...this.editor, item: { ...this.editor.item, chore_completion_sound_data: sound } };
      this.notice = this.s("Sound selected", "Geluid geselecteerd");
      this.error = "";
    } catch {
      this.error = this.s("Could not read audio file.", "Kon het audiobestand niet lezen.");
    } finally {
      input.value = "";
    }
  }
  private clearCompletionSound() {
    if (!this.editor) return;
    this.editor = { ...this.editor, item: { ...this.editor.item, chore_completion_sound_data: "" } };
  }
  private async saveEditor(event: SubmitEvent) {
    event.preventDefault();
    if (!this.editor || this.saving) return;
    const form = event.currentTarget as HTMLFormElement, values = new FormData(form), v = Object.fromEntries(values), { kind, item } = this.editor;
    let resource = "", collection = "items", patch: Item = { ...item };
    const number = (name: string) => Number(v[name]) || 0;
    const text = (name: string) => String(v[name] || "").trim();
    const checked = (name: string) => values.has(name);
    if (kind === "delete") {
      const editor = this.editor;
      await this.action(() => this._hass!.callWS(item._request || { type: "family_organizer/delete", resource: editor.resource, collection: editor.collection || "items", item_id: item.id }), this.languageCode === "nl" ? "Verwijderd" : "Deleted", true);
      return;
    }
    if (kind === "recipe-import") {
      const url = text("url");
      this.saving = true; this.error = "";
      try {
        const imported = await this._hass!.callWS<Item>({ type: "family_organizer/import_recipe", url });
        this.saving = false;
        this.notice = this.languageCode === "nl" ? "Recept gevonden. Controleer de details en sla op." : "Recipe found. Review the details and save.";
        this.openEditor("recipe", { title: imported.title, image: imported.image, servings: imported.servings, prep_time: imported.prep_time, cook_time: imported.cook_time, tags: imported.tags, steps: imported.steps, ingredients: parseImportedIngredients(imported.ingredient_lines || [], this.settingsData.recipe_unit_system || "metric"), source_url: imported.source_url });
      } catch (error) { this.saving = false; this.error = this.message(error); }
      return;
    }
    if (kind === "event") {
      resource = "calendar";
      const local: Item = { category: text("category") || null, person_ids: values.getAll("person_ids"), shared: checked("shared"), notify_to: text("notify_to") || "people", ...this.travelValues(v, item) };
      const reminder = (byDay: boolean) => !checked("notify") ? { reminder_minutes: -1, reminder_time: null }
        : byDay ? { reminder_minutes: Number(v.reminder_day), reminder_time: text("reminder_time") || "09:00" }
        : v.reminder === "evening" ? { reminder_minutes: 1440, reminder_time: "20:00" } : { reminder_minutes: Number(v.reminder), reminder_time: null };
      const changed = this.s("Changes saved", "Wijzigingen opgeslagen");
      if (item._detailsOnly) {
        // The calendar owns the text and time of this event; only the family details change.
        await this.action(() => this._hass!.callWS({ type: "family_organizer/ha_event", action: "update", event_id: item.id, scope: item._scope, item: { ...local, ...reminder(!!item.all_day) } }), changed, true);
        return;
      }
      const allDay = checked("all_day"), day = text("day"), endDay = text("end_day");
      patch = { ...patch, title: text("title"), start: allDay ? day : `${day}T${text("start")}:00`, end: allDay ? shift(endDay, 1) : `${endDay}T${text("end")}:00`, all_day: allDay, description: text("description"), location: text("location"), recurrence: text("recurrence") || null, category: text("category") || null, person_ids: values.getAll("person_ids"), shared: checked("shared"), ...reminder(allDay), notify_to: local.notify_to, ...this.travelValues(v, item) };
      if (new Date(patch.end) <= new Date(patch.start)) { this.error = this.tm("The event must end after it starts."); return; }
      if (text("calendar")) {
        await this.action(() => this._hass!.callWS({ type: "family_organizer/ha_event", action: "create", entity_id: text("calendar"), item: calendarPayload(patch) }), this.s("Added to your calendar", "Toegevoegd aan je agenda"), true);
        return;
      }
      if (this.isHaEvent(item)) {
        await this.action(() => this._hass!.callWS({ type: "family_organizer/ha_event", action: "update", event_id: item.id, scope: item._scope || "one", item: calendarPayload(patch) }), changed, true);
        return;
      }
      if (item._occurrence) {
        const { recurrence, exdates, ...single } = calendarPayload(patch);
        await this.action(() => this._hass!.callWS({ type: "family_organizer/change_occurrence", event_id: item.id, start: item._occurrence, item: single }), changed, true);
        return;
      }
    } else if (kind === "grocery") {
      resource = "groceries";
      const targetList = (this.data.groceries.lists || []).find((x: Item) => x.id === (item.list_id || this.listId));
      const hasQuantity = (item.list_type || targetList?.list_type || "groceries") !== "todo";
      patch = hasQuantity
        ? { ...patch, name: text("name"), quantity: number("quantity"), ...(text("aisle") ? { aisle: text("aisle") } : {}), list_id: item.list_id || this.listId, checked: !!item.checked, shared: item.shared ?? true }
        : { ...patch, name: text("name"), quantity: number("quantity"), unit: text("unit"), notes: text("notes"), store: text("store"), list_id: text("list_id"), assignee_id: text("assignee_id") || null, deadline: text("deadline") || null, checked: !!item.checked, shared: checked("shared") };
    } else if (kind === "list") {
      resource = "groceries"; collection = "lists";
      patch = { ...patch, name: text("name"), list_type: text("list_type") || item.list_type || "groceries", store: text("store"), deadline: text("deadline") || null, shared: checked("shared"), offers: checked("offers") };
    } else if (kind === "meal") {
      resource = "groceries"; collection = "meal_slots";
      const titleText = text("title");
      const recipe = (this.data.recipes.items || []).find((r: Item) => r.title.toLowerCase() === titleText.trim().toLowerCase());
      patch = { ...patch, day: text("day"), slot: text("slot"), recipe_id: recipe?.id || null, title: recipe?.title || titleText, servings: number("servings") };
      if (!patch.title) { this.error = this.tm("Choose a recipe or enter a meal name."); return; }
      const existing = (this.data.groceries.meal_slots || this.data.groceries.meal_plans || []).find((m: Item) => m.day === patch.day && (m.slot || m.meal) === patch.slot);
      if (existing && existing.id !== item.id) { this.error = this.tm("That meal slot is already planned. Edit it from the planner instead."); return; }
    } else if (kind === "chore") {
      resource = "chores";
      const isFree = checked("is_free");
      patch = { ...patch, title: text("title"), description: text("description"), icon: text("icon"), chore_image: text("chore_image") || null, points: number("points"), assignee_ids: isFree ? [] : values.getAll("assignee_ids"), rotate: checked("rotate"), schedule: text("schedule"), weekdays: values.getAll("weekdays").map(Number), month_day: number("month_day") || null, interval_days: number("interval_days"), due_date: text("due_date") || null, due_time: text("due_time") || null, created: item.created || iso(new Date()), shared: checked("shared"), is_free: isFree, retry_allowed: checked("retry_allowed"), retry_minutes: number("retry_minutes") || 60, daypart: text("daypart") || "custom", expires_at: isFree ? (text("expires_at") || null) : null, continuous: checked("continuous"), alarm_enabled: checked("notify"), alarm_time: text("alarm_time") || "09:00", notify_to: text("notify_to") || "people", tag_id: text("tag_id") || null, alarm_person_ids: isFree ? values.getAll("alarm_person_ids") : [] };
      if (!isFree && !patch.assignee_ids.length) { this.error = this.tm("Choose at least one family member."); return; }
      if (patch.rotate && !isFree) {
        const startPersonId = text("rotation_start_person_id");
        if (!startPersonId) { this.error = this.s("Choose who the routine starts with.", "Kies bij wie de routine begint."); return; }
        const idx = patch.assignee_ids.indexOf(startPersonId);
        if (idx < 0) { this.error = this.s("Start person must be one of the selected family members.", "De startpersoon moet bij de gekozen familieleden horen."); return; }
        patch.rotation_index = idx;
      }
      if (patch.schedule === "monthly" && [29, 30, 31].includes(patch.month_day)) { this.notice = this.tm("Heads up: this routine will not appear in months without that day."); }
    } else if (kind === "points") {
      await this.action(() => this._hass!.callWS({ type: "family_organizer/adjust_points", person_id: text("person_id"), points: number("points"), note: text("note") }), this.languageCode === "nl" ? "Punten aangepast" : "Points adjusted", true); return;
    } else if (kind === "reward") {
      resource = "chores"; collection = "rewards";
      patch = { ...patch, name: text("name"), coins: Math.max(1, number("coins")), image: item.image || text("image") || null };
      if (!patch.name) { this.error = this.s("Give the prize a name.", "Geef de prijs een naam."); return; }
    } else if (kind === "recipe") {
      resource = "recipes";
      const ingredients = this.ingredientDraft.map(({ _originalIngredient, ...ingredient }) => {
        const edited = { ...ingredient, amount: Number(ingredient.amount), unit: String(ingredient.unit || "").trim(), name: String(ingredient.name || "").trim() };
        const displayed = _originalIngredient && convertIngredient(_originalIngredient, this.settingsData.recipe_unit_system || "metric");
        return displayed && edited.amount === Number(displayed.amount) && edited.unit === (displayed.unit || "") && edited.name === displayed.name ? _originalIngredient : edited;
      });
      if (ingredients.some(ingredient => !ingredient.name || !Number.isFinite(ingredient.amount) || ingredient.amount < 0)) { this.error = this.s("Enter a name and a valid quantity for each ingredient.", "Vul voor elk ingrediënt een naam en een geldig aantal in."); return; }
      patch = { ...patch, title: text("title"), tags: text("tags").split(",").map(x => x.trim()).filter(Boolean), category_ids: values.getAll("category_ids"), image: text("image") || (this.remoteImage(item.image) ? null : item.image || null), prep_time: number("prep_time"), cook_time: number("cook_time"), servings: number("servings"), ingredients, steps: text("steps").split(/\r?\n/).map(x => x.trim()).filter(Boolean), shared: checked("shared") };
    } else if (kind === "category") {
      resource = "recipes"; collection = "categories";
      patch = { ...patch, name: text("name"), parent_id: text("parent_id") || null };
    } else if (kind === "calendar-category") {
      resource = "calendar"; collection = "categories";
      patch = { ...patch, name: text("name"), icon: text("icon") || "🗒", color: text("color") || "#64748b" };
    } else if (kind === "calendar-source") {
      resource = "calendar"; collection = "sources";
      patch = { ...patch, name: text("name"), color: text("color") || "#64748b" };
      if (!patch.name) { this.error = this.s("Give the calendar a name.", "Geef de agenda een naam."); return; }
    } else if (kind === "contact") {
      resource = "contacts";
      const travel = text("travel_minutes");
      patch = { ...patch, name: text("name"), address: text("address"), phone: text("phone"), birthday: text("birthday") || null, travel_minutes: travel === "" ? null : Number(travel), notes: text("notes") };
    } else if (kind === "person") {
      resource = "people";
      const permissions: Item = {};
      const role = text("role");
      const allowPin = role === "parent" || role === "parent_admin";
      capabilities.forEach(cap => { const value = text(cap); if (value !== "default") permissions[cap] = value === "allow"; });
      patch = { ...patch, name: text("name"), initials: text("name").split(/\s+/).map(x => x[0]).join("").slice(0, 2).toUpperCase(), color: text("color"), profile_picture: text("profile_picture") || null, user_id: text("user_id") || null, sync_picture: checked("sync_picture"), birthday: text("birthday") || null, role, permissions, pin: allowPin ? text("pin") : "", clear_pin: allowPin ? checked("clear_pin") : true, shared: true };
    } else if (kind === "scan") {
      const events = this.scannedEvents(text, values.getAll("person_ids").map(String));
      if (typeof events === "string") { this.error = events; return; }
      await this.action(async () => { for (const item of events) await this._hass!.callWS({ type: "family_organizer/create", resource: "calendar", item }); }, this.s("Added to your calendar", "Toegevoegd aan je agenda"), true);
      return;
    } else if (kind === "ai") {
      await this.action(() => this._hass!.callWS({ type: "family_organizer/settings", settings: { ai_task_entity: text("ai_task_entity") } }), this.s("Saved", "Opgeslagen"), true);
      return;
    } else if (kind === "offers") {
      const stores = values.getAll("offer_stores").map(String), chosen = values.getAll("offer_lists").map(String);
      const changed = this.offerLists().filter((list: Item) => chosen.includes(list.id) !== !!list.offers);
      await this.action(async () => {
        await this._hass!.callWS({ type: "family_organizer/settings", settings: { ...(this.offerStores?.stores?.length ? { offer_stores: stores } : {}), offer_ai: checked("offer_ai") } });
        for (const list of changed) await this.mutate("groceries", { id: list.id, offers: chosen.includes(list.id) }, "lists");
      }, this.s("Offers saved", "Aanbiedingen opgeslagen"), true);
      return;
    } else if (kind === "photo-frame") {
      const chosen = this.folderPath.at(-1);
      if (!chosen) { this.error = this.s("Open a folder first.", "Open eerst een map."); return; }
      await this.action(() => this._hass!.callWS({ type: "family_organizer/settings", settings: { photo_folder: chosen.media_content_id, photo_folder_name: String(chosen.title) } }), this.s("Saved", "Opgeslagen"), true);
      return;
    } else if (kind === "ha-calendars") {
      const known = this.haCalendars || [];
      const chosen = known.map(calendar => calendar.entity_id).filter(id => checked(`use_${id}`)).map(id => ({ entity_id: id, person_id: text(`person_${id}`) || null, notify: text(`notify_${id}`), color: text(`color_${id}`) }));
      // Keep calendars that are not loaded right now.
      const missing = (this.settingsData.ha_calendars || []).filter((value: Item) => !known.some(calendar => calendar.entity_id === value.entity_id));
      await this.action(() => this._hass!.callWS({ type: "family_organizer/settings", settings: { ha_calendars: [...chosen, ...missing] } }), this.s("Calendars saved", "Agenda’s opgeslagen"), true);
      return;
    } else if (kind === "week-groceries") {
      const meals = values.getAll("meal_ids").map(String);
      if (!meals.length) { this.error = this.s("Choose at least one meal.", "Kies minimaal één maaltijd."); return; }
      await this.action(() => this._hass!.callWS({ type: "family_organizer/meals_to_groceries", meal_ids: meals, list_id: text("list_id") }), this.s("Ingredients added to your list", "Ingrediënten op je lijst gezet"), true);
      return;
    } else if (kind === "staples") {
      const chosen = values.getAll("staple_ids").map(String), name = text("name");
      await this.action(async () => {
        if (name) {
          const added = await this._hass!.callWS<Item>({ type: "family_organizer/create", resource: "groceries", collection: "staples", item: { name, quantity: number("quantity") || 1 } });
          chosen.push(added.id);
        }
        if (chosen.length) await this._hass!.callWS({ type: "family_organizer/staples_to_groceries", staple_ids: chosen, list_id: item.list_id });
      }, this.s("Regular groceries added", "Vaste boodschappen toegevoegd"), true);
      return;
    } else if (kind === "notifications") {
      const settings = {
        family_notify_services: values.getAll("family_notify_services").map(String),
        travel_prep_minutes: number("travel_prep_minutes"), reminders_enabled: checked("reminders_enabled"), default_reminder_minutes: number("default_reminder_minutes"),
        chore_overdue_notify_enabled: checked("chore_overdue_notify_enabled"), chore_overdue_extra_service: text("chore_overdue_extra_service"),
        daily_agenda_time: text("daily_agenda_time"),
      };
      const changed = this.can("manage_people") ? this.people.filter((person: Item) => text(`device_${person.id}`) !== (person.notify_service || "")) : [];
      await this.action(async () => {
        await this._hass!.callWS({ type: "family_organizer/settings", settings });
        for (const person of changed) await this._hass!.callWS({ type: "family_organizer/update", resource: "people", item_id: person.id, item: { notify_service: text(`device_${person.id}`) } });
      }, this.s("Notifications saved", "Meldingen opgeslagen"), true);
      return;
    } else if (kind === "preferences") {
      const settings: Item = {};
      ["overview_position", "week_start", "time_format", "default_calendar_view", "calendar_list_mode", "default_grocery_list_id", "competition_default", "language", "theme", "palette", "layout", "recipe_unit_system"].forEach(key => settings[key] = text(key));
      settings.overview_collapsed = checked("overview_collapsed");
      settings.show_calendar_day_view = checked("show_calendar_day_view");
      settings.show_calendar_week_view = checked("show_calendar_week_view");
      settings.show_calendar_export = checked("show_calendar_export");
      settings.sync_interval = number("sync_interval");
      settings.chore_completion_sound_enabled = checked("chore_completion_sound_enabled");
      settings.chore_completion_sound_data = text("chore_completion_sound_data");
      settings.meal_slots = values.getAll("meal_slots").map(value => String(value));
      settings.stores = text("stores").split(",").map(x => x.trim()).filter(Boolean);
      settings.chore_dayparts = {
        morning: { start: text("daypart_morning_start") || "07:00", end: text("daypart_morning_end") || "11:59" },
        afternoon: { start: text("daypart_afternoon_start") || "12:00", end: text("daypart_afternoon_end") || "17:59" },
        evening: { start: text("daypart_evening_start") || "18:00", end: text("daypart_evening_end") || "23:59" },
      };
      if (!settings.meal_slots.length) { this.error = this.tm("Enter at least one meal slot."); return; }
      settings.default_calendar_view = this.normalizedCalendarView(settings.default_calendar_view || "list", settings);
      try { new Intl.DateTimeFormat(settings.language); } catch { this.error = this.tm("Enter a valid language code, such as en, de or fr."); return; }
      if (await this.action(() => this._hass!.callWS({ type: "family_organizer/settings", settings }), this.languageCode === "nl" ? "Voorkeuren opgeslagen" : "Preferences saved", true)) {
        this.localOverview = undefined;
        this.calendarView = this.normalizedCalendarView(settings.default_calendar_view || this.calendarView, settings);
        saveLook({ theme: settings.theme, palette: settings.palette, menu: menuPlace(settings.layout) });
      }
      return;
    }
    if (resource) {
      ["occurrence_start", "occurrence_end", "unsupported_recurrence", "day", "start_time", "end_time"].forEach(key => {
        if (resource === "calendar") delete patch[key];
      });
      await this.action(() => this.mutate(resource, patch, collection), item.id ? (this.languageCode === "nl" ? "Wijzigingen opgeslagen" : "Changes saved") : (this.languageCode === "nl" ? "Toegevoegd aan je gezinsorganizer" : "Added to your family organizer"), true);
    }
  }

  render() {
    const current = [...pages, ...innerPages].find(p => p.id === this.page)!;
    const { skin, look: effective } = paletteLook(this.look.palette, this.look.theme, this._hass?.themes?.darkMode);
    const sweet = this.look.menu === "top";
    const bottomNavigation = this.look.menu === "bottom";
    const navSections = [
      { label: this.x("Plan"), description: this.s("Calendar, daily planning and meals.", "Agenda, dagplanning en maaltijden."), pages: ["today", "calendar", "recipes"] },
      { label: this.x("Household"), description: this.s("Lists, chores and rewards.", "Lijstjes, klussen en beloningen."), pages: ["lists", "chores", "treasury", ...(this.seesFinances ? ["finance", "analysis"] : [])] },
      { label: this.x("Keep in touch"), description: this.s("Contacts and settings.", "Contacten en instellingen."), pages: ["contacts", "settings"] },
    ];
    return html`<div class="app" data-theme=${effective} data-skin=${skin || nothing} data-layout=${sweet ? "sweethome" : "classic"} data-bottom-nav=${bottomNavigation} data-menu=${this.look.menu}>
      <a class="skip-link" href="#main" @click=${(e: Event) => { e.preventDefault(); (this.renderRoot.querySelector("main") as HTMLElement).focus(); }}>${this.t("skip_content")}</a>
      ${sweet ? this.sweetHeader() : html`<aside class="sidebar"><a class="brand" href="#fo/today" @click=${() => this.navigate("today")}><span class="brand-symbol">⌂</span><span>Family<br><strong>Planner</strong></span></a><p class="eyebrow">${this.x("Daily planning made calm")}</p>
        <button class="quick-add" @click=${() => this.openEditor("quick")} ?disabled=${this.loading || this.saving || !this.data.people}><span aria-hidden="true">+</span> ${this.t("quick_add")}</button>
        ${navSections.map(section => html`<div class="sidebar-family"><span class="eyebrow">${section.label}</span><nav aria-label=${section.label}>${section.pages.map(pageId => { const page = pages.find(page => page.id === pageId)!; return html`<button class=${this.page === page.id ? "active" : ""} aria-current=${this.page === page.id ? "page" : nothing} @click=${() => this.navigate(page.id)}><span class="nav-icon" aria-hidden="true">${page.icon}</span>${this.pageName(page.id, page.name)}</button>`; })}</nav><p>${section.description}</p></div>`)}
        ${this.houseButton("sidebar-ha-menu")}${this.haMenuButton()}
        <small class="sidebar-note">${this.t("made_together")}</small>
      </aside>`}
      <div class="workspace">${sweet ? nothing : this.bar()}${sweet ? html`<h1 class="sr-only">${this.pageName(this.page, current.name)}</h1>` : this.page === "calendar" || this.page === "today" ? nothing : html`<header class="topbar"><div><h1>${this.pageName(current.id, current.name)}</h1><p>${this.pageSubtitle(current.id, current.subtitle)}</p></div></header>`}
        <main id="main" tabindex="-1" aria-busy=${this.loading || this.saving}>
          ${this.error && !this.editor ? html`<div class="banner error" role="alert"><span>${this.error}</span><button @click=${() => void this.load()}>${this.t("retry")}</button></div>` : nothing}
          ${this.loading ? html`<div class="empty loading" role="status"><span class="spinner"></span><h2>${this.t("getting_together")}</h2><p>${this.t("loading_copy")}</p></div>` : !this.data.people ? html`<div class="empty"><h2>${this.t("could_not_load")}</h2><p>${this.t("check_connection_permissions")}</p><button class="primary" @click=${() => void this.load()}>${this.t("try_again")}</button></div>` : this.renderPage()}
        </main>
      </div>
      ${sweet ? nothing : bottomNavigation ? this.floatingNavigationBar() : html`<nav class="mobile-nav" aria-label=${this.x("Mobile navigation")}>${this.menuPages.map(page => html`<button class=${this.page === page.id ? "active" : ""} aria-current=${this.page === page.id ? "page" : nothing} @click=${() => this.navigate(page.id)}><span aria-hidden="true">${page.icon}</span>${this.pageName(page.id, page.name)}</button>`)}${this.houseButton()}${this.haMenuButton(true)}</nav>`}
      ${this.editor ? this.dialog() : nothing}
      ${this.frame ? this.photoFrame() : nothing}
      <family-organizer-doorbell .hass=${this._hass} .language=${this.locale} ?twelve=${this.settingsData.time_format === "12"}></family-organizer-doorbell>
    </div>`;
  }
  private async exportCalendar() {
    try {
      const response = await this._hass!.fetchWithAuth("/api/family_organizer/calendar.ics");
      if (!response.ok) throw new Error(await response.text());
      const url = URL.createObjectURL(await response.blob()), link = document.createElement("a");
      link.href = url; link.download = "family-organizer.ics"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      this.notice = this.t("calendar_exported");
    } catch (err) {
      this.error = `${this.t("could_not_export_calendar")}: ${(err as Error).message}`;
    }
  }
  private haMenuButton(mobile = false) {
    return html`<button type="button" class=${`ha-shell-menu ${mobile ? "" : "sidebar-ha-menu"}`} ?disabled=${babycamOpen()} aria-label=${this.kiosk.open ? this.s("Hide the menu of Home Assistant", "Menu van Home Assistant verbergen") : this.t("open_ha_navigation")} @click=${() => this.kiosk.press()}><span class="ha-menu-icon" aria-hidden="true"></span><span>${mobile ? this.t("ha_menu") : this.t("home_assistant")}</span></button>`;
  }
  /** Only these two programs on the screen, without the menu of Home Assistant. */
  private kioskChoice() {
    const title = this.s("Kiosk mode", "Kiosk mode"), on = readKiosk(), can = canKiosk(this._hass as KioskHass | undefined);
    return html`<h4 class="layout-title">${title}</h4><div class="theme-options layout-options" role="group" aria-label=${title}>${[false, true].map(value => html`<button class=${on === value ? "active" : ""} aria-pressed=${on === value} ?disabled=${!can} @click=${() => saveKiosk(value)}><ha-icon icon=${value ? "mdi:fullscreen" : "mdi:dock-left"} aria-hidden="true"></ha-icon>${value ? this.s("On", "Aan") : this.s("Off", "Uit")}</button>`)}</div>
      <p class="muted">${can ? this.s("The menu of Home Assistant disappears on this device. The button Home Assistant brings it back, and after a minute without touching the screen it goes away again.", "Het menu van Home Assistant verdwijnt op dit apparaat. Met de knop Home Assistant haal je het terug, en na een minuut niets doen verdwijnt het weer.") : this.s("This needs Home Assistant 2026.1 or newer.", "Hiervoor is Home Assistant 2026.1 of nieuwer nodig.")}</p>`;
  }
  private lookChoice(title: string, key: "theme" | "menu", choices: { id: string; icon: string; en: string; nl: string }[]) {
    return html`<h4 class="layout-title">${title}</h4><div class="theme-options layout-options" role="group" aria-label=${title}>${choices.map(item => html`<button class=${this.look[key] === item.id ? "active" : ""} aria-pressed=${this.look[key] === item.id} @click=${() => saveLook({ [key]: item.id })}><span aria-hidden="true">${item.icon}</span>${this.s(item.en, item.nl)}</button>`)}</div>`;
  }
  private floatingNavigationBar() {
    return html`<nav class="floating-nav" aria-label=${this.x("Navigation")}><button class="floating-add" @click=${() => this.openEditor("quick")} ?disabled=${this.loading || this.saving || !this.data.people}><span aria-hidden="true">+</span><span>${this.t("quick_add")}</span></button>${this.menuPages.map(page => html`<button class=${this.page === page.id ? "active" : ""} aria-current=${this.page === page.id ? "page" : nothing} @click=${() => this.navigate(page.id)}><span aria-hidden="true">${page.icon}</span><span>${this.pageName(page.id, page.name)}</span></button>`)}${this.houseButton()}${this.haMenuButton()}</nav>`;
  }
  /** Back to the house: only there when Family Home (or Sweet Home) is installed. */
  /** The address of the house: Family Home, or else a dashboard with Sweet Home. */
  private get housePath() { const own = this.homePanel; return own ? `/${own}` : this.sweetHome?.path; }
  /** Family Home; up to version 0.0.2 it was called Family House. */
  private get homePanel() { return ["family-home", "family-house"].find(name => this._hass?.panels?.[name]); }
  private houseButton(extra = "") {
    const path = this.housePath;
    return path ? html`<button type="button" class=${`ha-shell-menu house-button ${extra}`} @click=${() => openPath(path)}><ha-icon icon="mdi:home-city" aria-hidden="true"></ha-icon><span>${this.s("House", "Huis")}</span></button>` : nothing;
  }
  /** The colored icon in front of a title; only in the layout with tabs. */
  private titleIcon(icon: string, color: string) {
    return this.look.menu === "top" ? html`<span class="list-card-icon" style=${`--list-color:${color}`}><ha-icon icon=${icon} aria-hidden="true"></ha-icon></span>` : nothing;
  }
  /** The heading of a card on Today: in the layout with tabs an icon, the name and how many there are. */
  private todayHeading(icon: string, color: string, name: string, count: number, eyebrow: string, title: string) {
    return this.look.menu === "top" ? html`<div class="title-row">${this.titleIcon(icon, color)}<h3>${name}</h3>${count ? html`<span class="list-card-count" style=${`--list-color:${color}`}>${count}</span>` : nothing}</div>` : html`<div><span class="eyebrow">${eyebrow}</span><h3>${title}</h3></div>`;
  }
  /** The top of the page in the layout with tabs: the clock, what is next and a tab for every page. */
  private sweetHeader() {
    const now = new Date(), today = iso(now), hour = now.getHours(), path = this.housePath;
    const greeting = this.x(hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");
    const next = occurrences((this.data.calendar?.items || []).filter((event: Item) => event.shared !== false && !event.all_day), today, today)
      .filter((event: Item) => new Date(event.start) > now).sort((a: Item, b: Item) => String(a.start).localeCompare(String(b.start)))[0];
    const meal = (this.data.groceries?.meal_slots || []).find((item: Item) => item.day === today && (item.slot || item.meal) === "dinner");
    const dinner = meal && (meal.title || (this.data.recipes?.items || []).find((recipe: Item) => recipe.id === meal.recipe_id)?.title);
    void greeting; void next; void dinner;
    return html`<header class="sweet-header">${this.bar()}
      <nav class="sweet-tabs" aria-label=${this.x("Navigation")}>${this.menuPages.map(page => html`<button class=${this.page === page.id ? "active" : ""} aria-current=${this.page === page.id ? "page" : nothing} aria-label=${this.pageName(page.id, page.name)} title=${this.pageName(page.id, page.name)} @click=${() => this.navigate(page.id)}><ha-icon icon=${pageIcons[page.id]} aria-hidden="true"></ha-icon><span>${this.pageName(page.id, page.name)}</span></button>`)}<span class="sweet-tab-end">${path ? html`<button class="sweet-chip" style="--c:var(--green)" @click=${() => openPath(path)}><ha-icon icon="mdi:home-city" aria-hidden="true"></ha-icon><span>${this.s("House", "Huis")}</span></button>` : nothing}
          <button class="sweet-chip sweet-add" @click=${() => this.openEditor("quick")} ?disabled=${this.loading || this.saving || !this.data.people}><ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon><span>${this.t("quick_add")}</span></button>
          ${this.haMenuButton()}</span></nav>
    </header>`;
  }
  private settingsPinGate() {
    const admins = this.people.filter((p: Item) => ["parent", "parent_admin"].includes(p.role));
    return html`<section class="surface lock-screen"><h2>${this.s("Unlock settings", "Instellingen ontgrendelen")}</h2><p class="muted">${this.s("Enter a PIN from a parent or family administrator to open Settings.", "Voer een pincode van een ouder of gezinsbeheerder in om Instellingen te openen.")}</p>${admins.length ? html`<form @submit=${(e: SubmitEvent) => void this.verifySettingsPin(e)}><label>${this.t("family_member")}<select name="person" @change=${(e: Event) => this.switchSettingsPinPerson((e.target as HTMLSelectElement).value)}>${admins.map((person: Item) => html`<option value=${person.id} ?selected=${person.id === this.settingsPinPersonId}>${person.name}</option>`)}</select></label><label>${this.t("pin")}<input name="pin" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" maxlength="8" autofocus></label><div class="dialog-footer"><button class="primary" type="submit" ?disabled=${this.saving}>${this.t("unlock")}</button></div></form>` : html`<p class="muted">${this.s("No parent/admin profile is available yet.", "Er is nog geen ouder/beheerder-profiel beschikbaar.")}</p>`}</section>`;
  }
  private renderPage() {
    switch (this.page) {
      case "today": return this.today();
      case "calendar": return this.calendar();
      case "lists": return this.lists();
      case "chores": return this.chores();
      case "recipes": return this.recipes();
      case "contacts": return this.contactsPage();
      case "treasury": return this.treasury();
      // The same part for both, so a code that was given stays open from one page to the other.
      case "finance": case "analysis": return this.seesFinances ? html`<section><family-organizer-finance .analysis=${this.page === "analysis"} .hass=${this._hass} .language=${this.locale} .lists=${this.offerLists()} .canAdd=${this.can("manage_groceries")} @settings=${() => this.navigate("settings")}></family-organizer-finance></section>` : this.empty("Not for this account", "A parent can change that in Settings, with the family member.");
      case "purchases": return html`<section><button class="back-lists" @click=${() => this.navigate("lists")}>← ${this.pageName("lists", "Lists")}</button><family-organizer-finance start="receipts" .hass=${this._hass} .language=${this.locale} .lists=${this.offerLists()} .canAdd=${this.can("manage_groceries")} @settings=${() => this.navigate("settings")}></family-organizer-finance></section>`;
      default: return this.settingsOpen ? this.settings() : this.settingsPinGate();
    }
  }
  private empty(title: string, description: string, button?: TemplateResult | typeof nothing) { return html`<div class="empty"><span class="empty-icon" aria-hidden="true">✧</span><h3>${this.x(title)}</h3><p>${this.x(description)}</p>${button || nothing}</div>`; }
  private addButton(label: string, kind: string, enabled: boolean, item: Item = {}) { return enabled ? html`<button class="primary" @click=${() => this.openEditor(kind, item)}>+ ${this.x(label)}</button>` : nothing; }
  private choresAdmins() { return this.people.filter((p: Item) => ["parent", "parent_admin"].includes(p.role)); }
  private async verifyChoresPin(event: SubmitEvent) {
    event.preventDefault();
    if (!this._hass || !this.choresPinPersonId) return;
    const form = event.currentTarget as HTMLFormElement;
    const pin = String(new FormData(form).get("pin") || "").trim();
    if (!/^\d{4,8}$/.test(pin)) { this.error = this.tm("Enter a 4 to 8 digit PIN."); return; }
    this.error = "";
    this.saving = true;
    try {
      const person = this.people.find((p: Item) => p.id === this.choresPinPersonId);
      if (!person || !["parent", "parent_admin"].includes(person.role)) {
        this.error = this.s("Choose a parent or family administrator.", "Kies een ouder of gezinsbeheerder.");
        return;
      }
      await this._hass.callWS<Item>({ type: "family_organizer/verify_pin", person_id: this.choresPinPersonId, pin });
      this.choresManageUnlocked = true;
      // The page may have been left while the PIN was being checked.
      if (!this.isConnected || this.page !== "chores" || !this.choresManageOpen) { this.lockPin(); return; }
      localStorage.setItem("family-organizer-chores-person-id", this.choresPinPersonId);
    } catch (error) { this.error = this.message(error); }
    finally { this.saving = false; }
  }
  private calendarCategories() { return eventCategories(this.data.calendar.categories, (en, nl) => this.s(en, nl)); }
  private calendarCategory(category?: string) { return this.calendarCategories().find((entry) => entry.id === (category || "other")) || this.calendarCategories().at(-1)!; }
  private calendarSourceSource(source?: Item) { return source?.source_type === "ics" ? "ics" : source?.source_type || "calendar"; }
  private toggleCalendarSource(id: string) { const next = new Set(this.hiddenCalendarSources); next.has(id) ? next.delete(id) : next.add(id); this.hiddenCalendarSources = next; saveSet("family-organizer-hidden-calendar-sources", next); }
  private toggleCalendarCategory(id: string) { const next = new Set(this.hiddenCalendarCategories); next.has(id) ? next.delete(id) : next.add(id); this.hiddenCalendarCategories = next; saveSet("family-organizer-hidden-calendar-categories", next); }
  private togglePersonFilter(id: string) { const next = new Set(this.personFilter); next.has(id) ? next.delete(id) : next.add(id); this.personFilter = next; }
  private openDatePicker() { this.calendarOverlay = this.calendarOverlay === "date" ? null : "date"; }
  private openCalendarFilters() { this.calendarOverlay = this.calendarOverlay === "filters" ? null : "filters"; }
  private openCalendarViews() { this.calendarOverlay = this.calendarOverlay === "views" ? null : "views"; }
  private showCalendarDayView(settings: Item = this.settingsData) { return settings.show_calendar_day_view !== false; }
  private showCalendarWeekView(settings: Item = this.settingsData) { return settings.show_calendar_week_view !== false; }
  private showCalendarExport(settings: Item = this.settingsData) { return settings.show_calendar_export !== false; }
  private availableCalendarViews(settings: Item = this.settingsData): [string, string][] {
    const views: [string, string][] = [["list", this.s("List", "Lijst")], ["month", this.s("Month", "Maand")]];
    if (this.showCalendarDayView(settings)) views.splice(1, 0, ["day", this.s("Day", "Dag")]);
    if (this.showCalendarWeekView(settings)) views.splice(this.showCalendarDayView(settings) ? 2 : 1, 0, ["week", this.s("Week", "Week")]);
    return views;
  }
  private normalizedCalendarView(view: string, settings: Item = this.settingsData) {
    const allowed = new Set(this.availableCalendarViews(settings).map(([id]) => id));
    return allowed.has(view) ? view : "list";
  }
  private activeCalendarSources() { return (this.data.calendar.sources || []).filter((source: Item) => !this.hiddenCalendarSources.has(source.id)); }
  private activeCalendarCategories() { return this.calendarCategories().filter((category) => !this.hiddenCalendarCategories.has(category.id)); }
  private filteredCalendarEvents(events: Item[]) {
    return events.filter((event: Item) => {
      const source = this.data.calendar.sources?.find((entry: Item) => entry.id === event.source_id);
      const category = this.calendarCategory(event.category);
      return (!this.personFilter.size || (event.person_ids || []).some((id: string) => this.personFilter.has(id))) && !this.hiddenCalendarSources.has(source?.id || "") && !this.hiddenCalendarCategories.has(category.id);
    });
  }
  private calendarFilterSummary() {
    const chips: string[] = [];
    for (const id of this.hiddenCalendarSources) chips.push(`${this.s("Hidden", "Verborgen")} ${this.data.calendar.sources?.find((source: Item) => source.id === id)?.name || id}`);
    for (const id of this.hiddenCalendarCategories) chips.push(`${this.s("Hidden", "Verborgen")} ${this.calendarCategory(id).label}`);
    if (this.personFilter.size) chips.push(`${this.s("Members", "Leden")} ${[...this.personFilter].map((id) => this.person(id)?.name || id).join(", ")}`);
    return chips;
  }
  private calendarHeader(calendarView: string, title: string) {
    const day = this.date(this.selectedDay, { weekday: "long", month: "short", day: "numeric" });
    const selectedPerson = this.personFilter.size === 1 ? this.person([...this.personFilter][0]) : undefined;
    return html`<div class="calendar-header"><button class="calendar-header-day" @click=${() => this.openDatePicker()}><span class="calendar-header-kicker">${this.s("Day", "Dag")}</span><strong>${day}</strong><small>${title}</small></button><div class="calendar-header-people">${this.people.map((person: Item) => html`<button class=${this.personFilter.has(person.id) && selectedPerson ? "calendar-person active" : "calendar-person"} style=${`--person-color:${this.color(person.color)}`} @click=${() => { this.selectTodayPerson(person.id); this.page = "today"; this.navigate("today"); }} title=${person.name}>${this.avatar(person.id)}</button>`)}</div><div class="calendar-header-actions"><button class="calendar-header-filter" @click=${() => this.openCalendarFilters()} aria-label=${this.s("Open filters", "Open filters")}><span aria-hidden="true">⚙</span><span>${this.s("Filters", "Filters")}</span></button><button class="calendar-header-add" ?disabled=${!this.canEvent()} @click=${() => this.openEditor("event", { day: this.selectedDay })} aria-label=${this.s("Add appointment", "Afspraak toevoegen")}><span aria-hidden="true">+</span><span>${this.s("Add appointment", "Afspraak toevoegen")}</span></button><div class="calendar-header-nav"><button class="icon-button" aria-label=${this.s("Previous period", "Vorige periode")} @click=${() => this.selectedDay = moveDate(this.selectedDay, calendarView, -1)}>‹</button><button @click=${() => this.selectedDay = iso(new Date())}>${this.s("Today", "Vandaag")}</button><button class="icon-button" aria-label=${this.s("Next period", "Volgende periode")} @click=${() => this.selectedDay = moveDate(this.selectedDay, calendarView, 1)}>›</button></div></div></div>`;
  }
  private calendarFilterPanel(calendarView: string) {
    const summary = this.calendarFilterSummary();
    const togglePerson = (id: string) => this.togglePersonFilter(id);
    return this.calendarOverlay ? html`<div class="calendar-popup-backdrop" @click=${() => this.calendarOverlay = null}><section class="calendar-popup" role="dialog" aria-modal="true" @click=${(e: Event) => e.stopPropagation()}><header class="calendar-popup-header"><div><span class="eyebrow">${this.s("Applied filters", "Toegepaste filters")}</span><p>${summary.length ? summary.join(" · ") : this.s("No filters applied", "Geen filters toegepast")}</p></div><button class="icon-button" @click=${() => this.calendarOverlay = null}>×</button></header><div class="segmented popup-tabs" role="tablist"><button class=${this.calendarOverlay === "filters" ? "active" : ""} aria-selected=${this.calendarOverlay === "filters"} @click=${() => this.openCalendarFilters()}>${this.s("Filters", "Filters")}</button><button class=${this.calendarOverlay === "views" ? "active" : ""} aria-selected=${this.calendarOverlay === "views"} @click=${() => this.openCalendarViews()}>${this.s("View options", "Weergave opties")}</button><button class=${this.calendarOverlay === "date" ? "active" : ""} aria-selected=${this.calendarOverlay === "date"} @click=${() => this.openDatePicker()}>${this.s("Date", "Datum")}</button></div>${this.calendarOverlay === "date" ? html`<div class="popup-section"><label>${this.s("Go to date", "Ga naar datum")}<input type="date" .value=${this.selectedDay} @change=${(e: Event) => { const value = (e.target as HTMLInputElement).value; if (value) this.selectedDay = value; }}></label></div>` : this.calendarOverlay === "views" ? html`<div class="popup-section"><div class="view-option-list">${this.availableCalendarViews().map(([view, label]) => html`<button class=${calendarView === view ? "active" : ""} aria-pressed=${calendarView === view} @click=${() => { this.calendarView = String(view); this.calendarOverlay = null; }}>${label}</button>`)}</div></div>` : html`<div class="popup-section"><label class="full-search">${this.s("Search events", "Zoek afspraken")}<input class="calendar-search" type="search" placeholder=${this.s("Search events…", "Zoek afspraken…")} .value=${this.calendarSearch} @input=${(e: Event) => this.calendarSearch = (e.target as HTMLInputElement).value}></label><div class="popup-columns"><section><h4>${this.s("Agendas", "Agenda's")}</h4>${(this.data.calendar.sources || []).map((source: Item) => html`<button class=${this.hiddenCalendarSources.has(source.id) ? "toggle-row hidden" : "toggle-row"} @click=${() => this.toggleCalendarSource(source.id)}><span><strong>${source.name}</strong><small>${this.calendarSourceSource(source)}</small></span><span aria-hidden="true">${this.hiddenCalendarSources.has(source.id) ? this.s("Hidden", "Verborgen") : this.s("Shown", "Zichtbaar")}</span></button>`)}<h4>${this.s("Categories", "Categorieën")}</h4>${this.calendarCategories().map((category) => html`<button class=${this.hiddenCalendarCategories.has(category.id) ? "toggle-row hidden" : "toggle-row"} @click=${() => this.toggleCalendarCategory(category.id)} style=${`--event-color:${category.color}`}><span><strong><span class="category-emoji" aria-hidden="true">${category.icon}</span>${category.label}</strong><small>${this.s("Use this color", "Gebruik deze kleur")}</small></span><span aria-hidden="true">${this.hiddenCalendarCategories.has(category.id) ? this.s("Hidden", "Verborgen") : this.s("Shown", "Zichtbaar")}</span></button>`)}${this.can("manage_calendar_all") ? html`<button class="text-button" @click=${() => this.openEditor("calendar-categories", {})}>${this.s("Manage categories", "Categorieën beheren")}</button>` : nothing}</section><section><h4>${this.s("Family members", "Gezinsleden")}</h4><button class=${!this.personFilter.size ? "toggle-row active" : "toggle-row"} @click=${() => this.personFilter = new Set()}><span><strong>${this.s("Everyone", "Iedereen")}</strong><small>${this.s("Show all appointments", "Toon alle afspraken")}</small></span><span aria-hidden="true">✓</span></button>${this.people.map((person: Item) => html`<button class=${this.personFilter.has(person.id) ? "toggle-row active" : "toggle-row"} @click=${() => togglePerson(person.id)}><span><strong>${person.name}</strong><small>${this.personFilter.has(person.id) ? this.s("Visible", "Zichtbaar") : this.s("Hidden", "Verborgen")}</small></span>${this.avatar(person.id)}</button>`)}</section></div></div>`}</section></div>` : nothing;
  }
  private calendar() {
    const calendarView = this.normalizedCalendarView(this.calendarView);
    const dates = calendarDates(this.selectedDay, calendarView, this.firstDay);
    const all = occurrences(this.data.calendar.items || [], dates[0], dates.at(-1)!);
    const query = this.calendarSearch.trim().toLowerCase();
    const events = this.filteredCalendarEvents(all).filter(e => !query || [e.title, e.location, e.description].some(v => String(v || "").toLowerCase().includes(query)));
    const selected = eventsOnDay(events, this.selectedDay);
    const unsupported = (this.data.calendar.items || []).filter((event: Item) => unsupportedRecurrence(event.recurrence) && (!this.personFilter.size || (event.person_ids || []).some((id: string) => this.personFilter.has(id))));
    const collapsed = this.localOverview ?? this.settingsData.overview_collapsed;
    const title = calendarView === "month" ? this.date(this.selectedDay, { month: "long", year: "numeric" }) : calendarView === "day" ? this.date(this.selectedDay) : `${this.date(dates[0], { month: "short", day: "numeric" })} – ${this.date(dates.at(-1)!, { month: "short", day: "numeric", year: "numeric" })}`;
    return html`<section aria-label=${this.s("Family calendar", "Gezinsagenda")}>${calendarView !== "list" ? this.calendarHeader(calendarView, title) : nothing}${this.calendarFilterPanel(calendarView)}<div class=${`calendar-shell overview-${this.settingsData.overview_position || "right"} ${collapsed || this.settingsData.overview_position === "hidden" ? "overview-closed" : ""}`}><div class="calendar-surface">${this.calendarView === "month" ? html`<div class="weekday-row">${dates.slice(0, 7).map(day => html`<span>${this.date(day, { weekday: "short" })}</span>`)}</div><div class="month-grid">${dates.map(day => {
          const items = eventsOnDay(events, day);
          return html`<div class=${`month-cell ${day.slice(0, 7) !== this.selectedDay.slice(0, 7) ? "outside" : ""} ${day === this.selectedDay ? "selected" : ""}`}>
            <div class="cell-heading"><button class=${day === iso(new Date()) ? "day-number today" : "day-number"} aria-label=${`${this.s("Agenda for", "Agenda voor")} ${this.date(day)}`} aria-pressed=${day === this.selectedDay} @click=${() => this.selectedDay = day}>${dayDate(day).getDate()}</button>${this.canEvent() ? html`<button class="date-add" aria-label=${`${this.s("Add event on", "Afspraak toevoegen op")} ${this.date(day)}`} @click=${() => { this.selectedDay = day; this.openEditor("event", { day }); }}>+</button>` : nothing}</div>
            <button class="cell-create" aria-label=${`${this.s("Create event on", "Afspraak maken op")} ${this.date(day)}`} ?disabled=${!this.canEvent()} @click=${() => { this.selectedDay = day; this.openEditor("event", { day }); }}></button>
            <div class="cell-events">${items.slice(0, 3).map(event => this.eventChip(event))}${items.length > 3 ? html`<button class="more-events" @click=${() => this.selectedDay = day}>+${items.length - 3} ${this.s("more", "meer")}</button>` : nothing}</div>
          </div>`;
        })}</div>` : calendarView === "list" ? this.listView(dates, events) : this.timeGrid(dates, events)}
      </div>${this.settingsData.overview_position === "hidden" ? nothing : html`<aside class="agenda"><button class="agenda-toggle" aria-expanded=${!collapsed} @click=${() => { this.localOverview = !collapsed; this.requestUpdate(); if (this.can("manage_settings")) void this.action(() => this._hass!.callWS({ type: "family_organizer/settings", settings: { overview_collapsed: !collapsed } }), this.s("Overview updated", "Overzicht bijgewerkt")); }}>${collapsed ? this.s("Show", "Toon") : this.s("Hide", "Verberg")} ${this.s("day agenda", "dagagenda")} <span aria-hidden="true">${collapsed ? "+" : "−"}</span></button>${collapsed ? nothing : html`<span class="eyebrow">${this.s("THE DAY AT A GLANCE", "DE DAG IN ÉÉN OOGOPSLAG")}</span><h2>${this.date(this.selectedDay, { weekday: "long" })}</h2><p class="muted">${this.date(this.selectedDay, { month: "long", day: "numeric" })} · ${selected.length} ${this.s("events", "afspraken")}</p><div class="agenda-events">${selected.length ? selected.map(event => html`<button class="agenda-event" style=${`--event-color:${this.eventColor(event)}`} @click=${() => this.openEditor("event-detail", event)}><span class="event-time">${event.all_day ? this.s("All day", "Hele dag") : this.time(event.occurrence_start)}</span><strong>${event.title}</strong><span class="muted">${event.location || this.s("No location", "Geen locatie")}</span><span class="event-people">${(event.person_ids || []).map((id: string) => this.avatar(id))}</span></button>`) : this.empty(this.s("Room to breathe", "Even rust"), this.personFilter.size ? this.s("No events for the selected family members.", "Geen afspraken voor de geselecteerde familieleden.") : this.s("Nothing on the calendar for this day.", "Geen afspraken op deze dag."))}</div>${this.addButton(this.s("Add an event", "Afspraak toevoegen"), "event", this.canEvent(), { day: this.selectedDay })}`}</aside>`}</div>
      <p class="calendar-hint">${this.s("Select a day number to see its agenda. Select an empty day or + to add an event.", "Selecteer een dagnummer om de agenda te zien. Kies een lege dag of + om een afspraak toe te voegen.")}</p>
      ${unsupported.length ? html`<div class="banner recurrence-warning" role="status"><p>${this.s("These recurrence rules cannot be expanded in this calendar. Their original text is preserved; only the original event is shown when it falls in the displayed period.", "Deze herhaalregels kunnen in deze agenda niet worden uitgewerkt. De originele tekst blijft bewaard; alleen de originele afspraak wordt getoond als die binnen de periode valt.")}</p><ul>${unsupported.map((event: Item) => html`<li><strong>${event.title}</strong>: <code>${event.recurrence}</code></li>`)}</ul></div>` : nothing}
    </section>`;
  }
  private listView(dates: string[], events: Item[]) {
    const today = iso(new Date()), tomorrow = shift(today, 1);
    const label = (day: string) => day === today ? this.s("Today", "Vandaag") : day === tomorrow ? this.s("Tomorrow", "Morgen") : this.date(day, { weekday: "long" });
    const showAllDays = this.settingsData.calendar_list_mode === "all";
    const days = dates.map(day => ({ day, items: eventsOnDay(events, day) })).filter(({ day, items }) => showAllDays || items.length || day === today);
    const heroHeader = html`<header class="list-hero" aria-label=${this.s("Agenda overview", "Agenda-overzicht")}>
        ${this.selectedDay === today ? html`<button class="list-hero-date compact" @click=${() => this.openDatePicker()} aria-label=${this.s("Select a date", "Kies een datum")}><ha-icon icon="mdi:calendar-search" aria-hidden="true"></ha-icon><span>${this.s("Today", "Vandaag")}</span></button>` : html`<button class="list-hero-date" @click=${() => this.openDatePicker()} aria-label=${this.s("Select a date", "Kies een datum")}>
          <p>${this.date(this.selectedDay, { weekday: "long" })}</p><strong>${this.date(this.selectedDay, { day: "numeric" })}</strong><span>${this.date(this.selectedDay, { month: "long" })}</span>
        </button>`}
        <div class="list-hero-people">${this.people.map((person: Item) => html`<button class="list-hero-person" style=${`--person-color:${this.color(person.color)}`} @click=${() => { this.selectTodayPerson(person.id); this.page = "today"; this.navigate("today"); }} title=${person.name}>${this.avatar(person.id)}</button>`)}</div>
        <div class="list-hero-actions">
          <button class="list-hero-filter" @click=${() => this.openCalendarFilters()} aria-label=${this.s("Open filters", "Open filters")}><span aria-hidden="true">⚙</span><span>${this.s("Filters", "Filters")}</span></button>
          <button class="list-hero-add" ?disabled=${!this.canEvent()} @click=${() => this.openEditor("event", { day: this.selectedDay })} aria-label=${this.s("Add appointment", "Afspraak toevoegen")}><span aria-hidden="true">+</span><span>${this.s("Add appointment", "Afspraak toevoegen")}</span></button>
        </div>
      </header>`;
    if (!days.length) return html`<div class="list-view qudoo-list">${heroHeader}${this.empty(this.s("Room to breathe", "Even rust"), this.calendarSearch ? this.s("No events match your search.", "Geen afspraken gevonden voor je zoekopdracht.") : this.s("Nothing planned in this period.", "Niets gepland in deze periode."))}</div>`;
    return html`<div class="list-view qudoo-list">
      ${heroHeader}
      ${days.map(({ day, items }) => html`<section class=${`list-day ${day === today ? "is-today" : ""}`}>
        <h3><span>${label(day)}</span><small>${this.date(day, { day: "numeric", month: "long" })}</small><span class="list-day-icon" aria-hidden="true">🗓</span></h3>
        ${items.length ? items.map(event => this.listEvent(event)) : html`<p class="muted empty-day">${this.s("Nothing on the calendar for this day.", "Geen afspraken op deze dag.")}</p>`}
      </section>`)}</div>`;
  }
  private listEvent(event: Item) {
    const category = this.calendarCategory(event.category);
    return html`<button class="list-event" style=${`--event-color:${this.eventColor(event)}`} @click=${() => this.openEditor("event-detail", event)}>
      <span class="event-time">${event.all_day ? this.s("All day", "Hele dag") : `${this.time(event.occurrence_start)} - ${this.time(event.occurrence_end)}`}</span>
      <span class="event-type" aria-hidden="true">${html`<span class="event-category-icon">${category.icon}</span>`}</span>
      <span class="event-copy"><strong>${event.title}</strong>${event.location ? html`<small class="muted">${event.location}</small>` : nothing}</span>
      <span class="event-people">${(event.person_ids || []).map((id: string) => this.avatar(id))}</span>
    </button>`;
  }
  private eventColor(event: Item) {
    // "Other" is the default choice, so it leaves the family member's or calendar's own color visible.
    const category = event.category && event.category !== "other" ? this.calendarCategories().find(entry => entry.id === event.category) : undefined;
    const own = this.person(event.person_ids?.[0])?.color || (this.data.calendar.sources || []).find((source: Item) => source.id === event.source_id)?.color;
    return category?.color || (own ? this.color(own) : this.calendarCategory("other").color);
  }
  private eventChip(event: Item, style = "") { const category = this.calendarCategory(event.category); return html`<button class=${`event-chip ${event.all_day ? "all-day-event" : ""}`} style=${`--event-color:${this.eventColor(event)};${style}`} @click=${() => this.openEditor("event-detail", event)} title=${`${event.all_day ? this.s("All day", "Hele dag") : this.time(event.occurrence_start)} · ${event.title}`}><span class="event-dot" aria-hidden="true"></span><span class="event-chip-icon" aria-hidden="true">${category.icon}</span><span>${event.all_day ? nothing : html`<time class="event-start" datetime=${event.occurrence_start}>${this.time(event.occurrence_start)}</time> `}<strong>${event.title}</strong></span>${event.recurrence ? html`<span aria-label=${this.s("Repeating event", "Herhalende afspraak")}>↻</span>` : nothing}</button>`; }
  private timeGrid(dates: string[], events: Item[]) {
    const hours = Array.from({ length: 24 }, (_, i) => i), now = new Date(), hourHeight = 60;
    return html`<div class="time-scroll"><div class="time-calendar" style=${`--days:${dates.length}`}><div class="time-header"><span></span>${dates.map(day => html`<button class=${day === this.selectedDay ? "active" : ""} @click=${() => this.selectedDay = day}><small>${this.date(day, { weekday: "short" })}</small><strong class=${day === iso(now) ? "today" : ""}>${dayDate(day).getDate()}</strong></button>`)}</div><div class="all-day-row"><span>${this.x("All day")}</span>${dates.map(day => html`<div>${eventsOnDay(events, day).filter(e => e.all_day).map(event => this.eventChip(event))}</div>`)}</div>
      <div class="time-body"><div class="time-labels">${hours.map(hour => html`<span>${this.time(`${dates[0]}T${String(hour).padStart(2, "0")}:00:00`)}</span>`)}</div>${dates.map(day => html`<div class="time-column">${hours.map(hour => html`<button class="hour-slot" aria-label=${`${this.s("Add event", "Afspraak toevoegen")} ${this.date(day)} ${this.s("at", "om")} ${hour}:00`} ?disabled=${!this.canEvent()} @click=${() => this.openEditor("event", { day, start_time: `${String(hour).padStart(2, "0")}:00`, end_time: `${String(Math.min(hour + 1, 23)).padStart(2, "0")}:${hour === 23 ? "59" : "00"}` })}></button>`)}<div class="positioned-events">${eventLayout(eventsOnDay(events, day).filter(e => !e.all_day)).map(({ event, lane, columns }, i) => {
        const start = new Date(event.occurrence_start), end = new Date(event.occurrence_end), a = iso(start) < day ? 0 : start.getHours() * 60 + start.getMinutes(), b = iso(end) > day ? 1440 : end.getHours() * 60 + end.getMinutes();
        return this.eventChip(event, `top:${a / 60 * hourHeight}px;height:${Math.max(22, (b - a) / 60 * hourHeight - 2)}px;left:calc(${lane / columns * 100}% + 2px);width:calc(${100 / columns}% - 4px);z-index:${i + 1}`);
      })}</div>${day === iso(now) ? html`<div class="now-line" style=${`top:${(now.getHours() + now.getMinutes() / 60) * hourHeight}px`} aria-label=${this.s("Current time", "Huidige tijd")}></div>` : nothing}</div>`)}</div></div></div>`;
  }

  private step(item: Item, delta: number) {
    const next = Math.max(0, Number(item.quantity || 0) + delta);
    void this.action(() => this.mutate("groceries", { ...item, quantity: next }));
  }
  private lists() {
    const grocery = this.data.groceries, allLists = grocery.lists || [];
    const can = this.can("manage_groceries"), sweet = this.look.menu === "top";
    const typeLabel = (t: string) => t === "todo" ? this.s("To-Do", "Taken") : t === "shopping" ? this.s("Shopping", "Winkelen") : this.s("Groceries", "Boodschappen");
    const itemsFor = (listId: string) => (grocery.items || []).filter((x: Item) => x.list_id === listId && (!this.groceryAssignee || x.assignee_id === this.groceryAssignee));
    return html`<section><div class="section-toolbar lists-toolbar"><div><span class="eyebrow">${this.x("LISTS")}</span><h2>${this.s("Lists", "Lijstjes")}</h2></div><div class="toolbar-actions"><label>${this.x("Assigned to")}<select .value=${this.groceryAssignee} @change=${(e: Event) => this.groceryAssignee = (e.target as HTMLSelectElement).value}><option value="">${this.x("Everyone")}</option>${this.peopleOptions()}</select></label><label class="check"><input type="checkbox" .checked=${this.groupAisles} @change=${(e: Event) => { this.groupAisles = (e.target as HTMLInputElement).checked; localStorage.setItem("family-organizer-group-aisles", String(this.groupAisles)); }}>${this.s("Sort by aisle", "Sorteer op schap")}</label></div></div>
      ${this.restockCard(can)}
      <div class="list-type-chips" role="group" aria-label=${this.s("Create a list", "Maak een lijst")}>${["groceries", "shopping", "todo"].map(t => html`<button class="chip" style=${`--list-color:${listLooks[t][1]}`} ?disabled=${!can} @click=${() => this.openEditor("list", { list_type: t })}>+ ${typeLabel(t)}</button>`)}</div>
      <div class="lists-overview">${allLists.map((list: Item) => {
        const listType = list.list_type || "groceries", hasQuantity = listType !== "todo";
        const items = itemsFor(list.id), memory = grocery.aisle_memory || {};
        const open = items.filter((x: Item) => !x.checked), done = items.filter((x: Item) => x.checked);
        const hasChecked = (grocery.items || []).some((x: Item) => x.list_id === list.id && x.checked);
        const row = (item: Item) => { const extra = hasQuantity && list.offers && !item.checked ? this.itemOffers(item, can) : nothing; return html`<div class=${`list-item-row ${item.checked ? "checked" : ""} ${extra === nothing ? "" : "with-offers"}`}><label class="check"><input type="checkbox" aria-label=${`${this.x("Mark")} ${item.name} ${this.x(item.checked ? "to buy" : "bought")}`} .checked=${live(!!item.checked)} ?disabled=${!can || this.saving} @change=${() => void this.action(() => this.mutate("groceries", { id: item.id, checked: !item.checked }), item.checked ? "Moved back to your list" : "Added to the basket")}><span>${item.name}${sweet && item.assignee_id ? html`<small class="list-item-person">${String(this.person(item.assignee_id)?.name || "").split(/\s+/)[0]}</small>` : nothing}</span></label>${hasQuantity ? html`<div class="qty-stepper"><button class="icon-button" ?disabled=${!can || this.saving} aria-label=${`${this.x("Decrease")} ${item.name}`} @click=${() => this.step(item, -1)}>−</button><span>${fraction(Number(item.quantity))}</span><button class="icon-button" ?disabled=${!can || this.saving} aria-label=${`${this.x("Increase")} ${item.name}`} @click=${() => this.step(item, 1)}>+</button></div>` : nothing}${can ? html`<button class="icon-button" aria-label=${`${this.x("Edit")} ${item.name}`} @click=${() => this.openEditor("grocery", item)}>⋮</button>` : nothing}${extra}</div>`; };
        const visibleItems = hasQuantity ? items : open;
        const clearLabel = this.s("Remove checked items", "Afgevinkte boodschappen weghalen");
        return html`<article class="surface list-card" style=${`--list-color:${(listLooks[listType] || listLooks.groceries)[1]}`}><div class="list-card-heading">${sweet ? html`<span class="list-card-icon"><ha-icon icon=${(listLooks[listType] || listLooks.groceries)[0]} aria-hidden="true"></ha-icon></span>` : nothing}<h3>${list.name}</h3>${sweet ? html`<span class="list-card-count">${open.length}<span> ${this.x("open")}</span></span>` : nothing}${can ? html`<div class="list-card-menu">${hasQuantity ? html`<button class="icon-button" ?disabled=${!hasChecked || this.saving} aria-label=${`${clearLabel}: ${list.name}`} title=${clearLabel} @click=${() => void this.action(() => this._hass!.callWS({ type: "family_organizer/clear_checked_groceries", list_id: list.id }), this.s("Checked items removed", "Afgevinkte boodschappen verwijderd"))}><ha-icon icon="mdi:delete-sweep-outline" aria-hidden="true"></ha-icon></button>` : nothing}<button class="icon-button" aria-label=${`${this.x("Edit list")} ${list.name}`} @click=${() => this.openEditor("list", list)}>✎</button><button class="icon-button" ?disabled=${list.id === "default"} aria-label=${`${this.x("Delete list")} ${list.name}`} @click=${() => this.confirmDelete("groceries", list, "lists")}>×</button></div>` : nothing}</div>
          ${hasQuantity && list.offers && (this.offers.loading || this.offers.failed) ? html`<p class="muted offer-status" role="status">${this.offers.loading ? this.s("Looking for offers…", "Aanbiedingen zoeken…") : this.offers.generated ? this.s("The offers could not be renewed, so some may be out of date.", "De aanbiedingen konden niet worden ververst en zijn misschien verouderd.") : this.s("The offers cannot be loaded right now.", "De aanbiedingen zijn nu niet op te halen.")}</p>` : nothing}
          <div class="list-card-items">${visibleItems.length ? hasQuantity && this.groupAisles
            ? html`${byAisle(open, memory).map(group => html`<h4 class="aisle">${aisleName(group.id, this.languageCode === "nl")}</h4>${group.items.map(row)}`)}${done.length ? html`<h4 class="aisle">${this.s("In the basket", "In de mand")}</h4>${done.map(row)}` : nothing}`
            : visibleItems.map(row) : html`<p class="muted list-card-empty">${this.x("Nothing here yet.")}</p>`}</div>
          ${can ? html`<button class="text-button" @click=${() => this.openEditor("grocery", { list_id: list.id, list_type: listType })}>+ ${this.s("Add", "Toevoegen")}</button>${hasQuantity ? html`<button class="text-button" @click=${() => this.openEditor("staples", { list_id: list.id })}>★ ${this.s("Regular groceries", "Vaste boodschappen")}</button>` : nothing}` : nothing}
          ${!hasQuantity && done.length ? html`<details class="list-card-done"><summary>${this.s("Done", "Voltooid")} (${done.length})</summary>${done.map(row)}</details>` : nothing}
        </article>`;
      })}</div>
      <div class="lists-footer">${this.seesFinances ? html`<button @click=${() => this.navigate("purchases")}>${this.s("Receipts →", "Bonnen →")}</button>` : nothing}<button @click=${() => this.navigate("recipes")}>${this.x("Meal planner & recipes →")}</button></div></section>`;
  }
  /** Lists that can show offers. */
  private offerLists(): Item[] { return (this.data.groceries.lists || []).filter((list: Item) => list.list_type !== "todo"); }
  private money(value: number) { return new Intl.NumberFormat(this.locale, { style: "currency", currency: "EUR" }).format(value); }
  private offerDate(offer: Item) {
    const day = (value: string) => this.date(value, { weekday: "short", day: "numeric", month: "short" });
    if (offer.upcoming) return offer.valid_from ? `${this.s("from", "vanaf")} ${day(offer.valid_from)}` : this.s("next week", "volgende week");
    if (!offer.valid_until) return "";
    return offer.valid_until === iso(new Date()) ? this.s("last day", "laatste dag") : `${this.s("until", "t/m")} ${day(offer.valid_until)}`;
  }
  private offerDeal(offer: Item) { return offer.deal_text || (offer.discount ? `${offer.discount}% ${this.s("off", "korting")}` : this.s("On offer", "Aanbieding")); }
  /** The best offer below an item, with the others behind it, or a question about a word nobody knows. */
  private itemOffers(item: Item, can: boolean) {
    const found = this.offers.items?.[item.id], suggestion = this.offers.suggestions?.[item.id];
    if (!found && !suggestion) return nothing;
    const best = found?.offers[0], wait = found?.wait;
    const start = wait?.valid_from ? `${this.s("from", "vanaf")} ${this.date(wait.valid_from, { weekday: "short", day: "numeric", month: "short" })}` : this.s("next week", "volgende week");
    const choose = (accept: boolean) => void this.action(() => this._hass!.callWS({ type: "family_organizer/offer_choice", item_id: item.id, suggestion, accept }), accept ? this.s("Changed", "Aangepast") : this.s("Kept as it is", "Zo gelaten"));
    return html`<div class="item-offers">
      ${suggestion ? html`<p class="offer-suggestion"><span>${this.s("Did you mean", "Bedoel je")} <strong>${suggestion}</strong>?</span>${can ? html`<button ?disabled=${this.saving} aria-label=${`${this.s("Yes, change", "Ja, wijzig")} ${item.name} ${this.s("to", "in")} ${suggestion}`} @click=${() => choose(true)}>${this.s("Yes", "Ja")}</button><button ?disabled=${this.saving} aria-label=${`${this.s("No, keep", "Nee, laat staan:")} ${item.name}`} @click=${() => choose(false)}>${this.s("No", "Nee")}</button>` : nothing}</p>` : nothing}
      ${wait ? html`<p class="offer-wait"><ha-icon icon="mdi:clock-outline" aria-hidden="true"></ha-icon><span><strong>${this.s("Waiting may pay off", "Wachten kan lonen")}</strong>${best.upcoming && best.store === wait.store && best.title === wait.title ? html`: ${this.s("this offer starts", "deze actie geldt")} ${start}` : html`: ${this.offerDeal(wait)} ${this.s("at", "bij")} ${wait.store} ${start}<small>${wait.title}</small>`}</span></p>` : nothing}
      ${best ? html`<details><summary><ha-icon icon="mdi:tag-outline" aria-hidden="true"></ha-icon><span class="offer-best"><strong>${best.store}</strong> · ${this.offerDeal(best)}${this.offerDate(best) ? ` · ${this.offerDate(best)}` : ""}<small>${best.title}</small></span>${found.count > 1 ? html`<span class="offer-more" aria-label=${`${found.count - 1} ${this.s("more offers", "andere aanbiedingen")}`}>+${found.count - 1}</span>` : nothing}</summary>
        <ul>${found.offers.map((offer: Item) => html`<li><strong>${offer.url ? html`<a href=${offer.url} target="_blank" rel="noopener noreferrer">${offer.title}</a>` : offer.title}</strong>${offer.size ? html` <span class="muted">${offer.size}</span>` : nothing}<span>${offer.store} · ${this.offerDeal(offer)}${offer.price_now ? html` · ${this.money(offer.price_now)}` : nothing}${offer.price_was && offer.price_was > (offer.price_now || 0) ? html` <s>${this.money(offer.price_was)}</s>` : nothing}</span>${this.offerDate(offer) ? html`<span class="muted">${this.offerDate(offer)}</span>` : nothing}${offer.general ? html`<span class="muted">${this.s("Offer for a whole brand: check that your product is included.", "Actie voor een heel merk: controleer of jouw product meedoet.")}</span>` : nothing}</li>`)}</ul>
        ${found.count > found.offers.length ? html`<p class="muted">${this.s(`And ${found.count - found.offers.length} more.`, `En nog ${found.count - found.offers.length} andere.`)}</p>` : nothing}</details>` : nothing}
    </div>`;
  }
  private offerFields() {
    const settings = this.settingsData, info = this.offerStores;
    if (!info) return html`<p class="muted full" role="status">${this.s("Getting the shops…", "Winkels ophalen…")}</p>`;
    const chosen: string[] = settings.offer_stores || [];
    // A shop without offers this week stays chosen.
    const stores: Item[] = [...info.stores, ...(info.stores.length ? chosen.filter(name => !info.stores.some((store: Item) => store.name === name)).map(name => ({ name })) : [])];
    const lists = this.offerLists();
    return html`<fieldset class="full"><legend>${this.s("Shops", "Winkels")}</legend>${stores.length
      ? html`<div class="checkbox-group">${stores.map(store => html`<label class="check"><input type="checkbox" name="offer_stores" value=${store.name} ?checked=${chosen.includes(store.name)}>${store.name}${store.failed ? html`<span class="muted">(${this.s("no offers right now", "nu geen aanbiedingen")})</span>` : nothing}</label>`)}</div><p class="muted">${this.s("Nothing ticked: all shops.", "Niets aangevinkt: alle winkels.")}</p>`
      : html`<p role="status">${this.s("The shops cannot be loaded right now. Try again later.", "De winkels zijn nu niet op te halen. Probeer het later opnieuw.")}</p>`}</fieldset>
      <fieldset class="full"><legend>${this.s("Show offers on", "Aanbiedingen tonen op")}</legend><div class="checkbox-group">${lists.map(list => html`<label class="check"><input type="checkbox" name="offer_lists" value=${list.id} ?checked=${!!list.offers}>${list.name}</label>`)}</div></fieldset>
      <label class="check full"><input type="checkbox" name="offer_ai" ?checked=${settings.offer_ai !== false}>${this.s("Let the AI help with words that are not recognised", "Laat de AI meekijken bij woorden die niet herkend worden")}</label>
      <p class="muted full">${info.ai ? this.s("Only the names of items that are not recognised are sent, never the whole list. With a cloud AI they go to that company.", "Alleen de namen van niet-herkende items gaan mee, nooit de hele lijst. Bij een cloud-AI gaan ze naar dat bedrijf.") : this.s("Home Assistant has no AI yet. Spelling mistakes are still recognised without one.", "Home Assistant heeft nog geen AI. Typefouten worden ook zonder AI herkend.")}</p>
      <p class="muted full">${this.s("The offers are Dutch and come from the Bonusscanner project.", "De aanbiedingen komen van het project Bonusscanner.")}${info.generated ? ` ${this.s("Updated", "Bijgewerkt")}: ${new Date(info.generated).toLocaleString(this.locale, { dateStyle: "medium", timeStyle: "short" })}.` : ""}</p>`;
  }
  /** Planned meals with a recipe in the week that starts on this day. */
  private weekMeals(start: string): Item[] {
    const end = shift(start, 6);
    return (this.data.groceries.meal_slots || []).filter((meal: Item) => meal.recipe_id && meal.day >= start && meal.day <= end && (this.data.recipes.items || []).some((recipe: Item) => recipe.id === meal.recipe_id))
      .sort((a: Item, b: Item) => a.day.localeCompare(b.day));
  }
  private shoppingListOptions(): [string, string][] { return (this.data.groceries.lists || []).filter((list: Item) => list.list_type !== "todo").map((list: Item) => [list.id, list.name]); }
  private mealPlanner() {
    const grocery = this.data.groceries, start = shift(weekStart(iso(new Date()), this.firstDay), this.mealWeek * 7), slots = grocery.meal_slots || grocery.meal_plans || [];
    return html`<div class="section-toolbar meal-heading"><div><span class="eyebrow">${this.x("LESS “WHAT’S FOR DINNER?”")}</span><h2>${this.titleIcon("mdi:silverware-fork-knife", "var(--amber)")}${this.x("Your weekly meal plan")}</h2></div><div class="date-navigation"><button class="icon-button" aria-label=${this.x("Previous meal week")} @click=${() => this.mealWeek--}>‹</button><button @click=${() => this.mealWeek = 0}>${this.x("This week")}</button><button class="icon-button" aria-label=${this.x("Next meal week")} @click=${() => this.mealWeek++}>›</button>${this.can("manage_groceries") ? html`<button class="primary" ?disabled=${!this.weekMeals(start).length} @click=${() => this.openEditor("week-groceries", { start })}>${this.s("Week to shopping list", "Week naar boodschappenlijst")}</button>` : nothing}</div></div>
      <div class="meal-grid">${Array.from({ length: 7 }, (_, i) => {
        const day = shift(start, i);
        return html`<article class=${`meal-day ${day === iso(new Date()) ? "meal-today" : ""}`}><header><span>${this.date(day, { weekday: "short" })}</span><strong>${dayDate(day).getDate()}</strong></header>${(this.settingsData.meal_slots || ["breakfast", "lunch", "dinner"]).map((slot: string) => {
          const plan = slots.find((x: Item) => x.day === day && (x.slot || x.meal) === slot);
          return html`<div class="meal-slot"><span class="eyebrow">${this.x(slot)}</span>${plan ? html`<button class="meal-title" @click=${() => this.can("manage_meal_plan") ? this.openEditor("meal", plan) : plan.recipe_id ? this.navigate("recipes", plan.recipe_id) : undefined}>${plan.title}<small>${fraction(Number(plan.servings || 1))} ${this.x("servings")}</small></button>${plan.recipe_id ? html`<button class="text-button" @click=${() => this.navigate("recipes", plan.recipe_id)}>${this.x("Recipe →")}</button>` : nothing}${this.can("manage_meal_plan") ? html`<button class="text-button danger" aria-label=${`${this.x("Remove")} ${plan.title} · ${day} ${this.x(slot)}`} @click=${() => this.confirmDelete("groceries", plan, "meal_slots")}>${this.x("Remove")}</button>` : nothing}` : this.can("manage_meal_plan") ? html`<button class="meal-empty" aria-label=${`${this.x("Plan")} ${this.x(slot)} ${this.x("on")} ${this.date(day)}`} @click=${() => this.openEditor("meal", { day, slot, servings: 4 })}>+ ${this.x("Plan meal")}</button>` : html`<span class="muted">${this.x("Not planned")}</span>`}</div>`;
        })}</article>`;
      })}</div>`;
  }

  private choreIcon(chore: Item) {
    if (chore.chore_image) {
      return html`<img class="chore-image" src=${chore.chore_image} alt="" loading="lazy" referrerpolicy="no-referrer">`;
    }
    return html`<ha-icon .icon=${chore.icon || "mdi:check-circle-outline"} aria-hidden="true"></ha-icon><span class="chore-icon-fallback" aria-hidden="true">✓</span>`;
  }
  private choreCompleted(chore: Item, day: string, completions: Item[]) { return choreCompletion(chore, day, completions); }
  private choreAssigneeIds(chore: Item) { return assigneeIds(chore); }
  private activeChorePersonId(chore: Item) { return activeAssignee(chore) || assigneeIds(chore)[0] || ""; }
  private choreVisibleForPerson(chore: Item, personId: string) { return choreForPerson(chore, personId); }
  private choreOwn(chore: Item) {
    const ids = chore.rotate ? [this.activeChorePersonId(chore)] : this.choreAssigneeIds(chore);
    return this.me && (ids.includes(this.me.id) || [this.me.id, this._hass?.user?.id].includes(chore.creator_id));
  }
  private choreCanComplete(chore: Item) {
    return this.can("complete_any_chore") || (this.can("complete_own_chores") && this.choreOwn(chore));
  }
  private statusLabel(status: string) {
    const labels: Record<string, [string, string]> = {
      active: ["Active", "Actief"], upcoming: ["Coming up", "Binnenkort"], late: ["Late", "Te laat"],
      retry: ["You're late, but you get another shot", "Je bent te laat, maar je mag nog een keertje"],
      expired: ["Expired", "Vervallen"], done: ["Done ✓", "Afgevinkt"],
    };
    return this.s(...(labels[status] || labels.active));
  }
  private personPointsTotal(personId: string) {
    return (this.data.chores.completions || []).filter((x: Item) => x.person_id === personId).reduce((n: number, x: Item) => n + Number(x.points || 0), 0);
  }
  private personCoinTotal(personId: string) {
    const points = Math.max(0, this.personPointsTotal(personId));
    return Math.floor(points / 5);
  }
  private personRemainingPoints(personId: string) {
    const points = Math.max(0, this.personPointsTotal(personId));
    return points % 5;
  }
  private playApplause(withCheer: boolean) {
    if (this.settingsData.chore_completion_sound_enabled === false) return;
    const customSound = String(this.settingsData.chore_completion_sound_data || "").trim();
    if (customSound) {
      try {
        const clip = new Audio(customSound);
        clip.currentTime = 0;
        void clip.play().catch(() => {});
        return;
      } catch {
        // fall back to synthesized applause
      }
    }
    try {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();
      const total = withCheer ? 3.2 : 2.4;
      const master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(ctx.destination);
      const noiseBuffer = (seconds: number) => {
        const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        return buffer;
      };
      // Clapping: many short filtered noise bursts at slightly random times.
      const clapBuffer = noiseBuffer(0.06);
      for (let t = 0; t < total - 0.3; t += 0.04 + Math.random() * 0.07) {
        const src = ctx.createBufferSource();
        src.buffer = clapBuffer;
        const band = ctx.createBiquadFilter();
        band.type = "bandpass";
        band.frequency.value = 900 + Math.random() * 1600;
        band.Q.value = 1.2;
        const gain = ctx.createGain();
        const when = ctx.currentTime + t;
        const level = (0.1 + Math.random() * 0.25) * Math.min(1, (total - t) / 0.8);
        gain.gain.setValueAtTime(level, when);
        gain.gain.exponentialRampToValueAtTime(0.001, when + 0.055);
        src.connect(band); band.connect(gain); gain.connect(master);
        src.start(when);
      }
      // Cheering crowd: swelling filtered noise plus a few "woo" voice-like sweeps.
      const cheerSrc = ctx.createBufferSource();
      cheerSrc.buffer = noiseBuffer(total);
      const cheerFilter = ctx.createBiquadFilter();
      cheerFilter.type = "bandpass";
      cheerFilter.frequency.value = 500;
      cheerFilter.Q.value = 0.6;
      const cheerGain = ctx.createGain();
      cheerGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      cheerGain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.35);
      cheerGain.gain.setValueAtTime(0.18, ctx.currentTime + total - 0.8);
      cheerGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + total);
      cheerSrc.connect(cheerFilter); cheerFilter.connect(cheerGain); cheerGain.connect(master);
      cheerSrc.start();
      const wooCount = withCheer ? 4 : 2;
      for (let i = 0; i < wooCount; i++) {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        const when = ctx.currentTime + 0.2 + i * 0.55 + Math.random() * 0.2;
        osc.frequency.setValueAtTime(320 + Math.random() * 120, when);
        osc.frequency.exponentialRampToValueAtTime(640 + Math.random() * 160, when + 0.25);
        osc.frequency.exponentialRampToValueAtTime(260, when + 0.55);
        const wooGain = ctx.createGain();
        wooGain.gain.setValueAtTime(0.0001, when);
        wooGain.gain.exponentialRampToValueAtTime(0.09, when + 0.1);
        wooGain.gain.exponentialRampToValueAtTime(0.001, when + 0.55);
        osc.connect(wooGain); wooGain.connect(master);
        osc.start(when); osc.stop(when + 0.6);
      }
      setTimeout(() => { void ctx.close().catch(() => {}); }, (total + 0.3) * 1000);
    } catch { /* ignore */ }
  }
  private triggerCelebration(personId: string, from: number, points: number) {
    const to = from + Math.max(0, Number(points || 0));
    const coinEarned = Math.floor(Math.max(0, to) / 5) > Math.floor(Math.max(0, from) / 5);
    this.celebrate = true;
    this.coinCelebration = false;
    this.pointsCelebration = undefined;
    this.playApplause(coinEarned);
    const confettiDuration = 2200;
    const coinDuration = coinEarned ? 2600 : 0;
    setTimeout(() => {
      this.celebrate = false;
      if (coinEarned) {
        this.coinCelebration = true;
        setTimeout(() => { this.coinCelebration = false; }, coinDuration);
      }
    }, confettiDuration);
    setTimeout(() => {
      this.pointsCelebration = { personId, from, to, progress: 0 };
      const start = performance.now();
      const duration = 1500;
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        if (this.pointsCelebration) this.pointsCelebration = { ...this.pointsCelebration, progress: p };
        if (p < 1) requestAnimationFrame(tick);
        else setTimeout(() => { this.pointsCelebration = undefined; }, 200);
      };
      requestAnimationFrame(tick);
    }, confettiDuration + coinDuration);
  }
  private async performCompletion(chore: Item, personId: string) {
    const baseline = personId ? this.personPointsTotal(personId) : 0;
    const ok = await this.action(() => this._hass!.callWS({
      type: "family_organizer/complete_chore", chore_id: chore.id,
      ...(personId ? { person_id: personId } : {}),
    }), this.x("Chore completed. Thank you!"));
    if (ok && personId) this.triggerCelebration(personId, baseline, Number(chore.points || 0));
  }
  private completeChore(chore: Item, personId: string, isFree: boolean) {
    if (isFree) {
      this.pendingFreeCompletion = { chore };
      return;
    }
    void this.performCompletion(chore, personId || this.me?.id || "");
  }
  private chooseFreeCompletion(personId: string) {
    const pending = this.pendingFreeCompletion;
    this.pendingFreeCompletion = undefined;
    if (!pending) return;
    void this.performCompletion(pending.chore, personId);
  }
  private toggleChoresManage() {
    const next = !this.choresManageOpen;
    this.choresManageOpen = next;
    if (!next) this.lockPin();
  }
  private async undoChore(chore: Item, day: string) {
    await this.action(() => this._hass!.callWS({ type: "family_organizer/uncomplete_chore", chore_id: chore.id, day }), this.s("Undone", "Ongedaan gemaakt"));
  }
  private choresPaused() { return !!this.settingsData.chores_paused; }
  private async toggleChoresPaused() {
    await this.action(() => this._hass!.callWS({ type: "family_organizer/settings", settings: { chores_paused: !this.choresPaused() } }), this.s("Updated", "Bijgewerkt"));
  }
  private choreTile(chore: Item, personId: string | undefined, completions: Item[], today: string, isFree: boolean) {
    const completion = this.choreCompleted(chore, today, completions);
    const status = choreStatus(chore, today, new Date(), this.settingsData.chore_dayparts || DEFAULT_DAYPARTS, !!completion);
    const canComplete = isFree ? this.can("manage_chores") || this.can("complete_own_chores") || this.can("complete_any_chore") : this.choreCanComplete(chore);
    const isRoutine = chore.schedule && chore.schedule !== "once";
    const isAvailable = status === "active" || status === "retry";
    return html`<article class=${`task-tile ${isRoutine ? "tile-routine" : "tile-task"} ${isAvailable ? "is-available" : ""} status-${status}`}>
      <span class="task-icon" aria-hidden="true">${this.choreIcon(chore)}</span>
      <div class="task-main">
        <strong class="task-title">${chore.title || this.s("Untitled task", "Naamloos taakje")}</strong>
        <span class="task-meta">${Number(chore.points || 0)} ${this.x("pts")} · ${this.statusLabel(status)}</span>
      </div>
      ${status === "done"
        ? html`<button class="icon-button task-action" title=${this.s("Undo", "Ongedaan maken")} @click=${() => void this.undoChore(chore, today)}>↺</button>`
        : html`<button class="icon-button task-action" ?disabled=${!canComplete || this.saving || ["upcoming", "expired"].includes(status)} title=${this.s("Check off", "Afvinken")} @click=${() => this.completeChore(chore, personId || this.me?.id || "", isFree)}>○</button>`}
    </article>`;
  }
  private personChoreCard(person: Item, chores: Item[], completions: Item[], today: string) {
    const mine = chores
      .filter((c: Item) => this.choreVisibleForPerson(c, person.id))
      .filter((c: Item) => !this.choreCompleted(c, today, completions));
    const tasks = mine.filter((c: Item) => !c.schedule || c.schedule === "once");
    const routines = mine.filter((c: Item) => c.schedule && c.schedule !== "once");
    const points = this.personRemainingPoints(person.id);
    const coins = this.personCoinTotal(person.id);
    return html`<article class="surface person-task-card">
      <header class="person-task-header">${this.avatar(person.id)}<div class="row-copy"><strong>${person.name}</strong></div><div class="points-stack"><span class="points-badge">🏆 ${points}</span><span class="coin-badge">🪙 ${coins}</span></div></header>
      <div class="task-group"><span class="group-title">${this.s("Taakjes", "Taakjes")} (${tasks.length})</span>
        <div class="task-list">${tasks.length ? tasks.map((c: Item) => this.choreTile(c, person.id, completions, today, false)) : html`<p class="muted task-empty">${this.s("No active chores", "Geen actieve taakjes")}</p>`}</div>
      </div>
      <div class="task-group"><span class="group-title">${this.s("Routines", "Routines")} (${routines.length})</span>
        <div class="task-list">${routines.length ? routines.map((c: Item) => this.choreTile(c, person.id, completions, today, false)) : html`<p class="muted task-empty">${this.s("No active routines", "Geen actieve routines")}</p>`}</div>
      </div>
    </article>`;
  }
  private freeChoreCard(chores: Item[], completions: Item[], today: string) {
    const free = chores.filter((c: Item) => c.is_free).filter((c: Item) => !this.choreCompleted(c, today, completions));
    const tasks = free.filter((c: Item) => !c.schedule || c.schedule === "once");
    const routines = free.filter((c: Item) => c.schedule && c.schedule !== "once");
    return html`<article class="surface person-task-card free-task-card">
      <header class="person-task-header"><span class="free-icon" aria-hidden="true">✋</span><div class="row-copy"><strong>${this.s("Vrij op te pakken taakjes", "Vrij op te pakken taakjes")}</strong></div></header>
      <div class="task-group"><span class="group-title">${this.s("Taakjes", "Taakjes")} (${tasks.length})</span>
        <div class="task-list">${tasks.length ? tasks.map((c: Item) => this.choreTile(c, undefined, completions, today, true)) : html`<p class="muted task-empty">${this.s("No free chores", "Geen vrije taakjes")}</p>`}</div>
      </div>
      <div class="task-group"><span class="group-title">${this.s("Routines", "Routines")} (${routines.length})</span>
        <div class="task-list">${routines.length ? routines.map((c: Item) => this.choreTile(c, undefined, completions, today, true)) : html`<p class="muted task-empty">${this.s("No free routines", "Geen vrije routines")}</p>`}</div>
      </div>
    </article>`;
  }
  private toggleTreasuryManage() {
    const next = !this.treasuryManageOpen;
    this.treasuryManageOpen = next;
    if (!next) this.lockPin();
  }
  private async verifyTreasuryPin(event: SubmitEvent) {
    event.preventDefault();
    if (!this._hass || !this.choresPinPersonId) return;
    const form = event.currentTarget as HTMLFormElement;
    const pin = String(new FormData(form).get("pin") || "").trim();
    if (!/^\d{4,8}$/.test(pin)) { this.error = this.tm("Enter a 4 to 8 digit PIN."); return; }
    this.error = "";
    this.saving = true;
    try {
      const person = this.people.find((p: Item) => p.id === this.choresPinPersonId);
      if (!person || !["parent", "parent_admin"].includes(person.role)) {
        this.error = this.s("Choose a parent or family administrator.", "Kies een ouder of gezinsbeheerder.");
        return;
      }
      await this._hass.callWS<Item>({ type: "family_organizer/verify_pin", person_id: this.choresPinPersonId, pin });
      this.treasuryManageUnlocked = true;
      // The page may have been left while the PIN was being checked.
      if (!this.isConnected || this.page !== "treasury" || !this.treasuryManageOpen) { this.lockPin(); return; }
      localStorage.setItem("family-organizer-chores-person-id", this.choresPinPersonId);
    } catch (error) { this.error = this.message(error); }
    finally { this.saving = false; }
  }
  private async buyReward(reward: Item) {
    if (!this.treasuryPersonId) {
      this.notice = this.s("Choose a family member first.", "Kies eerst een familielid.");
      return;
    }
    const person = this.person(this.treasuryPersonId);
    const cost = Math.max(0, Number(reward.coins) || 0);
    if (this.personCoinTotal(this.treasuryPersonId) < cost) {
      this.error = this.s("Not enough coins for this prize yet.", "Nog niet genoeg muntjes voor deze prijs.");
      return;
    }
    const sure = window.confirm(this.s(
      `Buy "${reward.name}" for ${cost} coins for ${person?.name || ""}?`,
      `"${reward.name}" kopen voor ${cost} muntjes voor ${person?.name || ""}?`
    ));
    if (!sure) return;
    await this.action(
      () => this._hass!.callWS({ type: "family_organizer/buy_reward", reward_id: reward.id, person_id: this.treasuryPersonId }),
      this.s("Prize bought! Enjoy!", "Prijs gekocht! Veel plezier!"),
      false,
    );
  }
  private rewardCoins(reward: Item) {
    const cost = Math.max(0, Number(reward.coins) || 0);
    const owned = this.treasuryPersonId ? Math.min(cost, Math.max(0, this.personCoinTotal(this.treasuryPersonId))) : 0;
    return html`<div class="reward-coins" aria-label=${`${cost} ${this.s("coins", "muntjes")}`}>${Array.from({ length: cost }, (_, i) => html`<span class=${i < owned ? "reward-coin owned" : "reward-coin missing"} aria-hidden="true">🪙</span>`)}</div>`;
  }
  private treasury() {
    const rewards = [...(this.data.chores.rewards || [])].sort((a: Item, b: Item) => (Number(a.coins) || 0) - (Number(b.coins) || 0) || `${a.name || ""}`.localeCompare(`${b.name || ""}`));
    const selected = this.treasuryPersonId;
    const coins = selected ? this.personCoinTotal(selected) : 0;
    return html`<section class="treasury">
      <div class="section-toolbar tasks-toolbar"><div><span class="eyebrow">${this.s("TREASURE ROOM", "SCHATKAMER")}</span><h2>${this.titleIcon("mdi:treasure-chest", "var(--amber)")}${this.s("Treasure Room", "Schatkamer")}</h2></div>
        <div class="toolbar-actions">
          <button class="icon-button manage-toggle" @click=${() => this.toggleTreasuryManage()}>${this.s("Manage", "Beheer")}</button>
        </div>
      </div>
      ${this.treasuryManageOpen ? html`<section class="surface chores-manage-panel">
        ${this.treasuryManageAllowed ? html`<div class="manage-actions">
            ${this.addButton(this.s("New prize", "Nieuwe prijs"), "reward", true)}
          </div>
          <div class="manage-existing">
            <h3>${this.s("Existing prizes", "Bestaande prijzen")}</h3>
            ${rewards.length ? html`<div class="manage-list">${rewards.map((reward: Item) => html`<article class="manage-item"><div class="row-copy"><strong>${reward.name || this.s("Untitled prize", "Naamloze prijs")}</strong><small class="muted">${Number(reward.coins) || 0} ${this.s("coins", "muntjes")}</small></div><div class="manage-item-actions"><button class="icon-button" aria-label=${`${this.x("Edit")} ${reward.name || ""}`} @click=${() => this.openEditor("reward", reward)}>✎</button><button class="icon-button danger" aria-label=${`${this.x("Delete")} ${reward.name || ""}`} @click=${() => this.confirmDelete("chores", reward, "rewards")}>×</button></div></article>`)}</div>` : html`<p class="muted">${this.s("No prizes yet.", "Nog geen prijzen.")}</p>`}
          </div>` : html`${(() => {
          const admins = this.choresAdmins();
          return admins.length ? html`<form class="manage-pin-form" @submit=${(e: SubmitEvent) => void this.verifyTreasuryPin(e)}>
            <label>${this.t("family_member")}<select name="person" @change=${(e: Event) => this.switchChoresPinPerson((e.target as HTMLSelectElement).value)}>${admins.map((person: Item) => html`<option value=${person.id} ?selected=${person.id === this.choresPinPersonId}>${person.name}</option>`)}</select></label>
            <label>${this.t("pin")}<input name="pin" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" maxlength="8"></label>
            <button class="primary" type="submit" ?disabled=${this.saving}>${this.s("Unlock management", "Beheer ontgrendelen")}</button>
          </form>` : html`<p class="muted">${this.s("No parent/admin profile is available yet.", "Er is nog geen ouder/beheerder-profiel beschikbaar.")}</p>`;
        })()}`}
      </section>` : nothing}
      <div class="treasury-people">
        <div class="person-day-strip-avatars">${this.people.map((person: Item) => html`<button class=${selected === person.id ? "person-pick active" : "person-pick"} style=${`--person-color:${this.color(person.color)}`} aria-pressed=${selected === person.id} title=${person.name} @click=${() => { this.treasuryPersonId = selected === person.id ? "" : person.id; }}>${this.avatar(person.id)}</button>`)}</div>
        ${selected ? html`<p class="treasury-balance">${this.person(selected)?.name || ""}: <strong>${coins}</strong> ${this.s("coins", "muntjes")}</p>` : html`<p class="muted">${this.s("Pick a family member to see how close they are to each prize.", "Kies een familielid om te zien hoe dichtbij elke prijs is.")}</p>`}
      </div>
      ${rewards.length ? html`<div class="treasury-grid">${rewards.map((reward: Item) => {
        const cost = Math.max(0, Number(reward.coins) || 0);
        const affordable = !!selected && coins >= cost;
        return html`<article class=${affordable ? "reward-tile affordable" : "reward-tile"}>
          <h3 class="reward-name">${reward.name || this.s("Prize", "Prijs")}</h3>
          <div class="reward-image">${reward.image ? html`<img src=${reward.image} alt=${reward.name || ""} loading="lazy" referrerpolicy="no-referrer">` : html`<span class="reward-placeholder" aria-hidden="true">🏆</span>`}</div>
          ${this.rewardCoins(reward)}
          <button class="primary reward-buy" ?disabled=${!selected || !affordable || this.saving} @click=${() => void this.buyReward(reward)}>${affordable ? this.s("Buy", "Kopen") : this.s(`${cost} coins`, `${cost} muntjes`)}</button>
        </article>`;
      })}</div>` : this.empty(this.s("No prizes yet", "Nog geen prijzen"), this.s("Add prizes through the manage button above.", "Voeg prijzen toe met de knop Beheer hierboven."))}
    </section>`;
  }
  private chores() {
    const chores = this.data.chores.items || [], completions = this.data.chores.completions || [];
    const today = iso(new Date());
    const due = chores.filter((c: Item) => choreDue(c, today, this.choresPaused()));
    return html`<section class="tasks-routines">
      <div class="section-toolbar tasks-toolbar"><div><span class="eyebrow">${this.x("TAAKJES & ROUTINES")}</span><h2>${this.titleIcon("mdi:checkbox-marked-circle-plus-outline", "var(--green)")}${this.s("Taakjes & Routines", "Taakjes & Routines")}</h2></div>
        <div class="toolbar-actions">
          <button class="icon-button manage-toggle" @click=${() => this.toggleChoresManage()}>${this.s("Manage", "Beheer")}</button>
          <button class="icon-button pause-toggle" title=${this.choresPaused() ? this.s("Resume routines", "Routines hervatten") : this.s("Pause routines", "Routines pauzeren")} ?disabled=${!this.can("manage_chores")} @click=${() => void this.toggleChoresPaused()}>${this.choresPaused() ? "▶" : "⏸"}</button>
        </div>
      </div>
      ${this.choresManageOpen ? html`<section class="surface chores-manage-panel">
        ${this.choresManageAllowed ? html`${(() => {
          const managed = [...chores].sort((a: Item, b: Item) => `${a.title || ""}`.localeCompare(`${b.title || ""}`));
          const assigneeNames = (chore: Item) => {
            const ids = chore.assignee_ids || (chore.assignee_id ? [chore.assignee_id] : []);
            if (chore.is_free || !ids.length) return this.s("Vrij op te pakken", "Vrij op te pakken");
            return ids.map((id: string) => this.person(id)?.name || this.x("Family member")).join(", ");
          };
          return html`<div class="manage-actions">
            ${this.addButton("New chore", "chore", true)}
            ${this.addButton(this.s("Adjust points", "Punten aanpassen"), "points", true)}
          </div>
          <div class="manage-existing">
            <h3>${this.s("Existing tasks & routines", "Bestaande taakjes en routines")}</h3>
            ${managed.length ? html`<div class="manage-list">${managed.map((chore: Item) => html`<article class="manage-item ${chore.schedule && chore.schedule !== "once" ? "routine" : "task"}"><div class="row-copy"><strong>${chore.title || this.s("Untitled task", "Naamloos taakje")}</strong><small class="muted">${(chore.schedule && chore.schedule !== "once") ? this.s("Routine", "Routine") : this.s("Task", "Taakje")} · ${assigneeNames(chore)}</small></div><div class="manage-item-actions"><button class="icon-button" aria-label=${`${this.x("Edit")} ${chore.title || this.s("task", "taakje")}`} @click=${() => this.openEditor("chore", chore)}>✎</button><button class="icon-button danger" aria-label=${`${this.x("Delete")} ${chore.title || this.s("task", "taakje")}`} @click=${() => this.confirmDelete("chores", chore)}>×</button></div></article>`)}</div>` : html`<p class="muted">${this.s("No tasks or routines yet.", "Nog geen taakjes of routines.")}</p>`}
          </div>`;
        })()}` : html`${(() => {
          const admins = this.choresAdmins();
          return admins.length ? html`<form class="manage-pin-form" @submit=${(e: SubmitEvent) => void this.verifyChoresPin(e)}>
            <label>${this.t("family_member")}<select name="person" @change=${(e: Event) => this.switchChoresPinPerson((e.target as HTMLSelectElement).value)}>${admins.map((person: Item) => html`<option value=${person.id} ?selected=${person.id === this.choresPinPersonId}>${person.name}</option>`)}</select></label>
            <label>${this.t("pin")}<input name="pin" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" maxlength="8"></label>
            <button class="primary" type="submit" ?disabled=${this.saving}>${this.s("Unlock management", "Beheer ontgrendelen")}</button>
          </form>` : html`<p class="muted">${this.s("No parent/admin profile is available yet.", "Er is nog geen ouder/beheerder-profiel beschikbaar.")}</p>`;
        })()}`}
      </section>` : nothing}
      ${this.choresPaused() ? html`<div class="banner paused-banner">${this.s("All routines paused", "Alle routines gepauzeerd")}</div>` : nothing}
      <div class="person-task-grid">
        ${this.people.map((person: Item) => this.personChoreCard(person, due, completions, today))}
        ${this.freeChoreCard(due, completions, today)}
      </div>
      <div class="surface history"><div class="surface-heading"><div><span class="eyebrow">${this.x("EVERY CONTRIBUTION COUNTS")}</span><h2>${this.titleIcon("mdi:history", "var(--blue)")}${this.x("Recent activity")}</h2></div></div>${completions.length ? [...completions].sort((a: Item, b: Item) => b.completed_at.localeCompare(a.completed_at)).slice(0, 30).map((completion: Item) => html`<div class="compact-row">${this.avatar(completion.person_id)}<span class="row-copy"><strong>${this.person(completion.person_id)?.name || this.x("Family member")}</strong><span class="muted">${completion.note || chores.find((c: Item) => c.id === completion.chore_id)?.title || (completion.adjustment ? this.x("Manual adjustment") : this.x("Completed chore"))}</span></span></div>`) : this.empty("Nothing yet", "Completions will show up here.")}</div>
      ${this.celebrate ? html`<div class="confetti-overlay" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => {
        const pieces = ["🎉", "🎊", "✨", "🎈", "🎀"];
        const streamer = i % 3 === 0;
        const left = ((i * 37) % 100);
        const delay = ((i * 53) % 90) / 100;
        const duration = 1.6 + ((i * 29) % 80) / 100;
        return streamer
          ? html`<span class="streamer-piece" style=${`left:${left}%;animation-delay:${delay}s;animation-duration:${duration}s;background:${["#f3ab66", "#ce7238", "#7cb686", "#6d9bd1", "#d16d9b"][i % 5]}`}></span>`
          : html`<span class="confetti-piece" style=${`left:${left}%;animation-delay:${delay}s;animation-duration:${duration}s`}>${pieces[i % pieces.length]}</span>`;
      })}</div>` : nothing}
      ${this.coinCelebration ? html`<div class="coin-overlay" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => html`<span class="coin-rain-piece" style=${`left:${(i * 41) % 100}%;animation-delay:${((i * 67) % 100) / 100}s;animation-duration:${1.4 + ((i * 31) % 70) / 100}s`}>🪙</span>`)}<span class="coin-hero">🪙</span></div>` : nothing}
      ${this.pointsCelebration ? html`<div class="points-runup"><div class="points-runup-person">${this.avatar(this.pointsCelebration.personId)}<strong>${this.person(this.pointsCelebration.personId)?.name || this.x("Family member")}</strong></div><div class="points-runup-track"><div class="points-runup-fill" style=${`width:${Math.round(this.pointsCelebration.progress * 100)}%`}></div></div><div class="points-runup-values"><span>${Math.round(this.pointsCelebration.from + ((this.pointsCelebration.to - this.pointsCelebration.from) * this.pointsCelebration.progress))}</span><small>${this.s("total points", "totaal punten")}</small></div></div>` : nothing}
      ${this.pendingFreeCompletion ? html`<dialog open class="editor-dialog picker-dialog"><header class="dialog-heading"><h2>${this.s("Who completed this?", "Wie heeft dit afgerond?")}</h2></header><div class="dialog-content face-picker">${this.people.map((person: Item) => html`<button class="face-option" @click=${() => this.chooseFreeCompletion(person.id)}>${this.avatar(person.id)}<span>${person.name}</span></button>`)}<button @click=${() => { this.pendingFreeCompletion = undefined; }}>${this.t("cancel")}</button></div></dialog>` : nothing}
    </section>`;
  }

  private recipes() {
    const recipes: Item[] = this.data.recipes.items || [], categories: Item[] = this.data.recipes.categories || [];
    if (this.recipeBook) return this.recipeBookView(recipes, categories);
    if (this.recipeId) {
      const recipe = recipes.find((r: Item) => r.id === this.recipeId);
      return recipe ? this.recipeDetail(recipe) : html`${this.recipeBackButton()}${this.empty(this.t("recipe_not_found"), this.t("recipe_missing_access"))}`;
    }
    const filtering = !!(this.recipeSearch || this.recipeCategory);
    const visible = filtering
      ? recipes.filter((r: Item) => (!this.recipeCategory || (r.category_ids || []).includes(this.recipeCategory)) && `${r.title} ${(r.tags || []).join(" ")}`.toLowerCase().includes(this.recipeSearch.toLowerCase()))
      : latestRecipes(recipes);
    const older = filtering ? 0 : recipes.length - visible.length;
    const bookButton = (label: string, primary = false) => html`<button class=${primary ? "primary" : "book-button"} @click=${() => this.openRecipeBook()}><span aria-hidden="true">📖</span> ${label}</button>`;
    return html`<section>${this.mealPlanner()}<hr><div class="section-toolbar"><div><span class="eyebrow">${this.x("THE FAMILY COOKBOOK")}</span><h2>${this.titleIcon("mdi:book-open-variant", "var(--green)")}${this.x("Favorites, all in one place")}</h2></div><div class="toolbar-actions">${bookButton(this.s("Recipe book", "Receptenboek"))}${this.can("manage_recipes") ? html`<button @click=${() => this.openEditor("recipe-import")}>${this.x("Import from web")}</button>` : nothing}${this.addButton("New recipe", "recipe", this.can("manage_recipes"))}</div></div><div class="recipe-toolbar"><label class="search-label"><span class="sr-only">${this.x("Search recipes or tags")}</span><input type="search" placeholder=${this.x("Search recipes or tags…")} .value=${this.recipeSearch} @input=${(e: Event) => this.recipeSearch = (e.target as HTMLInputElement).value}></label><label>${this.x("Category")}<select .value=${this.recipeCategory} @change=${(e: Event) => this.recipeCategory = (e.target as HTMLSelectElement).value}><option value="">${this.x("All categories")}</option>${categories.map((c: Item) => html`<option value=${c.id}>${this.categoryPath(c)}</option>`)}</select></label>${this.can("manage_recipes") ? html`<button @click=${() => this.openEditor("categories")}>${this.x("Manage categories")}</button>` : nothing}</div>
      ${recipes.length ? html`<div class="recipe-list-heading"><h3>${filtering ? this.s("Search results", "Zoekresultaten") : this.s("Recently added", "Laatst toegevoegd")}</h3><span class="muted">${filtering ? `${visible.length} ${this.s("found", "gevonden")}` : older > 0 ? `${this.s("The newest", "De nieuwste")} ${visible.length} ${this.s("of", "van")} ${recipes.length} ${this.s("recipes", "recepten")}` : nothing}</span></div>` : nothing}
      <div class="recipe-grid">${visible.length ? visible.map((recipe: Item) => this.recipeCard(recipe, categories)) : this.empty(this.recipeSearch || this.recipeCategory ? "No recipes match" : "Start your family cookbook", "Save a favorite recipe, scale its servings and send ingredients to your lists.", this.addButton("Add a recipe", "recipe", this.can("manage_recipes")))}</div>
      ${older > 0 ? html`<div class="surface recipe-book-teaser"><div><h3>${this.s(`${older} more ${older === 1 ? "recipe" : "recipes"} in the recipe book`, `Nog ${older} ${older === 1 ? "recept" : "recepten"} in het receptenboek`)}</h3><p class="muted">${this.s("Leaf through the whole collection, chapter by chapter.", "Blader per categorie door de hele verzameling.")}</p></div>${bookButton(this.s("Open the recipe book", "Receptenboek openen"), true)}</div>` : nothing}</section>`;
  }
  private recipeCard(recipe: Item, categories: Item[]) {
    return html`<button class="recipe-card" @click=${() => this.navigate("recipes", recipe.id)}>${recipe.image ? html`<img src=${recipe.image} alt="" loading="lazy" referrerpolicy="no-referrer">` : html`<div class="recipe-placeholder" aria-hidden="true">♧<span>${this.x("FROM OUR KITCHEN")}</span></div>`}<div class="recipe-card-copy"><span class="eyebrow">${(recipe.category_ids || []).map((id: string) => categories.find((c: Item) => c.id === id)?.name).filter(Boolean).join(" · ") || this.x("Family favorite")}</span><h3>${recipe.title}</h3><p class="muted">${Number(recipe.prep_time || 0) + Number(recipe.cook_time || 0)} min · ${fraction(Number(recipe.servings || 4))} ${this.x("servings")}</p><div class="tags">${(recipe.tags || []).slice(0, 3).map((tag: string) => html`<span>${tag}</span>`)}</div></div></button>`;
  }
  private recipeBackButton() {
    return this.recipeFromBook
      ? html`<button @click=${() => this.navigate("recipes", RECIPE_BOOK_ROUTE)}>← ${this.s("Recipe book", "Receptenboek")}</button>`
      : html`<button @click=${() => this.navigate("recipes")}>← ${this.t("all_recipes")}</button>`;
  }
  private categoryPath(category: Item) {
    const path = [category.name], seen = new Set([category.id]); let parent = category.parent_id;
    while (parent && !seen.has(parent)) { seen.add(parent); const item = (this.data.recipes.categories || []).find((c: Item) => c.id === parent); if (!item) break; path.unshift(item.name); parent = item.parent_id; }
    return path.join(" / ");
  }
  private openRecipeBook() {
    this.bookPage = 0;
    this.navigate("recipes", RECIPE_BOOK_ROUTE);
    void this.updateComplete.then(() => (this.renderRoot.querySelector(".book") as HTMLElement | null)?.focus({ preventScroll: true }));
  }
  private turnBook(delta: number) {
    const page = Math.min(this.bookPage, this.bookPageCount - 1);
    this.openBookPage(this.bookSingle ? page + delta : (Math.floor(page / 2) + delta) * 2);
  }
  private openBookPage(target: number) {
    const current = Math.min(this.bookPage, this.bookPageCount - 1), page = Math.max(0, Math.min(this.bookPageCount - 1, target));
    if (this.bookSingle ? page === current : Math.floor(page / 2) === Math.floor(current / 2)) return;
    this.bookTurn = page > current ? "next" : "prev";
    this.bookPage = page;
    void this.updateComplete.then(() => {
      const book = this.renderRoot.querySelector(".book") as HTMLElement | null;
      if (!book) return;
      // The turned page replaced whatever had focus; keep arrow-key browsing working.
      if (!(this.renderRoot as ShadowRoot).activeElement) book.focus({ preventScroll: true });
      const top = (book.closest(".recipe-book") as HTMLElement).getBoundingClientRect().top;
      if (top < 0) book.closest(".recipe-book")!.scrollIntoView({ block: "start" });
    });
  }
  private bookKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    this.turnBook(delta);
  }
  private recipeBookView(recipes: Item[], categories: Item[]) {
    const back = html`<button @click=${() => this.navigate("recipes")}>← ${this.s("Back to recipes", "Terug naar recepten")}</button>`;
    if (!recipes.length) return html`<section class="recipe-book"><div class="section-toolbar">${back}</div>${this.empty("Start your family cookbook", "Save a favorite recipe, scale its servings and send ingredients to your lists.", this.addButton("Add a recipe", "recipe", this.can("manage_recipes")))}</section>`;
    const chapters = recipeChapters(recipes, categories).map(chapter => ({ ...chapter, title: chapter.id ? chapter.title : categories.length ? this.s("Other recipes", "Overige recepten") : this.s("All recipes", "Alle recepten") }));
    type Chapter = typeof chapters[number];
    type Spread = { kind: "cover" } | { kind: "chapter"; chapter: Chapter; number: number; start: number } | { kind: "recipe"; chapter: Chapter; recipe: Item };
    // Every spread is two facing pages: cover + contents, then per chapter an opener + its index and one spread per recipe.
    const spreads: Spread[] = [{ kind: "cover" }], chapterStart: number[] = [];
    chapters.forEach((chapter, index) => {
      chapterStart.push(spreads.length);
      spreads.push({ kind: "chapter", chapter, number: index + 1, start: spreads.length + 1 });
      chapter.recipes.forEach((recipe: Item) => spreads.push({ kind: "recipe", chapter, recipe }));
    });
    const total = spreads.length * 2, single = this.bookSingle;
    this.bookPageCount = total;
    const page = Math.min(this.bookPage, total - 1), index = Math.floor(page / 2), spread = spreads[index];
    const count = (amount: number) => `${amount} ${amount === 1 ? this.s("recipe", "recept") : this.s("recipes", "recepten")}`;
    const entry = (title: string, target: number, detail = "") => html`<li><button class="book-index-entry" @click=${() => this.openBookPage(target * 2)}><span class="book-index-title">${title}${detail ? html`<small class="muted">${detail}</small>` : nothing}</span><span class="book-index-dots" aria-hidden="true"></span><span class="muted"><span class="sr-only">${this.s("page", "pagina")} </span>${target * 2 + 1}</span></button></li>`;
    let left: TemplateResult, right: TemplateResult, art = "";
    if (spread.kind === "cover") {
      art = "book-cover";
      left = html`<span class="book-cover-symbol" aria-hidden="true">♧</span><span class="eyebrow">${this.x("THE FAMILY COOKBOOK")}</span><h2>${this.s("Recipe book", "Receptenboek")}</h2><p>${count(recipes.length)} · ${chapters.length} ${chapters.length === 1 ? this.s("chapter", "hoofdstuk") : this.s("chapters", "hoofdstukken")}</p>`;
      right = html`<span class="eyebrow">${this.s("Contents", "Inhoud")}</span><h3>${this.s("Chapters", "Hoofdstukken")}</h3><ol class="book-index">${chapters.map((chapter, i) => entry(chapter.title, chapterStart[i], count(chapter.recipes.length)))}</ol>`;
    } else if (spread.kind === "chapter") {
      art = "book-chapter";
      left = html`<span class="eyebrow">${this.s("Chapter", "Hoofdstuk")} ${spread.number}</span><h2>${spread.chapter.title}</h2><p class="muted">${count(spread.chapter.recipes.length)}</p>`;
      right = html`<span class="eyebrow">${this.s("In this chapter", "In dit hoofdstuk")}</span><h3>${spread.chapter.title}</h3><ol class="book-index">${spread.chapter.recipes.map((recipe: Item, i: number) => entry(recipe.title, spread.start + i, `${Number(recipe.prep_time || 0) + Number(recipe.cook_time || 0)} min`))}</ol>`;
    } else {
      const recipe = spread.recipe, steps: string[] = recipe.steps || recipe.instructions || [];
      left = html`${recipe.image ? html`<img class="book-photo" src=${recipe.image} alt="" loading="lazy" referrerpolicy="no-referrer">` : nothing}<span class="eyebrow">${spread.chapter.title}</span><h2>${recipe.title}</h2><p class="muted">${this.x("Prep")} ${recipe.prep_time || 0} min · ${this.x("Cook")} ${recipe.cook_time || 0} min · ${fraction(Number(recipe.servings || 4))} ${this.x("servings")}</p>${(recipe.tags || []).length ? html`<div class="tags">${recipe.tags.map((tag: string) => html`<span>${tag}</span>`)}</div>` : nothing}<h3>${this.x("Ingredients")}</h3><ul class="book-ingredients">${(recipe.ingredients || []).map((ingredient: Item) => html`<li>${this.ingredientParts(ingredient)}</li>`)}</ul>`;
      right = html`<span class="eyebrow">${this.x("LET’S MAKE SOMETHING GOOD")}</span><h3>${this.x("Method")}</h3>${steps.length ? html`<ol class="book-steps">${steps.map(step => html`<li>${step}</li>`)}</ol>` : html`<p class="muted">${this.s("No method written down yet.", "Nog geen bereidingswijze genoteerd.")}</p>`}<div class="book-open"><button @click=${() => { this.navigate("recipes", recipe.id); this.recipeFromBook = true; }}>${this.s("Open recipe", "Recept openen")} →</button><span class="muted">${this.s("Scale servings, shop the ingredients or edit.", "Porties aanpassen, boodschappen doen of bewerken.")}</span></div>`;
    }
    const sheet = (side: "left" | "right", content: TemplateResult, number: number) => html`<article class=${`book-page ${side} ${side === "left" ? art : ""}`}><div class="book-page-body">${content}</div>${side === "left" && art === "book-cover" ? nothing : html`<footer class="book-page-number"><span class="sr-only">${this.s("Page", "Pagina")} </span>${number}</footer>`}</article>`;
    const first = single ? page === 0 : index === 0, last = single ? page === total - 1 : index === spreads.length - 1;
    const position = `${this.s("Page", "Pagina")} ${single ? page + 1 : `${index * 2 + 1}–${index * 2 + 2}`} ${this.s("of", "van")} ${total}`;
    const contents = single ? 1 : 0;
    const pager = (live: boolean) => html`<nav class=${`book-nav ${live ? "" : "bottom"}`} aria-label=${live ? this.s("Recipe book pages", "Pagina’s van het receptenboek") : this.s("Recipe book pages, bottom", "Pagina’s van het receptenboek, onderaan")}><button ?disabled=${first} @click=${() => this.turnBook(-1)}>← ${this.s("Previous", "Vorige")}</button><span class="book-position" aria-live=${live ? "polite" : nothing}>${position}</span><button ?disabled=${last} @click=${() => this.turnBook(1)}>${this.s("Next", "Volgende")} →</button></nav>`;
    return html`<section class="recipe-book" @keydown=${(e: KeyboardEvent) => this.bookKey(e)}>
      <div class="section-toolbar"><div class="toolbar-actions">${back}<button ?disabled=${single ? page === contents : index === 0} @click=${() => this.openBookPage(contents)}>${this.s("Contents", "Inhoud")}</button></div>${pager(true)}</div>
      <div class=${`book ${single ? "single" : ""}`} tabindex="0" role="group" aria-label=${this.s("Recipe book. Use the left and right arrow keys or swipe to turn the page.", "Receptenboek. Gebruik de pijltjestoetsen links en rechts of veeg om te bladeren.")} @touchstart=${this.bookTouchStart} @touchend=${this.bookTouchEnd}>
        ${keyed(single ? `page-${page}` : `spread-${index}`, html`<div class=${`book-spread ${this.bookTurn ? `turn-${this.bookTurn}` : ""}`}>${single ? (page % 2 ? sheet("right", right, page + 1) : sheet("left", left, page + 1)) : html`${sheet("left", left, index * 2 + 1)}${sheet("right", right, index * 2 + 2)}`}</div>`)}
      </div>
      ${pager(false)}
    </section>`;
  }
  private ingredientParts(ingredient: Item, scale = 1) {
    const value = convertIngredient(ingredient, this.settingsData.recipe_unit_system || "metric");
    return html`<span class="ingredient-parts"><strong>${fraction(Number(value.amount ?? 0) * scale)}</strong><span>${value.unit || ""}</span><span>${value.name}</span></span>`;
  }
  private recipeDetail(recipe: Item) {
    const amount = this.servings[recipe.id] ?? (Number(recipe.servings) || 4), base = Number(recipe.servings) || 1, ingredients = recipe.ingredients || [];
    const selected = this.selectedIngredients[recipe.id] || new Set<number>(ingredients.map((_: Item, i: number) => i)), lists = this.data.groceries.lists || [];
    return html`<section><div class="section-toolbar">${this.recipeBackButton()}<div class="toolbar-actions">${this.can("manage_recipes") ? html`<button @click=${() => this.openEditor("recipe", recipe)}>${this.x("Edit recipe")}</button><button class="danger" @click=${() => this.confirmDelete("recipes", recipe)}>${this.t("delete")}</button>` : nothing}</div></div>
      <div class="recipe-hero">${recipe.image ? html`<img src=${recipe.image} alt=${recipe.title} referrerpolicy="no-referrer">` : html`<div class="recipe-hero-art" aria-hidden="true">♧</div>`}<div><span class="eyebrow">${this.x("FROM THE FAMILY COOKBOOK")}</span><h2>${recipe.title}</h2><div class="tags">${(recipe.tags || []).map((tag: string) => html`<span>${tag}</span>`)}</div><p class="muted">${this.x("Prep")} ${recipe.prep_time || 0} min · ${this.x("Cook")} ${recipe.cook_time || 0} min</p>${this.addButton("Plan this meal", "meal", this.can("manage_meal_plan"), { day: this.selectedDay, slot: (this.settingsData.meal_slots || ["dinner"])[0], recipe_id: recipe.id, title: recipe.title, servings: amount })}</div></div>
      <div class="recipe-detail-grid"><div class="surface ingredient-panel"><div class="surface-heading"><h3>${this.x("Ingredients")}</h3><div class="serving-control"><button aria-label=${this.x("Decrease servings")} ?disabled=${amount <= 1} @click=${() => this.servings = { ...this.servings, [recipe.id]: Math.max(1, amount - 1) }}>−</button><label><span class="sr-only">${this.x("Servings")}</span><input type="number" min="1" step="1" .value=${String(amount)} @change=${(e: Event) => { const n = Number((e.target as HTMLInputElement).value); if (n > 0) this.servings = { ...this.servings, [recipe.id]: n }; }}></label><button aria-label=${this.x("Increase servings")} @click=${() => this.servings = { ...this.servings, [recipe.id]: amount + 1 }}>+</button></div></div><p class="muted">${fraction(amount)} ${this.x("servings")} · ${this.x("automatically scaled from")} ${base}</p><p class="muted">${this.x("Check ingredients to send to your grocery lists.")}</p>
        ${ingredients.map((ingredient: Item, i: number) => html`<div class="ingredient-row"><label class="check"><input type="checkbox" .checked=${selected.has(i)} @change=${() => { const next = new Set(selected); next.has(i) ? next.delete(i) : next.add(i); this.selectedIngredients = { ...this.selectedIngredients, [recipe.id]: next }; }}>${this.ingredientParts(ingredient, amount / base)}</label><label><span class="sr-only">${this.x("List for")} ${ingredient.name}</span><select .value=${this.routes[recipe.id]?.[String(i)] || this.listId} @change=${(e: Event) => this.routes = { ...this.routes, [recipe.id]: { ...this.routes[recipe.id], [String(i)]: (e.target as HTMLSelectElement).value } }}>${lists.map((list: Item) => html`<option value=${list.id}>${list.name}</option>`)}</select></label></div>`)}
        <button class="primary wide" ?disabled=${!this.can("manage_groceries") || !selected.size || !lists.length || this.saving} @click=${() => void this.action(() => this._hass!.callWS({ type: "family_organizer/recipe_to_groceries", recipe_id: recipe.id, servings: amount, list_id: this.listId, selected: [...selected].sort((a, b) => a - b), routes: this.routes[recipe.id] || {} }), `${selected.size} ${this.x("ingredients sent to your grocery lists")}`)}>+ ${this.x("Add selected to groceries")}</button>
      </div><div class="surface method-panel"><span class="eyebrow">${this.x("LET’S MAKE SOMETHING GOOD")}</span><h3>${this.x("Method")}</h3><ol>${(recipe.steps || recipe.instructions || []).map((step: string) => html`<li>${step}</li>`)}</ol>${!(recipe.steps || recipe.instructions || []).length ? html`<p class="muted">${this.x("No instructions yet. Edit this recipe to add the method.")}</p>` : nothing}</div></div></section>`;
  }

  private today() {
    const today = this.selectedDay || iso(new Date());
    const selectedPersonId = this.people.some((p: Item) => p.id === this.todayPersonId) ? this.todayPersonId : this.pinPersonId || this.me?.id || this.people[0]?.id || "";
    const selectedPerson = this.person(selectedPersonId);
    const matchesPerson = (ids: string[] = []) => !selectedPersonId || !ids.length || ids.includes(selectedPersonId);
    const previousPerson = this.previousPersonId(selectedPersonId);
    const nextPerson = this.nextPersonId(selectedPersonId);
    const events = eventsOnDay(occurrences(this.data.calendar.items || [], today, today), today).filter((event: Item) => matchesPerson(event.person_ids || []));
    const groceries = (this.data.groceries.items || []).filter((x: Item) => !x.checked && (!selectedPersonId || !x.assignee_id || x.assignee_id === selectedPersonId));
    const todoListIds = new Set((this.data.groceries.lists || []).filter((l: Item) => l.list_type === "todo").map((l: Item) => l.id));
    const todos = (this.data.groceries.items || []).filter((x: Item) => todoListIds.has(x.list_id) && !x.checked && (!selectedPersonId || !x.assignee_id || x.assignee_id === selectedPersonId));
    const chores = (this.data.chores.items || []).filter((c: Item) => {
      if (!choreDue(c, today)) return false;
      if (c.is_free) return true;
      if (c.rotate) {
        const active = this.activeChorePersonId(c);
        return !selectedPersonId || !active || active === selectedPersonId;
      }
      return matchesPerson(this.choreAssigneeIds(c));
    }), completions = this.data.chores.completions || [];
    const personLabel = selectedPerson?.name || this.s("Family overview", "Gezinsoverzicht");
    return html`<section class="today-page person-day-page">
      <div class="today-member-strip person-day-strip">
        <div class="person-day-head"><span class="eyebrow">${this.s("Day for", "Dag voor")}</span><h3>${personLabel}</h3></div>
        <div class="person-day-nav" role="group" aria-label=${this.s("Choose family member", "Kies familielid")}>
          <button class="icon-button" ?disabled=${!previousPerson} aria-label=${this.s("Previous family member", "Vorige familielid")} @click=${() => this.selectTodayPerson(previousPerson)}>‹</button>
          <div class="person-day-strip-avatars">${this.people.map((person: Item) => html`<button class=${selectedPersonId === person.id ? "person-pick active" : "person-pick"} style=${`--person-color:${this.color(person.color)}`} aria-pressed=${selectedPersonId === person.id} title=${person.name} @click=${() => { this.selectTodayPerson(person.id); this.selectedDay = today; }}>${this.avatar(person.id)}</button>`)}</div>
          <button class="icon-button" ?disabled=${!nextPerson} aria-label=${this.s("Next family member", "Volgend familielid")} @click=${() => this.selectTodayPerson(nextPerson)}>›</button>
        </div>
      </div>
      <div class="today-grid person-day-grid">
        <article class="surface"><div class="surface-heading">${this.todayHeading("mdi:calendar-month", "var(--pink)", this.pageName("calendar", "Calendar"), events.length, this.x("TODAY’S AGENDA"), this.x("Calendar"))}<button @click=${() => this.navigate("calendar")}>${this.x("Open calendar →")}</button></div>${events.length ? events.map(event => html`<button class="agenda-event" style=${`--event-color:${this.eventColor(event)}`} @click=${() => this.openEditor("event-detail", event)}><span class="event-time">${event.all_day ? this.x("All day") : this.time(event.occurrence_start)}</span><strong>${event.title}</strong><span class="event-people">${(event.person_ids || []).map((id: string) => this.avatar(id))}</span></button>`) : html`<p class="muted">${this.x("Nothing scheduled today.")}</p>`}${this.addButton("Add an event", "event", this.canEvent(), { day: today })}</article>
        <article class="surface"><div class="surface-heading">${this.todayHeading("mdi:clipboard-check-outline", "var(--amber)", this.s("To do", "Taken"), todos.length, this.x("TO DO"), `${todos.length} ${this.x("open")}`)}<button @click=${() => this.navigate("lists")}>${this.s("Lists →", "Lijstjes →")}</button></div>${todos.slice(0, 6).map((item: Item) => html`<label class="check compact-row"><input type="checkbox" ?disabled=${!this.can("manage_groceries") || this.saving} @change=${() => void this.action(() => this.mutate("groceries", { ...item, checked: true }), "Nice, one less thing")}><span class="row-copy"><strong>${item.name}</strong>${item.deadline ? html`<span class="muted">${this.x("Due")} ${this.date(item.deadline, { month: "short", day: "numeric" })}</span>` : nothing}</span>${item.assignee_id ? this.avatar(item.assignee_id) : nothing}</label>`)}${this.addButton("Add to-do", "grocery", this.can("manage_groceries"), { list_id: [...todoListIds][0] || this.listId, list_type: "todo" })}</article>
        <article class="surface"><div class="surface-heading">${this.todayHeading("mdi:checkbox-marked-circle-plus-outline", "var(--green)", this.s("Chores", "Klussen"), chores.length, this.x("CHORES"), `${chores.length} ${this.x("today")}`)}<button @click=${() => { this.selectedDay = today; this.navigate("chores"); }}>${this.x("Chore board →")}</button></div>${chores.map((chore: Item) => { const ids = chore.assignee_ids || [], active = ids[(Number(chore.rotation_index) || 0) % Math.max(1, ids.length)], done = completions.some((x: Item) => x.chore_id === chore.id && iso(new Date(x.completed_at)) === today); return html`<div class=${`compact-row ${done ? "done" : ""}`}>${this.avatar(active)}<span class="row-copy"><strong>${chore.title}</strong><span class="muted">${done ? this.x("Done ✓") : `${chore.points} ${this.x("pts")}`}</span></span></div>`; })}${!chores.length ? html`<p class="muted">${this.x("No chores due today.")}</p>` : nothing}</article>
      </div></section>`;
  }

  private get contacts(): Item[] { return [...(this.data.contacts?.items || [])].sort((a: Item, b: Item) => String(a.name).localeCompare(String(b.name), this.locale)); }
  /** Text for the location of an event at this contact. */
  private contactLocation(contact: Item) { return [contact.name, contact.address].filter(Boolean).join(", "); }
  private contactsPage() {
    const query = this.contactQuery.trim().toLowerCase(), edit = this.can("manage_contacts");
    const shown = this.contacts.filter(contact => !query || `${contact.name} ${contact.address} ${contact.phone}`.toLowerCase().includes(query));
    const today = iso(new Date()), people = this.people;
    const birthdays: BirthdayRow[] = [...people, ...this.contacts].map((person: Item) => ({ person, next: nextBirthday(person.birthday, today) })).filter(row => row.next).sort((a, b) => a.next!.days - b.next!.days);
    return html`<section><div class="section-toolbar"><div><h2>${this.titleIcon("mdi:account-multiple", "var(--blue)")}${this.s("Contacts", "Contacten")}</h2></div><div class="toolbar-actions">${this.contacts.length > 5 ? html`<label class="visually-hidden" for="contact-search">${this.s("Search contacts", "Contacten zoeken")}</label><input id="contact-search" type="search" placeholder=${this.s("Search…", "Zoeken…")} .value=${this.contactQuery} @input=${(e: Event) => this.contactQuery = (e.target as HTMLInputElement).value}>` : nothing}${this.addButton(this.s("Add a contact", "Contact toevoegen"), "contact", edit)}</div></div>
      <div class="birthday-grid">${shown.map(contact => html`<article class="surface birthday-card" style="--person-color:var(--orange)">${this.titleIcon("mdi:account", "var(--blue)")}<div class="row-copy"><h3>${contact.name}</h3>${contact.address ? html`<p><a href=${`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(contact.address)}`} target="_blank" rel="noopener noreferrer">${contact.address}</a></p>` : nothing}${contact.phone ? html`<p><a href=${`tel:${String(contact.phone).replace(/[^\d+]/g, "")}`}>${contact.phone}</a></p>` : nothing}${contact.notes ? html`<p class="muted">${contact.notes}</p>` : nothing}</div>${edit ? html`<button class="icon-button" aria-label=${`${this.x("Edit")} ${contact.name}`} @click=${() => this.openEditor("contact", contact)}>✎</button><button class="icon-button danger" aria-label=${`${this.x("Delete")} ${contact.name}`} @click=${() => this.confirmDelete("contacts", contact)}>×</button>` : nothing}</article>`)}</div>
      ${shown.length ? nothing : this.empty(query ? this.s("No contacts found", "Geen contacten gevonden") : this.s("No contacts yet", "Nog geen contacten"), this.s("Add family, friends, school or the doctor. You can then choose their address in an event.", "Voeg familie, vrienden, school of de huisarts toe. Hun adres kun je daarna bij een afspraak kiezen."))}
      <hr><div class="section-toolbar"><div><h2>${this.titleIcon("mdi:cake-variant", "var(--pink)")}${this.x("Upcoming birthdays")}</h2></div></div>
      <div class="birthday-grid">${birthdays.map(({ person, next }) => { const member = people.includes(person), allowed = this.can(member ? "manage_people" : "manage_contacts"); return html`<article class=${`surface birthday-card ${next!.days === 0 ? "today" : ""}`} style=${`--person-color:${member ? this.color(person.color) : "var(--orange)"}`}>${member ? this.avatar(person.id) : nothing}<div class="row-copy"><h3>${person.name}</h3><p class="muted">${this.date(next!.date, { weekday: "long", month: "long", day: "numeric" })}${next!.age !== undefined ? ` · ${this.x("turns")} ${next!.age}` : ""}</p></div><strong class="countdown">${next!.days === 0 ? this.x("Today 🎉") : next!.days === 1 ? this.x("Tomorrow") : `${next!.days} ${this.x("days")}`}</strong>${allowed ? html`<button class="icon-button" aria-label=${`${this.x("Edit")} ${person.name}`} @click=${() => this.openEditor(member ? "person" : "contact", person)}>✎</button>` : nothing}</article>`; })}</div>
      ${birthdays.length ? nothing : html`<p class="muted">${this.s("Fill in a birthday for a contact or family member to see it here.", "Vul bij een contact of familielid een verjaardag in om die hier te zien.")}</p>`}</section>`;
  }

  private settings() {
    const settings = this.settingsData;
    return html`<section>
      <div class="settings-intro"><span class="eyebrow">${this.languageCode === "nl" ? "JULLIE THUIS, JULLIE MANIER" : "YOUR HOME, YOUR WAY"}</span><h2>${this.titleIcon("mdi:cog", "var(--violet)")}${this.languageCode === "nl" ? "Een plek voor iedereen" : "A place for everyone"}</h2><p class="muted">${this.languageCode === "nl" ? "Koppel familieleden aan Home Assistant-gebruikers, kies kleuren en bepaal wie wat mag beheren." : "Link family members to Home Assistant users, choose their colors and set what they can manage."}</p></div>
      <div class="section-toolbar"><h3>${this.t("family_member")}${this.languageCode === "nl" ? "en" : "s"}</h3>${this.addButton(this.languageCode === "nl" ? "Persoon toevoegen" : "Add a person", "person", this.can("manage_people"))}</div>
      <div class="people-grid">${this.people.length ? this.people.map((person: Item) => html`<article class="surface person-card">${this.avatar(person.id)}<div class="row-copy"><h3>${person.name}</h3><p class="muted">${person.role === "parent_admin" ? this.t("role_admin") : person.role === "parent" ? this.t("role_parent") : this.t("role_child")} · ${person.user_id || person.ha_user_id ? this.t("ha_linked") : this.t("ha_not_linked")}</p><small class="muted">${Object.keys(person.permissions || {}).length} ${this.t("permission_overrides")}</small></div>${this.can("manage_people") ? html`<button @click=${() => this.openEditor("person", person)}>${this.languageCode === "nl" ? "Bewerken" : "Edit"}</button><button class="icon-button danger" aria-label=${`${this.languageCode === "nl" ? "Verwijder" : "Remove"} ${person.name}`} @click=${() => this.confirmDelete("people", person)}>×</button>` : nothing}</article>`) : this.empty(this.languageCode === "nl" ? "Welkom in je gezinsomgeving" : "Welcome to your family space", this.languageCode === "nl" ? "Voeg je eerste familielid toe en koppel het Home Assistant-account." : "Add your first family member and link their Home Assistant user ID.", this.addButton(this.languageCode === "nl" ? "Persoon toevoegen" : "Add a person", "person", this.can("manage_people")))}</div>
      <div class="settings-grid"><article class="surface"><span class="eyebrow">${this.languageCode === "nl" ? "WEERGAVE & STANDAARDEN" : "DISPLAY & DEFAULTS"}</span><h3>${this.titleIcon("mdi:tune", "var(--blue)")}${this.languageCode === "nl" ? "Stel jullie dagritme in" : "Set your everyday rhythm"}</h3><dl><div><dt>${this.languageCode === "nl" ? "Agenda" : "Calendar"}</dt><dd>${settings.default_calendar_view || "list"} ${this.languageCode === "nl" ? "weergave" : "view"} · ${this.languageCode === "nl" ? "week start" : "week starts"} ${settings.week_start || (this.languageCode === "nl" ? "volgens taal" : "by locale")}</dd></div><div><dt>${this.languageCode === "nl" ? "Dagoverzicht" : "Day overview"}</dt><dd>${settings.overview_position || "right"} · ${settings.overview_collapsed ? (this.languageCode === "nl" ? "ingeklapt" : "collapsed") : (this.languageCode === "nl" ? "uitgeklapt" : "expanded")}</dd></div><div><dt>${this.languageCode === "nl" ? "Tijd & taal" : "Time & language"}</dt><dd>${settings.time_format || "24"} ${this.languageCode === "nl" ? "uur" : "hour"} · ${settings.language || this.locale}</dd></div><div><dt>${this.languageCode === "nl" ? "Maaltijdvakken" : "Meal slots"}</dt><dd>${(settings.meal_slots || []).join(", ")}</dd></div><div><dt>${this.languageCode === "nl" ? "Winkels" : "Stores"}</dt><dd>${(settings.stores || []).join(", ") || (this.languageCode === "nl" ? "Nog geen winkels" : "No stores yet")}</dd></div><div><dt>${this.languageCode === "nl" ? "Boodschappen standaard" : "Grocery default"}</dt><dd>${this.groceryDefaultLabel(settings.default_grocery_list_id)}</dd></div><div><dt>${this.languageCode === "nl" ? "Competitie" : "Competition"}</dt><dd>${settings.competition_default || "week"}</dd></div><div><dt>${this.languageCode === "nl" ? "Sync-interval" : "Sync interval"}</dt><dd>${settings.sync_interval || 30} ${this.languageCode === "nl" ? "minuten" : "minutes"}</dd></div></dl>${this.addButton(this.languageCode === "nl" ? "Voorkeuren bewerken" : "Edit preferences", "preferences", this.can("manage_settings"), { ...settings, theme: this.look.theme, palette: this.look.palette, layout: this.look.menu })}</article>
      <article class="surface"><span class="eyebrow">${this.s("ON TIME", "OP TIJD")}</span><h3>${this.titleIcon("mdi:bell-outline", "var(--amber)")}${this.s("Notifications", "Meldingen")}</h3><dl>${this.people.map((person: Item) => html`<div><dt>${person.name}</dt><dd>${person.notify_service ? this.deviceName(person.notify_service) : this.s("No device", "Geen apparaat")}</dd></div>`)}<div><dt>${this.s("Family", "Gezin")}</dt><dd>${(settings.family_notify_services || []).map((service: string) => this.deviceName(service)).join(", ") || this.s("No device", "Geen apparaat")}</dd></div></dl>${this.addButton(this.s("Choose devices", "Apparaten kiezen"), "notifications", this.can("manage_settings"), { ...settings })}</article>
      <article class="surface"><span class="eyebrow">${this.s("SHOPPING", "BOODSCHAPPEN")}</span><h3>${this.titleIcon("mdi:tag-outline", "var(--green)")}${this.s("Offers", "Aanbiedingen")}</h3><p class="muted">${this.s("See what is on offer at Dutch supermarkets below the items on your lists.", "Zie onder de items op je lijstjes wat er in de aanbieding is.")}</p><dl><div><dt>${this.s("Shops", "Winkels")}</dt><dd>${(settings.offer_stores || []).join(", ") || this.s("All shops", "Alle winkels")}</dd></div><div><dt>${this.s("Lists", "Lijstjes")}</dt><dd>${this.offerLists().filter(list => list.offers).map(list => list.name).join(", ") || this.s("Off", "Uit")}</dd></div></dl>${this.addButton(this.s("Choose shops and lists", "Winkels en lijstjes kiezen"), "offers", this.can("manage_settings"))}</article>
      ${this.restockSetting(settings)}
      ${this.seesFinances ? html`<article class="surface"><span class="eyebrow">${this.s("SHOPPING", "BOODSCHAPPEN")}</span><h3>${this.titleIcon("mdi:receipt-text-outline", "var(--blue)")}Albert Heijn</h3><family-organizer-ah-setup .hass=${this._hass} .language=${this.locale} @purchases=${() => this.navigate("purchases")}></family-organizer-ah-setup></article>
      <article class="surface"><span class="eyebrow">${this.s("MONEY", "GELD")}</span><h3>${this.titleIcon("mdi:wallet-outline", "var(--green)")}Actual Budget</h3><family-organizer-actual-setup .hass=${this._hass} .language=${this.locale} @finance=${() => this.navigate("finance")}></family-organizer-actual-setup></article>` : nothing}
      <article class="surface"><span class="eyebrow">${this.languageCode === "nl" ? "MAAK HET EIGEN" : "MAKE YOURSELF AT HOME"}</span><h3>${this.titleIcon("mdi:palette-outline", "var(--pink)")}${this.languageCode === "nl" ? "Uiterlijk" : "Appearance"}</h3><p class="muted">${this.s("Choose a look for this device.", "Kies een uiterlijk voor dit apparaat.")}${this.homePanel ? ` ${this.s("Family Home follows it.", "Family Home volgt dit.")}` : ""}</p>
        ${this.look.palette === "homeassistant" ? html`<p class="muted">${this.s("Light or dark follows your theme in Home Assistant.", "Licht of donker volgt je thema in Home Assistant.")}</p>` : this.lookChoice(this.s("Light or dark", "Licht of donker"), "theme", themeModes)}
        <h4 class="layout-title">${this.s("Color theme", "Kleurthema")}</h4><div class="theme-options layout-options palette-options" role="group" aria-label=${this.s("Color theme", "Kleurthema")}>${palettes.map(item => html`<button class=${this.look.palette === item.id ? "active" : ""} aria-pressed=${this.look.palette === item.id} @click=${() => saveLook({ palette: item.id })}><span class="palette-colors" aria-hidden="true">${item.colors.map(color => html`<i style=${`background:${color}`}></i>`)}</span>${this.s(item.en, item.nl)}</button>`)}</div>
        ${this.lookChoice(this.s("Menu", "Menu"), "menu", menus)}${this.kioskChoice()}<label class="idle-choice">${this.s("Tablet on the wall: back to Today when nobody uses this device", "Tablet aan de muur: terug naar Vandaag als niemand dit apparaat gebruikt")}<select @change=${(e: Event) => this.setIdleMinutes(Number((e.target as HTMLSelectElement).value))}>${[0, 1, 2, 5, 10].map(minutes => html`<option value=${minutes} ?selected=${minutes === this.idleMinutes}>${minutes ? this.s(`After ${minutes} min`, `Na ${minutes} min`) : this.s("Off", "Uit")}</option>`)}</select></label>
        ${this.bellChoice()}${this.frameChoice(settings)}
        <hr><span class="eyebrow">AI</span><h3>${this.titleIcon("mdi:image-text", "var(--violet)")}${this.s("AI for photos", "AI voor foto’s")}</h3><p class="muted">${this.s("Turns a photo of a letter into events. Works with a local AI too.", "Maakt van een foto van een brief afspraken. Werkt ook met een lokale AI.")}</p>${this.addButton(this.s("Choose AI", "AI kiezen"), "ai", this.can("manage_settings"), { ...settings })}<hr><span class="eyebrow">${this.languageCode === "nl" ? "AGENDA-KOPPELINGEN" : "CALENDAR CONNECTIONS"}</span><h3>${this.titleIcon("mdi:calendar-sync", "var(--green)")}${this.languageCode === "nl" ? "Houd agenda’s in sync" : "Keep calendars in sync"}</h3><p class="muted">${this.s("Show the calendars that Home Assistant already has, such as Google, iCloud or your waste calendar.", "Toon de agenda’s die Home Assistant al heeft, zoals Google, iCloud of je afvalkalender.")}</p>${this.addButton(this.s("Choose calendars", "Agenda’s kiezen"), "ha-calendars", this.can("manage_settings"))}<p class="muted">${this.languageCode === "nl" ? "Bronnen en inloggegevens worden veilig in Home Assistant beheerd, nooit in dit paneel." : "Sources and credentials are managed securely in Home Assistant, never in this panel."}</p><a class="button-link" href="/config/integrations/integration/family_organizer">${this.languageCode === "nl" ? "Open integratie-instellingen" : "Open integration settings"} →</a><p class="muted">${this.languageCode === "nl" ? "Instellingen → Apparaten & diensten → Family Organizer → Configureren." : "Settings → Devices & services → Family Organizer → Configure."}</p>${(this.data.calendar.sources || []).map((source: Item) => html`<div class="compact-row"><span class="event-dot" style=${`background:${this.color(source.color)}`}></span><strong>${source.name}</strong><span class="muted">${source.enabled === false ? (this.languageCode === "nl" ? "Uitgeschakeld" : "Disabled") : source.failed ? this.s("Not reachable", "Niet bereikbaar") : (this.languageCode === "nl" ? "Verbonden" : "Connected")}</span>${this.can("manage_calendar_all") && source.source_type !== "ha" ? html`<button class="icon-button" aria-label=${`${this.languageCode === "nl" ? "Bewerk" : "Edit"} ${source.name}`} @click=${() => this.openEditor("calendar-source", source)}>✎</button>` : nothing}</div>`)}</article></div></section>`;
  }

  private field(label: string, name: string, value: unknown = "", type = "text", required = false, extra: Item = {}) {
    return html`<label>${this.x(label)}<input name=${name} type=${type} .value=${String(value ?? "")} ?required=${required} min=${extra.min ?? nothing} max=${extra.max ?? nothing} step=${extra.step ?? nothing} placeholder=${extra.placeholder ? this.x(extra.placeholder) : nothing} list=${extra.list ?? nothing} accept=${extra.accept ?? nothing} ?autofocus=${extra.autofocus || false}></label>`;
  }
  private select(label: string, name: string, value: string, options: [string, string][]) {
    const id = `editor-${name}`;
    return html`<div class="form-field"><label for=${id}>${this.x(label)}</label><select id=${id} name=${name}>${options.map(([valueId, title]) => html`<option value=${valueId} ?selected=${valueId === value}>${this.x(title)}</option>`)}</select></div>`;
  }
  private textarea(label: string, name: string, value = "", placeholder = "") { return html`<label class="full">${this.x(label)}<textarea name=${name} rows="4" .value=${value} placeholder=${this.x(placeholder)}></textarea></label>`; }
  private personChecks(name: string, selected: string[] = [], ownOnly = false) { return html`<fieldset class="full"><legend>${this.x("Family members")}</legend><div class="checkbox-group">${this.people.filter((p: Item) => !ownOnly || p.id === this.me?.id).map((p: Item) => html`<label class="check"><input type="checkbox" name=${name} value=${p.id} ?checked=${selected.includes(p.id)}>${this.avatar(p.id)}${p.name}</label>`)}</div></fieldset>`; }
  private shared(item: Item) { return html`<label class="check full"><input name="shared" type="checkbox" ?checked=${item.shared !== false}>${this.x("Share with the family")}</label>`; }
  /** Show only the notification fields that apply to the checkboxes in this form. */
  private showNotifyFields(event: Event) {
    const form = (event.target as HTMLInputElement).form!, on = (name: string) => !!(form.elements.namedItem(name) as HTMLInputElement | null)?.checked;
    form.querySelectorAll<HTMLElement>("[data-notify]").forEach(element => {
      const part = element.dataset.notify;
      element.hidden = part === "travel-choice" ? on("all_day") : part === "travel" ? !on("travel_notify") || on("all_day")
        : part === "to" ? !on("notify") && (!on("travel_notify") || on("all_day"))
        : !on("notify") || (part === "timed" && on("all_day")) || (part === "day" && !on("all_day"));
    });
  }
  private notifyFields(enabled: boolean, item: Item, kind: "event" | "chore", when: TemplateResult) {
    const missing = this.people.filter((person: Item) => !person.notify_service).map((person: Item) => person.name).join(", ");
    const people = kind === "event" ? this.s("The people in this event", "De personen bij deze afspraak") : this.s("The people of this task", "De personen van dit taakje");
    return html`<fieldset class="full notify-box"><legend>${this.s("Notification", "Melding")}</legend>
      <label class="check full"><input name="notify" type="checkbox" ?checked=${enabled} @change=${(e: Event) => this.showNotifyFields(e)}>${this.s("Send a notification", "Stuur een melding")}</label>
      <div class="full notify-box" data-notify="all" ?hidden=${!enabled}>${when}</div>
      ${kind === "event" ? this.travelFields(item) : nothing}
      <div class="full notify-box" data-notify="to" ?hidden=${!enabled && !(kind === "event" && item.travel_notify && !item.all_day)}>
        ${this.select(this.s("To", "Naar"), "notify_to", item.notify_to || "people", [["people", people], ["family", this.s("The family device", "Het gezinsapparaat")], ["both", this.s("Both", "Allebei")]])}
        <p class="muted full">${this.s("Without a person or device it goes to the family device.", "Zonder persoon of apparaat gaat de melding naar het gezinsapparaat.")}${missing ? ` ${this.s("No device chosen yet for:", "Nog geen apparaat gekozen voor:")} ${missing} ${this.s("(Settings → Notifications).", "(Instellingen → Meldingen).")}` : ""}</p>
      </div></fieldset>`;
  }
  private contactPicker(item: Item) {
    return html`<label class="form-field"><span>${this.s("Contact", "Contact")}</span><select name="contact_id" @change=${(e: Event) => {
      const select = e.target as HTMLSelectElement, contact = this.contacts.find(value => value.id === select.value);
      if (contact) (select.form!.elements.namedItem("location") as HTMLInputElement).value = this.contactLocation(contact);
    }}><option value="">${this.s("No contact", "Geen contact")}</option>${this.contacts.map(contact => html`<option value=${contact.id} ?selected=${contact.id === item.contact_id}>${contact.name}</option>`)}</select></label>`;
  }
  /** Contact and travel choices of an event form. */
  private travelValues(values: Item, item: Item): Item {
    const minutes = (name: string) => String(values[name] ?? "").trim() === "" ? null : Number(values[name]);
    let contactId = "contact_id" in values ? values.contact_id || null : item.contact_id || null;
    const contact = this.contacts.find(value => value.id === contactId);
    // Another location was typed, so the address of the contact no longer applies.
    if (contact && "location" in values && ![this.contactLocation(contact), item.contact_id === contactId ? item.location : null].includes(String(values.location).trim())) contactId = null;
    // The usual preparation time is not stored, so the event follows a later change of the setting.
    const prep = minutes("prep_minutes"), usual = Number(this.settingsData.travel_prep_minutes ?? 15);
    return { contact_id: contactId, travel_notify: "travel_notify" in values, travel_minutes: minutes("travel_minutes"), prep_minutes: prep === usual ? null : prep };
  }
  private travelFields(item: Item) {
    const on = !!item.travel_notify, prep = this.settingsData.travel_prep_minutes ?? 15;
    return html`<label class="check full" data-notify="travel-choice" ?hidden=${!!item.all_day}><input name="travel_notify" type="checkbox" ?checked=${on} @change=${(e: Event) => this.showNotifyFields(e)}>${this.s("Travel notification: tell me when to leave", "Reismelding: zeg wanneer ik moet vertrekken")}</label>
      <div class="full notify-box" data-notify="travel" ?hidden=${!on || !!item.all_day}>
        ${this.field(this.s("Preparation time (minutes)", "Voorbereidingstijd (minuten)"), "prep_minutes", item.prep_minutes ?? prep, "number", false, { min: 0, max: 240 })}
        ${this.field(this.s("Travel time (minutes)", "Reistijd (minuten)"), "travel_minutes", item.travel_minutes ?? "", "number", false, { min: 0, max: 1440, placeholder: this.s("Automatic", "Automatisch") })}
        <p class="full"><button type="button" @click=${(e: Event) => void this.tryTravel((e.currentTarget as HTMLButtonElement).form!, item)}>${this.s("Calculate travel time", "Bereken reistijd")}</button> <span role="status">${this.travelResult}</span></p>
        <p class="muted full">${this.s("Automatic is the driving time from home; the address is sent to Waze for this.", "Automatisch is de rijtijd met de auto vanaf huis; het adres gaat daarvoor naar Waze.")}</p>
      </div>`;
  }
  private async tryTravel(form: HTMLFormElement, item: Item) {
    const values: Item = Object.fromEntries(new FormData(form));
    this.travelResult = this.s("Calculating…", "Berekenen…");
    try {
      const travel = await this._hass!.callWS<Item>({ type: "family_organizer/travel_time", item: { location: values.location ?? item.location, ...this.travelValues(values, item) } });
      const total = travel.minutes + travel.preparation;
      this.travelResult = this.s(`${travel.minutes} min travel + ${travel.preparation} min preparation = notification ${total} minutes before.`, `${travel.minutes} min reistijd + ${travel.preparation} min voorbereiding = melding ${total} minuten van tevoren.`);
    } catch (error) { this.travelResult = this.message(error); }
  }
  private get defaultLead() { return this.settingsData.reminders_enabled === false ? -1 : Number(this.settingsData.default_reminder_minutes ?? 15); }
  private leadOptions(current?: number): [string, string][] {
    const options: [number, string][] = [[0, this.s("At the start", "Bij het begin")], [5, this.s("5 minutes before", "5 minuten ervoor")], [15, this.s("15 minutes before", "15 minuten ervoor")], [30, this.s("30 minutes before", "30 minuten ervoor")], [60, this.s("1 hour before", "1 uur ervoor")], [120, this.s("2 hours before", "2 uur ervoor")], [1440, this.s("1 day before", "1 dag ervoor")]];
    if (current !== undefined && current >= 0 && !options.some(([value]) => value === current)) options.push([current, this.s(`${current} minutes before`, `${current} minuten ervoor`)]);
    return [...options.sort((a, b) => a[0] - b[0]).map(([value, label]): [string, string] => [String(value), label]), ["evening", this.s("The evening before at 20:00", "De avond ervoor om 20:00")]];
  }
  private dayOptions(): [string, string][] {
    return [["0", this.s("On the day", "Op de dag zelf")], ["1440", this.s("1 day before", "1 dag ervoor")], ["2880", this.s("2 days before", "2 dagen ervoor")], ["10080", this.s("1 week before", "1 week ervoor")]];
  }
  private eventNotifyFields(item: Item) {
    // A new event starts without a notification; an existing one shows what happens now.
    const lead = item.id ? reminderLead(item, this.defaultLead) : reminderLead(item, -1), allDay = !!item.all_day;
    const timed = !allDay && lead !== undefined ? lead : Math.max(0, Number(this.settingsData.default_reminder_minutes ?? 15));
    return this.notifyFields(lead !== undefined, item, "event", html`
      <div class="full" data-notify="timed" ?hidden=${allDay || lead === undefined}>${this.select(this.s("When", "Wanneer"), "reminder", !allDay && lead === 1440 && item.reminder_time ? "evening" : String(timed), this.leadOptions(timed))}</div>
      <div class="full notify-box" data-notify="day" ?hidden=${!allDay || lead === undefined}>${this.select(this.s("Day", "Dag"), "reminder_day", String(allDay && lead !== undefined ? lead : 0), this.dayOptions())}${this.field(this.s("Time", "Tijd"), "reminder_time", item.reminder_time || "09:00", "time", true)}</div>`);
  }
  private reminderText(event: Item) {
    const lead = reminderLead(event, this.defaultLead);
    if (lead === undefined) return this.s("Off", "Uit");
    const byDay = event.all_day || event.reminder_time;
    const label = (byDay ? this.dayOptions() : this.leadOptions(lead)).find(([value]) => value === String(lead))?.[1] || "";
    return byDay ? `${label}, ${event.reminder_time || "09:00"}` : label;
  }
  private async loadNotifyDevices() {
    try { this.notifyDevices = await this._hass!.callWS<Item[]>({ type: "family_organizer/notify_devices" }); }
    catch (error) { this.notifyDevices = []; this.error = this.message(error); }
  }
  private deviceName(service: string) { return this.notifyDevices?.find(device => device.id === service)?.name || service.replace(/^mobile_app_/, "").replaceAll("_", " "); }
  /** A chosen device that no longer exists stays visible, so it can be replaced. */
  private devicesWith(chosen: string[]) {
    const known = this.notifyDevices || [];
    return [...known, ...chosen.filter(service => service && !known.some(device => device.id === service)).map(service => ({ id: service, name: `${this.deviceName(service)} ${this.s("(not found)", "(niet gevonden)")}` }))];
  }
  private async testDevice(services: string[]) {
    this.error = ""; this.notice = "";
    try {
      for (const service of services) await this._hass!.callWS({ type: "family_organizer/test_notification", service });
      this.notice = this.s("Test notification sent. Check the device.", "Testmelding verstuurd. Kijk op het apparaat.");
    } catch (error) { this.error = this.message(error); }
  }
  private notificationFields(item: Item) {
    if (!this.notifyDevices) return html`<p class="muted full" role="status">${this.s("Looking for devices…", "Apparaten zoeken…")}</p>`;
    const family: string[] = item.family_notify_services || [];
    const picker = (name: string, value: string, label: string) => html`<select name=${name} aria-label=${label}><option value="">${this.s("No device", "Geen apparaat")}</option>${this.devicesWith([value]).map(device => html`<option value=${device.id} ?selected=${device.id === value}>${device.name}</option>`)}</select>`;
    const test = (services: (row: HTMLElement) => string[]) => html`<button type="button" @click=${(e: Event) => { const chosen = services((e.currentTarget as HTMLElement).closest("fieldset,.device-row") as HTMLElement); if (chosen.length) void this.testDevice(chosen); else this.notice = this.s("Choose a device first.", "Kies eerst een apparaat."); }}>${this.s("Test", "Test")}</button>`;
    return html`${this.notice ? html`<p class="full" role="status"><strong>${this.notice}</strong></p>` : nothing}
      ${this.notifyDevices.length ? nothing : html`<p class="full">${this.s("No devices found. Install the Home Assistant app on a phone or tablet, sign in, and allow notifications.", "Geen apparaten gevonden. Installeer de Home Assistant-app op een telefoon of tablet, log in en sta meldingen toe.")}</p>`}
      <fieldset class="full"><legend>${this.s("Device per person", "Apparaat per persoon")}</legend><div class="notify-box">${this.people.map((person: Item) => html`<div class="device-row">${this.avatar(person.id)}<strong>${person.name}</strong>${picker(`device_${person.id}`, person.notify_service || "", person.name)}${test(row => [row.querySelector("select")!.value].filter(Boolean))}</div>`)}</div></fieldset>
      <fieldset class="full"><legend>${this.s("Family device", "Gezinsapparaat")}</legend><p class="muted">${this.s("Gets the family notifications. Tick more than one if everyone should get them.", "Krijgt de gezinsmeldingen. Vink er meer aan als iedereen ze moet krijgen.")}</p><div class="checkbox-group">${this.devicesWith(family).map(device => html`<label class="check"><input name="family_notify_services" type="checkbox" value=${device.id} ?checked=${family.includes(device.id)}>${device.name}</label>`)}</div><p>${test(row => [...row.querySelectorAll<HTMLInputElement>("input:checked")].map(input => input.value))}</p></fieldset>
      ${this.field(this.s("Preparation time for travel notifications (minutes)", "Voorbereidingstijd bij reismeldingen (minuten)"), "travel_prep_minutes", item.travel_prep_minutes ?? 15, "number", true, { min: 0, max: 240 })}
      <details class="full"><summary>${this.s("More options", "Meer opties")}</summary><div class="notify-box">
        <label class="check full"><input name="reminders_enabled" type="checkbox" ?checked=${item.reminders_enabled !== false}>${this.s("Notifications on", "Meldingen aan")}</label>
        ${this.select(this.s("Imported events without their own choice", "Geïmporteerde afspraken zonder eigen keuze"), "default_reminder_minutes", String(item.default_reminder_minutes ?? 15), [["-1", this.s("No notification", "Geen melding")], ...this.leadOptions(Number(item.default_reminder_minutes ?? 15)).filter(([value]) => value !== "evening")])}
        ${this.field(this.s("Send today’s agenda to the family device at (optional)", "Stuur de agenda van vandaag naar het gezinsapparaat om (optioneel)"), "daily_agenda_time", item.daily_agenda_time || "", "time")}
        <label class="check full"><input name="chore_overdue_notify_enabled" type="checkbox" ?checked=${!!item.chore_overdue_notify_enabled}>${this.s("Notify when a task is overdue", "Stuur een melding als een taakje te laat is")}</label>
        <label class="full">${this.s("Also send overdue tasks to", "Stuur te late taakjes ook naar")}${picker("chore_overdue_extra_service", item.chore_overdue_extra_service || "", this.s("Extra device", "Extra apparaat"))}</label>
      </div></details>`;
  }
  private haCalendarFields() {
    if (!this.haCalendars) return html`<p class="muted full" role="status">${this.s("Looking for calendars…", "Agenda’s zoeken…")}</p>`;
    if (!this.haCalendars.length) return html`<p class="full">${this.s("Home Assistant has no other calendars yet. Add one, such as Google Calendar, iCloud (CalDAV) or your waste calendar, in Settings → Devices & services.", "Home Assistant heeft nog geen andere agenda’s. Voeg er een toe, zoals Google Agenda, iCloud (CalDAV) of je afvalkalender, bij Instellingen → Apparaten & diensten.")}</p>`;
    const palette = ["#2563eb", "#16a34a", "#d97706", "#db2777", "#7c3aed", "#0891b2"];
    return html`<p class="muted full">${this.s("Tick the calendars you want to see here.", "Vink aan welke agenda’s je hier wilt zien.")}</p>${this.haCalendars.map((calendar, index) => {
      const id = calendar.entity_id, conf = (this.settingsData.ha_calendars || []).find((value: Item) => value.entity_id === id);
      return html`<fieldset class="full notify-box"><legend>${calendar.name}</legend>
        <label class="check full"><input name=${`use_${id}`} type="checkbox" ?checked=${!!conf}>${this.s("Show", "Tonen")}<span class="muted">${calendar.can_create ? this.s("You can also add events", "Je kunt er ook afspraken in zetten") : this.s("Read only", "Alleen lezen")}</span></label>
        ${this.select(this.s("For", "Voor"), `person_${id}`, conf?.person_id || "", [["", this.s("The whole family", "Het hele gezin")], ...this.people.map((person: Item): [string, string] => [person.id, person.name])])}
        ${this.select(this.s("Notification for every event", "Melding bij elke afspraak"), `notify_${id}`, conf?.notify || "", [["", this.s("No notification", "Geen melding")], ["15", this.s("15 minutes before", "15 minuten ervoor")], ["60", this.s("1 hour before", "1 uur ervoor")], ["evening", this.s("The evening before at 20:00", "De avond ervoor om 20:00")]])}
        ${this.field(this.s("Color", "Kleur"), `color_${id}`, conf?.color || palette[index % palette.length], "color")}
      </fieldset>`;
    })}`;
  }
  private weekGroceryFields(item: Item) {
    const today = iso(new Date());
    return html`<fieldset class="full meal-choices"><legend>${this.s("Meals", "Maaltijden")}</legend>${this.weekMeals(item.start).map((meal: Item) => html`<label class="check"><input name="meal_ids" type="checkbox" value=${meal.id} ?checked=${!meal.on_list && meal.day >= today}><span><strong>${meal.title}</strong> <span class="muted">${this.date(meal.day, { weekday: "long" })} · ${fraction(Number(meal.servings || 1))} ${this.x("servings")}${meal.on_list ? ` · ${this.s("already added", "al toegevoegd")}` : ""}</span></span></label>`)}</fieldset>
      ${this.select(this.s("To list", "Naar lijst"), "list_id", this.listId, this.shoppingListOptions())}
      <p class="muted full">${this.s("The same ingredients are added up. Meals without a recipe are not shown.", "Dezelfde ingrediënten worden opgeteld. Maaltijden zonder recept staan er niet bij.")}</p>`;
  }
  private stapleFields(item: Item) {
    const staples: Item[] = this.data.groceries.staples || [];
    const open = new Set((this.data.groceries.items || []).filter((x: Item) => x.list_id === item.list_id && !x.checked).map((x: Item) => String(x.name).trim().toLowerCase()));
    return html`${staples.length ? html`<fieldset class="full"><legend>${this.s("Add to the list", "Op de lijst zetten")}</legend>${staples.map(staple => { const listed = open.has(String(staple.name).trim().toLowerCase()); return html`<div class="device-row"><label class="check"><input name="staple_ids" type="checkbox" value=${staple.id} ?checked=${!listed} ?disabled=${listed}>${staple.name}<span class="muted">${fraction(Number(staple.quantity || 1))}×${listed ? ` · ${this.s("already on the list", "staat al op de lijst")}` : ""}</span></label><button type="button" class="icon-button" aria-label=${`${this.x("Remove")} ${staple.name}`} @click=${() => void this.removeStaple(staple)}>×</button></div>`; })}</fieldset>`
      : html`<p class="muted full">${this.s("Things you buy every week, such as milk and bread. Add them once and put them on the list with one tap.", "Wat je elke week koopt, zoals melk en brood. Voeg het één keer toe en zet het daarna met één tik op de lijst.")}</p>`}
      ${this.field(this.s("New regular item (optional)", "Nieuw vast product (optioneel)"), "name", "")}${this.field("Quantity", "quantity", 1, "number", true, { min: .001, step: "any" })}`;
  }
  private async removeStaple(staple: Item) {
    try { await this._hass!.callWS({ type: "family_organizer/delete", resource: "groceries", collection: "staples", item_id: staple.id }); await this.load(); }
    catch (error) { this.error = this.message(error); }
  }
  private haUserPicker(item: Item) {
    const current = item.user_id || item.ha_user_id || "";
    const available = this.haUsers.filter((u: Item) => !u.person_id || u.person_id === item.id);
    return html`<div class="form-field full"><label for="editor-ha-user">${this.x("Copy from Home Assistant user")}</label>
      <select id="editor-ha-user" @change=${(e: Event) => this.applyHaUser((e.target as HTMLSelectElement).value)}>
        <option value="" ?selected=${!current}>${this.x("Don’t link a Home Assistant user")}</option>
        ${available.map((u: Item) => html`<option value=${u.id} ?selected=${u.id === current}>${u.name}</option>`)}
      </select>
      <label class="check"><input name="sync_picture" type="checkbox" ?checked=${!!item.sync_picture} ?disabled=${!current}>${this.x("Keep profile picture in sync with Home Assistant")}</label>
      <p class="muted">${this.x("Only users that aren’t linked to another family member are listed. The name and profile picture are copied over.")}</p></div>`;
  }
  private dialog() {
    const { kind, item } = this.editor!;
    const titles: Item = this.languageCode === "nl"
      ? { quick: "Wat wil je toevoegen?", "event-detail": item.title, event: !item.id ? "Afspraak toevoegen" : item.recurrence ? "Afspraakreeks bewerken" : "Afspraak bewerken", grocery: item.id ? "Item bewerken" : "Item toevoegen", list: item.id ? "Lijst bewerken" : "Lijst maken", "recipe-import": "Recept van internet importeren", meal: item.id ? "Geplande maaltijd bewerken" : "Maaltijd plannen", chore: item.id ? "Klus bewerken" : "Klus inplannen", points: "Gezinspunten aanpassen", reward: item.id ? "Prijs bewerken" : "Prijs toevoegen", recipe: item.id ? "Recept bewerken" : "Favoriet recept opslaan", categories: "Receptcategorieën", category: item.id ? "Categorie bewerken" : "Categorie maken", "calendar-categories": "Agendacategorieën", "calendar-category": item.id ? "Agendacategorie bewerken" : "Agendacategorie maken", "calendar-source": "Agendakoppeling bewerken", person: item.id ? "Familielid bewerken" : "Familielid toevoegen", contact: item.id ? "Contact bewerken" : "Contact toevoegen", scan: "Foto wordt afspraak", ai: "AI voor foto’s", offers: "Aanbiedingen", "photo-frame": "Fotolijst", preferences: "Weergave & standaarden", notifications: "Meldingen", "ha-calendars": "Agenda’s uit Home Assistant", "week-groceries": "Week naar boodschappenlijst", staples: "Vaste boodschappen", delete: "Dit item verwijderen?" }
      : { quick: "What would you like to add?", "event-detail": item.title, event: !item.id ? "Add an event" : item.recurrence ? "Edit event series" : "Edit event", grocery: item.id ? "Edit item" : "Add item", list: item.id ? "Edit list" : "Create a list", "recipe-import": "Import a recipe from the web", meal: item.id ? "Edit planned meal" : "Plan a meal", chore: item.id ? "Edit chore" : "Schedule a chore", points: "Adjust family points", reward: item.id ? "Edit prize" : "Add a prize", recipe: item.id ? "Edit recipe" : "Save a favorite recipe", categories: "Recipe categories", category: item.id ? "Edit category" : "Create a category", "calendar-categories": "Calendar categories", "calendar-category": item.id ? "Edit calendar category" : "Create a calendar category", "calendar-source": "Edit calendar connection", contact: item.id ? "Edit contact" : "Add a contact", scan: "Photo to event", ai: "AI for photos", offers: "Offers", "photo-frame": "Photo frame", person: item.id ? "Edit family member" : "Add a family member", preferences: "Display & defaults", notifications: "Notifications", "ha-calendars": "Home Assistant calendars", "week-groceries": "Week to shopping list", staples: "Regular groceries", delete: "Delete this item?" };
    const isForm = !["quick", "event-detail", "categories", "calendar-categories"].includes(kind);
    return html`<dialog class=${`editor-dialog ${kind === "event-detail" ? "detail-dialog" : ""}`} aria-labelledby="dialog-title" @cancel=${(e: Event) => { e.preventDefault(); this.closeEditor(); }} @click=${(e: MouseEvent) => { if (e.target === e.currentTarget) { const box = (e.currentTarget as HTMLElement).getBoundingClientRect(); if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) this.closeEditor(); } }}>
      <header class="dialog-heading"><div><span class="eyebrow">FAMILY ORGANIZER</span><h2 id="dialog-title">${titles[kind]}</h2></div><button type="button" class="icon-button" aria-label=${this.t("close_dialog")} ?disabled=${this.saving} @click=${() => this.closeEditor()}>×</button></header>
      ${this.error ? html`<div class="banner error" role="alert">${this.error}</div>` : nothing}
      ${isForm ? html`<form @submit=${(e: SubmitEvent) => void this.saveEditor(e)}><fieldset class="form-fields" ?disabled=${this.saving}>${this.editorFields(kind, item)}</fieldset><footer class="dialog-footer"><span class="muted" role="status">${this.saving ? this.t("saving") : kind === "event" && item.recurrence ? (this.languageCode === "nl" ? "Wijzigingen gelden voor de hele reeks." : "Changes apply to the entire series.") : ""}</span><button type="button" ?disabled=${this.saving} @click=${() => this.closeEditor()}>${this.t("cancel")}</button><button class=${kind === "delete" ? "danger-primary" : "primary"} ?disabled=${this.saving}>${this.saving ? this.t("saving") : kind === "delete" ? this.t("delete") : this.t("save")}</button></footer></form>` : html`<div class="dialog-content">${kind === "quick" ? this.quickMenu() : kind === "event-detail" ? this.eventDetail(item) : kind === "calendar-categories" ? this.calendarCategoryManager() : this.categoryManager()}</div>`}
    </dialog>`;
  }
  private quickMenu() {
    const entries = [{ kind: "event", title: "Calendar event", description: "Make time for what matters", icon: "▦", enabled: this.canEvent(), item: { day: this.selectedDay } }, { kind: "scan", title: this.s("Photo to event", "Foto wordt afspraak"), description: this.s("Read the dates from a letter or flyer", "Haal de datums uit een brief of flyer"), icon: "◉", enabled: this.canEvent(), item: {} }, { kind: "grocery", title: "Shopping item", description: "Remember it before you forget it", icon: "▤", enabled: this.can("manage_groceries"), item: { list_id: this.listId } }, { kind: "grocery", title: "To-do", description: "Get it off your mind and onto the list", icon: "☑", enabled: this.can("manage_groceries"), item: { list_type: "todo" } }, { kind: "meal", title: "Planned meal", description: "Give dinner a little direction", icon: "♧", enabled: this.can("manage_meal_plan"), item: { day: this.selectedDay, slot: (this.settingsData.meal_slots || ["dinner"])[0], servings: 4 } }, { kind: "chore", title: "Family chore", description: "Share the load, celebrate the effort", icon: "✓", enabled: this.can("manage_chores"), item: {} }, { kind: "recipe", title: "Favorite recipe", description: "Keep a good thing close", icon: "♧", enabled: this.can("manage_recipes"), item: {} },];
    return html`<div class="quick-menu">${entries.filter(entry => entry.enabled).map(entry => html`<button @click=${() => this.openEditor(entry.kind, entry.item)}><span class="quick-icon" aria-hidden="true">${entry.icon}</span><span><strong>${this.x(entry.title)}</strong><small>${this.x(entry.description)}</small></span><span aria-hidden="true">→</span></button>`)}</div>
      ${entries.every(entry => !entry.enabled) ? this.empty(this.t("view_only"), this.t("ask_admin_permissions")) : nothing}`;
  }
  private eventDetail(event: Item) {
    return html`<div class="event-detail"><div class="detail-date" style=${`--event-color:${this.eventColor(event)}`}><span>${this.date(iso(new Date(event.occurrence_start)), { month: "short" })}</span><strong>${new Date(event.occurrence_start).getDate()}</strong></div><div><h3>${this.date(iso(new Date(event.occurrence_start)))}</h3><p>${event.all_day ? this.s("All day", "Hele dag") : `${this.time(event.occurrence_start)} – ${this.time(event.occurrence_end)}`}</p>${iso(new Date(event.occurrence_start)) !== iso(new Date(event.occurrence_end)) ? html`<p class="muted">${this.s("Ends", "Eindigt")} ${this.date(iso(new Date(event.all_day ? new Date(event.occurrence_end).getTime() - 1 : event.occurrence_end)))}</p>` : nothing}</div></div><dl class="event-metadata"><div><dt>${this.s("Where", "Waar")}</dt><dd>${event.location || this.s("No location", "Geen locatie")}</dd></div><div><dt>${this.s("Who", "Wie")}</dt><dd class="event-people">${(event.person_ids || []).map((id: string) => html`<span class="check">${this.avatar(id)}${this.person(id)?.name || this.s("Family member", "Familielid")}</span>`)}</dd></div><div><dt>${this.s("Repeats", "Herhaalt")}</dt><dd>${event.recurrence || (event.series ? this.s("Yes", "Ja") : this.s("Does not repeat", "Herhaalt niet"))}</dd></div><div><dt>${this.s("Notification", "Melding")}</dt><dd>${this.reminderText(event)}</dd></div>${event.travel_notify && !event.all_day ? html`<div><dt>${this.s("Travel", "Reismelding")}</dt><dd>${this.s("On", "Aan")}, ${event.prep_minutes ?? this.settingsData.travel_prep_minutes ?? 15} ${this.s("min to get ready", "min voorbereiding")}</dd></div>` : nothing}<div><dt>${this.s("Visibility", "Zichtbaarheid")}</dt><dd>${event.shared === false ? this.s("Private", "Privé") : this.s("Shared with family", "Gedeeld met gezin")}</dd></div></dl>${event.description ? html`<p class="event-description">${event.description}</p>` : nothing}${this.isHaEvent(event) ? html`<p class="muted">${this.s("From the calendar", "Uit de agenda")} ${(this.data.calendar.sources || []).find((source: Item) => source.id === event.source_id)?.name || ""}.${event.can_update && event.can_delete ? "" : ` ${this.s("Changes that are missing here can be made in that calendar.", "Wat hier niet kan, wijzig je in die agenda zelf.")}`}</p>` : event.source_id ? html`<p class="muted">${this.s("Imported calendar event. People, category, reminder and visibility are kept; other changes are replaced on the next sync.", "Geïmporteerde agenda-afspraak. Personen, categorie, herinnering en zichtbaarheid blijven bewaard; andere wijzigingen worden bij de volgende sync vervangen.")}</p>` : nothing}${this.eventActions(event)}`;
  }
  private isHaEvent(item?: Item) { return String(item?.id || "").startsWith("ha|"); }
  private eventActions(event: Item) {
    const allowed = this.canEvent(event), ha = this.isHaEvent(event), one = !ha && !!event.recurrence && !event.source_id && !event.unsupported_recurrence;
    const removeOne = { _reason: this.s("Only this day is removed. The rest of the series stays.", "Alleen deze keer wordt verwijderd. De rest van de reeks blijft staan.") };
    const edit = (label: string, extra: Item = {}, primary = false) => html`<button class=${primary ? "primary" : ""} @click=${() => this.openEditor("event", { ...event, ...extra })}>${label}</button>`;
    const remove = (label: string, extra: Item = {}) => html`<button class="danger" @click=${() => this.confirmDelete("calendar", { ...event, ...extra })}>${label}</button>`;
    const onlyThis = this.s("Edit only this one", "Alleen deze bewerken"), removeThis = this.s("Delete only this one", "Alleen deze verwijderen"), removeAll = this.s("Delete series", "Verwijderen reeks");
    const haDelete = (scope: string) => ({ type: "family_organizer/ha_event", action: "delete", event_id: event.id, scope });
    const start = event.all_day ? iso(new Date(event.occurrence_start)) : event.occurrence_start, end = event.all_day ? iso(new Date(event.occurrence_end)) : event.occurrence_end;
    const buttons = !allowed ? nothing : ha
      ? html`${edit(event.series ? onlyThis : this.s("Edit event", "Bewerken afspraak"), { _scope: "one", _detailsOnly: !event.can_update }, true)}
        ${event.series ? edit(this.s("People and notification of the series", "Personen en melding van de reeks"), { _scope: "all", _detailsOnly: true }) : nothing}
        ${event.can_delete ? html`${remove(event.series ? removeThis : this.s("Delete event", "Verwijderen afspraak"), { _request: haDelete("one"), ...(event.series ? removeOne : {}) })}${event.series ? remove(removeAll, { _request: haDelete("all"), _reason: this.x("This removes the entire repeating event series.") }) : nothing}` : nothing}`
      : html`${one ? edit(onlyThis, { start, end, recurrence: null, _occurrence: event.occurrence_start }, true) : nothing}
        ${edit(`${this.s("Edit", "Bewerken")} ${event.recurrence ? this.s("series", "reeks") : this.s("event", "afspraak")}`, {}, !one)}
        ${one ? remove(removeThis, { ...removeOne, _request: { type: "family_organizer/change_occurrence", event_id: event.id, start: event.occurrence_start } }) : nothing}
        ${remove(event.recurrence ? removeAll : this.s("Delete event", "Verwijderen afspraak"))}`;
    return html`<div class="detail-actions">${buttons}${this.canEvent() ? html`<button @click=${() => { const duplicate: Item = duplicateEvent(event); if (!this.can("manage_calendar_all")) duplicate.person_ids = [this.me?.id].filter(Boolean); this.openEditor("event", duplicate); }}>${this.s("Duplicate", "Dupliceren")}</button>` : nothing}</div>`;
  }
  private categoryManager() { return html`${this.addButton("New category", "category", this.can("manage_recipes"))}<div class="category-list">${(this.data.recipes.categories || []).map((category: Item) => html`<div class="compact-row"><strong class="row-copy">${this.categoryPath(category)}</strong><button @click=${() => this.openEditor("category", category)}>${this.x("Edit")}</button><button class="danger" @click=${() => this.confirmDelete("recipes", category, "categories")}>${this.t("delete")}</button></div>`)}</div>`; }
  private calendarCategoryManager() { return html`${this.addButton(this.s("New category", "Nieuwe categorie"), "calendar-category", this.can("manage_calendar_all"))}<div class="category-list">${this.calendarCategories().map((category) => html`<div class="compact-row" style=${`--event-color:${category.color}`}><span class="event-dot" aria-hidden="true"></span><strong class="row-copy">${category.icon} ${category.label}</strong><button @click=${() => this.openEditor("calendar-category", { id: category.id, name: category.label, icon: category.icon, color: category.color })}>${this.x("Edit")}</button><button class="danger" @click=${() => this.confirmDelete("calendar", { id: category.id, title: category.label }, "categories")}>${this.t("delete")}</button></div>`)}</div>`; }
  private editorFields(kind: string, item: Item) {
    if (kind === "delete") {
      const reason = item._reason ? item._reason : this.editor?.collection === "lists" ? this.x("All items on this list will also be removed.")
        : this.editor?.collection === "categories" ? this.x("Recipes are kept. Child categories move to the parent.")
        : item.recurrence ? this.x("This removes the entire repeating event series.") : this.x("This cannot be undone.");
      return html`<div class="full"><p>${this.t("delete")} <strong>${item.title || item.name || this.x("this item")}</strong>?</p><p class="muted">${reason}</p></div>`;
    }
    if (kind === "event") {
      const localInput = (value?: string) => { if (!value) return ""; const date = new Date(value.length === 10 ? `${value}T00:00:00` : value); return `${iso(date)}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`; };
      const start = localInput(item.start), end = localInput(item.end), day = item.day || start.slice(0, 10) || this.selectedDay;
      const recurrence: [string, string][] = [["", "Does not repeat"], ["FREQ=DAILY", "Every day"], ["FREQ=WEEKLY", "Every week"], ["FREQ=MONTHLY", "Every month"], ["FREQ=YEARLY", "Every year"]];
      if (item.recurrence && !recurrence.some(([value]) => value === item.recurrence)) recurrence.push([item.recurrence, `${this.x("Keep existing:")} ${item.recurrence}`]);
      const people = this.personChecks("person_ids", item.person_ids || (this.can("manage_calendar_all") ? [] : [this.me?.id]), !this.can("manage_calendar_all"));
      if (item._detailsOnly) return html`<p class="full"><strong>${item.title}</strong><br><span class="muted">${this.s("The text and time belong to the calendar itself. Here you choose what the family sees.", "De tekst en tijd horen bij de agenda zelf. Hier kies je wat het gezin ziet.")}</span></p>${this.select("Category", "category", item.category || "other", this.calendarCategories().map((c): [string, string] => [c.id, c.label]))}${people}${this.eventNotifyFields(item)}${this.shared(item)}`;
      const calendars = item.id ? [] : (this.data.calendar.sources || []).filter((source: Item) => source.source_type === "ha" && source.can_create && (this.can("manage_calendar_all") || source.person_id === this.me?.id));
      return html`${calendars.length ? html`<div class="full">${this.select(this.s("Calendar", "Agenda"), "calendar", "", [["", "Family Organizer"], ...calendars.map((source: Item): [string, string] => [source.id, source.name])])}</div>` : nothing}${this.field("Event title", "title", item.title, "text", true, { autofocus: true })}${this.contacts.length ? this.contactPicker(item) : nothing}${this.field("Location", "location", item.location)}${this.field("Starts on", "day", day, "date", true)}${this.field("Ends on (inclusive for all-day)", "end_day", item.all_day && end ? shift(end.slice(0, 10), -1) : end.slice(0, 10) || day, "date", true)}${this.field("Start time", "start", item.start_time || start.slice(11, 16) || "18:00", "time", true)}${this.field("End time", "end", item.end_time || end.slice(11, 16) || "19:00", "time", true)}<label class="check full"><input name="all_day" type="checkbox" ?checked=${!!item.all_day} @change=${(e: Event) => this.showNotifyFields(e)}>${this.x("All-day event (time fields are ignored)")}</label>${this.select("Category", "category", item.category || "other", this.calendarCategories().map((c): [string, string] => [c.id, c.label]))}${item._occurrence || (this.isHaEvent(item) && item.series) ? html`<p class="muted">${this.s("Only this day changes.", "Alleen deze keer verandert.")}</p>` : this.select("Repeat", "recurrence", item.recurrence || "", recurrence)}${people}${this.eventNotifyFields(item)}${this.textarea("Notes", "description", item.description)}${this.shared(item)}`;
    }
    if (kind === "grocery") {
      const targetList = (this.data.groceries.lists || []).find((x: Item) => x.id === (item.list_id || this.listId));
      const hasQuantity = (item.list_type || targetList?.list_type || "groceries") !== "todo";
      if (hasQuantity) return html`${this.field("Item name", "name", item.name, "text", true, { autofocus: true })}${this.field("Quantity", "quantity", item.quantity ?? 1, "number", true, { min: .001, step: "any" })}${this.select(this.s("Aisle", "Schap"), "aisle", item.aisle || "", [["", item.name ? `${this.s("Automatic", "Automatisch")} (${aisleName(aisleOf({ name: item.name }, this.data.groceries.aisle_memory || {}), this.languageCode === "nl")})` : this.s("Automatic", "Automatisch")], ...aisleIds.map((id): [string, string] => [id, aisleName(id, this.languageCode === "nl")])])}`;
      return html`${this.field("What needs doing?", "name", item.name, "text", true, { autofocus: true })}${this.select("List", "list_id", item.list_id || this.listId, (this.data.groceries.lists || []).map((x: Item) => [x.id, x.name]))}${this.field("Deadline", "deadline", item.deadline, "date")}<label>${this.x("Assigned to")}<select name="assignee_id"><option value="">${this.x("Anyone")}</option>${this.peopleOptions(item.assignee_id)}</select></label>${this.textarea("Notes", "notes", item.notes)}${this.shared(item)}`;
    }

    if (kind === "list") {
      const typeLabel = (t: string) => t === "todo" ? this.s("To-Do", "Taken") : t === "shopping" ? this.s("Winkelen", "Winkelen") : this.s("Boodschappen", "Boodschappen");
      return html`${this.field("List name", "name", item.name, "text", true, { autofocus: true })}${!item.id ? this.select("Type", "list_type", item.list_type || "groceries", ["todo", "shopping", "groceries"].map((t): [string, string] => [t, typeLabel(t)])) : nothing}${(item.list_type || "groceries") !== "todo" ? html`${this.field("Default store", "store", item.store)}<label class="check full"><input name="offers" type="checkbox" ?checked=${!!item.offers}>${this.s("Show supermarket offers on this list", "Toon aanbiedingen van supermarkten op deze lijst")}</label>` : nothing}${this.shared(item)}`;
    }
    if (kind === "recipe-import") return html`${this.field("Recipe page URL", "url", item.url, "url", true, { autofocus: true, placeholder: "https://â€¦" })}<p class="muted full">${this.x("We read the recipe details most cooking sites publish, then let you review before saving.")}</p>`;
    if (kind === "meal") {
      const recipes = this.data.recipes.items || [];
      const current = recipes.find((r: Item) => r.id === item.recipe_id);
      const query = this.mealTitleQuery || current?.title || item.title || "";
      const suggestions = query.trim() ? recipes.filter((r: Item) => r.title.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8) : [];
      return html`${this.field("Date", "day", item.day || this.selectedDay, "date", true)}${this.select("Meal slot", "slot", item.slot || item.meal || (this.settingsData.meal_slots || ["dinner"])[0], (this.settingsData.meal_slots || ["breakfast", "lunch", "dinner"]).map((slot: string) => [slot, slot]))}<div class="form-field full meal-title-field"><label for="editor-title">${this.x("Meal or recipe name")}</label><input id="editor-title" name="title" type="text" .value=${query} required autocomplete="off" placeholder=${this.x("Type to search your recipes…")} @input=${(e: Event) => { this.mealTitleQuery = (e.target as HTMLInputElement).value; }}>${suggestions.length ? html`<ul class="meal-title-suggestions">${suggestions.map((r: Item) => html`<li><button type="button" @click=${(e: Event) => { const input = (e.currentTarget as HTMLElement).closest(".meal-title-field")?.querySelector("input") as HTMLInputElement; if (input) input.value = r.title; this.mealTitleQuery = r.title; }}>${r.title}</button></li>`)}</ul>` : nothing}</div>${this.field("Servings", "servings", item.servings || 4, "number", true, { min: 1, step: 1 })}`;
    }
    if (kind === "reward") return html`${this.field(this.s("Prize name", "Naam van de prijs"), "name", item.name, "text", true, { autofocus: true })}${this.field(this.s("Cost (coins)", "Kosten (muntjes)"), "coins", item.coins ?? 1, "number", true, { min: 1, step: 1 })}${this.field(this.s("Image URL (optional)", "Afbeeldings-URL (optioneel)"), "image", typeof item.image === "string" && !item.image.startsWith("data:") ? item.image : "", "url")}
      <label class="full">${this.s("Upload image", "Afbeelding uploaden")}<input name="reward_image_upload" type="file" accept="image/*" @change=${(e: Event) => void this.pickRewardImage(e)}></label>
      ${item.image ? html`<div class="chore-image-preview full"><img src=${item.image} alt="" loading="lazy"><button type="button" class="subtle" @click=${() => this.clearRewardImage()}>${this.s("Remove image", "Afbeelding verwijderen")}</button></div>` : html`<p class="muted full">${this.s("Choose an image from this device or paste an image URL.", "Kies een afbeelding van dit apparaat of plak een afbeelding-URL.")}</p>`}`;
    if (kind === "chore") return html`${this.field("Chore title", "title", item.title, "text", true, { autofocus: true })}${this.field("Points", "points", item.points ?? 5, "number", true, { min: 0, step: 1 })}${this.field("Icon (MDI name)", "icon", item.icon || "mdi:check-circle-outline")}${this.field("Icon image URL (optional)", "chore_image", item.chore_image, "url")}
      <label class="full">${this.s("Upload icon image", "Upload icoonafbeelding")}<input name="chore_image_upload" type="file" accept="image/*" @change=${(e: Event) => void this.pickChoreImage(e)}></label>
      ${item.chore_image ? html`<div class="chore-image-preview full"><img src=${item.chore_image} alt="" loading="lazy"><button type="button" class="subtle" @click=${() => this.clearChoreImage()}>${this.s("Remove image", "Afbeelding verwijderen")}</button></div>` : html`<p class="muted full">${this.s("Choose an image from this device or paste an image URL.", "Kies een afbeelding van dit apparaat of plak een afbeelding-URL.")}</p>`}
      <label class="check full"><input name="is_free" type="checkbox" ?checked=${!!item.is_free}>${this.s("Free to pick up by anyone", "Vrij, door iedereen op te pakken")}</label>
      ${this.select("Schedule", "schedule", item.schedule || "once", [["once", "One time"], ["daily", "Daily"], ["weekly", "Weekly"], ["monthly", "Monthly"], ["custom", "Custom interval"], ...(item.schedule?.startsWith("weekly:") ? [[item.schedule, "Keep existing weekdays"] as [string, string]] : [])])}
      ${item.is_free ? nothing : this.personChecks("assignee_ids", item.assignee_ids || (item.assignee_id ? [item.assignee_id] : []))}
      <label class="check full"><input name="rotate" type="checkbox" ?checked=${!!item.rotate}>${this.x("Rotate between assignees after each completion")}</label>
      ${item.is_free ? nothing : html`${(() => {
        const assignees = item.assignee_ids || (item.assignee_id ? [item.assignee_id] : []);
        const current = assignees.length ? (assignees[(Number(item.rotation_index) || 0) % assignees.length] || assignees[0]) : this.me?.id || "";
        return html`<label class="full">${this.s("Starts with", "Begint bij")}<select name="rotation_start_person_id"><option value="">${this.s("Choose a family member", "Kies een familielid")}</option>${this.people.map((person: Item) => html`<option value=${person.id} ?selected=${person.id === current}>${person.name}</option>`)}</select></label>`;
      })()}`}
      <fieldset class="full"><legend>${this.s("Weekdays (weekly, optional)", "Weekdagen (wekelijks, optioneel)")}</legend><div class="checkbox-group">${Array.from({ length: 7 }, (_, i) => html`<label class="check"><input name="weekdays" type="checkbox" value=${i} ?checked=${(item.weekdays || []).includes(i)}>${this.date(shift("2026-06-01", i), { weekday: "long" })}</label>`)}</div></fieldset>
      <p class="muted full">${this.s("No day chosen? Then the task is available until someone checks it off. A weekly task returns 7 days later, a monthly task a month later, and a daily task the next day.", "Geen dag gekozen? Dan is het taakje beschikbaar tot iemand het afvinkt. Wekelijks komt het na 7 dagen terug, maandelijks na een maand en dagelijks de volgende dag.")}</p>${this.field(this.s("Day of month (monthly, optional)", "Dag van de maand (maandelijks, optioneel)"), "month_day", item.month_day || "", "number", false, { min: 1, max: 31 })}${this.field("Every N days (custom)", "interval_days", item.interval_days || 2, "number", true, { min: 1, max: 365 })}
      ${this.select("Time of day (routine)", "daypart", item.daypart || "custom", [["morning", this.s("Morning (07:00–11:59)", "Ochtend (07:00–11:59)")], ["afternoon", this.s("Afternoon (12:00–17:59)", "Middag (12:00–17:59)")], ["evening", this.s("Evening (18:00–23:59)", "Avond (18:00–23:59)")], ["custom", this.s("Custom", "Aangepast")]])}
      ${this.field(item.is_free ? this.s("Expires on (free task)", "Vervalt op (vrij taakje)") : this.s("Due date (one time)", "Vervaldatum (eenmalig)"), item.is_free ? "expires_at" : "due_date", (item.is_free ? item.expires_at : item.due_date) || this.selectedDay, "date")}
      ${this.field("Due time", "due_time", item.due_time, "time")}
      ${this.notifyFields(!!item.alarm_enabled, item, "chore", html`${this.field(this.s("Time (on days this is planned)", "Tijd (op dagen dat dit gepland staat)"), "alarm_time", choreNotifyTime(item, this.settingsData.chore_dayparts || DEFAULT_DAYPARTS), "time", true)}${item.is_free ? html`<fieldset class="full"><legend>${this.s("Who? (no one chosen: the family device)", "Wie? (niemand gekozen: het gezinsapparaat)")}</legend><div class="checkbox-group">${this.people.map((person: Item) => html`<label class="check"><input name="alarm_person_ids" type="checkbox" value=${person.id} ?checked=${(item.alarm_person_ids || []).includes(person.id)}>${this.avatar(person.id)}${person.name}</label>`)}</div></fieldset>` : nothing}`)}
      ${this.select(this.s("NFC tag: scan it to check off", "NFC-tag: scannen vinkt af"), "tag_id", item.tag_id || "", [["", this.s("No tag", "Geen tag")], ...(this.tags || []).map((tag): [string, string] => [tag.id, tag.name]), ...(item.tag_id && !(this.tags || []).some(tag => tag.id === item.tag_id) ? [[item.tag_id, item.tag_id] as [string, string]] : [])])}
      <p class="muted">${this.s("Add a tag in Home Assistant first: Settings → Tags.", "Voeg een tag eerst toe in Home Assistant: Instellingen → Tags.")}</p>
      <label class="check full"><input name="retry_allowed" type="checkbox" ?checked=${!!item.retry_allowed}>${this.s("Allow a retry window after the deadline", "Herkansing toegestaan na de deadline")}</label>
      <label class="check full"><input name="continuous" type="checkbox" ?checked=${!!item.continuous}>${this.s("Continuous task (available again 20 seconds after completion)", "Voortdurende taak (na 20 seconden weer beschikbaar)")}</label>
      ${this.field(this.s("Retry window (minutes)", "Herkansingsvenster (minuten)"), "retry_minutes", item.retry_minutes || 60, "number", true, { min: 1, step: 1 })}
      ${this.textarea("Description", "description", item.description)}${this.shared(item)}`;
    if (kind === "points") return html`<label>${this.x("Family member")}<select name="person_id">${this.peopleOptions()}</select></label>${this.field("Points (negative to subtract)", "points", "", "number", true, { step: 1 })}${this.field("Reason", "note", "", "text", true)}`;
    if (kind === "recipe") return html`${this.field("Recipe title", "title", item.title, "text", true, { autofocus: true })}${this.field("Tags (comma separated)", "tags", (item.tags || []).join(", "))}${this.field("Base servings", "servings", item.servings || 4, "number", true, { min: 1, step: 1 })}${this.field("Prep time (minutes)", "prep_time", item.prep_time || 0, "number", true, { min: 0, step: 1 })}${this.field("Cook time (minutes)", "cook_time", item.cook_time || 0, "number", true, { min: 0, step: 1 })}${this.recipeImageFields(item)}<fieldset class="full"><legend>${this.x("Categories")}</legend><div class="checkbox-group">${(this.data.recipes.categories || []).map((category: Item) => html`<label class="check"><input name="category_ids" type="checkbox" value=${category.id} ?checked=${(item.category_ids || []).includes(category.id)}>${this.categoryPath(category)}</label>`)}</div></fieldset><fieldset class="full ingredient-editor"><legend>${this.x("Ingredients")}</legend>${this.ingredientDraft.map((ingredient, index) => html`<div class="ingredient-edit-row"><label>${this.x("Quantity")}<input type="number" min="0" step="any" required .value=${String(ingredient.amount ?? 1)} @input=${(e: Event) => ingredient.amount = (e.target as HTMLInputElement).value}></label><label>${this.x("Unit")}<input type="text" .value=${String(ingredient.unit || "")} @input=${(e: Event) => ingredient.unit = (e.target as HTMLInputElement).value}></label><label>${this.x("Name")}<input type="text" required .value=${String(ingredient.name || "")} @input=${(e: Event) => ingredient.name = (e.target as HTMLInputElement).value}></label><button type="button" class="icon-button" aria-label=${`${this.x("Remove")} ${ingredient.name || index + 1}`} @click=${() => { this.ingredientDraft.splice(index, 1); this.requestUpdate(); }}>×</button></div>`)}<button type="button" @click=${() => { this.ingredientDraft.push({ amount: 1, unit: "", name: "" }); this.requestUpdate(); }}>+ ${this.s("Add ingredient", "Ingrediënt toevoegen")}</button></fieldset>${this.textarea("Method (one step per line)", "steps", (item.steps || item.instructions || []).join("\n"))}${this.shared(item)}`;
    if (kind === "category") {
      const isDescendant = (candidate: Item) => { const seen = new Set<string>(); let parent = candidate; while (parent) { if (parent.id === item.id || seen.has(parent.id)) return true; seen.add(parent.id); parent = (this.data.recipes.categories || []).find((c: Item) => c.id === parent.parent_id); } return false; };
      return html`${this.field("Category name", "name", item.name, "text", true, { autofocus: true })}${this.select("Parent category", "parent_id", item.parent_id || "", [["", "Root category"], ...(this.data.recipes.categories || []).filter((c: Item) => !isDescendant(c)).map((c: Item): [string, string] => [c.id, this.categoryPath(c)])])}`;
    }
    if (kind === "calendar-category") {
      return html`${this.field("Category name", "name", item.name, "text", true, { autofocus: true })}${this.field("Icon (emoji)", "icon", item.icon || "🗒")}<label>${this.x("Color")}<input name="color" type="color" .value=${item.color || "#64748b"}></label>`;
    }
    if (kind === "calendar-source") {
      return html`${this.field("Calendar name", "name", item.name, "text", true, { autofocus: true })}<label>${this.x("Color")}<input name="color" type="color" .value=${item.color || "#64748b"}></label><p class="muted full">${this.s("The URL and credentials stay in the Home Assistant integration settings.", "De URL en inloggegevens blijven in de Home Assistant-integratie-instellingen.")}</p>`;
    }
    if (kind === "contact") return html`${this.field("Name", "name", item.name, "text", true, { autofocus: true })}${this.field(this.s("Address", "Adres"), "address", item.address, "text", false, { placeholder: this.s("Street 1, City", "Straat 1, Plaats") })}${this.field(this.s("Phone (optional)", "Telefoon (optioneel)"), "phone", item.phone, "tel")}${this.field(this.s("Birthday (optional)", "Verjaardag (optioneel)"), "birthday", item.birthday, "date")}${this.field(this.s("Fixed travel time in minutes (optional)", "Vaste reistijd in minuten (optioneel)"), "travel_minutes", item.travel_minutes ?? "", "number", false, { min: 0, max: 1440 })}<p class="muted full">${this.s("Useful if you cycle or walk there. Leave it empty to look up the driving time.", "Handig als je er fietst of loopt. Laat leeg om de rijtijd met de auto te laten opzoeken.")}</p>${this.textarea("Notes", "notes", item.notes)}`;
    if (kind === "person") return html`${this.haUserPicker(item)}${this.field("Name", "name", item.name, "text", true, { autofocus: true })}${this.field("Family color", "color", this.color(item.color), "color")}${this.field("Home Assistant user ID", "user_id", item.user_id || item.ha_user_id)}
      ${this.field("Profile picture URL", "profile_picture", item.profile_picture || item.avatar_url, "url")}${this.field("Birthday", "birthday", item.birthday, "date")}
      ${this.select("Role preset", "role", item.role || "child", [["parent", "Parent (all rights)"], ["child", "Child (limited rights)"]])}
      ${item.role === "parent" ? html`${this.field("PIN code (4-8 digits)", "pin", "", "password", !item.id, { inputmode: "numeric", minlength: 4, maxlength: 8, pattern: "[0-9]*", placeholder: item.has_pin ? "Enter new PIN to change" : "Set a PIN" })}
      ${item.id && item.has_pin ? html`<label class="check full"><input name="clear_pin" type="checkbox">${this.x("Remove existing PIN for this family member")}</label>` : nothing}` : nothing}
      <p class="muted full">${this.x("The user ID links this person’s Home Assistant account. Permission overrides take priority over their role preset.")}</p>
      <fieldset class="full permissions"><legend>${this.x("Permission overrides")}</legend>${capabilities.map(capability => this.select(this.x(capability.replaceAll("_", " ")), capability, typeof item.permissions?.[capability] === "boolean" ? item.permissions[capability] ? "allow" : "deny" : "default", [["default", "Use role preset"], ["allow", "Allow"], ["deny", "Deny"]]))}</fieldset>`;
    if (kind === "notifications") return this.notificationFields(item);
    if (kind === "ha-calendars") return this.haCalendarFields();
    if (kind === "scan") return this.scanFields();
    if (kind === "offers") return this.offerFields();
    if (kind === "photo-frame") return this.folderFields();
    if (kind === "ai") return !this.aiEntities ? html`<p class="muted full" role="status">…</p>` : this.aiEntities.length
      ? html`${this.select(this.s("AI that reads photos", "AI die foto’s leest"), "ai_task_entity", item.ai_task_entity || "", [["", this.s("Default of Home Assistant", "Standaard van Home Assistant")], ...this.aiEntities.map((value): [string, string] => [value.id, value.name])])}<p class="muted full">${this.s("With a local Ollama model the photo stays in your house. With a cloud AI, such as Google or OpenAI, the photo is sent to that company.", "Met een lokaal Ollama-model blijft de foto in huis. Met een cloud-AI, zoals Google of OpenAI, gaat de foto naar dat bedrijf.")}</p>`
      : html`<p class="full">${this.s("No suitable AI found. For a local AI, install Ollama with a model that can look at images. Then add the Ollama integration in Home Assistant and create an AI task in it.", "Geen geschikte AI gevonden. Voor een lokale AI installeer je Ollama met een model dat afbeeldingen kan bekijken. Voeg daarna in Home Assistant de integratie Ollama toe en maak daarin een AI-taak aan.")}</p>`;
    if (kind === "week-groceries") return this.weekGroceryFields(item);
    if (kind === "staples") return this.stapleFields(item);
    if (kind === "preferences") return html`${this.select("Appearance default", "theme", themeMode(item.theme), [["auto", "Follow Home Assistant"], ["light", "Light"], ["dark", "Dark"]])}
      ${this.select(this.s("Color theme default", "Standaard kleurthema"), "palette", knownPalette(item.palette), palettes.map((palette): [string, string] => [palette.id, this.s(palette.en, palette.nl)]))}
      ${this.select(this.s("Menu default", "Standaard plek van het menu"), "layout", menuPlace(item.layout, item.overview_position), menus.map((menu): [string, string] => [menu.id, this.s(menu.en, menu.nl)]))}
      ${this.select(this.s("Day agenda next to the calendar", "Dagagenda naast de agenda"), "overview_position", item.overview_position || "right", [["left", this.s("Left", "Links")], ["right", this.s("Right", "Rechts")], ["bottom", this.s("Bottom", "Onderin")], ["hidden", this.s("Off", "Uit")]])}
      <label class="check full"><input name="overview_collapsed" type="checkbox" ?checked=${!!item.overview_collapsed}>${this.x("Collapse day overview by default")}</label>
      <label class="check full"><input name="show_calendar_day_view" type="checkbox" ?checked=${item.show_calendar_day_view !== false}>${this.s("Show day view option in Calendar", "Toon dagweergave-optie in agenda")}</label>
      <label class="check full"><input name="show_calendar_week_view" type="checkbox" ?checked=${item.show_calendar_week_view !== false}>${this.s("Show week view option in Calendar", "Toon weekweergave-optie in agenda")}</label>
      <label class="check full"><input name="show_calendar_export" type="checkbox" ?checked=${item.show_calendar_export !== false}>${this.s("Show Export .ics button", "Toon Exporteer .ics-knop")}</label>
      ${this.select("Week starts", "week_start", item.week_start || (this.firstDay === 0 ? "sunday" : "monday"), [["monday", "Monday"], ["sunday", "Sunday"]])}
      ${this.select("Time format", "time_format", item.time_format || "24", [["24", "24 hour"], ["12", "12 hour"]])}
      ${this.select(this.s("Recipe units", "Eenheden voor recepten"), "recipe_unit_system", item.recipe_unit_system || "metric", [["metric", this.s("Metric (g, ml)", "Metrisch (g, ml)")], ["imperial", "Imperial (oz, fl oz)"]])}
      ${this.select("List view days", "calendar_list_mode", item.calendar_list_mode || "planned", [["planned", "Only days with planned events"], ["all", "Every day (also empty days)"]])}
      ${this.select("Default calendar view", "default_calendar_view", this.normalizedCalendarView(item.default_calendar_view || "list", item), this.availableCalendarViews(item))}
      ${this.select("Grocery default", "default_grocery_list_id", item.default_grocery_list_id || this.listId, [["weekly", "Weekly groceries"], ["daily", "Daily groceries"], ["random", "Random list"], ...(this.data.groceries.lists || []).map((x: Item): [string, string] => [x.id, x.name])])}
      <fieldset class="full permissions"><legend>${this.x("Meal slots")}</legend>${["breakfast", "lunch", "dinner"].map(slot => html`<label class="check"><input name="meal_slots" type="checkbox" value=${slot} ?checked=${(item.meal_slots || ["breakfast", "lunch", "dinner"]).includes(slot)}>${this.x(slot[0].toUpperCase() + slot.slice(1))}</label>`)}</fieldset>
      ${this.field("Stores (comma separated)", "stores", (item.stores || []).join(", "))}
      ${this.select("Competition default", "competition_default", item.competition_default || "week", [["week", "Weekly"], ["month", "Monthly"]])}
      ${this.select("Language", "language", item.language || this.locale, [["en", "English"], ["nl", "Nederlands"]])}
      ${this.field("Calendar sync interval (minutes)", "sync_interval", item.sync_interval || 30, "number", true, { min: 5, max: 1440, step: 1 })}
      <fieldset class="full permissions"><legend>${this.s("Task completion sound", "Geluid bij taak afronden")}</legend>
        <label class="check full"><input name="chore_completion_sound_enabled" type="checkbox" ?checked=${item.chore_completion_sound_enabled !== false}>${this.s("Play applause/cheering when a task is completed", "Speel applaus/gejuich af als een taak is afgerond")}</label>
        <input name="chore_completion_sound_data" type="hidden" .value=${item.chore_completion_sound_data || ""}>
        <label class="full">${this.s("Upload custom short MP3 sound", "Upload eigen kort MP3-geluid")}<input name="completion_sound_upload" type="file" accept=".mp3,audio/mpeg" @change=${(e: Event) => void this.pickCompletionSound(e)}></label>
        ${item.chore_completion_sound_data ? html`<div class="completion-sound-preview full"><audio controls preload="none" src=${item.chore_completion_sound_data}></audio><button type="button" class="subtle" @click=${() => this.clearCompletionSound()}>${this.s("Remove sound", "Geluid verwijderen")}</button></div>` : html`<p class="muted full">${this.s("Leave empty to use built-in applause and cheering.", "Leeg laten om ingebouwd applaus en gejuich te gebruiken.")}</p>`}
      </fieldset>
      <fieldset class="full permissions"><legend>${this.s("Tasks & Routines dayparts", "Taakjes & Routines dagdelen")}</legend>
        <label>${this.s("Morning start", "Ochtend begin")}<input name="daypart_morning_start" type="time" .value=${this.settingsData.chore_dayparts?.morning?.start || "07:00"}></label>
        <label>${this.s("Morning end", "Ochtend einde")}<input name="daypart_morning_end" type="time" .value=${this.settingsData.chore_dayparts?.morning?.end || "11:59"}></label>
        <label>${this.s("Afternoon start", "Middag begin")}<input name="daypart_afternoon_start" type="time" .value=${this.settingsData.chore_dayparts?.afternoon?.start || "12:00"}></label>
        <label>${this.s("Afternoon end", "Middag einde")}<input name="daypart_afternoon_end" type="time" .value=${this.settingsData.chore_dayparts?.afternoon?.end || "17:59"}></label>
        <label>${this.s("Evening start", "Avond begin")}<input name="daypart_evening_start" type="time" .value=${this.settingsData.chore_dayparts?.evening?.start || "18:00"}></label>
        <label>${this.s("Evening end", "Avond einde")}<input name="daypart_evening_end" type="time" .value=${this.settingsData.chore_dayparts?.evening?.end || "23:59"}></label>
      </fieldset>`;
    return nothing;
  }
  static styles = [panelStyles, paletteStyles, sweetHomeStyles, babycamPage];
}
if (!customElements.get("family-organizer-panel")) {
  customElements.define("family-organizer-panel", FamilyOrganizerPanel);
}

export class FamilyOrganizerCard extends HTMLElement {
  private _panel?: FamilyOrganizerPanel;
  private _hass?: Hass;
  setConfig(_config: Item) {
    if (!this._panel) {
      this._panel = document.createElement("family-organizer-panel");
      this._panel.style.display = "block";
      this._panel.style.minHeight = "100vh";
      this.appendChild(this._panel);
      if (this._hass) this._panel.hass = this._hass;
    }
  }
  set hass(value: Hass) {
    this._hass = value;
    if (this._panel) this._panel.hass = value;
  }
  getCardSize() { return 12; }
}
if (!customElements.get("family-organizer-card")) {
  customElements.define("family-organizer-card", FamilyOrganizerCard);
}
registerCards();
connectSweetHome();
const customCards = ((window as unknown as { customCards?: Item[] }).customCards ??= []);
if (!customCards.some(card => card.type === "family-organizer-card")) {
  customCards.push({ type: "family-organizer-card", name: "Family Organizer", description: "Full Family Organizer experience as a dashboard card." });
}

declare global { interface HTMLElementTagNameMap { "family-organizer-panel": FamilyOrganizerPanel } }
