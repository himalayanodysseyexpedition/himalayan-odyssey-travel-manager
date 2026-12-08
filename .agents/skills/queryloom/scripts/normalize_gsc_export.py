#!/usr/bin/env python3
"""Normalize Google Search Console CSV exports into QueryLoom's schema."""

from __future__ import annotations

import argparse
import csv
import re
import sys
from pathlib import Path


FIELD_ALIASES = {
    "query": {"query", "queries", "sorgu", "sorgular", "top queries", "anahtar kelime", "keyword"},
    "page": {"page", "pages", "sayfa", "sayfalar", "url", "landing page", "address"},
    "date": {"date", "tarih", "day", "gun", "gün"},
    "country": {"country", "ulke", "ülke"},
    "device": {"device", "cihaz"},
    "clicks": {"clicks", "tıklamalar", "tiklamalar", "tıklama", "click"},
    "impressions": {"impressions", "gösterimler", "gosterimler", "impression", "gösterim", "gosterim"},
    "ctr": {"ctr", "to", "ortalama to", "average ctr"},
    "position": {"position", "average position", "ortalama konum", "konum", "avg position"},
}

OUTPUT_FIELDS = ["query", "page", "date", "country", "device", "clicks", "impressions", "ctr", "position"]


def normalize_header(value: str) -> str:
    value = value.strip().lower().replace("\ufeff", "")
    value = re.sub(r"\s+", " ", value)
    for canonical, aliases in FIELD_ALIASES.items():
        if value in aliases:
            return canonical
    return value


def parse_number(value: str, integer_metric: bool = False) -> float:
    value = (value or "").strip()
    if not value:
        return 0.0
    value = value.replace("\u00a0", "").replace(" ", "")
    is_percent = "%" in value
    value = value.replace("%", "")
    if "," in value and "." in value:
        if value.rfind(",") > value.rfind("."):
            value = value.replace(".", "").replace(",", ".")
        else:
            value = value.replace(",", "")
    elif integer_metric and "." in value and re.fullmatch(r"\d{1,3}(?:\.\d{3})+", value):
        value = value.replace(".", "")
    elif integer_metric and "," in value and re.fullmatch(r"\d{1,3}(?:,\d{3})+", value):
        value = value.replace(",", "")
    elif "," in value:
        value = value.replace(",", ".")
    try:
        number = float(value)
    except ValueError:
        return 0.0
    if is_percent:
        return number / 100.0
    return number


def normalize_row(row: dict[str, str]) -> dict[str, str]:
    normalized = {field: "" for field in OUTPUT_FIELDS}
    for raw_key, value in row.items():
        key = normalize_header(raw_key or "")
        if key in normalized:
            normalized[key] = (value or "").strip()
    clicks = parse_number(normalized["clicks"], integer_metric=True)
    impressions = parse_number(normalized["impressions"], integer_metric=True)
    ctr = parse_number(normalized["ctr"])
    position = parse_number(normalized["position"])
    if ctr > 1:
        ctr = ctr / 100.0
    normalized["clicks"] = f"{clicks:.6g}"
    normalized["impressions"] = f"{impressions:.6g}"
    normalized["ctr"] = f"{ctr:.8f}"
    normalized["position"] = f"{position:.6g}"
    return normalized


def main() -> int:
    parser = argparse.ArgumentParser(description="Normalize Search Console CSV exports.")
    parser.add_argument("--input", required=True, help="Input CSV export.")
    parser.add_argument("--out", required=True, help="Output normalized CSV.")
    args = parser.parse_args()

    input_path = Path(args.input)
    out_path = Path(args.out)
    with input_path.open("r", encoding="utf-8-sig", newline="") as handle:
        sample = handle.read(4096)
        handle.seek(0)
        try:
            dialect = csv.Sniffer().sniff(sample)
        except csv.Error:
            dialect = csv.excel
        rows = list(csv.DictReader(handle, dialect=dialect))

    normalized_rows = [normalize_row(row) for row in rows]
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with out_path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=OUTPUT_FIELDS)
        writer.writeheader()
        writer.writerows(normalized_rows)

    print(f"Normalized {len(normalized_rows)} rows to {out_path}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
