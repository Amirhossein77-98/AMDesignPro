# Four worked product briefs

Use the nearest example to make decisions. Replace labels, data and actions with the product's own. All numbers below are fictional. Read only the relevant section.

## 1. Order desk — find one refund on a weak connection

**Request.** «پشتیبان باید سریع وضعیت بازپرداخت را پیدا کند.» The operator already has a number. A dashboard of revenue charts delays the first useful action.

### Place the task

At 390 wide, leave 16 on each side. Within the resulting 358, stack the title, a visible label, a 52 high field and a full-width 48 high search action. At 320 keep 288 usable pixels. Make the order ID LTR inside the RTL page. A search icon indicates purpose. A separate 44 target clears the value and returns focus to the field.

At 1280, allow 248 for the start-side navigation and 32 for each gutter. The remaining 968 can hold a 560 list, 24 gap and 384 detail pane. Keep the currently selected row visible. When type enlargement breaks the split, push details to their own view and restore list position on back.

| Position | Actual copy | Treatment |
| --- | --- | --- |
| Heading | پیگیری بازپرداخت | 24/38, no colored badge |
| Label | شمارهٔ سفارش | Persistent, associated with input |
| Value | GD-000742 | Latin letters, keep zeros and hyphen |
| Action | جست‌وجو | Warm deep orange, white label |
| Result | بازپرداخت در حال بررسی است | Clock glyph and plain language |
| Amount | ۱۲٬۵۰۰٬۰۰۰ تومان | Tabular digits, unit stays adjacent |
| Freshness | آخرین بررسی، ساعت ۱۴:۳۵ | Visible even on cached results |

### Walk the failure

1. Submit by Enter. Hold the button width, change its text to «در حال جست‌وجو…» and block another submit for the same pending key.
2. Edit the ID during the request. Invalidate that request immediately, even before another search starts. Remove the old order's refund action.
3. Network fails for the second ID. If permitted, show a cached result only for the same account, organization and order with its original timestamp. Write «ارتباط قطع شد. این آخرین وضعیت ثبت‌شده است.» Otherwise show «وضعیت را دریافت نکردیم» and retry.
4. A late response for the first ID must have no effect. Show «سفارشی پیدا نشد» only for a confirmed empty lookup. Follow the service's rules for permission errors.
5. Separate a lookup from initiating a refund. A destructive confirmation names the order, amount and consequence. No success check until the service confirms the relevant state. A refund request accepted for processing is still pending.

**Design correction.** Replace a green “done” toast on HTTP success with the actual business status in the detail pane. On repeated refresh, animate only a changed status. Verify A → B → delayed A, offline retry and keyboard return to the original row.

## 2. Household budget — show how much can still be spent

**Request.** «با یک نگاه بفهمم تا آخر ماه چقدر باقی مانده.» Start with the balance, then explain the arithmetic. Three equal cards for budget, spending and balance force the reader to decide which one matters.

### Compose the overview

- Put «بودجهٔ خرداد» and a labeled period selector on the first line when space permits. Use the product calendar. Do not derive it from interface language.
- Lead with «باقی‌مانده» and **۴٬۸۰۰٬۰۰۰ تومان** on mint. Show «از ۱۲٬۰۰۰٬۰۰۰ تومان» underneath. Spending is ۷٬۲۰۰٬۰۰۰, so the filled portion of a **spending** meter is 60%. A **remaining** meter would show 40%. Label the chosen measure.
- Place «ثبت هزینه» within thumb reach. Make it the only saturated action. Use pale apricot behind the food category glyph, lilac behind transport, and quiet rows for individual transactions. Keep category colors stable across periods.
- At 768 with 24 gutters, two 348-wide blocks plus a 24 gap fit. Allow the amount block to take the whole row when a larger number wraps. Keep numbers in logical reading order even if the visual chart grows from the right.

### Make one action memorable

