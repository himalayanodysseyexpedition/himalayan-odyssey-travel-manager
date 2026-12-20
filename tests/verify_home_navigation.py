"""Navigation regression with real homepage CSS/handlers and offline catalogue fixtures."""
import functools
import http.server
import pathlib
import re
import threading
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
targets = {
    "Spiti Valley": ("heroPromoCarousel", ".mobile-next-departure"),
    "Kinnaur": ("kinnaur-tour-packages-home", ".hoe-destination-card"),
    "Shimla": ("shimla-tour-packages-home", ".hoe-destination-card"),
    "Manali": ("manali-tour-packages-home", ".hoe-destination-card"),
    "Narkanda": ("narkanda-tour-packages-home", ".hoe-destination-card"),
}
routes = {"Fixed Group Departures": "/group-departures/", "New Year Trips": "/new-year-winter-spiti-group-tour-2026-2027/", "Travel Journal": "/blog/"}
iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1"

def route_fixture(route):
    req = route.request
    if not req.url.startswith(base + "/") or req.method != "GET":
        return route.abort()
    # Use the checked-in homepage catalogue markup as a deterministic test fixture.
    # Do not submit leads, depend on production API state, or substitute the navigation handler.
    if "/hero-promotions.js?" in req.url:
        return route.fulfill(content_type="application/javascript", body="window.HOEHeroDOMReady.then(()=>{document.documentElement.classList.remove('hoe-live-hero-pending');document.getElementById('heroPromoTrack').dispatchEvent(new Event('hoe:promotions-refreshed'));});")
    if "/homepage-destination-promotions.js?" in req.url:
        return route.fulfill(content_type="application/javascript", body="document.documentElement.classList.remove('hoe-live-dest-pending');")
    return route.continue_()

def setup(browser, width, ios):
    options = {"viewport":{"width":width,"height":900},"service_workers":"block","has_touch":width<761}
    if ios:
        options["user_agent"]=iphone
    page=browser.new_page(**options)
    page.route("**/*",route_fixture)
    page.goto(base+"/",wait_until="domcontentloaded",timeout=25000)
    expect(page.locator("#winter-pilot-header .wp-dest-nav")).to_be_visible()
    page.wait_for_function("!document.documentElement.classList.contains('hoe-live-hero-pending') && !document.documentElement.classList.contains('hoe-live-dest-pending')")
    if width<761:
        page.evaluate("window.dispatchEvent(new Event('scroll'))")
        page.wait_for_function("document.documentElement.dataset.hoeMobileCss==='full'",timeout=12000)
    assert page.evaluate("document.documentElement.classList.contains('hoe-ios26-scroll-shell')")==ios
    return page

def rail(page):
    return page.locator("#winter-pilot-header nav.wp-dest-nav")

def click_nav(page, label):
    # Use the precise visible label (rather than aria-label overrides).
    link=rail(page).locator("a").filter(has=page.locator("span",has_text=re.compile("^"+re.escape(label)+"$"))).first
    link.evaluate("""a=>{const n=a.closest('nav');const r=a.getBoundingClientRect(),b=n.getBoundingClientRect();n.scrollLeft+=r.left-b.left-(n.clientWidth-r.width)/2;}""")
    page.wait_for_timeout(250)
    link.tap(timeout=6000) if page.viewport_size["width"]<=760 else link.click(timeout=6000)

