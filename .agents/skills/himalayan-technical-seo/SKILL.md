---
name: himalayan-technical-seo
description: Technical SEO, indexability, crawlability, rendering, structured data and Core Web Vitals review for the existing Himalayan website.
---
# Technical SEO
Project-local adaptation of [Claude SEO technical skill](https://github.com/AgriciDaniel/claude-seo/blob/main/skills/seo-technical/SKILL.md), reviewed source blob 14c86b84c436d9080182b3215456f33d90c60356. MIT notice included in LICENSE.md. This is not the Claude Code plugin or its runtime.

## Audit
- Read project instructions and existing seo-audit and growth skills. Verify current main and public release separately.
- Inspect priority tour pages for HTTP status, redirect chains, canonical consistency, robots rules, sitemap inclusion, crawl depth, duplicate metadata and broken internal links. Distinguish crawl eligibility from verified indexation.
- Compare raw HTML and rendered primary content, titles, canonicals, robots directives and structured data using available safe tooling. Report missing rendering capability explicitly.
- Check mobile parity, accessibility, image dimensions and WebP, resource loading, LCP, INP and CLS. Separate field CrUX data from lab Lighthouse measurements; do not claim 100 scores without evidence.
- Validate JSON-LD against visible, verified business and package facts. Do not add fake ratings, offers or unavailable dates. Check HTTPS and mixed content without changing security policies.
- Rank issues by evidence, affected URL, severity, effort and regression risk. Use only authorized read-only sources and existing repository checks; no upstream shell commands, Python installer, credentials, extensions or paid API. Never override network safety or crawler controls.
- Apply narrowly scoped fixes through reviewed PRs following project instructions. Canonical/robots policy, DNS, hosting, production settings and data changes require separate authorization. Verify live deployment before reporting improvement.
