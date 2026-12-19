(() => {
 const $=id=>document.getElementById(id)
 const groups=['همه','حرکت و تصویر','کنترل‌ها','فرم و فایل','ناوبری']
 const entries=[
  ['icons',1,'آیکون‌های زنده','روی هر آیکون بزنید. حرکت فقط در بخشی از شکل اتفاق می‌افتد.','','am-action → index, label'],
  ['lens',1,'عدسی شیشه‌ای','دایره را روی تصویر بکشید یا با کلید‌های جهت جابه‌جا کنید.','','Pointer capture · SVG × 1.65'],
  ['zip',3,'زیپ تعاملی','فشرده‌سازی و باز کردن را امتحان کنید. عملیات نمایشی است.',' demo','run({ operation, signal, update })'],
  ['segments',2,'انتخاب بازه','با کلید جهت، بازه را تغییر دهید و حرکت نشانگر را دنبال کنید.',' options="روز|هفته|ماه"','am-change → index, text'],
  ['upload',3,'بارگذاری فایل','فایل را رها کنید یا با فایل نمونه شروع کنید. داده‌ای ارسال نمی‌شود.',' demo','run({ file, signal, update })'],
  ['dock',4,'وضعیت حضور','روی آواتار بزنید و وضعیت خود را تغییر دهید. با Escape ببندید.','','am-change → index, text'],
  ['stack',1,'دستهٔ تصویر','روی کارت بزنید تا همان منظره در سه ترکیب رنگ باز شود.','','dialog · Escape'],
  ['password',3,'بازخورد گذرواژه','فقط متن آزمایشی بنویسید. خط زیر کادر، کافی بودن طول را نشان می‌دهد.',' minlength="12"','input[type=password] · minlength'],
  ['search',4,'جست‌وجو و فیلتر','نام یا بخشی از نام را بنویسید. از دکمهٔ کنار کادر نوع پرونده را انتخاب کنید.',' filters="تصویر|سند"','am-query → query, filter'],
  ['switch',2,'کلید مایع','چند بار پشت سر هم وضعیت را عوض کنید. مسیر حرکت برمی‌گردد.',' label="اعلان روزانه"','am-change → checked'],
  ['slider',2,'لغزندهٔ نور','دستگیره را بکشید یا از کلیدهای جهت استفاده کنید.',' label="شدت نور" value="64"','am-input → value'],
  ['theme',2,'تغییر تم از نقطهٔ لمس','کلید بالای صفحه را بزنید. در مرورگرهای سازگار، رنگ از همان نقطه پخش می‌شود.',' reveal','am-change → theme']
 ]
 const root=document.body
 if(matchMedia('(prefers-color-scheme: dark)').matches)root.dataset.theme='dark'
 $('settings').onclick=()=>{
   $('prefs').hidden=!$('prefs').hidden
   $('settings').setAttribute('aria-expanded',String(!$('prefs').hidden))
 }
 $('palette').onchange=e=>root.dataset.brand=e.target.value
 $('still').onchange=e=>root.dataset.still=String(e.target.checked)
 $('solid').onchange=e=>root.dataset.glass=e.target.checked?'off':'on'
 const element=(tag,text)=>{
   const node=document.createElement(tag)
   if(text)node.textContent=text
   return node
 }
 for(const [name,group,title,tip,attrs,api] of entries){
   const card=element('article')
   card.dataset.group=group
   const preview=element('div')
   preview.className='preview'
   const snippet='<am-'+name+attrs+'></am-'+name+'>'
   if(name==='theme'){
     const btn=element('button','نمایش تغییر تم')
     btn.className='am-cta'
     btn.onclick=()=>document.querySelector('header am-theme button').click()
     preview.append(btn)
   } else preview.innerHTML=snippet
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
   info.append(heading,element('p',tip),detail)
   card.append(preview,info)
   $('grid').append(card)
   if(['search','segments','icons','switch','slider'].includes(name)){
     const out=element('output')
     preview.append(out)
     if(name==='icons'){
       out.textContent='یک آیکون انتخاب کنید'
       card.addEventListener('am-action',e=>out.textContent=e.detail.label)
     }
     if(name==='search'){
       const items=[['تابستان','تصویر'],['بودجه','سند'],['سفر','تصویر']]
       function results(query,filter){
         out.textContent=items.filter(([n,t])=>(!filter||t===filter)&&n.includes(query.trim())).map(x=>x[0]).join(' · ')||'نتیجه‌ای پیدا نشد'
       }
       results('','')
       card.addEventListener('am-query',e=>results(e.detail.query,e.detail.filter))
     }
     if(name==='segments'){
       out.textContent='امروز، ۳ جلسه'
       card.addEventListener('am-change',e=>out.textContent=['امروز، ۳ جلسه','این هفته، ۱۲ جلسه','این ماه، ۴۸ جلسه'][e.detail.index])
     }
     if(name==='switch'){
       out.textContent='خاموش'
       card.addEventListener('am-change',e=>out.textContent=e.detail.checked?'روشن':'خاموش')
     }
     if(name==='slider'){
       out.className='light'
       card.addEventListener('am-input',e=>out.style.opacity=.1+e.detail.value*.009)
     }
   }
 }
 groups.forEach((label,i)=>{
   const b=element('button',label)
   b.setAttribute('aria-pressed',String(i===0))
   b.onclick=()=>{
     for(const node of $('categories').children)node.setAttribute('aria-pressed',String(b===node))
     for(const card of $('grid').children)card.hidden=!!i&&Number(card.dataset.group)!==i
   }
   $('categories').append(b)
 })
})()
