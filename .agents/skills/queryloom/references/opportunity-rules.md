# Opportunity Rules

Use these rules to interpret QueryLoom reports and write final recommendations.

## Opportunity Types

### Striking Distance

Definition:

- Average position between 4 and 20.
- Meaningful impressions.
- Query/page pairing is already relevant enough to rank.

Recommended actions:

- Improve the matching section of the page.
- Add missing entities, FAQs, examples, or comparison details.
- Use LinkLoom to add internal links from related pages.
- Check whether title/H1 aligns with the query intent.

Avoid:

- Creating a new page before confirming the existing page cannot satisfy intent.

### Low CTR

Definition:

- Position is usually 1 to 10.
- Impressions are meaningful.
- Actual CTR is below an expected CTR curve for that position.

Recommended actions:

- Rewrite title/meta around the query's intent.
- Add clearer benefit, freshness, specificity, or trust signal.
- Compare SERP features before blaming copy alone.

Avoid:

- Changing a title for one query if the page gets most clicks from other queries.

### Content Decay

Definition:

- Current period lost clicks, impressions, CTR, or position versus a previous period.

Recommended actions:

- Check SERP intent shifts.
- Refresh outdated sections.
- Improve content depth and examples.
- Rebuild internal links if position dropped.
- Rewrite title/meta if CTR dropped but position stayed stable.

Avoid:

- Treating seasonal drops as decay without context.

### Cannibalization

Definition:

- One query appears across multiple URLs.
- No single URL has a clear dominant share.

Recommended actions:

- Identify the intended canonical page.
- Differentiate page intent if both pages should exist.
- Consolidate or redirect only after manual review.
- Use internal links to reinforce the chosen canonical page.

Avoid:

- Automatically merging pages solely from a query overlap.

### Internal Link Candidate

Definition:

- Query/page pair has impressions and ranking potential.
- Position is usually 5 to 20.
- Potential clicks are meaningful.

Recommended actions:

- Export target pages to LinkLoom.
- Add contextual links from pillar and related cluster pages.
- Use natural anchors that match the query's concept, not exact-match spam.

## Priority Interpretation

- `P1`: high impact or urgent review.
- `P2`: useful opportunity with moderate impact.
- `P3`: lower impact, backlog, or needs more evidence.

## Final Recommendation Format

For each important opportunity include:

- Page.
- Query.
- Opportunity type.
- Evidence: clicks, impressions, CTR, position.
- Why it matters.
- Suggested action.
- Confidence.
- Effort.

## Decision Guardrails

- Search Console data is not a complete ranking diagnostic.
- Correlation does not prove causation.
- Query-level recommendations should not harm the page's broader query set.
- For branded queries, avoid aggressive title changes unless CTR is unusually weak.
- For commercial queries, consider conversion intent before recommending informational expansion.
