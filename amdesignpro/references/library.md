# AMDesignPro 1.12 — web component contracts

Start with the [component gallery](../assets/system/index.html), [motion workshop](../assets/system/motion.html) or [order desk](../assets/system/orders.html). These are standalone browser pages. The implementation uses modern browser APIs, light DOM, scoped CSS and classic scripts. No package manager, framework, server or account is needed to view them.

## Integrate one component

Keep the assets folder structure intact. Adjust URLs to your static asset mount. Load the CSS and core once, then only the feature script you use. Load scripts in order using defer on external scripts or place them at the end of body. Avoid async ordering. The standalone animation file has no runtime dependency on core.js.

~~~html
<link rel="stylesheet" href="./assets/system/system.css">
<section class="am" lang="fa" dir="rtl" data-brand="jade">
  <am-segments label="بازه" options="امروز|هفته|ماه"></am-segments>
  <output id="period">امروز</output>
</section>
<script src="./assets/system/core.js"></script>
<script src="./assets/system/controls.js"></script>
<script>
  document.querySelector('am-segments').addEventListener('am-change', event => {
    document.querySelector('#period').textContent = event.detail.text
  })
</script>
~~~

Copying a tag alone requires the matching assets above. The gallery's copy button copies the element markup. It does not install scripts. CSS imports are relative to system.css. For a smaller build import base.css and the same-named stylesheet as your chosen feature script. gallery.css and gallery.js are for the examples only.

**Integration boundaries.** Use one script registration per document. Place each tag in its .am scope before connecting it. Attributes are initial configuration, read on connection. Internal DOM is library-owned and rebuilt on reconnection. Keep durable state in the host. The components emit bubbling CustomEvents. Read event.detail. Manage asynchronous work and teardown at the app boundary. For SSR, register only on the client and avoid framework ownership of generated children. Components default to Persian copy. Direction can change, but translating text requires localized strings. The examples do not provide a full internationalization service.

## Shared controls in 1.12

Open the [Madar dashboard](../assets/system/dashboard.html) for the functional demo. Use the [product integration guide](product-glass.md) for the opt-in liquid attribute, am-action and am-nav elements, renderer lifecycle, API examples and limitations.

#For eight additional product controls, see [Workspace API and recipes](workspace.md). Load workspace.js after core.js. Table and chart snippets in the gallery include data setup.

## Inputs and discovery

Load core.js and controls.js after the markup, plus tasks.js for am-password. Keep system.css with its imports, including [interactions.css](../assets/system/interactions.css). The controls use light DOM. Set initial attributes before connection. For later changes, update the native input and dispatch input. Read the native form's FormData when submitting.

~~~html
<form class="am" dir="rtl" lang="fa">
  <am-field label="نام پروژه" name="project" required minlength="3"
    maxlength="32" hint="۳ تا ۳۲ نویسه" error="نام پروژه را کامل کنید"></am-field>
  <am-field type="email" label="رایانامه" autocomplete="email"
    dir="ltr" name="email" error="نشانی را بررسی کنید"></am-field>
  <button type="reset">بازنشانی</button>
</form>
<am-search class="am" dir="rtl" id="lookup" filters="سند|تصویر" label="جست‌وجوی پرونده"></am-search>
<output id="count" aria-live="polite"></output>
<script>
  const files = [{name:'بودجه',kind:'سند'}, {name:'سفر',kind:'تصویر'}]
  const lookup = document.querySelector('#lookup')
  lookup.addEventListener('am-query', ({detail:{query,filter}}) => {
    const hits = files.filter(item =>
      item.name.includes(query.trim()) && (!filter || filter === item.kind))
    document.querySelector('#count').textContent =
      hits.map(item => item.name).join(' · ') || 'نتیجه‌ای پیدا نشد'
  })
</script>
~~~

