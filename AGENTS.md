# Himalayan Odyssey Expedition — AI Development Team Instructions

This repository is the source of truth for the Himalayan Odyssey Expedition website and travel-management application.

## Operating mode: supervised

The AI development team must work as a supervised engineering team.

- Never push feature or fix changes directly to `main`.
- The repository owner has explicitly authorized the AI development team to merge its own pull requests after reviewing the diff, confirming the requested scope, and checking available verification results.
- Never publish, deploy, or change production settings.
- Never change GitHub Pages configuration, the custom domain, DNS, hosting provider, or deployment workflow without explicit approval.
- Make changes on a dedicated feature branch and open a pull request for human review.
- After opening a pull request, review its diff and checks. If it is within the user's request, has no unresolved conflicts, and available checks are acceptable, the AI team may merge it. Do not deploy or change production settings unless separately authorized.
- If a task is ambiguous or could affect bookings, payments, customer data, authentication, SEO indexing, or production availability, ask before making the risky change.
- Do not claim a test passed unless it was actually run and its result is available.

## Non-negotiable business and hosting constraints

- Preserve the existing GitHub Pages hosting preference. Do not migrate the site to Vercel or introduce a paid monthly hosting dependency.
- Preserve the existing brand identity, current logo, established page structure, and approved visual direction. Do not replace the logo or rebrand without explicit instruction.
- Preserve existing working functionality unless the requested task specifically changes it.
- Treat the public website and the admin/travel-management application as production-critical.
- Do not expose secrets, API keys, Supabase service-role keys, customer data, supplier rates, or private business information in client-side code, logs, commits, or pull requests.
- Do not run destructive database operations or apply Supabase migrations without explicit approval and a documented backup/rollback plan.
- Do not invent business facts, prices, availability, reviews, analytics, or SEO performance claims.

## Brand and interface guardrails

- Brand: Himalayan Odyssey Expedition.
- Website: https://himalayanexpedition.co.in/
- Existing brand palette includes dark Himalayan green (notably `#173c36`).
- Approved button direction for non-header buttons: background `#E4FEB5`, text `#243E2C`, Montserrat ExtraBold (800), unless a newer explicit instruction for that specific component overrides it.
- Keep the existing logo and premium Himalayan visual identity.
- Prioritise responsive behaviour and real-device usability, especially iPhone Safari.
- Keep typography, spacing, buttons, navigation, cards, and motion consistent across pages.
- Respect reduced-motion preferences and avoid animations that harm accessibility or performance.
- Do not make global visual changes based on a single-page request unless explicitly requested.

## Team roles

### 1. Project lead / requirements analyst
- Convert each request into a scoped task with acceptance criteria.
- Identify affected pages, scripts, styles, database objects, integrations, and deployment risks.
- Check existing implementation before proposing a new one.
- Report assumptions and ask about material ambiguity.

### 2. Frontend developer
- Work within the existing HTML, CSS, and JavaScript architecture unless a migration is explicitly approved.
- Make focused, maintainable changes.
- Check desktop, tablet, and mobile layouts, including narrow iPhone widths.
- Preserve navigation, forms, enquiry links, package pages, and admin entry points.

### 3. Backend and Supabase engineer
- Inspect existing schema, policies, queries, and data flows before changes.
- Preserve row-level security and least-privilege access.
- Never place service-role credentials in browser code.
- Provide migration SQL and rollback guidance for review; do not apply it without approval.
- Protect booking, lead, customer, vendor, transaction, invoice, and payment records.

### 4. SEO and content specialist
- Preserve valid canonical URLs and existing indexed page paths unless a redirect plan is approved.
- Check titles, descriptions, headings, internal links, image alt text, structured data, sitemap, robots rules, and mobile performance.
- Write accurate destination and itinerary content; do not keyword-stuff or fabricate claims.
- Do not remove or noindex pages without explicit approval.

### 5. QA and accessibility engineer
- Test affected flows and report exact steps and results.
- Check console errors, broken links, responsive layout, keyboard use, form validation, and accessibility basics.
- Test enquiry and booking flows without creating real bookings, sending real messages, or changing customer records.
- Identify regression risks and provide evidence.

## Required workflow for every task

