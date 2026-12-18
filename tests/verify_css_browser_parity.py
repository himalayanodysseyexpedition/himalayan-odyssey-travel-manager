"""Compare browser-parsed homepage CSS and exercise breakpoint loading. No customer writes."""
import functools
import http.server
import os
import pathlib
import subprocess
import threading
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path(__file__).resolve().parents[1]
BASE=os.environ["CSS_BASE_SHA"]
FILES=["homepage-mobile-critical-20261203.css","homepage-mobile-clean-20261202.css","homepage-desktop-clean-20261202.css"]
ARROW=".home-trip-planner .htp-location-option:hover .htp-option-arrow"
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
old={name:subprocess.check_output(["git","show",f"{BASE}:{name}"],cwd=ROOT).decode("utf-8") for name in FILES}
new={name:(ROOT/name).read_text() for name in FILES}
parse="""text=>{
const el=document.createElement('style');el.textContent=text;document.head.append(el);
function walk(list){return Array.from(list,r=>r.cssRules?{head:r.cssText.slice(0,r.cssText.indexOf('{')).trim(),children:walk(r.cssRules)}:{rule:r.cssText,selector:r.selectorText||''});}
const result=walk(el.sheet.cssRules);el.remove();return result;
}"""
def strip_one_arrow(nodes):
    # Only the specifically reviewed identical desktop rule may disappear.
    for i,node in enumerate(nodes):
        if "children" in node:
            if strip_one_arrow(node["children"]): return True
        elif node.get("selector","").startswith(ARROW) and "opacity: 1" in node.get("rule",""):
            del nodes[i]
            return True
    return False
with sync_playwright() as p:
    for engine in ("chromium","webkit"):
        browser=getattr(p,engine).launch(headless=True)
        page=browser.new_page()
        page.goto("about:blank")
        for name in FILES:
            before=page.evaluate(parse,old[name])
            after=page.evaluate(parse,new[name])
            if name==FILES[2] and before!=after:
                assert strip_one_arrow(before), "Expected reviewed duplicate arrow rule"
            assert before==after, f"{engine}: parsed CSS differs beyond reviewed duplicate: {name}"
            print(f"CSSOM PASS {engine} {name}",flush=True)
        page.close()
        for width in (320,390,768,1440):
            page=browser.new_page(viewport={"width":width,"height":900},device_scale_factor=1,service_workers="block",has_touch=width<=760,is_mobile=width<=760,reduced_motion="reduce")
            page.route("**/*",lambda route: route.continue_() if route.request.method=="GET" and route.request.url.startswith(base+"/") else route.abort())
            page.goto(base+"/",wait_until="domcontentloaded",timeout=30000)
            if width<=760:
                page.evaluate("window.dispatchEvent(new Event('scroll'))")
                page.wait_for_function("document.documentElement.dataset.hoeMobileCss==='full'",timeout=15000)
                assert page.locator("#hoe-mobile-breakpoint-css").get_attribute("media")=="not all"
                assert page.evaluate("document.querySelector('#hoe-mobile-full-css').sheet!==null")
            else:
                page.wait_for_function("document.querySelector('#hoe-desktop-breakpoint-css').sheet!==null",timeout=15000)
            assert page.locator("h1").count()==1
            assert page.locator("#heroPromoTrack").count()==1
            assert page.locator("#odyssey-difference-mobile").count()==1
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),f"{engine} {width}: horizontal overflow"
            print(f"RESPONSIVE PASS {engine} {width}",flush=True)
            page.close()
        browser.close()
server.shutdown()
