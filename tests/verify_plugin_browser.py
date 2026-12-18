"""Actual Chromium layout and UI regression; all auth and data are fixtures."""
import functools
import http.server
import pathlib
import threading
from playwright.sync_api import sync_playwright, expect

ROOT=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

APP_FIXTURE="""let db = {
 auth:{onAuthStateChange(fn){window.fixtureAuth=fn;fn('INITIAL_SESSION',null)}},
 functions:{async invoke(){return {data:{scope:'authenticated owner rows only',from:'2026-11-22T00:00:00Z',to:'2026-11-29T00:00:00Z',counts:{leads:3,bookings:0,transactions:null}}}}},
 from(){const chain={select(){return chain},eq(){return chain},gte(){return chain},lt(){return chain},ilike(){return chain},in(){return chain},then(resolve){resolve({count:2,error:null})}};return chain}
};
window.fixtureLogin=()=>{document.getElementById('auth').hidden=true;document.getElementById('app').hidden=false;document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));document.getElementById('aiControlCentre').classList.add('active');window.fixtureAuth('SIGNED_IN',{user:{id:'fixture-owner'}})};
window.fixtureLogout=()=>{window.fixtureAuth('SIGNED_OUT',null);document.getElementById('app').hidden=true;document.getElementById('auth').hidden=false};
"""


def verify_enquiry_reopen(browser, width, height):
    pages = [
        ("hoe-package-id", "c4ac062f-8b1f-4aa0-97dc-483966f1c55a", "package_enquiry_open"),
        ("hoe-promo-id", "1d2b887f-e4dd-4216-a38f-e858e5a07201", "promo_enquiry_open"),
    ]
    for meta, identifier, event in pages:
        page = browser.new_page(viewport={"width": width, "height": height})
        page.route("**/*", lambda route: route.abort())
        page.route("https://fixture.invalid/tour/", lambda route: route.fulfill(
            content_type="text/html",
            body=f'<meta name="{meta}" content="{identifier}"><body></body>'))
        page.goto("https://fixture.invalid/tour/")
        page.evaluate("window.events = []; window.HOEAnalytics = {track: name => events.push(name)}")
        page.add_script_tag(path=str(ROOT / "website-lead-form.js"))
        open_dialog = "() => window.HOELeadCapture.open('https://wa.me/919816929669')"
        page.evaluate(open_dialog)
        dialog = page.locator("dialog[open]")
        expect(dialog).to_be_visible()
        name = dialog.locator("[name=name]")
        name.fill("Fixture")
        page.evaluate(open_dialog)
        expect(name).to_have_value("Fixture")
        assert page.evaluate("events.filter(x => x.endsWith('_enquiry_open'))") == [event]
        dialog.locator(".hoe-lead-close").click()
        page.evaluate(open_dialog)
        expect(dialog).to_be_visible()
        assert page.evaluate("events.filter(x => x.endsWith('_enquiry_open'))") == [event, event]
        page.close()
    print(f"PASS: {width}x{height} package and promotional enquiry reopen", flush=True)

def verify_hub_contact(browser, base, width, height):
    mobile = width == 390
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=mobile)
    writes = []
    whatsapp_navigation = []

    def isolate(route):
        request = route.request
        if request.method != "GET":
            writes.append(request.method)
        if request.is_navigation_request() and request.url.startswith("https://wa.me/"):
            whatsapp_navigation.append(True)
        if request.method == "GET" and request.url.startswith(base + "/"):
            route.continue_()
        else:
            route.abort()

    page.route("**/*", isolate)
    try:
        page.goto(base + "/smart-travel-hub/", wait_until="domcontentloaded")
        contact = page.get_by_role("link", name="Contact Himalayan Odyssey Expedition on WhatsApp", exact=True)
        expect(contact).to_have_count(1)
        expect(contact).to_be_visible()
        dialog = page.locator("#hoeWhatsAppLeadDialog[open]")
        expect(dialog).to_have_count(0)
        if mobile:
            contact.tap()
        else:
            contact.click()
        expect(dialog).to_be_visible()
        expect(dialog.get_by_role("button", name="Close enquiry")).to_be_visible()
        assert not whatsapp_navigation, "Contact bypassed the enquiry dialog"
        assert not writes, "Opening the enquiry attempted a write"
        print(f"PASS: {width}x{height} Smart Travel Hub contact opens enquiry", flush=True)
    finally:
        page.close()


