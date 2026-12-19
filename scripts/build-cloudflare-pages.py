#!/usr/bin/env python3
"""Build a static Cloudflare Pages artifact from tracked public files."""
from pathlib import Path
import subprocess
import shutil
import re

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
if dist.exists():
    shutil.rmtree(dist)
dist.mkdir()
extensions = {".html", ".css", ".js", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".ico", ".gif", ".avif", ".woff", ".woff2", ".ttf", ".json", ".webmanifest", ".xml", ".csv", ".txt", ".pdf"}
excluded = {"supabase", "scripts", "dist", "node_modules"}
tracked = subprocess.check_output(["git", "ls-files", "-z"], cwd=root).decode().split("\0")

# Sitewide editorial design, derived directly from the approved Winter Spiti page.
# Transform presentation only in the deploy artifact; original application logic,
# metadata, structured data, image assets and booking endpoints are untouched.
import colorsys
from html import escape
from urllib.parse import urlsplit

reference = (root / "blog/winter-spiti-tour-2027/index.html").read_text(encoding="utf-8")
def required_match(pattern):
    match = re.search(pattern, reference, re.I | re.S)
    if not match:
        raise SystemExit("Missing approved editorial header component: " + pattern)
    return match.group(1)

pilot_markup = required_match(r'(<div id="winter-pilot-header"[\s\S]*?</dialog>)')
pilot_css = required_match(r'<style id="winter-pilot-header-v1">([\s\S]*?)</style>')
pilot_js = required_match(r'<script[^>]*>(\(\(\)=>\{\'use strict\';const header=document\.getElementById\(\'winter-pilot-header\'\)[\s\S]*?)</script>')
pilot_css = re.sub(r'html#winter-editorial\[data-hoe-theme="page"\]\s*', 'html[data-hoe-sitewide="public"] ', pilot_css)
pilot_css = pilot_css.replace('html#winter-editorial body>', 'html[data-hoe-sitewide="public"] body>')
# Retain the reference search and add the remaining public destinations/services.
# Results use existing canonical routes, with no fabricated availability or prices.
sitemap = (root / "sitemap.xml").read_text(encoding="utf-8")
existing_hrefs = set(re.findall(r'href="([^"]+)"', pilot_markup))
extra_results = []
for url in re.findall(r'<loc>(.*?)</loc>', sitemap):
    p = urlsplit(url).path
    if p == "/" or p in existing_hrefs or p == "/privacy-policy/" or re.search(r'/[a-z]{2}/$', p):
        continue
    slug = p.rstrip("/").split("/")[-1]
    title = slug.replace("-", " ").title()
    extra_results.append('<a class="wp-result" data-search="' + escape(title, quote=True) + '" href="' + escape(p, quote=True) + '" hidden><span class="wp-result-icon" aria-hidden="true">↗</span><span class="wp-result-copy"><strong>' + escape(title) + '</strong><small>Explore trip details</small></span><span class="wp-result-price">›</span></a>')
pilot_markup = pilot_markup.replace('</div><p id="wp-result-status"', ''.join(extra_results) + '</div><p id="wp-result-status"', 1)
pilot_markup = pilot_markup.replace('<a href="/blog/">Travel Journal</a>', '<a href="/destinations/">Destinations</a><a href="/#cabs">Cabs &amp; Vehicles</a><a href="/#gallery">Hotels &amp; Homestays</a><a href="/smart-travel-hub/">Smart Travel Hub</a><a href="/blog/">Travel Journal</a>', 1)
pilot_markup = pilot_markup.replace('href="/winter-spiti-expedition-december-2026/"><svg', 'href="/spiti-valley-tours/"><svg', 1)

# Legacy shared search cards described a different eight-day fixed departure.
# Limit the correction to the canonical seven-day customisable package link.
def correct_new_year_search(html):
    def fix(match):
        card = match[0]
        if "New Year Winter Spiti Group Tour 8 days" not in card:
            return card
        return (card.replace("New Year Winter Spiti Group Tour 8 days · Sangla, Tabo, Kaza, Kalpa",
                             "New Year Spiti Valley Tour 7 days · Sangla, Kaza, Kalpa, Shimla")
                    .replace("<strong>New Year Winter Spiti Group Tour</strong>", "<strong>New Year Spiti Valley Tour</strong>")
                    .replace("<small>8 days · Sangla, Tabo, Kaza, Kalpa</small>", "<small>7 days · Sangla, Kaza, Kalpa, Shimla</small>")
                    .replace("From ₹17,000", "Check price"))
    return re.sub(r'<a\b[^>]*href="/new-year-winter-spiti-group-tour-2026-2027/"[^>]*>[\s\S]*?</a>', fix, html)

pilot_markup = correct_new_year_search(pilot_markup)


# Map legacy CSS color literals without touching text, URLs, IDs, scripts, or
# success/warning/error colors. Preserve opacity and original light/dark intent.
hex_token = re.compile(r'url\([^)]*\)|#[0-9a-fA-F]{8}(?![\w-])|#[0-9a-fA-F]{6}(?![\w-])|#[0-9a-fA-F]{4}(?![\w-])|#[0-9a-fA-F]{3}(?![\w-])|\b(?:white|black)\b', re.I)
decl = re.compile(r'(?P<name>(?:--)?[a-zA-Z][\w-]*)\s*:(?P<value>[^{};]+)(?=;|}|$)')
def palette_color(token):
    if token.lower().startswith("url("):
        return token
    if token.lower() == "white":
        return "#fcf7ee"
    if token.lower() == "black":
        return "#14283e"
    raw = token[1:]
    if len(raw) in (3, 4):
        raw = ''.join(ch * 2 for ch in raw)
    if len(raw) not in (6, 8):
        return token
    # Approved palette and related contrast colors are immutable.
    if raw[:6].lower() in {"14283e","f3ead9","fcf7ee","f28b45","9a4215","d8cbb5","fffdf8","435468","536173","617081","c8bca8","e8dece"}:
        return token
    red, green, blue = (int(raw[i:i+2], 16) / 255 for i in (0, 2, 4))
    hue, light, sat = colorsys.rgb_to_hls(red, green, blue)
    hue *= 360
    if sat <= .20:
        new = "#14283e" if light < .25 else "#435468" if light < .54 else "#d8cbb5" if light < .86 else "#fcf7ee"
    elif 245 <= hue <= 335:
        new = "#14283e" if light < .25 else "#9a4215" if light < .64 else "#d8cbb5" if light < .80 else "#f3ead9"
    else:
        return token
    return new + raw[6:] if len(raw) == 8 else new

def recolor(css):
    def replace_declaration(match):
        name, value = match.group("name"), match.group("value")
        if not (name.startswith("--") or re.search(r'color|background|border|shadow|outline|fill|stroke|gradient', name, re.I)):
            return match.group(0)
        return name + ":" + hex_token.sub(lambda m: palette_color(m.group(0)), value)
    return decl.sub(replace_declaration, css)

