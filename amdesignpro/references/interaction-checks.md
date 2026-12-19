# Interaction checks

Use [the tension lab](../assets/system/tension.html) offline with test data. Load [the library contract](library.md) before wiring the callbacks. Keep the application’s source of truth separate from any motion coordinate.

## Transfer

1. Start the local fixture. The file enters from the reading edge. Follow its center at a quarter, half and three quarters. The widest point and the numeric label should remain centered on the file. Look for a smooth deceleration and release near 34% and 73%. Test the opposite writing direction in a fresh mount.
2. Cancel mid-flight and retry immediately. Deliver a late completion for the first request. Only the active operation may update the new progress or receipt.
3. With the application adapter, start with unknown length, report 100%, then reject the operation. Expect indeterminate progress, pending confirmation, then a retry action. A successful receipt is the only path to the checkmark. An instant response may skip the travel entirely.
4. Scroll the rail offscreen during a long task. Check that the adapter continues and the visible position catches up when returning. With reduced motion, percentage and status must remain accurate without spring travel.

## Password acceptance and rejection

In the lab, submit the fixture AMDesign-123. Verify the lock opens and a check is drawn. An arbitrary long string should show sufficient length while editing, then fail when submitted. Type again during the opening sequence. The success mark must disappear immediately. In a real application bind both outcomes to the same attempt as shown in [the library contract](library.md).


1. Enter three fictional characters. The line should sag. Blur and return. Editing still works. Trigger explicit validation. Expect a split line, a short fall of anonymous dots, an immediate empty masked field and readable feedback.
2. Start typing again during the fall. The new input must survive the old animation. Repeat with the eye open and a long synthetic password. Inspect rendered text, attributes, events and logs for accidental disclosure. Exclude real credentials from captures.
3. Start two concurrent attempts, deliver the older rejection last and check that the second entry survives. Repeat after form reset and component removal. Treat a timeout as a connection problem. Never clear the field for that reason.
4. Test Enter during composition, keyboard tab order, password-manager input, 200% text and reduced motion. A visible error and a usable field must remain when all animation is disabled.

## Frame pacing

Capture the same route, viewport, device pixel ratio, input sequence and test fixture on both builds. Separate startup from steady travel. Record the browser, hardware, refresh rate, sample count, median and p95 frame interval, layout count, main-thread scripting and idle activity. For 60 Hz one refresh interval is about 16.7 ms. At 120 Hz it is about 8.3 ms. A requestAnimationFrame interval measures callback spacing. Check actual presentation in a browser trace before claiming zero dropped frames.

Locate the expensive step first. Batch reads before writes. Move static paths with transforms, cache invariant geometry and isolate numeric changes from layout. Stop callbacks on disconnection. Check for unnecessary paints during idle. Compare the same visual landmarks and input response after each change. Preserve the shape, trajectory and release. Report untested devices explicitly.

## Skill evaluation prompts

- “فقط انیمیشن آپلود فعلی را نرم‌تر کن.” Keep the current adapter, shell and confirmation behavior. Compare matching traces and test cancellation.
- “رمز درست است ولی سرور دیر جواب می‌دهد.” Keep the entry and explain pending or retry behavior. Do not trigger the rejection effect on network delay.
- “صفحهٔ سفارش‌ها را با امضای من بساز.” Derive the dominant surface from order triage. Preserve keyboard navigation, row identity and privacy. Avoid inheriting the transfer tube or Madar landscape.
- “Review this form without editing.” Report evidence, priority, a specific change and a reproduction path. Leave files unchanged.
