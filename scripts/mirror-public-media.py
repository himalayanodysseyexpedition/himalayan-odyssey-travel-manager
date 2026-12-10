"""Mirror only explicitly listed public marketing images, never private data."""
import hashlib
import json
import pathlib
import re
import uuid
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "public-media"
OUT.mkdir(exist_ok=True)
PREFIX = "https://ynkoiuyjevclypumnyes.supabase.co/storage/v1/object/public/"
BUCKETS = {"featured-travel-photos","hotel-photos","cab-photos","group-departure-photos","package-posters","travel-media"}
MAX_BYTES = 10 * 1024 * 1024
def public_catalogue_sources():
    """Read only the same anonymous marketing catalogue visible on the homepage."""
    origin = PREFIX.split("/storage/", 1)[0]
    page = (ROOT / "index.html").read_text(encoding="utf-8")
    key_match = re.search(r'const SUPABASE_KEY\s*=\s*"(sb_publishable_[A-Za-z0-9_-]+)"', page)
    if not key_match:
        raise ValueError("Public catalogue key not found")
    headers = {"apikey": key_match.group(1), "User-Agent": "HOE-Public-Media-Mirror/1.1"}
    def rows(table, columns, filters=None):
        out = []
        for offset in range(0, 5000, 200):
            query = {"select":columns, "limit":"200", "offset":str(offset), **(filters or {})}
            req = urllib.request.Request(origin+"/rest/v1/"+table+"?"+urllib.parse.urlencode(query), headers=headers)
            with urllib.request.urlopen(req, timeout=20) as res:
                batch = json.load(res)
            if not isinstance(batch, list):
                raise ValueError("Unexpected public catalogue response")
            out.extend(batch)
            if len(batch) < 200:
                return out
        raise ValueError("Public catalogue too large; retain previous map")
    found = []
    for table, filters in (
        ("featured_travel_photos", {"is_active":"eq.true"}),
        ("cabs", {"published":"eq.true"}),
        ("group_departures", {"status":"in.(published,full)"}),
        ("destinations", {"is_active":"eq.true"}),
        ("packages", {}),
    ):
        found.extend(r.get("image_url") for r in rows(table,"image_url",filters))
    hotels = rows("hotels","id",{"published":"eq.true"})
    hotel_ids = [str(uuid.UUID(r["id"])) for r in hotels]
    for pos in range(0,len(hotel_ids),30):
        found.extend(r.get("photo_url") for r in rows("hotel_photos","photo_url",{"hotel_id":"in.("+",".join(hotel_ids[pos:pos+30])+")"}))
    return {url for url in found if isinstance(url,str) and url.startswith(PREFIX)}

# Retain existing static copies when an API is temporarily unavailable. Never
# request private data or use privileged credentials; new sources are public only.
sources = set(json.loads((ROOT / "public-media-sources.json").read_text()))
map_file = ROOT / "public-media-map.js"
if map_file.exists():
    match = re.search(r'Object\.freeze\((\{[^\n]*\})\)', map_file.read_text(encoding="utf-8"))
    if match:
        sources.update(json.loads(match.group(1)).keys())
try:
    sources.update(public_catalogue_sources())
except Exception as exc:
    print("Public catalogue refresh unavailable; retaining prior sources:",str(exc))
mapping = {}
for url in sorted(sources):
    if not isinstance(url,str) or not url.startswith(PREFIX):
        raise ValueError("Unexpected source")
    parsed = urllib.parse.urlsplit(url)
    rel = urllib.parse.unquote(parsed.path).split("/storage/v1/object/public/",1)[1]
    bucket = rel.split("/",1)[0]
    ext = pathlib.PurePosixPath(rel).suffix.lower()
    if parsed.query or parsed.fragment or bucket not in BUCKETS or ext not in {".jpg",".jpeg",".png",".webp",".avif",".gif"} or ".." in rel.split("/"):
        print("Skip unsupported public image",url)
        continue
    name = hashlib.sha256(url.encode()).hexdigest()[:32] + ext
    target = OUT / name
    try:
        if not target.exists():
            req = urllib.request.Request(url,headers={"User-Agent":"HOE-Public-Media-Mirror/1.0"})
            with urllib.request.urlopen(req,timeout=20) as response:
                if response.geturl() != url or not response.headers.get_content_type().startswith("image/"):
                    raise ValueError("Source is not an expected image")
                data = response.read(MAX_BYTES+1)
            if not data or len(data)>MAX_BYTES:
                raise ValueError("Unexpected image size")
            target.write_bytes(data)
        mapping[url] = "/public-media/" + name
    except Exception as err:
        print("Fallback to original source:",url,str(err))
if not mapping:
    raise RuntimeError("No public photos mirrored; retain original deployment")

