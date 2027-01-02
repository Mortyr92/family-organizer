"""The budget in Actual, read and changed with actualpy.

Everything here waits for a server and for a disk, so it runs outside the event loop. Nothing of Home Assistant is used.
Actual keeps the budget of a household in a small database. A working copy of it lives in a temporary folder; it is not
in the backups of Home Assistant, and can be thrown away at any time.
"""
from __future__ import annotations

from contextlib import closing, contextmanager
from datetime import date, datetime, timedelta
from decimal import Decimal
import hashlib
import json
from pathlib import Path
import shutil
import sqlite3
import ssl
import time
from urllib.parse import urlsplit
from uuid import uuid4

LIBRARY = "actualpy==0.23.0"
TIMEOUT = 45
# Banks often do not tell more than 90 days, so Actual does not ask for more either.
BANK_DAYS = 89
BANKS = {"enableBanking": "enablebanking", "goCardless": "gocardless"}


class BookError(Exception):
    """Something went wrong, and it is not clear what."""

    code = "actual_error"


class BookLoginError(BookError):
    code = "actual_login"


class BookAddressError(BookError):
    code = "actual_address"


class BookBudgetError(BookError):
    code = "actual_budget"


class BookGoneError(BookError):
    """What somebody wanted to change was removed in Actual in the meantime."""

    code = "actual_gone"


class BookExistsError(BookError):
    """Actual does not want two of the same name."""

    code = "actual_exists"


class BookLockedError(BookError):
    """The budget is encrypted with a password of its own."""

    code = "actual_locked"


class BookCertificateError(BookError):
    """A certificate that nobody vouches for, such as one that was made at home."""

    code = "actual_certificate"


def tidy_address(value: str) -> str:
    """'192.168.1.5:5006/' becomes 'https://192.168.1.5:5006'. Anything that is not a web address is refused."""
    value = value.strip()
    value = value if "://" in value else f"https://{value}"
    try:
        parts = urlsplit(value)
        port = f":{parts.port}" if parts.port else ""
    except ValueError as err:
        raise BookAddressError("Not an address") from err
    if parts.scheme not in ("http", "https") or not parts.hostname or parts.username or parts.password:
        raise BookAddressError("Not an address")
    host = f"[{parts.hostname}]" if ":" in parts.hostname else parts.hostname
    path = parts.path.rstrip("/")
    return f"{parts.scheme}://{host}{port}{path}"


def fetch_certificate(address: str) -> tuple[str, str]:
    """The certificate that the server shows, and its fingerprint."""
    parts = urlsplit(address)
    try:
        text = ssl.get_server_certificate((parts.hostname, parts.port or 443), timeout=10)
    except (OSError, ValueError) as err:
        raise BookAddressError("The server does not answer") from err
    return text, fingerprint(text)


def fingerprint(certificate: str) -> str:
    return hashlib.sha256(ssl.PEM_cert_to_DER_cert(certificate)).hexdigest()


def _trust(certificate: str | None):
    if not certificate:
        return True
    # Only this one certificate is good, whatever name is in it.
    context = ssl.create_default_context(cadata=certificate)
    context.check_hostname = False
    context.verify_flags |= ssl.VERIFY_X509_PARTIAL_CHAIN
    context.verify_flags &= ~ssl.VERIFY_X509_STRICT
    return context


@contextmanager
def _explained():
    """Turn whatever goes wrong into one of the reasons above."""
    import httpx
    from actual.exceptions import ActualDecryptionError, AuthorizationError, UnknownFileId

    try:
        yield
    except BookError:
        raise
    except AuthorizationError as err:
        if "Could not validate" in str(err):
            raise BookLoginError("Actual does not accept the password") from err
        raise BookError("Actual refused the login") from err
    except ActualDecryptionError as err:
        raise BookLockedError("The budget is encrypted") from err
    except UnknownFileId as err:
        raise BookBudgetError("The budget is not there any more") from err
    except httpx.HTTPStatusError as err:
        if err.response.status_code in (401, 403):
            raise BookLoginError("Actual asks to sign in again") from err
        if err.response.status_code == 404:
            raise BookAddressError("This is not Actual") from err
        raise BookError(f"Actual answered {err.response.status_code}") from err
    except httpx.TransportError as err:
        if "CERTIFICATE_VERIFY_FAILED" in str(err):
            raise BookCertificateError("The certificate is not known") from err
        raise BookAddressError("The server does not answer") from err
    except httpx.InvalidURL as err:
        raise BookAddressError("Not an address") from err
    except ValueError as err:
        # Another program answers on this address: what it says cannot be read.
        raise BookError("Actual gave an answer that cannot be read") from err


