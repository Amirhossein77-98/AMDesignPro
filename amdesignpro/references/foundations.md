# Shape, material and color

## Build a hierarchy before applying effects

1. Put the current object and its next action within the first viewport. Lead with the decision a person must make. If they came to find an order, give search and results priority over summary cards.
2. Draw three planes. A low-chroma canvas can carry one broad hue near a corner. A solid working plane holds copy, numbers, charts and fields. A floating plane holds tools that move independently. If nothing passes underneath, a tinted fill and hairline suffice.
3. Resolve the main silhouette at thumbnail size. Look for one dominant region, one clear action and one repeated alignment edge. Remove a border, badge or nested panel wherever whitespace already groups the content.

## Starting dimensions

Use scalable units for text. Values below are reference CSS pixels at default scale. Translate to platform spacing and dynamic type.

| Role | Size / line height | Weight | Use |
| --- | --- | --- | --- |
| Hero value | 32 / 48 | 700 | One outcome, tabular digits |
| Page | 24 / 38 | 700 | Short title, wrap freely |
| Section | 18 / 30 | 650 or 700 | Group or dialog |
| Body and field | 16 / 28 | 400–500 | Persian sentences |
| Control | 14 / 24 | 600 | Verb with object |
| Supporting | 13 / 22 | 400–500 | Nonessential metadata |

Use the project's Persian family first, then Vazirmatn if available, Tahoma and a system fallback. Pair Latin with the existing sans, DM Sans or system sans. Match apparent height. Keep Persian tracking normal, allow joined forms and diacritics, avoid fixed-height text clips. Test ۲۰۰٪ scaling. Use «ذخیرهٔ پیش‌نویس» and «تلاش دوباره» instead of ambiguous confirmation. Preserve entered text and half-spaces.

- Rhythm 4, 8, 12, 16, 24, 32, 48. Icon gap 8, sibling gap 12, related section gap 24. Start with 16 inline gutters on phones, 24 on tablets, 32 on wide views.
- Below 640 use one column and 3–5 frequent destinations in a safe-area dock. Reserve its measured height plus bottom inset and 16 for the final row. At 640–1023 try an accessible rail and two columns. At 1024+ try a 240–272 sidebar, flexible work area and optional inspector. Collapse sooner if real labels collide. Keep reading lines around 60–75 characters. Let tables use the available width.
- Touch targets start at 44×44 web/Apple or 48dp Android. A 20–24 glyph sits inside. Dense pointer rows can be 40 high if controls remain separated. On touch increase to 48–56. Never solve overflow by shrinking labels.
- Prefer full pills for single-line inputs and short actions. Use 16–22 radius for multiline inputs, panels 18–24, feature surfaces 28–32. Nested radius roughly outer minus inset. Capsules use fully rounded ends for single-line controls. For multiline actions relax to 16 and grow vertically. Avoid pills around every datum.

## Color system

Map hue → semantic role → component, e.g. lagoon 700 → action → confirm fill. Change both foreground and background together. The CSS provides light/dark pairs. These additional starting pairs support product skins.

| Personality | Light action / ink | Dark action / ink |
| --- | --- | --- |
| Administrative blue | #2056CE / #FFFFFF | #A9C8FF / #102544 |
| Household jade | #256D4E / #FFFFFF | #72D6A6 / #102C23 |
| Planning teal | #0E7490 / #FFFFFF | #67D9EE / #052A35 |
| Commerce orange | #B43F08 / #FFFFFF | #FF944F / #301604 |

Keep bright orange for graphic energy and deepen the text-bearing fill. Use lavender for reflection, apricot for activity and mint for growth on an overview. Give each a heading or icon. Reuse category colors across filters, legends and detail. Limit simultaneous saturated accents to the primary action and a meaningful exception. Give charts direct labels and patterns. Never repurpose dangerous red for a selected filter. With dynamic colors derive a pale container and dark on-container pair, then measure every pair in both modes. Dark surfaces lighten as they rise. Reduce rim brightness in dark mode.

## Glass ladder

- Group commands, stage summaries and sheets on colored frosted surfaces. Let stable paper carry long text. Follow [expressive workspaces](expressive-workspaces.md) for tint, capsule hierarchy and motion. Start at 80–90% tint, 12–18 blur, 120–145% saturation, 1px inner top rim and a broad low-opacity shadow. Keep the light source consistent in RTL.
- A liquid control may carry a narrow moving reflection or a refracted edge. Clip distortion to the background inside the control. Keep glyphs and text in a separate sharp layer. An opaque action over frosted chrome often reads better than two lenses.
- Read [the optical integration guide](optics.md) before adding the optional WebGL 2 renderer. Reserve real refraction for one small bounded lens over media or intentional texture. Use a renderer only when the stack and performance evidence justify it. Stop rendering at rest, on hidden tabs and offscreen. Recover to tinted fill on lost context. Blur alone is frost. Do not claim optical refraction for a gradient.
- Measure the composited foreground over white, black and busy content while scrolling. Aim for 4.5:1 for all readable text, 3:1 for essential icons, boundaries and focus against adjacent colors. Increase opacity, then switch to solid if needed. Honor reduced transparency, forced colors and available power-saving settings. No stacked full-screen blur.

## Direction and data

Set lang and dir at the correct boundary. Use inline-start/end for padding, placement and focus order. DOM order follows reading order. Mirror back arrows and disclosure chevrons. Keep logos, checkmarks, playback and chart chronology intentional. Isolate IDs, phone numbers and URLs with bdi or a local LTR span. Format quantities using the product locale. Keep currency units adjacent, never infer a rial/toman conversion or silently change calendar or timezone. Try «سفارش ⁦AB-742⁩، مبلغ ۱۲٬۵۰۰٬۰۰۰ تومان» in both widths. Let long names wrap. Give important truncated values a keyboard and touch path to full text.
