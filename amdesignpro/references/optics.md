# Liquid glass for the web · AMDesignPro 1.12

Optional study. For everyday controls use the [matte product defaults](product-glass.md). The trailing switch thumb uses ordinary transforms and needs no shader.

Open the [glass studio](../assets/system/glass.html) or the [full gallery](../assets/system/index.html). The studio runs offline. The WebGL 2 renderer is optional. All art is generated locally. A chosen PNG, JPEG or WebP is decoded on the device. The example does not store or upload the file.

For reusable product components start with [shared liquid controls](product-glass.md).

## Make a material decision

Start by identifying what should move behind a control. Use the following criteria.

| Product situation | Treatment | Why |
| --- | --- | --- |
| Forms, order tables, long text | Solid work plane, one opaque accent | Values should keep their contrast as content scrolls |
| Navigation above arbitrary HTML | A lightly frosted surface with a solid fallback | This shader cannot sample arbitrary DOM pixels |
| Photo editor, album, artwork, canvas visualization | One bounded refractive lens over a known image plane | One texture can supply exactly the pixels under the lens |
| A custom bottom bar over illustrated media | A single moving glass marker, with sharp DOM labels | The entire menu can share one context |
| Device loses the context or prefers less transparency | A solid marker, persistent selection and native controls | Input, focus and content remain available |

The original am-lens magnifies a duplicate SVG. am-tide uses CSS highlights over a moving landscape. Choose am-studio for an interactive optical study or AMGlass.Lens for refraction in a product. Do not describe all translucent UI as WebGL glass. Never screenshot a DOM tree on every frame. Do not refract text, focus rings or touch targets.

## Four studies

| Mode | Try this | Product adaptation |
| --- | --- | --- |
| Lens | Drag to a color seam. Click to round or square the silhouette. Use the arrow keys, with Shift for larger steps. | A material inspector or a point of focus on an illustration |
| Dock | Drag across the three icons, tap an icon or use its button. Release while still moving. | Keep actual routes in the host, send one commit per accepted choice |
| Toggle | Click, press Space or slide across the rail. The rail stays under the lens. | Give the actual preference a stable accessible name and let the host persist it |
| Droplets | Move one bead near its partner, then pull it away. Click to join or separate. | Use a short-lived bridge between two related controls, with independent hit targets |

Pick the grid and change the refractive index from 1.00 to 1.50. Watch straight lines bend at the shoulder. At 1.00 both media have the same index. Specular cues and the graphic rim can still be visible. Use the original-image comparison to remove the entire optical layer. Try a busy photo, dark field and high-contrast stripes. Check the appearance between endpoints.

## Embed the complete study

Load the scripts in order, once per document. Keep relative CSS imports intact.

~~~html
<link rel="stylesheet" href="./assets/system/system.css">
<div class="am" lang="fa" dir="rtl" data-brand="iris">
  <am-studio></am-studio>
</div>
<script src="./assets/system/core.js"></script>
<script src="./assets/system/glass.js"></script>
<script src="./assets/system/studio.js"></script>
~~~

The dock emits am-select with index and label. The switch emits am-toggle with checked. Both events bubble. They demonstrate local state. The host owns authorization, durable settings, navigation, error recovery and analytics. Initializing one studio per card wastes contexts. Use one studio and replace its content, or integrate just the lens.

## A reusable lens on an existing canvas

The renderer in [glass.js](../assets/system/glass.js) needs a visible source image plane and a separate transparent canvas in the same positioned parent. The source must fill the parent's content box exactly. Put the text and button labels above the lens. This minimal adapter assumes a static, opaque HTML canvas with its artwork already painted, no border on the parent and a coordinate system starting at its top left.

~~~html
<div class="stage" style="position:relative;overflow:hidden;direction:ltr">
  <canvas class="art" width="960" height="540" style="display:block;width:100%"></canvas>
  <canvas class="optics" aria-hidden="true"
    style="position:absolute;top:0;left:0;pointer-events:none"></canvas>
</div>
<script src="./assets/system/glass.js"></script>
~~~

