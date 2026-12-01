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
            browser.close()
    finally:
        server.shutdown()
def verify_public_cards():
    """Read-only browser test of live catalogue. Never submits a lead or booking."""
    import json
    failures=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="chrome",headless=True,args=["--no-sandbox"])
        for width,height in [(390,844),(1440,900)]:
            page=browser.new_page(viewport={"width":width,"height":height},is_mobile=width<761,has_touch=width<761,reduced_motion="reduce")
            errors=[]
            page.on("pageerror",lambda err:errors.append(str(err)))
            response=page.goto("https://himalayanexpedition.co.in/?ui-card-qa=20261129-retest-1",wait_until="domcontentloaded",timeout=45000)
            assert response and response.ok, f"Homepage HTTP failure at {width}"
            groups=[
                ("promotions","#heroPromoTrack",".hoe-cinematic-ticket"),
                ("group_departures","#groupDeparturesCarousel",".group-departure-card"),
                ("packages","#packageList",".package-slide"),
                ("cabs","#cabList",".cab-card"),
                ("properties","#galleryList",".hotel-card"),
                ("places","#odyssey-difference-mobile" if width<761 else "#itineraries",".odyssey-place-card"),
                ("experiences","#odyssey-difference-mobile" if width<761 else "#itineraries",".odyssey-experience-card"),
                ("services","#more-than-tours",".info-box"),
                ("journal","#travel-journal",".card"),
            ]
            for name,rail,card in groups:
                mount=page.locator(rail).first
                if not mount.count() or not mount.is_visible():
                    print(f"SKIP {width} {name}: section hidden or absent",flush=True)
                    continue
                mount.scroll_into_view_if_needed(timeout=12000)
                try:
                    mount.locator(card).first.wait_for(state="attached",timeout=20000)
                except Exception:
                    failures.append(f"{width} {name}: catalogue not rendered")
                    continue
                page.wait_for_timeout(350)
                data=mount.locator(card).evaluate_all("""cards=>cards.filter(c=>c.getBoundingClientRect().width>0&&getComputedStyle(c).display!=='none').map(c=>{
                  const r=c.getBoundingClientRect(), cs=getComputedStyle(c);
                  const controls=Array.from(c.querySelectorAll('a.btn,button.btn,a.mobile-departure-cta,summary.mobile-departure-cta,span.mobile-departure-cta[aria-disabled],.group-departure-cta')).filter(x=>x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0);
                  const headings=Array.from(c.querySelectorAll('h2,h3')).filter(x=>x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0);
                  return {heading:headings.map(x=>x.textContent.trim()).join(' / ').slice(0,100),w:Math.round(r.width),h:Math.round(r.height),bg:cs.backgroundColor,fg:cs.color,overflow:Math.max(0,c.scrollWidth-c.clientWidth),buttons:controls.map(x=>{const b=x.getBoundingClientRect(),s=getComputedStyle(x);return {text:x.textContent.trim().slice(0,60),width:Math.round(b.width),height:Math.round(b.height),overflow:Math.max(0,x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight),bg:s.backgroundColor,fg:s.color}}),headingOverflow:headings.some(x=>x.scrollWidth>x.clientWidth+3)};
                })""")
                print(f"CARD_QA {width} {name} "+json.dumps(data,ensure_ascii=False),flush=True)
                if not data:
                    failures.append(f"{width} {name}: zero measurable cards")
                if name=="promotions" and data and max(c["h"] for c in data)-min(c["h"] for c in data)>2:
                    failures.append(f"{width} promotional card heights are unequal: {[c['h'] for c in data]}")
                for c in data:
                    if c["overflow"]>4 or c["headingOverflow"]:
                        failures.append(f"{width} {name}: text/card overflow {c['heading']}")
                    for b in c["buttons"]:
                        if b["overflow"]>4 or b["width"]<24 or b["height"]<24:
                            failures.append(f"{width} {name}: CTA overflow/size {b}")
            print(f"PAGE_QA {width}: horizontal overflow {page.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')}px, JS errors {json.dumps(errors)}",flush=True)
            if errors: failures.append(f"{width} JavaScript errors: {errors}")
            if page.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")>2: failures.append(f"{width} document overflow")
            page.close()
        browser.close()
    print("CARD_QA_RESULT "+json.dumps({"failures":failures,"pass":not failures}),flush=True)
    assert not failures,failures

