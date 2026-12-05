#!/usr/bin/env python3
"""Offline internal-link audit of the canonical public sitemap. No network or writes."""
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://himalayanexpedition.co.in"
HOST = urlsplit(ORIGIN).hostname

class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.ids = set()
        self.feed(text)
        self.close()
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        if tag == "a":
            if a.get("name"):
                self.ids.add(a["name"])
            if "href" in a:
                self.links.append(a["href"] or "")
    handle_startendtag = handle_starttag

def local_file(path):
    path = unquote(path)
    if "\\" in path or "\0" in path:
        return None, "invalid"
    p = (ROOT / path.lstrip("/")).resolve()
    if p != ROOT and ROOT not in p.parents:
        return None, "invalid"
    if p.is_file():
        return p, "file"
    if (p / "index.html").is_file():
        return p / "index.html", "directory"
    if not path.endswith("/") and not p.suffix and p.with_suffix(".html").is_file():
        return p.with_suffix(".html"), "extensionless"
    return None, "missing"

def main():
    sitemap = ET.parse(ROOT / "sitemap.xml")
    urls = [el.text.strip() for el in sitemap.findall(".//{*}loc") if el.text]
    assert urls and len(urls) == len(set(urls)), "Invalid sitemap URL list"
    redirects = {}
    for line in (ROOT / "_redirects").read_text().splitlines():
        parts = line.split()
        if len(parts) >= 2 and parts[0].startswith("/") and "*" not in parts[0]:
            redirects[parts[0]] = parts[1]
    cache = {}
    def parse(p):
        if p not in cache:
            cache[p] = Page(p.read_text(encoding="utf-8"))
        return cache[p]
    stats = Counter()
    issues = defaultdict(set)
    fragments = defaultdict(set)
    dynamic = defaultdict(set)
    for source in urls:
        s = urlsplit(source)
        assert s.hostname == HOST and s.scheme == "https", source
        file, kind = local_file(s.path)
        assert file and file.suffix.lower() == ".html", f"Missing canonical source: {source}"
        stats["pages"] += 1
        for raw in parse(file).links:
            stats["hrefs"] += 1
            if not raw.strip():
                stats["empty_href"] += 1
                continue
            try:
                dest = urlsplit(urljoin(source, raw))
            except ValueError:
                issues[raw].add(s.path)
                continue
            if dest.scheme not in ("http", "https") or dest.hostname != HOST:
                stats["external_or_other_scheme"] += 1
                continue
            path = dest.path or "/"
            fragment = unquote(dest.fragment)
            stats["internal_href"] += 1
            seen = set()
            while path in redirects:
                if path in seen:
                    issues["redirect loop: " + path].add(s.path)
                    break
                seen.add(path)
                u = urlsplit(urljoin(ORIGIN, redirects[path]))
                if u.hostname != HOST:
                    dynamic["external redirect " + path].add(s.path)
                    break
                path = u.path or "/"
                fragment = u.fragment or fragment
                stats["redirect_hops"] += 1
            else:
                if path.startswith("/api/") or path == "/mcp":
                    dynamic[path].add(s.path)
                    continue
                target, kind = local_file(path)
                if not target:
                    issues[path].add(s.path)
                    continue
                stats["resolved_internal_href"] += 1
                if kind == "extensionless":
                    stats["extensionless_route_candidates"] += 1
                if fragment and not fragment.startswith(":~:text=") and target.suffix.lower() in (".html", ".htm"):
                    stats["fragment_checks"] += 1
                    if fragment not in parse(target).ids:
                        fragments[path + "#" + fragment].add(s.path)
    print("OFFLINE PUBLIC LINK AUDIT:", dict(sorted(stats.items())))
    for label, group in (("MISSING_STATIC_PATH", issues), ("ANCHOR_REQUIRES_RUNTIME_CHECK", fragments), ("DYNAMIC_ROUTE_REQUIRES_HTTP_CHECK", dynamic)):
        print(label, len(group), "unique targets")
        for target, sources in sorted(group.items()):
            print(" ", target, "<-", ", ".join(sorted(sources)[:5]), f"({len(sources)} source pages)")
    if issues:
        print("Unresolved static path candidates must be reviewed before release.")
        return 1
    return 0

if __name__ == "__main__":
    sys.exit(main())
