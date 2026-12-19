# AMDesignPro

A portable UI/UX skill for coding assistants. Persian typography, readable work surfaces, colorful grouping, tactile pill controls and motion that follows the user's action.

**فارسی** — پوشهٔ [amdesignpro](amdesignpro) را کامل به دستیار کدنویسی بدهید. برای دیدن نمونه، [باغچهٔ تمرکز](amdesignpro/assets/demo.html) را در مرورگر باز کنید. در نمونه، بازه را عوض کنید، یک گزارش را سنجاق کنید و به بازهٔ قبلی برگردید. وضعیت هر بازه تا زمان باز بودن صفحه در حافظه می‌ماند.

> با $amdesignpro صفحهٔ سفارش را بازطراحی کن. منطق و رنگ برند را نگه دار. انتخاب فیلتر، نبود نتیجه و قطع اینترنت را در عرض ۳۲۰ پیکسل و حالت کاهش حرکت بررسی کن.

## Use

Copy the entire [amdesignpro](amdesignpro) folder into a skill directory supported by your assistant. For Codex, use ~/.codex/skills/amdesignpro/ with SKILL.md directly inside. Reload the host as needed. The display name is AMDesignPro and the invocation is `$amdesignpro`. No package installation or external services are required by the skill.

For assistants with file access, attach the folder or unpack it in your workspace and say “Read amdesignpro/SKILL.md and its linked references, then apply AMDesignPro to the existing settings form.” For text-only tools include the instructions and relevant reference text directly. A folder name alone cannot load instructions into a chat.

- [Start here](amdesignpro/SKILL.md) for the three passes and conflict priorities.
- [Foundations](amdesignpro/references/foundations.md) covers sizing, semantic color and direction.
- [Components](amdesignpro/references/components.md) and [motion](amdesignpro/references/motion.md) describe state transitions and alternatives.
- [Verification](amdesignpro/references/verification.md) includes adverse cases and practice briefs.
- [CSS](amdesignpro/assets/am.css) and the [demo](amdesignpro/assets/demo.html) work together offline. The demo uses frost, a moving marker and inline SVG. It does not simulate physical lens refraction.

## Extended examples

- [Four worked briefs](amdesignpro/references/worked-examples.md) cover a support desk, budget, focus tracker and admin workspace.
- [Art direction](amdesignpro/references/art-direction.md) shows how surfaces, illustration and motion change with the task.
- [Motion cookbook](amdesignpro/references/motion-cookbook.md) includes timelines, implementation sketches and adverse cases. Code fragments need integration with the host app.
- [Interaction lab](amdesignpro/assets/lab.html) is a second standalone page with a switch and a manually driven upload simulation.

**تمرین فارسی** — در آزمایشگاه، انتقال را شروع کنید و به ۷۱٪ برسانید. خطا را شبیه‌سازی کنید و دوباره تلاش کنید. پس از تکمیل انتقال، پیش از تأیید سرور نباید تیک موفقیت ببینید. همین کار را با کاهش حرکت امتحان کنید.

## Customize and check

Map semantic colors to your product, preserve contrast pairs, and choose the lightest rendering technique that conveys the state. Demo values are fictional. No fonts or third-party libraries are bundled. Native implementations should translate the behavior to platform primitives.

Run `python3 tests/check.py` from the repository root with Python 3 in normal mode. It checks local links, selected path leaks, CSS roles and solid contrast pairs. Test actual transparency, text enlargement, screen readers and device performance separately.

To smoke-test, open the demo, use Tab and arrow keys to change periods, toggle the pin with Space, switch periods twice and confirm the pin returns. Toggle dark mode. Repeat at 320px and 200% text with reduced motion. No page-level horizontal scrolling or animated marker travel should remain in that mode.

## Distribution

The skill folder is self-contained. Keep product-specific notes and test recordings outside it. Choose a license before distributing for third-party reuse. The examples and instructions require no code from the linked inspirations in the author's private research.
