"""Build a static feed from explicitly approved notes and public sources."""
import datetime as dt
import html
import json
import os
import re
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / "blog/sources.json").read_text())
MAX_BYTES = 8 * 1024 * 1024
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "AztecModdingPublicBlog/2.0", "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=12) as response:
        data = response.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError("Response too large")
    return data

def iso_date(value):
    value = dt.datetime.fromisoformat(value.replace("Z", "+00:00"))
    if value.tzinfo is None:
        raise ValueError("Date requires timezone")
    return value.astimezone(dt.timezone.utc).isoformat().replace("+00:00", "Z")

def safe_url(value, hosts):
    p = urllib.parse.urlsplit(value)
    if p.scheme != "https" or p.hostname not in hosts or p.username or p.password:
        raise ValueError("Invalid public URL")
    return value

def post(id, source, date, title, summary, url):
    if not id or not isinstance(title, str) or not title.strip():
        raise ValueError("Missing post identity")
    return dict(id=id, source=source, date=iso_date(date), title=title.strip()[:240], summary=str(summary or "")[:1200], url=url)

def approved():
    items = json.loads((ROOT / "blog/posts.json").read_text())
    result = []
    for p in items:
        if p.get("source") not in ("development", "facebook", "youtube"):
            raise ValueError("Manual posts must be development, facebook or youtube")
        url = p.get("url", "")
        if url:
            safe_url(url, {"github.com", "www.youtube.com", "www.facebook.com"})
        if p["source"] == "facebook" and not url.startswith(CONFIG["facebook_group"].rstrip("/") + "/"):
            raise ValueError("Facebook posts must link to the configured group")
        if p["source"] == "youtube" and not re.fullmatch(r"https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]{11}", url):
            raise ValueError("Manual YouTube posts require a public video URL")
        result.append(post(p["id"],p["source"],p["date"],p["title"],p.get("summary",""),url))
    return result

def releases(repo):
    if not re.fullmatch(r"aztecyt2022/[A-Za-z0-9_.-]+", repo):
        raise ValueError("Unexpected release repository")
    data = json.loads(fetch("https://api.github.com/repos/" + repo + "/releases?per_page=15"))
    if not isinstance(data, list):
        raise ValueError("Invalid releases")
    result = []
    for r in data:
        if r.get("draft") or not r.get("published_at"):
            continue
        tag = r.get("tag_name", "")
        if repo.endswith("/AZTCGW") and not tag.lower().startswith(("r3d-loader-v","bo1-mp-v","bo1-zm-v","bo2-mp-v","bo2-zm-v","orbiz-v","fan-v","website-v")):
            continue
        url = safe_url(r["html_url"], {"github.com"})
        if not url.startswith("https://github.com/" + repo + "/releases/"):
            continue
        label = "Pre-release" if r.get("prerelease") else "Public release"
        result.append(post("gh-"+str(r["id"]), "github", r["published_at"], repo.split("/")[1]+" · "+(r.get("name") or tag), label+". View the original release for details.", url))
    return result

def website_changes():
    repo = "aztecyt2022/AZTCGW"
    items = json.loads(fetch("https://api.github.com/repos/" + repo + "/commits?sha=main&per_page=20"))
    if not isinstance(items, list):
        raise ValueError("Invalid commit list")
    result = []
    for item in items:
        sha = item.get("sha", "")
        if not re.fullmatch(r"[0-9a-f]{40}", sha):
            continue
        url = safe_url(item["html_url"], {"github.com"})
        if url != "https://github.com/" + repo + "/commit/" + sha:
            continue
        commit = item.get("commit", {})
        title = str(commit.get("message", "")).split("\n", 1)[0].strip()
        date = commit.get("committer", {}).get("date")
        if not title or not date:
            continue
        if not re.match(r"^(?:V\d+\.\d+(?:\.\d+)?:|Update homepage slogan|Refresh Dropbox package catalogue)", title):
            continue
        result.append(post("gh-commit-"+sha, "github", date, "Website · "+title, "Public website development commit. View the original change on GitHub.", url))
    return result

def youtube():
    cid = CONFIG.get("youtube_channel_id", "")
    if not cid:
        handle = CONFIG["youtube_handle"]
        if not re.fullmatch(r"[A-Za-z0-9_.-]+", handle):
            raise ValueError("Invalid handle")
        page = fetch("https://www.youtube.com/@" + handle).decode("utf-8", errors="replace")
        match = re.search(r'<link[^>]+href=["\']https://www\.youtube\.com/feeds/videos\.xml\?channel_id=(UC[A-Za-z0-9_-]{22})["\']', page)
        if not match:
            match = re.search(r'"externalId"\s*:\s*"(UC[A-Za-z0-9_-]{22})"', page)
        if not match:
            raise ValueError("Channel ID unavailable; configure youtube_channel_id")
        cid = match.group(1)
    if not re.fullmatch(r"UC[A-Za-z0-9_-]{22}", cid):
        raise ValueError("Invalid channel ID")
    root = ET.fromstring(fetch("https://www.youtube.com/feeds/videos.xml?channel_id=" + cid))
    if root.findtext("yt:channelId", namespaces=NS) != cid:
        raise ValueError("Unexpected channel")
    result = []
    for e in root.findall("a:entry", NS):
        vid = e.findtext("yt:videoId", namespaces=NS)
        if not vid or not re.fullmatch(r"[A-Za-z0-9_-]{11}", vid):
            continue
        result.append(post("yt-"+vid, "youtube", e.findtext("a:published", namespaces=NS), e.findtext("a:title", namespaces=NS), "New video from Aztec Modding.", "https://www.youtube.com/watch?v="+vid))
    return result

def main():
    result = approved()
    status = {"development":"Published notes", "facebook":f"{sum(p['source']=='facebook' for p in result)} approved group posts"}
    good = 0
    for repo in CONFIG["github_repositories"]:
        try:
            result.extend(releases(repo))
            good += 1
        except Exception as e:
            print("GitHub source unavailable:", repo, type(e).__name__, file=sys.stderr)
    try:
        result.extend(website_changes())
        commits_ok = True
    except Exception as e:
        print("Website commit feed unavailable:", type(e).__name__, file=sys.stderr)
        commits_ok = False
    github_count = sum(p["source"] == "github" for p in result)
    status["github"] = f"{github_count} entries; {good}/{len(CONFIG['github_repositories'])} release sources checked; website changes {'checked' if commits_ok else 'unavailable'}"
    try:
        videos = youtube()
        result.extend(videos)
        status["youtube"] = f"{len(videos)} channel uploads retrieved"
    except Exception as e:
        print("YouTube source unavailable:", type(e).__name__, file=sys.stderr)
        status["youtube"] = "Automatic imports unavailable; approved videos can still be embedded"
    unique = {p["id"]:p for p in result}
    output = {"generated_at":dt.datetime.now(dt.timezone.utc).isoformat().replace("+00:00","Z"), "sources":status,"posts":sorted(unique.values(),key=lambda p:p["date"],reverse=True)}
    target = Path(sys.argv[1]) if len(sys.argv)>1 else ROOT / "assets/v2/feed.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(output,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Blog entries:",len(output["posts"]),status)

if __name__ == "__main__":
    main()