def sign_in(address: str, password: str, certificate: str | None = None) -> tuple[str, list[dict]]:
    """Trade the password for a key. The password itself is not kept. Also tells which budgets there are."""
    from actual.api import ActualServer

    with _explained():
        server = ActualServer(base_url=address, password=password, cert=_trust(certificate), timeout=TIMEOUT)
        try:
            files = server.list_user_files().data
            return server._token, [
                {"id": item.group_id, "name": item.name, "locked": bool(item.encrypt_key_id)}
                for item in files if not item.deleted and item.group_id
            ]
        finally:
            server._requests_session.close()


class Book:
    """One budget on one server."""

    def __init__(self, folder: Path, address: str, token: str, budget_id: str, certificate: str | None = None) -> None:
        self.folder, self.address, self.token = Path(folder), address, token
        self.budget_id, self.certificate = budget_id, certificate

    def forget(self) -> None:
        """Throw the working copy away. The next time it is fetched again."""
        shutil.rmtree(self.folder, ignore_errors=True)

    @contextmanager
    def _open(self):
        from actual import Actual

        self.folder.mkdir(mode=0o700, parents=True, exist_ok=True)
        with _explained(), Actual(
            base_url=self.address, token=self.token, file=self.budget_id, data_dir=self.folder,
            cert=_trust(self.certificate), timeout=TIMEOUT,
        ) as actual:
            yield actual

    def _run(self, work, fresh: bool):
        """Do something with the newest budget. A working copy that is in the way is fetched once more."""
        again = not fresh and (self.folder / "db.sqlite").is_file()
        if fresh:
            self.forget()
        try:
            with self._open() as actual:
                result = work(actual)
        except (BookLoginError, BookAddressError, BookCertificateError):
            self.forget()
            raise
        except Exception as err:
            # Half a change may be in the copy and not on the server.
            self.forget()
            if again and work is _nothing:
                return self._run(work, True)
            if isinstance(err, BookError):
                raise
            raise BookError(f"{type(err).__name__}: {err}") from err
        return result

    def read(self, fresh: bool = False) -> dict:
        """Everything that a page about money needs. Amounts are in cents."""
        self._run(_nothing, fresh)
        return read_database(self.folder / "db.sqlite")

    def set_category(self, ids: list[str], category_id: str | None, remember: bool) -> dict:
        """Put transactions in a category. With remember Actual does it by itself for the same payees from now on."""
        self._run(lambda actual: _set_category(actual, ids, category_id, remember), False)
        return read_database(self.folder / "db.sqlite")

    def set_budgets(self, month: str, amounts: dict[str, int]) -> dict:
        """What is planned in a month, per category."""
        self._run(lambda actual: _set_budgets(actual, month, amounts), False)
        return read_database(self.folder / "db.sqlite")

    def add_categories(self, group_id: str | None, group_name: str, names: list[str]) -> tuple[dict, list[str]]:
        """New categories, in a group that is there or in a new one. Also gives their ids."""
        ids = self._run(lambda actual: _add_categories(actual, group_id, group_name, names), False)
        return read_database(self.folder / "db.sqlite"), ids

    def fetch_bank(self, today: date) -> tuple[dict, list[dict]]:
        """Let Actual ask the bank what is new, and put it in the budget in the way Actual does it."""
        report = self._run(lambda actual: _fetch_bank(actual, today), True)
        return read_database(self.folder / "db.sqlite"), report


def _nothing(_actual) -> None:
    """Only bring the working copy up to date."""


# ---- Reading


