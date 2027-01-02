"""The table with prices of Statistics Netherlands (CBS): how to ask for it, and how to read the answer."""
from __future__ import annotations

import re

TABLE = "https://opendata.cbs.nl/ODataApi/OData/86141NED/TypedDataSet"
ALL = "T001112"
# The kinds that a category can follow. The names are in the page.
CODES = (
    ALL, "CPI010000", "CPI020000", "CPI030000", "CPI041000", "CPI043000", "CPI044000", "CPI045000", "CPI050000", "CPI060000", "CPI070000", "CPI072000", "CPI073000",
    "CPI080000", "CPI090000", "CPI093000", "CPI094000", "CPI098000", "CPI100000", "CPI111000", "CPI112000", "CPI121000", "CPI130000", "CPI131000", "CPI133000",
)
SINCE = "2015"
_PERIOD = re.compile(r"^(\d{4})MM(0[1-9]|1[0-2])$")


def question(codes: tuple[str, ...]) -> dict[str, str]:
    """A few kinds at a time, so the address stays short and the answer below the limit of CBS."""
    kinds = " or ".join(f"startswith(Bestedingscategorieen,'{code}')" for code in codes)
    return {"$select": "Bestedingscategorieen,Perioden,CPI_1", "$filter": f"({kinds}) and Perioden ge '{SINCE}'"}


def read_answer(answer: object) -> dict[str, dict[str, float]]:
    """The index per kind and month. The averages of a year are in the table too, and are left out."""
    result: dict[str, dict[str, float]] = {}
    for row in answer["value"]:
        code, period, value = str(row["Bestedingscategorieen"]).strip(), _PERIOD.match(str(row["Perioden"]).strip()), row["CPI_1"]
        if code in CODES and period and isinstance(value, int | float) and not isinstance(value, bool) and value > 0:
            result.setdefault(code, {})[f"{period[1]}-{period[2]}"] = value
    return result