Tap «ثبت هزینه». A sheet grows from the action. Put the amount and unit first, then category, then optional note. On a confirmed expense of ۳۰۰٬۰۰۰ تومان the balance becomes ۴٬۵۰۰٬۰۰۰ and spending becomes ۶۲٫۵٪. Return focus to the opener. A tiny wallet card sinks into its pocket over 180ms. Announce the final balance once. With reduced motion update the text and check immediately.

If saving fails, keep the draft in the sheet. If the budget is zero, omit the percentage and offer «تعیین بودجه». If spending exceeds the budget, cap the visual track at its end and write the actual overage. Never hide a negative value behind a full green bar. When amounts are private, mask the amount, chart text and accessible summary together.

**Check.** Try an expense just above the balance, a long unit label, an empty month, a duplicated tap and a failed save. Confirm a failed expense never reduces the displayed balance.

## 3. Personal goals — encourage a next step without distracting from work

**Request.** «می‌خواهم روند تمرکزم را ببینم و سریع جلسهٔ بعدی را شروع کنم.» Divide the screen into a question, an answer and a next action.

| Hierarchy | Example | Visual decision |
| --- | --- | --- |
| Scope | امروز / هفته / ماه | One frosted segmented control |
| Answer | ۳ جلسه از ۵ جلسه | Large value on a quiet plane |
| Interpretation | ۲ جلسه تا هدف امروز مانده | Short sentence, separate from illustration |
| Action | شروع جلسهٔ ۲۵ دقیقه‌ای | High-contrast teal capsule |
| History | آخرین جلسه، ۱۰:۳۰ | Plain row with an accessible detail link |

On a period change, move one pale fill and maintain a persistent underline beneath the active label. A traveling dark fill with instant white text can briefly strand white text on white. Test halfway through the transition. Bind the selected period to every metric and chart. During a fetch, mark the region busy and either label the old scope explicitly or show a dimensionally stable placeholder.

For a completed goal, unfold one leaf in an illustration around its stem over 220ms. Reopening a completed day should show the settled state. Never replay a celebration for every scroll or refresh. With a missing goal, show «هنوز هدفی تعیین نکرده‌اید» and a setup action. A missing measurement is distinct from a measured zero.

**Check.** Switch day → month → week quickly, then navigate back. The final label, values, chart and spoken summary must agree. Try an existing active timer. Show «ادامهٔ جلسه» if the product supports it and prevent a duplicate timer.

## 4. Admin workspace — keep brand and density across services

**Request.** «چند سرویس داریم و هر کدام رنگ خودشان را دارند. پنل باید یکپارچه بماند.» Preserve the navigation geometry, keyboard behavior and hierarchy. Swap semantic palette pairs at the service boundary.

### A practical transformation

| Current problem | Change | What to observe |
| --- | --- | --- |
| Four floating glass panels behind 50 rows | One opaque table and one sticky frosted toolbar | Text stays stable under scroll |
| Every status is a filled capsule | Small glyph and status text, filled capsule reserved for the active filter | In grayscale the selected filter is still obvious |
| Menu items slide in on every route | Static labels with one traveling current indicator | Frequent navigation starts immediately |
| Row actions appear only on hover | Persistent accessible overflow button, named for the row | Keyboard and touch users can open it |
| Service switch carries old counts into the new service | Clear scoped content before loading the next permitted data | No stale totals beneath a new service title |

At 1440, a 256 sidebar, two 32 gutters and a 1120 work area fit exactly. Within the table reserve 240 for name, 160 for owner, 176 for date, 160 for status, 72 for actions and the remaining 312 for a flexible description. Include padding in each width. At 390 show name, status, primary value and actions in a two-line list. Keep all other attributes accessible in details.

Use a plain blue action in one service and jade in another. Selected navigation may use a tinted capsule. Preserve the focus ring separately from selection. A link activating a new route gets aria-current. A filter updating the current view uses a selection control. A control opening a command list exposes expansion state.

**Check.** Open a menu on the last row with the dock visible. Remove that row and place focus on a logical neighbor. Switch to an account with fewer permissions. Hidden actions must also be unavailable through shortcuts. Verify existing authorization logic remains intact.