global_css = """
html[data-hoe-sitewide]{--hoe-navy:#14283e;--hoe-sand:#f3ead9;--hoe-paper:#fcf7ee;--hoe-tangerine:#f28b45;--hoe-rust:#9a4215;--hoe-line:#d8cbb5;--hoe-ui-bg:#f3ead9;--hoe-ui-card:#14283e;--hoe-ui-panel:#fcf7ee;--hoe-ui-primary:#9a4215;--hoe-ui-secondary:#14283e;--hoe-ui-text:#fcf7ee;--hoe-ui-muted:#f3ead9;--hoe-ui-border:#d8cbb5;--hoe-ui-font:Inter,Arial,sans-serif;color-scheme:light;background:#f3ead9!important}
html[data-hoe-sitewide][data-hoe-sitewide] body{background-color:#f3ead9!important;color:#14283e!important;font-family:Inter,Arial,sans-serif}
html[data-hoe-sitewide="public"][data-hoe-sitewide] body{padding-top:0!important}
html[data-hoe-sitewide="public"] body>[data-hoe-old-nav],html[data-hoe-sitewide="public"] body>.hoe-shared-mobile-header{display:none!important;visibility:hidden!important;height:0!important;min-height:0!important;padding:0!important;margin:0!important}
html[data-hoe-sitewide] #winter-pilot-header{display:block!important;visibility:visible!important;position:sticky!important;top:0!important;z-index:1600!important;transform:none!important;overflow:visible!important;max-width:none!important;background:#fcf7ee!important}
html[data-hoe-sitewide] #winter-pilot-header .wp-top{height:auto!important;min-height:0!important}
html[data-hoe-sitewide] #winter-pilot-header .wp-wordmark{font-family:Nunito,ui-rounded,'Trebuchet MS',sans-serif!important}
html[data-hoe-sitewide] #winter-pilot-header .wp-contact,html[data-hoe-sitewide] #winter-pilot-header .wp-contact *{color:#14283e!important;-webkit-text-fill-color:#14283e!important}
html[data-hoe-sitewide] #winter-pilot-header .wp-menu nav{max-height:min(65vh,480px);overflow:auto}
html[data-hoe-sitewide] #winter-search-dialog{z-index:3000}
html[data-hoe-sitewide] body :is(footer,#siteFooter,.site-foot,.foot){background:#14283e!important;background-image:none!important;color:#fcf7ee!important;border-color:#d8cbb5!important}
html[data-hoe-sitewide] body :is(footer,#siteFooter,.site-foot,.foot) :is(h2,h3,h4,p,small,span,a,li,strong){color:#fcf7ee!important;-webkit-text-fill-color:#fcf7ee!important}
html[data-hoe-sitewide] body :is(footer,#siteFooter,.site-foot,.foot) a:hover{color:#f28b45!important;-webkit-text-fill-color:#f28b45!important}
html[data-hoe-sitewide] body :is(.hoe-lead-dialog,.hoe-lead-card){background:#fcf7ee!important;background-image:none!important;color:#14283e!important;border:1px solid #d8cbb5!important}
html[data-hoe-sitewide] body :is(.hoe-lead-dialog,.hoe-lead-card) :is(h2,h3,p,label,legend,summary,.hoe-lead-copy,.hoe-lead-optional){color:#14283e!important;-webkit-text-fill-color:#14283e!important}
html[data-hoe-sitewide] body :is(.hoe-lead-dialog,.hoe-lead-card) :is(input:not([type=checkbox]),select,textarea){background:#fffdf8!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border-color:#d8cbb5!important}
html[data-hoe-sitewide] body :is(.hoe-lead-submit,.hoe-floating-whatsapp,.winter-action){background:#f28b45!important;background-image:none!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;border-color:#9a4215!important}
html[data-hoe-sitewide] body :is(.hoe-lead-submit,.hoe-floating-whatsapp,.winter-action) :is(span,strong,b,small){color:#14283e!important;-webkit-text-fill-color:#14283e!important}
html#winter-editorial[data-hoe-theme][data-hoe-sitewide] body main .winter-action{color:#14283e!important;-webkit-text-fill-color:#14283e!important;background:#f28b45!important}
html[data-hoe-sitewide] body :is(.hoe-lead-close,.wp-close){color:#14283e!important;-webkit-text-fill-color:#14283e!important}
html[data-hoe-sitewide] body :is(input[type=checkbox],input[type=radio]){accent-color:#9a4215!important}
html[data-hoe-sitewide] :focus-visible{outline-color:#9a4215!important}
html[data-hoe-sitewide="public"] body>.hoe-mobile-utility-nav{display:none!important}
html[data-hoe-sitewide="public"] body :is(.mobile-app-dock,.desktop-app-dock){background-color:#14283e!important;border-color:#d8cbb5!important}
html[data-hoe-sitewide="public"] body :is(.mobile-app-dock,.desktop-app-dock) :is(a,button,span){color:#fcf7ee!important;-webkit-text-fill-color:#fcf7ee!important}
html[data-hoe-sitewide] body :is(.btn,.button,.cta,.primary,.book-btn,.enquiry-btn):not(:disabled):not([aria-disabled=true]){border-color:#9a4215}
"""
# Preserve admin/staff authentication and dashboard navigation. Apply palette to
# those screens too, but don't replace their functional account controls.
private_names = re.compile(r'(?:^|/)(?:admin|calling[^/]*|staff[^/]*|auth[^/]*|login[^/]*|vendor[^/]*|agent[^/]*|dashboard[^/]*|reset-password[^/]*|verify[^/]*|confirmation[^/]*)(?:[./]|$)', re.I)
def sitewide_html(html, name):
    if not re.search(r'<head\b', html, re.I) or not re.search(r'<body\b', html, re.I):
        return html
    # Source pages with the editorial first-paint shell already have navigation and CSS.
    if 'data-hoe-first-render="v1"' in html:
        return html
    private = bool(private_names.search(name))
    pilot = 'id="winter-pilot-header"' in html
    mode = "private" if private else "public"
    html = re.sub(r'<html\b', '<html data-hoe-sitewide="' + mode + '"', html, count=1, flags=re.I)
    if pilot and not private:
        html = re.sub(r'(<div id="winter-pilot-header"[\s\S]*?</dialog>)', lambda m: pilot_markup, html, count=1, flags=re.I)
    if not pilot:
        html = re.sub(r'(<style\b[^>]*>)([\s\S]*?)(</style>)', lambda m: m[1] + recolor(m[2]) + m[3], html, flags=re.I)
        html = re.sub(r'(\bstyle\s*=\s*)(["\'])(.*?)\2', lambda m: m[1]+m[2]+recolor(m[3])+m[2], html, flags=re.I|re.S)
    if not private and not pilot:
        # Tag the existing navigation rather than deleting it: older dock and
        # navigation handlers still reference those DOM elements.
        b = re.search(r'<body\b[^>]*>', html, re.I)
        tail = html[b.end():]
        first_header = re.search(r'<header\b[^>]*>', tail, re.I)
        main = re.search(r'<main\b', tail, re.I)
        if first_header and (not main or first_header.start() < main.start()) and not re.search(r'\bclass=["\'][^"\']*\bhero\b', first_header.group(0), re.I):
            start = b.end() + first_header.start()
            html = html[:start] + html[start:].replace(first_header.group(0), first_header.group(0)[:-1] + ' data-hoe-old-nav="">', 1)
        html = re.sub(r'(<body\b[^>]*>)', lambda m:m[0] + '\n' + pilot_markup, html, count=1, flags=re.I)
        html = re.sub(r'</body>', '<script src="/hoe-editorial-navigation-20261202.js" defer></script></body>', html, count=1, flags=re.I)
        if html.count('id="winter-pilot-header"') != 1 or html.count('id="winter-search-dialog"') != 1:
            raise SystemExit("Duplicate editorial navigation: " + name)
    if not private:
        font = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&amp;display=optional" media="print" onload="this.media=\'all\'">'
    else:
        font = ""
    link = font + '<link rel="stylesheet" href="/hoe-editorial-sitewide-20261202.css">'
    html, changed = re.subn(r'</head>', lambda m: link + '\n' + m[0], html, count=1, flags=re.I)
    if changed != 1:
        raise SystemExit("Missing document head: " + name)
    return html


# Preserve existing navigation links and extend pre-rendered public shells too.
destination_nav = required_match(r'(<nav class="wp-dest-nav"[\s\S]*?</nav>)')
destination_additions = re.findall(r'<a data-hoe-added-destination="[^"]+"[\s\S]*?</a>', destination_nav)
destination_swipe_style = required_match(r'(<style id="hoe-destination-swipe-v1">[\s\S]*?</style>)')
assert len(destination_additions) == 3
def extend_destination_navigation(html, name):
    if private_names.search(name):
        return html
    pattern = r'<nav class="wp-dest-nav"[\s\S]*?</nav>'
    def extend(match):
        nav = match[0]
        # Keep both departure discovery routes visible in the shared swipe navigation.
        departure_links = (
            ("/group-departures/", "Fixed Group Departures"),
            ("/live-departures/", "Live Departures"),
        )
        new_links = ''.join(
            '<a href="' + href + '"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 11h18"/></svg><span>' + label + '</span></a>'
            for href, label in departure_links if 'href="' + href + '"' not in nav
        )
        if new_links:
            nav = nav.replace('</a>', '</a>' + new_links, 1)
        missing = [a for a in destination_additions if re.search(r'data-hoe-added-destination="([^"]+)"', a)[0] not in nav]
        marker = '<a href="/new-year-winter-spiti-group-tour-2026-2027/">'
        if missing:
            if marker in nav:
                return nav.replace(marker, ''.join(missing) + marker, 1)
            return nav[:-6] + ''.join(missing) + '</nav>'
        return nav
    html, count = re.subn(pattern, extend, html, count=1)
    if count and 'id="hoe-destination-swipe-v1"' not in html:
        html = re.sub(r'</head>', lambda m: destination_swipe_style + m[0], html, count=1, flags=re.I)
    if count and 'hoe-navigation-swipe-controls.js' not in html:
        html = re.sub(r'</head>', lambda m: '<script src="/hoe-navigation-swipe-controls.js?v=4" defer></script>' + m[0], html, count=1, flags=re.I)
    return html

