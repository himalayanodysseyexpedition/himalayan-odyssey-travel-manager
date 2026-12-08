#!/usr/bin/env python3
"""Mine Google Search Console data for SEO growth opportunities."""

from __future__ import annotations

import argparse
import csv
import json
import math
import re
import sys
from collections import defaultdict
from dataclasses import asdict, dataclass
from pathlib import Path
from urllib.parse import urlparse


DEFAULT_CTR_CURVE = {
    1: 0.28,
    2: 0.15,
    3: 0.10,
    4: 0.07,
    5: 0.05,
    6: 0.04,
    7: 0.035,
    8: 0.03,
    9: 0.025,
    10: 0.02,
}


@dataclass
class Row:
    query: str
    page: str
    clicks: float
    impressions: float
    ctr: float
    position: float
    date: str = ""
    country: str = ""
    device: str = ""


@dataclass
class Opportunity:
    opportunity_type: str
    priority: str
    score: str
    query: str
    page: str
    clicks: str
    impressions: str
    ctr: str
    position: str
    expected_ctr: str
    potential_clicks: str
    reason: str
    suggested_action: str
    confidence: str
    effort: str


def parse_float(value: str | float | int | None) -> float:
    if value is None:
        return 0.0
    if isinstance(value, (int, float)):
        return float(value)
    text = str(value).strip().replace("\u00a0", "").replace(" ", "")
    if not text:
        return 0.0
    is_percent = "%" in text
    text = text.replace("%", "")
    if "," in text and "." in text:
        if text.rfind(",") > text.rfind("."):
            text = text.replace(".", "").replace(",", ".")
        else:
            text = text.replace(",", "")
    elif "," in text:
        text = text.replace(",", ".")
    try:
        number = float(text)
    except ValueError:
        return 0.0
    if is_percent:
        return number / 100.0
    return number


def normalize_header(value: str) -> str:
    return re.sub(r"\s+", "_", value.strip().lower().replace("\ufeff", ""))


def load_rows(path: Path) -> list[Row]:
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        rows: list[Row] = []
        for raw in reader:
            row = {normalize_header(key or ""): value for key, value in raw.items()}
            query = row.get("query") or row.get("queries") or row.get("keyword") or ""
            page = row.get("page") or row.get("url") or row.get("landing_page") or ""
            clicks = parse_float(row.get("clicks"))
            impressions = parse_float(row.get("impressions"))
            ctr = parse_float(row.get("ctr"))
            if ctr > 1:
                ctr = ctr / 100.0
            position = parse_float(row.get("position") or row.get("average_position"))
            if impressions > 0 and ctr == 0 and clicks > 0:
                ctr = clicks / impressions
            rows.append(
                Row(
                    query=query.strip(),
                    page=page.strip(),
                    clicks=clicks,
                    impressions=impressions,
                    ctr=ctr,
                    position=position,
                    date=(row.get("date") or "").strip(),
                    country=(row.get("country") or "").strip(),
                    device=(row.get("device") or "").strip(),
                )
            )
    return rows


def aggregate_rows(rows: list[Row]) -> list[Row]:
    grouped: dict[tuple[str, str], dict[str, float | str]] = {}
    for row in rows:
        key = (row.query, row.page)
        bucket = grouped.setdefault(
            key,
            {"query": row.query, "page": row.page, "clicks": 0.0, "impressions": 0.0, "position_weighted": 0.0},
        )
        bucket["clicks"] = float(bucket["clicks"]) + row.clicks
        bucket["impressions"] = float(bucket["impressions"]) + row.impressions
        bucket["position_weighted"] = float(bucket["position_weighted"]) + (row.position * row.impressions)
    aggregated: list[Row] = []
    for bucket in grouped.values():
        impressions = float(bucket["impressions"])
        clicks = float(bucket["clicks"])
        position = float(bucket["position_weighted"]) / impressions if impressions else 0.0
        ctr = clicks / impressions if impressions else 0.0
        aggregated.append(Row(str(bucket["query"]), str(bucket["page"]), clicks, impressions, ctr, position))
    return aggregated


def expected_ctr(position: float) -> float:
    if position <= 0:
        return 0.0
    rounded = max(1, min(10, int(math.floor(position))))
    if position <= 10:
        return DEFAULT_CTR_CURVE[rounded]
    if position <= 20:
        return 0.012
    return 0.005


def priority_label(score: float) -> str:
    if score >= 80:
        return "P1"
    if score >= 55:
        return "P2"
    return "P3"


