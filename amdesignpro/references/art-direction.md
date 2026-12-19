# Art direction with concrete substitutions

Start with the object's purpose. Use the [identity exercise](continuity.md) first. Treat these compositions as examples and explore an original structure for the current task. The examples use the optional am.css roles. Other stacks should map these names to local theme resources.

## A. Quiet precision — desktop data work

**Brief.** Make a daily queue of 80 requests easy to scan. The strongest color belongs to «درخواست جدید». Put page title and action on a common baseline. Below them, place scope filters in a short row. Let the table own the widest uninterrupted area.

- Use a cool off-white canvas, paper rows and the existing blue or teal brand. Keep a 1px divider between rows. Use 14/24 for dense body text, 16/28 for the selected object's summary. A selection marker sits at inline-start with a text or check cue.
- Give the floating toolbar a subtle rim only while scrolled. A static table header may simply use a solid fill. Remove sticky behavior when the keyboard or high zoom leaves too little space for results.
- If the first viewport shows mostly cards and fewer than a useful handful of records, collapse secondary metrics into a summary sentence such as «۱۲ درخواست منتظر پاسخ شماست». Compare the number of visible rows at the same scale before and after.
- Keep existing sorting and pagination behavior. Add a tiny rotate transition on the sorting chevron and update aria-sort on the active header. Announce a completed sort once. Never stagger the arrival of all 80 rows.

**Aesthetic check.** Blur your eyes. You should recognize the toolbar, the action and the selected record. If every row looks like a floating button, lower its elevation and remove rounded wrappers.

## B. Expressive warmth — a personal overview

**Brief.** Make a quiet home screen feel rewarding. Compose a broad mint balance surface with one asymmetrical vector illustration. Pair it with two smaller flat lavender and apricot regions. Place the large numeral near the reading start, the decorative mass toward the end. Use one consistent rounded outer silhouette and allow the internal illustration to break symmetry.

Example original motif for a saving goal: a seed, two curved leaves and a sunrise. Draw the seed from an ellipse. Build each leaf with two quadratic curves. Put the sun behind the stem. Keep the main contour clear at 48px. Use three flat fills and one dark structural stroke. If the illustration sits in the reading path, move it below the value or hide the decorative layer at narrow widths.

| Progress | Static artwork | Optional response |
| --- | --- | --- |
| No goal | Seed | No loop, setup action nearby |
| First contribution | Seedling | Stem rises once by 4 units |
| Halfway | Two leaves | One leaf opens 12° around its base |
| Reached | Flower | Center appears, then petals settle once |

Show the actual amount and target beside the artwork. A user should lose no information by hiding the vector. If progress decreases, show the correct static stage without a punitive animation.

**Aesthetic check.** Take a screenshot without gradients or shadows. The reading order, grouping and primary action should still hold. Restore one source of depth. Keep the color fields if they clarify categories.

## C. Optical detail — a media or onboarding moment

**Brief.** Let someone explore a photo using a small glass lens. Place the photo on a simple stage. Use a circular 108–144 lens with a restrained top highlight. Keep title, zoom value and close button outside the distorted area. At rest park the lens away from the subject.

- A CSS-only implementation can show a magnified, aligned copy of the image in a clipped circle. Map pointer coordinates into the displayed image after object-fit cropping. Keep the sampled image point under the same pointer point. Describe this as magnification.
- True optical refraction requires a displacement model. For [AMGlass.Lens](optics.md), start with zero displacement in the center, raise it gently near the edge and clip to the lens. Verify that the image remains identifiable and the rim never samples outside the image. Avoid splitting RGB channels around text.
- For touch, track the grab offset to avoid jumping. Offer a labeled zoom slider and reset button. Keyboard arrows can nudge a focused lens. Hide the lens entirely if the user prefers the undistorted view.
- In a dense app reuse only the curved highlight on a selected control. There is no reason to mount a canvas over a data table.

### Optional polished rim for a solid action

Apply to a positioned button whose content is inside a span. This is a light cue with no refraction. Keep the physical light direction the same across locales.

~~~css
.am .polished {
  position: relative;
  isolation: isolate;
  overflow: hidden;
}
.am .polished::before {
  content: "";
  position: absolute;
  inset: 1px;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .42);
  background: linear-gradient(165deg, rgb(255 255 255 / .18), transparent 35%);
  opacity: .7;
  transition: opacity var(--am-press) ease-out;
}
.am .polished > span { position: relative; }
.am .polished:active::before { opacity: .2; }
@media (forced-colors: active), (prefers-reduced-transparency: reduce) {
  .am .polished::before { display: none; }
}
~~~

Measure the brightest part underneath the actual label. If text contrast drops, narrow the highlight to the rim. Keep the focus outline on the outer button. Do not put overflow clipping on a parent that cuts off that outline.

## D. Match the same component to three different contexts

| Decision | Approval queue | Family goal | Photo viewer |
| --- | --- | --- | --- |
| Leading action | Approve selected requests | Add savings | Inspect detail |
| Dominant material | Opaque paper | Tonal container | Media |
| Glass location | Floating batch toolbar | Period dock | Lens or small controls |
| Hero motion | Check on confirmed action | Leaf growth | Direct lens drag |
| Keep still | Rows and labels | Amount and unit | Caption and close button |
| Low-power fallback | Solid toolbar | Static vector | Normal zoom |
| Failure cue | Per-item reason and retry | Draft retained | Retry image load |

## Critique by replacing a specific decision

Weak recommendation: “Make it more premium and fluid.”

Useful recommendation: “The drawer already blurs the table. Each of its six nested cards adds a separate blur and a white border. Keep the drawer solid, remove the internal glass and put a single translucent bar over the scrolling controls. Preserve the focused field and compare contrast while the darkest row passes behind the bar. Profile the same scroll before claiming a performance improvement.”

Weak recommendation: “Make the dashboard colorful.”

Useful recommendation: “Keep the top total on mint. Move comparison history onto lavender, use a small apricot marker for upcoming work, and leave transaction rows on paper. Reserve the strongest fill for adding an expense. Check grayscale to confirm that the category names and statuses remain distinct.”
