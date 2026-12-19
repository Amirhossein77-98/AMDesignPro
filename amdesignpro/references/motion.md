# Motion as a state change

Write a sentence first. “When the user selects another period, the marker slides under the new label so the current scope remains obvious.” If you cannot name the cause and result, remove the movement.

## Timing score

| Trigger | First frame | Resolve | Reduced motion |
| --- | --- | --- | --- |
| Press | Scale the inner visual to .975 in 80–110ms | Release in 150–190ms | Tone or border only |
| Change selection | Set semantics and content immediately | Move one shared fill in 220–280ms | Snap fill |
| Icon confirmation | Keep the box and baseline | Draw a tick in 160–220ms | Static tick + text |
| Open surface | Anchor to trigger, 6–12px offset, .98 scale | 240–320ms open, 160–220ms close | Immediate, optional ≤80ms fade |
| Rare reveal | Mask from the actual origin | 380–520ms once, never gate input | Swap themes immediately |

Start with cubic-bezier(.2,.85,.22,1) for arrival and cubic-bezier(.4,0,1,1) for departure. For gesture release use a damped spring where supported. For a solver in seconds try mass 1, stiffness 400, damping 36. These are starting values for that model, not portable API parameters. Keep overshoot near zero on text. Allow a few percent on a small decorative glyph. Avoid bounce on destructive or frequent work.

## Continuity

- Bind selection, content and accessible state to one value. Measure old and new rectangles relative to the same parent. Move a background layer via translate and scale, never stretch labels. For equal slots translate the marker by index × its width, negate in RTL when anchored to inline-start. Recalculate unequal widths on resize and font load.
- On reversal retarget from the current rendered position. A CSS transform transition can handle quick taps. For custom motion sample the current presentation before cancelling, carry velocity into the replacement spring, and ignore stale callbacks by operation ID. Never queue taps or depend on animationend for business state.
- While dragging track pointer delta from the grab point without easing. Preserve page scroll on the other axis. Capture only the intended gesture. On release project a short distance using velocity and clamp to legal stops. On pointercancel, lost capture or Escape restore a valid state. Provide a visible button and keyboard equivalent. A sheet, dimmer and corner radius should follow the same progress.
- Only for an explicit shape-joining study, move two simple silhouettes closer, add a short narrowing bridge and detach it as their gap widens. Clip to a local SVG group. Keep hit areas independent and names stable. Use a shared pill instead if the renderer stutters. Never smear the content.
- For a theme change store the preference immediately. Where a snapshot transition is supported, reveal the new palette from the toggle, with a radius reaching the farthest corner. A bespoke ink or botanical edge can make this rare action memorable. On a second toggle finish the old transition and honor the latest value. Skip the mask under reduced motion.

## Vector craft

Use a consistent 24-unit viewBox, 1.75–2 strokes and rounded joins. Separate a stable body from one moving detail. A tag pivots at its hole by 6°, a wallet lifts its card 3 units, a chat dot becomes a receipt, or a zipper tracks progress. Choose one. Set transform-box and origin explicitly. Keep decorative SVG hidden from assistive technology and name the button. Use normalized pathLength=1 for a drawn mark. Morph compatible paths only. Crossfade incompatible shapes. Avoid autoplay decoration, flashing and animation on every row. Hover is optional. Activation must also work on touch and keyboard.

## Performance

Animate transform and opacity by default. Profile exceptional SVG strokes, masks, shadows or filters in isolation. Batch reads before writes. Avoid per-frame framework renders and layout loops. Do not transition all properties. Inspect a busy scroll and reversal on target hardware. At 60Hz the whole frame has about 16.7ms, at 120Hz about 8.3ms. Remove live refraction, then animated masks, then excess blur if frames miss budget. Keep actionable feedback. In reduced motion cancel loops, spatial travel, spring overshoot and smooth scrolling, including JS and native animations. Respond to preference changes during use.