# Shared CSS is generated, not copied from an unrelated theme; search JS is
# extracted from the pilot unchanged. Dock menu opens the same new menu.
dock_bridge = """
document.addEventListener('click',function(event){
 const trigger=event.target.closest('.dock-menu-trigger');
 const menu=document.querySelector('#winter-pilot-header .wp-menu');
 if(!trigger||!menu)return;
 event.preventDefault();event.stopImmediatePropagation();
 menu.open=!menu.open;
 if(menu.open){menu.querySelector('summary').focus();menu.scrollIntoView({block:'nearest'});}
},true);
"""
assert palette_color("#5b21b6") == "#9a4215"
assert palette_color("#fff") == "#fcf7ee"
assert palette_color("#f28b45") == "#f28b45"
assert palette_color("#14283e") == "#14283e"
assert 'id="winter-search-dialog"' in pilot_markup
assert 'const normalize=' in pilot_js
(dist / "hoe-editorial-sitewide-20261202.css").write_text(pilot_css + "\n" + global_css, encoding="utf-8")
(dist / "hoe-editorial-navigation-20261202.js").write_text(pilot_js + "\n" + dock_bridge, encoding="utf-8")

# Retire only obsolete mobile shell versions that no deployed document or
# script names. Keep source history and all referenced files for rollback.
# Do not infer that an old filename is unused simply from its date.
legacy_shells = {name for name in tracked if re.fullmatch(r"mobile-app-experience(?:-v(?:[1-9]|1[0-7]))?\.js", name)}
reference_text = []
for name in filter(None, tracked):
    path = Path(name)
    if name in legacy_shells or any(part.startswith(".") for part in path.parts) or path.parts[0] in excluded:
        continue
    if path.suffix.lower() in {".html", ".css", ".js", ".json", ".webmanifest", ".txt", ".xml"} and (root / path).is_file():
        reference_text.append((root / path).read_text(encoding="utf-8", errors="replace"))
references = "\n".join(reference_text)
retired = {name for name in legacy_shells if name not in references}
# Preserve dependencies of any retained legacy shell as well.
while True:
    retained_text = "\n".join((root / name).read_text(encoding="utf-8", errors="replace") for name in legacy_shells - retired)
    needed = {name for name in retired if name in retained_text}
    if not needed:
        break
    retired -= needed
print("Unused legacy public shells omitted:", ", ".join(sorted(retired)) or "none")

# Package search-intent and traveller planning layer, generated as crawlable HTML.
# Keep live pricing, booking code, canonical URLs and original itinerary unchanged.
import json
PACKAGE_SEARCH = json.loads(r'''[["winter-spiti-expedition-december-2026","Winter Spiti Valley Tour Package 2026–27 | 8 Days","Plan an eight-day winter Spiti journey via Kinnaur, Tabo and Kaza. Compare pickup, room arrangements, route and the starting quote.","What should four travellers confirm for winter Spiti?","Ask for the total quote for four people, room occupancy, vehicle type, heated-room arrangements and the cost of extra nights if weather interrupts travel."],["kinnaur-spiti-group-tour-december-2026","Spiti Valley Group Tour 2026–27 | 8 Days","Compare an 8-day Spiti Valley group tour via Narkanda, Sangla, Tabo, Kaza and Kalpa. See starting price, sightseeing and pickup options.","Can I join this Spiti group tour alone?","Ask whether individual seats are available for your preferred date, how room sharing works and whether a single-room supplement applies."],["new-year-winter-spiti-group-tour-2026-2027","New Year Spiti Valley Tour 2027 | 7 Days","Plan a seven-day New Year Spiti Valley holiday via Kinnaur and Kaza. Compare route, winter stays, pickup and starting price before requesting dates.","Is a New Year celebration included?","Confirm the overnight stop on 31 December and whether any celebration or special meal is included in the written quotation. Weather and local restrictions can change plans."],["winter-spiti-valley-group-tour-12-dec-2026","December Winter Spiti Group Tour 2026 | 8 Days","Explore the December winter Spiti group itinerary from Chandigarh via Kinnaur, Tabo and Kaza. Check current departure dates and travel options.","Can I travel to Spiti in December?","Winter access depends on current road and weather conditions. Check the Shimla–Kinnaur approach and confirm the date before arranging onward travel."],["january-winter-spiti-expedition-2-jan-2027","January Winter Spiti Expedition 2027 | 8 Days","Plan an early-January winter Spiti trip via Kinnaur and Kaza. Review the eight-day itinerary, accommodation and current departure calendar.","Is Spiti open in January 2027?","The Shimla–Kinnaur approach may be usable, but snow, ice and administrative closures can interrupt access. Check official road updates and confirm your departure."],["spiti-snow-season-tour-9-jan-2027","Spiti Valley Snow Season Tour January 2027 | 8 Days","Explore a January snow-season Spiti itinerary from Chandigarh. Check Kaza sightseeing, winter stay preparation and available dates.","Will I definitely see snowfall in Spiti in January?","Snowfall and snow cover vary by altitude and weather. No snowfall, frozen river or particular viewpoint can be guaranteed; choose flexible sightseeing and verify access."],["winter-spiti-valley-road-trip-16-jan-2027","Winter Spiti Valley Road Trip January 2027 | 8 Days","Compare a January Spiti road trip via Narkanda, Sangla, Tabo, Kaza and Kalpa. Check driving stages, road access and dates.","How should I plan a winter Spiti road trip?","Confirm a winter-suitable vehicle, experienced driver, realistic driving stages, a weather buffer and an alternate plan if a high-village road is closed."],["kinnaur-spiti-winter-group-tour-23-jan-2027","Kinnaur and Spiti Winter Group Tour 2027 | 8 Days","Plan a late-January Kinnaur and Spiti group journey via Sangla, Tabo, Kaza and Kalpa. Compare route and current departure options.","Is Chitkul included in a winter Kinnaur–Spiti trip?","Chitkul is a possible side trip only when road, weather and daylight allow. Check whether the detour is included before departure."],["spiti-valley-winter-expedition-30-jan-2027","Late January Spiti Winter Expedition 2027 | 8 Days","Explore a late-January winter Spiti expedition from Chandigarh via Kinnaur. Check route, stay preparation and current travel dates.","What should I pack for late-January Spiti?","Pack thermal layers, an insulated jacket, gloves, warm socks, grippy footwear, sun protection and personal medication. Confirm room heating and carry a flexible return plan."],["kinnaur-valley-tour-package","Kinnaur Valley Group Tour Package | 6 Days","Compare a six-day Kinnaur Valley group trip, pickup options, sightseeing, stays and a written quote from a local Himachal operator.","Can I combine Kinnaur with Spiti?","Compare the Kinnaur itinerary with the longer Spiti group itinerary; extending the route requires additional nights and road-access checks."],["kinnaur-sangla-chitkul-tour","Sangla Chitkul Kinnaur Tour Package | 6 Days","Plan a six-day Sangla and Chitkul Kinnaur holiday. Review overnight stops, pickup options and road-dependent sightseeing before requesting a quote.","Can we visit Chitkul in winter?","Access can be restricted by snow and road conditions. Ask whether Sangla is the overnight base and what alternate sightseeing is planned if Chitkul is inaccessible."],["kinnaur-kalpa-tour-package","Kalpa Kinnaur Tour Package | 5 Days","Compare a five-day Kalpa and Kinnaur trip, driving schedule, mountain viewpoints and pickup options. Request current dates and a quote.","Will we see Kinner Kailash from Kalpa?","Mountain visibility depends on clouds and weather. Ask about the stay location and whether the itinerary leaves daylight time for viewpoints."],["manali-tour-package","Manali Group Tour Package | 5 Days","Explore a five-day Manali group trip from Delhi or Chandigarh. Check sightseeing, transport, accommodation and current travel dates.","Are Solang Valley activities included?","Check the written inclusions; adventure activities, equipment and access fees are separate unless explicitly included."],["manali-family-tour-package","Manali Family Tour Package | 5 Days","Plan a five-day Manali family holiday with pickup, stay and sightseeing options. Request a quote based on adults, children and rooms.","How should families plan Manali sightseeing?","Share children's ages and mobility needs before booking. Confirm hotel access, meal arrangements, vehicle seating and suitable optional sightseeing."],["manali-adventure-tour","Manali Adventure Tour Package | 6 Days","Explore a six-day Manali adventure trip with sightseeing and travel arrangements. Check activity access, pickup and final inclusions.","Are adventure activities guaranteed?","No. Activities depend on weather, operator rules, participant eligibility and local restrictions. Confirm costs, equipment and safety arrangements."],["narkanda-tour-package","Narkanda Group Tour Package | 4 Days","Plan a four-day Narkanda tour via Shimla. Compare mountain sightseeing, stays, group transport and pickup from Delhi or Chandigarh.","Is Hatu Peak accessible on this Narkanda trip?","Hatu access depends on road conditions and the planned itinerary; ask about a safe alternative when snow blocks the road."],["narkanda-snow-tour","Narkanda Snow Tour Package | 4-Day Winter Trip","Explore a four-day winter Narkanda holiday via Shimla. Check snow-season sightseeing, road access, stay and pickup options.","Does Narkanda get snow in January?","Snow is possible in winter, but timing, depth and accessible viewpoints vary. Check weather and local road information shortly before travel."],["narkanda-weekend-getaway","Narkanda Weekend Getaway | 3 Days","Plan a three-day Narkanda weekend trip with accommodation, local sightseeing and pickup on request. Compare dates and a current quote.","Is a weekend enough for Narkanda?","A two-night trip allows time for local scenery if travel time is manageable. Confirm pickup, return timing and season-dependent side trips."],["shimla-tour-package","Shimla Group Tour Package | 4 Days","Explore a four-day Shimla group trip with Kufri and Narkanda itinerary details. Check stays, sightseeing, pickup and a current quote.","What should I plan for Shimla and Kufri sightseeing?","Allow for traffic, walking and weather-dependent access. Check included stops and ask about parking or optional activity fees."],["shimla-family-tour-package","Shimla Family Tour Package | 5 Days","Plan a five-day Shimla family holiday with Narkanda, accommodation and transport options. Request a quote based on your family size.","Can we customise the Shimla family itinerary?","Ask for suitable room occupancy, meal preferences, comfortable travel stages and sightseeing alternatives for children or older travellers."],["shimla-weekend-tour","Shimla Weekend Tour Package | 4 Days","Plan a short Shimla and Narkanda holiday with a four-day itinerary. Compare pickup, accommodation and sightseeing before requesting dates.","How much time should I allow for the return journey?","Confirm pickup and return point and allow for hill traffic, weather delays and onward rail or flight connections."],["winter-spiti-valley-8-day-tour","Winter Spiti Valley 8-Day Tour | Itinerary & Cost","Compare the seven-night winter Spiti itinerary, daily route, stays and current booking options via Kinnaur and Kaza.","Why allow eight days for winter Spiti?","The longer itinerary spreads the mountain drive across several overnight stops. Retain a weather buffer and confirm daily travel times."],["spiti-kinnaur-valley-7-day-tour","Spiti Kinnaur 7-Day Tour Package | Route & Cost","Compare the six-night Spiti and Kinnaur itinerary, sightseeing, overnight stops and booking details with longer winter tours.","Is seven days enough for Spiti and Kinnaur?","Compare driving stages and altitude gain with the eight-day option. Choose a longer trip if you need more rest or flexibility for weather delays."],["shimla-kinnaur-valley-5-day-tour","Shimla Kinnaur 5-Day Tour Package | Route & Price","Plan a four-night Shimla and Kinnaur tour with day-wise stops, accommodation and booking options. Review road access before travel.","Should I add Spiti to a five-day Kinnaur trip?","A Spiti extension normally needs extra travel days and altitude planning. Compare a dedicated Spiti itinerary instead of compressing high-altitude driving."],["shimla-narkanda-jibhi-5-day-tour","Shimla Narkanda Jibhi Tour Package | 5-Day Itinerary","Compare a five-day Shimla, Narkanda and Jibhi holiday with driving stages, stays and trip options. Request a written quote.","Can I visit Jibhi and Narkanda in five days?","Review driving stages and allow for weather, traffic and arrival times; prioritise fewer stops if conditions make the full itinerary impractical."]]''')
PACKAGE_SEARCH = {r[0] + "/index.html": r[1:] for r in PACKAGE_SEARCH}
package_search_applied = set()