def read_database(path: Path) -> dict:
    """Read the working copy, with the rules that the views in Actual have."""
    with closing(sqlite3.connect(f"{path.resolve().as_uri()}?mode=ro", uri=True)) as connection:
        connection.row_factory = sqlite3.Row

        def rows(query: str, *values) -> list[sqlite3.Row]:
            return connection.execute(query, values).fetchall()

        preferences = {row["id"]: row["value"] for row in rows("SELECT id, value FROM preferences")}
        tracking = preferences.get("budgetType") in ("report", "tracking")
        accounts = [
            {
                "id": row["id"], "name": row["name"] or "", "off_budget": bool(row["offbudget"]), "closed": bool(row["closed"]),
                "bank": row["account_sync_source"] if row["account_id"] else None, "synced": _moment(row["last_sync"]),
            }
            for row in rows(
                "SELECT id, name, offbudget, closed, account_id, account_sync_source, last_sync FROM accounts"
                " WHERE IFNULL(tombstone, 0) = 0 ORDER BY offbudget, sort_order, name"
            )
        ]
        groups = [
            {"id": row["id"], "name": row["name"] or "", "income": bool(row["is_income"]), "hidden": bool(row["hidden"])}
            for row in rows("SELECT * FROM category_groups WHERE IFNULL(tombstone, 0) = 0 ORDER BY is_income, sort_order, id")
        ]
        categories = [
            {"id": row["id"], "name": row["name"] or "", "group": row["cat_group"], "income": bool(row["is_income"]), "hidden": bool(row["hidden"])}
            for row in rows("SELECT * FROM categories WHERE IFNULL(tombstone, 0) = 0 ORDER BY sort_order, id")
        ]
        budgets = [
            {"month": _month(row["month"]), "category": row["category"], "amount": row["amount"] or 0, "carry": bool(row["carryover"])}
            for row in rows(f"SELECT month, category, amount, carryover FROM {'reflect_budgets' if tracking else 'zero_budgets'} WHERE month IS NOT NULL")
        ]
        held = {row["id"]: row["buffered"] or 0 for row in rows("SELECT id, buffered FROM zero_budget_months")}
        names = {item["id"]: item["name"] for item in accounts}
        transactions = [
            {
                "id": row["id"], "date": _day(row["date"]), "amount": row["amount"] or 0, "account": row["acct"], "category": row["category"],
                "payee": (names.get(row["transfer_acct"]) or "") if row["transfer_acct"] else row["payee"] or row["imported"] or "",
                "payee_id": row["payee_id"], "transfer": row["transfer_acct"] if row["transferred_id"] else None, "notes": row["notes"] or "",
                "start": bool(row["starting_balance_flag"]), "split": bool(row["isChild"]), "cleared": bool(row["cleared"]),
            }
            for row in rows(
                """
                SELECT t.id, t.date, t.amount, t.acct, c.id AS category, p.id AS payee_id, p.name AS payee, p.transfer_acct,
                    t.transferred_id, COALESCE(NULLIF(t.notes, ''), up.notes) AS notes, t.starting_balance_flag, t.isChild, t.cleared,
                    COALESCE(t.imported_description, up.imported_description) AS imported
                FROM transactions t
                LEFT JOIN transactions up ON t.isChild = 1 AND up.id = t.parent_id
                JOIN accounts a ON a.id = t.acct AND IFNULL(a.tombstone, 0) = 0
                LEFT JOIN category_mapping cm ON cm.id = t.category
                LEFT JOIN categories c ON c.id = cm.transferId AND IFNULL(c.tombstone, 0) = 0
                LEFT JOIN payee_mapping pm ON pm.id = COALESCE(t.description, up.description)
                LEFT JOIN payees p ON p.id = pm.targetId AND IFNULL(p.tombstone, 0) = 0
                WHERE t.date IS NOT NULL AND IFNULL(t.isParent, 0) = 0 AND IFNULL(t.tombstone, 0) = 0
                    AND (IFNULL(t.isChild, 0) = 0 OR (up.id IS NOT NULL AND IFNULL(up.tombstone, 0) = 0))
                ORDER BY t.date DESC, t.starting_balance_flag, t.sort_order DESC, t.id
                """
            )
        ]
    return {
        "tracking": tracking, "accounts": accounts, "groups": groups, "categories": categories, "budgets": budgets, "held": held,
        "transactions": transactions,
    }


def _day(value: int) -> str:
    return f"{value // 10000:04d}-{value // 100 % 100:02d}-{value % 100:02d}"


def _month(value: int) -> str:
    return f"{value // 100:04d}-{value % 100:02d}"