# Produce small same-origin WebP copies of the exact published cab photographs.
# A failed conversion leaves the previous valid page and remote fallback intact.
def optimize_cab_pages(mapping):
    import html
    from PIL import Image, ImageOps
    for page in sorted((ROOT / "cabs").glob("*/index.html")):
        text = page.read_text(encoding="utf-8")
        match = re.search(r'<img\b[^>]*\bdata-cab-source="([^"]+)"[^>]*>', text)
        if not match:
            continue
        url = html.unescape(match.group(1))
        if not url.startswith(PREFIX + "cab-photos/") or url not in mapping:
            continue
        source = ROOT / mapping[url].lstrip("/")
        try:
            with Image.open(source) as original:
                image = ImageOps.exif_transpose(original).convert("RGB")
            key = hashlib.sha256(url.encode()).hexdigest()[:32]
            variants = {}
            for width in (480, 960):
                photo = image.copy()
                photo.thumbnail((width, width * 2), Image.Resampling.LANCZOS)
                target = OUT / f"cab-{key}-{photo.width}.webp"
                if not target.exists():
                    photo.save(target, "WEBP", quality=78, method=5)
                with Image.open(target) as check:
                    if check.format != "WEBP" or check.width != photo.width:
                        raise ValueError("Invalid WebP variant")
                    check.verify()
                variants[photo.width] = "/public-media/" + target.name
            widths = sorted(variants)
            src = variants[widths[-1]]
            srcset = ", ".join(f"{variants[w]} {w}w" for w in widths)
            tag = match.group(0)
            tag = re.sub(r'\s(?:srcset|sizes|onerror)="[^"]*"', "", tag)
            tag = re.sub(r'\bsrc="[^"]*"', 'src="' + src + '"', tag, count=1)
            tag = tag[:-1] + ' srcset="' + srcset + '" sizes="(max-width:650px) 100vw, 50vw" onerror="this.onerror=null;this.removeAttribute(&quot;srcset&quot;);this.removeAttribute(&quot;sizes&quot;);this.src=this.dataset.cabSource">'
            updated = text[:match.start()] + tag + text[match.end():]
            if updated != text:
                page.write_text(updated, encoding="utf-8")
            mapping[url] = variants[widths[0]]
            print(f"Optimized {page.parent.name}: " + ", ".join(f"{w}w/{(ROOT / variants[w].lstrip('/')).stat().st_size} bytes" for w in widths))
        except Exception as exc:
            print("Cab optimization fallback:", page.parent.name, str(exc))

optimize_cab_pages(mapping)
(ROOT / "public-media-map.js").write_text(
    "/* Generated static photo lookup. */\nwindow.HOE_PUBLIC_MEDIA = Object.freeze(" +
    json.dumps(mapping,ensure_ascii=True,sort_keys=True) +
    ");\nwindow.hoePublicMedia = value => window.HOE_PUBLIC_MEDIA[value] || value;\n",
    encoding="utf-8"
)
print(f"Static images ready: {len(mapping)}")


# Six approved, explicitly named public Wikimedia Commons photos. Download once,
# normalize to a bounded WebP asset and publish only after all six validate.
def mirror_weekly_promotions():
    import io
    import tempfile
    import time
    from PIL import Image, ImageOps
    entries = [
        ("winter-spiti-valley-group-tour-12-dec-2026", "Kee_monastery_Spiti_Valley_(edited).jpg"),
        ("january-winter-spiti-expedition-2-jan-2027", "SPITI_IN_WINTER.jpg"),
        ("spiti-snow-season-tour-9-jan-2027", "Kibber_village,_Spiti_valley,_Himachal_Pradesh.JPG"),
        ("winter-spiti-valley-road-trip-16-jan-2027", "Chicham_Bridge_in_Spiti.jpg"),
        ("kinnaur-spiti-winter-group-tour-23-jan-2027", "Snow_caps_at_chitkul_village.jpg"),
        ("spiti-valley-winter-expedition-30-jan-2027", "Kinner_Kailash_Mountain_Range_(edited).jpg"),
    ]
    target_dir = OUT / "weekly-spiti-v11"
    agent = "HimalayanOdysseyExpedition/1.0 (https://himalayanexpedition.co.in/; public photograph attribution)"
    hashes = set()
    prepared = {}
    for slug, filename in entries:
        key = hashlib.md5(filename.encode("utf-8")).hexdigest()
        name = urllib.parse.quote(filename, safe="")
        original = f"https://upload.wikimedia.org/wikipedia/commons/{key[0]}/{key[:2]}/{name}"
        thumb = f"https://upload.wikimedia.org/wikipedia/commons/thumb/{key[0]}/{key[:2]}/{name}/1024px-{name}"
        target = target_dir / (slug + ".webp")
        if target.exists():
            data = target.read_bytes()
        else:
            errors = []
            for url in (thumb, original):
                try:
                    req = urllib.request.Request(url, headers={"User-Agent":agent})
                    with urllib.request.urlopen(req, timeout=35) as response:
                        if urllib.parse.urlsplit(response.geturl()).hostname != "upload.wikimedia.org" or not response.headers.get_content_type().startswith("image/"):
                            raise ValueError("Unexpected image response")
                        raw = response.read(24*1024*1024+1)
                    if len(raw) > 24*1024*1024: raise ValueError("Oversize image")
                    with Image.open(io.BytesIO(raw)) as photo:
                        photo = ImageOps.exif_transpose(photo).convert("RGB")
                        photo.thumbnail((1200,1200), Image.Resampling.LANCZOS)
                        out = io.BytesIO()
                        photo.save(out, "WEBP", quality=79, method=6)
                        data = out.getvalue()
                    break
                except Exception as exc:
                    errors.append(str(exc))
                    time.sleep(1)
            else:
                raise RuntimeError(f"{slug}: unable to download verified image: {errors}")
        with Image.open(io.BytesIO(data)) as check:
            assert check.format == "WEBP" and min(check.size) >= 200
            check.verify()
        digest = hashlib.sha256(data).hexdigest()
        assert digest not in hashes, "Duplicate image content"
        hashes.add(digest)
        prepared[target] = data
        print(f"Verified {slug}: {len(data)} bytes, SHA256 {digest}")
    assert len(prepared) == 6
    target_dir.mkdir(exist_ok=True)
    for target, data in prepared.items():
        target.write_bytes(data)
    print("All six unique optimized promotional photos verified.")

mirror_weekly_promotions()