def scaled_volume(impressions: float, min_impressions: float) -> float:
    return math.log10(max(impressions / max(min_impressions, 1.0), 0.0) + 1.0)


def format_percent(value: float) -> str:
    return f"{value * 100:.2f}%"


def format_num(value: float) -> str:
    return f"{value:.2f}".rstrip("0").rstrip(".")


def page_slug(page: str) -> str:
    parsed = urlparse(page)
    path = parsed.path if parsed.scheme else page
    slug = path.strip("/").split("/")[-1]
    return slug.replace("-", " ").replace("_", " ") or page


def intent_hint(query: str) -> str:
    lowered = query.lower()
    if any(term in lowered for term in ["price", "pricing", "cost", "fiyat", "ücret", "ucret", "satın", "satin"]):
        return "commercial"
    if any(term in lowered for term in ["how", "what", "why", "nasıl", "nasil", "nedir", "rehber"]):
        return "informational"
    if any(term in lowered for term in ["best", "vs", "compare", "karşılaştır", "karsilastir"]):
        return "comparison"
    return "mixed"


def make_opportunity(
    opportunity_type: str,
    row: Row,
    score: float,
    reason: str,
    suggested_action: str,
    confidence: str = "medium",
    effort: str = "medium",
) -> Opportunity:
    exp_ctr = expected_ctr(row.position)
    potential_clicks = max(0.0, (exp_ctr - row.ctr) * row.impressions)
    return Opportunity(
        opportunity_type=opportunity_type,
        priority=priority_label(score),
        score=f"{min(100.0, max(0.0, score)):.1f}",
        query=row.query,
        page=row.page,
        clicks=format_num(row.clicks),
        impressions=format_num(row.impressions),
        ctr=format_percent(row.ctr),
        position=format_num(row.position),
        expected_ctr=format_percent(exp_ctr),
        potential_clicks=format_num(potential_clicks),
        reason=reason,
        suggested_action=suggested_action,
        confidence=confidence,
        effort=effort,
    )


def mine_core_opportunities(rows: list[Row], min_impressions: float, low_ctr_ratio: float) -> list[Opportunity]:
    opportunities: list[Opportunity] = []
    for row in rows:
        if row.impressions < min_impressions or not row.query or not row.page:
            continue
        exp_ctr = expected_ctr(row.position)
        ctr_gap = max(0.0, exp_ctr - row.ctr)
        potential_clicks = ctr_gap * row.impressions
        intent = intent_hint(row.query)
        if 4 <= row.position <= 20:
            score = 25 + (21 - row.position) * 2.0 + scaled_volume(row.impressions, min_impressions) * 14 + min(potential_clicks, 300) * 0.08
            opportunities.append(
                make_opportunity(
                    "striking_distance",
                    row,
                    score,
                    f"Average position {row.position:.1f} with {row.impressions:.0f} impressions suggests near-page-one or page-one growth potential.",
                    "Refresh the section matching this query, improve topical depth, add supporting internal links, and check whether title/H1 reflects the query intent.",
                    confidence="high" if row.impressions >= min_impressions * 3 else "medium",
                    effort="medium",
                )
            )
        if row.position <= 10 and exp_ctr > 0 and row.ctr < exp_ctr * low_ctr_ratio:
            score = 30 + max(0.0, 11 - row.position) * 2.0 + scaled_volume(row.impressions, min_impressions) * 12 + min(potential_clicks, 300) * 0.12
            opportunities.append(
                make_opportunity(
                    "low_ctr",
                    row,
                    score,
                    f"CTR {format_percent(row.ctr)} is below expected CTR {format_percent(exp_ctr)} for position {row.position:.1f}.",
                    f"Rewrite title/meta for {intent} intent, make the value proposition clearer, and test a stronger SERP angle without changing the page's core topic.",
                    confidence="high",
                    effort="low",
                )
            )
        if 5 <= row.position <= 20 and potential_clicks >= 5:
            score = 20 + (21 - row.position) * 1.8 + scaled_volume(row.impressions, min_impressions) * 10 + min(potential_clicks, 250) * 0.08
            opportunities.append(
                make_opportunity(
                    "internal_link_candidate",
                    row,
                    score,
                    "The page has ranking potential and may benefit from stronger internal relevance signals.",
                    "Send this page/query to LinkLoom; add contextual internal links from related high-authority pages using natural anchors.",
                    confidence="medium",
                    effort="low",
                )
            )
    return opportunities