def _moment(value: str | None) -> str | None:
    """Actual keeps moments as a number of milliseconds in a text."""
    try:
        return datetime.fromtimestamp(int(value) / 1000).astimezone().isoformat(timespec="seconds") if value else None
    except (ValueError, OverflowError, OSError):
        return None


# ---- Changing


def _rows(session, table, *conditions) -> list:
    """What is in a table, without what was removed."""
    from sqlalchemy import func, select

    alive = (func.coalesce(table.tombstone, 0) == 0,) if hasattr(table, "tombstone") else ()
    return list(session.scalars(select(table).where(*alive, *conditions)).all())


def _set_category(actual, ids: list[str], category_id: str | None, remember: bool) -> None:
    from actual.database import Categories, Transactions

    session = actual.session
    if category_id is not None:
        category = session.get(Categories, category_id)
        if category is None or category.tombstone:
            raise BookGoneError("The category is not there any more")
    payees = {}
    for transaction_id in ids:
        transaction = session.get(Transactions, transaction_id)
        if transaction is None or transaction.tombstone or transaction.is_parent:
            raise BookGoneError("The transaction is not there any more")
        transaction.category_id = category_id
        payee = transaction.payee or (transaction.parent.payee if transaction.is_child and transaction.parent else None)
        # A transfer, or part of a receipt that was split, says nothing about the next time.
        if payee and not payee.transfer_acct and not transaction.is_child:
            payees[payee.id] = payee
    if remember and category_id is not None:
        for payee_id in payees:
            _remember(session, payee_id, category_id)
    actual.commit()


def _remember(session, payee_id: str, category_id: str) -> None:
    """The same rule as Actual makes itself when it learns a category, so it also shows up there under Rules."""
    from actual.database import Rules

    known = False
    for rule in _rows(session, Rules):
        try:
            conditions, actions = json.loads(rule.conditions or "[]"), json.loads(rule.actions or "[]")
        except ValueError:
            continue
        if (
            not rule.stage and len(conditions) == len(actions) == 1
            and (conditions[0].get("field"), conditions[0].get("op"), conditions[0].get("value")) == ("description", "is", payee_id)
            and actions[0].get("op", "set") == "set" and actions[0].get("field") == "category"
        ):
            known = True
            if actions[0].get("value") != category_id:
                rule.actions = json.dumps([{**actions[0], "value": category_id}])
    if not known:
        session.add(Rules(
            id=str(uuid4()), stage=None, conditions_op="and", tombstone=0,
            conditions=json.dumps([{"op": "is", "field": "description", "value": payee_id, "type": "id"}]),
            actions=json.dumps([{"op": "set", "field": "category", "value": category_id, "type": "id"}]),
        ))


def _set_budgets(actual, month: str, amounts: dict[str, int]) -> None:
    from actual.database import Categories
    from actual.queries import _get_budget_table

    session = actual.session
    table, number = _get_budget_table(session), int(month.replace("-", ""))
    for category_id, amount in amounts.items():
        category = session.get(Categories, category_id)
        if category is None or category.tombstone or (category.is_income and table.__tablename__ == "zero_budgets"):
            raise BookGoneError("The category is not there any more")
        found = next(iter(_rows(session, table, table.month == number, table.category_id == category_id)), None)
        if found is None:
            # Actual gives it this id too. So when two devices do this at the same time, it is still one budget.
            session.add(table(id=f"{number}-{category_id}", month=number, category_id=category_id, amount=amount))
        else:
            found.amount = amount
    actual.commit()


def _add_categories(actual, group_id: str | None, group_name: str, names: list[str]) -> list[str]:
    from actual.database import Categories, CategoryGroups, CategoryMapping

    session, step = actual.session, 16384
    groups = _rows(session, CategoryGroups)
    if group_id is None:
        if any((group.name or "").lower() == group_name.lower() for group in groups):
            raise BookExistsError("There is a group with this name already")
        group = CategoryGroups(id=str(uuid4()), name=group_name, is_income=0, hidden=False, tombstone=0, sort_order=max((value.sort_order or 0 for value in groups), default=0) + step)
        session.add(group)
    elif (group := next((value for value in groups if value.id == group_id), None)) is None:
        raise BookGoneError("The group is not there any more")
    categories = _rows(session, Categories)
    taken = {(value.name or "").lower() for value in categories if value.cat_group == group.id}
    last, ids = max((value.sort_order or 0 for value in categories), default=0), []
    for name in names:
        if name.lower() in taken:
            raise BookExistsError("There is a category with this name already")
        taken.add(name.lower())
        last += step
        category = Categories(id=str(uuid4()), name=name, cat_group=group.id, is_income=int(bool(group.is_income)), hidden=False, tombstone=0, sort_order=last)
        session.add(category)
        session.add(CategoryMapping(id=category.id, transfer_id=category.id))
        ids.append(category.id)
    actual.commit()
    return ids


