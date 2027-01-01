"""A small Albert Heijn for the tests, with made up receipts in the shape that the real one answers."""
import re

from aiohttp import web


def money(value):
    return None if value is None else {"amount": value}


class FakeAh:
    def __init__(self) -> None:
        self.code, self.access, self.refresh, self.number = "good-code", None, None, 0
        self.lasts, self.refuse, self.asked, self.broken = 604800, 0, [], set()
        self.receipts: list[dict] = []
        self.orders: list[dict] = []
        self.costs = True
        # Number on the receipt -> number in the shop and the product.
        self.products = {
            11: (111, {"title": "Vaatwaszout", "brand": "AH", "salesUnitSize": "2 kg", "category": "Huishouden/Vaatwas"}),
            12: (112, {"title": "AH Halfvolle melk", "brand": "AH", "salesUnitSize": "1 l", "category": "Zuivel, eieren/Melk"}),
            13: (113, {"title": "Hertog Jan Pils", "brand": "Hertog Jan", "salesUnitSize": "24 x 0,3 l", "category": "Bier, wijn, aperitieven/Bier"}),
        }

    def add(self, number, when, lines, discounts=(), total=None, payments=None):
        """Lines are (number, short name, quantity, amount, deposit)."""
        paid = total if total is not None else round(sum(line[3] + (line[4] if len(line) > 4 else 0) for line in lines) - sum(value for _, value in discounts), 2)
        self.receipts.insert(0, {
            "id": str(number), "dateTime": when, "total": paid,
            "details": {
                "id": str(number),
                "products": [{
                    "id": line[0], "quantity": line[2], "name": line[1], "price": money(round(line[3] / line[2], 2)), "amount": money(line[3]),
                    "deposit": money(line[4] if len(line) > 4 else None), "weight": None,
                } for line in lines],
                "discounts": [{"name": name, "amount": money(-value)} for name, value in discounts],
                "payments": payments or [{"method": "PINNEN", "amount": money(paid)}],
            },
        })

    def key(self):
        self.number += 1
        self.access, self.refresh = f"access-{self.number}", f"refresh-{self.number}"
        return web.json_response({"access_token": self.access, "refresh_token": self.refresh, "expires_in": self.lasts})

    async def token(self, request):
        body = await request.json()
        self.asked.append("login")
        if body.get("code") != self.code:
            return web.json_response({"code": "invalid"}, status=400)
        self.code = None  # A code works once.
        return self.key()

    async def renew(self, request):
        self.asked.append("renew")
        if self.refuse:
            return web.json_response({}, status=self.refuse)
        if (await request.json()).get("refreshToken") != self.refresh:
            return web.json_response({}, status=401)
        return self.key()

    def check(self, request):
        if self.refuse:
            raise {403: web.HTTPForbidden, 503: web.HTTPServiceUnavailable}[self.refuse]()
        if request.headers.get("Authorization") != f"Bearer {self.access}":
            raise web.HTTPUnauthorized()

    async def graphql(self, request):
        self.check(request)
        body = await request.json()
        query, values = body["query"], body.get("variables") or {}
        assert "mutation" not in query
        if "posReceiptsPage" in query:
            self.asked.append(f"receipts {values['offset']}")
            page = self.receipts[values["offset"]:values["offset"] + values["limit"]]
            return web.json_response({"data": {"posReceiptsPage": {"posReceipts": [{
                "id": item["id"], "dateTime": item["dateTime"], "totalAmount": money(item["total"]),
                "storeAddress": {"street": "Dorpsstraat", "houseNumber": "1", "city": "Voorbeeld"},
            } for item in page]}}})
        if "posReceiptDetails" in query:
            self.asked.append(f"receipt {values['id']}")
            if values["id"] in self.broken:
                return web.json_response({"errors": [{"message": "broken"}], "data": None})
            return web.json_response({"data": {"posReceiptDetails": next(item["details"] for item in self.receipts if item["id"] == values["id"])}})
        if "orderFulfillments" in query:
            self.asked.append("orders")
            if "costOverview" in query and not self.costs:
                return web.json_response({"errors": [{"message": "Cannot query field"}]}, status=400)
            return web.json_response({"data": {"orderFulfillments": {"result": [{
                "orderId": item["id"], "delivery": {"status": item.get("status", "DELIVERED"), "slot": {"date": item["date"], "startTime": "18:00:00"}},
                **({"costOverview": {"aggregatedTotalPriceAfterDelivery": money(item["total"]), "aggregatedTotalBonusDiscount": money(1.5)}} if "costOverview" in query else {}),
            } for item in self.orders]}}})
        if "priceTotalPayable" in query:
            return web.json_response({"data": {"order": {"price": {"priceTotalPayable": money(33.3)}}}})
        if "productConvertId" in query:
            self.asked.append("names")
            numbers = [int(value) for value in re.findall(r"sourceId: (\d+)", query)]
            return web.json_response({"data": {f"p{number}": self.products.get(number, (-1,))[0] for number in numbers}})
        if "product(id:" in query:
            known = dict(self.products.values())
            return web.json_response({"data": {f"p{number}": known.get(int(number)) for number in re.findall(r"product\(id: (\d+)", query)}})
        raise web.HTTPBadRequest()

    async def order(self, request):
        self.check(request)
        self.asked.append(f"order {request.match_info['number']}")
        return web.json_response({"orderId": 1, "address": {"street": "Geheim"}, "groupedProductsInTaxonomy": [{"taxonomyName": "Groente, aardappelen", "orderedProducts": [
            {"amount": 2, "quantity": 2, "allocatedQuantity": 2, "product": {"webshopId": 5, "title": "Komkommer", "brand": "AH", "salesUnitSize": "per stuk", "currentPrice": 0.89, "mainCategory": "Groente, aardappelen"}},
            {"amount": 1, "quantity": 1, "allocatedQuantity": 0, "product": {"webshopId": 6, "title": "Niet geleverd"}},
        ]}]})

    async def shopping(self, request):
        self.check(request)
        self.asked.append("list")
        return web.json_response({"items": [
            {"listItemId": 1, "quantity": 2, "strikedthrough": False, "productDetails": {"product": {"webshopId": 7, "title": "AH Bananen", "brand": "AH", "salesUnitSize": "1 kg", "priceBeforeBonus": 1.99}}},
            {"listItemId": 2, "quantity": 1, "description": "taart voor oma"},
            {"listItemId": 3, "quantity": 1, "vagueTermDetails": {"searchTermValue": "kaas"}, "strikedthrough": True},
        ]})

    async def bonus(self, request):
        self.check(request)
        kind = request.match_info["kind"]
        self.asked.append(f"bonus {kind}")
        if kind == "metadata":
            tabs = [{"urlMetadataList": [{"bonusType": "PERSONAL", "url": "/bonuspage/v3/personal"}, {"bonusType": "PREVIOUSLY_BOUGHT", "url": "https://evil.example/bonuspage/v3/bought"}]}]
            return web.json_response({"periods": [{"bonusStartDate": "2020-01-01", "bonusEndDate": "2099-01-01", "tabs": tabs}]})
        return web.json_response({"bonusGroupOrProducts": [
            {"product": {"webshopId": 1, "title": "Koffie", "brand": "Perla", "currentPrice": 4.99, "priceBeforeBonus": 6.99, "bonusMechanism": "VOOR 4.99", "activationStatus": "ACTIVATABLE", "bonusEndDate": "2099-01-01"}},
            {"bonusGroup": {"segmentDescription": "Alle AH kaas", "discountDescription": "2e halve prijs", "exampleForPrice": 3, "exampleFromPrice": 4}},
        ]})

    def app(self):
        app = web.Application()
        app.router.add_post("/mobile-auth/v1/auth/token", self.token)
        app.router.add_post("/mobile-auth/v1/auth/token/refresh", self.renew)
        app.router.add_post("/graphql", self.graphql)
        app.router.add_get("/mobile-services/order/v1/{number}/details-grouped-by-taxonomy", self.order)
        app.router.add_get("/mobile-services/shoppinglist/v2/items", self.shopping)
        app.router.add_get("/mobile-services/bonuspage/v3/{kind}", self.bonus)
        return app