def package_search_html(html, name):
    if name not in PACKAGE_SEARCH:
        return html
    title, description, question, answer = PACKAGE_SEARCH[name]
    original_title = re.search(r"<title>(.*?)</title>", html, re.S)
    if not original_title:
        raise SystemExit("Missing package title: " + name)
    # Reuse only the price already published in the source title, never invent a price.
    price = re.search(r"₹[\d,]+", original_title[1])
    if price:
        title += " from " + price[0]
        description += " Advertised starting price: " + price[0] + " per person; confirm final quote."
    html = re.sub(r"<title>[\s\S]*?</title>", lambda m: "<title>" + escape(title) + "</title>", html, count=1)
    for pattern, value in [
        (r'(<meta name="description" content=")[^"]*(")', description),
        (r'(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")', title),
        (r'(<meta (?:property="og:description"|name="twitter:description") content=")[^"]*(")', description),
    ]:
        html = re.sub(pattern, lambda m: m[1] + escape(value, quote=True) + m[2], html)
    def update_schema(m):
        try:
            data = json.loads(m[2])
        except ValueError:
            return m[0]
        nodes = data.get("@graph", [data]) if isinstance(data, dict) else data
        changed = False
        for node in nodes:
            if isinstance(node, dict) and node.get("@type") == "WebPage":
                node["name"], node["description"] = title, description
                changed = True
        return m[1] + json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c") + m[3] if changed else m[0]
    html = re.sub(r'(<script type="application/ld\+json">)([\s\S]*?)(</script>)', update_schema, html)
    spiti = "spiti" in name
    if spiti:
        preparation = ("Allow time to acclimatise and discuss altitude suitability with a clinician. "
            "If symptoms worsen, stop ascending and seek medical help; severe symptoms require urgent care and descent when safe. "
            "Confirm room heating, bedding, toilets, water, vehicle suitability, network limitations and a weather buffer. "
            "Carry photo ID; foreign nationals should check applicable inner-line permit requirements for the Kinnaur approach.")
        links = [("/spiti-valley-tours/", "Compare Spiti tour packages"), ("/spiti-tour-from-delhi/", "Delhi pickup"), ("/spiti-tour-from-chandigarh/", "Chandigarh pickup"), ("/blog/winter-spiti-stay-checklist-2027/", "Winter stay checklist"), ("/blog/spiti-valley-tour-cost-2027-guide/", "Trip cost guide"), ("https://hplahaulspiti.nic.in/road-status/", "Official road status"), ("https://hplahaulspiti.nic.in/travel-advisory/", "District travel advisory")]
    else:
        preparation = ("Check weather, road access, hotel approach and parking. Carry photo ID, warm layers, personal medicines and cash for areas with unreliable connectivity. Tell the team about accessibility or dietary requirements.")
        links = [("/packages/", "Compare Himachal tour packages"), ("/smart-travel-hub/", "Travel planner")]
        if "kinnaur" in name:
            links += [("/kinnaur-tours/", "Kinnaur tours"), ("/blog/best-time-visit-kinnaur-2027/", "Season guide"), ("https://himachaltourism.gov.in/destination/kinnaur/", "Official Kinnaur tourism")]
        elif "manali" in name:
            links += [("https://himachaltourism.gov.in/destination/manali/", "Official Manali tourism")]
        elif "narkanda" in name:
            links += [("/narkanda-tours/", "Narkanda tours"), ("/blog/narkanda-winter-travel-guide-2027/", "Narkanda winter guide"), ("https://himachaltourism.gov.in/destination/shimla/", "Official Shimla district tourism")]
        else:
            links += [("https://himachaltourism.gov.in/destination/shimla/", "Official Shimla tourism")]
    link_html = " · ".join('<a href="' + escape(url, quote=True) + '">' + escape(label) + '</a>' for url, label in links)
    markup = ('<div id="hoe-traveller-planning-20261204"><h3>Traveller questions and booking checklist</h3>'
        '<details open><summary>' + escape(question) + '</summary><p>' + escape(answer) + '</p></details>'
        '<details><summary>What affects the final package cost?</summary><p>Check the price for your dates, number of travellers, pickup point, room sharing and vehicle. Request an itemised written quote including accommodation, meals, taxes where applicable, sightseeing and additional costs. Do not arrange non-refundable onward travel until your booking is confirmed.</p></details>'
        '<details><summary>What should I confirm before departure?</summary><p>' + escape(preparation) + '</p></details>'
        '<p><strong>Plan and compare:</strong> ' + link_html + '.</p>'
        '<p><a href="#options">Check package options and request your preferred travel dates</a>.</p></div>')
    if 'id="hoe-traveller-planning-20261204"' not in html:
        html, count = re.subn(r'(<section\b[^>]*\bid="trip"[^>]*>[\s\S]*?)(</section>)', lambda m: m[1] + markup + m[2], html, count=1)
        if count != 1:
            raise SystemExit("Missing package trip section: " + name)
    if 'id="hoe-package-booking-guide"' not in html:
        guide = ('<div id="hoe-package-booking-guide"><h3>Practical travel and booking guide</h3>'
            '<dl><dt>What is the total trip cost?</dt><dd>Confirm the quote for your dates, group size, pickup and drop, room sharing, vehicle, meals, applicable taxes and optional activities.</dd>'
            '<dt>How long are the daily drives?</dt><dd>Review the day-wise route and overnight stops above. Ask for estimated kilometres and driving hours for your departure; mountain traffic, snow and road works can change timings.</dd>'
            '<dt>What are the accommodation arrangements?</dt><dd>Confirm property names, room occupancy, bathroom facilities, meal plan and any heating charges in writing.</dd>'
            '<dt>Can families, couples and solo travellers book?</dt><dd>Share ages, group size, mobility requirements and room preferences to check whether shared or private travel suits your group.</dd>'
            '<dt>What should I check before paying?</dt><dd>Request written inclusions, exclusions, payment schedule, cancellation terms, weather contingency and emergency contact. Confirm your booking before arranging non-refundable onward travel.</dd></dl></div>')
        html, count = re.subn(r'(<section\b[^>]*\bid="trip"[^>]*>[\s\S]*?)(</section>)', lambda m: m[1] + guide + m[2], html, count=1)
        if count != 1:
            raise SystemExit("Missing booking guide section: " + name)
    # Connect the visible booking guidance to the existing trip entity without inventing offers.
    def enrich_trip_graph(m):
        try:
            data = json.loads(m[2])
        except ValueError:
            return m[0]
        nodes = data.get("@graph", [data]) if isinstance(data, dict) else data
        if not isinstance(nodes, list):
            return m[0]
        trip = next((n for n in nodes if isinstance(n, dict) and n.get("@type") == "TouristTrip"), None)
        page = next((n for n in nodes if isinstance(n, dict) and n.get("@type") == "WebPage"), None)
        if not trip or not page or not trip.get("@id") or not page.get("url"):
            return m[0]
        page["mainEntity"] = {"@id": trip["@id"]}
        page["about"] = {"@id": trip["@id"]}
        page["inLanguage"] = "en-IN"
        trip["mainEntityOfPage"] = {"@id": page.get("@id", page["url"])}
        itinerary = trip.get("itinerary")
        if isinstance(itinerary, dict) and isinstance(itinerary.get("itemListElement"), list):
            itinerary["numberOfItems"] = len(itinerary["itemListElement"])
            itinerary["itemListOrder"] = "https://schema.org/ItemListOrderAscending"
        return m[1] + json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c") + m[3]
    html = re.sub(r'(<script type="application/ld\+json">)([\s\S]*?)(</script>)', enrich_trip_graph, html)
    # Destination-specific guidance and related package links, derived from the existing catalogue.
    if 'id="hoe-destination-guide"' not in html:
        if spiti:
            advice = "For winter departures via Kinnaur, confirm NH5 access, heated stays and daylight driving. High villages may be inaccessible; allow acclimatisation and a flexible return. Carry insulated layers, gloves, sun protection and offline maps."
            related = [p for p in PACKAGE_SEARCH if "spiti" in p and p != name]
        elif "kinnaur" in name:
            advice = "Allow extra time on the Sutlej and Baspa valley roads. Sangla, Chitkul and Kalpa access varies by weather; confirm the actual overnight base and alternate stops. Carry warm layers and cash."
            related = [p for p in PACKAGE_SEARCH if "kinnaur" in p and "spiti" not in p and p != name]
        elif "manali" in name:
            advice = "Confirm seasonal access to Solang and other high viewpoints, local traffic restrictions and activity charges. Pack layers and walking shoes; families should check hotel access and suitable sightseeing."
            related = [p for p in PACKAGE_SEARCH if "manali" in p and p != name]
        elif "narkanda" in name:
            advice = "Winter snow and ice can restrict Hatu Peak and forest roads. Ask about safe alternate viewpoints, heating and parking. For Jibhi extensions, confirm the actual route and driving time."
            related = [p for p in PACKAGE_SEARCH if "narkanda" in p and p != name]
        else:
            advice = "Allow time for Shimla traffic, pedestrian-only areas and hotel access. Confirm Kufri road conditions, parking and optional activity fees. Carry layers and comfortable walking shoes."
            related = [p for p in PACKAGE_SEARCH if "shimla" in p and p != name]
        related = related[:4]
        related_html = "".join('<li><a href="/' + escape(p.removesuffix("index.html"), quote=True) + '">' + escape(PACKAGE_SEARCH[p][0]) + '</a></li>' for p in related)
        guide = '<div id="hoe-destination-guide"><h3>Destination travel tips</h3><p>' + escape(advice) + '</p><h3>Compare related tour packages</h3><ul>' + related_html + '</ul></div>'
        html, count = re.subn(r'(<section\b[^>]*\bid="trip"[^>]*>[\s\S]*?)(</section>)', lambda m: m[1] + guide + m[2], html, count=1)
        if count != 1:
            raise SystemExit("Missing destination guide: " + name)
    package_search_applied.add(name)
    return html