def check_target(page, target, selector):
    try:
        page.wait_for_function("""([id,sel])=>{const s=document.getElementById(id),a=s?.querySelector(sel);if(!a)return false;const r=a.getBoundingClientRect(),h=document.getElementById('winter-pilot-header').getBoundingClientRect();if(innerWidth<=760){const title=id==="heroPromoCarousel"?document.querySelector("#home .hoe-promo-section-heading"):s.querySelector(".hoe-destination-heading");if(!title)return false;const t=title.getBoundingClientRect();return t.height>0&&t.top>=h.bottom-2&&t.top<=h.bottom+24&&t.bottom<=r.top+2&&r.top>=h.bottom&&r.top<innerHeight&&r.bottom<=innerHeight+8;}const title=id==="heroPromoCarousel"?document.querySelector("#home .hoe-promo-section-heading"):s.querySelector(".hoe-destination-heading");const t=title?.getBoundingClientRect();return !!t&&t.top>=h.bottom-8&&t.top<=h.bottom+55&&t.bottom<=r.top+2&&r.top<innerHeight&&r.bottom<=innerHeight+8;}""",arg=[target,selector],timeout=8000)
    except Exception:
        print("NAV_FAILURE",page.evaluate("""([id,sel])=>{const a=document.getElementById(id)?.querySelector(sel),h=document.getElementById('winter-pilot-header');return {hash:location.hash,card:a?.getBoundingClientRect().toJSON(),heading:(id==="heroPromoCarousel"?document.querySelector("#home .hoe-promo-section-heading"):document.getElementById(id)?.querySelector(".hoe-destination-heading"))?.getBoundingClientRect().toJSON(),header:h?.getBoundingClientRect().toJSON(),windowY:scrollY,bodyY:document.body.scrollTop,rootY:document.documentElement.scrollTop,viewport:innerHeight,rootClass:document.documentElement.className,bodyOverflow:getComputedStyle(document.body).overflow,headerPosition:getComputedStyle(h).position,nav:[...document.querySelectorAll('.wp-dest-nav a')].map(a=>({label:a.innerText,href:a.getAttribute('href'),selected:a.getAttribute('aria-current')}))}}""",[target,selector]),flush=True)
        raise
    assert page.evaluate("location.hash")=="#"+target

try:
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="chrome",headless=True,args=["--no-sandbox"])
        for width,ios in [(390,False),(390,True),(1440,False)]:
            page=setup(browser,width,ios)
            nav=rail(page)
            assert nav.locator("a").count()==10
            assert nav.locator("a span").all_text_contents()==["Explore","Fixed Group Departures","Live Departures","Spiti Valley","Kinnaur","Shimla","Manali","Narkanda","New Year Trips","Travel Journal"]
            assert page.locator("#group-departures").count()==0
            if width<761:
                right=page.locator(".hoe-nav-swipe-button[data-direction=right]")
                left=page.locator(".hoe-nav-swipe-button[data-direction=left]")
                # Controls stay inert on the initial load path; native swipe remains available.
                expect(right).to_be_disabled()
                nav.dispatch_event("touchstart")
                expect(right).to_be_enabled()
                right.click()
                page.wait_for_function("document.querySelector('.wp-dest-nav').scrollLeft>20")
                expect(left).to_be_enabled()
                left.click()
                page.wait_for_function("document.querySelector('.wp-dest-nav').scrollLeft<5")
            for label,(target,selector) in targets.items():
                print(f"CHECK {width} ios={ios} {label}",flush=True)
                click_nav(page,label)
                check_target(page,target,selector)
            click_nav(page,"Explore")
            page.wait_for_function("(document.documentElement.classList.contains('hoe-ios26-scroll-shell')?document.body:document.scrollingElement).scrollTop<5")
            assert page.evaluate("location.hash")=="#top"
            # Non-anchor links must remain normal, valid page navigations.
            for label,path in routes.items():
                assert nav.locator("a").filter(has=page.locator("span",has_text=re.compile("^"+label+"$"))).get_attribute("href")==path
                assert (ROOT/path.strip("/")/"index.html").is_file()
            print(f"PASS navigation destinations, arrows, Explore and page links: width={width}, ios_scroll_shell={ios}",flush=True)
            page.close()
        # If a live destination has no active records and disappears, the button still opens its landing page.
        page=setup(browser,390,False)
        page.locator("#kinnaur-tour-packages-home").evaluate("e=>e.hidden=true")
        click_nav(page,"Kinnaur")
        page.wait_for_url(base+"/kinnaur-tours/",timeout=10000)
        print("PASS unavailable destination routes to existing landing page",flush=True)
        page.close()
        browser.close()
finally:
    server.shutdown()
