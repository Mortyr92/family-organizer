"""Recognise misspelled products, such as "jogurt" for yoghurt, without an AI."""
from __future__ import annotations

from collections.abc import Iterable
from difflib import SequenceMatcher
from functools import lru_cache
import re

from .offer_matching import LEADING_QUANTITY, product_words, stem, words

CUTOFF = 0.8
PRODUCTS = tuple("""
aardappel aardappelen appel appels banaan bananen peer peren sinaasappel sinaasappels mandarijn mandarijnen citroen limoen druif druiven
aardbei aardbeien framboos frambozen bramen bosbessen bessen kiwi mango ananas meloen watermeloen avocado granaatappel pruimen perzik nectarine
abrikozen kersen vijgen dadels tomaat tomaten cherrytomaten komkommer paprika sla ijsbergsla veldsla rucola spinazie andijvie boerenkool
broccoli bloemkool spruitjes witlof rodekool zuurkool kool wortel wortels wortelen ui uien bosui sjalotten knoflook prei courgette aubergine champignon
champignons paddenstoelen boon bonen sperziebonen snijbonen doperwten peultjes radijs biet bieten pompoen venkel asperge asperges selderij
knolselderij pastinaak gember basilicum peterselie koriander munt bieslook dille tijm rozemarijn taugé paksoi fruit groente soepgroente
brood broodjes bolletjes stokbrood afbakbroodjes croissant croissants krentenbol krentenbollen rozijnenbrood wraps tortilla pita naan beschuit
crackers knäckebröd ontbijtkoek cake taart oliebollen vlees gehakt kip kipfilet kippendij kipdijfilet drumsticks biefstuk rundvlees rundergehakt
varkensvlees varkenshaas karbonade speklap spek spekjes worst rookworst braadworst hamburger hamburgers shoarma ham salami cervelaat filet rosbief
gourmet vis zalm tonijn kabeljauw garnalen haring makreel mosselen vissticks vegaburger tofu tempeh falafel
melk karnemelk chocolademelk havermelk amandelmelk sojamelk yoghurt kwark vla skyr boter roomboter margarine kaas mozzarella feta parmezaan
brie camembert cheddar gouda geitenkaas roomkaas smeerkaas zuivelspread room slagroom kookroom ei eieren hummus tzatziki
pasta spaghetti penne macaroni tagliatelle lasagne lasagnebladen gnocchi rijst couscous quinoa bulgur mie noedels bloem meel suiker basterdsuiker
poedersuiker zout peper olie olijfolie zonnebloemolie azijn balsamico ketjap sojasaus sambal mayonaise ketchup mosterd saus pastasaus pesto passata
tomatenpuree tomatenblokjes bouillon bouillonblokjes kruiden komijn kaneel kerrie kurkuma paprikapoeder oregano kokosmelk linzen kikkererwten
kidneybonen mais olijven augurken kappertjes soep pindakaas hagelslag vlokken jam appelstroop honing stroop muesli cruesli granola havermout cornflakes
ontbijtgranen noten walnoten amandelen cashewnoten pistachenoten pinda pinda's rozijnen bakpoeder gist vanillesuiker maizena pannenkoeken
pannenkoekenmix appelmoes diepvriespizza ijs ijsjes ijsblokjes friet frites pizza kroket kroketten frikandel frikandellen bitterballen
water bronwater cola frisdrank limonade sap sinaasappelsap appelsap siroop bier wijn prosecco koffie koffiebonen koffiepads koffiecups koffiefilters
thee chocomel energydrank chips koek koekjes speculaas stroopwafel stroopwafels chocolade snoep drop popcorn borrelnootjes toastjes
toiletpapier wc-papier keukenpapier keukenrol vaatwastabletten vaatwasblokjes afwasmiddel wasmiddel wasverzachter waspoeder allesreiniger schoonmaakmiddel
schoonmaakazijn bleek ontstopper vuilniszakken aluminiumfolie bakpapier vershoudfolie diepvrieszakjes boterhamzakjes spons sponzen schuursponsjes
batterijen kaars kaarsen waxinelichtjes lampen servetten kattenvoer hondenvoer kattenbakvulling shampoo conditioner douchegel zeep handzeep tandpasta
tandenborstel tandenborstels mondwater deodorant scheermesjes scheerschuim luiers billendoekjes babyvoeding maandverband inlegkruisjes tampons
pleisters paracetamol zonnebrand wattenschijfjes wattenstaafjes zakdoekjes tissues bodylotion
""".split())
_SOUNDS = [(re.compile(pattern), sound) for pattern, sound in (
    (r"^ch", "sh"), (r"sj", "sh"), (r"sch", "sg"), (r"gh|ch", "g"), (r"ph", "f"), (r"th", "t"), (r"ij|ei", "y"), (r"(?<![aeiou])y(?=[aeiou])", "j"),
    (r"ou|au", "ou"), (r"ck|qu|q", "k"), (r"c(?=[eiy])", "s"), (r"c", "k"), (r"x", "ks"), (r"z", "s"), (r"v", "f"), (r"dt?$", "t"), (r"(.)\1+", r"\1"),
)]


