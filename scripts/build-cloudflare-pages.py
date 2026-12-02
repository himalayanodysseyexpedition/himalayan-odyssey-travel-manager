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
        html = re.sub(r'</head>', lambda m: '<script src="/hoe-navigation-swipe-controls.js?v=1" defer></script>' + m[0], html, count=1, flags=re.I)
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
        target.write_text(extend_destination_navigation(sitewide_html(html, name), name), encoding="utf-8")
    elif path.suffix.lower() == ".css":
        target.write_text(recolor(source.read_text(encoding="utf-8")), encoding="utf-8")
    elif path.suffix.lower() == ".js" and name != "service-worker.js":
        # Only explicit injected CSS template literals, never program logic.
        js = source.read_text(encoding="utf-8")
        js = re.sub(r'((?:style|css|stylesheet)\.textContent\s*=\s*`)([^`]*)(`)', lambda m: m[1]+recolor(m[2])+m[3] if "{" in m[2] and "}" in m[2] and "${" not in m[2] else m[0], js)
        target.write_text(js, encoding="utf-8")
    elif name == "service-worker.js":
        js = source.read_text(encoding="utf-8")
        js = re.sub(r"himalayan-odyssey-shell-v\d+", "himalayan-odyssey-shell-editorial-nav-swipe-20261203-v1", js, count=1)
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