def verify_calendar_timeout(browser, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, offline=True)
    try:
        page.set_default_timeout(5000)
        page.set_content('<section id="live-departures" class="hoe-live-calendar" data-live-departures="all"></section>')
        page.add_style_tag(path=ROOT / "live-departures.css")
        page.evaluate("""() => {
            delete AbortSignal.timeout;
            window.reads = 0;
            window.fetch = async (url, options) => {
                if (options.method === "POST") throw Error("Unexpected submission");
                window.reads++;
                return new Response("[]");
            };
        }""")
        page.add_script_tag(path=ROOT / "live-departures.js")
        page.wait_for_function("window.reads === 1")
        page.locator(".hoe-live-day:enabled").first.click()
        page.locator(".hoe-live-join").first.click()
        expect(page.locator("#hoeLiveJoinDialog[open]")).to_be_visible()
        print(f"PASS: {width}x{height} offline calendar and join dialog without AbortSignal.timeout")
    finally:
        page.close()


def measure_home_catalogue_layout(browser, base, width, height):
    """Compare the same initial cards with a populated and an empty local catalogue."""
    for populated in (True, False):
        page = browser.new_page(viewport={"width": width, "height": height}, service_workers="block")
        image_requests = []
        page.on("request", lambda request: image_requests.append(request.url) if request.resource_type == "image" else None)
        try:
            page.route("**/*", lambda route: route.continue_()
                       if route.request.method == "GET" and route.request.url.startswith(base + "/")
                       else route.abort())
            page.add_init_script("""{
                const pending = new Promise(resolve => { window.finishCatalogue = resolve; });
                Object.defineProperty(window, 'HOEHeroCataloguePrefetch', {
                    get: () => pending, set: () => {}
                });
            }""")
            page.goto(base + "/", wait_until="load")
            track = page.locator("#heroPromoTrack")
            track.locator(".mobile-next-departure").first.wait_for(state="attached")
            page.wait_for_function("!!window.heroPromotionsReady")
            measure = """async () => {
                await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
                const bounds = id => document.getElementById(id).getBoundingClientRect();
                return {heroHeight: bounds('heroPromoTrack').height,
                        kinnaurTop: bounds('kinnaur-tour-packages-home').top + scrollY,
                        shimlaTop: bounds('shimla-tour-packages-home').top + scrollY};
            }"""
            theme_urls = page.evaluate("""() => performance.getEntriesByType('resource')
                .map(entry => entry.name)
                .filter(name => new URL(name).pathname === '/hoe-homepage-design-system.css')""")
            assert len(set(theme_urls)) == 1, f"Expected a single homepage theme URL, got {theme_urls}"
            before = page.evaluate(measure)
            first_photo = track.locator("img.hoe-promo-thumb").first
            initial_source = first_photo.evaluate("img => img.currentSrc")
            original_path = first_photo.get_attribute("data-custom-photo")
            count = page.evaluate("""populated => {
                const rows = Array.from(document.querySelectorAll('#heroPromoTrack .mobile-next-departure'),
                    (card, index) => ({id: card.dataset.promoId || 'fixture-' + index,
                                      photo_path: card.querySelector('img.hoe-promo-thumb')?.dataset.customPhoto,
                                      title_line1: card.querySelector('h2').textContent.trim()}));
                window.finishCatalogue({data: populated ? rows : [], error: null});
                return rows.length;
            }""", populated)
            page.evaluate("window.heroPromotionsReady")
            if populated:
                expect(track.locator(".mobile-next-departure")).to_have_count(count)
                assert page.evaluate("window.heroPromoRecords.length") == count
                assert initial_source.startswith(base + "/responsive-media/")
                first_photo.evaluate("img => img.decode()")
                assert first_photo.evaluate("img => img.currentSrc") == initial_source
                assert image_requests.count(initial_source) == 1
                assert not any(url.endswith("/" + original_path) for url in image_requests)
                print(f"HOME_HERO {width}x{height}: photo decoded, one same-origin request", flush=True)
            else:
                expect(track.get_by_role("status")).to_contain_text("No current custom tour packages")
            after = page.evaluate(measure)
            for section in ("kinnaurTop", "shimlaTop"):
                assert abs(after[section] - before[section]) <= 1, (section, before, after)
            state = "populated" if populated else "empty"
            print(f"HOME_LAYOUT {width}x{height} {state}: {before} -> {after}", flush=True)
            if width <= 760:
                page.evaluate("window.dispatchEvent(new Event('scroll'))")
                page.wait_for_function("document.documentElement.dataset.hoeMobileCss === 'full'")
                # Compare the same DOM with each shipped mobile stylesheet active.
                full_layout = page.evaluate(measure)
                page.evaluate("""() => {
                    const critical = document.querySelector('#hoe-mobile-breakpoint-css');
                    const full = document.querySelector('#hoe-mobile-full-css');
                    if (!critical.sheet || !full.sheet) throw Error('Mobile stylesheet missing');
                    full.media = 'not all';
                    critical.media = '(max-width:760px)';
                }""")
                critical_layout = page.evaluate(measure)
                visible = track.locator("h2").first if populated else track.get_by_role("status")
                expect(visible).to_be_visible()
                page.evaluate("""() => {
                    document.querySelector('#hoe-mobile-full-css').media = '(max-width:760px)';
                    document.querySelector('#hoe-mobile-breakpoint-css').media = 'not all';
                }""")
                restored_layout = page.evaluate(measure)
                for key in full_layout:
                    assert abs(restored_layout[key] - full_layout[key]) <= 1, (key, full_layout, restored_layout)
                print(f"MOBILE_CSS {state} critical={critical_layout} full={full_layout}", flush=True)
        finally:
            page.close()


