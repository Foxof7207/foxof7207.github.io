# Site click tracking

## Intent

Use the site's existing Umami analytics to show which links and buttons visitors click, and where those controls are located.

## Scope and constraints

- Track clicks on anchors and buttons across the 35 HTML pages that currently load Umami; exclude `easteregg.html` entirely.
- Skip all interactions inside the recipe browser and its item detail dialog.
- Include click type, a safe visible label, page area (including platform cards and section IDs), and a normalized destination. Exclude query strings and typed search text from destinations, page URLs, and referrers.
- Keep existing page-view tracking and the current Bedrock add-server event name without recording it twice.
- Use one shared delegated listener; all pages already load the Umami tracker, while the existing `main.js` is not present on every page. Preserve the Bedrock event name with a site-owned `data-click-event` attribute so each click is sent once through the shared listener.

## Approaches

- Add Umami data attributes to each control: precise, but touches roughly 800 elements and duplicates markup across locales.
- Add a shared delegated click listener: covers dynamic and static controls with one implementation and minimal page wiring. **Selected.**

## Acceptance

Umami receives one click event for each eligible anchor or button click, with a safe destination and area. Existing named events remain intact and are not duplicated. Recipe browser interactions produce no click events. Email and phone links do not send their address or number in the label. The Easter egg page has no click-tracking code or behavior changes.
