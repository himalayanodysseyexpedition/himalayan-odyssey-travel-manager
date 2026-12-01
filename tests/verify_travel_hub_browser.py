"""Chromium guest hub fixtures; local server only, no enquiries submitted."""
import functools, http.server, json, pathlib, threading
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def run():
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}"
    date=(datetime.now(ZoneInfo("Asia/Kolkata")).date()+timedelta(days=3)).isoformat()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(channel="chrome",headless=True,args=["--no-sandbox"])
            for width,height in [(320,700),(390,844),(1440,900)]:
                page=browser.new_page(viewport={"width":width,"height":height},timezone_id="Asia/Kolkata",reduced_motion="reduce")
                errors=[]; writes=[]
                page.on("pageerror",lambda err:errors.append(str(err)))
                def intercept(route):
                    url=route.request.url
                    path=urlsplit(url).path
                    if route.request.method not in ("GET","HEAD","OPTIONS"):
                        writes.append(path);route.abort();return
                    if not url.startswith(base+"/"):
                        route.abort();return
                    if path=="/analytics.js":
                        route.fulfill(content_type="text/javascript",body="");return
                    payload=None;status=200
                    if path=="/api/v1/trip-planner":
                        payload={"data":[{"id":"fixture-trip","name":"Fixture Winter Spiti","start_date":date,"advertised_price_per_person_inr":17000,"estimated_base_total_inr":34000,"available_seats":4}]}
                    elif path=="/api/v1/hotels":
                        payload={"data":[{"name":"Fixture homestay","location":"Kaza","nightly_rate_inr":None,"availability_status":"on_request","facilities":["Heating"],"matching_room_categories":[]}]}
                    elif path=="/api/v1/cabs":
                        payload={"data":[{"name":"Fixture SUV","capacity":4,"vehicles_required":1,"listed_daily_rate_inr":4000,"estimated_base_total_inr":32000}]}
                    elif path=="/api/v1/weather":
                        payload={"error":"weather_not_configured"};status=503
                    elif path=="/api/v1/road-status":
                        payload={"notice_start_date":date}
                    if payload is not None:
                        route.fulfill(status=status,content_type="application/json",body=json.dumps(payload))
                    else:
                        route.continue_()
                page.route("**/*",intercept)
                page.goto(base+"/smart-travel-hub/",wait_until="domcontentloaded")
                expect(page.locator("#planner")).to_be_visible()
                page.locator('#planner [name="pickup"]').select_option("Delhi")
                page.locator('#planner [name="sharing"]').select_option("Double")
                page.locator('#planner button').click()
                expect(page.locator("#results")).to_contain_text("Fixture Winter Spiti")
                expect(page.locator("#results")).to_contain_text("34,000")
                page.locator("#results a").click()
                dialog=page.locator("#hoeWhatsAppLeadDialog")
                expect(dialog).to_be_visible()
                expect(dialog.locator('[name="service"]')).to_have_value("Group tour")
                expect(dialog.locator('[name="persons"]')).to_have_value("2")
                expect(dialog.locator('[name="startCity"]')).to_have_value("Delhi")
                expect(dialog.locator('[name="travelDate"]')).to_have_value(date)
                assert dialog.locator('[name="consent"]').evaluate("e=>e.required&&!e.checked")
                dialog.get_by_role("button",name="Close enquiry").click()
                expect(dialog).to_be_hidden()
                page.locator("#hotelSearch button").click()
                expect(page.locator("#hotelResults")).to_contain_text("Fixture homestay")
                expect(page.locator("#hotelResults")).to_contain_text("Room rates on request")
                page.locator("#cabSearch button").click()
                expect(page.locator("#cabResults")).to_contain_text("32,000")
                expect(page.locator("#cabResults")).to_contain_text("Date-specific availability on request")
                page.locator("#weatherLoad").click()
                expect(page.locator("#weatherResult")).to_contain_text("Forecast not available")
                page.locator("#roadLoad").click()
                expect(page.locator("#roadResult")).to_contain_text("not a confirmed road-condition timestamp")
                expect(page.locator("#packing li")).to_have_count(6)
                page.locator("#season").select_option("summer")
                expect(page.locator("#packing li")).to_have_count(4)
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f"Horizontal overflow at {width}px"
                assert not writes,writes
                assert not errors,errors
                print(f"PASS: {width}x{height} — group consent modal, hotel/cab results, weather fallback, road notice, packing; no writes",flush=True)
                page.close()
            browser.close()
    finally:
        server.shutdown()
if __name__=="__main__":run()
