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
        font = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&amp;display=swap">'
    else:
        font = ""
    link = font + '<link rel="stylesheet" href="/hoe-editorial-sitewide-20261202.css">'
    html, changed = re.subn(r'</head>', lambda m: link + '\n' + m[0], html, count=1, flags=re.I)
    if changed != 1:
        raise SystemExit("Missing document head: " + name)
    return html


# Destination-first public navigation. Keep it in static HTML at first paint
# (including pre-rendered pages), rather than replacing links after hydration.
destination_items = (
    ("/spiti-valley-tours/", "Spiti Valley", "Spiti Valley tour packages", "M2 19 9 5l5 9 3-5 5 10H2Z M6 11l3 2 3-2"),
    ("/kinnaur-tours/", "Kinnaur", "Kinnaur tour packages", "M2 19 8 8l4 6 4-10 6 15H2Z M13 11l3 2 2-2"),
    ("/#manali-tour-packages-home", "Manali", "Manali tour packages", "M2 19 8 7l6 12 M12 19l6-13 4 13H2 M5 13l3 2 3-2 M16 11l2 2 2-2"),
    ("/narkanda-tours/", "Narkanda", "Narkanda tour packages", "M2 19 10 6l8 13H2 M7 11l3 2 3-2 M20 8v11 M17 14l3-6 3 6 M17 17l3-5 3 5"),
    ("/#shimla-tour-packages-home", "Shimla", "Shimla tour packages", "M2 19 9 7l5 8 3-5 5 9H2 M5 13l4 2 2-2 M14 19v-3h4v3"),
)
destination_css = """<style id="hoe-mountain-navigation-v1">
html body #winter-pilot-header nav.wp-dest-nav{box-sizing:border-box!important;display:flex!important;align-items:stretch!important;justify-content:safe center!important;gap:clamp(4px,1.4vw,18px)!important;max-width:100%!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:thin!important;padding:4px 12px 6px!important;white-space:nowrap!important;background:#f3ead9!important;border-top:1px solid #d8cbb5!important}
html body #winter-pilot-header nav.wp-dest-nav>a{box-sizing:border-box!important;flex:0 0 auto!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;min-width:68px!important;min-height:44px!important;padding:3px 8px!important;border-radius:8px!important;background:transparent!important;color:#14283e!important;-webkit-text-fill-color:#14283e!important;text-decoration:none!important;font:650 12px/1.2 system-ui,sans-serif!important}
html body #winter-pilot-header nav.wp-dest-nav>a svg{display:block!important;width:25px!important;height:25px!important;fill:none!important;stroke:#14283e!important;stroke-width:1.65!important;stroke-linecap:round!important;stroke-linejoin:round!important}
html body #winter-pilot-header nav.wp-dest-nav>a svg .hoe-sun{fill:#f28b45!important;stroke:none!important}
html body #winter-pilot-header nav.wp-dest-nav>a:is(:hover,:focus-visible,[aria-current=page]){background:#f28b45!important;color:#14283e!important;outline-offset:-2px!important}
html body #winter-pilot-header nav.wp-dest-nav>a:is(:hover,:focus-visible,[aria-current=page]) svg .hoe-sun{fill:#14283e!important}
html body #manali-tour-packages-home,html body #shimla-tour-packages-home{scroll-margin-top:180px}
@media(max-width:760px){html body #winter-pilot-header nav.wp-dest-nav{justify-content:flex-start!important;padding-inline:6px!important;gap:2px!important}html body #winter-pilot-header nav.wp-dest-nav>a{min-width:65px!important;padding-inline:5px!important;font-size:11px!important}}
</style>"""
def mountain_navigation(html, name):
    if private_names.search(name):
        return html
    nav_pattern = r'<nav\b[^>]*class="wp-dest-nav"[^>]*>[\s\S]*?</nav>'
    if not re.search(nav_pattern, html, re.I):
        return html
    current = "/" if name == "index.html" else "/" + name.removesuffix("index.html")
    links = []
    for href, label, description, mountains in destination_items:
        is_current = ' aria-current="page"' if href == current else ''
        links.append(f'<a href="{href}" aria-label="{description}"{is_current}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle class="hoe-sun" cx="19" cy="4" r="2.4"/><path d="{mountains}"/></svg><span>{label}<span class="hoe-nav-tours"> Tours</span></span></a>')
    nav = '<nav class="wp-dest-nav" aria-label="Himachal mountain tour destinations">' + ''.join(links) + '</nav>'
    html, replaced = re.subn(nav_pattern, lambda m: nav, html, count=1, flags=re.I)
    if replaced != 1:
        raise SystemExit("Missing destination navigation: " + name)
    # Preserve full descriptive anchor text while keeping the mobile row compact.
    style = destination_css.replace('</style>', '.hoe-nav-tours{display:inline!important}@media(max-width:760px){html body #winter-pilot-header .hoe-nav-tours{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;white-space:nowrap!important}}</style>')
    if 'id="hoe-mountain-navigation-v1"' in html:
        return html
    return re.sub(r'</head>', lambda m: style + m.group(0), html, count=1, flags=re.I)

# Validate every destination against the tracked source, including exact section IDs.
home_source = (root / "index.html").read_text(encoding="utf-8")
for href, _, _, _ in destination_items:
    parsed = urlsplit(href)
    if parsed.fragment:
        if f'id="{parsed.fragment}"' not in home_source:
            raise SystemExit("Missing destination package section: " + href)
    elif not (root / parsed.path.strip("/") / "index.html").is_file():
        raise SystemExit("Missing destination landing page: " + href)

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
        target.write_text(mountain_navigation(sitewide_html(html, name), name), encoding="utf-8")
    elif path.suffix.lower() == ".css":
        target.write_text(recolor(source.read_text(encoding="utf-8")), encoding="utf-8")
    elif path.suffix.lower() == ".js" and name != "service-worker.js":
        # Only explicit injected CSS template literals, never program logic.
        js = source.read_text(encoding="utf-8")
        js = re.sub(r'((?:style|css|stylesheet)\.textContent\s*=\s*`)([^`]*)(`)', lambda m: m[1]+recolor(m[2])+m[3] if "{" in m[2] and "}" in m[2] and "${" not in m[2] else m[0], js)
        target.write_text(js, encoding="utf-8")
    elif name == "service-worker.js":
        js = source.read_text(encoding="utf-8")
        js = re.sub(r"himalayan-odyssey-shell-v\d+", "himalayan-odyssey-shell-editorial-clean-20261203-v3", js, count=1)
        target.write_text(js, encoding="utf-8")
    else:
        shutil.copyfile(source, target)
    count += 1
for required in ["index.html", "404.html", "robots.txt", "sitemap.xml", "admin.html", "analytics-config.json", "website-lead-form.js"]:
    if not (dist / required).is_file():
        raise SystemExit(f"Missing required public file: {required}")
if count > 19999:
    raise SystemExit("Pages file count limit exceeded")
(dist / "_headers").write_text("https://:project.pages.dev/*\n  X-Robots-Tag: noindex\n\nhttps://:version.:project.pages.dev/*\n  X-Robots-Tag: noindex\n", encoding="utf-8")
print(f"Cloudflare Pages artifact: {count} public files plus _headers")
