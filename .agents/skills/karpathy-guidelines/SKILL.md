---
name: karpathy-guidelines
description: Apply to coding, debugging, review and refactoring to prevent unsupported assumptions, unnecessary complexity and unrelated edits, and verify outcomes.
license: MIT
---

# Karpathy-inspired coding guidelines — Himalayan Odyssey Expedition

Project-local adaptation of [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills), whose upstream README and skill declare MIT licensing; inspired by Andrej Karpathy's observations. This is independently worded guidance, not the complete Claude Code plugin.

## 1. Think before coding
Inspect the actual implementation, identify the cause and define the requested scope. Make material assumptions and tradeoffs explicit. Resolve uncertainty from repository evidence first; ask only when materially ambiguous or risky under the project's approval rules. Prefer a simpler approach where justified.

## 2. Simplicity first
Use the existing architecture and the least complex implementation that meets the acceptance criteria. Do not invent features, speculative abstractions, options or dependencies. Keep necessary security, validation and genuine error handling intact.

## 3. Surgical changes
Follow existing conventions and touch only the requested target and essential dependencies. Keep unrelated formatting, comments, working behavior and pre-existing user changes intact. Clean up unused code introduced by your own change; report unrelated issues separately. Each changed line must have a task-specific reason.

## 4. Goal-driven execution
Define observable acceptance criteria before editing. For defects, reproduce the issue and add a regression check when feasible; for new behavior, check expected and invalid inputs; for refactors, compare behavior before and after. Review the complete diff and run relevant checks, then correct failures within scope. State exactly what was verified and what was not; do not equate a merge with a live deployment.

## Project application
- Follow root AGENTS.md, PROJECT_MEMORY.md and the Himalayan web-agent skill; they take precedence over generic advice.
- For UI, check relevant narrow mobile and desktop layouts, interactions and accessibility; preserve the approved design and working forms.
- For SEO, preserve valid URLs, indexability and factual metadata; do not promise ranking outcomes.
- For Calling Desk and Supabase, preserve access controls and customer records; use safe test data and do not change production data or settings without approval.
- For performance, compare relevant measurements where available rather than claiming improvement without evidence.
- For routine documentation or tiny edits, use proportionate checks; preserve the required branch and PR review workflow.