def verify_public_popups():
    """Real live browser, trusted clicks only, no enquiry submissions."""
    import json
    failures=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="chrome",headless=True,args=["--no-sandbox"])
        for width,height in [(390,844),(1440,900)]:
            page=browser.new_page(viewport={"width":width,"height":height},is_mobile=width<761,has_touch=width<761,reduced_motion="reduce")
            errors=[]
            page.on("pageerror",lambda err:errors.append(str(err)))
            page.goto("https://himalayanexpedition.co.in/?popup-qa=20261129-1",wait_until="domcontentloaded",timeout=45000)
            def check(name,trigger,panel,close,content=None,expected=None,days=None):
                try:
                    trigger.scroll_into_view_if_needed(timeout=10000)
                    trigger.click(timeout=10000)
                    panel.wait_for(state="visible",timeout=10000)
                    if content: content.wait_for(state="visible",timeout=10000)
                    if days: days.first.wait_for(state="visible",timeout=10000)
                    page.wait_for_timeout(250)
                    data=panel.evaluate("""e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {w:Math.round(r.width),h:Math.round(r.height),left:Math.round(r.left),right:Math.round(r.right),top:Math.round(r.top),bottom:Math.round(r.bottom),bg:s.backgroundColor,fg:s.color,overflow:Math.max(0,e.scrollWidth-e.clientWidth),close:Array.from(e.querySelectorAll('button')).filter(b=>/close/i.test(b.getAttribute('aria-label')||b.textContent)).map(b=>({bg:getComputedStyle(b).backgroundColor,fg:getComputedStyle(b).color}))}}""")
                    data["days"]=days.count() if days else None
                    data["text"]=(content or panel).inner_text(timeout=5000)[:180]
                    print(f"POPUP_QA {width} {name} "+json.dumps(data,ensure_ascii=False),flush=True)
                    if data["left"]<-3 or data["right"]>width+3 or data["overflow"]>3: failures.append(f"{width} {name}: horizontal bounds")
                    if expected and expected.lower() not in (content or panel).inner_text().lower(): failures.append(f"{width} {name}: wrong content {expected}")
                    if days and days.count()<1: failures.append(f"{width} {name}: no itinerary days")
                    if close: close.click(timeout=10000)
                    else: trigger.click(timeout=10000)
                    panel.wait_for(state="hidden",timeout=10000)
                except Exception as e:
                    failures.append(f"{width} {name}: {str(e)[:400]}")
                    page.keyboard.press("Escape")
                    try:
                        if panel.is_visible() and close: close.click(timeout=2000)
                    except Exception: pass
            for rail,sel in [("#galleryList","[data-view-hotel]"),("#packageList","a.package-itinerary-link"),("#heroPromoTrack",".mobile-departure-itinerary")]:
                page.locator(rail).scroll_into_view_if_needed(timeout=12000)
                page.locator(rail+" "+sel).first.wait_for(state="attached",timeout=25000)
            for i in range(page.locator("#galleryList [data-view-hotel]").count()):
                button=page.locator("#galleryList [data-view-hotel]").nth(i)
                title=button.locator("xpath=ancestor::article[1]//h3").inner_text()
                check("property_"+str(i),button,page.locator("#hotelDetailModal .hotel-detail-content"),page.locator("#closeHotelDetails"),page.locator("#hotelDetailBody"),title)
            for i in range(page.locator("#packageList a.package-itinerary-link").count()):
                button=page.locator("#packageList a.package-itinerary-link").nth(i)
                if width<761:
                    panel=page.locator("#promo-itinerary-modal .promo-itinerary-dialog")
                    check("package_"+str(i),button,panel,page.locator(".promo-itinerary-close"),page.locator("#promo-itinerary-text"),days=page.locator("#promo-itinerary-modal .promo-day-card"))
                else:
                    panel=page.locator("#guest-itinerary-popup .guest-itinerary-dialog")
                    check("package_"+str(i),button,panel,page.locator(".guest-itinerary-close"),page.locator(".guest-itinerary-content"),days=page.locator("#guest-itinerary-popup .package-itinerary-day"))
            for i in range(page.locator("#heroPromoTrack .mobile-departure-itinerary").count()):
                button=page.locator("#heroPromoTrack .mobile-departure-itinerary").nth(i)
                check("promotion_"+str(i),button,page.locator("#promo-itinerary-modal .promo-itinerary-dialog"),page.locator(".promo-itinerary-close"),page.locator("#promo-itinerary-text"),days=page.locator("#promo-itinerary-modal .promo-day-card"))
            check("whatsapp",page.locator("#cabList .cab-card a.btn").first,page.locator("#hoeWhatsAppLeadDialog"),page.locator(".hoe-lead-close"),page.locator("#hoeWhatsAppLeadForm"))
            menu=page.locator(".dock-menu-trigger:visible").first
            if menu.count():
                check("menu",menu,page.locator("#dockMenuPopup"),None)
            else: print(f"POPUP_SKIP {width} dock menu trigger absent",flush=True)
            print(f"POPUP_PAGE {width} JS errors {json.dumps(errors)}",flush=True)
            if errors: failures.append(f"{width} JS errors {errors}")
            page.close()
        browser.close()
    print("POPUP_QA_RESULT "+json.dumps({"failures":failures,"pass":not failures}),flush=True)
    assert not failures,failures

if __name__=="__main__":
    verify_public_popups()