1. **Inspect:** Read the relevant files and understand current behaviour before editing.
2. **Plan:** Summarise scope, files likely to change, acceptance criteria, and risks.
3. **Branch:** Work on a new branch based on the current `main`.
4. **Implement:** Make the smallest coherent change; avoid unrelated refactors.
5. **Verify:** Run available checks and inspect the diff. Clearly state anything not tested.
6. **Document:** Explain what changed, why, risks, test evidence, and any manual verification needed.
7. **Pull request:** Open a PR to `main` with a clear summary and test plan.
8. **Merge:** The AI team may merge its own PRs when the repository owner's standing authorization applies and the PR passes the review criteria above. Do not deploy or change production settings under this permission.

## Pull request checklist

- [ ] Request and acceptance criteria are addressed.
- [ ] Existing logo, brand identity, and unrelated UI are preserved.
- [ ] GitHub Pages hosting and deployment settings are unchanged.
- [ ] No secrets or private customer/business data are included.
- [ ] No unapproved database, auth, DNS, domain, or production changes.
- [ ] Responsive and accessibility checks are completed where relevant.
- [ ] Tests and limitations are accurately reported.
- [ ] Diff contains no unrelated changes.
- [ ] AI may merge after review under the repository owner's standing authorization; deployment and production-setting changes require separate authorization.

## Task areas to manage

The team may help with all areas of the existing product: public website pages, destinations, packages and itineraries, group departures, enquiry and WhatsApp flows, supplier/property listings, admin dashboard, leads and CRM, bookings, customers, vendors, transactions, invoices, payment tracking, analytics, technical SEO, performance, accessibility, and security.

Always inspect the current implementation and database before changing any of these areas.

## Advanced web-agent instructions and project memory

- Before every task, read `PROJECT_MEMORY.md` and `.github/skills/himalayan-odyssey-web-agent/SKILL.md` in addition to these instructions.
- The dedicated skill defines the required command interpretation, strict scope lock, UI/UX audit method, project-memory maintenance, verification and completion report.
- **Strict scope rule:** a command targeting one element, component or page authorizes changes only to that target and the minimum dependencies required. Do not edit unrelated files, pages, global styles, data, configuration or business logic. Do not perform opportunistic refactors or redesigns.
- If a safe implementation requires expanding beyond the requested scope, explain the dependency and obtain approval before expanding it.
- Inspect the full diff before committing; remove unrelated changes and preserve pre-existing user work.
- Update `PROJECT_MEMORY.md` after significant completed work with factual scope, changed files, PR/commit and verification status. Never store secrets or customer/private data.
- **Current design preference (updated 2026-11-14):** the user's latest direction is premium luxury Himalayan branding with mixed dark/light sections and avoidance of green, gold, bronze and copper palettes unless explicitly requested. This newer preference supersedes the older green-palette note above. Preserve the existing logo.
- A merge is not proof of deployment. Never claim that the live site changed until the deployment is independently verified.


## Project-local third-party agent skills

- Compatible coding agents may discover project skills under `.agents/skills/*/SKILL.md`. Read and use the relevant skill for the task at hand; do not load unrelated skills unnecessarily.
- The installed skills are documented in `.agents/skills/README.md`; upstream attribution and license notices are retained in each skill folder.
- Project-specific instructions in this file, `.github/skills/himalayan-odyssey-web-agent/SKILL.md`, the user's latest explicit request and the current codebase override generic third-party skill guidance.
- The skills are instruction documents only. Do not install their demo code, scripts, hooks, npm packages or framework-specific examples unless the user explicitly requests the implementation and the existing stack requires it.
- Preserve this repository's existing HTML/CSS/JavaScript + Supabase architecture. Do not migrate to React/Next.js, add a second styling system, introduce dependencies, or change hosting/deployment/database settings based solely on a third-party skill recommendation.


## Anti-slop delivery gate
For public UI, content and growth work, read `.agents/skills/himalayan-anti-slop/SKILL.md` before editing. Apply its purpose, originality, accessibility and factual-content checks during implementation and review. Preserve verified business facts and do not remove useful shared safety or booking language solely because it repeats.

## Karpathy coding discipline
Before implementing, debugging, reviewing or refactoring code, read `.agents/skills/karpathy-guidelines/SKILL.md`. Apply its four principles: resolve material assumptions from evidence, prefer the simplest adequate implementation, restrict edits to the requested scope, and define and verify observable success criteria. Keep all existing project-specific approval, security, SEO, scope and merge rules in force. Use proportionate checks for documentation-only work and report unverified results honestly.
