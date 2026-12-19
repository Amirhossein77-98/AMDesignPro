# AMDesignPro 1.12 · Workspace controls

Use the «فضای کار» section of the [gallery](../assets/system/index.html) to compare the interactions. The [source](../assets/system/workspace.js) is framework-free. Load [system.css](../assets/system/system.css), core.js and workspace.js in order. Keep nearby imported stylesheets together. Place components under a themed .am root. Set initial attributes before mounting and initialize data after connection. The controls rebuild their light DOM on reconnection. Reapply dynamic data after a remount.

Use the [continuity recipe](continuity.md) for table reflow and interrupted panel transitions. Toggle a data column with table.setColumnVisible(index, visible). At least one data column stays visible. Hiding the active sort clears its ordering. Selection is keyed by ID. Filtering still includes hidden cells.

## A working review screen

~~~html
<link rel="stylesheet" href="assets/system/system.css">
<main class="am" lang="fa" dir="rtl" data-brand="iris">
  <am-data-table id="projects" columns="پروژه|مسئول|پیشرفت ٪"
    label="پروژه‌ها" progress-column="2" page-size="4"></am-data-table>
  <form id="plan">
    <am-date-picker tile name="deadline" value="1405-01-01"
      min="1404-01-01" max="1406-12-29"></am-date-picker>
    <button>مرور انتخاب‌ها</button>
  </form>
  <output id="review"></output>
  <am-chart id="orders" unit="سفارش"></am-chart>
</main>
<script src="assets/system/core.js"></script>
<script src="assets/system/workspace.js"></script>
<script>
  const table = document.querySelector('#projects')
  table.setRows([
    {id:'madar', cells:['مدار','سینا',72]},
    {id:'garden', cells:['باغچه','آرزو',45]}
  ])
  let selected = []
  table.addEventListener('am-selection', event => selected = event.detail.ids)
  document.querySelector('#plan').onsubmit = event => {
    event.preventDefault()
    const date = new FormData(event.currentTarget).get('deadline')
    document.querySelector('#review').textContent =
      AMDesignPro.number(selected.length) + ' پروژه · ' + date
  }
  document.querySelector('#orders').setSeries(
    [10,18,23,21,15,14,20], [61,72,56,92,84,67,79])
</script>
~~~

- **Table.** Supply a unique persistent id and one cell per column. Use numbers for numeric sorting. Search includes Persian digit normalization. The master checkbox operates on the visible page. Selected IDs persist through filters and order changes. Replacing the rows discards IDs that disappeared. Reconcile the host selection when replacing a dataset. The progress column index starts at zero. On small screens horizontal overflow stays in the table. For an unbounded result set implement server-side search, sorting and paging in the product.
- **Calendar.** Use ASCII YYYY-MM-DD in the Persian calendar, years 1000–1999, for value, min and max. Unsupported initial dates are unselected. This uses the runtime's Intl Persian calendar and UTC day arithmetic. Today follows the local civil date. A confirmed am-change carries value and its Gregorian iso day. A hidden input supplies the Persian value for forms. The trigger opens a Saturday-first month. Focus a day and try arrows, Home, End, Page Up or Page Down. Hold Shift with the page keys to move a year. Escape discards the preview. Check 1403-12-30 and the transition from 1404-12-29 to 1405-01-01.
- **Chart.** Both arrays contain seven nonnegative values, Saturday through Friday. The month array represents weekday totals for the month. am-change gives zero-based index and period. Arrow keys, tapping and horizontal touch inspection share the same selection. The average is rounded to whole units. Covering values removes the visible scale and labels. The arrays still exist in application memory. For a two-series chart with pinned points, see [Madar](../assets/system/dashboard.html).

## Navigation, actions and feedback

~~~html
<am-sidebar items="ورودی|ستاره‌دار|اخیر" descriptions="همه|مهم|امروز"></am-sidebar>
<am-tabs labels="محتوا|تاریخچه" content="نسخهٔ جاری|تغییرات قبلی"></am-tabs>
<am-modal label="مرور" heading="آمادهٔ بررسی؟" confirm="تأیید"></am-modal>
<am-context-menu label="طرح‌ها" items="باز کردن|سنجاق|بایگانی"></am-context-menu>
<am-toast label="بایگانی" message="یادداشت بایگانی شد" action="بازگردانی"></am-toast>
~~~

| Element | Integration | Interaction check |
| --- | --- | --- |
| am-sidebar | Handle am-change with index and text to route the product. The embedded view shows the current section. | Collapse without dropping the current destination. Escape focuses the toggle. |
| am-tabs | Replace individual elements inside host.panels with product content. am-change exposes index and text. | Direction-aware arrows move selection. Home and End select boundaries. Tab reaches the active panel. |
| am-modal | Use open(), close() and content.replaceChildren(node). Listen for am-confirm to commit. | Native modal focus, outside click, Escape and focus return. Keep unsaved work in the host. |
| am-context-menu | The trigger accepts touch, right click, Shift+F10 and Arrow Down. Bind am-action by index and text. | Check edge placement, arrow traversal, Enter and dismissal. The gallery reports the chosen command only. |
| am-toast | Use show(message, action) or the built-in trigger. The trigger emits am-show. The optional action emits am-action. dismiss() closes. | Six seconds of visible time, paused on hover, focus and document hiding. The latest message replaces an earlier message. Keep a persistent recovery path for important actions. |

Only display success after a real operation succeeds. An undo button needs a real host reversal. The examples do not call a remote service.

## Motion checks

Open a menu from a corner. Its expansion should begin at the trigger, as in am-dock. Interrupt a value transition by hiding data. Replace the text immediately and call AMDesignPro.revealValue(element, true) on its new presentation. Never create a second copy of a password for a dissolve. Honor reduced motion and solid surfaces. Test zoom, keyboard-only input, touch scrolling and fast repeated activation in both themes.