# ---- New transactions from the bank


def _fetch_bank(actual, today: date) -> list[dict]:
    from actual.database import Accounts

    session, report = actual.session, []
    accounts = _rows(session, Accounts, Accounts.account_id.isnot(None))
    for account in accounts:
        if account.closed or not account.account_sync_source:
            continue
        entry = {"id": account.id, "name": account.name, "added": 0, "problem": None}
        report.append(entry)
        if account.account_sync_source not in BANKS:
            entry["problem"] = "unknown"
            continue
        try:
            entry["added"] = _fetch_account(actual, account, today)
        except BankProblem as err:
            entry["problem"] = err.code
            continue
        # Every account is finished before the next one begins.
        actual.commit()
    return report


class BankProblem(Exception):
    def __init__(self, code: str) -> None:
        super().__init__(code)
        self.code = code


def _fetch_account(actual, account, today: date) -> int:
    from actual.database import Transactions

    session = actual.session
    days = [row.date for row in _rows(session, Transactions, Transactions.acct == account.id, Transactions.date.isnot(None))]
    if not days:
        # The first time Actual also works out what was on the account before. That stays its own job.
        raise BankProblem("first")
    since = max(today - timedelta(days=BANK_DAYS), date.fromisoformat(_day(min(days))))
    found = _ask_bank(actual, account, since)
    incoming = _tidy(session, account.id, (found.get("transactions") or {}).get("all") or [])
    added = _put_in(actual, account, incoming)
    if isinstance(balance := found.get("startingBalance"), int):
        account.balance_current = balance
    account.last_sync, account.bank_sync_status = str(int(time.time() * 1000)), "ok"
    return added


def _ask_bank(actual, account, since: date) -> dict:
    """Ask by way of the server of Actual: that has the permission of the bank, and it stays there."""
    question = {"accountId": account.account_id, "startDate": since.isoformat()}
    if account.account_sync_source == "goCardless":
        question["requisitionId"] = account.bank.bank_id if account.bank else None
    answer = actual._requests_session.post(f"{BANKS[account.account_sync_source]}/transactions", json=question, timeout=90)
    answer.raise_for_status()
    found = answer.json().get("data") or {}
    if code := found.get("error_code"):
        kind = found.get("error_type")
        if code in ("ITEM_LOGIN_REQUIRED", "INVALID_ACCESS_TOKEN") or kind == "INVALID_ACCESS_TOKEN":
            raise BankProblem("login")
        raise BankProblem("limit" if "RATE_LIMIT" in f"{code} {kind}" else "failed")
    return found


def _tidy(session, account_id: str, found: list[dict]) -> list[dict]:
    """What the bank says, in the words of Actual, with the choices that were made there for this account."""
    from actual.database import Preferences

    chosen = {row.id: row.value for row in _rows(session, Preferences, Preferences.id.like(f"%{account_id}"))}

    def choice(name: str, default: str = "true") -> bool:
        return str(chosen.get(f"{name}-{account_id}") or default) == "true"

    if not choice("sync-import-transactions"):
        return []
    try:
        fields = json.loads(chosen.get(f"custom-sync-mappings-{account_id}") or "{}")
    except ValueError:
        fields = {}
    result = []
    for item in found:
        booked = bool(item.get("booked"))
        if not booked and not choice("sync-import-pending"):
            continue
        amount = int((Decimal(str(item["transactionAmount"]["amount"])) * 100).to_integral_value())
        names = fields.get("payment" if amount <= 0 else "deposit") or {}
        day = item.get(names.get("date", "date")) or item.get("date")
        payee = item.get(names.get("payee", "payeeName"))
        payee = str(item.get("payeeName") or "" if payee is None else payee)
        notes = item.get(names.get("notes", "notes"))
        result.append({
            "amount": amount, "day": date.fromisoformat(str(day)[:10]), "payee": payee, "cleared": booked,
            # A single # makes a label in Actual.
            "notes": str(notes).strip().replace("#", "##") if notes and choice("sync-import-notes") else None,
            "imported_id": f"{account_id}-{item['internalTransactionId']}"
            if booked and not item.get("transactionId") and item.get("internalTransactionId") else item.get("transactionId"),
            "again": choice("sync-reimport-deleted"), "dates": choice("sync-update-dates", "false"), "raw": json.dumps(item),
        })
    return result


