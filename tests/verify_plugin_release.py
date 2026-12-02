"""Read-only production comparison; no credentials or writes. Python stdlib."""
import hashlib
import pathlib
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE = "https://himalayanexpedition.co.in"
ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ("admin-ai-control-centre.js", "admin-room-management.js")

def normalize(data):
    return data.replace(b"\r\n", b"\n")

def digest(data):
    return hashlib.sha256(normalize(data)).hexdigest()

def difference_summary(source, live):
    """Locate the normalized difference without logging response contents."""
    source, live = normalize(source), normalize(live)
    common_length = min(len(source), len(live))
    start = 0
    while start < common_length and source[start] == live[start]:
        start += 1

    suffix = 0
    while suffix < common_length - start and source[-1 - suffix] == live[-1 - suffix]:
        suffix += 1

    source_end = len(source) - suffix
    live_end = len(live) - suffix
    live_span = live[start:live_end]
    markers = [
        label for marker, label in (
            (b"data-cfemail", "cf-email"),
            (b"/cdn-cgi/", "cdn-cgi"),
            (b"static.cloudflareinsights.com", "cf-insights"),
        ) if marker in live_span
    ]
    line = source.count(b"\n", 0, start) + 1
    return (f"source_line={line} source_span=[{start},{source_end}) "
            f"live_span=[{start},{live_end}) live_span_markers={','.join(markers) or 'none'}")

def script_refs(html):
    return {name: re.search(rb'<script\s+[^>]*src=["\'](/?' + re.escape(name.encode()) + rb'\?v=[^"\']+)["\']', html, re.I) for name in ASSETS}

class SameOrigin(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if urllib.parse.urlsplit(newurl).netloc != urllib.parse.urlsplit(BASE).netloc or not newurl.startswith(BASE + "/"):
            raise ValueError("Cross-origin redirect")
        return super().redirect_request(req, fp, code, msg, headers, newurl)

def retrieve(path):
    url = urllib.parse.urljoin(BASE + "/", path)
    if not url.startswith(BASE + "/"):
        raise ValueError("Unexpected URL")
    request = urllib.request.Request(url, headers={"User-Agent":"HOE-Release-QA/1.0","Cache-Control":"no-cache"})
    with urllib.request.build_opener(SameOrigin()).open(request, timeout=12) as response:
        if response.status != 200:
            raise ValueError("Non-200 status")
        data = response.read(4_000_001)
        if len(data)>4_000_000:
            raise ValueError("Response exceeds verification limit")
        return data, response.headers.get_content_type()

def verify(fetch=retrieve, root=ROOT):
    results=[]
    def add(name,state,detail):
        results.append((name,state,detail))
    try:
        live, kind=fetch("/admin.html")
        if kind!="text/html" or b'id="aiControlCentre"' not in live or b'id="app" hidden' not in live:
            add("Admin HTML","FAIL","Unexpected login shell or content type")
            return results
        source_html = (root / "admin.html").read_bytes()
        if digest(live) == digest(source_html):
            add("Admin HTML", "PASS", "Normalized SHA-256 matches source")
        else:
            add("Admin HTML", "MISMATCH",
                f"{difference_summary(source_html, live)} Normalized SHA-256 live={digest(live)} expected={digest(source_html)}")
        expected=script_refs(source_html)
        actual=script_refs(live)
        for name in ASSETS:
            if not expected[name] or not actual[name]:
                add(name,"FAIL","Missing versioned script reference")
                continue
            target=actual[name].group(1).decode()
            if target.lstrip("/")!=expected[name].group(1).decode().lstrip("/"):
                add(name,"MISMATCH","Live version differs from checked-out source")
                continue
            try:
                data,ctype=fetch(target)
                if ctype not in ("application/javascript","text/javascript","application/x-javascript"):
                    add(name,"FAIL","Unexpected JavaScript content type")
                elif digest(data)!=digest((root/name).read_bytes()):
                    add(name,"MISMATCH","Live script digest differs from source")
                else:
                    add(name,"PASS","Version and normalized SHA-256 match source")
            except (OSError,ValueError,urllib.error.URLError):
                add(name,"BLOCKED","Network or response unavailable")
    except (OSError,ValueError,urllib.error.URLError):
        add("Admin HTML","BLOCKED","Network or response unavailable")
    return results

if __name__=="__main__":
    rows=verify()
    for name,state,detail in rows:
        print(f"{state}: {name} — {detail}")
    print("Scope: public shell and two script assets only; no authenticated browser, API or complete release verification.")
    sys.exit(0 if len(rows)==3 and all(state=="PASS" for _,state,_ in rows) else 1)
