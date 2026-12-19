(() => {
 const $=id=>document.getElementById(id)
 const groups=['همه','حرکت و تصویر','کنترل‌ها','فرم و فایل','ناوبری','فضای کار']
 const entries=[
  ['data-table',5,'جدول داده‌ها','مرتب‌سازی با عنوان ستون، جست‌وجو و انتخاب چند ردیف در صفحه‌های مختلف.',' label="پروژه‌ها" columns="پروژه|مسئول|پیشرفت ٪" page-size="3" progress-column="2"','setRows([{id, cells}]) · setColumnVisible(1, false) · am-selection → ids'],
  ['date-picker',5,'تقویم شمسی','روز را انتخاب کنید یا با Page Up و Page Down ماه را تغییر دهید.',' tile name="date" value="1405-01-01"','am-change → value, iso'],
  ['chart',5,'نمودار تعاملی','ستون‌ها را لمس کنید، بازه را تغییر دهید یا با دکمهٔ چشم، اعداد را بپوشانید.',' unit="سفارش"','setSeries(week, month) · am-change → period, index'],
  ['modal',5,'پنجرهٔ محاوره‌ای','تأیید کنید یا با Escape به همان دکمه برگردید.',' label="انتشار نسخه" heading="نسخه آماده است؟" message="نسخهٔ نمایشی برای بازبینی آماده می‌شود." confirm="آماده‌سازی"','open() · close() · content · am-confirm'],
  ['sidebar',5,'نوار کناری','نوار را باز کنید، بین بخش‌ها بروید و با Escape آن را جمع کنید.',' items="ورودی|ستاره‌دار|اخیر" descriptions="۴ پیام تازه|۳ یادداشت مهم|۲ فایل امروز"','am-change → index, text'],
  ['tabs',5,'تب‌های محتوا','با کلیدهای جهت بین تب‌ها جابه‌جا شوید.',' labels="روز|هفته|ماه" content="۳ جلسه، ۲ ساعت|۸ جلسه، ۶ ساعت|۲۱ جلسه، ۱۸ ساعت"','panels · am-change → index, text'],
  ['toast',5,'پیام موقت','یادداشت را بایگانی کنید و با دکمهٔ داخل پیام برگردانید.',' label="بایگانی یادداشت" message="یادداشت بایگانی شد" action="بازگردانی"','show(message, action) · dismiss() · am-action'],
  ['context-menu',5,'منوی زمینه','روی پوشه بزنید، راست‌کلیک کنید یا Shift+F10 را فشار دهید.',' label="طرح‌های آبان" items="باز کردن|ستاره‌دار کردن|بایگانی"','am-action → index, text'],
  ['search',4,'جست‌وجو و فیلتر','نام یا بخشی از نام را بنویسید. از دکمهٔ کنار کادر نوع پرونده را انتخاب کنید.',' filters="تصویر|سند"','am-query → query, filter'],
  ['field',3,'ورودی هوشمند','عنوان را وارد کنید، از کادر بیرون بروید یا با یک لمس پاکش کنید.',' label="نام پروژه" placeholder="مثلاً باغ روشن" minlength="3" maxlength="32" required hint="۳ تا ۳۲ نویسه" error="حداقل ۳ نویسه وارد کنید"','input · validity · reset'],
  ['icons',1,'آیکون‌های زنده','ماوس را روی آیکون‌ها ببرید یا آن‌ها را لمس کنید. به کارت‌های کیف پول و زنگ اعلان دقت کنید.','','am-action → index, label'],
  ['dock',4,'وضعیت حضور','روی آواتار بزنید و وضعیت خود را تغییر دهید. با Escape ببندید.','','am-change → index, text'],
  ['password',3,'بازخورد گذرواژه','رمز آزمایشی AMDesign-123 را با Enter تأیید کنید. متن ساختگی دیگری را برای شکستن خط امتحان کنید.',' minlength="12" demo','beginAttempt() · accept() · reject()'],
  ['segments',2,'انتخاب بازه','نشانگر را بکشید یا با کلید جهت بازه را تغییر دهید.',' options="روز|هفته|ماه"','am-change → index, text'],
  ['switch',2,'کلید مایع','دستگیره را کمی بکشید، رها کنید و پیش از توقف دوباره آن را بگیرید.',' label="اعلان روزانه"','am-change → checked'],
  ['slider',2,'لغزندهٔ نور','دستگیره را بکشید یا از کلیدهای جهت استفاده کنید.',' label="شدت نور" value="64"','am-input → value'],
  ['theme',2,'تغییر تم از نقطهٔ لمس','کلید را بزنید. در مرورگرهای سازگار، رنگ از همان نقطه پخش می‌شود.',' reveal','am-change → theme'],
  ['zip',3,'زیپ تعاملی','فشرده‌سازی و باز کردن را امتحان کنید. عملیات نمایشی است.',' demo','run({ operation, signal, update })'],
  ['upload',3,'بارگذاری فایل','فایل را رها کنید یا با فایل نمونه شروع کنید. داده‌ای ارسال نمی‌شود.',' demo','run({ file, signal, update })'],
  ['stack',1,'دستهٔ تصویر','کارت را باز کنید و با کشیدن تصویر یا کلیدهای جهت بین سه منظره حرکت کنید.','','dialog · Escape'],
  ['lens',1,'عدسی شیشه‌ای','دایره را روی تصویر بکشید یا با کلید‌های جهت جابه‌جا کنید.','','Pointer capture · SVG × 1.65']
 ]
 const root=document.body
 if(matchMedia('(prefers-color-scheme: dark)').matches)root.dataset.theme='dark'
 $('settings').onclick=()=>{
   AMDesignPro.disclose($('settings'),$('prefs'),$('settings').getAttribute('aria-expanded')!=='true')
 }
 AMMenu.enhance($('palette'))
 // Both palette controls share the native select. The landscape drives light, not brand.
 const palette=$('palette')
 const tones=[...palette.options].map(option=>{
   const button=document.createElement('button')
   button.type='button'
   button.dataset.tone=option.value
   button.title=option.label
   button.setAttribute('aria-label',option.label)
   button.onclick=()=>{
     if(palette.value===option.value)return
     palette.value=option.value
     palette.dispatchEvent(new Event('change',{bubbles:true}))
   }
   $('tones').append(button)
   return button
 })
 function chooseTone(){
   root.dataset.brand=palette.value
   for(const b of tones)b.setAttribute('aria-pressed',String(b.dataset.tone===palette.value))
   $('tone-name').textContent=palette.selectedOptions[0].label
 }
 chooseTone()
 palette.onchange=()=>{
   chooseTone()
   AMDesignPro.cue($('tone-name'),[{opacity:.4,translate:'0 5px'},{opacity:1,translate:'0 0'}],'shift')
 }
 const halo=$('halo')
 halo.innerHTML=Array.from({length:31},(_,i)=>`<ellipse cx="180" cy="180" rx="${75+i*2.8}" ry="${148-i*2}" transform="rotate(${i*3.6} 180 180)"/>`).join('')
 document.querySelector('.hero am-tide').addEventListener('am-change',e=>{
   document.querySelector('.hero').dataset.sky=e.detail.index
   halo.style.rotate=e.detail.index*49+'deg'
 })
 $('still').onchange=e=>root.dataset.still=String(e.target.checked)
 $('solid').onchange=e=>root.dataset.glass=e.target.checked?'off':'on'
 const element=(tag,text)=>{
   const node=document.createElement(tag)
   if(text)node.textContent=text
   return node
 }
 // Illustrations belong to the demo, so importing a control never brings a scene with it.
 const vignettes={
  toast:`<rect x="39" y="54" width="104" height="43" rx="13" fill="#9260dd"/>
   <g class="letter"><rect x="61" y="11" width="63" height="68" rx="10" fill="#fff9e7"/>
   <path d="M74 29h22m-22 10h36m-36 10h29" stroke="#bd844c" stroke-width="4"/>
   <circle cx="115" cy="15" r="6" fill="#fc7860"/></g>
   <path d="M33 64Q31 56 40 56H68Q73 56 76 63C79 72 101 72 105 63Q108 56 113 56H141Q150 56 148 64L143 91Q141 101 130 101H51Q40 101 38 91Z" fill="#7243ca"/>
   <path d="M76 85h29" stroke="#e9dfff" stroke-width="6"/>`,
  'context-menu':`<path d="M34 90V30Q34 18 46 18H77L91 32H135Q147 32 147 44V88Z" fill="#d87829"/>
   <rect class="folder-page" x="49" y="31" width="85" height="57" rx="9" fill="#fff7e7"/>
   <g class="folder-lid"><rect x="30" y="45" width="121" height="54" rx="14" fill="#ffb949"/>
   <path d="M48 58h28" stroke="#fff1b2" stroke-width="5"/></g>
   <path class="pin-star" d="M138 10l6 14 16 1-12 10 4 16-14-9-14 9 4-16-12-10 16-1Z" fill="#6741bb" stroke="#faf2ff" stroke-width="3"/>`,
  switch:`<g class="ringing" stroke="currentColor" stroke-width="4" fill="none">
   <path d="M49 31q-11 12-6 27m88-27q11 12 6 27M36 22Q20 40 29 65m115-43q16 18 7 43"/></g>
   <g class="bell"><circle cx="90" cy="81" r="13" fill="#a7532a"/>
   <path d="M90 16v12" stroke="#c87025" stroke-width="10"/>
   <path d="M60 52a30 30 0 0 1 60 0c0 19 13 17 10 26q-1 5-10 5H60q-9 0-10-5c-3-9 10-7 10-26" fill="#ffb539"/>
   <path d="M71 53q0-13 12-18" stroke="#fff4b8" stroke-width="6" fill="none"/>
   <path d="M61 83h58" stroke="#ec832c" stroke-width="6"/></g>`,
  modal:`<g class="publish"><rect x="45" y="17" width="78" height="82" rx="13" fill="#b798fa" transform="rotate(-12 84 58)"/>
   <rect x="57" y="12" width="78" height="86" rx="14" fill="#fff"/>
   <rect x="66" y="21" width="60" height="34" rx="9" fill="#f7d1ab"/>
   <circle cx="110" cy="33" r="7" fill="#ef744d"/>
   <path d="M66 46Q79 28 94 42T126 40V47Q126 55 118 55H74Q66 55 66 46" fill="#7259bf"/>
   <path d="M71 68h40M71 79h21" stroke="#9682ca" stroke-width="5"/></g>
   <circle cx="128" cy="80" r="22" fill="currentColor"/>
   <path class="publish-arrow" d="M128 90V70m-8 8 8-8 8 8" stroke="var(--am-on-action)" stroke-width="4" fill="none"/>
   <path class="publish-check" d="M118 80l7 7 13-14" stroke="var(--am-on-action)" stroke-width="4" fill="none"/>`,
  theme:`<rect class="sky-window" x="10" y="12" width="160" height="86" rx="43" fill="#88ccff"/>
   <g class="orbit"><circle cx="55" cy="52" r="25" fill="#fff49a"/><circle class="eclipse" cx="64" cy="45" r="23" fill="#44397b"/></g>
   <path d="M22 83Q52 45 85 69T159 81Q146 99 125 99H53Q34 99 22 83" fill="#a989e2"/>
   <path d="M33 93Q72 83 105 72T163 79Q151 99 125 99H53Z" fill="#684aa6"/>`
 }
 function illustrate(name,preview){
   if(!vignettes[name])return
   const art=element('div')
   art.className='vignette'
   art.setAttribute('aria-hidden','true')
   art.innerHTML=`<svg viewBox="0 0 180 112" stroke-linecap="round">${vignettes[name]}</svg>`
   preview.prepend(art)
   const set=value=>art.classList.toggle('complete',value)
   if(name==='toast'){
     preview.addEventListener('am-show',()=>set(true))
     preview.addEventListener('am-action',()=>set(false))
   }
   if(name==='modal'){
     preview.addEventListener('am-confirm',()=>set(true))
     preview.querySelector('.aw-launch').addEventListener('click',()=>set(false))
   }
   if(name==='context-menu')preview.addEventListener('am-action',e=>set(e.detail.index===1))
 }
 for(const [name,group,title,tip,attrs,api] of entries){
   const card=element('article')
   card.dataset.group=group
   const aliases={chart:'radio checkbox chart نمودار رادیو چک باکس','data-table':'جدول دیتا تیبل','date-picker':'jalali shamsi تاریخ دیت پیکر',modal:'دیالوگ مودال',sidebar:'سایدبار',tabs:'تب',toast:'توست اعلان','context-menu':'منو راست کلیک',field:'input text فیلد متن',search:'search bar سرچ فیلتر',icons:'icon آیکن',password:'رمز عبور',segments:'tabs تب',dock:'menu منو',slider:'range اسلایدر',upload:'file فایل',switch:'toggle سوییچ سوئیچ'}
   card.dataset.keywords=[title,'am-'+name,aliases[name]].join(' ')
   const preview=element('div')
   preview.className='preview'
   const tag='<am-'+name+attrs+'></am-'+name+'>'
   preview.innerHTML=tag
   const sample=name==='data-table'?
     ".setRows([{id:1,cells:['مدار','آرزو',64]},{id:2,cells:['سپیده','مریم',39]}])":
     name==='chart'?'.setSeries([28,43,24,58,72,55,31],[120,90,175,64,92,146,85])':''
   const snippet=sample?tag+"\n<script>\n  const widget = document.currentScript.previousElementSibling\n  customElements.whenDefined('am-"+name+"').then(() => widget"+sample+")\n</script>":tag
   const info=element('div')
   info.className='info'
   const heading=element('h2',title)
   const code=element('small',name.toUpperCase())
   code.dir='ltr'
   heading.append(code)
   const detail=element('details')
   detail.append(element('summary','کد استفاده'))
   const pre=element('pre',snippet+'\n\n'+api)
   pre.dir='ltr'
   const copy=element('button','کپی کد')
   copy.onclick=async()=>{
     try{await navigator.clipboard.writeText(snippet);copy.textContent='کپی شد'}
     catch{
       const range=document.createRange()
       range.selectNodeContents(pre.firstChild)
       range.setEnd(pre.firstChild,snippet.length)
       getSelection().removeAllRanges();getSelection().addRange(range)
       copy.textContent='متن را کپی کنید'
     }
   }
   detail.append(pre,copy)
   const focus=element('a','نمای تکی')
   focus.href='#try-'+name
   focus.className='spotlight'
   focus.setAttribute('aria-label','نمای تکی '+title)
   focus.addEventListener('click',()=>{returnTo=focus})
   const actions=element('div')
   actions.className='example-actions'
   actions.append(detail,focus)
   info.append(heading,element('p',tip),actions)
   card.append(preview,info)
   $('grid').append(card)
   card.dataset.component=name
   if(group===5){
     const component=preview.firstElementChild
     const status=element('output')
     const show=message=>{status.textContent=message;AMDesignPro.cue(status,[{opacity:.25,translate:'0 6px'},{opacity:1,translate:'0 0'}],'shift')}
     if(name==='data-table'){
       const records=[['مدار','آرزو',64],['رنگین','سینا',82],['سپیده','مریم',39],['باران','کیان',95],['آفتاب','نیما',17],['آبان','آرزو',73],['باغچه','هستی',58]].map((cells,id)=>({id,cells}))
       component.setRows(records)
       let serial=records.length
       const tools=element('div')
       tools.className='sample-tools'
       const add=element('button','افزودن ردیف'),remove=element('button','حذف ردیف اول'),column=element('button','ستون مسئول')
       function refresh(){
         component.setRows(records)
         remove.disabled=!records.length
       }
       add.onclick=()=>{
         records.unshift({id:serial++,cells:['طرح '+AMDesignPro.number(serial),'نگار',26]})
         refresh()
       }
       remove.onclick=()=>{
         const tr=component.querySelector('tbody tr')
         const index=records.findIndex(r=>r.id===tr.rowKey)
         if(index<0)return
         records.splice(index,1)
         refresh()
       }
       column.setAttribute('aria-pressed','true')
       column.onclick=()=>{
         const show=column.getAttribute('aria-pressed')!=='true'
         component.setColumnVisible(1,show)
         column.setAttribute('aria-pressed',String(show))
       }
       tools.append(add,remove,column)
       preview.append(tools)
       card.addEventListener('am-selection',e=>show(e.detail.ids.length?'ردیف‌های انتخاب‌شده در همهٔ صفحه‌ها حفظ می‌شوند.':''))
     }
     if(name==='chart')component.setSeries([28,43,24,58,72,55,31],[120,90,175,64,92,146,85])
     if(name==='modal')card.addEventListener('am-confirm',()=>show('نسخهٔ آزمایشی آماده شد'))
     if(name==='context-menu')card.addEventListener('am-action',e=>show('فرمان انتخابی · '+e.detail.text))
     if(name==='date-picker')card.addEventListener('am-change',e=>show('میلادی · '+e.detail.iso))
     if(name==='toast'){
       show('یادداشت در ورودی')
       card.addEventListener('am-show',()=>show('یادداشت در بایگانی'))
       card.addEventListener('am-action',()=>show('یادداشت در ورودی'))
     }
     if(!['sidebar','tabs','chart'].includes(name))preview.append(status)
   }
   if(['search','segments','icons','switch','slider'].includes(name)){
     const out=element('output')
     preview.append(out)
     if(name==='icons'){
       out.textContent='یک آیکون انتخاب کنید'
       card.addEventListener('am-action',e=>out.textContent=e.detail.label)
     }
     if(name==='search'){
       const items=[['تابستان','تصویر'],['بودجه','سند'],['سفر','تصویر']]
       out.className='hits'
       const chips=items.map(([name,type])=>{
         const chip=element('span',name)
         chip.dataset.kind=type
         out.append(chip)
         return chip
       })
       const empty=element('span','نتیجه‌ای پیدا نشد')
       out.append(empty)
       function results(query,filter){
         AMDesignPro.flow(out,()=>{
           items.forEach(([n,t],i)=>chips[i].hidden=!!((filter&&t!==filter)||!n.includes(query.trim())))
           empty.hidden=chips.some(chip=>!chip.hidden)
         },{resize:true})
       }
       results('','')
       card.addEventListener('am-query',e=>results(e.detail.query,e.detail.filter))
     }
     if(name==='segments'){
       const clusters=element('div')
       clusters.className='meetings'
       clusters.setAttribute('aria-hidden','true')
       for(let i=0;i<48;i++)clusters.append(element('i'))
       preview.prepend(clusters)
       function schedule(index){
         out.textContent=['امروز، ۳ جلسه','این هفته، ۱۲ جلسه','این ماه، ۴۸ جلسه'][index]
         Array.from(clusters.children).forEach((dot,i)=>dot.classList.toggle('booked',i<[3,12,48][index]))
       }
       schedule(0)
       card.addEventListener('am-change',e=>schedule(e.detail.index))
     }
     if(name==='switch'){
       out.textContent='خاموش'
       card.addEventListener('am-change',e=>out.textContent=e.detail.checked?'روشن':'خاموش')
     }
     if(name==='slider'){
       out.className='light'
       card.addEventListener('am-input',e=>{
         out.style.opacity=.1+e.detail.value*.009
         out.style.setProperty('--glow',.72+e.detail.value*.006)
       })
     }
   }
   illustrate(name,preview)
 }
 const list=document.querySelector('.checklist')
 function checkProgress(){
   const count=list.querySelectorAll(':checked').length
   const progress=list.querySelector('progress')
   AMFeedback.meter(progress,count)
   $('check-percent').textContent=count===progress.max?'آمادهٔ انتشار':AMDesignPro.number(Math.round(count/progress.max*100))+'٪'
 }
 list.addEventListener('change',e=>{
   checkProgress()
   AMDesignPro.cue($('check-percent'),[{scale:'.9'},{scale:'1.12'},{scale:'1'}],'shift')
   AMDesignPro.cue(e.target.closest('label'),[{translate:'0 0'},{translate:'0 -3px'},{translate:'0 0'}],'shift')
 })
 checkProgress()
 const nav=$('categories')
 const normalize=s=>s.toLowerCase().replaceAll('ي','ی').replaceAll('ك','ک').replace(/[\s‌-]/g,'')
 let term='',category=0
 function filterGallery(i,b){
   const prior=nav.querySelector('[aria-pressed=true]')
   category=i
   const cards=[...$('grid').children]
   AMDesignPro.flow($('grid'),()=>{
     for(const node of nav.children)node.setAttribute('aria-pressed',String(b===node))
     if(prior!==b)AMDesignPro.glide(nav,prior,b)
     for(const card of cards)card.hidden=(!!i&&Number(card.dataset.group)!==i)||!normalize(card.dataset.keywords).includes(term)
     const count=cards.filter(card=>!card.hidden).length
     $('matches').textContent=AMDesignPro.number(count)+' نمونه'
     document.querySelector('.empty-catalog').hidden=count!==0
   })
 }
 groups.forEach((label,i)=>{
   const b=element('button',label)
   const glyph=element('i')
   glyph.setAttribute('aria-hidden','true')
   b.prepend(glyph)
   b.setAttribute('aria-pressed',String(i===0))
   b.onclick=()=>{if(i!==category)filterGallery(i,b)}
   $('categories').append(b)
 })
 $('matches').textContent=AMDesignPro.number(entries.length)+' نمونه'
 const finder=$('find'),box=finder.querySelector('input')
 box.setAttribute('aria-keyshortcuts','Control+k Meta+k')
 finder.addEventListener('am-query',e=>{
   term=normalize(e.detail.query)
   filterGallery(category,nav.children[category])
 })
 $('show-all').onclick=()=>{
   category=0
   if(box.value)finder.reset()
   else filterGallery(0,nav.firstElementChild)
   box.focus()
 }
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&returnTo&&!$('tour').hidden&&!e.defaultPrevented&&!document.querySelector('dialog[open], [aria-expanded=true]')){
     location.hash='catalog'
     return
   }
   if(!(e.metaKey||e.ctrlKey)||e.code!=='KeyK'||e.isComposing||document.querySelector('dialog[open]'))return
   e.preventDefault()
   if(!$('tour').hidden){
     history.replaceState(null,'','#catalog')
     tour()
   }
   box.focus()
   box.select()
 })
 // Deep links use the live instances, preserving edits and interrupted work.
 const tips={
   password:'خط زیر رمز را دنبال کنید. در تأیید به قفل می‌رسد و در خطا از وسط می‌شکند.',
   zip:'به فشار دو طرف زیپ و زاویهٔ برگه‌ها زیر دستگیره نگاه کنید.',
   upload:'فایل در دو نقطه کمی گیر می‌کند و دیوارهٔ مسیر کش می‌آید.',
   switch:'مسیر کلید موقع تغییر وضعیت فشرده می‌شود و دنباله به دستگیره می‌رسد.',
   slider:'به موج درجه‌های کوچک زیر دستگیره نگاه کنید.',
   field:'خط زیر فیلد با پر شدن ظرفیت ورودی پیش می‌رود.',
   search:'فیلتر انتخابی از فهرست جدا می‌شود و به برچسب قابل حذف می‌رسد.',
   segments:'نوشتهٔ مقصد هم‌زمان با رسیدن نشانگر کمی بلند می‌شود.',
   theme:'قرص خورشید به هلال تبدیل می‌شود. تغییر تم را از محل دکمه دنبال کنید.',
   icons:'به پنجرهٔ خانه، سکهٔ کیف، زبانهٔ پیام و ارتعاش زنگ دقت کنید.',
   dock:'رنگ گزینه را تا گوشهٔ تصویر کاربر دنبال کنید.',
   stack:'به اختلاف حرکت خورشید، پرنده‌ها و کنارهٔ رودخانه دقت کنید.',
   lens:'وقتی دستگیره را رها می‌کنید، قاب فوکوس روی نقطهٔ تازه می‌نشیند.',
   'data-table':'یک ردیف را تیک بزنید. نشان انتخاب به شمارنده می‌رسد.',
   'date-picker':'ورق خوردن ماه و نشستن روز تأییدشده روی برگه را ببینید.',
   chart:'نقطهٔ روشن را روی قلهٔ ستون‌ها دنبال کنید.',
   modal:'پس از تأیید، نشان نتیجه به دکمهٔ آغاز برمی‌گردد.',
   sidebar:'با باز کردن نوار، آیکون‌ها برای برچسب‌ها جا باز می‌کنند.',
   tabs:'زبانهٔ زیر انتخاب فعال، عنوان را به محتوای آن وصل می‌کند.',
   toast:'با «بازگردانی» زمان‌سنج را در جهت عکس ببینید.',
   'context-menu':'از کلیدهای بالا و پایین برای دنبال کردن خط کنار فرمان‌ها استفاده کنید.'
 }
 let returnTo=null
 const upObserver=new IntersectionObserver(([entry])=>{
   $('up').hidden=entry.boundingClientRect.bottom>0||root.classList.contains('touring')
 })
 upObserver.observe($('catalog'))
 const order=Object.keys(tips)
 const pages=[...$('grid').children]
 for(const page of pages){
   const tip=element('p',tips[page.dataset.component])
   tip.className='tour-tip'
   page.querySelector('.info').insertBefore(tip,page.querySelector('.example-actions'))
 }
 // Anchor the live card to the previous location without snapshotting form values.
 function enterCard(card,start){
   const end=card.getBoundingClientRect()
   const offset=axis=>Math.max(-120,Math.min(120,axis))
   const x=start?offset(start.left+start.width/2-end.left-end.width/2):0
   const y=start?offset(start.top+start.height/2-end.top-end.height/2):14
   AMDesignPro.cue(card,[{translate:x+'px '+y+'px',scale:'.94',opacity:.45},{translate:'0 0',scale:'1',opacity:1}],'expand')
 }
 function tour(){
   const name=location.hash.slice(5)
   const index=location.hash.startsWith('#try-')?order.indexOf(name):-1
   if(index<0){
     const leaving=!$('tour').hidden
     const start=leaving&&$('grid').querySelector('article:not([hidden])')?.getBoundingClientRect()
     if(leaving){
       $('tour').hidden=true
       root.classList.remove('touring')
       filterGallery(category,nav.children[category])
     }
     if(leaving&&returnTo&&returnTo.closest('article:not([hidden])')){
       const target=returnTo
       returnTo=null
       target.focus({preventScroll:true})
       target.closest('article').scrollIntoView({block:'center'})
       enterCard(target.closest('article'),start)
     }else if(location.hash==='#catalog')$('catalog').scrollIntoView()
     return
   }
   const current=pages.find(page=>page.dataset.component===name)
   if(!current)return
   const entering=$('tour').hidden
   const start=entering&&returnTo&&current.getBoundingClientRect()
   $('tour').hidden=false
   $('up').hidden=true
   root.classList.add('touring')
   $('tour-prev').href='#try-'+order[(index+order.length-1)%order.length]
   $('tour-next').href='#try-'+order[(index+1)%order.length]
   $('tour-index').textContent=AMDesignPro.number(index+1)+' از '+AMDesignPro.number(order.length)+' · '+entries.find(entry=>entry[0]===name)[2]
   const toast=document.querySelector('am-toast')
   if(name!=='toast'&&toast?.dismiss)toast.dismiss()
   const swap=()=>pages.forEach(page=>page.hidden=page!==current)
   $('tour').style.setProperty('--tour-progress',(index+1)/order.length)
   if(entering){
     swap()
     scrollTo({top:0,behavior:'instant'})
     enterCard(current,start)
     if(returnTo)$('tour-next').focus({preventScroll:true})
   }
   else AMDesignPro.flow($('grid'),swap,{resize:true,retire:true})
 }
 window.addEventListener('hashchange',tour)
 tour()
})()