# The approved Spiti page is the shared design reference for public guests.
# Apply to sitemap pages and public service entry points, not staff or admin.
spiti_design_pages = {urlsplit(url).path.lstrip("/") + "index.html" for url in re.findall(r'<loc>(.*?)</loc>', sitemap)}
spiti_design_pages |= {"tour-detail.html", "itinerary.html", "travel-package.html", "build-your-trip/index.html", "itineraries/index.html", "cabs/index.html", "hotels/index.html", "gallery/index.html", "contact/index.html"}
spiti_design_applied = set()
def apply_spiti_reference(html, name):
    if name not in spiti_design_pages or private_names.search(name):
        return html
    def root_class(match):
        tag = match.group(0)
        if re.search(r'\bclass=["\']', tag):
            return re.sub(r'(\bclass=["\'])([^"\']*)(["\'])', lambda m: m[1] + m[2] + ("" if "hoe-editorial-guest" in m[2].split() else " hoe-editorial-guest") + m[3], tag, count=1)
        return tag[:-1] + ' class="hoe-editorial-guest">'
    html = re.sub(r'<html\b[^>]*>', root_class, html, count=1, flags=re.I)
    # Version the same asset everywhere; avoid another stylesheet download.
    css_url = "/hoe-editorial-guest-v1.css?v=shared-runtime-css-20261218-v1"
    js_url = "/hoe-editorial-guest-v1.js?v=shared-runtime-css-20261218-v1"
    css_pattern = r'/hoe-editorial-guest-v1\.css(?:\?[^"\']*)?'
    js_pattern = r'/hoe-editorial-guest-v1\.js(?:\?[^"\']*)?'
    if re.search(css_pattern, html):
        html = re.sub(css_pattern, css_url, html)
    else:
        html = re.sub(r'</head>', lambda m: '<link rel="stylesheet" href="' + css_url + '">' + m[0], html, count=1, flags=re.I)
    if re.search(js_pattern, html):
        html = re.sub(js_pattern, js_url, html)
    else:
        html = re.sub(r'</body>', lambda m: '<script src="' + js_url + '" defer></script>' + m[0], html, count=1, flags=re.I)
    # Use the page's own declared destination photo, not an unrelated stock image.
    # Only fill a missing editorial hero, never replace a custom catalogue photo.
    if name != "index.html" and not re.search(r"(?:privacy-policy|group-departures|live-departures|/cabs/)", "/" + name):
        og = re.search(r'<meta\b[^>]*property=["\']og:image["\'][^>]*content=["\']([^"\']+)["\']', html, re.I)
        if og:
            photo_path = urlsplit(og[1]).path
            photo_host = urlsplit(og[1]).hostname
            destination_images = {"/spiti.jpg": ("spiti", "Spiti Valley mountain landscape", 1350, 1800), "/kinnaur.jpg": ("kinnaur", "Kinnaur Valley mountain landscape", 1200, 1600), "/narkanda.jpg": ("narkanda", "Narkanda Himalayan landscape", 1013, 1800), "/manali.jpg": ("manali", "Manali Himalayan landscape", 0, 0), "/shimla.jpg": ("shimla", "Shimla Himalayan landscape", 0, 0)}
            if photo_host == "himalayanexpedition.co.in" and photo_path in destination_images:
                key, alt, width, height = destination_images[photo_path]
                variants = [w for w in (320, 480, 640, 720, 960, 1200) if (root / f"responsive-media/{key}-{w}.webp").is_file()]
                source = f"/responsive-media/{key}-{640 if 640 in variants else variants[0]}.webp" if variants else photo_path
                dimensions = f' width="{width}" height="{height}"' if width and height else ""
                srcset = (' srcset="' + ", ".join(f"/responsive-media/{key}-{w}.webp {w}w" for w in variants) + '" sizes="(max-width:760px) 90vw, 960px"') if variants else ""
                def fill_hero(match):
                    block = match[0]
                    if re.search(r'<(?:img|picture|video)\b', block, re.I):
                        return block
                    image = '<img class="hoe-reference-hero-photo" src="' + escape(source, quote=True) + '" alt="' + escape(alt, quote=True) + '"' + dimensions + srcset + ' decoding="async" loading="eager">'
                    return block[:-9] + image + '</header>'
                if (root / source.lstrip("/")).is_file():
                    html = re.sub(r'<header\b[^>]*class=["\'][^"\']*\bhero\b[^"\']*["\'][^>]*>[\s\S]*?</header>', fill_hero, html, count=1, flags=re.I)
    spiti_design_applied.add(name)
    return html

