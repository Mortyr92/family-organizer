"""Read what Albert Heijn knows about your own groceries, the way its app does.

There is no official way in: Albert Heijn can change or close this at any moment. Everything that is particular to
Albert Heijn is in this file. It only reads; ordering, changing or activating something is left out on purpose.
What is asked, and how, was learned from HA Appie (MIT, see licenses/HA-Appie.txt).
"""
from __future__ import annotations

import asyncio
from datetime import date, datetime, timedelta, timezone
import re
from typing import Any

import aiohttp

API = "https://api.ah.nl"
CLIENT_ID, CLIENT_VERSION = "appie-ios", "9.28"
LOGIN_URL = f"https://login.ah.nl/login?client_id={CLIENT_ID}&redirect_uri=appie://login-exit&response_type=code"
HEADERS = {
    "Content-Type": "application/json", "Accept": "application/json", "User-Agent": f"Appie/{CLIENT_VERSION} (iPhone; iOS 17)",
    "x-client-name": CLIENT_ID, "x-client-version": CLIENT_VERSION,
}
WEBSHOP = {"x-application": "AHWEBSHOP"}
TIMEOUT = aiohttp.ClientTimeout(total=30)
# A new key makes the old one useless, so an answer that is given up on costs a new login.
REFRESH_TIMEOUT = aiohttp.ClientTimeout(total=90)
PAGE = 100

RECEIPTS = (
    "query FetchPosReceipts($offset: Int!, $limit: Int!) { posReceiptsPage(pagination: {offset: $offset, limit: $limit}) "
    "{ posReceipts { id dateTime storeAddress { street houseNumber city } totalAmount { amount } } } }"
)
RECEIPT = (
    "query FetchReceipt($id: String!) { posReceiptDetails(id: $id) { id products { id quantity name price { amount } "
    "amount { amount } deposit { amount } weight { amount unit } } discounts { name amount { amount } } "
    "payments { method amount { amount } } } }"
)
_ORDERS = "{ orderFulfillments(status: CLOSED, size: 100) { result { orderId delivery { status method slot { date startTime } }%s } } }"
ORDERS = _ORDERS % " costOverview { aggregatedTotalPriceAfterDelivery { amount } aggregatedTotalBonusDiscount { amount } }"
# When Albert Heijn does not want to tell the costs in one go, they are asked per order.
ORDERS_PLAIN = _ORDERS % ""
ORDER_PRICE = "{ order(id: %d) { price { priceTotalPayable { amount } priceAfterDiscount { amount } } } }"


class AhError(Exception):
    """Something went wrong; the next time it may work."""


class AhLoginError(AhError):
    """Somebody has to sign in again."""


class AhBlockedError(AhError):
    """Albert Heijn does not want this now. Going on would only make it worse."""


def extract_code(value: str) -> str:
    """The code, from the code itself, the address it was in, or a piece of the network panel around it."""
    value = value.strip()
    if found := re.search(r"[?&]code=([A-Za-z0-9._~-]+)", value):
        return found.group(1)
    return value if re.fullmatch(r"[A-Za-z0-9._~-]+", value) else ""


def amount(value: Any) -> float | None:
    """{"amount": 1.23}, 1.23 or "1,23"."""
    if isinstance(value, dict):
        value = value.get("amount")
    if value is None or isinstance(value, bool):
        return None
    try:
        return round(float(str(value).replace(",", ".")), 2)
    except ValueError:
        return None


def _number(value: Any) -> int | None:
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def _dicts(value: Any) -> list[dict]:
    return [item for item in value if isinstance(item, dict)] if isinstance(value, list) else []


def _dict(value: Any) -> dict:
    return value if isinstance(value, dict) else {}


def moment(value: Any) -> datetime | None:
    """Albert Heijn writes the time of a receipt in UTC."""
    try:
        found = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None
    return found if found.tzinfo else found.replace(tzinfo=timezone.utc)


def product_title(product: dict) -> str:
    title, brand = str(product.get("title") or "").strip(), str(product.get("brand") or "").strip()
    return title if not brand or title.lower().startswith(brand.lower()) else f"{brand} {title}".strip()


# ---- What a purchase looks like for the rest of the program

def read_receipts(data: dict) -> list[dict]:
    """The receipts of one page, without what is on them."""
    result = []
    for row in _dicts(_dict(data.get("posReceiptsPage")).get("posReceipts")):
        when = moment(row.get("dateTime"))
        if not row.get("id") or when is None:
            continue
        address = _dict(row.get("storeAddress"))
        street = " ".join(str(address[key]) for key in ("street", "houseNumber") if address.get(key))
        result.append({
            "id": f"ah:{row['id']}", "source": "albert_heijn", "kind": "store", "at": when, "shop": "Albert Heijn",
            "place": ", ".join(value for value in (street, address.get("city")) if value), "total": amount(row.get("totalAmount")),
        })
    return result


