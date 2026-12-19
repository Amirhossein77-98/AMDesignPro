# Refractive product controls · 1.3

Use [Madar](../assets/system/dashboard.html) to judge how the material feels during a task. For the optical equations and low-level renderer read [optics](optics.md). The dashboard is a Persian RTL demo with local sample data for three months of 1405. It has no live banking, sync or messaging integration.

## Try a complete workflow

1. Drag the account marker from «همه» toward «شخصی». Reverse it halfway. The lens follows your hand. Totals change only on commit. Try the same interaction with radio arrow keys.
2. Select «ثبت هزینه», enter a fictional title and a positive whole amount in toman. Submit, inspect the updated balance and budget, then undo. The chart groups the days ending on the labeled ticks. Balance includes earlier months, while income, expenses and budget refer to the selected month only.
3. Drag the top or mobile navigation to «بودجه». Edit the account limit and lower the alert threshold. An in-app indicator changes as the threshold crosses actual spending. Toggle the reminder switch. There are no system notifications.
4. Open «تراکنش‌ها», search by title or category and select income or expenses. Open a row to edit or delete. Undo applies to the most recent undoable operation only. In «گزارش‌ها», review category shares and export the current selection to a local CSV.
5. In settings switch glass off. Repeat the same actions. Try dark mode, reduced motion and a narrow viewport. The eye control masks summary values, not stored records or edit forms. Treat this as a visual demonstration, never a secure vault.

Use fictional data. Storage uses the current browser's localStorage under amdesignpro.madar.v1 when available. Persistence for a file URL can vary between browsers and file locations. The reset action only replaces this demo's data after confirmation. The demo has no network dependency.

## Adopt the controls without the dashboard

Place the assets under your own static directory. Keep scripts in dependency order. The liquid attribute opts a control in at connection. Without it, controls keep the ordinary CSS implementation. Add am-nav around a nav whose direct interactive children are equal-width links or buttons. Mark the active destination with aria-current. The host remains responsible for routing and focus.

~~~html
<link rel="stylesheet" href="assets/system/system.css">
<section class="am" lang="fa" dir="rtl" data-brand="iris">
  <am-nav liquid>
    <nav aria-label="گزارش">
      <button type="button" aria-current="page">خلاصه</button>
      <button type="button">جزئیات</button>
    </nav>
  </am-nav>
  <am-segments liquid label="حساب" options="همه|شخصی|مشترک"></am-segments>
  <am-slider liquid label="آستانهٔ هشدار" value="80"></am-slider>
  <am-switch liquid label="هشدار هزینه" checked></am-switch>
  <am-action liquid label="ثبت هزینه"></am-action>
</section>
<script src="assets/system/core.js"></script>
<script src="assets/system/glass.js"></script>
<script src="assets/system/liquid.js"></script>
<script src="assets/system/controls.js"></script>
~~~

| Element | Behavior to wire | Visible surface |
| --- | --- | --- |
| am-nav | Handle native click. Set aria-current on the active route only. | Spring marker across the painted navigation rail |
| am-segments | am-change with index and text | Refractive selection over a rail or supplied scene |
| am-action | am-action with label, or native click. Listen to one to avoid duplicate writes. | Press and pointer tilt over the current background |
| am-switch | am-change with checked | Refractive thumb over a state-dependent track |
| am-slider | am-input with numeric value. Native change for saving. | Lens aligned to the native thumb on a patterned track |

### Supply real backing art

Use a dedicated wrapper, e.g. the account card in [dashboard.html](../assets/system/dashboard.html). Put the background canvas and its controls in the same positioning context. Preserve a 1:1 relationship between CSS coordinate spaces. For this integration, avoid scaling either independently, using object-fit cropping or attaching the scene across a scroll boundary.

~~~html
<section data-liquid-scene style="position:relative;isolation:isolate;padding:24px">
  <canvas data-plane aria-hidden="true"
    style="position:absolute;inset:0;width:100%;height:100%;z-index:-1"></canvas>
  <am-action liquid label="ثبت درآمد"></am-action>
</section>
~~~

Draw the canvas before revealing it. Call AMLiquid.redraw(canvas) after a real bitmap change. Use AMLiquid.realign() for layout changes that only move controls relative to artwork. See [wallet.js](../assets/system/wallet.js) for an example using ResizeObserver. The renderer only sees this bitmap. Other DOM layers, including labels and focus rings, are deliberately outside the optical path.

## Resource contract

[liquid.js](../assets/system/liquid.js) schedules visible, dirty controls together. They share one WebGL 2 rendering context per document and cache textures by backing canvas. Only a small patch is rendered for each active lens. A 2D destination canvas receives that patch with drawImage. This can incur copy costs on some devices. No JavaScript readback is required by the production path. Offscreen controls retain their texture until disconnection. Virtualize long lists and avoid a lens per row.

- AMLiquid.stats() returns live control, context, draw, texture and upload counts. The dashboard normally has six opted-in controls and four textures when everything is visible. The separate material studio has its own context and counters.
- Set data-glass="off" on the .am root to compare fallback controls. Forced colors and reduced transparency also disable this optical layer. Set data-still="true" to disable decorative travel. Never gate a functional action on a shader, a transition ending or a frame count.
- An idle frame counter should remain steady. A size or theme change may refresh the local rails. Repainting the wallet updates one shared texture. A device trace is necessary before making FPS claims.
- In the full repository, run node tests/dashboard.cjs to verify real lens pixels, touch gestures, local state, account totals, editing, undo, export, resizing and fallback behavior.