# Figma reference typography: native SF on Apple; equivalent local UI fonts elsewhere.
# Preserve brand wordmarks, icon fonts, layout, colour palette and booking logic.
apple_type_css = """
html[data-hoe-apple-type]{--hoe-apple-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",Roboto,"Noto Sans",system-ui,Arial,sans-serif;--hoe-font:var(--hoe-apple-font);--hoe-ui-font:var(--hoe-apple-font)}
html[data-hoe-apple-type][data-hoe-apple-type] body,
html[data-hoe-apple-type][data-hoe-apple-type] body :is(main,header,footer,nav,section,article,aside,dialog,form),
html[data-hoe-apple-type][data-hoe-apple-type] body :is(h1,h2,h3,h4,h5,h6,p,li,dt,dd,label,legend,blockquote,figcaption,summary,th,td,input,textarea,select,button,a,small,strong,b,span):not(:where(.brand,.brand *, .wp-wordmark,.wp-wordmark *, .wordmark,.wordmark *, .logo,.logo *, .hoe-mobile-3d-logo,.hoe-mobile-3d-logo *, .material-icons,.material-icons-outlined,.material-symbols-outlined,.material-symbols-rounded,.fa,.fas,.far,.fab,[class^="icon-"],[class*=" icon-"],[class^="fa-"],[class*=" fa-"],[aria-hidden="true"],[aria-hidden="true"] *)){
  font-family:var(--hoe-apple-font)!important;
}
html[data-hoe-apple-type][data-hoe-apple-type] body :is(h1,h2,h3,h4,h5,h6):not(:where(.brand,.brand *, .wp-wordmark,.wp-wordmark *, .wordmark,.wordmark *, .logo,.logo *)){
  letter-spacing:-.025em;
  font-optical-sizing:auto;
}
html[data-hoe-apple-type] body :is(button,input,select,textarea){font-optical-sizing:auto}
html[data-hoe-apple-type] body :is(.price,.package-price,.tour-price,.wp-result-price){font-variant-numeric:tabular-nums}
"""
apple_type_applied = set()
def apply_apple_typography(html, name):
    if private_names.search(name) or re.search(r'(?:^|/)(?:b2b-sales-desk|internal[^/]*)(?:[./]|$)', name, re.I):
        return html
    if not re.search(r'<html\b', html, re.I) or not re.search(r'<head\b', html, re.I) or not re.search(r'<body\b', html, re.I):
        return html
    if 'id="hoe-apple-typography-v1"' in html:
        raise SystemExit("Duplicate public typography: " + name)
    html = re.sub(r'<html\b', '<html data-hoe-apple-type="v1"', html, count=1, flags=re.I)
    style = '<style id="hoe-apple-typography-v1">' + apple_type_css + '</style>\n'
    html, changed = re.subn(r'</head>', lambda m: style + m[0], html, count=1, flags=re.I)
    if changed != 1:
        raise SystemExit("Missing typography head: " + name)
    apple_type_applied.add(name)
    return html


# One first-paint hamburger design across every public HTML document.
# Keep the native details/summary toggle and the existing navigation links.
slider_menu_icon = "<span class=\"hoe-menu-slider-icon\" aria-hidden=\"true\"><span class=\"hoe-menu-slider-bar hoe-menu-slider-bar1\"></span><span class=\"hoe-menu-slider-bar hoe-menu-slider-bar2\"></span></span>"
slider_menu_style = "<style id=\"hoe-slider-menu-style\">\n html body #winter-pilot-header#winter-pilot-header .wp-menu > summary.hoe-slider-menu-toggle{list-style:none!important;transition:transform .18s ease,box-shadow .2s ease!important;flex-shrink:0}\n html body #winter-pilot-header .wp-menu > summary.hoe-slider-menu-toggle::-webkit-details-marker{display:none!important}\n html body #winter-pilot-header .wp-menu > summary.hoe-slider-menu-toggle::marker{content:\"\"}\n html body #winter-pilot-header .wp-menu > summary.hoe-slider-menu-toggle:focus-visible{outline:2px solid #f28b45!important;outline-offset:3px!important}\n html body #winter-pilot-header .wp-menu > summary.hoe-slider-menu-toggle:active{transform:scale(.94)!important}\n html body #winter-pilot-header#winter-pilot-header .hoe-menu-slider-icon{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:6px!important;width:24px!important;height:24px!important;flex:none!important;pointer-events:none!important}\n html body #winter-pilot-header#winter-pilot-header .hoe-menu-slider-icon > .hoe-menu-slider-bar{display:block!important;position:relative!important;width:22px!important;height:2px!important;min-height:2px!important;flex:none!important;margin:0!important;padding:0!important;border-radius:2px!important;background:#f2ebdc!important;box-shadow:none!important}\n html body #winter-pilot-header#winter-pilot-header .hoe-menu-slider-bar::before{content:\"\"!important;position:absolute!important;top:50%!important;left:calc(50% - 4px)!important;box-sizing:border-box!important;width:8px!important;height:8px!important;border-radius:50%!important;background:#f28b45!important;border:2px solid #fcf7ee!important;box-shadow:0 0 4px #f28b4560!important;transition:transform .3s ease!important}\n html body #winter-pilot-header .hoe-menu-slider-bar1::before{transform:translate(-4px,-50%)}\n html body #winter-pilot-header .hoe-menu-slider-bar2::before{transform:translate(4px,-50%)}\n html body #winter-pilot-header .wp-menu[open] .hoe-menu-slider-bar1::before,html body #winter-pilot-header summary.hoe-slider-menu-toggle:focus-visible .hoe-menu-slider-bar1::before{transform:translate(4px,-50%)}\n html body #winter-pilot-header .wp-menu[open] .hoe-menu-slider-bar2::before,html body #winter-pilot-header summary.hoe-slider-menu-toggle:focus-visible .hoe-menu-slider-bar2::before{transform:translate(-4px,-50%)}\n @media(hover:hover){html body #winter-pilot-header summary.hoe-slider-menu-toggle:hover .hoe-menu-slider-bar1::before{transform:translate(4px,-50%)}html body #winter-pilot-header summary.hoe-slider-menu-toggle:hover .hoe-menu-slider-bar2::before{transform:translate(-4px,-50%)}}\n @media(prefers-reduced-motion:reduce){html body #winter-pilot-header .hoe-slider-menu-toggle,html body #winter-pilot-header .hoe-menu-slider-bar::before{transition:none!important}}\n \nhtml body #winter-pilot-header#winter-pilot-header .wp-menu > summary.hoe-slider-menu-toggle{display:flex!important;align-items:center!important;justify-content:center!important;width:45px!important;height:45px!important;min-width:45px!important;min-height:45px!important;box-sizing:border-box!important;padding:0!important;border-radius:10px!important;background:#14283e!important;border:1px solid #d8cbb5!important;box-shadow:0 0 0 2px #f2ebdc!important;cursor:pointer!important}\nhtml.hoe-unified-menu body .header-menu-toggle{display:none!important}</style>"
slider_menu_applied = set()
def apply_slider_menu(html, name):
    if private_names.search(name) or re.search(r'(?:^|/)(?:b2b-sales-desk|internal[^/]*)(?:[./]|$)', name, re.I):
        return html
    if 'id="winter-pilot-header"' not in html:
        if name in spiti_design_pages:
            raise SystemExit("Public header missing: " + name)
        return html
    pattern = r'(<details\b[^>]*\bclass=["\'][^"\']*\bwp-menu\b[^"\']*["\'][^>]*>\s*)<summary\b[^>]*>[\s\S]*?</summary>'
    def replace_menu(match):
        return match[1] + '<summary class="hoe-slider-menu-toggle" aria-label="Navigation menu">' + slider_menu_icon + '</summary>'
    html, changed = re.subn(pattern, replace_menu, html, flags=re.I)
    if changed != 1:
        raise SystemExit("Expected exactly one public hamburger: " + name + " (found " + str(changed) + ")")
    # Inline the tiny design so the old SVG cannot flash during deferred JS startup.
    html = re.sub(r'<style\b[^>]*\bid=["\']hoe-slider-menu-style["\'][^>]*>[\s\S]*?</style>', '', html, flags=re.I)
    html = re.sub(r'</head>', lambda m: slider_menu_style + m[0], html, count=1, flags=re.I)
    def add_root_class(match):
        tag = match[0]
        if re.search(r'\bclass=["\']', tag):
            return re.sub(r'(\bclass=["\'])([^"\']*)(["\'])', lambda m: m[1] + m[2] + ("" if "hoe-unified-menu" in m[2].split() else " hoe-unified-menu") + m[3], tag, count=1)
        return tag[:-1] + ' class="hoe-unified-menu">'
    html = re.sub(r'<html\b[^>]*>', add_root_class, html, count=1, flags=re.I)
    slider_menu_applied.add(name)
    return html