~~~js
function attachLens(stage, markFallback) {
  const source = stage.querySelector('.art')
  const overlay = stage.querySelector('.optics')
  const life = new AbortController()
  let pending = 0, x = .5, y = .5, visible = false
  const lens = new AMGlass.Lens(overlay, source, life.signal, state => {
    overlay.hidden = state !== 'webgl2'
    markFallback(overlay.hidden)
    schedule()
  })
  lens.size(190, 190, 1.5)
  function schedule() {
    if (!visible || document.hidden || pending || life.signal.aborted) return
    pending = requestAnimationFrame(() => {
      pending = 0
      if (!visible || !lens.ready) return
      const width = stage.clientWidth, height = stage.clientHeight
      const radius = Math.min(68, width / 3, height / 3)
      if (radius < 1) return
      lens.draw({
        width, height, x: x * width, y: y * height,
        rx: radius, ry: radius, radius,
        depth: radius * .26, gap: radius * .2, ior: 1.49
      })
    })
  }
  const resize = new ResizeObserver(schedule)
  resize.observe(stage)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  })
  observer.observe(stage)
  document.addEventListener('visibilitychange', schedule, { signal: life.signal })
  return {
    setPoint(u, v) { x = u; y = v; schedule() },
    refreshSource() { lens.upload(); schedule() },
    dispose() {
      life.abort()
      cancelAnimationFrame(pending)
      observer.disconnect()
      resize.disconnect()
    }
  }
}
~~~

Pass normalized coordinates to setPoint, from either a pointer or a keyboard-accessible control. Give markFallback a real solid alternative. For dynamic artwork, refresh the texture only when the source bitmap changes. A moving marker needs no new upload. A resized crop, recolored image or changed backing store does. Keep a local or CORS-authorized source. Do not work around browser canvas security. The example studio uses a 16 MiB file limit and scales the uploaded texture to about 1.35 million pixels. That texture cap does not constrain the original image's decode memory.

### Geometry and uniforms

The public draw object uses CSS pixels relative to the scene, independent of device pixel ratio. Positive X is right, positive Y is down. The upper canvas is positioned by its transform. Never animate that same transform from another library.

| Parameter | Contract |
| --- | --- |
| width, height | Positive scene dimensions, same aspect ratio as the uploaded texture |
| x, y | Lens center in the host plane |
| rx, ry, radius | Positive half extents and corner radius no larger than the shorter half extent |
| bx, by, bead | Secondary center and radius. A zero bead disables the second surface |
| depth, gap | Approximate thickness scale and distance from flat exit to image plane |
| ior | Index relative to air. Start around 1.45–1.52 for the design study |
| dispersion | Channel index offset. Start at 0, increase sparingly. The demo uses .008 |
| softness | Mipmap level. Set 0 for a clear pane. Larger values blur the image |
| tiltX, tiltY | Small surface normal bias from motion, not form state |

Call size when the largest possible silhouette changes. Include space for the shadow, deformation and both beads. The renderer allocates at most 240,000 backing pixels per patch and may downsample. Avoid changing backing dimensions on every pointer event. The renderer uses a single fragment pass. It stores no framebuffer history, so redraw after resize or context restoration.

## Physical model and limits

The fragment shader evaluates a rounded-box distance field, optionally unioned with a circle. A height profile gives it a shallow crown and curved edge. Finite differences estimate the normal. The shader traces an orthographic incident ray through a curved air/glass entrance and flat glass/air exit using GLSL refract, then samples the image plane at the resulting coordinates. The side channels can use slightly different refractive indices. Fresnel weighting, a synthetic environment and stylized rim lighting shape the highlights.

This is a screen-space optical model. The lighting is art directed. It does not trace a full three-dimensional scene, multi-bounce internal rays or real environmental reflections. It is an independent implementation inspired by fluid glass behavior, with no claim of pixel parity with a proprietary operating system.

## Stability and performance gates

1. Verify that a static scene stops issuing draws. Inspect document.querySelector('am-studio').stats() twice at rest. The object reports frames, uploads, pixels and visibility. Counters are per instance.
2. During a gesture, compare pixel count and texture uploads. A stable-size, unchanged image should stay at one upload. If a mobile device runs hot, first reduce dispersion, surface area and backing scale.
3. The studio requests at most one optical draw per display callback. Several slow callbacks above 24ms can lower the backing scale for a burst. After 220ms of quiet it returns to full quality. These are heuristics, not GPU timings.
4. Disable WebGL, lose and restore the context, turn off transparency, hide the tab and remove the element during a drag. Verify recovery, no phantom actions, and no rendering loop after teardown.
5. Use a real device trace before publishing FPS or battery claims. A virtual-clock capture and requestAnimationFrame interval measurements are not physical display measurements. Check keyboard alternatives and screen readers separately.
6. In a full checkout run node tests/optics.cjs. The fixture uses a known red ramp, compares multiple sample positions, verifies idle and hidden behavior, and exercises mobile input and the non-WebGL path. The only test readback happens in this isolated fixture.
