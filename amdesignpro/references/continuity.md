# Product identity and continuity

## Decide what belongs to this product

Write one sentence naming the working object, the decision and the evidence that changes it. Example, “At month end, I compare daily activity across accounts before setting my limit.” Pull one characteristic shape from the actual evidence. A time interval can have ticks, a path can have waypoints, a dependency can branch. Preserve the team's terms for those objects.

For a new product, sketch three genuinely different compositions in real words before styling. For a local fix, preserve the surrounding composition. Compare at phone width, with the longest heading and with no data. Pick the simplest composition that makes the decision easier and carries one unmistakable detail.

| Product and decision | Silhouette and type | What changes under the hand | Empty or private |
| --- | --- | --- | --- |
| Madar, compare account activity | Wide horizon above a two-column ledger. Large aligned amounts, compact dates | On wide displays each bright mark along the arc represents one day with entries. Count distinct dates. The account changes the palette, the month shifts the sun. Neither encodes a monetary amount | Day counts survive amount masking. For full privacy also suppress the activity marks. Small screens keep the landscape compact |
| Order desk, unblock shipment | Dense continuous rows, narrow exception margin and a folding packing slip. IDs isolated LTR in Persian text | Selecting an exception opens the slip beside its row. Resolving it shortens the margin and the next case takes its place | Collapse the margin with a single completion sentence. Preserve the last filter |
| Audio editor, find a bad cut | Timeline dominates. Narrow tool edge, tabular timecode, one high-contrast splice handle | Preview starts at the splice and the old boundary stays visible until commit. Escape returns to its exact time | Keep duration and a flat track for silence. Missing audio has its own retry action |

Try a substitution test. Hide logos, illustrations and color. If two products still have the same first viewport, identical hero, three equal cards and interchangeable verbs, change the reading order or spatial relationship. Repeat after restoring the brand. A diagram earns space by communicating something true. Decorative scenery must never imply an unmeasured trend. Avoid random variation between sessions. Carry consistent control behavior, focus and material across products. Leave Madar's sky, palette and proportions in Madar.

## Map each boundary before adding motion

Document origin, survivor, exit, entry, focus destination and reversal. For example, opening transaction history keeps the wallet and the same transaction buttons, creates search space above them and retires the plot. Back during the first 100 ms uses the current visible positions. The old panel is inert immediately. A modal returns focus to its opener or the nearest surviving action after deletion.

Use a CSS transition for a reversible change to a single property. Use a measured layout change for a discrete reorder. Use a live spring for a drag. One owner per property per element. When the parent travels, child deltas must be relative to that parent. Never animate the same displacement twice. Avoid scaling text to fake a resize.

### Browser recipe

Load [core.js](../assets/system/core.js) with [system.css](../assets/system/system.css). Call from a synchronous event handler. Keep the root mounted, sized with border-box and free of unrelated height transitions.

~~~js
const root = document.querySelector('.results')
AMDesignPro.flow(root, () => {
  // Move existing nodes in place. IDs belong to the data model.
  const nodes = new Map([...root.children].map(row => [row.dataset.id, row]))
  for (const id of orderedIds) root.append(nodes.get(String(id)))
}, {resize: true})
~~~

The example assumes a permutation of existing IDs. When inserting or deleting, reconcile the data first. Preserve the focused node where possible and restore it explicitly after moves that detach it. The table exposes `setRows(records)` and `setColumnVisible(1, false)`. The column index is zero-based and excludes selection. Hidden cells still belong to search and the DOM. This is layout customization, never access control.

- Default items are direct element children. Supply a function such as `items: () => body.rows` to enumerate a different stable set before and after the change. Preserve node identity. Use a bounded page for large datasets.
- `resize` tracks wrapper height, clipping during travel. Keep floating overlays outside that clip. Removed records are discarded immediately. Surviving records move to fill the space.
- `retire` is for direct panels toggled with hidden inside a positioned, unscrolled container. It owns inert and temporarily positions the old surface above the layout. Use it on borderless wrappers without transformed ancestors or competing positioning. Do not use on secrets, deleted data, pre-inert children or authorization changes. Replace private content immediately.
- Never await inside the mutation. Fetch first and discard stale responses. Use framework layout hooks for deferred commits. A still preference must leave the same final DOM and usable controls without relying on animation completion.

### Check the seam

Test open → close → open before settle. Reverse navigation at roughly one quarter duration. Compare a surviving row's top immediately before and after reversal, then compare the final layout to a direct visit. A jump over two CSS pixels in a stationary viewport warrants investigation. Record focus, duplicate IDs, stale inert panels and scroll drift. Test a filtered last row, selected row moving to another page, hidden sorted column, long localized labels, reduced motion and a narrow viewport. Repeat with interrupted keyboard actions. Report the precise paths tested and any unverified platforms.