# One accessible checkbox treatment across all published HTML, including dynamic forms.
# Keep native inputs, labels, validation, event listeners and checked values intact.
checkbox_css = """
/* From Uiverse.io by vishnupprajapat - https://uiverse.io/vishnupprajapat/wicked-catfish-29
MIT License, Copyright (c) vishnupprajapat */
@layer hoeUiverseCheckbox {
@supports (appearance:none) {
html:root body input[type="checkbox"]:not([hidden]) {
  -webkit-appearance:none!important;appearance:none!important;
  box-sizing:border-box!important;width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;max-width:18px!important;max-height:18px!important;
  flex:0 0 18px!important;padding:0!important;vertical-align:middle!important;
  border:1px solid #9098a9!important;border-radius:3px!important;
  background-color:#fff!important;background-image:none!important;background-repeat:no-repeat!important;background-position:center!important;background-size:12px 10px;
  cursor:pointer;transition:border-color .2s ease,background-color .2s ease!important;
}
@media(hover:hover) {
html:root body input[type="checkbox"]:not([hidden]):not(:disabled):hover,
html:root body label:hover input[type="checkbox"]:not([hidden]):not(:disabled) {border-color:#506eec!important}
}
html:root body input[type="checkbox"]:not([hidden]):checked {
  background-color:#506eec!important;border-color:#506eec!important;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 10'%3E%3Cpolyline points='1.5 6 4.5 9 10.5 1' fill='none' stroke='%23ffffff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")!important;
}
html:root body input[type="checkbox"]:not([hidden]):checked:not(:disabled) {animation:hoe-checkbox-wave-46 .6s ease both!important}
html:root body input[type="checkbox"]:not([hidden]):indeterminate {
 background-color:#506eec!important;border-color:#506eec!important;
 background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 10'%3E%3Cpath d='M2 5h8' stroke='%23ffffff' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E")!important;
 animation:none!important;
}
/* Pointer activation must not draw an outside focus rectangle. Keyboard focus remains visible inside the control. */
html:root body input[type="checkbox"]:not([hidden]):focus {outline:none!important;outline-offset:0!important}
html:root body input[type="checkbox"]:not([hidden]):focus-visible {outline:none!important;box-shadow:inset 0 0 0 2px #14283e!important}
html:root body :is(button,input[type="button"],input[type="submit"],a[role="button"],a.btn,a.button,a.cta,a.cta-button,a.hoe-hero-cta,a.hoe-4x4-cta,a.wx-cta,a.hoe-destination-details,a.mobile-departure-cta):focus:not(:focus-visible){outline:none!important;outline-offset:0!important}
html:root body :is(button,input[type="button"],input[type="submit"],a[role="button"],a.btn,a.button,a.cta,a.cta-button,a.hoe-hero-cta,a.hoe-4x4-cta,a.wx-cta,a.hoe-destination-details,a.mobile-departure-cta):active:not(:focus-visible){outline:none!important;outline-offset:0!important}
html:root body input[type="checkbox"]:not([hidden]):disabled {opacity:.5!important;cursor:not-allowed!important;animation:none!important}
@keyframes hoe-checkbox-wave-46 {
 0% {transform:scale(1);box-shadow:0 0 0 0 #506eec90;background-size:0 0}
 25% {transform:scale(.9);background-size:0 0}
 60% {transform:scale(1);background-size:12px 10px}
 100% {transform:scale(1);box-shadow:0 0 0 12px #506eec00;background-size:12px 10px}
}
@media(prefers-reduced-motion:reduce) {
 html:root body input[type="checkbox"]:not([hidden]) {animation:none!important;transition:none!important}
}
@media(forced-colors:active) {
 html:root body input[type="checkbox"]:not([hidden]) {-webkit-appearance:auto!important;appearance:auto!important;background:none!important;border:revert!important;animation:none!important;accent-color:auto!important}
}
}
}
"""
def apply_uiverse_checkboxes(html, name):
    if not re.search(r'<head\b', html, re.I) or not re.search(r'<body\b', html, re.I):
        return html
    if 'id="hoe-uiverse-checkbox-v1"' in html:
        raise SystemExit("Duplicate shared checkbox style: " + name)
    style = '<style id="hoe-uiverse-checkbox-v1">' + checkbox_css + '</style>\n'
    # Declare our important cascade layer before existing layered component rules,
    # while keeping the charset declaration in its original position.
    charset = re.search(r'<meta\b[^>]*\bcharset\s*=[^>]+>', html, re.I)
    head = re.search(r'<head\b[^>]*>', html, re.I)
    at = charset.end() if charset and charset.start() > head.end() and charset.start() - head.end() < 512 else head.end()
    return html[:at] + '\n' + style + html[at:]

# Remove text underlines from public button controls and linked cab names only.
button_label_style = """<style id="hoe-button-labels-v1">
@layer hoeButtonLabels {
html body :is(button,input[type="button"],input[type="submit"],input[type="reset"],a[role="button"],a.btn,a.button,a.cta,a.primary,a.secondary,a.book-btn,a.enquiry-btn,a.cta-button,a.hoe-hero-cta,a.hoe-4x4-cta,a.wx-cta,a.hoe-destination-details,a.mobile-departure-cta,a.hoe-inventory-link,a[class^="btn-"],a[class*=" btn-"],a[class$="-btn"],a[class*="-btn "],a[class$="-cta"],a[class*="-cta "],.cta > a,.cta > p > a,.cta-box > a,.actions > a,.hoe-inventory-table td:first-child > a[href^="/cabs/"]){
text-decoration:none!important;
}
}
</style>"""
def apply_button_labels(html, name):
    if private_names.search(name) or not re.search(r'<head\b', html, re.I):
        return html
    head = re.search(r'<head\b[^>]*>', html, re.I)
    charset = re.search(r'<meta\b[^>]*\bcharset\s*=[^>]+>', html, re.I)
    at = charset.end() if charset and charset.start() > head.end() and charset.start() - head.end() < 512 else head.end()
    return html[:at] + '\n' + button_label_style + '\n' + html[at:]

# All deployed documents use the same progressive select enhancement, including
# first-paint shells and private tools; native controls remain in their forms.
glass_select_script = '<script src="/hoe-glass-select.js?v=20261216-v2" defer></script>'
glass_select_pages = set()
def apply_glass_select(html, name):
    if not re.search(r'<head\b', html, re.I) or not re.search(r'<body\b', html, re.I):
        return html
    if '/hoe-glass-select.js' not in html:
        html, changed = re.subn(r'</head>', lambda m: glass_select_script + '\n' + m[0], html, count=1, flags=re.I)
        if changed != 1:
            raise SystemExit("Missing head for shared dropdown: " + name)
    if html.count('/hoe-glass-select.js') != 1:
        raise SystemExit("Duplicate shared dropdown script: " + name)
    glass_select_pages.add(name)
    return html