- **Text.** Use text, email, tel or url. The clear button returns focus and emits input. Check an incomplete field after blur, fix it and reset the form. Keep number formatting in a separate preview like the amount in Madar. Avoid changing the caret as a user types Persian digits.
- **Search.** Use plain for an unfiltered query like the catalog. The full control supports Down from the filter trigger, logical left and right, Home, End and Enter. Escape closes the options first, then clears the text, then removes the filter. The clear button preserves the active filter. Call lookup.reset() to clear both. For remote results cancel superseded requests and ignore stale responses.
- **Passwords.** The reveal button keeps selection. Leaving the component, hiding the document and resetting the form conceal the sample. A length cue only measures length. Test with fictional strings and exclude values from telemetry.
- **Menu.** The moving highlight previews the current option. A check marks the committed value. Type a prefix, including Persian ک or ی, then confirm with Enter. Escape rolls back the preview. The avatar menu supports Up, Down, Home and End.
- **Illustration.** The six icon actions in order are home, tag, wallet, message, bell and bookmark. For each, test pointer entry, a fast second tap and activation by Space. The image stack supports arrow keys, a horizontal swipe and a return to the opener. Recenter the landscape magnifier during travel and take over with a drag.
- **Task states.** Keep the switch tail velocity-driven. On drag show the range value near the thumb while preserving native keyboard input. The moving folder flap follows the same progress as the zipper. Completion still requires acceptance.

## Checks and progress

See the publication checklist in [the gallery](../assets/system/index.html), [transfer lab](../assets/lab.html), and [budget and spending shares](../assets/system/dashboard.html). Load system.css and [feedback.js](../assets/system/feedback.js). Keep a visible label and a native checkbox. Space and click must update exactly once. Use the checked property as the source of truth, including when the layout is RTL.

~~~html
<section class="am" lang="fa" dir="rtl">
  <label><input type="checkbox" id="review"> بازبینی نهایی</label>
  <progress id="checks" max="4" value="3" aria-label="مراحل انجام‌شده"></progress>
</section>
<script>
  const check = document.querySelector('#review')
  const bar = document.querySelector('#checks')
  const sync = () => AMFeedback.meter(bar, 3 + Number(check.checked))
  check.addEventListener('change', sync)
  sync()
</script>
~~~

The helper wraps a mounted progress element once. Values use the native max. Pass null for active work of unknown length. Stop the busy animation on failure or cancellation, preserve the last trustworthy count, and wait for actual acceptance before switching to success. A 100% transfer can still be awaiting confirmation. Translate the rail fill inside its clip to keep the end round. Avoid scaling an entire rounded shape down to a sharp cut.

For a circular gauge use a normalized 100-unit SVG path with round stroke caps. Hide the arc at zero to prevent a stray dot. Clamp only the drawing to 100% and keep overage visible in text. Anchor the threshold to the same scale as consumption. Hide it in remaining mode. Test rapid changes, masking, disabled motion, 200% text and changing the account mid-transition.

### Single-choice menu

Load [menu.js](../assets/system/menu.js) after core.js and use AMMenu.enhance(select) after populating a labeled single select. See [the product guide](product-glass.md) for keyboard behavior, updates and fallback. The palette in gallery settings and the month in Madar are working examples.

## Refractive surfaces

See [optics](optics.md) for four WebGL examples and the reusable AMGlass.Lens interface. The [standalone studio](../assets/system/glass.html) is linked from the gallery footer and runs separately. The core spring solver shares one page clock. The application can add glass.js and studio.js after core.js when it needs the study. For a custom optical control, glass.js may be used independently.

## Direct manipulation

Open the gallery and drag the landscape indicator slowly through one and a half slots. The landscape changes continuously, but the selected value and announcement change only on release. Press Escape while holding to return. Try a short flick, a long pause and a reversal while the spring is settling. Compare with reduced motion enabled. The examples follow the pointer during direct input and skip decorative deformation and spring travel when motion is reduced.

Use the tide element as a reference for a **single shared position**. It drives parallax, day-to-night color interpolation, the sun and moon, and the indicator. Use the same pattern for an image scrubber or a period selector whose content can be previewed locally. Do not start a network request on each frame. Keep expensive data changes behind the commit event.

~~~html
<section class="am" dir="rtl"><am-tide></am-tide></section>
<script src="./assets/system/core.js"></script>
<script src="./assets/system/tide.js"></script>
~~~

Use system.css as above. The gallery also has 21 individually documented examples underneath the lead scene. The original lab and garden now require system/core.js alongside their CSS.

### Adapting the gesture

For a custom track with three equal-width slots, supply a committed index, a commit handler and a draw callback. The track should have touch-action: pan-y. Keep native radio or button behavior for taps and keyboard users. Set the indicator width to one slot and anchor to inline-start.

