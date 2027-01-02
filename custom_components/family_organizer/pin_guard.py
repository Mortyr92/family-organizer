"""Slow down guessing of family PINs."""
from __future__ import annotations

import hashlib
import hmac
import math
import secrets
import time

FREE_ATTEMPTS = 5
FIRST_LOCK_SECONDS = 60
MAX_LOCK_SECONDS = 3600


class PinGuard:
    """Count wrong PINs per Home Assistant user and family member.

    After five wrong attempts every next one doubles the waiting time, up to an
    hour. Counting per user keeps a child from locking a parent's own device out.
    """

    def __init__(self, clock=time.monotonic) -> None:
        self._clock = clock
        self._attempts: dict[tuple, tuple[int, float]] = {}

    def wait_seconds(self, key: tuple) -> int:
        _, until = self._attempts.get(key, (0, 0.0))
        return max(0, math.ceil(until - self._clock()))

    def start_attempt(self, key: tuple) -> None:
        """Count the attempt before checking it, so parallel guesses count too."""
        count = self._attempts.get(key, (0, 0.0))[0] + 1
        until = 0.0
        if count >= FREE_ATTEMPTS:
            until = self._clock() + min(
                MAX_LOCK_SECONDS, FIRST_LOCK_SECONDS * 2 ** min(count - FREE_ATTEMPTS, 10)
            )
        self._attempts[key] = (count, until)

    def succeeded(self, key: tuple) -> None:
        self._attempts.pop(key, None)


def hash_pin(pin: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", pin.encode("utf-8"), salt, 120_000)
    return f"{salt.hex()}${digest.hex()}"


def verify_pin(pin_hash: str, pin: str) -> bool:
    try:
        salt_hex, digest_hex = pin_hash.split("$", 1)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(digest_hex)
    except ValueError:
        return False
    actual = hashlib.pbkdf2_hmac("sha256", pin.encode("utf-8"), salt, 120_000)
    return hmac.compare_digest(actual, expected)
