# Interaction recipes

Choose the smallest useful recipe. Each should work with no decorative layer.

## Navigation and profile

Use links with aria-current for routes, radio choices for exclusive filters and proper tab semantics with keyboard navigation for panels. Never give a row of links a tab role solely for its shape. A short label and active glyph share one traveling capsule. Reserve room for labels in both directions. Keep focused controls above the dock and keyboard.

For presence, let the profile end of the dock open a small anchored list of choices. Keep the avatar visible as the anchor. Show icon, text and current marker together. Commit on selection, return focus to the trigger and reflect the result there. Escape and outside click dismiss without changing it. Roll back a failed save and offer retry. On a narrow screen use a sheet with a close button. Keep essential destinations reachable.

## Search

Use a persistent label, clear button and obvious way to open filters. An optional lens can bud into adjacent filter pills on explicit expansion. Keep typing uninterrupted and preserve input focus. Never make discovery depend on hovering or waiting. For exact identifiers or weak networks prefer explicit submit via button or Enter. Keep IDs as strings with leading zeros, isolate their direction, and label any stale cached result with its timestamp. For live suggestions debounce remote queries around 200ms, respect IME composition, cancel stale responses and announce result counts politely. Empty query restores the previous scope. Distinguish “no matches” from “offline”. Escape closes suggestions before the containing panel. Use a tested combobox for selectable suggestions.

## Task in a capsule

| State | Visible contract | Interaction |
| --- | --- | --- |
| Ready | Verb + object, upload or zipper glyph | Click, keyboard or file picker. Drag is extra |
| Valid drag | Highlight target and change verb | Leave or cancel restores ready |
| Running | Same anchor, filename, true percent or indeterminate label | Prevent duplicate submits. Offer cancel only if supported |
| Success | Check + outcome, resulting size if known | Keep result available, provide open or reverse where real |
| Error | Plain cause and retry, preserve context | Retry with the same valid input or choose another |
| Cancelled | State what was retained | Ignore late completion, restore next action |

Let progress drive the graphic and accessible progress indicator from the same source. Never invent a percentage from elapsed time. Announce meaningful stages instead of every tick. Reserve width for the longest translation. If the control contracts on success, keep its hit target and focus position stable. A reversible local demo can be synchronous.

## Form and validation

Keep labels outside fields, errors adjacent and linked, entered values intact. Use correct input types and autocomplete. On submit focus the first actionable problem or a linked summary. For a weak password, a small disconnected graphic can settle into a check beside explicit criteria. Never serialize, animate, log or duplicate input characters. Leave software keyboard and password-manager behavior intact. Avoid shaming effects and repeated shaking. Account creation succeeds only on server confirmation.

## Data and commerce

Put search, one primary action and scope near a readable heading. Align numbers by place and unit, show sorting in text and semantics, use one quiet divider per row. Keep row actions discoverable without hover. On phones preserve identity, amount, status and action before moving secondary fields to details. For irreducible grids label a locally scrollable region and preserve headers. Avoid global horizontal overflow. Give charts a text takeaway and data alternative. Keep destructive actions separate with named consequences, confirmation or a real undo window.

## Media and sheets

For a gallery, keep a selected thumbnail as the spatial source. Let the image lift into a detail surface and return to the same item and scroll position. A small liquid bridge may tie it to a mini-player. Avoid fake hardware cutouts. Keep an explicit close action, safe insets and a fallback when the source disappears. For a modal, name it, contain focus, make the background inert and restore focus on dismissal. Never require a swipe.
