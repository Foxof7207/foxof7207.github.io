# Site Click Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Record every eligible link and button click in Umami across the site, except the Recipe Book browser and the Easter egg page.

**Architecture:** Add one deferred, delegated click listener and include it on the 35 current Umami-enabled pages other than `easteregg.html`. Emit `site_click` with the element type, safe label, contextual page area, and normalized destination; scrub queries from the event's page URL and referrer too. Preserve the existing Bedrock event name through the same listener.

**Tech Stack:** Static HTML, vanilla JavaScript, existing Umami tracker.

**Spec:** `docs/superpowers/specs/2026-11-30-click-tracking-design.md`

## Global Constraints

- Track anchors and buttons only; do not capture form inputs, search text, or URL query strings in any event property.
- Ignore click targets inside `.recipes.tool-page` and `#rv-sheet-bg`.
- Do not add tracking code to `easteregg.html` or alter its existing analytics.
- Keep page-view analytics and existing Umami event names working.
- Use one shared script and no new dependency.
- Do not add or run tests; verify syntax and page wiring only.

## Review Focus

- Nested icon/span clicks must resolve to their containing anchor or button.
- `mailto:` and `tel:` labels must not expose the recipient or number; custom schemes must not expose query data.
- Umami's default page URL and referrer must be scrubbed on every click event, including visits with search parameters.
- Java and Bedrock platform cards must produce distinguishable `area` values.
- Recipe browser controls and the item dialog must not emit click events.
- Existing click event names must be preserved through the shared listener and emitted once.
- `easteregg.html` must remain without the new tracker script.

---

### Task 1: Add the shared click listener

**Files:**
- Create: `js/click-tracking.js`

**Interfaces:**
- Consumes: `window.umami.track(callback)` from the existing deferred Umami script.
- Produces: one `site_click` event per eligible click, with `element`, `label`, `area`, and `destination` string properties; `data-click-event` can preserve a named event.

- [x] Add a capture-phase delegated click listener for `a[href]` and `button` elements. Resolve nested click targets with `closest()`; skip `.recipes.tool-page` and `#rv-sheet-bg`. Use `data-click-event` to preserve existing custom event names through the shared listener.
- [x] Set `label` from `aria-label` or visible text, normalize whitespace, and cap it at 80 characters; use generic labels for `mailto:` and `tel:`. Set `area` to the nearest platform card, section ID, or semantic container.
- [x] Normalize HTTP(S) destinations to origin plus pathname; include only simple internal anchor hashes. For non-HTTP schemes, send only the scheme. Omit search and query data.
- [x] Use Umami's callback form to clean the event context's `url` and `referrer`, removing both query strings and fragments while preserving other default properties.
- [x] Guard the call when Umami is unavailable; do not log click contents to the console.

### Task 2: Wire tracking onto eligible pages

**Files:**
- Modify: all 35 HTML files that load `https://u.crbo.dev/script.js`, excluding `easteregg.html`.

**Interfaces:**
- Consumes: `js/click-tracking.js` from Task 1.
- Produces: the listener loads after Umami with `defer` on each eligible page.

- [x] Add `<script defer src="/js/click-tracking.js"></script>` after the Umami tracker script in each eligible HTML file. Leave `easteregg.html` unchanged.
- [x] Rename the existing Bedrock tag to `data-click-event` so the shared listener sends its current `bedrock-add-server` event once, with sanitized context and click properties.

### Task 3: Verify scope and wiring

**Files:**
- Check: `js/click-tracking.js` and all HTML files.

- [x] Run `node --check js/click-tracking.js`; expect no syntax output and exit code 0.
- [x] Confirm every non-Easter egg page with Umami loads the new script, `easteregg.html` does not, and there are no duplicate script tags.
- [x] Confirm local HTTP 200 responses for the home, wiki, recipe, and advancement pages.

## Self-review

- Every design requirement maps to Tasks 1–3; the recipe browser and Easter egg exclusions are explicit.
- The plan uses no new dependency, preserves existing named Umami events, and avoids collecting search input or URL queries.
- No tests will be added or run per the task environment instructions; syntax and static wiring checks are planned instead.
