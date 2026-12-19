# Motion cookbook

Choose one focal effect for a task. Timings are starting points for tuning, measured from the input or confirmed event. They are design choices, not measurements of any reference video.

## 1. A liquid switch that can reverse halfway

**Use for** an immediate two-state preference. Use a labeled checkbox or switch with a stable name. Keep the hit area at least 48 high. A new click changes the state even during travel.

Sketch a 72 × 36 track inside the hit area. Two 28 diameter circles start at the same center, 4 from the edge. Move the front circle 36 units in 210ms. The rear catches up in 320ms. A short bridge between them creates a tail. On return, the same endpoints swap. The thumb is decorative. A check and the visible label indicate the real state.

For a simplified bridge, align the circles horizontally. Let a and b be their centers with a ≤ b, y the common center line, r the radius and m = (a+b)/2. Draw the bridge behind the circles.

~~~js
function bridge(a, b, y, r) {
  const m = (a + b) / 2
  const gap = b - a
  if (gap <= 0 || gap >= 3 * r) return ''
  const neck = r * Math.max(0, 1 - gap / (3 * r))
  return [
    'M', a, y - r,
    'Q', m, y - neck, b, y - r,
    'L', b, y + r,
    'Q', m, y + neck, a, y + r, 'Z'
  ].join(' ')
}
~~~

This stylized shape cuts off at the threshold. For a clean detachment fade the bridge over the final 0.4r or avoid reaching the cutoff. Keep filters local. For a small preference control, the offline lab uses overlapping discs with a connecting strip instead of per-frame path generation. At rest there is only one visible thumb.

**Failure test.** Triple-click during travel. The final visual position, switch state and text must agree. Disable motion and keep both state cues.

## 2. A task button with real progress

**Use for** upload, import or compression. At rest show «انتخاب فایل». When a file is available show its isolated name and «شروع بارگذاری». Keep one visual anchor. Separate the action button from the live region so a text change does not steal focus.

| Event | Visual response | Data rule |
| --- | --- | --- |
| Starts | Icon becomes a tray, reserved percentage column appears | Create a new operation identity |
| Bytes arrive | Fill scales from inline-start, zipper follows the same fraction | Only compute a ratio for known positive total |
| Bytes sent | Hold full bar and write «در حال بررسی فایل» | Transport completion does not mean accepted |
| Rejected | Keep filename and last known amount, show reason | Retry only when safe |
| Confirmed | Draw check over 180ms, update accessible status once | Result comes from service |
| Cancel | Restore a stable control and ignore late callbacks | Abort supported work, reconcile uncertain remote state |

A minimal guard for stale progress, assuming the adapter exposes an abort signal and resolves after business confirmation:

~~~js
let current
async function submit(file, upload, paint) {
  if (current) return
  const task = new AbortController()
  current = task
  try {
    paint({phase: 'running', ratio: null})
    const result = await upload(file, {
      signal: task.signal,
      onProgress(sent, total) {
        if (current !== task) return
        const known = Number.isFinite(total) && total > 0 &&
          Number.isFinite(sent) && sent >= 0
        const ratio = known ? Math.min(1, sent / total) : null
        paint({phase: ratio === 1 ? 'checking' : 'running', ratio})
      }
    })
    if (current === task) paint({phase: 'accepted', result})
  } catch (error) {
    if (current === task) paint({phase: 'failed', error})
  } finally {
    if (current === task) current = undefined
  }
}
function cancel(paint) {
  const task = current
  if (!task) return
  current = undefined
  task.abort()
  paint({phase: 'stopped-locally'})
}
~~~

Map error codes to user-safe messages. Do not render raw errors. For non-idempotent work, reconcile the server result before retrying. Use a native progress element without a value for unknown totals. The lab exposes manual events to reproduce each state without sending files.

## 3. Anchored avatar menu

**Use for** status, identity or workspace selection. On the bottom dock keep a 44–48 target with a small status dot. Anchor a list 8 above it. Clamp the width to the viewport minus 32. On a short screen use a sheet.

