# Verification loop

Before editing, choose at least one reproducible task and an adverse case. After editing, run the relevant checks. Record the environment, expected outcome, observation, fix and retest. Separate observed behavior from suggestions.

## Release gates

- **Task.** Complete the primary flow with real labels. Test back, empty, slow, error, offline, cancellation and retry where applicable. Rapidly alternate choices. The last valid intent wins with no duplicate write or orphaned overlay.
- **Layout.** Try 320, 390, 768 and 1440 widths, 200% text, a long Persian label, Latin ID, large amount and an empty list. Inspect sticky surfaces with the last item focused, keyboard open and safe insets. Verify content order in RTL and LTR.
- **Access.** Traverse by keyboard, check focus return, accessible names, selection, error links and live updates. Test with a screen reader when available. Provide non-drag controls. Verify text and control contrast on the actual composed surface, both themes, including hover and focus. Turn glass off and test forced colors.
- **Motion.** Watch press, cancel, quick reversal, slow network and preference changes. Compare reduced motion with normal. The task and its result must remain understandable without animation. Inspect frame traces before claiming performance.
- **Identity.** At thumbnail size can you locate the main action? In grayscale is selection clear? Which single detail expresses the verb? If the answer is “everything glows”, flatten repeated panels and leave emphasis on the current object.
- **Delivery.** Run the project's own checks. For review, lead with blockers to access, data or completion. Then address hierarchy, interaction and polish. Mention skipped checks and why. Never average a broken task into a passing score.

## Glass acceptance

When using the [WebGL module](optics.md), check grid displacement, context recovery, local photo replacement, low transparency, input cancellation and static draw counts. Record the browser, backing resolution and GPU or software adapter. Verify that overlays still work without the optical context. Distinguish ordinary app work from test-only readbacks.

## Practice briefs

1. Persian orders at 320px with two long statuses and a refund action. Verify amount and unit stay together, refund cannot be hit accidentally and filters work without movement.
2. A file upload stalls at 71%, fails, retries and succeeds. Verify no invented completion, one accessible result, real retry and stable keyboard focus.
3. A gallery on a low-power device loses blur support mid-transition. Verify a clear solid fallback, close control and preserved scroll.
4. An existing LTR admin app requests only a toggle. Verify scope stays local and the app retains its locale and theme.