def read_receipt(data: dict) -> dict | None:
    """What is on a receipt. Discounts are positive numbers that still have to be taken off."""
    found = data.get("posReceiptDetails")
    if not isinstance(found, dict):
        return None
    lines = []
    for item in _dicts(found.get("products")):
        price = amount(item.get("amount"))
        if price is None:
            continue
        try:
            quantity = float(item.get("quantity") or 1)
        except (TypeError, ValueError):
            quantity = 1
        line = {"name": str(item.get("name") or "").strip() or "?", "quantity": quantity, "amount": price}
        if (each := amount(item.get("price"))) is not None:
            line["price"] = each
        if deposit := amount(item.get("deposit")):
            line["deposit"] = deposit
        if (number := _number(item.get("id"))) and number > 0:
            line["pos_id"] = number
        weight = _dict(item.get("weight"))
        if amount(weight) and weight.get("unit"):
            line["weight"] = f"{weight['amount']} {weight['unit']}"
        lines.append(line)
    return {
        "lines": lines,
        "discounts": [
            {"name": str(item.get("name") or "").strip() or "Bonus", "amount": abs(value)}
            for item in _dicts(found.get("discounts")) if (value := amount(item.get("amount")))
        ],
        "payments": [
            {"method": str(item.get("method") or "").strip(), "amount": value}
            for item in _dicts(found.get("payments")) if (value := amount(item.get("amount"))) is not None
        ],
    }


def read_orders(data: dict, today: date) -> list[dict]:
    """Delivered and collected online orders."""
    result = []
    for row in _dicts(_dict(data.get("orderFulfillments")).get("result")):
        delivery, number = _dict(row.get("delivery")), _number(row.get("orderId"))
        slot, status = _dict(delivery.get("slot")), str(delivery.get("status") or "").upper()
        try:
            day = date.fromisoformat(str(slot.get("date")))
        except ValueError:
            continue
        if number is None or day > today or "CANCEL" in status:
            continue
        cost = _dict(row.get("costOverview"))
        result.append({
            "id": f"ah-order:{number}", "source": "albert_heijn", "kind": "online", "date": day.isoformat(),
            "time": str(slot.get("startTime") or "")[:5], "shop": "Albert Heijn", "place": "",
            "total": amount(cost.get("aggregatedTotalPriceAfterDelivery")), "discount": amount(cost.get("aggregatedTotalBonusDiscount")),
        })
    return result


def read_order(data: Any) -> dict | None:
    """What was in an order. The prices are those of the shop, before the bonus."""
    if not isinstance(data, dict) or not isinstance(data.get("groupedProductsInTaxonomy"), list):
        return None
    lines = []
    for group in _dicts(data["groupedProductsInTaxonomy"]):
        for item in _dicts(group.get("orderedProducts")):
            product = _dict(item.get("product"))
            quantity = _number(item.get("allocatedQuantity") if item.get("allocatedQuantity") is not None else item.get("quantity"))
            if not product.get("title") or not quantity:
                continue
            line = {
                "name": product_title(product), "quantity": quantity, "size": product.get("salesUnitSize") or "",
                "category": product.get("mainCategory") or group.get("taxonomyName") or "", "product_id": _number(product.get("webshopId")),
            }
            each = amount(product.get("currentPrice")) or amount(product.get("priceBeforeBonus"))
            if each is not None:
                line.update(price=each, amount=round(each * quantity, 2))
            lines.append(line)
    return {"lines": lines, "discounts": [], "payments": [], "estimated": True}


def read_list(data: Any) -> list[dict]:
    """The shopping list in the app of Albert Heijn."""
    result = []
    for item in _dicts(_dict(data).get("items")):
        product = _dict(_dict(item.get("productDetails")).get("product"))
        name = product_title(product) or item.get("description") or _dict(item.get("vagueTermDetails")).get("searchTermValue")
        if not name:
            continue
        result.append({
            "id": str(item.get("listItemId") or len(result)), "name": str(name).strip(), "quantity": _number(item.get("quantity")) or 1,
            "size": product.get("salesUnitSize") or "", "price": amount(product.get("currentPrice")) or amount(product.get("priceBeforeBonus")),
            "bonus": product.get("bonusMechanism") or "", "checked": item.get("strikedthrough") is True,
        })
    return result