~~~js
let selection = 0
const gesture = AMDesignPro.bind(track, 3, () => selection, commit,
  (position, velocity, pressure) => {
    const sign = track.matches(':dir(rtl)') ? -1 : 1
    const stretch = Math.min(.30, Math.abs(velocity) * .03)
    marker.style.transform = 'translateX(' + sign * position * 100 +
      '%) scale(' + (1 + stretch) + ',' + (1 + pressure * .1) + ')'
  })
function commit(next) {
  selection = next
  radios[next].checked = true
  gesture.select(next)
  updateReport(next)
}
radios.forEach((radio, i) => radio.addEventListener('change', () => commit(i)))
// On teardown call gesture.dispose() and remove application listeners.
~~~

The renderer runs immediately on setup. Supply existing nodes before calling bind. The spring may travel slightly outside the range while settling. Clamp indices before indexing an array. The pointer path uses a four-pixel threshold, bounded short velocity projection and stale-velocity rejection. Do not place a CSS transition on transforms already driven by this loop. The library's AMMotion APIs remain useful for independent, short one-shot effects.

## Choose a script

| Element | Initial input | Result and behavior |
| --- | --- | --- |
| studio.js + glass.js · am-studio | local picture optional | am-select for the dock and am-toggle for the switch. Both remain usable without WebGL. |
| tide.js · am-tide | no attributes | am-change with index and text. Four time-of-day choices, direct scrubbing and native buttons. |
| controls.js · am-switch | label, optional checked | am-change with checked. Native switch button with a velocity-driven trailing thumb. Press Space or Enter. Host persists the preference. |
| controls.js · am-slider | label, value from 0 to 100 | am-input with numeric value. Native range supports arrows, Home and End. Use input for preview and native change for final commit. |
| controls.js · am-segments | label, pipe-separated options | am-change with index and text. Native radio keyboard handling. First choice initially active. Use 2–4 short labels. |
| controls.js · am-field | label, hint, error, name, type, required, minlength, maxlength, pattern | Native input events and form submission. Read validity from the descendant input. |
| controls.js · am-search | plain, label, placeholder, name, filters separated by pipes | am-query with query and filter. Empty filter means all. Escape closes the disclosure. The component deduplicates composition events. The host owns results and async cancellation. |
| controls.js · am-theme | optional reveal | am-change with theme. Changes nearest .am root. Reveal snapshots the document. Omit reveal when the router owns view transitions. |
| tasks.js · am-password | name, minlength (default 12), required, demo | Native new-password field with a length cue. The threshold is measured in UTF-16 code units as in HTML. It does not certify strength or enforce backend policy. No secret is emitted as a custom event. |
| tasks.js · am-upload | optional accept and demo | Select or drop one file, then start. In demo mode the primary button uses a fixture file. Use the run adapter below for actual work. |
| tasks.js · am-zip | filename without extension, optional demo | Alternates compress and extract only after successful completion. Adapter owns actual bytes, output identity and download. |
| media.js · am-icons | none | am-action with index and label for six SVG actions. Wire to actual product commands or extract a single icon. |
| media.js · am-lens | none | Scroll-safe outside the lens. Drag with a grab offset, adjust horizontal and vertical ranges or cancel drag with Escape. Uses two aligned SVGs with 1.65× magnification. |
| media.js · am-stack | none | Opens a native modal with previous, next and close controls. Escape closes and restores the opener. Three scenes share an original landscape. Two layers hand over the foreground, with independent bird and sun motion. |
| media.js · am-dock | none | am-change with index and text for local presence. Escape returns focus, outside press dismisses. Server persistence is separate. |

For media components, edit the local illustration factory and labels in media.js to supply new artwork. Keep generated SVG IDs unique. Do not interpolate untrusted markup. The icon collection, lens and stack are reference components with built-in graphics. They are not general-purpose image loaders.

## Real operations versus fixtures

Both transfer components are intentionally inert without demo or an attached run function. In demo, progress follows a scripted clock and there is no network traffic. Remove demo before connecting a service. Set the function on the element instance, never as a string attribute.

~~~js
const upload = document.querySelector('am-upload')
upload.run = async ({ file, operation, signal, update }) => {
  // The host supplies saveDocument. It must resolve after application acceptance.
  const receipt = await saveDocument(file, {
    signal,
    progress(sent, total) {
      update(total > 0 ? sent * 100 / total : null)
    }
  })
  return receipt.accepted
    ? { ok: true, message: 'سند ثبت شد' }
    : { ok: false, message: 'ثبت سند تأیید نشد' }
}
~~~