def run():
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(channel="chrome",headless=True,args=["--no-sandbox"])
            for width,height in [(1440,900),(390,844)]:
                page=browser.new_page(viewport={"width":width,"height":height},reduced_motion="reduce")
                errors=[]
                page.on("pageerror",lambda err:errors.append(str(err)))
                def intercept(route):
                    url=route.request.url
                    if not url.startswith(base+"/"):
                        route.abort()
                    elif url.startswith(base+"/app.js?"):
                        route.fulfill(content_type="text/javascript",body=APP_FIXTURE)
                    elif route.request.resource_type=="script" and not url.startswith(base+"/admin-ai-control-centre.js?"):
                        route.fulfill(content_type="text/javascript",body="")
                    else:
                        route.continue_()
                page.route("**/*",intercept)
                page.goto(base+"/admin.html",wait_until="domcontentloaded")
                expect(page.locator("#app")).to_be_hidden()
                page.evaluate("fixtureLogin()")
                expect(page.locator("#aiControlCentre")).to_be_visible()
                expect(page.locator("#aiModuleGrid .ai-module")).to_have_count(12)
                page.locator("#aiPrivateSummary").click()
                expect(page.locator("#aiSummaryResults li")).to_have_count(3)
                expect(page.locator("#aiSummaryResults")).to_contain_text("Transaction records: Unavailable")
                if page.locator("#aiBusinessRefresh").count():
                    page.locator("#aiBusinessRefresh").click()
                    expect(page.locator("#aiBusinessResults li")).to_have_count(10)
                layout=page.locator("#aiModuleGrid").evaluate("""e=>{const r=e.getBoundingClientRect();return Array.from(e.children).every(c=>{const b=c.getBoundingClientRect();return b.left>=r.left-2&&b.right<=r.right+2&&b.width>0})}""")
                assert layout,"Module cards extend beyond their grid"
                expect(page.locator('#aiControlCentre a[href="https://chatgpt.com/schedules"]')).to_be_visible()
                page.evaluate("fixtureLogout()")
                expect(page.locator("#app")).to_be_hidden()
                expect(page.locator("#aiSummaryResults li")).to_have_count(0)
                if page.locator("#aiBusinessResults").count():
                    expect(page.locator("#aiBusinessResults li")).to_have_count(0)
                assert not errors,errors
                print(f"PASS: {width}x{height} — actual Chromium layout, fixture summary, task link and logout cleanup",flush=True)
                page.close()
                verify_enquiry_reopen(browser, width, height)
                verify_hub_contact(browser, base, width, height)
                verify_calendar_timeout(browser, width, height)
                measure_home_catalogue_layout(browser, base, width, height)
            browser.close()
    finally:
        server.shutdown()
if __name__=="__main__":
    run()
