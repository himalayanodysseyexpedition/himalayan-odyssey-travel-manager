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
        dialog.get_by_role("button", name="Close enquiry").click()
        planner = page.locator("#planner")
        planner.locator("[name=pickup]").select_option("Shimla")
        fixture_date = planner.locator("[name=date]").input_value()
        page.route(base + "/api/v1/trip-planner?**", lambda route: route.fulfill(json={"data": [{
            "id": "fixture-trip", "name": "Spiti via Kinnaur", "start_date": fixture_date,
            "advertised_price_per_person_inr": 17000, "estimated_base_total_inr": 34000,
            "available_seats": 2,
        }]}))
        planner.get_by_role("button", name="Find matching tours").click()
        for link, service in [
            (page.locator("#results a"), "Group tour"),
            (planner.locator("#custom"), "Private / custom tour"),
        ]:
            if mobile:
                link.tap()
            else:
                link.click()
            expect(dialog.locator("[name=destination]")).to_have_value("Spiti Valley")
            expect(dialog.locator("[name=startCity]")).to_have_value("Shimla")
            expect(dialog.locator("[name=service]")).to_have_value(service)
            expect(dialog.locator("[name=persons]")).to_have_value("2")
            expect(dialog.locator("[name=consent]")).not_to_be_checked()
            dialog.get_by_role("button", name="Close enquiry").click()
        planner.locator("[name=destination]").select_option("Manali")
        planner.locator("#custom").click()
        expect(dialog.locator("[name=destination]")).to_have_value("Manali")
        expect(dialog.locator("[name=startCity]")).to_have_value("Shimla")
        assert not whatsapp_navigation, "Contact bypassed the enquiry dialog"
        assert not writes, "Opening the enquiry attempted a write"
        print(f"PASS: {width}x{height} Travel Hub contact and planner destination/pickup", flush=True)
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
            browser.close()
    finally:
        server.shutdown()
if __name__=="__main__":
    run()
