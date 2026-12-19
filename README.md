# AMDesignPro

**Persian-first UI/UX skill for coding assistants** · v1.12 · RTL · 21 interactive examples

[Live gallery](https://amirhossein77-98.github.io/AMDesignPro-demos/) · [Pood CRM](https://amirhossein77-98.github.io/AMDesignPro-demos/pood.html) · [Madar Finance](https://amirhossein77-98.github.io/AMDesignPro-demos/dashboard.html) · [Skill entry point](amdesignpro/SKILL.md)

<div dir="rtl">

AMDesignPro یک اسکیل طراحی رابط کاربری برای دستیارهای کدنویسی است. با آن می‌توانید مسیر کاربر، چیدمان فارسی، رنگ، حرکت و رفتار هر کنترل را با هم طراحی و آزمایش کنید. برای شروع، یک دمو را باز کنید و همان تعامل را با ماوس، صفحه‌کلید و حالت کاهش حرکت امتحان کنید.

</div>

[![گالری تعاملی با منظرهٔ متغیر، انتخاب پالت و جدول داده‌ها](docs/previews/gallery.jpg)](https://amirhossein77-98.github.io/AMDesignPro-demos/)

## دموهای تعاملی

| دمو | چه چیزی را امتحان کنم؟ | فایل محلی |
| --- | --- | --- |
| [گالری کامپوننت‌ها](https://amirhossein77-98.github.io/AMDesignPro-demos/) | رنگ منظره را تغییر دهید. از «نمای تکی» وارد یک نمونه شوید و با Escape به همان کارت برگردید. | [گالری](amdesignpro/assets/system/index.html) |
| [پود، مدیریت فروش](https://amirhossein77-98.github.io/AMDesignPro-demos/pood.html) | کارت «موج» را به «قرارداد موفق» بکشید. تغییر رشته‌ها و هدف فروش را ببینید و سپس «واگرد» را بزنید. | [پود](amdesignpro/assets/system/pood.html) |
| [مدار، مدیریت مالی](https://amirhossein77-98.github.io/AMDesignPro-demos/dashboard.html) | بین حساب شخصی و مشترک جابه‌جا شوید، مبلغ‌ها را بپوشانید و یک تراکنش آزمایشی ثبت کنید. | [مدار](amdesignpro/assets/system/dashboard.html) |

| [پود · Pood CRM](https://amirhossein77-98.github.io/AMDesignPro-demos/pood.html) | [مدار · Madar Finance](https://amirhossein77-98.github.io/AMDesignPro-demos/dashboard.html) |
| --- | --- |
| [![برد فروش پود با ستون‌های رنگی و نمودار رشته‌ای](docs/previews/pood.jpg)](https://amirhossein77-98.github.io/AMDesignPro-demos/pood.html) | [![مدار در تم تیره با کارت موجودی و نمودار جریان نقدی](docs/previews/madar.jpg)](https://amirhossein77-98.github.io/AMDesignPro-demos/dashboard.html) |

<div dir="rtl">

**تور کوتاه** · [سوییچ و اعلان](https://amirhossein77-98.github.io/AMDesignPro-demos/#try-switch) · [تقویم شمسی](https://amirhossein77-98.github.io/AMDesignPro-demos/#try-date-picker) · [بارگذاری کشسان](https://amirhossein77-98.github.io/AMDesignPro-demos/#try-upload) · [بازخورد رمز](https://amirhossein77-98.github.io/AMDesignPro-demos/#try-password) · [نمودار تعاملی](https://amirhossein77-98.github.io/AMDesignPro-demos/#try-chart)

دموها با داده‌های ساختگی اجرا می‌شوند. پود و مدار در صورت دسترسی، تغییرات را در حافظهٔ همان مرورگر نگه می‌دارند. آپلود و تأیید رمز در گالری شبیه‌سازی شده‌اند. فقط از فایل، رمز و اطلاعات آزمایشی استفاده کنید.

</div>

## نصب اسکیل

<div dir="rtl">

پوشهٔ کامل [amdesignpro](amdesignpro) را در **یکی** از مسیرهای زیر قرار دهید. فایل [SKILL.md](amdesignpro/SKILL.md) باید مستقیماً داخل پوشهٔ اسکیل باشد. پوشه‌های وابسته را کنار آن نگه دارید تا مثال‌ها و راهنماها در دسترس بمانند.

</div>

| Assistant | Personal installation | Project installation |
| --- | --- | --- |
| [Codex](https://developers.openai.com/codex/skills) | `~/.agents/skills/amdesignpro/` | `.agents/skills/amdesignpro/` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `~/.claude/skills/amdesignpro/` | `.claude/skills/amdesignpro/` |

### نصب از مخزن در macOS و Linux

برای دریافت سورس به دسترسی مخزن اصلی نیاز دارید. اگر قبلاً مخزن را گرفته‌اید، مستقیماً به پوشهٔ آن بروید.

```bash
git clone https://github.com/Amirhossein77-98/AMDesignPro.git
cd AMDesignPro
```

برای Codex دستورهای زیر را اجرا کنید. برای Claude Code مقدار `skills` را به `"$HOME/.claude/skills"` تغییر دهید. اگر نسخه‌ای از قبل نصب شده باشد، این دستورها آن را بازنویسی نمی‌کنند.

```bash
skills="$HOME/.agents/skills"
mkdir -p "$skills"
if [ -e "$skills/amdesignpro" ]; then
  echo "AMDesignPro already exists. Review the installed copy before updating."
else
  cp -R amdesignpro "$skills/amdesignpro"
fi
test -f "$skills/amdesignpro/SKILL.md"
```

### نصب دستی در Windows و سایر سیستم‌ها

۱. از منوی **Code → Download ZIP** مخزن اصلی، آرشیو را دریافت و باز کنید.

۲. فقط پوشهٔ داخلی `amdesignpro` را در مسیر دستیار خود کپی کنید. در ویندوز، `~` به پوشهٔ کاربر مانند `%USERPROFILE%` اشاره دارد.

۳. یک نشست تازه باز کنید و با نمونهٔ زیر بررسی کنید که دستیار اسکیل را شناخته است.

## استفاده در یک پروژه

**Codex**

> $amdesignpro صفحهٔ سفارش‌ها را بررسی کن. جست‌وجو و فیلترها را برای موبایل و فارسی بازطراحی کن. هنگام حذف یک ردیف، جای ردیف‌های دیگر و فوکوس صفحه‌کلید را حفظ کن. وضعیت خالی، خطا و کاهش حرکت را هم تست کن.

**Claude Code**

> /amdesignpro برای داشبورد فروش، دو چیدمان با هویت متفاوت پیشنهاد بده. یکی را با کامپوننت‌های فعلی پروژه پیاده کن و تغییرات را در تم روشن و تیره آزمایش کن.

اگر دستیار فقط به فایل‌های پروژه دسترسی دارد، پوشهٔ اسکیل را در فضای کار بگذارید و از آن بخواهید ابتدا `amdesignpro/SKILL.md` را بخواند و راهنماهای مرتبط را دنبال کند.

### نمونهٔ HTML

فایل زیر را کنار پوشهٔ `amdesignpro` با نام `example.html` ذخیره کنید و در یک مرورگر مدرن باز کنید. این مثال به نصب Node یا ابزار ساخت نیاز ندارد.

```html
<!doctype html>
<html lang="fa" dir="rtl">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>یادآوری سفارش</title>
<link rel="stylesheet" href="amdesignpro/assets/system/system.css">
<body class="am" data-brand="jade">
  <main style="max-width:28rem;margin:10vh auto;padding:1rem">
    <h1>یادآوری سفارش</h1>
    <am-switch label="اعلان ارسال"></am-switch>
    <p><output role="status">اعلان خاموش است</output></p>
  </main>
  <script src="amdesignpro/assets/system/core.js"></script>
  <script src="amdesignpro/assets/system/controls.js"></script>
  <script>
    document.querySelector('am-switch').addEventListener('am-change', event => {
      document.querySelector('output').textContent =
        event.detail.checked ? 'اعلان روشن است' : 'اعلان خاموش است'
    })
  </script>
</body>
</html>
```

## راهنمای طراحی و توسعه

| موضوع | راهنما |
| --- | --- |
| هویت بصری و طراحی فارسی | [مبانی](amdesignpro/references/foundations.md) · [جهت هنری](amdesignpro/references/art-direction.md) · [هویت و پیوستگی](amdesignpro/references/continuity.md) |
| کامپوننت‌ها و رویدادها | [کتابخانه](amdesignpro/references/library.md) · [کنترل‌های فضای کار](amdesignpro/references/workspace.md) · [توکن‌ها](amdesignpro/assets/system/tokens.json) |
| حرکت و بازخورد | [حرکت‌های اختصاصی](amdesignpro/references/signature-motion.md) · [مثال‌های کدنویسی](amdesignpro/references/motion-cookbook.md) · [کارگاه حرکت](amdesignpro/assets/system/motion.html) |
| شیشه و رنگ | [سطوح رنگی و کپسول‌ها](amdesignpro/references/expressive-workspaces.md) · [کنترل‌های محصول](amdesignpro/references/product-glass.md) · [شکست نور WebGL](amdesignpro/references/optics.md) |
| نمونه‌های محلی | [استودیوی شیشه](amdesignpro/assets/system/glass.html) · [سفارش‌ها](amdesignpro/assets/system/orders.html) · [کشش و رهاسازی](amdesignpro/assets/system/tension.html) · [آزمایشگاه](amdesignpro/assets/lab.html) |
| کنترل کیفیت | [چک‌لیست آزمون](amdesignpro/references/verification.md) · [سناریوهای طراحی](amdesignpro/references/worked-examples.md) |

## Development and verification

Open the local HTML files in a modern browser. The skill includes the source examples and references. The [public demo repository](https://github.com/Amirhossein77-98/AMDesignPro-demos) contains only the three generated pages and a `.nojekyll` marker.

Run the static checks from the repository root with Python 3.10 or newer. After editing `tokens.json`, run `python3 tools/tokens.py` and commit the regenerated CSS alongside its source.

```bash
python3 tools/tokens.py --check
python3 tests/check.py
```

For browser tests, provide Node.js, Playwright and Chromium. Existing installations can be selected with `PLAYWRIGHT_PATH` and `CHROMIUM_PATH`. Run the suites in a Bash shell.

```bash
for suite in gallery expressive signatures workspace fluid continuity tension dashboard pood optics; do
  node "tests/$suite.cjs" || exit 1
done
```

Build the public demos in an empty directory, then test the local files and the live site.

```bash
site="$(mktemp -d)"
python3 tools/pages.py "$site"
node tests/pages.cjs "$site"
node tests/pages.cjs https://amirhossein77-98.github.io/AMDesignPro-demos/
```

To publish an update, review the generated files and copy only `index.html`, `pood.html`, `dashboard.html` and `.nojekyll` into the demo repository. Push its `main` branch and check the deployment before sharing the links. Keep the skill, test fixtures and local recordings in the original repository.

For a standalone local copy of either product, run `python3 tools/dashboard.py Madar.html` or `python3 tools/dashboard.py Pood.html --pood`. Before production use, verify motion, transparency, keyboard navigation, touch and screen-reader behavior on the target devices.

## Distribution

No license is declared in this repository. Confirm permission before redistributing the skill or its assets.