@lru_cache(maxsize=20000)
def sound(word: str) -> str:
    """Roughly how a Dutch word sounds, so spelling mistakes disappear."""
    for pattern, value in _SOUNDS:
        word = pattern.sub(value, word)
    return word


class Vocabulary:
    """The words that Family Organizer knows: common products, those of the family, and the offers."""

    def __init__(self, family: Iterable[str] = (), offers: Iterable[str] = ()) -> None:
        # Spelled as a person would, by the word to compare with.
        self.products = {word: value for value in PRODUCTS for word in words(value) if len(word) > 1}
        for name in family:
            for word in product_words(name):
                self.products.setdefault(word, word)
        self._stems = {stem(word) for word in self.products}
        self._long = tuple(word for word in self.products if len(word) >= 4)
        self.offers = frozenset(word for word in offers if len(word) >= 4 and not any(char.isdigit() for char in word))

    def knows(self, word: str) -> bool:
        """Also knows a beginning (mayo) and a compound with a known product at the end (volkorenbrood)."""
        if len(word) < 4 or word in self.products or stem(word) in self._stems:
            return True
        return any(value.startswith(word) or (len(word) >= len(value) + 3 and word.endswith(value)) for value in self._long)

    def closest(self, word: str) -> str | None:
        # One other letter in a short word is often another product.
        best, score, heard = None, 0.9 if len(word) < 5 else CUTOFF, sound(word)
        for candidates, bonus in ((self.products.items(), 0.02), (((value, value) for value in self.offers), 0)):
            for candidate, spelled in candidates:
                other = sound(candidate)
                if len(candidate) < 3 or abs(len(candidate) - len(word)) > 3 or other[:1] != heard[:1]:
                    continue
                value = max(_likeness(heard, other, score - bonus), _likeness(word, candidate, score - bonus)) + bonus
                if value > score:
                    best, score = spelled, value
        return best

    def unknown(self, term: str) -> list[str]:
        """The words of an item that are not a known product."""
        return [word for word in product_words(term) if not self.knows(word)]

    def correct(self, term: str) -> str | None:
        """The item with its misspelled words corrected, or None when that did not work."""
        fixed = {}
        for word in self.unknown(term):
            # A word that shops use as well is not a spelling mistake.
            if word in self.offers or (better := self.closest(word)) is None:
                return None
            fixed[word] = better
        if not fixed:
            return None
        result = re.sub(r"[^\W_]+", lambda match: fixed.get("".join(words(match[0])), match[0]), term)
        return result if result != term else None


def _likeness(first: str, second: str, needed: float) -> float:
    matcher = SequenceMatcher(None, first, second, autojunk=False)
    return matcher.ratio() if matcher.real_quick_ratio() > needed and matcher.quick_ratio() > needed else 0


def rename(name: str, term: str) -> str:
    """Put another product in the name of an item; keeps a quantity in front and the first capital."""
    quantity = LEADING_QUANTITY.match(name)
    rest = name[quantity.end():] if quantity else name.lstrip()
    return (quantity[0] if quantity else "") + (term[:1].upper() + term[1:] if rest[:1].isupper() else term)
