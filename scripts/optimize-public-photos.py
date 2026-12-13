"""Generate optimized copies of existing public catalogue photographs.
Never change admin uploads, original images, or live catalogue data.
"""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib
import io
import json
import os
import re
import urllib.request

def optimize_public_photos(root, dist):
    try:
        from PIL import Image, ImageOps
    except ImportError:
        print("Photo optimization skipped: Pillow unavailable")
        return
    Image.MAX_IMAGE_PIXELS = 50_000_000
    from urllib.parse import urlsplit
    prefix = "https://ynkoiuyjevclypumnyes.supabase.co/storage/v1/object/public/marketplace-service-photos/"
    out = dist / "public-media" / "optimized-catalogue"
    out.mkdir(parents=True, exist_ok=True)

    def convert(raw, max_side, identity):
        with Image.open(io.BytesIO(raw)) as image:
            image = ImageOps.exif_transpose(image)
            image.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)
            image = image.convert("RGB")
            data = io.BytesIO()
            image.save(data, "WEBP", quality=75, method=4)
        result = data.getvalue()
        if len(result) >= len(raw):
            return None
        name = hashlib.sha256(identity.encode() + result).hexdigest()[:24] + ".webp"
        (out / name).write_bytes(result)
        return "/public-media/optimized-catalogue/" + name

    map_path = dist / "public-media-map.js"
    source = map_path.read_text(encoding="utf-8")
    match = re.search(r"Object\.freeze\((\{.*?\})\);", source, re.S)
    if not match:
        print("Photo optimization skipped: public image map not found")
        return
    media = json.loads(match.group(1))
    count = saved = 0
    # The default enquiry image is the largest local transfer in the browser audit.
    # Keep the exact guest-selected photo, and generate a smaller copy for its compact form.
    enquiry_source = "/responsive-media/spiti-enquiry-default.jpg"
    enquiry_script = dist / "website-lead-form.js"
    enquiry_file = dist / enquiry_source.lstrip("/")
    if enquiry_file.is_file() and enquiry_script.is_file():
        try:
            raw = enquiry_file.read_bytes()
            optimized = convert(raw, 720, enquiry_source)
            if optimized:
                js = enquiry_script.read_text(encoding="utf-8")
                old = 'const hoeDefaultEnquiryPhoto="' + enquiry_source + '";'
                if old in js:
                    enquiry_script.write_text(js.replace(old, 'const hoeDefaultEnquiryPhoto="' + optimized + '";', 1), encoding="utf-8")
                    saved += len(raw) - (dist / optimized.lstrip("/")).stat().st_size
                    count += 1
        except Exception as exc:
            print("Default enquiry photo retained:", type(exc).__name__)
    for url, asset in list(media.items()):
        if "/featured-travel-photos/" not in url:
            continue
        path = dist / asset.lstrip("/")
        if not path.is_file():
            continue
        try:
            raw = path.read_bytes()
            optimized = convert(raw, 720, url)
            if optimized:
                media[url] = optimized
                saved += len(raw) - (dist / optimized.lstrip("/")).stat().st_size
                count += 1
        except Exception as exc:
            print("Featured photo retained:", type(exc).__name__)
    map_path.write_text(source[:match.start(1)] + json.dumps(media, separators=(",", ":")) + source[match.end(1):], encoding="utf-8")

    # Only mirror exact upload URLs already present in published HTML; no arbitrary proxy.
    urls = set()
    for page in (root / "index.html", *root.glob("*/index.html")):
        if not page.is_file():
            continue
        content = page.read_text(encoding="utf-8")
        urls.update(re.findall(re.escape(prefix) + r"hero-promotions/[a-z0-9-]+/[a-f0-9-]+\.webp", content))
    urls = sorted(urls)[:30]
    def mirror(url):
        try:
            request = urllib.request.Request(url, headers={"User-Agent":"HimalayanOdysseyStaticBuild/1.0"})
            with urllib.request.urlopen(request, timeout=6) as response:
                if urlsplit(response.geturl()).hostname != urlsplit(prefix).hostname:
                    return None
                raw = response.read(8_000_001)
            if len(raw) > 8_000_000:
                return None
            result = convert(raw, 960, url)
            if result:
                return (url, result, len(raw) - (dist / result.lstrip("/")).stat().st_size)
        except Exception as exc:
            print("Remote photo retained:", type(exc).__name__, url.rsplit("/",1)[-1])
        return None

    hero_map = {}
    if os.environ.get("CF_PAGES") == "1" or os.environ.get("HOE_OPTIMIZE_REMOTE_PHOTOS") == "1":
        with ThreadPoolExecutor(max_workers=5) as pool:
            for result in pool.map(mirror, urls):
                if result:
                    url, path, reduction = result
                    hero_map[url] = path
                    saved += reduction
                    count += 1
    if hero_map:
        # Replace only image and preload resource attributes, not structured data,
        # URLs in scripts, or references in metadata.
        for page in dist.rglob("*.html"):
            html = page.read_text(encoding="utf-8")
            if not any(url in html for url in hero_map):
                continue
            def replace_resource(match):
                tag = match.group(0)
                if tag.startswith("<link") and not re.search(r'\bas=["\']image["\']', tag):
                    return tag
                original = re.search(r'\s+src=["\']([^"\']+)["\']', tag) if tag.startswith("<img") else None
                tag = re.sub(r'(\b(?:src|href)=["\'])([^"\']+)(["\'])', lambda m: m[1] + hero_map.get(m[2],m[2]) + m[3], tag)
                if original and original[1] in hero_map:
                    # Mark the exact catalogue identity so live refresh keeps the optimized copy.
                    # Derive intrinsic dimensions from actual output, not an assumed ratio.
                    with Image.open(dist / hero_map[original[1]].lstrip("/")) as optimized:
                        width, height = optimized.size
                    tag = re.sub(r'\s+(?:width|height)=["\'][^"\']*["\']', "", tag)
                    tag = tag.replace("<img", '<img data-hoe-hero-original="' + original[1] + '" width="' + str(width) + '" height="' + str(height) + '"', 1)
                return tag
            html = re.sub(r'<(?:img|link)\b[^>]*>', replace_resource, html)
            page.write_text(html, encoding="utf-8")
        home = dist / "index.html"
        html = home.read_text(encoding="utf-8")
        script = "<script>window.HOEHeroPhotoMap=" + json.dumps(hero_map, separators=(",",":")) + ";</script>"
        html = html.replace("<head>", "<head>\n" + script, 1)
        home.write_text(html, encoding="utf-8")
    print("Optimized catalogue photos:", count, "bytes saved:", saved, "hero mirrors:", len(hero_map))