def mine_cannibalization(rows: list[Row], min_impressions: float) -> tuple[list[Opportunity], list[dict[str, str]]]:
    by_query: dict[str, list[Row]] = defaultdict(list)
    for row in rows:
        if row.query and row.page and row.impressions >= min_impressions:
            by_query[row.query].append(row)
    opportunities: list[Opportunity] = []
    cannibal_rows: list[dict[str, str]] = []
    for query, query_rows in by_query.items():
        if len(query_rows) < 2:
            continue
        total_impressions = sum(row.impressions for row in query_rows)
        total_clicks = sum(row.clicks for row in query_rows)
        sorted_rows = sorted(query_rows, key=lambda row: row.impressions, reverse=True)
        dominant_share = sorted_rows[0].impressions / total_impressions if total_impressions else 0.0
        pages = " | ".join(f"{row.page} ({row.impressions:.0f} impr, pos {row.position:.1f})" for row in sorted_rows[:5])
        cannibal_rows.append(
            {
                "query": query,
                "pages_count": str(len(query_rows)),
                "total_clicks": format_num(total_clicks),
                "total_impressions": format_num(total_impressions),
                "dominant_page_share": format_percent(dominant_share),
                "pages": pages,
            }
        )
        if dominant_share < 0.75:
            representative = sorted_rows[0]
            score = 35 + len(query_rows) * 8 + scaled_volume(total_impressions, min_impressions) * 16 + (0.75 - dominant_share) * 40
            opportunities.append(
                make_opportunity(
                    "cannibalization",
                    representative,
                    score,
                    f"Query appears across {len(query_rows)} pages; top page has only {format_percent(dominant_share)} of impressions.",
                    "Review SERP intent and decide whether to consolidate, canonicalize, differentiate page intent, or strengthen internal links to the canonical target.",
                    confidence="medium",
                    effort="high",
                )
            )
    return opportunities, cannibal_rows


def mine_decay(current: list[Row], previous: list[Row], min_loss_clicks: float) -> list[Opportunity]:
    previous_by_key = {(row.query, row.page): row for row in previous}
    opportunities: list[Opportunity] = []
    for row in current:
        old = previous_by_key.get((row.query, row.page))
        if not old:
            continue
        click_loss = old.clicks - row.clicks
        impression_loss = old.impressions - row.impressions
        position_drop = row.position - old.position
        ctr_drop = old.ctr - row.ctr
        if click_loss < min_loss_clicks and impression_loss < 100 and position_drop < 2 and ctr_drop < 0.02:
            continue
        score = min(100.0, max(click_loss, 0) * 2 + max(impression_loss, 0) * 0.03 + max(position_drop, 0) * 8 + max(ctr_drop, 0) * 150)
        reasons = []
        if click_loss > 0:
            reasons.append(f"clicks down {click_loss:.0f}")
        if impression_loss > 0:
            reasons.append(f"impressions down {impression_loss:.0f}")
        if position_drop > 0:
            reasons.append(f"position worse by {position_drop:.1f}")
        if ctr_drop > 0:
            reasons.append(f"CTR down {format_percent(ctr_drop)}")
        opportunities.append(
            make_opportunity(
                "content_decay",
                row,
                score,
                "; ".join(reasons),
                "Refresh outdated sections, compare current SERP intent, update title/meta if CTR dropped, and rebuild internal links if position dropped.",
                confidence="high" if click_loss >= min_loss_clicks * 2 else "medium",
                effort="medium",
            )
        )
    return opportunities


def page_summary(rows: list[Row]) -> list[dict[str, str]]:
    by_page: dict[str, list[Row]] = defaultdict(list)
    for row in rows:
        by_page[row.page].append(row)
    summary: list[dict[str, str]] = []
    for page, page_rows in by_page.items():
        clicks = sum(row.clicks for row in page_rows)
        impressions = sum(row.impressions for row in page_rows)
        ctr = clicks / impressions if impressions else 0.0
        position = sum(row.position * row.impressions for row in page_rows) / impressions if impressions else 0.0
        top_queries = sorted(page_rows, key=lambda row: row.impressions, reverse=True)[:5]
        summary.append(
            {
                "page": page,
                "clicks": format_num(clicks),
                "impressions": format_num(impressions),
                "ctr": format_percent(ctr),
                "position": format_num(position),
                "queries_count": str(len(page_rows)),
                "top_queries": " | ".join(row.query for row in top_queries),
            }
        )
    return sorted(summary, key=lambda item: parse_float(item["impressions"]), reverse=True)


