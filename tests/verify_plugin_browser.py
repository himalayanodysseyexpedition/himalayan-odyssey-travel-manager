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
            browser.close()
    finally:
        server.shutdown()
if __name__=="__main__":
    run()