def read_bonus(data: Any) -> list[dict]:
    """Offers of one kind: products, or groups of products."""
    result = []
    for entry in _dicts(_dict(data).get("bonusGroupOrProducts")):
        product, group = _dict(entry.get("product")), _dict(entry.get("bonusGroup"))
        found = product or group
        if not found:
            continue
        label = _dict(next(iter(_dicts(found.get("discountLabels"))), {})).get("defaultDescription")
        status = found.get("activationStatus") or entry.get("activationStatus")
        result.append({
            "name": product_title(product) if product else group.get("segmentDescription") or group.get("category") or "Bonus",
            "discount": found.get("bonusMechanism") or group.get("discountDescription") or label or "",
            "price": amount(product.get("currentPrice")) if product else amount(group.get("exampleForPrice")),
            "was": amount(product.get("priceBeforeBonus")) if product else amount(group.get("exampleFromPrice")),
            "start": found.get("bonusStartDate"), "end": found.get("bonusEndDate"),
            # Personal offers only count after they are switched on in the app.
            "active": status == "ACTIVATED" if status else None,
        })
    return result


def bonus_paths(data: Any, today: date) -> dict[str, str]:
    """Where the kinds of bonus of this week are."""
    result: dict[str, str] = {}
    for period in _dicts(_dict(data).get("periods")):
        if not str(period.get("bonusStartDate")) <= today.isoformat() <= str(period.get("bonusEndDate")):
            continue
        for tab in _dicts(period.get("tabs")):
            for item in _dicts(tab.get("urlMetadataList")):
                if item.get("bonusType") and item.get("url"):
                    result.setdefault(item["bonusType"], str(item["url"]).lstrip("/"))
    return result