def query_summary(rows: list[Row]) -> list[dict[str, str]]:
    by_query: dict[str, list[Row]] = defaultdict(list)
    for row in rows:
        by_query[row.query].append(row)
    summary: list[dict[str, str]] = []
    for query, query_rows in by_query.items():
        clicks = sum(row.clicks for row in query_rows)
        impressions = sum(row.impressions for row in query_rows)
        ctr = clicks / impressions if impressions else 0.0
        position = sum(row.position * row.impressions for row in query_rows) / impressions if impressions else 0.0
        top_pages = sorted(query_rows, key=lambda row: row.impressions, reverse=True)[:5]
        summary.append(
            {
                "query": query,
                "clicks": format_num(clicks),
                "impressions": format_num(impressions),
                "ctr": format_percent(ctr),
                "position": format_num(position),
                "pages_count": str(len(query_rows)),
                "top_pages": " | ".join(row.page for row in top_pages),
            }
        )
    return sorted(summary, key=lambda item: parse_float(item["impressions"]), reverse=True)


def write_csv(path: Path, rows: list[dict[str, str]], fieldnames: list[str] | None = None) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if fieldnames is None:
        fieldnames = list(rows[0].keys()) if rows else ["empty"]
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def write_markdown(path: Path, opportunities: list[Opportunity], pages: list[dict[str, str]], cannibal: list[dict[str, str]]) -> None:
    top = sorted(opportunities, key=lambda item: float(item.score), reverse=True)
    lines = [
        "# QueryLoom SEO Opportunity Report",
        "",
        f"- Opportunities: {len(opportunities)}",
        f"- Pages analyzed: {len(pages)}",
        f"- Cannibalization groups: {len(cannibal)}",
        "",
        "## Top Opportunities",
        "",
    ]
    for item in top[:25]:
        lines.append(
            f"- **{item.priority} {item.opportunity_type}** ({item.score}) `{item.query}` -> `{item.page}`: {item.suggested_action}"
        )
    lines.extend(["", "## Top Pages By Impressions", ""])
    for page in pages[:15]:
        lines.append(f"- `{page['page']}`: {page['impressions']} impressions, {page['clicks']} clicks, CTR {page['ctr']}")
    if cannibal:
        lines.extend(["", "## Cannibalization Review", ""])
        for row in cannibal[:15]:
            lines.append(f"- `{row['query']}` appears on {row['pages_count']} pages; dominant share {row['dominant_page_share']}")
    path.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Mine Search Console data for SEO opportunities.")
    parser.add_argument("--input", required=True, help="Current period normalized CSV.")
    parser.add_argument("--previous", help="Previous period normalized CSV for decay analysis.")
    parser.add_argument("--out-dir", required=True, help="Output report directory.")
    parser.add_argument("--site-base", help="Optional site base URL used for summaries.")
    parser.add_argument("--min-impressions", type=float, default=100.0, help="Minimum impressions for most opportunity checks.")
    parser.add_argument("--low-ctr-ratio", type=float, default=0.55, help="Flag low CTR when actual CTR is below expected CTR * this ratio.")
    parser.add_argument("--min-loss-clicks", type=float, default=10.0, help="Minimum click loss for decay opportunities.")
    args = parser.parse_args()

    current_rows = aggregate_rows(load_rows(Path(args.input)))
    previous_rows = aggregate_rows(load_rows(Path(args.previous))) if args.previous else []
    opportunities = mine_core_opportunities(current_rows, args.min_impressions, args.low_ctr_ratio)
    cannibal_opportunities, cannibal_rows = mine_cannibalization(current_rows, args.min_impressions)
    opportunities.extend(cannibal_opportunities)
    decay_opportunities = mine_decay(current_rows, previous_rows, args.min_loss_clicks) if previous_rows else []
    opportunities.extend(decay_opportunities)
    opportunities = sorted(opportunities, key=lambda item: float(item.score), reverse=True)

    pages = page_summary(current_rows)
    queries = query_summary(current_rows)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    opportunity_fields = list(Opportunity.__dataclass_fields__.keys())
    write_csv(out_dir / "opportunities.csv", [asdict(item) for item in opportunities], opportunity_fields)
    write_csv(out_dir / "page_summary.csv", pages)
    write_csv(out_dir / "query_summary.csv", queries)
    write_csv(out_dir / "cannibalization.csv", cannibal_rows)
    write_csv(out_dir / "content_decay.csv", [asdict(item) for item in decay_opportunities], opportunity_fields)
    (out_dir / "opportunities.json").write_text(
        json.dumps([asdict(item) for item in opportunities], ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    write_markdown(out_dir / "summary.md", opportunities, pages, cannibal_rows)

    print(f"Wrote {len(opportunities)} opportunities to {out_dir}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
