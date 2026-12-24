import type { Item } from "./helpers";

/** Shop aisles in the order of a usual walk through a supermarket: [id, English, Dutch, words in product names]. */
const AISLES: [string, string, string, string][] = [
  ["produce", "Fruit & vegetables", "Groente & fruit", "aardappel appel banaan peer sinaasappel mandarijn citroen limoen druif druiven aardbei aardbeien framboos frambozen bes bessen kiwi mango ananas meloen avocado tomaat tomaten komkommer paprika sla ijsbergsla spinazie andijvie boerenkool broccoli bloemkool kool wortel wortels wortelen peen ui uien knoflook prei courgette aubergine champignon champignons paddenstoel paddenstoelen boon bonen sperziebonen snijbonen radijs biet bieten pompoen venkel asperge asperges gember basilicum peterselie koriander munt bieslook tijm rozemarijn taugé fruit groente potato potatoes apple apples banana bananas pear pears orange oranges lemon lemons lime limes grape grapes strawberry strawberries raspberry blueberries tomato tomatoes cucumber pepper lettuce spinach kale cabbage carrot carrots onion onions garlic leek zucchini eggplant mushroom mushrooms beans beet pumpkin ginger basil parsley cilantro mint"],
  ["bakery", "Bread & bakery", "Brood & bakkerij", "brood broodjes bolletjes stokbrood croissant croissants krentenbol krentenbollen wrap wraps tortilla tortillas pita naan beschuit cracker crackers knäckebröd ontbijtkoek cake taart bread buns baguette rolls bagel bagels"],
  ["meat", "Meat & fish", "Vlees & vis", "vlees gehakt kip kipfilet kippendij kipdijfilet biefstuk rundvlees rundergehakt varkensvlees speklap spek spekjes worst rookworst braadworst hamburger hamburgers shoarma ham salami rosbief filet vis zalm tonijnsteak kabeljauw garnaal garnalen haring makreel mosselen vega vegaburger tofu tempeh meat beef pork chicken bacon sausage sausages mince fish salmon cod shrimp turkey"],
  ["dairy", "Dairy & eggs", "Zuivel & eieren", "melk karnemelk havermelk amandelmelk sojamelk yoghurt kwark vla skyr boter roomboter margarine kaas mozzarella feta parmezaan brie geitenkaas roomkaas zuivelspread room slagroom kookroom creme crème ei eieren milk yogurt butter cheese cream egg eggs"],
  ["pantry", "Pantry", "Houdbaar", "pasta spaghetti penne macaroni lasagne lasagnebladen rijst couscous quinoa bulgur mie noedels noodles bloem meel suiker basterdsuiker zout peper olie olijfolie zonnebloemolie azijn ketjap sojasaus mayonaise ketchup mosterd saus pastasaus passata tomatenpuree tomatenblokjes bouillon bouillonblokje bouillonblokjes kruiden komijn kaneel kerrie paprikapoeder kokosmelk linzen kikkererwten mais tonijn soep pindakaas hagelslag jam honing stroop muesli cruesli havermout cornflakes ontbijtgranen noten walnoten amandelen rozijnen bakpoeder gist vanillesuiker maizena rice flour sugar salt oil vinegar sauce mustard stock broth spices cumin cinnamon curry lentils chickpeas corn tuna soup peanut honey oats cereal nuts almonds raisins yeast"],
  ["frozen", "Frozen", "Diepvries", "diepvries diepvriespizza ijs ijsjes ijsblokjes friet frites patat pizza vissticks kroket kroketten frikandel frikandellen frozen fries icecream"],
  ["drinks", "Drinks", "Dranken", "water spa cola frisdrank limonade sap sinaasappelsap appelsap siroop bier wijn koffie koffiebonen koffiepads koffiecups thee chocomel ice-tea juice soda beer wine coffee tea lemonade"],
  ["snacks", "Snacks & sweets", "Snacks & snoep", "chips koek koekjes koekje stroopwafel stroopwafels chocolade snoep drop popcorn borrelnootjes toastjes reep repen cookies cookie chocolate candy crisps"],
  ["household", "Household", "Huishouden", "wc-papier toiletpapier keukenpapier keukenrol vaatwastabletten vaatwasblokjes afwasmiddel wasmiddel wasverzachter allesreiniger schoonmaakmiddel bleek vuilniszakken vuilniszak aluminiumfolie bakpapier vershoudfolie spons sponzen batterijen kaarsen lamp servetten kattenvoer hondenvoer kattenbak kattenbakvulling toilet detergent foil sponge batteries candles napkins"],
  ["care", "Care & health", "Verzorging", "shampoo conditioner douchegel zeep handzeep tandpasta tandenborstel tandenborstels deodorant scheermesjes luiers billendoekjes maandverband tampons pleisters paracetamol zonnebrand wattenschijfjes zakdoekjes soap toothpaste toothbrush diapers wipes razors sunscreen tissues"],
];
export const OTHER_AISLE = "other";
export const aisleIds = [...AISLES.map(([id]) => id), OTHER_AISLE];
const words = new Map(AISLES.flatMap(([id, , , list]) => list.split(" ").map(word => [word, id] as const)));
/** Long words may also end a compound, such as "volkorenbrood" or "roerbakgroente". */
const endings = [...words].filter(([word]) => word.length >= 4).sort((a, b) => b[0].length - a[0].length);

export function aisleName(id: string, dutch: boolean) {
  const aisle = AISLES.find(value => value[0] === id);
  return aisle ? aisle[dutch ? 2 : 1] : dutch ? "Overig" : "Other";
}
/** Aisle of an item: chosen for the item, remembered for its name, or guessed from the name. */
export function aisleOf(item: Item, memory: Record<string, string> = {}): string {
  const name = String(item.name || "").trim().toLowerCase();
  const chosen = item.aisle || memory[name];
  if (chosen && aisleIds.includes(chosen)) return chosen;
  const parts = name.split(/[\s,()/+&]+/).filter(Boolean);
  // The product is usually the last word: "rode ui", "halfvolle melk". Look at whole words first.
  for (const part of [name.replaceAll(" ", "-"), ...[...parts].reverse()]) if (words.has(part)) return words.get(part)!;
  for (const part of [...parts].reverse()) {
    const match = endings.find(([word]) => part.endsWith(word));
    if (match) return match[1];
  }
  return OTHER_AISLE;
}
/** Group items by aisle in walking order; items keep their order within an aisle. */
export function byAisle(items: Item[], memory: Record<string, string> = {}) {
  return aisleIds.map(id => ({ id, items: items.filter(item => aisleOf(item, memory) === id) })).filter(group => group.items.length);
}