class AhClient:
    """Asks for data with the key of the household, and renews that key in time."""

    def __init__(self, hass, session: aiohttp.ClientSession, tokens: dict, keep) -> None:
        self.hass, self._session, self._tokens, self._keep = hass, session, tokens, keep
        self._renewing: asyncio.Task | None = None

    @staticmethod
    async def _send(session, method: str, path: str, body: dict | None = None, headers: dict | None = None, timeout=TIMEOUT) -> tuple[int, Any]:
        try:
            async with session.request(
                method, f"{API}/{path}", json=body, headers={**HEADERS, **(headers or {})}, timeout=timeout, allow_redirects=False,
            ) as response:
                try:
                    return response.status, await response.json(content_type=None)
                except ValueError:
                    return response.status, None
        except (aiohttp.ClientError, TimeoutError) as err:
            raise AhError(f"No connection: {type(err).__name__}") from err

    @staticmethod
    def _read_tokens(data: Any, now: datetime, old: str = "") -> dict:
        data = _dict(data)
        if not data.get("access_token") or not (data.get("refresh_token") or old):
            raise AhError("Albert Heijn did not give a key")
        lasts = _number(data.get("expires_in")) or 0
        return {
            "access": data["access_token"], "refresh": data.get("refresh_token") or old,
            "until": (now + timedelta(seconds=lasts)).isoformat() if lasts else None,
        }

    @classmethod
    async def async_login(cls, session, code: str) -> dict:
        """Trade the code of the login page for a key. A code works once."""
        status, data = await cls._send(session, "POST", "mobile-auth/v1/auth/token", {"clientId": CLIENT_ID, "code": code})
        if status in (400, 401):
            raise AhLoginError("The code is too old or was used before")
        if status in (403, 429):
            raise AhBlockedError(f"Albert Heijn refused the login ({status})")
        if status != 200:
            raise AhError(f"Albert Heijn answered {status} to the login")
        return cls._read_tokens(data, datetime.now(timezone.utc))

    async def _async_renew(self) -> None:
        old = self._tokens["refresh"]
        status, data = await self._send(
            self._session, "POST", "mobile-auth/v1/auth/token/refresh", {"clientId": CLIENT_ID, "refreshToken": old}, timeout=REFRESH_TIMEOUT,
        )
        if status in (400, 401):
            raise AhLoginError("Albert Heijn ended the login")
        if status in (403, 429):
            raise AhBlockedError(f"Albert Heijn refused a new key ({status})")
        if status != 200:
            raise AhError(f"Albert Heijn answered {status} for a new key")
        self._tokens = self._read_tokens(data, datetime.now(timezone.utc), old)
        await self._keep(self._tokens)

    async def _async_key(self, refused: str | None = None) -> str:
        until = self._tokens.get("until")
        soon = datetime.now(timezone.utc) + timedelta(minutes=1)
        if self._tokens["access"] == refused or (until and datetime.fromisoformat(until) < soon):
            if self._renewing is None or self._renewing.done():
                self._renewing = self.hass.async_create_task(self._async_renew(), "family_organizer albert heijn key")
            # The new key has to be kept, also when nobody waits for it any more.
            await asyncio.shield(self._renewing)
        return self._tokens["access"]

    async def _ask(self, method: str, path: str, body: dict | None = None, headers: dict | None = None) -> Any:
        key = await self._async_key()
        for attempt in (0, 1):
            status, data = await self._send(self._session, method, path, body, {**(headers or {}), "Authorization": f"Bearer {key}"})
            if status != 401 or attempt:
                break
            key = await self._async_key(refused=key)
        if status == 401:
            raise AhLoginError("Albert Heijn does not accept the login")
        if status in (403, 429):
            raise AhBlockedError(f"Albert Heijn refused the question ({status})")
        if status != 200 or data is None:
            raise AhError(f"Albert Heijn answered {status}")
        return data

    async def _query(self, query: str, variables: dict | None = None) -> dict:
        data = _dict(await self._ask("POST", "graphql", {"query": query, "variables": variables or {}}))
        if data.get("errors") and not data.get("data"):
            first = _dict(next(iter(_dicts(data["errors"])), {}))
            raise AhError(str(first.get("message") or "Albert Heijn gave an error")[:200])
        return _dict(data.get("data"))

    async def async_receipts(self, offset: int) -> list[dict]:
        return read_receipts(await self._query(RECEIPTS, {"offset": offset, "limit": PAGE}))

    async def async_receipt(self, purchase_id: str) -> dict | None:
        return read_receipt(await self._query(RECEIPT, {"id": purchase_id.split(":", 1)[1]}))

    async def async_orders(self, today: date) -> list[dict]:
        try:
            return read_orders(await self._query(ORDERS), today)
        except (AhLoginError, AhBlockedError):
            raise
        except AhError:
            return read_orders(await self._query(ORDERS_PLAIN), today)

    async def async_order(self, purchase_id: str, with_total: bool) -> dict | None:
        number = int(purchase_id.split(":", 1)[1])
        found = read_order(await self._ask("GET", f"mobile-services/order/v1/{number}/details-grouped-by-taxonomy", headers=WEBSHOP))
        if found is not None and with_total:
            price = _dict(_dict((await self._query(ORDER_PRICE % number)).get("order")).get("price"))
            found["total"] = amount(price.get("priceTotalPayable")) or amount(price.get("priceAfterDiscount"))
        return found

    async def async_products(self, pos_ids: list[int]) -> dict[int, dict]:
        """Full names and kinds for the numbers on a receipt. Unknown numbers get an empty answer."""
        result: dict[int, dict] = {}
        # The numbers are whole numbers, so they can safely be a part of the question.
        converted = await self._query("query Convert { " + " ".join(f"p{number}: productConvertId(sourceId: {number})" for number in pos_ids) + " }")
        web = {number: found for number in pos_ids if (found := _number(converted.get(f"p{number}"))) and found > 0}
        products: dict = {}
        if web:
            products = await self._query("query Products { " + " ".join(
                f"p{number}: product(id: {number}) {{ id title brand salesUnitSize category }}" for number in sorted(set(web.values()))
            ) + " }")
        for number in pos_ids:
            product = _dict(products.get(f"p{web.get(number)}"))
            result[number] = {
                "name": product_title(product), "size": product.get("salesUnitSize") or "", "category": product.get("category") or "",
                "product_id": web[number],
            } if product.get("title") else {}
        return result

    async def async_list(self) -> list[dict]:
        return read_list(await self._ask("GET", "mobile-services/shoppinglist/v2/items"))

    async def async_bonus(self, today: date) -> dict[str, list[dict]]:
        """The personal offers, and offers on what was bought before."""
        paths = bonus_paths(await self._ask("GET", "mobile-services/bonuspage/v3/metadata", headers=WEBSHOP), today)
        result = {}
        for name, kind in (("personal", "PERSONAL"), ("bought", "PREVIOUSLY_BOUGHT")):
            # Only a path below the bonus page: the answer decides where the key of the household is sent.
            path = paths.get(kind, "")
            result[name] = read_bonus(await self._ask("GET", f"mobile-services/{path}", headers=WEBSHOP)) if path.startswith("bonuspage/") and ".." not in path else []
        return result
