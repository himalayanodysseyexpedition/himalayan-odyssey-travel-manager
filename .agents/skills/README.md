# Project Agent Skills

These project-local skills use the open `SKILL.md` format and are discoverable by compatible coding agents such as OpenAI Codex, Cursor and other agents that support project skills. They provide task-specific guidance; they do not install website code or add runtime dependencies.

## Installed skills

| Skill | Use |
|---|---|
| `himalayan-anti-slop` | Purposeful visual design, factual travel copy and accessibility review; adapted from muris11/anti-ai-slop v2.1.0 (MIT). |
| `karpathy-guidelines` | Assumption checks, simple implementations, targeted edits and evidence-driven verification; project adaptation of multica-ai/andrej-karpathy-skills (upstream declares MIT). |
| `frontend-ui` | Responsive UI, accessibility, component states and browser verification. |
| `web-motion` | CSS/WAAPI/View Transition/scroll motion, performance and reduced-motion handling. |
| `himalayan-growth-agent` | Project-specific SEO, AEO, GEO, lead measurement and safe recurring optimization. |
| `himalayan-travel-lead-hunter` | Evidence-backed travel demand, public enquiry opportunities and B2B referral discovery. |
| `seo-audit` | Technical SEO, crawlability, indexation, on-page SEO and local SEO. |
| `supabase` | Supabase database, Auth, Storage, RLS and client/backend troubleshooting. |
| `himalayan-marketing-growth` | Evidence-led marketing SEO, content strategy and lead conversion. |
| `himalayan-technical-seo` | Crawl, render, indexing and Core Web Vitals audit. |
| `himalayan-ai-citability` | Factual answers, GEO/AEO citation readiness and measured visibility. |

## Upstream sources and attribution

- `frontend-ui` and `web-motion`: [SvaraNova/skills](https://github.com/SvaraNova/skills) — MIT License. Copyright © 2026 SvaraNova.
- `seo-audit`: [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) — MIT License. Copyright © 2025 Corey Haines.
- `supabase`: [supabase/agent-skills](https://github.com/supabase/agent-skills) — license notice is included in that skill folder.

- The three new Himalayan growth skills are project-local Markdown adaptations of [Marketing Skills](https://github.com/coreyhaines31/marketingskills), [Claude SEO](https://github.com/AgriciDaniel/claude-seo) and [GEO SEO Claude](https://github.com/zubair-trabzada/geo-seo-claude), respectively. Their source blob IDs and MIT notices are included in the skill folders. They are not complete upstream plugin installations.

Each skill folder contains its upstream license text. For vendored skills, the source files and linked Markdown references are retained with attribution; the three adapted skills instead document their source references and use project-specific guidance. No upstream installer, hook, shell script, executable or runtime package was copied.

- `karpathy-guidelines`: independently worded project guidance based on [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills); upstream declares MIT. No upstream plugin or executable installed; the guidance and attribution are in the skill file.

## Project-specific precedence

Root `AGENTS.md`, `.github/skills/himalayan-odyssey-web-agent/SKILL.md`, the user's latest explicit request and the current repository implementation take precedence over generic third-party guidance. Skills must preserve the existing plain HTML/CSS/JavaScript + Supabase architecture, existing logo and approved brand direction; do not introduce React/Next.js, new libraries, paid services, hosting changes, production changes or database migrations unless explicitly authorized. Apply only the requested scope and the repository's mobile/desktop scope rules. Verify changes honestly; never claim browser or live-site verification that was not performed.

## Growth audit integrations
- [QueryLoom](queryloom/SKILL.md): MIT offline subset with upstream tests and fixtures, pinned source. No credentials or network fetcher installed.
- Lighthouse CI: pinned CLI in `.github/workflows/growth-audit-tools.yml`, local public-page mobile diagnostics only; external network blocked, warning targets, no live deployment or real field metrics.
- [SEOnaut setup](queryloom/SEOnaut-setup.md): separate local-host runbook only, not running.
