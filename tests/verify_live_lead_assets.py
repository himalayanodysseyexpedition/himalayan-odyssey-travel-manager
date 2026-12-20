"""Read-only release check for live enquiry tracking and CRM client assets."""
import re
import sys
from verify_plugin_release import ROOT, retrieve, digest

SCRIPTS={
    "/": ("analytics.js","website-lead-form.js"),
    "/admin.html": ("app.js",),
}
def ref(html,name):
    match=re.search(rb'<script\s+[^>]*src=["\'](/?'+re.escape(name.encode())+rb'(?:\?[^"\']*)?)["\']',html,re.I)
    return match.group(1).decode().lstrip("/") if match else None
def verify(fetch=retrieve,root=ROOT,*,commercial_only=False):
    rows=[]
    pages = {
        "/spiti-valley-tours/": ("website-lead-form.js",),
        "/spiti-kinnaur-valley-7-day-tour/": ("tour-detail.js",),
        "/winter-spiti-valley-8-day-tour/": ("tour-detail.js",),
        "/live-departures/": ("live-departures.js",),
        "/new-year-winter-spiti-group-tour-2026-2027/": ("destination-package-parity.js",),
        "/spiti-valley-taxi-service/": ("analytics.js", "website-lead-form.js"),
        "/smart-travel-hub/": ("hoe-editorial-guest-v1.js", "website-lead-form.js"),
    } if commercial_only else SCRIPTS
    for page,assets in pages.items():
        try:
            html,kind=fetch(page)
            if kind!="text/html":raise ValueError("Unexpected HTML")
        except (OSError,ValueError):
            rows.extend((f"{page} {name}" if commercial_only else name, "BLOCKED") for name in assets)
            continue
        local_path = page.lstrip("/") + ("index.html" if page.endswith("/") else "")
        expected = (root / local_path).read_bytes()
        for name in assets:
            label = f"{page} {name}" if commercial_only else name
            a,b=ref(html,name),ref(expected,name)
            if not a or not b:rows.append((label,"FAIL"));continue
            if a!=b:rows.append((label,"MISMATCH"));continue
            try:
                body,kind=fetch("/"+a)
                if kind not in ("text/javascript","application/javascript","application/x-javascript"):state="FAIL"
                else:state="PASS" if digest(body)==digest((root/name).read_bytes()) else "MISMATCH"
            except (OSError,ValueError):state="BLOCKED"
            rows.append((label,state))
    if commercial_only:
        return rows
    try:
        body,kind=fetch("/hoe-shared-header-scroll.js")
        expected=(root/"hoe-shared-header-scroll.js").read_bytes()
        state="FAIL" if kind not in ("text/javascript","application/javascript","application/x-javascript") else "PASS" if digest(body)==digest(expected) else "MISMATCH"
    except (OSError,ValueError):state="BLOCKED"
    rows.append(("hoe-shared-header-scroll.js",state))
    return rows
if __name__=="__main__":
    rows=verify(commercial_only="--commercial-only" in sys.argv[1:])
    for name,state in rows:print(f"{state}: {name} — live source comparison")
    print("Read-only assets only; no enquiry submitted, no login, no booking.")
    sys.exit(0 if all(state=="PASS" for _,state in rows) else 1)