count = 0
for name in filter(None, tracked):
    if name in retired:
        continue
    path = Path(name)
    if any(part.startswith(".") for part in path.parts) or path.parts[0] in excluded or name.lower() == "readme.txt" or path.suffix.lower() not in extensions:
        continue
    source = root / path
    if source.is_symlink() or not source.is_file():
        raise SystemExit(f"Unexpected public file: {name}")
    if source.stat().st_size > 25 * 1024 * 1024:
        raise SystemExit(f"Asset exceeds Pages limit: {name}")
    target = dist / path
    target.parent.mkdir(parents=True, exist_ok=True)
    if path.suffix.lower() == ".html":
        html = source.read_text(encoding="utf-8")
        # The existing desktop theme must be present before first paint, not
        # injected by the deferred shared-header script after layout.
        if 'data-hoe-theme="page"' in html and not re.search(r'<link\b[^>]*href=["\']/hoe-desktop-theme(?:-stable-20261128)?\.css\b', html, re.I):
            link = '<link rel="stylesheet" href="/hoe-desktop-theme.css?v=1" media="(min-width: 761px)" data-hoe-desktop-theme="true">\n'
            html, changed = re.subn(r'</head>', lambda m: link + m.group(0), html, count=1, flags=re.I)
            if changed != 1:
                raise SystemExit(f"Missing head on themed page: {name}")
        rendered = apply_spiti_reference(correct_new_year_search(extend_destination_navigation(sitewide_html(package_search_html(html, name), name), name)), name)
        target.write_text(apply_button_labels(apply_glass_select(apply_uiverse_checkboxes(apply_slider_menu(apply_apple_typography(rendered, name), name), name), name), name), encoding="utf-8")
    elif path.suffix.lower() == ".css":
        css = source.read_text(encoding="utf-8")
        # Do not recolor approved brand/contrast tokens in the shared stylesheet.
        target.write_text(css if name in {"hoe-editorial-guest-v1.css", "hoe-homepage-design-system.css", "cab-detail-20261210.css", "hoe-footer-ui-20261217.css"} else recolor(css), encoding="utf-8")
    elif path.suffix.lower() == ".js" and name != "service-worker.js":
        # Only explicit injected CSS template literals, never program logic.
        js = source.read_text(encoding="utf-8")
        js = re.sub(r'((?:style|css|stylesheet)\.textContent\s*=\s*`)([^`]*)(`)', lambda m: m[1]+recolor(m[2])+m[3] if "{" in m[2] and "}" in m[2] and "${" not in m[2] else m[0], js)
        target.write_text(js, encoding="utf-8")
    elif name == "service-worker.js":
        js = source.read_text(encoding="utf-8")
        js = re.sub(r"himalayan-odyssey-shell-v\d+", "himalayan-odyssey-shell-nav-clearance-20261203-v2", js, count=1)
        target.write_text(js, encoding="utf-8")
    else:
        shutil.copyfile(source, target)
    count += 1
missing_design = {name for name in spiti_design_pages if (root / name).is_file()} - spiti_design_applied
if missing_design:
    raise SystemExit("Public design coverage incomplete: " + str(sorted(missing_design)))
print("Spiti reference design applied:", len(spiti_design_applied), "public pages")
missing_menu = spiti_design_applied - slider_menu_applied
if missing_menu:
    raise SystemExit("Public slider menu coverage incomplete: " + str(sorted(missing_menu)))
for name in slider_menu_applied:
    output = (dist / name).read_text(encoding="utf-8")
    if output.count('<summary class="hoe-slider-menu-toggle"') != 1 or output.count('id="hoe-slider-menu-style"') != 1:
        raise SystemExit("Public slider menu missing or duplicated: " + name)
print("Unified slider hamburger applied:", len(slider_menu_applied), "public pages")
for page in dist.rglob("*.html"):
    output = page.read_text(encoding="utf-8")
    if re.search(r'<head\b', output, re.I) and re.search(r'<body\b', output, re.I):
        if output.count('/hoe-glass-select.js') != 1:
            raise SystemExit("Sitewide dropdown coverage incomplete: " + str(page))
if not (dist / "hoe-glass-select.js").is_file():
    raise SystemExit("Missing shared dropdown asset")
print("Glass dropdown component applied:", len(glass_select_pages), "HTML pages")
missing_type = spiti_design_applied - apple_type_applied
if missing_type or "index.html" not in apple_type_applied:
    raise SystemExit("Public typography coverage incomplete: " + str(sorted(missing_type)))
for name in apple_type_applied:
    output = (dist / name).read_text(encoding="utf-8")
    if output.count('id="hoe-apple-typography-v1"') != 1:
        raise SystemExit("Typography missing or duplicate: " + name)
print("Apple-style typography applied:", len(apple_type_applied), "public pages")
if package_search_applied != set(PACKAGE_SEARCH):
    raise SystemExit("Package SEO coverage incomplete: " + str(set(PACKAGE_SEARCH) - package_search_applied))
print(f"Package SEO: {len(package_search_applied)} pages enhanced")
for name in PACKAGE_SEARCH:
    output = (dist / name).read_text(encoding="utf-8")
    for marker in ("hoe-traveller-planning-20261204", "hoe-package-booking-guide", "hoe-destination-guide"):
        if output.count('id="' + marker + '"') != 1:
            raise SystemExit("Missing or duplicate package content: " + name + " " + marker)
    graphs = [json.loads(m) for m in re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', output)]
    nodes = [n for g in graphs for n in (g.get("@graph", [g]) if isinstance(g, dict) else g) if isinstance(n, dict)]
    trip = next((n for n in nodes if n.get("@type") == "TouristTrip"), None)
    if not trip or not trip.get("mainEntityOfPage") or not trip.get("itinerary", {}).get("numberOfItems"):
        raise SystemExit("Incomplete trip schema: " + name)
print("Package content and schema checks passed:", len(PACKAGE_SEARCH))
# Derive AI-readable price references from the same published HTML and Offer
# used by search engines. Never hardcode a second price catalogue or seat counts.
price_refs = []
for name in sorted(PACKAGE_SEARCH):
    source_html = (root / name).read_text(encoding="utf-8")
    if not re.search(r'id="tour"[^>]*data-destination-id=', source_html):
        continue
    output = (dist / name).read_text(encoding="utf-8")
    graphs = [json.loads(m) for m in re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', output)]
    nodes = [n for g in graphs for n in (g.get("@graph", [g]) if isinstance(g, dict) else g) if isinstance(n, dict)]
    trip = next((n for n in nodes if n.get("@type") == "TouristTrip"), None)
    page = next((n for n in nodes if n.get("@type") == "WebPage"), None)
    offer = (trip or {}).get("offers", {})
    visible = re.search(r'data-trip-fact="price">From (₹[\d,]+) / person', output)
    duration = re.search(r'data-trip-fact="duration">([^<]+)', output)
    pickup = re.search(r'data-trip-fact="pickup">([^<]+)', output)
    faq = re.search(r'<section\b[^>]*id="faq"[^>]*>([\s\S]*?)</section>', output)
    if not visible or not duration or not pickup or not faq or not page or not trip:
        raise SystemExit("Missing published price facts: " + name)
    label = visible[1]
    amount = int(label[1:].replace(",", ""))
    if offer.get("priceCurrency") != "INR" or float(offer.get("price", 0)) != amount or offer.get("url") != page.get("url"):
        raise SystemExit("Offer price mismatch: " + name)
    if label not in faq[1] or label not in page.get("name", "") or label not in page.get("description", ""):
        raise SystemExit("Price mismatch across FAQ and SEO metadata: " + name)
    for key in ("name=\"description\"", "property=\"og:description\"", "name=\"twitter:description\""):
        meta = re.search(r'<meta ' + key + r' content="([^"]*)"', output)
        if not meta or label not in meta[1]:
            raise SystemExit("Missing price in metadata: " + name + " " + key)
    price_refs.append("- [" + trip["name"] + "](" + page["url"] + "): from " + label + " INR per person; " + duration[1] + "; " + pickup[1] + ".")
if len(price_refs) != 15:
    raise SystemExit("Expected 15 featured package price references, got " + str(len(price_refs)))
price_section = ("\n\n## Advertised starting prices for featured customisable packages\n"
    "These starting rates are derived from the published package pages at site build time, not a live quotation or seat inventory. "
    "Check the linked page for current pricing, traveller count, room sharing, pickup and inclusions. "
    "Fixed departures are separate: https://himalayanexpedition.co.in/group-departures/ ; "
    "live group catalogue: https://himalayanexpedition.co.in/api/v1/group-tours/catalogue .\n\n"
    + "\n".join(price_refs) + "\n")
for ai_file in ("llms.txt", "llms-full.txt"):
    target = dist / ai_file
    target.write_text(target.read_text(encoding="utf-8").rstrip() + price_section, encoding="utf-8")
print("Verified featured price parity and generated AI references:", len(price_refs))

# Optimize only public catalogue image copies; preserve original uploads and fall back on any unavailable source.
import runpy
runpy.run_path(str(root / "scripts" / "optimize-public-photos.py"))["optimize_public_photos"](root, dist)

for required in ["index.html", "404.html", "robots.txt", "sitemap.xml", "admin.html", "analytics-config.json", "website-lead-form.js"]:
    if not (dist / required).is_file():
        raise SystemExit(f"Missing required public file: {required}")
if count > 19999:
    raise SystemExit("Pages file count limit exceeded")
source_headers = (root / "_headers").read_text(encoding="utf-8") if (root / "_headers").is_file() else ""
(dist / "_headers").write_text(source_headers.rstrip() + "\n\nhttps://:project.pages.dev/*\n  X-Robots-Tag: noindex\n\nhttps://:version.:project.pages.dev/*\n  X-Robots-Tag: noindex\n", encoding="utf-8")
# Preserve explicit legacy URL redirects in the deployed static artifact.
redirect_file = root / "_redirects"
if redirect_file.is_file():
    shutil.copyfile(redirect_file, dist / "_redirects")
print(f"Cloudflare Pages artifact: {count} public files plus _headers")
