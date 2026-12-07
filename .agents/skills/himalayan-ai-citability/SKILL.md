---
name: himalayan-ai-citability
description: GEO and AEO audit of factual travel answers, AI citation readiness, crawler eligibility and measured brand visibility.
---
# AI citation readiness
Project-local adaptation of [GEO SEO Claude citability skill](https://github.com/zubair-trabzada/geo-seo-claude/blob/main/skills/geo-citability/SKILL.md), reviewed source blob a06466ce1141f00b841e0ee8a2af20988532d4c8. MIT notice included in LICENSE.md. No upstream runtime or automated scorer is installed.

## Workflow
- Read project growth skill and use the existing evidence gates. Sample actual accessible AI answers for neutral traveler prompts: winter Spiti from Chandigarh, Delhi pickup, solo group joining, private SUV, heating, acclimatization and seasonal route conditions. Record engine, date, exact query, citation URL and factual accuracy privately.
- Check answer quality: direct, self-contained explanations; accurate itinerary, duration, pickup, inclusions and price only when verified; clear limitations on weather and road access; original operator experience and reliable dated references.
- Review entity consistency, author/business provenance, visible contact details, relevant internal links and valid structured data. Review search-crawler access separately from training crawler access; do not alter robots policy automatically. Treat llms.txt as optional, not proof of ranking.
- Optional diagnostic rubric: answer clarity, factual support, content structure, provenance and current relevance, each scored 0–20 with reasons. This is an internal heuristic, not an observed citation probability or engine score. No mandatory passage word count or claimed visibility uplift.
- Separate observed citations, brand mentions, AI referral sessions and actual enquiries. Missing engine access is unavailable, not zero. Prioritize one actionable improvement to existing pages; verify against public catalogue and official sources. No spam, fabricated citations, fake reviews, paid tools or executable installs.