The same contract applies to am-zip with operation equal to compress or extract and no file argument required. Provide the source through the adapter closure. On upload, operation is upload. A resolved object must contain ok equal to true for success. Exceptions, missing handlers and negative receipts produce a retry state. An optional message must be plain, safe user-facing text. Progress is a number from 0 to 100 or null for unknown length. A full bar alone never acknowledges a write.

The upload sleeve follows measured progress in the current writing direction. Keep the native progress element authoritative. A brief visual catch should have no effect on the transport. See [the two interactive examples](../assets/system/tension.html).

For am-password use required when the form must contain a value. Native invalid events clear the field on an attempted validation. An explicit synchronous rejection can call field.reject(). For an asynchronous check capture a callback just before submission.

~~~js
// Inside the existing form submit handler, after local validation.
const field = form.querySelector('am-password')
const rejectThisAttempt = field.beginAttempt()
const result = await submitForm(form)
if (result.ok === true) rejectThisAttempt.accept()
else if (result.reason === 'invalid-password') rejectThisAttempt()
~~~

Supply submitForm in the application. Discard the callback on transport failure or success. An edit, reset, new attempt or disconnection invalidates the old callback. Dispatch input after programmatic edits. Keep demo off in production. Only the public fixture AMDesign-123 triggers success in the demo. The example button fills and accepts that fixture locally. In production call field.accept() only for a confirmed synchronous result. The length cue never unlocks the field. Never use live credentials in the example.

The local cancel action aborts the signal and discards later callbacks. Cancellation cannot guarantee that a remote write was undone. Reconcile before retrying non-idempotent work. The accept attribute is a picker hint. Validate type, size and authorization in the service. For sensitive information, never use real passwords or confidential files in a design gallery.

## Compose the system

The [order desk](../assets/system/orders.html) demonstrates local event wiring. Search and scope filter the same array. Summary counts, amount and rows come from that filtered result. The dialog uses the stable order ID, and undo reinstates the prior pin state. Search GD-000742, pin it, undo, then search xyz. No real refunds are performed.

For a live implementation, map indices to stable domain keys before making requests. Preserve leading zeros. Invalidate older results after edits or scope changes. Keep permissions and locale formatting local to the app. Avoid re-rendering the search input when replacing results.

## Tokens and themes

The machine-readable contract lives in [tokens.json](../assets/system/tokens.json). It contains CSS pixel reference sizes, font triples in size/line-height/weight order, timing in milliseconds, easing curves and role mappings. Convert to the target platform's type scaling, logical coordinates and reduced-motion preferences.

- Primitives use scale indices. For instance --am-space-9 resolves to 48px. The palette tuple order is light action, light foreground, dark action, dark foreground.
- Semantic variables include --am-ink, --am-paper, --am-muted, --am-action and --am-on-action. Set data-brand on .am to iris, jade, lagoon, blue or orange. Set data-theme to dark or light. Existing unbranded roots retain the base teal defaults.
- Component aliases include --am-control-fill, --am-control-ink, --am-field-radius and --am-control-height. Override a paired fill and ink at the same scope. Change a single control by overriding both component aliases on its host.
- For system components the default CSS stack imports ../am.css then tokens.css. The original garden and upload lab use only am.css. If shared defaults change, align that baseline and rerun the checks.
- Set data-still="true" for a local reduced-motion preview, and data-glass="off" for solid chrome. Neither setting should override a stronger OS accessibility preference.

## Motion API

Load [motion.js](../assets/system/motion.js) and use the AMMotion global. Pass a decorative child or wrapper so button hit areas and text geometry stay fixed. Animation helpers return an Animation or null when skipped. Apply business state synchronously. Never wait for finished to release a submit button. Cancellation may reject an Animation.finished promise.

