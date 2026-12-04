"""Read-only HTTP checks and local browser regression; never submit enquiries."""
import functools
import http.server
import pathlib
import threading
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parents[1]
ORIGIN = "https://himalayanexpedition.co.in"
REDIRECTS = [
    "spiti-valley-tours", "winter-spiti-tours", "spiti-tour-from-chandigarh",
    "spiti-valley-private-tour", "spiti-tour-from-across-india", "summer-spiti-tour",
    "delhi-to-spiti-valley-taxi", "chandigarh-to-spiti-valley-taxi",
    "spiti-valley-hotels-homestays", "blog/spiti-8-day-itinerary-2027",
    "blog/spiti-from-delhi-2027", "blog/spiti-valley-tour-cost-2027-guide",
    "blog/is-spiti-open-in-winter-2027", "blog/winter-spiti-tour-2027", "blog",
]
PRIORITY = [
    "spiti-tour-from-delhi", "winter-spiti-valley-8-day-tour",
    "winter-spiti-valley-group-tour-12-dec-2026", "january-winter-spiti-expedition-2-jan-2027",
    "spiti-snow-season-tour-9-jan-2027", "winter-spiti-valley-road-trip-16-jan-2027",
    "kinnaur-spiti-winter-group-tour-23-jan-2027", "spiti-valley-winter-expedition-30-jan-2027",
    "spiti-kinnaur-valley-7-day-tour", "shimla-kinnaur-valley-5-day-tour",
    "shimla-narkanda-jibhi-5-day-tour", "blog/kinnaur-to-spiti-nako-tabo-route",
]
TOPIC = "Group departure: Winter Spiti Group Tour · 26 Dec 2026"
QUERY = urllib.parse.urlencode({"topic": TOPIC})
class Metadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = None
        self.robots = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href")
        if tag == "meta" and a.get("name", "").lower() in ("robots", "googlebot"):
            self.robots.append(a.get("content", "").lower())

def fetch(path):
    req = urllib.request.Request(ORIGIN + path, headers={"User-Agent":"HimalayanOdyssey-ReadOnly-QA/1.0"})
    with urllib.request.urlopen(req, timeout=20) as response:
        return response.status, response.geturl(), response.headers, response.read()

def verify(path, canonical, should_index):
    status, final, headers, body = fetch(path)
    parser = Metadata()
    parser.feed(body.decode("utf-8", errors="replace"))
    directives = parser.robots + [headers.get("X-Robots-Tag", "").lower()]
    assert status == 200, (path, status)
    assert parser.canonical == ORIGIN + canonical, (path, parser.canonical)
    assert final.split("?")[0] == ORIGIN + canonical, (path, final)
    blocked = any("noindex" in x or "none" in x.split(",") for x in directives)
    assert blocked != should_index, (path, directives)
    print("HTTP PASS", path, "=>", final, "indexable=", should_index, flush=True)
    return body

def live():
    checks = [("/"+p, "/"+p+"/", True) for p in REDIRECTS]
    checks += [("/"+p+"/", "/"+p+"/", True) for p in PRIORITY + ["packages","destinations"]]
    checks += [("/build-your-trip/", "/build-your-trip/", False),
               ("/build-your-trip/?"+QUERY, "/build-your-trip/", False)]
    with ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(lambda args: verify(*args), checks))
    _, _, _, raw = fetch("/sitemap.xml")
    root = ET.fromstring(raw)
    urls = [x.text for x in root.findall("{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    assert len(urls) == len(set(urls)) and all("?" not in u for u in urls)
    assert all(ORIGIN+"/"+p+"/" in urls for p in PRIORITY+["packages","destinations"])
    assert ORIGIN+"/build-your-trip/" not in urls
    print("SITEMAP PASS",len(urls),"unique URLs",flush=True)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

def browser():
    server = http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base = "http://127.0.0.1:"+str(server.server_port)
    try:
        with sync_playwright() as p:
            chromium = p.chromium.launch(channel="chrome", headless=True, args=["--no-sandbox"])
            for width in (390,1440):
                page = chromium.new_page(viewport={"width":width,"height":900},service_workers="block")
                page.route("**/*",lambda route: route.continue_() if route.request.method=="GET" and route.request.url.startswith(base+"/") else route.abort())
                page.goto(base+"/build-your-trip/?"+QUERY,wait_until="domcontentloaded")
                cta = page.locator("#hoe-planner-enquiry")
                expect(cta).to_be_visible()
                assert TOPIC in urllib.parse.parse_qs(urllib.parse.urlparse(cta.get_attribute("href")).query)["text"][0]
                cta.click()
                dialog = page.locator("#hoeWhatsAppLeadDialog")
                expect(dialog).to_be_visible()
                expect(dialog.locator('[name="destination"]')).to_have_value("Winter Spiti")
                assert TOPIC in dialog.locator("form").get_attribute("data-enquiry-context")
                dialog.locator(".hoe-lead-close").click()
                expect(dialog).not_to_be_visible()
                page.goto(base+"/packages/",wait_until="domcontentloaded")
                expect(page.locator('a[href="/winter-spiti-valley-group-tour-12-dec-2026/"]').first).to_be_visible()
                print("BROWSER PASS", width, "px; enquiry opens and context preserved; no submission",flush=True)
                page.close()
            chromium.close()
    finally:
        server.shutdown()

if __name__ == "__main__":
    live()
    browser()
