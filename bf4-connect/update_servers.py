"""Fetch and normalize public Battlefield 4 PS4 server metadata. No account credentials."""
import json
import os
from pathlib import Path
import time
import urllib.parse
import urllib.request
import urllib.error

URL = "https://api.gametools.network/bf4/servers/"
REGIONS = ("all", "nam", "eu", "asia", "sam", "au", "oc")
TARGET = Path(__file__).with_name("servers.json")
MAX_BYTES = 4 * 1024 * 1024

def txt(row, *keys):
    for key in keys:
        value = row.get(key)
        if isinstance(value, str) and value.strip():
            return "".join(c if ord(c) >= 32 and ord(c) != 127 else " " for c in value).strip()[:240]
    return ""

def number(row, *keys):
    for key in keys:
        value = row.get(key)
        if isinstance(value, bool):
            continue
        if isinstance(value, int) or (isinstance(value, str) and value.isascii() and value.isdigit() and len(value) <= 8):
            return int(value)
    return -1

def normalize(payload):
    if not isinstance(payload, dict) or not isinstance(payload.get("servers"), list):
        raise ValueError("Unexpected upstream response schema")
    result = {}
    rejected = {"not_object": 0, "platform": 0, "link_platform": 0, "missing_fields": 0}
    rows = payload["servers"]
    keys = sorted({k for row in rows[:10] if isinstance(row, dict) for k in row})[:60]
    print(f"Upstream records={len(rows)}; sample field names={json.dumps(keys, ensure_ascii=True)}", flush=True)
    for row in rows:
        if not isinstance(row, dict):
            rejected["not_object"] += 1
            continue
        platform = txt(row, "platform").lower()
        if platform and platform not in ("ps4", "playstation4", "playstation 4"):
            rejected["platform"] += 1
            continue
        link = txt(row, "serverLink")
        if link and "/servers/show/" in link.lower() and "/servers/show/ps4/" not in link.lower():
            rejected["link_platform"] += 1
            continue
        name = txt(row, "prefix", "serverName", "name", "server")
        ident = link or txt(row, "serverId", "guid", "gameId", "gameid")
        region = txt(row, "region")
        map_name = txt(row, "currentMap", "map", "mapName")
        mode = txt(row, "mode", "gameMode", "gamemode")
        players = number(row, "playerAmount", "players", "currentPlayers")
        capacity = number(row, "maxPlayerAmount", "maxPlayers", "capacity")
        if players < 0 or capacity < 1:
            parts = txt(row, "serverInfo").split("/")
            if len(parts) == 2 and all(p.strip().isascii() and p.strip().isdigit() and len(p.strip()) < 9 for p in parts):
                a, b = map(int, parts)
                if (players < 0 or players == a) and (capacity < 1 or capacity == b):
                    players, capacity = a, b
        if not 0 <= players <= capacity <= 256 or capacity < 1:
            players = capacity = -1
        if not name or not (ident or map_name or mode or players >= 0):
            rejected["missing_fields"] += 1
            continue
        ident = ident or (name + "|" + region)[:240]
        kind = txt(row, "serverType")
        if kind.lower() not in ("official", "ranked", "unranked", "private"):
            kind = "Unknown"
        else:
            kind = kind.capitalize()
        result[ident] = {"id": ident, "name": name, "platform": "ps4",
                         "map": map_name, "mode": mode, "region": region,
                         "type": kind, "players": players, "capacity": capacity}
    print(f"Accepted={len(result)}; rejected={rejected}", flush=True)
    if not result:
        raise ValueError("No valid PS4 records; existing feed preserved")
    return sorted(result.values(), key=lambda s: (-s["players"], s["id"]))[:150]

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def fetch_region(region):
    params = urllib.parse.urlencode({"name": "", "platform": "ps4", "limit": 100, "region": region})
    req = urllib.request.Request(URL + "?" + params, headers={"Accept": "application/json", "User-Agent": "BF4ConnectFeed/1.1"})
    with urllib.request.build_opener(NoRedirect()).open(req, timeout=12) as response:
        raw = response.read(MAX_BYTES + 1)
        print(f"Region={region}; HTTP={response.status}; bytes={len(raw)}", flush=True)
    if len(raw) > MAX_BYTES:
        raise ValueError("Response too large")
    return normalize(json.loads(raw))

def main():
    collected = {}
    for region in REGIONS:
        try:
            rows = fetch_region(region)
        except urllib.error.HTTPError as exc:
            print(f"Region={region}; HTTP error={exc.code}", flush=True)
            if exc.code in (401, 403, 429):
                raise SystemExit("Provider denied or rate-limited request; existing feed preserved")
            continue
        except (ValueError, OSError) as exc:
            print(f"Region={region}; {type(exc).__name__}: {str(exc)[:200]}", flush=True)
            continue
        for row in rows:
            collected[row["id"]] = row
        if region == "all":
            break
    if not collected:
        raise SystemExit("No valid PS4 records from any documented region; existing feed preserved")
    servers = sorted(collected.values(), key=lambda row: (-row["players"], row["id"]))[:150]
    feed = {"schema": 1, "platform": "ps4", "source": "GameTools",
            "generated_at": int(time.time()), "status": "ready", "servers": servers}
    tmp = TARGET.with_suffix(".tmp")
    tmp.write_text(json.dumps(feed, ensure_ascii=True, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, TARGET)
    print(f"Published {len(servers)} PS4 records locally; commit the feed to publish it.")

if __name__ == "__main__":
    main()
