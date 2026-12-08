# Himalayan CSS Optimization System

Stage 1: read-only diagnostics before visual changes.

- Stylelint 18.2.0: identify duplicate declarations/selectors, empty blocks and invalid hex colors. Preserve intentional browser fallbacks.
- Lightning CSS 1.33.0: measure raw, gzip and Brotli sizes of a minified candidate. Do not publish the candidate automatically.
- PurgeCSS 7.0.0: list suspected unused selectors using tracked HTML and JS/TS plus a conservative safelist. Dynamic Supabase markup and runtime states may not be detectable; candidates are not safe deletions.
- Open Props approach: retain existing variables in hoe-homepage-design-system.css, rather than import a second design framework. Navy, sand, tangerine, typography and layout remain unchanged.
- Existing critical CSS generation remains authoritative; run its --check after modifying the full mobile stylesheet.

Run the CSS quality audit workflow from a PR. Download the css-quality-audit artifact; inspect summary.json and per-file warning and candidate lists. Audit output and tool installations are confined to temporary runner directories. The report is advisory, not a release approval.

For each cleanup: preserve cascade layers, specificity, media/supports queries, vendor prefixes, fallback declarations, keyframes, and JS-generated classes. Change only reviewed source rules, regenerate dependent CSS with existing scripts, update versioned links when needed and compare before/after computed styles and screenshots at 320, 390, 768 and 1440px. Test navigation, cards, calendar, dialogs, loading, empty/error states, keyboard focus and reduced motion with fixture data, never real customer records. Require existing regression tests and browser checks; compare compressed bytes and Lighthouse diagnostics under identical conditions. Do not infer field Core Web Vitals or ranking gains from minification alone.

Upstream references: https://github.com/stylelint/stylelint ; https://github.com/parcel-bundler/lightningcss ; https://github.com/FullHuman/purgecss ; https://github.com/argyleink/open-props .