- 0ms. Update expanded state. Keep the avatar in place.
- 0–160ms. Grow the menu from .97 to 1 around the trigger-side bottom corner and translate it up by 6. Fade the whole group. No stagger across a long list.
- Selection. Show a check and text beside the selected option. On confirmation recolor the avatar dot and update its accessible description. If the save fails, keep or restore the old state and explain what failed.
- Dismiss. Escape, outside click or completed selection closes the surface. If the user moves focus to another control intentionally, respect that destination. On Escape return to the trigger.

Use a disclosure plus normal radio controls for simple preferences. Adopt full menu keyboard semantics only if implementing an actual command menu. In RTL the logical end is the left side. Derive the transform origin from the real trigger center after collision placement.

## 4. Theme reveal with an organic edge

**Use for** a deliberate local theme change. Skip on initial page load and automatic system theme changes. Prefer a plain swap for frequent operations, large documents or reduced motion.

~~~js
let reveal
function changeTheme(button, apply) {
  reveal?.skipTransition()
  if (!document.startViewTransition ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply()
    return
  }
  const rect = button.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x),
                            Math.max(y, innerHeight - y))
  const next = document.startViewTransition(apply)
  reveal = next
  next.ready.then(() => {
    if (reveal !== next) return
    document.documentElement.animate({
      clipPath: [0, radius].map(r => 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)')
    }, {
      duration: 420, easing: 'cubic-bezier(.22,.8,.2,1)',
      pseudoElement: '::view-transition-new(root)'
    })
  }).catch(() => {})
  next.finished.finally(() => { if (reveal === next) reveal = undefined })
}
~~~

Use a synchronous, idempotent apply callback that sets the latest requested theme. Handle callback errors at the application boundary. Scope the following CSS to this transition only, using an app-owned class during the effect. Remove that class on completion. Test against any existing router transition.

~~~css
html.theme-reveal::view-transition-old(root),
html.theme-reveal::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}
~~~

For a rarer art-directed variant use a locally authored irregular mask with 3–5 soft lobes. Keep text completely outside the distortion. The circular example is the simpler fallback.

## 5. An icon performs its verb

| Verb | Stable part | Moving detail | Trigger and stop |
| --- | --- | --- | --- |
| Save | Wallet shell | Inner card slides down 3 units | Confirmed save, 180ms once |
| Apply discount | Tag hole | Tag turns −6°, +2°, 0° | Apply coupon, 240ms once |
| Send | Envelope | Flap closes at the hinge | Accepted message, 180ms |
| Complete | Circle | Stroke draws from 1 to 0 | Confirmed result, 180ms |
| Compress | Folder | Slider descends along teeth | Actual progress, no autonomous loop |
| Change theme | Disc | Inner crescent rotates 25° | Toggle, settle before reveal ends |

For the tag use a 24-unit viewBox and a pivot at the drawn hole, e.g. (6,6). With SVG CSS specify transform-box: view-box and transform-origin: 6px 6px. Draw within an inset so the rotated tip never clips. Keep stroke weight constant. Hide decorative pieces from accessibility APIs. Use an adjacent label or an accessible button name.

## 6. A card opens into detail

Store the selected item's stable ID and its viewport rectangle. Open the actual detail view immediately. Animate a decorative copy of the thumbnail from its old rectangle to its new one. For a destination rectangle D and source S, use origin top left, displacement S.left − D.left and S.top − D.top, and scale S.width / D.width and S.height / D.height. Animate to identity in 280ms. If aspect ratios differ, fit an inner image with cover and animate the clipping frame to avoid stretching faces.

On back, resolve the original ID again. If the row was deleted, filtered or virtualized away, dissolve the preview and focus the nearest surviving list landmark. Do not scroll the user to an unrelated item. With reduced motion skip the copy entirely. Test resize during transition, image load failure and a double back action.
