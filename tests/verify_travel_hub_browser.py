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
                        if "place=Tabo" in url:
                            payload={"error":"weather_temporarily_unavailable"};status=503
                        else:
                            payload={"provider":"MET Norway","forecast_days":[{"date":date,"min_c":-6.3,"max_c":5,"snow_signal":True,"condition":"Snow or sleet signal in model"},{"date":date,"min_c":-5,"max_c":4,"snow_signal":False,"condition":"No snow signal in available model periods"},{"date":date,"min_c":-4,"max_c":6,"snow_signal":False,"condition":"Cloudy"}],"notice":"Model forecast, not observed snowfall.","model_updated_at":"2026-12-01T18:00:00Z"}
                    elif path=="/api/v1/road-status":
                        payload={"notice_start_date":date}
                    if payload is not None:
                        route.fulfill(status=status,content_type="application/json",body=json.dumps(payload))
                    else:
                        route.continue_()
                page.route("**/*",intercept)
                page.add_init_script("""window.__hubCLS=0;try{new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__hubCLS+=e.value}).observe({type:'layout-shift',buffered:true})}catch(_){}""")
                page.goto(base+"/smart-travel-hub/",wait_until="domcontentloaded")
                expect(page.locator("#winter-pilot-header")).to_be_visible()
                expect(page.locator("#winter-pilot-header")).to_have_count(1)
                page.evaluate("document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))")
                initial_cls=page.evaluate("window.__hubCLS")
                assert initial_cls <= 0.1, f"Initial hub CLS {initial_cls} at {width}px"
                page.locator("#winter-pilot-header .wp-search-open").click()
                expect(page.locator("#winter-search-dialog")).to_be_visible()
                page.locator("#winter-search-dialog .wp-close").click()
                expect(page.locator("#winter-search-dialog")).to_be_hidden()
                print(f"Initial hub CLS: {initial_cls:.4f} at {width}px",flush=True)
                expect(page.locator("#planner")).to_be_visible()
                # The displayed controls (including shadow glass triggers) share the same height.
                expect(page.locator("#planner hoe-glass-select")).to_have_count(3)
                geometry = page.locator("#planner").evaluate("""form => {
                    const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};
                    return {fields:[...form.querySelectorAll('.grid > label')].map(l=>rect(l.querySelector('hoe-glass-select')?.shadowRoot.querySelector('.trigger')||l.querySelector('input,select'))),
                    actions:[...form.querySelectorAll('.actions > button,.actions > a.button')].map(rect)};
                }""")
                assert all(abs(r["h"]-48)<=1 for r in geometry["fields"]), geometry
                assert abs(geometry["actions"][0]["w"]-geometry["actions"][1]["w"])<=1, geometry
                assert abs(geometry["actions"][0]["h"]-geometry["actions"][1]["h"])<=1, geometry
                for first in geometry["fields"]:
                    for second in geometry["fields"]:
                        if first["x"]!=second["x"] and abs(first["y"]-second["y"])<24:
                            assert abs(first["y"]-second["y"])<=1, geometry
                weather_sizes=page.locator(".weather-toolbar").evaluate("""e=>[e.querySelector('hoe-glass-select').shadowRoot.querySelector('.trigger').getBoundingClientRect().height,e.querySelector('#weatherLoad').getBoundingClientRect().height]""")
                assert all(abs(h-48)<=1 for h in weather_sizes), weather_sizes
                nav_sizes=page.locator(".hub-nav > a").evaluate_all("els=>els.map(e=>e.getBoundingClientRect().width)")
                assert max(nav_sizes)-min(nav_sizes)<=1, nav_sizes
                print(f"PASS: equal hub controls and actions at {width}px",flush=True)
                page.locator('#planner [name="pickup"]').select_option("Delhi")
                page.locator('#planner [name="sharing"]').select_option("Double")
                page.locator('#planner .actions > button').click()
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
                # The scrollable modal does not composite a nested full-surface blur.
                assert dialog.evaluate("e=>getComputedStyle(e).backdropFilter") == "none"
                if width<=760:
                    assert dialog.evaluate("e=>getComputedStyle(e,'::backdrop').backdropFilter") == "none"
                expect(dialog.locator('[name="service"] + hoe-glass-select .trigger')).to_be_visible()
                assert dialog.locator('[name="service"] + hoe-glass-select .trigger').evaluate("e=>getComputedStyle(e).backdropFilter") == "none"
                name_field=dialog.locator('[name="name"]')
                progress=dialog.locator(".hoe-enquiry-track")
                name_field.fill("Fixture")
                page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
                completed=progress.get_attribute("aria-valuenow")
                assert int(completed)>0
                dialog.evaluate("""e=>{
                    window.hoeProgressWrites=0;
                    const bar=e.querySelector(".hoe-enquiry-track");
                    new MutationObserver(rs=>window.hoeProgressWrites+=rs.length).observe(bar,{subtree:true,attributes:true});
                }""")
                name_field.press_sequentially(" Traveller")
                page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
                expect(progress).to_have_attribute("aria-valuenow",completed)
                assert page.evaluate("window.hoeProgressWrites")==0
                dialog.locator('[name="service"] + hoe-glass-select .trigger').click()
                dialog.locator('[name="service"] + hoe-glass-select').get_by_role("option",name="Hotel / homestay",exact=True).click()
                expect(dialog.locator('[name="service"]')).to_have_value("Hotel / homestay")
                expect(dialog.locator('[name="name"]')).to_have_value("Fixture Traveller")
                print(f"PASS: lightweight enquiry modal, no redundant progress writes, glass selection at {width}px",flush=True)
                dialog.get_by_role("button",name="Close enquiry").click()
                expect(dialog).to_be_hidden()
                page.locator("#hotelSearch .actions > button").click()
                expect(page.locator("#hotelResults")).to_contain_text("Fixture homestay")
                expect(page.locator("#hotelResults")).to_contain_text("Room rates on request")
                page.locator("#cabSearch .actions > button").click()
                expect(page.locator("#cabResults")).to_contain_text("32,000")
                expect(page.locator("#cabResults")).to_contain_text("Date-specific availability on request")
                page.locator("#weatherLoad").click()
                expect(page.locator(".forecast-day")).to_have_count(3)
                expect(page.locator('.forecast-day svg[data-kind="snow"]')).to_have_count(1)
                expect(page.locator('.forecast-day svg[data-kind="neutral"]')).to_have_count(1)
                expect(page.locator('.forecast-day svg[data-kind="cloud"]')).to_have_count(1)
                expect(page.locator("#weatherResult")).to_contain_text("MET Norway")
                expect(page.locator("#weatherResult")).to_contain_text("CC BY 4.0")
                expect(page.locator(".hoe-weather-high")).to_have_text("5°")
                expect(page.locator(".hoe-weather-display")).to_have_attribute("data-kind", "snow")
                assert page.locator("hoe-weather-card").evaluate("e=>!!e.shadowRoot && !!e.shadowRoot.querySelector('.hoe-weather-display')")
                # Reproduce aggressive shared-theme rules that hid the weather labels on Android.
                page.add_style_tag(content="html body main #weather #weatherResult :is(span,strong,button,svg){color:#14283e!important;-webkit-text-fill-color:#14283e!important;background:#f28b45!important;stroke:#14283e!important}")
                for selector in [".hoe-weather-high", ".hoe-weather-city", ".hoe-weather-condition span", ".hoe-weather-date"]:
                    assert page.locator(selector).evaluate("e=>getComputedStyle(e).color === 'rgb(20, 40, 62)' && getComputedStyle(e).webkitTextFillColor === 'rgb(20, 40, 62)'"), selector
                assert page.locator(".hoe-weather-label").evaluate("e=>getComputedStyle(e).webkitTextFillColor") == "rgb(20, 40, 62)"
                assert page.locator(".hoe-weather-condition svg").evaluate("e=>getComputedStyle(e).stroke") == "rgb(20, 40, 62)"
                assert page.locator(".forecast-day").nth(0).evaluate("e=>getComputedStyle(e).backgroundColor") == "rgb(247, 161, 92)"
                assert page.locator(".forecast-day").nth(1).evaluate("e=>getComputedStyle(e).backgroundColor") == "rgb(251, 226, 206)"
                expect(page.locator(".forecast-day").nth(0)).to_have_attribute("aria-pressed", "true")
                expect(page.locator(".hoe-weather-display")).to_have_attribute("data-day", "0")
                first_gradient = page.locator(".hoe-weather-info").evaluate("e=>getComputedStyle(e).backgroundImage")
                assert "rgb(220, 238, 255)" in first_gradient
                page.locator(".forecast-day").nth(1).click()
                expect(page.locator(".hoe-weather-high")).to_have_text("4°")
                expect(page.locator(".hoe-weather-display")).to_have_attribute("data-kind", "neutral")
                expect(page.locator(".hoe-weather-condition")).to_contain_text("No snow signal")
                expect(page.locator(".forecast-day").nth(1)).to_have_attribute("aria-pressed", "true")
                expect(page.locator(".hoe-weather-display")).to_have_attribute("data-day", "1")
                second_gradient = page.locator(".hoe-weather-info").evaluate("e=>getComputedStyle(e).backgroundImage")
                assert "rgb(255, 240, 216)" in second_gradient and second_gradient != first_gradient
                page.locator(".forecast-day").nth(2).click()
                expect(page.locator(".hoe-weather-condition")).to_contain_text("Cloudy")
                expect(page.locator(".hoe-weather-high")).to_have_text("6°")
                expect(page.locator(".hoe-weather-display")).to_have_attribute("data-day", "2")
                third_gradient = page.locator(".hoe-weather-info").evaluate("e=>getComputedStyle(e).backgroundImage")
                assert "rgb(226, 248, 239)" in third_gradient and third_gradient != second_gradient
                page.locator(".forecast-day").nth(0).click()
                assert page.locator(".hoe-weather-info").evaluate("e=>getComputedStyle(e).backgroundImage") == first_gradient
                assert page.locator(".hoe-weather-display").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
                assert page.locator(".forecast-grid").evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length===3")
                assert page.locator(".forecast-grid").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
                picker = page.locator("#weatherPlace + hoe-glass-select")
                trigger = picker.locator(".trigger")
                trigger.click()
                expect(picker.locator(".menu")).to_be_visible()
                expect(picker.locator(".option")).to_have_count(8)
                expect(picker.locator(".option").nth(0)).to_have_attribute("aria-selected", "true")
                assert picker.locator(".menu").evaluate("e=>getComputedStyle(e).backdropFilter.includes('blur') || getComputedStyle(e).webkitBackdropFilter.includes('blur')")
                page.keyboard.press("Escape")
                expect(picker.locator(".menu")).to_be_hidden()
                expect(trigger).to_have_attribute("aria-expanded", "false")
                trigger.click()
                picker.get_by_role("option",name="Tabo",exact=True).click()
                expect(trigger).to_contain_text("Tabo")
                expect(page.locator("#weatherPlace")).to_have_value("Tabo")
                expect(picker.locator(".menu")).to_be_hidden()
                expect(page.locator(".forecast-day")).to_have_count(0)
                page.locator("#weatherLoad").click()
                expect(page.locator("#weatherResult")).to_contain_text("Forecast not available")
                page.locator("#samplePlan .actions > button").click()
                expect(page.locator("#sampleResults li")).to_have_count(8)
                page.locator("#routeSearch .actions > button").click()
                expect(page.locator("#routeResult")).to_contain_text("412 km")
                expect(page.locator("header")).to_be_hidden()
                expect(page.locator("#winter-pilot-header")).to_be_visible()
                page.mouse.move(1,1)
                assert page.locator("#weatherLoad").evaluate("e=>getComputedStyle(e).backgroundColor")== "rgb(242, 139, 69)"
                page.locator("#roadLoad").click()
                expect(page.locator("#roadResult")).to_contain_text("not a confirmed road-condition timestamp")
                expect(page.locator("#packing li")).to_have_count(6)
                page.locator("#season").select_option("summer")
                expect(page.locator("#packing li")).to_have_count(4)
                # Native data, disabled/async options, validation, reset and dynamically added dialog selects.
                assert page.locator("select:not([multiple]):not([size])").count() == page.locator("select[data-hoe-glass-native]:not([size])").count()
                page.evaluate("""() => {
                    const dialog=document.createElement('dialog');dialog.id='glass-fixture-dialog';
                    dialog.innerHTML='<form id="glass-fixture-form"><label>Fixture destination<select id="glass-fixture-select" name="destination" required><option value="">Choose destination</option><optgroup label="Featured group tours"><option value="a">Alpha</option></optgroup><optgroup label="Fixed group departures"><option value="b" disabled>Beta</option></optgroup><optgroup label="Kinnaur packages"><option value="k">Kinnaur tour</option></optgroup></select></label></form>';
                    document.body.append(dialog);dialog.showModal();
                    const s=dialog.querySelector('select');window.glassFixtureChanges=0;s.addEventListener('change',()=>window.glassFixtureChanges++);
                }""")
                fixture = page.locator("#glass-fixture-select + hoe-glass-select")
                expect(fixture.locator(".trigger")).to_be_visible()
                assert not page.locator("#glass-fixture-form").evaluate("e=>e.checkValidity()")
                expect(fixture.locator(".trigger")).to_have_attribute("aria-invalid","true")
                fixture.locator(".trigger").click()
                expect(fixture.locator(".group-section")).to_have_count(3)
                expect(fixture.get_by_role("group",name="Featured group tours")).to_contain_text("Alpha")
                expect(fixture.get_by_role("group",name="Fixed group departures")).to_contain_text("Beta")
                expect(fixture.get_by_role("group",name="Kinnaur packages")).to_contain_text("Kinnaur tour")
                colors=fixture.locator(".group-section .group").evaluate_all("els=>els.map(e=>getComputedStyle(e).backgroundColor)")
                assert len(set(colors))==3, colors
                assert fixture.locator(".group-section").evaluate_all("els=>els.every(e=>parseFloat(getComputedStyle(e).borderLeftWidth)>=3&&parseFloat(getComputedStyle(e).marginTop)>=8)")
                expect(fixture.get_by_role("option",name="Beta",exact=True)).to_have_attribute("aria-disabled","true")
                fixture.get_by_role("option",name="Alpha",exact=True).click()
                assert page.locator("#glass-fixture-form").evaluate("e=>new FormData(e).get('destination')") == "a"
                assert page.evaluate("window.glassFixtureChanges") == 1
                expect(fixture.locator(".trigger")).not_to_have_attribute("aria-invalid","true")
                page.evaluate("""() => {
                    const s=document.querySelector('#glass-fixture-select');s.add(new Option('Gamma','g'));s.value='g';
                }""")
                expect(fixture.locator(".trigger")).to_contain_text("Gamma")
                page.evaluate("document.querySelector('#glass-fixture-select').disabled=true")
                expect(fixture.locator(".trigger")).to_be_disabled()
                page.evaluate("document.querySelector('#glass-fixture-select').disabled=false")
                expect(fixture.locator(".trigger")).to_be_enabled()
                page.evaluate("document.querySelector('#glass-fixture-form').reset()")
                expect(fixture.locator(".trigger")).to_contain_text("Choose destination")
                fixture.locator(".trigger").click()
                page.keyboard.press("Escape")
                expect(fixture.locator(".menu")).to_be_hidden()
                expect(page.locator("#glass-fixture-dialog")).to_be_visible()
                page.evaluate("document.querySelector('#glass-fixture-dialog').remove()")
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f"Horizontal overflow at {width}px"
                assert not writes,writes
                assert not errors,errors
                print(f"PASS: {width}x{height} — group consent modal, hotel/cab results, three forecast cards, truthful icons, source, weather fallback, itinerary/route, theme, road notice, packing; no writes",flush=True)
                page.close()
            # Older Android WebView: Shadow DOM works but native Popover API is missing.
            fallback = browser.new_page(viewport={"width":390,"height":844})
            fallback.set_content('<form id="f"><label>Destination<select name="dest"><option>Kaza</option><option>Tabo</option></select></label><label>Pickup<select><option>Chandigarh</option></select></label><label>Guests<select><option>Two</option></select></label></form>')
            fallback.evaluate("Object.defineProperty(HTMLElement.prototype,'showPopover',{value:undefined,configurable:true})")
            fallback.evaluate("""() => {
                window.glassLayoutTrace=[];
                const nativeStyle=window.getComputedStyle;
                window.getComputedStyle=(...args)=>{window.glassLayoutTrace.push('read');return nativeStyle(...args)};
                const nativeAfter=Element.prototype.after;
                Element.prototype.after=function(...args){if(args.some(node=>node?.tagName==='HOE-GLASS-SELECT'))window.glassLayoutTrace.push('write');return nativeAfter.apply(this,args)};
            }""")
            fallback.add_script_tag(path=str(ROOT / "hoe-glass-select.js"))
            expect(fallback.locator("hoe-glass-select")).to_have_count(3)
            trace=fallback.evaluate("window.glassLayoutTrace")
            assert trace.index("write") > max(i for i,event in enumerate(trace) if event=="read"),trace
            picker = fallback.locator("hoe-glass-select").first
            expect(picker.locator(".trigger")).to_be_visible()
            picker.locator(".trigger").click()
            popup = fallback.locator("hoe-glass-popup")
            expect(popup.locator(".menu")).to_be_visible()
            popup.get_by_role("option",name="Tabo",exact=True).click()
            expect(picker.locator(".trigger")).to_contain_text("Tabo")
            assert fallback.locator("#f").evaluate("e=>new FormData(e).get('dest')") == "Tabo"
            expect(popup).to_have_count(0)
            picker.locator(".trigger").click()
            fallback.keyboard.press("Escape")
            expect(popup).to_have_count(0)
            print("PASS: 390px WebView fallback without Popover API",flush=True)
            fallback.close()
            browser.close()
    finally:
        server.shutdown()
if __name__=="__main__":run()