def _put_in(actual, account, incoming: list[dict]) -> int:
    """Match with what is there, in the same three rounds as Actual, and add what is really new.

    First the number of the bank counts, then the same amount within a week for the same payee, and then only the same amount.
    """
    from actual.database import PayeeMapping, Payees, Transactions
    from actual.queries import create_payee, get_ruleset
    from sqlalchemy import select

    session = actual.session
    known = list(session.scalars(select(Transactions).where(Transactions.acct == account.id, Transactions.date.isnot(None))).all())
    alive = [row for row in known if not row.tombstone]
    payees = {}
    for payee in _rows(session, Payees):
        payees.setdefault((payee.name or "").lower(), payee)
    # Two payees that were merged in Actual count as one.
    merged = {row.id: row.target_id for row in _rows(session, PayeeMapping)}
    used: set[str] = set()
    for item in incoming:
        item["payee_row"] = payees.get(item["payee"].lower()) if item["payee"] else None
        item["match"] = next(
            (row for row in (alive if item["again"] else known) if row.financial_id == item["imported_id"]), None,
        ) if item["imported_id"] else None
        if item["match"] is not None:
            used.add(item["match"].id)
    for item in incoming:
        if item["match"] is None:
            near = [row for row in alive if (row.amount or 0) == item["amount"] and abs((row.get_date() - item["day"]).days) <= 7]
            item["near"] = sorted(near, key=lambda row: abs((row.get_date() - item["day"]).days))
    for same_payee in (True, False):
        for item in incoming:
            if item["match"] is None:
                wanted = item["payee_row"].id if item["payee_row"] is not None else None
                item["match"] = next(
                    (row for row in item["near"] if row.id not in used and (not same_payee or merged.get(row.payee_id, row.payee_id) == wanted)), None,
                )
                if item["match"] is not None:
                    used.add(item["match"].id)
    fresh, now = [], time.time() * 1000
    for item in incoming:
        if item["match"] is not None:
            _update(item["match"], item)
            continue
        if item["payee"] and item["payee_row"] is None:
            # Two new ones of the same payee are one payee.
            if (name := item["payee"].lower()) not in payees:
                payees[name] = create_payee(session, item["payee"])
            item["payee_row"] = payees[name]
        row = Transactions(
            id=str(uuid4()), acct=account.id, date=int(item["day"].strftime("%Y%m%d")), amount=item["amount"],
            payee_id=item["payee_row"].id if item["payee_row"] is not None else None, notes=item["notes"], financial_id=item["imported_id"],
            imported_description=item["payee"].strip(), cleared=int(item["cleared"]), reconciled=0, is_parent=0, is_child=0,
            starting_balance_flag=0, tombstone=0, raw_synced_data=item["raw"], sort_order=now - len(fresh) * 1024,
        )
        session.add(row)
        fresh.append(row)
    if fresh:
        session.flush()
        # Rules that only Actual itself understands are left out, and the transaction then has no category yet.
        get_ruleset(session, strict=False).run(fresh)
    return len(fresh)


def _update(row, item: dict) -> None:
    """Fill in what was not known. What somebody chose stays, and what was reconciled is not touched."""
    if row.reconciled:
        return
    wanted = {
        "financial_id": item["imported_id"] or None, "imported_description": item["payee"].strip() or None, "notes": row.notes or item["notes"],
        "payee_id": row.payee_id or (item["payee_row"].id if item["payee_row"] is not None else None),
        "cleared": int(bool(row.cleared) or item["cleared"]), "raw_synced_data": row.raw_synced_data or item["raw"],
    }
    if item["dates"]:
        wanted["date"] = int(item["day"].strftime("%Y%m%d"))
    for name, value in wanted.items():
        if getattr(row, name) != value:
            setattr(row, name, value)
