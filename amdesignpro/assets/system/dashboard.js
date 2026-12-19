(() => {
 const {accounts,months,categories,num,read,valid,state,save,report,signed,initial}=Madar
 const $=s=>document.querySelector(s)
 const all=s=>[...document.querySelectorAll(s)]
 const paths={
  home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
  swap:'M4 7h16l-4-4M20 17H4l4 4',
  target:'M22 12a10 10 0 1 1-10-10v10Zm-6-10a8 8 0 0 1 6 6h-6Z',
  chart:'M3 3v18h18M7 15l4-5 4 2 5-7',
  moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
  tune:'M3 7h5m5 0h8M3 17h9m5 0h4M13 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  calendar:'M3 5h18v16H3ZM7 3v5m10-5v5M3 11h18M7 15h2m3 0h2',
  plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18 18 6',
  eye:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  bars:'M4 20v-7m8 7V4m8 16V9',
  save:'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',
  food:'M2 4h3l3 12h11l3-9H6M10 20h.1m7 0h.1',
  in:'M5 19 19 5M6 5h13v13',
  shop:'M4 8h16l1 13H3ZM8 11V6a4 4 0 1 1 8 0v5',
  trip:'M3 11l3-7h12l3 7v8H3ZM3 11h18M5 19v2m14-2v2M6 15h2m8 0h2',
  other:'M3 5h18v14H3ZM3 10h18',
  left:'M15 5l-7 7 7 7'
 }
 const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
 all('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)))
 $('#mask svg').insertAdjacentHTML('beforeend','<path class="veil" pathLength="1" d="M3 3L21 21"/>')
 $('#mode svg').insertAdjacentHTML('beforeend','<g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>')
 const titles={home:'نمای کلی مالی',history:'تراکنش‌ها',plan:'مدیریت بودجه',report:'گزارش ماهانه'}
 let page='home',month=2,account=0,masked=false,bars=false,query='',filter='',data
 let undo=null
 const sheet=$('#sheet'),panel=$('#panel')
 const cash=n=>masked?'••••••':num(n)
 const monthName=()=>months[month]+' ۱۴۰۵'
 const changing=new Set(['#ratio','#ratio-label','#remaining','#cap','#balance','#income','#expense','#summary','#heading'])
 const txt=(el,value)=>{
   const node=$(el)
   if(node.textContent===String(value))return
   node.textContent=value
   if(changing.has(el))AMDesignPro.revealValue(node,masked)
 }
 const option=(select,text,value)=>select.add(new Option(text,value))
 months.forEach((name,i)=>option($('#month'),name+' ۱۴۰۵',i))
 $('#month').value=month;AMMenu.enhance($('#month'))
 const theme=()=>{
   document.body.dataset.theme=state.theme
   document.body.dataset.glass=state.glass?'on':'off'
   document.body.dataset.still=String(state.still)
   $('#mode').setAttribute('aria-pressed',String(state.theme==='dark'))
 }
 theme()
 function persist(){
   if(!save())$('#summary').textContent='ذخیره در مرورگر در دسترس نیست. تغییرات در این صفحه می‌مانند.'
 }
 function notify(label,revert){
   undo=revert
   txt('.toast span',label)
   $('#undo').hidden=!undo
   $('.toast').hidden=false
   $('.toast').inert=false
 }
 $('#dismiss').onclick=()=>{$('.toast').inert=true;$('.toast').hidden=true;undo=null}
 $('#undo').onclick=()=>{
   if(!undo)return
   undo()
   $('#dismiss').click()
   render();persist()
   $('#heading').focus()
 }
 let anchor,closing=false
 function folded(){
   const box=sheet.getBoundingClientRect()
   const x=(anchor.left+anchor.width/2-box.left-box.width/2)*.23
   const y=(anchor.top+anchor.height/2-box.top-box.height/2)*.23
   return {opacity:0,transform:'translate('+x+'px,'+y+'px) scale(.89)',borderRadius:'44px'}
 }
 function show(name){
   const inside=sheet.open
   const oldHeight=inside?sheet.offsetHeight:0
   const presentation=getComputedStyle(sheet)
   const from={opacity:presentation.opacity,transform:presentation.transform}
   if(inside)sheet.getAnimations().forEach(effect=>effect.cancel())
   panel.replaceChildren()
   txt('#title',name)
   if(!inside){
     anchor=document.activeElement.getBoundingClientRect()
     sheet.showModal()
   }
   // Wait for the caller to populate the form, before the next paint.
   queueMicrotask(()=>{
     if(!sheet.open||closing||AMDesignPro.reduced(sheet))return
     if(inside){
       const height=sheet.offsetHeight
       AMMotion.play(sheet,[{...from,height:oldHeight+'px'},{opacity:1,transform:'none',height:height+'px'}],'shift')
       AMMotion.play(panel,[{opacity:0,transform:'translateX(-12px)'},{opacity:1,transform:'none'}])
     }else{
       AMMotion.play(sheet,[folded(),{opacity:1,transform:'scale(1.008)',offset:.78},
         {opacity:1,transform:'none',borderRadius:'32px'}],'expand')
     }
   })
 }
 function dismissSheet(){
   if(closing||!sheet.open)return
   closing=true
   sheet.inert=true
   sheet.classList.add('closing')
   const style=getComputedStyle(sheet)
   const current={opacity:style.opacity,transform:style.transform,height:style.height}
   const exit=AMMotion.play(sheet,[current,{...folded(),height:current.height}],'confirm')
   const finish=()=>{
     sheet.close()
     sheet.classList.remove('closing')
     sheet.inert=closing=false
   }
   if(exit)exit.finished.then(finish,finish)
   else finish()
 }
 sheet.oncancel=e=>{e.preventDefault();dismissSheet()}
 $('#close').onclick=dismissSheet
 function updateAlerts(){
   const share=data.expense/data.budget*100
   const high=state.notify&&share>=state.threshold
   txt('#alert',!state.notify?'خاموش':high?'عبور از آستانه':'در محدوده')
   $('#alert').classList.toggle('high',high)
   const mark=$('#threshold-mark')
   mark.style.visibility=state.notify&&!masked&&ring.getAttribute('aria-pressed')==='false'?'visible':'hidden'
   mark.style.transform='rotate('+state.threshold*3.6+'deg)'
 }
 const alertSwitch=$('am-switch'),slider=$('am-slider')
 // Set initial state without firing a user-facing analytics event.
 function syncPreferences(){
   slider.querySelector('input').value=state.threshold
   slider.querySelector('input').dispatchEvent(new Event('input'))
   if(alertSwitch.hasAttribute('checked')!==state.notify)alertSwitch.querySelector('button').click()
 }
 syncPreferences()
 slider.addEventListener('am-input',e=>{state.threshold=e.detail.value;updateAlerts()})
 slider.addEventListener('change',persist)
 alertSwitch.addEventListener('am-change',e=>{state.notify=e.detail.checked;updateAlerts();persist()})
 const ring=$('.ring')
 ring.onclick=()=>{
   ring.setAttribute('aria-pressed',String(ring.getAttribute('aria-pressed')!=='true'))
   updateBudget()
   AMMotion.enter(ring.querySelector('span'))
 }
 function updateBudget(){
   const share=data.expense/data.budget*100
   const diff=data.budget-data.expense
   const remaining=ring.getAttribute('aria-pressed')==='true'
   const value=remaining?Math.max(0,100-share):share
   const label=remaining?'مانده':'مصرف'
   const percent=masked?'••':num(Math.round(value))+'٪'
   ring.disabled=masked
   ring.title=masked?'':remaining?'نمایش درصد مصرف':'نمایش درصد مانده'
   ring.classList.toggle('over',diff<0)
   ring.setAttribute('aria-label',label+' بودجه '+percent+'، نمایش '+(remaining?'مصرف':'مانده'))
   txt('#ratio',percent)
   ring.classList.toggle('large',percent.length>4)
   txt('#ratio-label',label)
   const arc=$('#spent-arc')
   arc.style.setProperty('--offset',String(masked?100:100-Math.min(100,value)))
   arc.style.visibility=masked||!value?'hidden':'visible'
   txt('#remainingLabel',diff<0?'بیشتر از بودجه':'ماندهٔ بودجه')
   txt('#remaining',cash(Math.abs(diff))+' تومان')
   txt('#cap','از '+cash(data.budget)+' تومان')
   updateAlerts()
 }
 function curve(){
   const points=[1,5,10,15,20,25,30]
   const series=[[],[]]
   let prev=0
   const axis=$('.axis'),tip=$('#tip')
   axis.replaceChildren();tip.hidden=true;tip.textContent=''
   const plot=$('#plot'),chart=$('#curve')
   let pinned=-1,active=-1
   const inspect=i=>{
     if(active===i)return
     active=i
     const selected=i>=0
     tip.hidden=!selected
     plot.classList.toggle('inspecting',selected)
     if(selected){
       tip.textContent=axis.children[i].getAttribute('aria-label')
       tip.style.left=Math.min(70,Math.max(30,100*i/6))+'%'
       plot.style.setProperty('--probe',(14+i*95)/6+'%')
       AMDesignPro.revealValue(tip)
     }
     Array.from(axis.children).forEach((btn,n)=>{
       btn.classList.toggle('hot',n===i)
       btn.setAttribute('aria-pressed',String(n===pinned))
     })
     chart.querySelectorAll('rect,circle').forEach((dot,n)=>dot.classList.toggle('hot',n%7===i))
   }
   axis.onpointerleave=()=>inspect(pinned)
   axis.onpointermove=e=>{
     if(pinned!==-1||e.pointerType!=='touch')return
     const r=plot.getBoundingClientRect()
     inspect(Math.max(0,Math.min(6,Math.round((e.clientX-r.left)*6/r.width))))
   }
   axis.onpointercancel=()=>inspect(pinned)
   axis.onfocusout=e=>{
     if(!axis.contains(e.relatedTarget)){pinned=-1;inspect(-1)}
   }
   points.forEach((day,i)=>{
     const rows=data.entries.filter(t=>t.d>prev&&t.d<=day)
     const label=prev+1===day?num(day):num(prev+1)+' تا '+num(day)
     prev=day
     const values=[true,false].map((income,k)=>{
       const v=rows.filter(t=>(t.c==='in')===income).reduce((s,t)=>s+t.n,0)
       series[k].push(v)
       return v
     })
     const b=document.createElement('button')
     const desc=label+' '+months[month]+'، درآمد '+cash(values[0])+'، هزینه '+cash(values[1])+' تومان'
     b.setAttribute('aria-label',desc)
     b.textContent=num(day)
     b.setAttribute('aria-pressed','false')
     b.onpointerenter=()=>{if(pinned===-1)inspect(i)}
     b.onfocus=()=>inspect(i)
     b.onclick=()=>{pinned=pinned===i?-1:i;active=-2;inspect(pinned)}
     b.onkeydown=e=>{
       if(e.key==='Escape'){pinned=-1;inspect(-1);return}
       const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:points.length-1}
       if(!Object.hasOwn(next,e.key))return
       e.preventDefault()
       pinned=-1
       axis.children[Math.max(0,Math.min(6,next[e.key]))].focus()
     }
     axis.append(b)
   })
   const max=Math.max(1,...series.flat())
   let svg=[10,50,90,130].map(y=>'<path d="M0 '+y+'h600" stroke="var(--hair)" stroke-dasharray="4 6"/>').join('')
   if(!masked)series.forEach((values,j)=>{
     const color=j?'var(--teal)':'var(--purple)'
     const pts=values.map((v,i)=>[14+i*95,130-v/max*116])
     const id='cash'+j
     svg+='<defs><linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".22"/><stop offset="1" stop-color="'+color+'" stop-opacity=".01"/></linearGradient></defs>'
     if(bars){
       for(const [x,y] of pts)svg+='<rect x="'+(x+(j?2:-14))+'" y="'+y+'" rx="6" width="12" height="'+Math.max(2,130-y)+'" fill="'+color+'"/>'
     }else{
       let line='M'+pts[0].join(' ')
       pts.slice(1).forEach(([x,y],i)=>{line+=' C'+(x-47)+' '+pts[i][1]+' '+(x-47)+' '+y+' '+x+' '+y})
       svg+='<path d="'+line+' V130 H14Z" fill="url(#'+id+')"/><path d="'+line+'" fill="none" stroke="'+color+'" stroke-width="3" vector-effect="non-scaling-stroke"/>'
       for(const [x,y] of pts)svg+='<circle cx="'+x+'" cy="'+y+'" r="4" stroke="'+color+'" stroke-width="2" fill="var(--am-paper)"/>'
     }
   })
   plot.classList.remove('inspecting')
   const current=[...chart.querySelectorAll('path[vector-effect]')].map(p=>getComputedStyle(p).d)
   chart.innerHTML=svg
   if(!masked&&!bars&&current.length===2&&CSS.supports('d','path("M0 0L1 1")')&&!AMDesignPro.reduced(chart)){
     chart.querySelectorAll('path[vector-effect]').forEach((line,k)=>{
       const prior=current[k]
       const next=getComputedStyle(line).d
       if(prior&&next&&prior!==next)AMMotion.play(line,[{d:prior},{d:next}],'expand')
     })
   }
   txt('#chartAlt','جمع درآمد و هزینه در بازه‌های زمانی ماه. هر برچسب انتهای یک بازه است.')
   if(bars){
     chart.querySelectorAll('rect').forEach((bar,i)=>{
       AMMotion.play(bar,[{transform:'scaleY(0)'},{transform:'scaleY(0)',offset:(i%7)*.05},{transform:'scaleY(1)'}],'reveal')
     })
   }else if(!current.length){
     chart.querySelectorAll('path[vector-effect]').forEach(line=>AMMotion.draw(line))
   }
 }
 function ledger(route=false){
   const full=page==='history'
   const rows=full?data.entries.filter(t=>
     (!filter||(filter==='درآمد')===(t.c==='in'))&&
     [t.title,categories[t.c],accounts[t.a],t.id].some(s=>s.toLowerCase().includes(query))):data.entries.slice(0,8)
   txt('#result',num(rows.length)+' نتیجه')
   const parent=$('#entries')
   const update=()=>{
     const prior=new Map([...parent.children].map(el=>[el.dataset.id,el]))
     if(!prior.size)parent.replaceChildren()
     let i=0
     if(!rows.length)parent.textContent=full&&(query||filter)?'نتیجه‌ای پیدا نشد. عبارت یا فیلتر را تغییر دهید.':'در این بازه تراکنشی ندارید.'
     for(const t of rows){
       const id=String(t.id)
       const btn=prior.get(id)||document.createElement('button')
       prior.delete(id)
       btn.dataset.id=id
       btn.className='entry'
       btn.innerHTML='<span class="symbol '+t.c+'">'+icon(t.c)+'</span><span><b></b><small></small></span><span class="amount">'+(t.c==='in'?'+':'−')+cash(t.n)+'</span>'+icon('left')
       btn.querySelector('b').textContent=t.title
       btn.querySelector('small').textContent=num(t.d)+' '+months[t.m]+' · '+accounts[t.a]
       if(t.c==='in')btn.querySelector('.amount').classList.add('in')
       btn.onclick=()=>details(t)
       const next=parent.children[i++]
       if(next!==btn)parent.insertBefore(btn,next||null)
     }
     prior.forEach(btn=>btn.remove())
   }
   if(route||!parent.childNodes.length)update()
   else AMDesignPro.flow(parent,update,{resize:true})

 }
 function insights(){
   const groups=$('#groups')
   const previous=new Map([...groups.children].map(row=>[row.dataset.key,row]))
   if(!data.groups.length)groups.textContent='در این ماه هزینه‌ای ثبت نشده است.'
   else if(!previous.size)groups.replaceChildren()
   data.groups.forEach((g,i)=>{
     const row=previous.get(g.c)||document.createElement('div')
     previous.delete(g.c)
     row.dataset.key=g.c
     row.className=masked?'group masked':'group'
     if(!row.firstChild)row.innerHTML='<button type="button" aria-pressed="false"><b></b><span></span></button><progress></progress>'
     const button=row.querySelector('button'),bar=row.querySelector('progress')
     const name=categories[g.c],amount=cash(g.total)+' تومان'
     const share=num(Math.round(g.total/data.expense*100))+'٪'
     button.querySelector('b').textContent=name
     button.disabled=masked
     const display=()=>{
       const percent=button.getAttribute('aria-pressed')==='true'&&!masked
       button.querySelector('span').textContent=percent?share+' از کل هزینه‌ها':amount
       button.title=percent?'نمایش مبلغ':'نمایش سهم از کل هزینه‌ها'
     }
     button.onclick=()=>{
       button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'))
       display()
       AMDesignPro.revealValue(button.querySelector('span'))
     }
     display()
     bar.setAttribute('aria-label','سهم '+name)
     bar.max=masked?1:data.expense
     AMFeedback.meter(bar,masked?0:g.total)
     if(groups.children[i]!==row)groups.insertBefore(row,groups.children[i]||null)
   })
   previous.forEach(row=>row.remove())
   $('#insight').innerHTML=[['درآمد ماه',cash(data.income)+' تومان'],['هزینهٔ ماه',cash(data.expense)+' تومان'],['خالص ماه',cash(data.income-data.expense)+' تومان'],['تعداد تراکنش',num(data.entries.length)],['بیشترین هزینه',categories[data.groups[0]?.c]||'ندارد']].map(([k,v])=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>').join('')
 }
 function render(route=false){
   data=report(month,account)
   $('.layout').dataset.view=page
   txt('#heading',titles[page])
   txt('#summary',accounts[account]+(account?'':'ٔ حساب‌ها')+' · '+monthName())
   for(const el of all('nav button')){
     if(el.dataset.page===page)el.setAttribute('aria-current','page')
     else el.removeAttribute('aria-current')
   }
   $('.ledger').hidden=!['home','history'].includes(page)
   $('.cashflow').hidden=!['home','report'].includes(page)
   $('.budget').hidden=page==='report'
   $('.breakdown').hidden=$('.insight').hidden=!['report','plan'].includes(page)
   $('#filters').hidden=page!=='history'
   $('#all').hidden=page==='history'
   txt('#ledgerTitle',page==='history'?'همهٔ تراکنش‌ها':'آخرین تراکنش‌ها')
   txt('#balance',cash(data.balance))
   txt('#income',cash(data.income))
   txt('#expense',cash(data.expense))
   walletArt(account,month,data.entries)
   txt('#skyNote',num(new Set(data.entries.map(t=>t.d)).size)+' روز با تراکنش در '+months[month])
   if(!route){updateBudget();curve();insights()}
   ledger(route)
   AMLiquid.realign()
 }
 function go(next){
   if(next===page)return
   const ledger=$('.ledger')
   const switching=['home','history'].includes(page)&&['home','history'].includes(next)
   const change=()=>{page=next;render(true)}
   AMDesignPro.flow($('.layout'),()=>{
     if(switching)AMDesignPro.flow(ledger,change,{retire:true})
     else change()
   },{retire:true})
   if(window.scrollY>0)window.scrollTo({top:0,behavior:AMDesignPro.reduced(document.body)?'instant':'smooth'})
 }
 all('nav button').forEach(el=>el.onclick=()=>go(el.dataset.page))
 $('#all').onclick=()=>go('history')
 $('#month').onchange=e=>{month=Number(e.target.value);render()}
 $('#scope').addEventListener('am-change',e=>{
   account=e.detail.index;render()
   AMMotion.enter($('.funds'))
 })
 $('am-search').addEventListener('am-query',e=>{
   query=e.detail.query.trim().toLowerCase()
   filter=e.detail.filter
   ledger()
 })
 $('#mask').onclick=()=>{
   masked=!masked;$('#mask').setAttribute('aria-pressed',String(masked));render()
   for(const el of all('.amount,.group button span,#insight b'))AMDesignPro.revealValue(el,masked)
 }
 $('#chartMode').onclick=()=>{
   bars=!bars
   $('#chartMode').innerHTML=icon(bars?'chart':'bars')+(bars?'خطی':'ستونی')
   curve()
 }
 $('#mode').onclick=()=>{
   state.theme=state.theme==='light'?'dark':'light'
   AMDesignPro.revealTheme($('#mode'),theme)
   persist()
 }

 function edit(kind='food',existing=null){
   show(existing?'ویرایش تراکنش':'تراکنش جدید')
   panel.innerHTML=`<form id="edit">
    <label>عنوان<input name="title" required maxlength="70" autocomplete="off"></label>
    <div class="amount-field"><label>مبلغ به تومان<input name="amount" inputmode="numeric" aria-describedby="amount-hint" autocomplete="off" required></label>
    <small id="amount-hint"></small></div>
    <div class="row"><label>دسته<select name="category"></select></label><label>حساب<select name="account"></select></label></div>
    <div class="row"><label>روز<input name="day" inputmode="numeric" required maxlength="2"></label><label>ماه<select name="month"></select></label></div>
    <span class="muted" role="alert"></span>
    <button class="primary">ذخیرهٔ تراکنش</button></form>`
   const form=$('#edit'),f=form.elements
   Object.entries(categories).forEach(([k,v])=>option(f.category,v,k))
   accounts.slice(1).forEach((a,i)=>option(f.account,a,i+1))
   months.forEach((m,i)=>option(f.month,m+' ۱۴۰۵',i))
   f.category.value=existing?.c||kind
   f.account.value=existing?.a||account||1
   f.title.value=existing?.title||''
   f.amount.value=existing?num(existing.n):''
   const previewAmount=()=>{
     const amount=read(f.amount.value)
     txt('#amount-hint',!f.amount.value?'تا ۱۲ رقم':valid(amount)?num(amount)+' تومان':'مبلغ صحیح و مثبت وارد کنید')
   }
   f.amount.oninput=previewAmount
   previewAmount()
   form.oninput=e=>{
     e.target.removeAttribute('aria-invalid')
     txt('#edit [role=alert]','')
   }
   f.day.value=existing?.d||24
   f.month.value=existing?.m??month
   form.querySelectorAll('select').forEach(AMMenu.enhance)
   f.title.focus()
   form.onsubmit=e=>{
     e.preventDefault()
     const t={id:existing?.id||'m'+Date.now(),n:read(f.amount.value),d:read(f.day.value),c:f.category.value,
       title:f.title.value.trim(),a:Number(f.account.value),m:Number(f.month.value)}
     const invalid=!t.title?f.title:!valid(t.n)?f.amount:(!Number.isInteger(t.d)||t.d<1||t.d>30)?f.day:null
     if(invalid){
       invalid.setAttribute('aria-invalid','true')
       invalid.focus()
       txt('#edit [role=alert]',invalid===f.title?'عنوان تراکنش را بنویسید.':invalid===f.amount?'مبلغ صحیح و مثبت تا ۱۲ رقم وارد کنید.':'روز باید بین ۱ و ۳۰ باشد.')
       return
     }
     const before=state.entries.slice()
     if(existing)state.entries[state.entries.indexOf(existing)]=t
     else state.entries.push(t)
     month=t.m;$('#month').value=month;AMMenu.enhance($('#month'))
     if(account&&account!==t.a)$('#scope input').click()
     query=filter=''
     if(page==='history'){
       $('am-search').reset()
     }
     dismissSheet();render();persist()
     notify(existing?'تغییرات ثبت شد':'تراکنش ثبت شد',()=>state.entries=before)
     AMMotion.enter($('.funds'))
   }
 }
 function details(t){
   show('جزئیات تراکنش')
   panel.innerHTML='<h3></h3><p></p><small></small><div class="row"><button class="primary">ویرایش</button><button class="danger">حذف</button></div>'
   txt('#panel h3',t.title)
   txt('#panel p',cash(t.n)+' تومان · '+categories[t.c])
   txt('#panel small',accounts[t.a]+' · '+num(t.d)+' '+months[t.m]+' ۱۴۰۵')
   $('#panel .primary').onclick=()=>edit(t.c,t)
   $('#panel .danger').onclick=()=>{
     const before=state.entries.slice()
     state.entries=state.entries.filter(o=>o.id!==t.id)
     dismissSheet();render();persist()
     notify('تراکنش حذف شد',()=>state.entries=before)
   }
 }
 $('#new').onclick=()=>edit()
 $('#deposit').addEventListener('am-action',()=>edit('in'))
 $('#pay').addEventListener('am-action',()=>edit('food'))
 $('#adjust').onclick=()=>{
   show('بودجهٔ '+monthName())
   const form=document.createElement('form')
   const fields=account?[account]:[1,2]
   const key=a=>month+'-'+a
   form.innerHTML=fields.map(a=>'<label>حساب '+accounts[a]+'، تومان<input inputmode="numeric" required name="cap'+a+'" value="'+num(report(month,a).budget)+'"></label>').join('')+
     '<small role="alert"></small><button class="primary">ذخیرهٔ بودجه</button>'
   panel.append(form)
   form.querySelector('input').focus()
   form.onsubmit=e=>{
     e.preventDefault()
     const values=fields.map(a=>read(form.elements['cap'+a].value))
     if(!values.every(valid)){txt('#panel small','مبلغ صحیح مثبت تا ۱۲ رقم وارد کنید.');return}
     const old={...state.budgets}
     fields.forEach((a,i)=>state.budgets[key(a)]=values[i])
     dismissSheet();render();persist()
     notify('بودجه به‌روز شد',()=>state.budgets=old)
   }
 }
 $('#settings').onclick=()=>{
   show('تنظیمات مدار')
   panel.innerHTML=`<label class="pref"><input type="checkbox" id="glass">بافت مات و بلوری</label>
   <label class="pref"><input type="checkbox" id="still">کاهش حرکت</label>
   <small id="material"></small>
   <small>داده‌ها آزمایشی هستند و در همین مرورگر می‌مانند. هشدارها فقط در داشبورد نمایش داده می‌شوند.</small>
   <button class="danger" id="reset">بازیابی داده‌های نمونه</button>
   <a href="glass.html">باز کردن استودیوی شیشه</a>`
   const badge=()=>txt('#material',state.glass?'پس‌زمینهٔ محو برای منوها و نوارها':'سطوح یکدست و بدون شفافیت')
   badge()
   for(const key of ['glass','still']){
     const field=$('#'+key)
     field.checked=state[key]
     field.onchange=()=>{
       state[key]=field.checked;theme();persist()
       badge()
     }
   }
   $('#reset').onclick=()=>{
     show('بازیابی داده‌های نمونه')
     panel.innerHTML='<p>تراکنش‌ها، بودجه‌ها و تنظیمات محلی این نمونه پاک شوند؟</p><button class="danger">تأیید بازیابی</button>'
     $('#panel button').onclick=()=>{
       Object.assign(state,initial())
       save();location.reload()
     }
   }
 }
 $('#export').onclick=()=>{
   if(masked){notify('برای خروجی، نمایش مبالغ را فعال کنید.');return}
   const quote=text=>'"'+String(text).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
   const csv=[['روز','ماه','عنوان','حساب','دسته','تومان'].map(quote).join(','),
     ...data.entries.map(t=>[t.d,quote(monthName()),quote(t.title),quote(accounts[t.a]),quote(categories[t.c]),signed(t)].join(','))]
   const url=URL.createObjectURL(new Blob(['\ufeff'+csv.join('\r\n')],{type:'text/csv;charset=utf-8'}))
   const link=document.createElement('a')
   link.href=url;link.download='madar-1405-'+(month+7)+'.csv';link.click()
   setTimeout(()=>URL.revokeObjectURL(url),3000)
 }
 render()
})()
