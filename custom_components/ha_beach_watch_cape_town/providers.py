"""Provider client shared across reloads. Only shared or explicitly requested beach coordinates are sent to Open-Meteo."""

import asyncio
import json
import time
from datetime import UTC, datetime
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit

from aiohttp import ClientError

from .const import FIELDS, INTERVALS, URLS, VERSION
from .model import forecasts, notices, samples


class Down(Exception):
    def __init__(self, message, retry=None):
        super().__init__(message)
        self.retry = retry


def retry_delay(value):
    try:
        return max(900, int(value))
    except (TypeError, ValueError):
        try:
            return max(900, int(parsedate_to_datetime(value).timestamp() - time.time()))
        except (TypeError, ValueError, OverflowError, AttributeError):
            return 900


class Client:
    def __init__(self, session):
        self.session = session
        self.blocked = {}
        self.cache = {}
        self.locks = {}
        self.requests = {}
        self.lookups = {}
        self.pending = set()

    async def lookup(self, sites, site, uid):
        """One directory site, no subscriptions. Reuse the regular provider cache."""
        now = time.monotonic()
        if uid in self.pending:
            raise Down("A beach forecast is already loading.")
        self.lookups = {
            user: [t for t in times if now - t < 60]
            for user, times in self.lookups.items()
            if times and now - times[-1] < 60
        }
        recent = self.lookups.setdefault(uid, [])
        if len(recent) >= 6 or sum(map(len, self.lookups.values())) >= 18:
            raise Down("Please wait a minute before loading another forecast.")
        recent.append(now)
        self.pending.add(uid)
        try:
            kinds = ("air", "marine")
            results = await asyncio.gather(
                *(self.read(kind, sites, [site]) for kind in kinds), return_exceptions=True
            )
            data = {"site": site, "updated": {}}
            for kind, result in zip(kinds, results, strict=True):
                if isinstance(result, BaseException):
                    raise result
                series, stamp = result
                data[kind] = series[site]
                data["updated"][kind] = stamp.isoformat()
            return data
        finally:
            self.pending.discard(uid)

    async def read(self, kind, sites, selected):
        host = urlsplit(URLS[kind]).netloc
        key = (kind, tuple(selected) if kind in FIELDS else ())
        async with self.locks.setdefault(host, asyncio.Lock()):
            now = time.monotonic()
            if key in self.cache:
                expiry, value, stamp = self.cache[key]
                if expiry > now:
                    return value, stamp
            remaining = self.blocked.get(host, 0) - now
            if remaining > 0:
                raise Down("Provider cooling down", int(remaining) + 1)
            params = {}
            if kind in FIELDS:
                params = {
                    "latitude": ",".join(str(sites[k]["lat"]) for k in selected),
                    "longitude": ",".join(str(sites[k]["lon"]) for k in selected),
                    "hourly": ",".join(FIELDS[kind]),
                    "timezone": "Africa/Johannesburg",
                    "forecast_days": "7",
                    "past_days": "1",
                }
                if kind == "marine":
                    params["cell_selection"] = "sea"
                else:
                    params["daily"] = "sunrise,sunset"
            self.requests[kind] = self.requests.get(kind, 0) + 1
            try:
                async with (
                    asyncio.timeout(24),
                    self.session.get(
                        URLS[kind],
                        params=params,
                        headers={
                            "User-Agent": f"Beach-Watch-Cape-Town/{VERSION} (+https://github.com/skstussy/ha-beach-watch-cape-town)"
                        },
                    ) as response,
                ):
                    if response.status in (429, 503):
                        delay = retry_delay(response.headers.get("Retry-After"))
                        self.blocked[host] = time.monotonic() + delay
                        raise Down(f"HTTP {response.status} · Backing off", delay)
                    if response.status != 200:
                        raise Down(f"HTTP {response.status}")
                    raw = await response.text()
                stamp = datetime.now(UTC)
                if kind == "alerts":
                    value = notices(raw, sites)
                elif kind == "quality":
                    value = samples(json.loads(raw), sites)
                else:
                    value = forecasts(json.loads(raw), kind, selected, stamp)
            except (TimeoutError, ClientError) as e:
                raise Down("Connection unavailable") from e
            except (
                ValueError,
                TypeError,
                KeyError,
                IndexError,
                AttributeError,
                OverflowError,
            ) as e:
                raise Down("Unexpected provider data") from e
            self.cache = {k: v for k, v in self.cache.items() if v[0] > now}
            self.cache[key] = (now + INTERVALS[kind][0] * 60 - 2, value, stamp)
            return value, stamp