| Function | Use | Important boundary |
| --- | --- | --- |
| enter(node) | Short fade and lift of an already visible surface | Supply final focus independently |
| draw(path) | Confirmation check | Normalizes the pathLength attribute to 1 |
| lift(node) | Card or detail of an icon | Keep the outer glyph still |
| move(node, mutate) | Measure, change layout, animate between the two positions | Use a synchronous mutation and an untransformed wrapper |
| bridge(path, a, b, radius) | Draw a flexible bridge between two SVG circles | Both points are objects with x and y in the same viewBox. The range input owns movement. |
| play(node, frames, role, curve) | Web Animations keyframes with shared defaults | Roles are press, confirm, shift, expand or reveal. Curves are settle, spring or exit. |

### Example of shared movement

~~~js
const marker = document.querySelector('.selection')
function choose(slot) {
  // Update actual selection semantics in the host before moving the ornament.
  AMMotion.move(marker, () => slot.append(marker))
}
~~~

For an async page transition, wait until the destination is mounted, or choose another method. A FLIP measurement cannot span an unknown network delay. Move only a visual wrapper when labels have different widths.

## Adaptations of the reference set

| Study | Where to try it | Deliberate simplification |
| --- | --- | --- |
| Ink-like day/night change | Theme toggle | Animated organic contour from the toggle where supported |
| Expressive app symbols | Four icon buttons | Original flat vectors with one moving detail |
| Zipper tied to progress | Archive | Demo clock or host-provided progress |
| Elastic validation line | Password | No duplication of entered characters |
| Stacked media entering a destination | Image stack | Native dialog, no simulated hardware cutout |
| File target becoming a task | Upload | Explicit cancel and manual lab for failure |
| Avatar status on a dock | Presence | Local disclosure with named choices |
| Glass controls and photo lens | Slider, switch, lens | Frost and SVG magnification for these older controls. The new optical studio samples real artwork in WebGL 2 |
| Joining liquid silhouettes | Motion workshop | Small SVG bridge with direct range control |
| Persian-first dashboard and contextual search | Orders | Local data, explicit disclosure, keyboard support |

These examples express the interaction ideas through original code and illustration. No supplied video, third-party UI source, font file or private project asset is embedded.

## Expressive controls

Use the [gallery](../assets/system/index.html) to try the actual components. The 21 examples, the daylight scene, navigation and action controls in Madar and the optional studio share the [expressive CSS layer](../assets/system/expressive.css). It loads last through system.css. Keep the assets tree intact so CSS imports resolve. Use gallery.css and gallery.js only for the catalog.

### Color and material

Choose iris, jade, lagoon, blue or orange on the nearest .am root. To override one family locally, supply --am-tint on the host. This affects surface color and preserves the action foreground pair. The material combines a fixed grain tile, a directional tint, the existing surface and a rim. Use data-glass="off" for opaque chrome and data-still="true" to stop optional motion. Both also respect the matching system preferences.

```html
<link rel="stylesheet" href="assets/system/system.css">
<section class="am" dir="rtl" lang="fa" data-brand="jade">
  <am-field label="عنوان سفارش" maxlength="48"></am-field>
  <am-switch label="اعلان ارسال"></am-switch>
  <am-date-picker tile value="1405-01-01" style="--am-tint:#cc7339"></am-date-picker>
</section>
<script src="assets/system/core.js"></script>
<script src="assets/system/controls.js"></script>
<script src="assets/system/workspace.js"></script>
```

### State, gesture and return

- A calendar reuses its buttons inside one month. Focus follows the selected day, with a moving background. Changing months replaces the grid. The sidebar, image steps and category filters use the same interruptible transfer. Keep original buttons and their accessible names.
- For a custom segmented track call AMDesignPro.glide(track, previousButton, nextButton) after updating selection, with both labels still mounted. Give the receiving button position relative and isolation isolate. Temporarily clear its selected background while it contains .ax-glide. Provide a contrasting fill for the moving marker and restore a visible static selection in reduced motion. The marker is decorative and removed on interruption or completion.
- Keep the task value authoritative. A chart hides its probe and data on concealment. A table row acknowledges selection. Upload and compression finish only on the actual task result. A password response must come from the host. Use demo examples only with synthetic input.
- The gallery binds its bell to the switch, paper to the archive action, document to confirmation and folder to menu state. The meeting dots show synthetic counts. Product integrators should bind their own outputs to the documented events. The code copied from each example omits gallery-only visualizations.
- Test a fast reversal and inspect the resting state. A departing tab may paint briefly with hidden and inert while the active one is already interactive. Check the active panel immediately and verify the retiring panel disappears after the motion.
