(() => {
 'use strict'
 const {stages,team,n,sum,id,today,date,relative,dayMs,jalali,digits}=Pood
 const {icon,logo,face,mark}=PoodArt
 const {cue,flow,reduced}=AMDesignPro
 const $=(s,root=document)=>root.querySelector(s)
 const all=(s,root=document)=>[...root.querySelectorAll(s)]
 const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
 const action=(cmd,label,symbol='',cls='',attrs='')=>`<button type="button" data-do="${cmd}" class="${cls}" ${attrs}>${symbol?icon(symbol):''}${esc(label)}</button>`
 const round=(cmd,title,sym)=>action(cmd,'',sym,'round',`title="${title}" aria-label="${title}"`)
 // Embroidery is decorative. Stage labels and numbers remain the source of truth.
 const flowers=[8,12,6,10,5].map((count,j)=>{
   const petals=Array.from({length:count},(_,i)=>`<ellipse cx="40" cy="23" rx="${[10,5,13,8,12][j]}" ry="20" transform="rotate(${360*i/count} 40 40)"/>`).join('')
   return `<svg class="bloom" viewBox="0 0 80 80" aria-hidden="true"><g>${petals}</g><circle cx="40" cy="40" r="9"/><circle cx="40" cy="40" r="4"/></svg>`
 })
 const pages={board:'مسیر فروش',people:'مشتریان',tasks:'پیگیری‌ها',reports:'گزارش فروش',lost:'فرصت‌های از دست رفته'}
 const money=v=>n(v)+' میلیون تومان'
 const lookup=(list,key)=>list.find(x=>x.id===key)
 let db=Pood.read(),page='board',owner=-1,query='',order='custom',mode='board',taskScope='open',mobileLane=0
 const client=d=>lookup(db.customers,d.client)
 const deal=k=>lookup(db.deals,k)
 const openTasks=()=>db.tasks.filter(t=>!t.done).sort((a,b)=>a.day-b.day)
 const due=()=>openTasks().filter(t=>t.day<=today())
 const won=()=>sum(db.deals.filter(d=>d.stage===3))
 const norm=v=>digits(v).toLowerCase().replaceAll('ي','ی').replaceAll('ك','ک').replace(/[\s‌٬-]/g,'')
 const match=(...values)=>!query||values.some(v=>norm(v).includes(query))
 const matchCustomer=c=>match(c.name,c.company,c.email,c.phone)
 const owns=d=>owner<0||d.owner===owner
 const byDeal=d=>owns(d)&&(match(d.title,d.value)||matchCustomer(client(d)))
 const drawer=$('#drawer'),editor=$('#editor'),pop=$('#pop'),notice=$('#notice')
 let undo,delay,detail=null
 function persist(){
   $('#saveError').hidden=Pood.write(db)
 }
 function alertUser(text,restore){
   clearTimeout(delay)
   undo=restore
   $('[data-do=undo]').hidden=!undo
   $('span',notice).textContent=text
   if(drawer.open&&!drawer.inert)drawer.append(notice)
   notice.hidden=false
   cue(notice,[{translate:'0 18px',opacity:0,scale:'.94'},{translate:'0 -3px',opacity:1,scale:'1.01'},{translate:'0 0',scale:'1',opacity:1}])
   delay=setTimeout(()=>{if(!notice.matches(':hover,:focus-within'))notice.hidden=true},7000)
 }
 function update(text,apply){
   const before=structuredClone(db)
   apply()
   persist()
   render()
   refreshDetail()
   alertUser(text,()=>{
     db={...before,dark:db.dark,still:db.still,dye:db.dye}
     persist();render();refreshDetail();alertUser('تغییر واگرد شد')
   })
 }
 function record(k,text,kind='note'){
   db.events.unshift({deal:k,text,kind,day:today()})
 }
 function settings(){
   document.body.dataset.dye=['iris','lagoon','berry'].includes(db.dye)?db.dye:'iris'
   document.body.dataset.theme=db.dark?'dark':'light'
   document.body.dataset.still=String(db.still)
   $('.actions').innerHTML=round('theme',db.dark?'تم روشن':'تم تیره',db.dark?'sun':'moon')+
     round('bell','پیگیری‌های سررسیدشده','bell')+round('settings','تنظیمات','gear')
   $('.actions [data-do=bell]').classList.toggle('lit',!!due().length)
 }
 $('#logo').innerHTML=logo
 $('.mobileBrand').innerHTML=logo+'پود'
 $('.brand button').innerHTML=icon('panel')
 $('[data-do=dismiss]').innerHTML=icon('close')
 $('.profile').innerHTML=face(0)+'<span>'+team[0]+'<small>مدیر فروش</small></span>'+icon('gear')
 $('nav').innerHTML=Object.entries(pages).map(([key,title])=>`<button data-do="route:${key}" title="${title}" aria-label="${title}">${icon(key,22)}<span>${key==='lost'?'بایگانی':title}</span><small></small></button>`).join('')
 $('#pages').innerHTML=Object.keys(pages).map(k=>`<section id="${k}" hidden></section>`).join('')
 $('.today').innerHTML=icon('calendar',18)+date(today(),true)
 function navigation(){
   const nav=$('nav'),active=$('nav [aria-current]')
   if(active?.dataset.do!=='route:'+page){
     let shuttle=$('.shuttle',nav)
     if(!shuttle){
       shuttle=document.createElement('i')
       shuttle.className='shuttle'
       nav.append(shuttle)
     }
     const old=shuttle.getBoundingClientRect()
     shuttle.getAnimations().forEach(a=>a.cancel())
     const current=$('[data-do="route:'+page+'"]')
     current.prepend(shuttle)
     const next=shuttle.getBoundingClientRect()
     if(active)cue(shuttle,[{transform:'translate('+(old.left-next.left)+'px,'+(old.top-next.top)+'px)'},{transform:'none'}],'reveal')
   }
   for(const item of all('nav button')){
     const key=item.dataset.do.split(':')[1]
     if(page===key)item.setAttribute('aria-current','page')
     else item.removeAttribute('aria-current')
     $('small',item).textContent=key==='tasks'&&due().length?n(due().length):''
   }
   $('.actions [data-do=bell]').classList.toggle('lit',!!due().length)
   const pct=Math.round(won()*100/db.goal)
   const goal=$('.goal'),previous=goal._pct
   if(goal._total===won()&&goal._target===db.goal)return
   goal._total=won();goal._target=db.goal;goal._pct=pct
   $('.goal').innerHTML=`<span>${icon('goal')} هدف فروش</span><strong>${n(pct)}٪</strong>
     <svg class="stitch" viewBox="0 0 170 75" aria-hidden="true">
       <path d="M-4 58C63 73 91 10 48 17S32 80 102 47Q124 35 151 13" stroke="#b8a9ff" fill="none" stroke-dasharray="4 5" stroke-width="2.5" stroke-linecap="round"/>
       <g transform="rotate(52 122 31)"><rect x="104" y="8" width="36" height="46" rx="10" fill="#ff9478"/>
       <path d="M102 10h40m-40 44h40" stroke="#ffd2a7" stroke-width="8" stroke-linecap="round"/>
       <path d="m105 17 34 4-34 3 34 4-34 3 34 4-34 3 34 4-34 3" fill="none" stroke="#b63353" stroke-width="2"/></g>
     </svg><i><b style="width:${Math.min(100,pct)}%"></b></i><small>${n(won())} از ${money(db.goal)}</small>`
   if(previous!=null&&previous!==pct){
     const direction=pct>previous?1:-1
     cue($('.stitch',goal),[{rotate:'0deg'},{rotate:direction*13+'deg',translate:'0 -5px'},{rotate:'0deg',translate:'0 0'}],'reveal')
     cue($('strong',goal),[{scale:'.86'},{scale:'1.14'},{scale:'1'}],'reveal')
     cue($('b',goal),[{scale:(Math.min(previous,100)/Math.max(1,Math.min(pct,100)))+' 1'},{scale:'1 1'}],'reveal')
   }
 }
 function routes(next){
   if(!pages[next])return
   const old=page
   document.body.dataset.page=next
   page=next
   clearSearch()
   if(page==='people')owner=-1
   navigation()
   renderHead()
   flow($('#pages'),()=>{
     for(const section of all('#pages>section'))section.hidden=section.id!==page
     content()
   },{retire:true})
   if(old!==next)cue($('h1'),[{opacity:.35,translate:'12px 0'},{opacity:1,translate:'0 0'}])
   if(scrollY>0)scrollTo({top:0,behavior:reduced(document.body)?'instant':'smooth'})
 }
 function clearSearch(){
   query=''
   const input=$('am-search input')
   if(input.value){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}))}
 }
 function renderHead(){
   $('h1').textContent=pages[page]
   const group=page==='board'?`<div class="mode">${['board','list'].map((k,i)=>action('mode:'+k,'',k,'',`aria-label="${i?'فهرست':'برد'}" aria-pressed="${mode===k}"`)).join('')}</div>`:''
   const tools=page==='people'?'':`<button class="team" data-do="owners" aria-label="فیلتر کارشناس" title="فیلتر کارشناس">${owner<0?team.map((_,i)=>face(i)).join(''):face(owner)+esc(team[owner])}${icon('down',16)}</button>`
   $('.tools').innerHTML=tools+group+(page==='board'?round('sort','مرتب‌سازی','sort'):'')+
     (page==='reports'||page==='lost'?action('export','خروجی CSV','export','primary'):
     action(page==='people'?'newClient':page==='tasks'?'newTask':'newDeal',page==='people'?'مشتری جدید':page==='tasks'?'پیگیری جدید':'فرصت جدید','plus','primary'))
 }
 const blank=(t='نتیجه‌ای پیدا نشد')=>`<div class="empty">${icon('note',32)}<p>${t}</p>${query||owner>=0?action('clear','حذف فیلترها','','soft'):''}</div>`
 const avatars=i=>`<span class="owner" title="${team[i]}" aria-label="${team[i]}">${face(i)}</span>`
 const stageTag=d=>`<span class="tag s${d.stage}">${stages[d.stage]}</span>`
 function badge(task){
   if(!task)return ''
   return `<span class="time ${task.day<today()?'late':task.day===today()?'now':''}" title="${esc(task.title)}">${icon('clock',15)}${relative(task.day)}</span>`
 }
 function render(){
   navigation();renderHead();content()
 }
 // Detached rows cannot participate in flow(). Match visible records by identity
 // across fresh templates, reading all bounds before starting playback.
 function positions(root){
   if(reduced(root)||root.hidden||document.hidden)return new Map()
   const rows=all('.job,.line,.ticket,.contact,.dateTile,.folder,.barLine',root)
   const result=new Map()
   for(const node of rows){
     const b=node.getBoundingClientRect()
     if(!b.width||b.bottom<0||b.top>innerHeight)continue
     const key=node.dataset.key||node.dataset.do||node.parentElement.dataset.day||$('button',node)?.dataset.do
     result.set(key,{node,b,mark:$('.symbol',node)?.getBoundingClientRect()})
     if(result.size===40)break
   }
   return result
 }
 function content(){
   const root=$('#'+page)
   const preserve=page!=='board'||mode!=='board'||!!$('.line',root)
   const old=preserve?positions(root):null
   populate()
   if(!old?.size)return
   const reflow=[...old.values()].some(({node})=>node.matches('.line'))!==!!$('.line',root)
   for(const [key,{node,b,mark:logo}] of positions(root)){
     const prev=old.get(key)
     if(prev?.node===node)continue
     const dx=prev?prev.b.left-b.left:0,dy=prev?prev.b.top-b.top:13
     if(prev&&Math.abs(dx)+Math.abs(dy)<1)continue
     // The logo travels at its natural size while its new container settles.
     const mark=$('.symbol',node)
     if(reflow&&prev?.mark&&logo){
       cue(mark,[{translate:(prev.mark.left-logo.left)+'px '+(prev.mark.top-logo.top)+'px'},
         {translate:'0 0'}],'expand')
       cue(node,[{opacity:.56},{opacity:1}],'shift')
       continue
     }
     cue(node,[{translate:dx+'px '+dy+'px',opacity:prev?.node?.className===node.className?1:.38},
       {translate:'0 0',opacity:1}],'expand')
   }
 }
 function switchView(button,apply){
   const selector=button.closest('.mode')?'.mode':'.tabs'
   const from=$(selector+' [aria-pressed=true]').getBoundingClientRect()
   apply()
   const next=$(selector+' [aria-pressed=true]')
   next.focus({preventScroll:true})
   travel(next,from)
 }
 function travel(next,from){
   if(!next||reduced(next))return
   const end=next.getBoundingClientRect()
   if(!end.width||!end.height)return
   const pill=document.createElement('i')
   pill.className='glide'
   next.prepend(pill)
   cue(pill,[{translate:(from.left-end.left+(from.width-end.width)/2)+'px '+(from.top-end.top)+'px',scale:from.width/end.width+' 1'},
     {translate:'0 0',scale:'1 1'}],'expand')
 }
 function populate(){
   const rows=db.deals.filter(byDeal)
   $('#filters').innerHTML=query||owner>=0?action('clear',owner>=0?team[owner]+(query?' · حذف فیلترها':''):'پاک کردن جست‌وجو','close','soft'):''
   const data=rows.filter(d=>(d.stage===4)===(page==='lost'))
   const subtitle=$('#subtitle')
   if(page==='board'||page==='lost'){
     subtitle.textContent=n(data.length)+' فرصت  ·  '+money(sum(data))
     if(order==='value')data.sort((a,b)=>b.value-a.value)
     if(order==='next'){
       const pending=openTasks()
       const deadline=d=>pending.find(t=>t.deal===d.id)?.day??Infinity
       data.sort((a,b)=>deadline(a)-deadline(b))
     }
     if(page==='board'&&mode==='board')board(data)
     else if(page==='lost')archive(data)
     else $('#board').innerHTML=dealList(data)
   }else if(page==='people')people()
   else if(page==='tasks')tasks()
   else reports(data)
 }
 function dealList(rows){
   return rows.length?`<div class="paper list">${rows.map(d=>`<button class="line" data-key="${d.id}" data-do="deal:${d.id}">${mark(client(d).logo)}<span>${esc(d.title)}<small>${esc(client(d).company)}</small></span>${stageTag(d)}<b>${money(d.value)}</b>${avatars(d.owner)}${icon('arrow')}</button>`).join('')}</div>`:blank()
 }
 function cardHTML(d,next){
   const c=client(d)
   return `<div class="cardtop">${mark(c.logo)}<strong>${esc(c.company)}</strong><span class="stitches" aria-hidden="true">${[0,1,2,3].map(j=>'<i class="'+(j<=d.stage?'dyed':'')+'"></i>').join('')}</span>${round('options:'+d.id,'عملیات '+esc(c.company),'more')}</div>
     <button class="openCard" data-do="deal:${d.id}"><span>${esc(d.title)}</span><b>${n(d.value)} <small>میلیون تومان</small></b></button>
     <div class="cardfoot"><span class="handoff">${avatars(d.owner)}${d.stage===3?'<span class="sealed">'+icon('check',15)+' برنده</span>':badge(next)||'<span class="noTask">بدون پیگیری</span>'}</span>
     ${round('advance:'+d.id,d.stage===3?'نمایش قرارداد':'انتقال به '+stages[d.stage+1],d.stage===3?'note':'arrow')}</div>`
 }
 const colors=['#6350e9','#f18039','#dc5998','#12997b']
 function warp(){
   return `<svg class="warp" viewBox="0 0 1000 86" preserveAspectRatio="none" aria-hidden="true"><defs>
     <linearGradient id="dyestuff-${page}"><stop stop-color="#079e8a"/><stop offset=".17" stop-color="#45bfa2"/><stop offset=".31" stop-color="#df549e"/><stop offset=".45" stop-color="#ed6e99"/><stop offset=".59" stop-color="#fa8831"/><stop offset=".71" stop-color="#ffad57"/><stop offset=".84" stop-color="#8562ff"/><stop offset="1" stop-color="#493ee4"/></linearGradient></defs>
     ${Array.from({length:20},(_,i)=>`<path stroke="url(#dyestuff-${page})" stroke-width="${i%5===0?2.8:1.55}" opacity="${.54+i*.022}" fill="none"/>`).join('')}</svg>`
 }
 let ink,weights=[0,0,0,0]
 function weave(values){
   const svg=$('#'+page+' .warp')
   const paths=all('path',svg)
   const old=weights.slice(),peak=Math.max(1,...values)
   const dest=values.slice().reverse().map(v=>Math.sqrt(v/peak))
   if(svg===ink?.svg&&dest.every((x,i)=>x===ink.dest[i]))return
   ink?.controller.abort()
   const controller=new AbortController()
   let bend=0,slot=-1
   const paint=()=>{
     paths.forEach((path,i)=>{
       const f=(i-9.5)/9.5
       let d='M0 '+(44+f*9)
       weights.forEach((weight,k)=>{
         const x=250*k,sign=k%2?-1:1
         const y=43+(k===slot?bend*(1-f*f*.55):0)+sign*(f*(8+22*weight)+Math.sin(f*3.14)*6)
         d+=' C'+(x+58)+' '+(42-sign*(f*25+17))+' '+(x+78)+' '+y+' '+(x+125)+' '+y
         d+=' S'+(x+205)+' '+(45+sign*(f*36+19))+' '+(x+250)+' '+(44-sign*f*9)
       })
       path.setAttribute('d',d)
     })
   }
   const motion=AMDesignPro.spring(svg,controller.signal,t=>{
     weights=dest.map((v,i)=>old[i]+(v-old[i])*t)
     paint()
   },0,16,.82)
   const thread=AMDesignPro.spring(svg,controller.signal,v=>{bend=v;paint()},0,22,.58)
   const pluck=(index,force=125)=>{
     if(reduced(svg))return
     slot=3-index
     thread.to(0,force)
   }
   ink={controller,svg,dest,pluck}
   paint();motion.to(1)
   svg.onpointermove=e=>{
     if(reduced(svg))return
     const rect=svg.getBoundingClientRect()
     const next=Math.min(3,Math.max(0,Math.floor(4*(e.clientX-rect.left)/rect.width)))
     if(next!==slot)pluck(3-next,175)
     thread.to(15*((e.clientY-rect.top)/rect.height-.5))
   }
   svg.onpointerleave=()=>thread.to(0)
 }
 // Pluck the corresponding bundle once when crossing a column boundary.
 $('#pages').addEventListener('pointerover',event=>{
   const lane=event.target.closest('.lane,.stage,[data-do^="inspect:"]')
   if(!lane||lane.contains(event.relatedTarget))return
   const index=lane.matches('.lane')?lane.dataset.lane:lane.matches('.stage')?
     all('.stage').indexOf(lane):lane.dataset.do.split(':')[1]
   ink?.pluck(+index)
 })
 function board(data){
   const root=$('#board')
   const fresh=!$('.lanes',root)
   if(fresh)root.innerHTML=`<div class="stageHeads">${stages.slice(0,4).map((s,i)=>`<div class="stage s${i}">${flowers[i]}<button data-do="lane:${i}"><i></i>${s}<small></small></button>${round('newDeal:'+i,'افزودن در '+s,'plus')}<span></span></div>`).join('')}</div>
     ${warp()}<div class="lanes">${colors.map((c,i)=>`<section class="lane s${i}" data-lane="${i}" aria-label="${stages[i]}"></section>`).join('')}</div>`
   root.dataset.mobile=mobileLane
   const grouped=colors.map((_,i)=>data.filter(d=>d.stage===i))
   const lanes=all('.lane',root),heads=all('.stage',root)
   const current=new Map(all('.ticket',root).map(el=>[el.dataset.key,el]))
   const pending=openTasks()
   const updateCards=()=>{
     grouped.forEach((list,i)=>{
       const lane=lanes[i],head=heads[i]
       lane.classList.toggle('chosen',i===mobileLane)
       head.classList.toggle('chosen',i===mobileLane)
       $('small',head).textContent=n(list.length)
       $('span',head).textContent=money(sum(list))
       list.forEach((d,index)=>{
         const el=current.get(d.id)||document.createElement('article')
         current.delete(d.id)
         el.style.translate=''
         el.className='ticket'
         el.dataset.key=d.id
         const html=cardHTML(d,pending.find(t=>t.deal===d.id))
         if(el._html!==html){el.innerHTML=html;el._html=html}
         if(lane.children[index]!==el)lane.insertBefore(el,lane.children[index]||null)
       })
       if(!list.length)lane.dataset.empty=query||owner>=0?'بدون نتیجه':'فرصت را اینجا رها کنید'
     })
     current.forEach(node=>node.remove())
   }
   if(fresh)updateCards()
   else flow($('.lanes'),updateCards,{items:()=>all('.ticket',root)})
   weave(grouped.map(sum))
 }


 function archive(rows){
   $('#lost').innerHTML=rows.length?`<div class="folders">${rows.map(d=>`<article class="folder s4">
    <button data-do="deal:${d.id}">${mark(client(d).logo)}<span>${esc(client(d).company)}<small>${esc(d.title)}</small></span>${icon('arrow')}</button>
    <div class="row">${money(d.value)}${action('recover:'+d.id,'بازگشت به گفت‌وگو','undo','soft')}</div>
   </article>`).join('')}</div>`:blank('فرصتی در بایگانی نیست')
 }
 function swatch(deals){
   const values=colors.map((_,i)=>sum(deals.filter(d=>d.stage===i)))
   const total=sum(deals)
   const label=values.map((v,i)=>v?stages[i]+' '+money(v):'').filter(Boolean).join('، ')
   return `<span class="swatch" role="img" aria-label="${label||'بدون فرصت فعال'}" title="${label}">${values.map((v,i)=>v?`<i class="s${i}" style="flex:${v/total}"></i>`:'').join('')}</span>`
 }
 function people(){
   const list=db.customers.filter(matchCustomer)
   $('#subtitle').textContent=n(list.length)+' مشتری'
   $('#people').innerHTML=list.length?`<div class="people">${list.map(c=>{
     const ds=db.deals.filter(d=>d.client===c.id&&d.stage!==4)
     const stage=ds.length?Math.max(...ds.map(d=>d.stage)):4
     return `<button class="contact s${stage}" data-do="client:${c.id}">${swatch(ds)}${mark(c.logo)}<span>${esc(c.company)}<small>${esc(c.name)}</small></span>
     <bdi dir="ltr">${esc(c.phone||'—')}</bdi><span class="ledger">${n(ds.length)} فرصت<small>${money(sum(ds))}</small></span>${icon('arrow')}</button>`
   }).join('')}</div>`:blank()
 }
 function taskLine(t){
   const d=deal(t.deal)
   return `<div class="job s${d.stage} ${t.done?'finished':''}" data-key="${t.id}"><input type="checkbox" aria-label="${esc(t.title)}" data-task="${t.id}" ${t.done?'checked':''}>
   <button data-do="deal:${d.id}">${mark(client(d).logo)}<span>${esc(t.title)}<small>${esc(client(d).company)} · ${esc(d.title)}</small></span></button>
   ${badge(t)}${round('editTask:'+t.id,'ویرایش پیگیری','edit')}</div>`
 }
 function tasks(){
   const list=db.tasks.filter(t=>{
     const d=deal(t.deal)
     return owns(d)&&(match(t.title)||byDeal(d))&&(taskScope==='done'?t.done:!t.done&&(taskScope!=='due'||t.day<=today()))
   }).sort((a,b)=>a.day-b.day)
   $('#subtitle').textContent=n(list.length)+' پیگیری'
   const dates=[...new Set(list.map(t=>t.day))]
   const dayNames=new Intl.DateTimeFormat('fa-IR',{weekday:'long',timeZone:'UTC'})
   $('#tasks').innerHTML=`<div class="tabs">${['open','due','done'].map((s,i)=>action('scope:'+s,['در انتظار','تا امروز','انجام‌شده'][i],'','',`aria-pressed="${taskScope===s}"`)).join('')}</div>`+
   (list.length?dates.map(d=>`<div class="agenda" data-day="${d}"><div class="dateTile s${d<today()?2:d===today()?1:0}"><strong>${n(+jalali(d).slice(-2))}</strong><span>${Math.abs(d-today())<=1?relative(d):dayNames.format(d*dayMs)}<small>${date(d)}</small></span></div><div class="paper">${list.filter(t=>t.day===d).map(taskLine).join('')}</div></div>`).join(''):blank('پیگیری‌ای در این بخش نیست'))
 }
 function reports(rows){
   const closed=rows.filter(d=>d.stage===3),lost=db.deals.filter(d=>d.stage===4&&byDeal(d))
   $('#subtitle').textContent='بر اساس همهٔ فرصت‌های ثبت‌شده در فیلتر فعلی'
   const count=closed.length+lost.length
   const rate=count?Math.round(100*closed.length/count):0
   const percent=count?n(rate)+'٪':'—'
   const bars=(labels,get,command)=>{
     const values=labels.map((_,i)=>sum(get(i)))
     return labels.map((name,i)=>`<button data-do="${command}:${i}" class="barLine s${i}"><span>${command==='seller'?face(i):''}${name}</span>
       <i><b style="width:${100*values[i]/Math.max(1,...values)}%"></b></i><strong>${n(values[i])}</strong></button>`).join('')
   }
   $('#reports').innerHTML=`<section class="paper report"><div class="stats"><div class="s3">${flowers[3]}ارزش قراردادهای موفق<strong>${money(sum(closed))}</strong></div><div class="s0">${flowers[0]}فروش در جریان<strong>${money(sum(rows)-sum(closed))}</strong></div><div class="s2">نرخ برد پرونده‌های بسته<strong>${percent}</strong><svg class="rate" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="32"/><circle cx="40" cy="40" r="32" pathLength="100" stroke-dasharray="${rate} 100" opacity="${rate?1:0}"/></svg></div></div>
    ${warp()}<div class="plots"><div><h2>ارزش هر مرحله</h2>${bars(stages.slice(0,4),i=>rows.filter(d=>d.stage===i),'inspect')}</div>
    <div><h2>قرارداد موفق به تفکیک کارشناس</h2>${bars(team,i=>closed.filter(d=>d.owner===i),'seller')}</div></div>
    <small>مبالغ به میلیون تومان است. برای مشاهدهٔ فرصت‌ها، یک ردیف را انتخاب کنید.</small></section><div id="drill"></div>`
   weave(colors.map((_,i)=>sum(rows.filter(d=>d.stage===i))))
 }
 function refreshDetail(){
   if(!drawer.open||!detail)return
   const [kind,k]=detail
   if(kind==='deal'&&!deal(k)||kind==='client'&&!lookup(db.customers,k))return close(drawer)
   const draft=$('#log')?.elements
   panel(kind,k,draft&&{note:draft.note.value,kind:draft.kind.value})
 }
 function panel(kind,k,draft){
   detail=[kind,k]
   const area=$('.panel',drawer)
   const selected=$('.choices [aria-pressed=true]',area)
   const from=selected?.dataset.do.startsWith('move:'+k+':')?selected.getBoundingClientRect():null
   drawer.dataset.kind=kind
   drawer.className='s'+(kind==='deal'?deal(k).stage:({client:2,bell:1,settings:0})[kind]??0)
   const d=deal(k),c=kind==='client'?lookup(db.customers,k):d&&client(d)
   const title={deal:'پروندهٔ فرصت',client:'پروندهٔ مشتری',bell:'پیگیری‌های تا امروز',settings:'تنظیمات پود'}[kind]
   const head=`<div class="row panelHead"><h2 id="panelTitle">${title}</h2>${round('close','بستن','close')}</div>`
   let body=''
   if(kind==='deal'){
     const history=db.events.filter(e=>e.deal===k)
     body=`<div class="identity">${mark(c.logo)}<div><h2>${esc(d.title)}</h2><button data-do="client:${c.id}">${esc(c.company)} · ${esc(c.name)} ${icon('arrow',15)}</button></div></div>
       <div class="row"><strong class="amount">${money(d.value)}</strong><span class="who">${avatars(d.owner)}${team[d.owner]}</span></div>
       <div class="choices">${stages.map((s,i)=>action('move:'+k+':'+i,s,'','tag s'+i,`aria-pressed="${i===d.stage}"`)).join('')}</div>
       <div class="row">${action('editDeal:'+k,'ویرایش','edit','soft')}${round('deleteDeal:'+k,'حذف فرصت','trash')}</div>
       <div class="row"><h3>پیگیری‌ها</h3>${action('newTask:'+k,'پیگیری جدید','plus','link')}</div>
       ${db.tasks.filter(t=>t.deal===k).sort((a,b)=>a.day-b.day).map(taskLine).join('')||'<small>هنوز پیگیری ثبت نشده است.</small>'}
       <h3>تاریخچهٔ ارتباط</h3><form id="log"><textarea required name="note" maxlength="1000" placeholder="جزئیات تماس، جلسه یا یادداشت…" aria-label="یادداشت"></textarea>
       <div class="row">${select('kind','نوع فعالیت',[['note','یادداشت'],['phone','تماس'],['calendar','جلسه']],'note')}<button class="primary">ثبت فعالیت</button></div></form>
       <div class="history">${history.map(e=>`<div>${icon(e.kind==='new'?'plus':e.kind)}<span>${esc(e.text)}<small>${date(e.day)}</small></span></div>`).join('')}</div>`
   }else if(kind==='client'){
     body=`<div class="identity">${mark(c.logo)}<div><h2>${esc(c.company)}</h2>${esc(c.name)}</div></div>
       <p class="who">${icon('phone')}<bdi dir="ltr">${esc(c.phone||'—')}</bdi></p><p class="who">${icon('mail')}<bdi dir="ltr">${esc(c.email||'—')}</bdi></p>
       <div class="row">${action('editClient:'+k,'ویرایش','edit','soft')}${round('deleteClient:'+k,'حذف مشتری','trash')}</div>
       <div class="row"><h3>فرصت‌های مشتری</h3>${action('forClient:'+k,'فرصت جدید','plus','link')}</div>
       ${db.deals.filter(r=>r.client===k).map(r=>`<button class="related" data-do="deal:${r.id}"><span>${esc(r.title)}<small>${money(r.value)}</small></span>${stageTag(r)}</button>`).join('')||'<small>هنوز فرصتی ثبت نشده است.</small>'}`
   }else if(kind==='bell')body=due().map(taskLine).join('')||blank('پیگیری عقب‌افتاده ندارید')
   else body=`<div class="identity">${face(0)} <span>${team[0]}<small>استودیو فرم · مدیر فروش</small></span></div>
    <fieldset class="dyes"><legend>رنگ زمینه و شیشه</legend>${['iris','lagoon','berry'].map((s,i)=>action('dye:'+s,['زنبق','دریا','تمشک'][i],document.body.dataset.dye===s?'check':'','',`aria-pressed="${document.body.dataset.dye===s}"`)).join('')}</fieldset>
    <am-switch id="dark" label="تم تیره" ${db.dark?'checked':''}></am-switch>
    <am-switch id="still" label="کاهش حرکت" ${db.still?'checked':''}></am-switch>
    <div class="setting">${action('goal','تنظیم هدف فروش','goal')}${action('export','خروجی فرصت‌ها','export')}${action('reset','بازنشانی داده‌های آزمایشی','undo')}</div>
    <p>این نسخهٔ نمایشی روی همین مرورگر ذخیره می‌شود. فقط اطلاعات ساختگی وارد کنید.</p>`
   const y=drawer.scrollTop
   area.innerHTML=head+body
   $('.identity',area)?.insertAdjacentHTML('beforeend',flowers[Number(drawer.className.slice(1))])
   if(!drawer.open)show(drawer)
   else{
     drawer.scrollTop=y
     cue(area,[{opacity:.5,translate:'-12px 0'},{opacity:1,translate:'0 0'}],'shift')
   }
   if(from)travel($('.choices [aria-pressed=true]',area),from)
   if(draft&&$('#log')){
     $('#log').elements.note.value=draft.note
     $('#log').elements.kind.value=draft.kind
   }
   enhance(area)
   const log=$('#log')
   if(log)log.onsubmit=e=>{
     e.preventDefault()
     const text=log.elements.note.value.trim()
     if(text){
       log.elements.note.value=''
       update('فعالیت ثبت شد',()=>record(k,text,log.elements.kind.value))
     }
   }
   if(kind==='settings'){
     $('#dark').addEventListener('am-change',()=>theme($('#dark button')))
     $('#still').addEventListener('am-change',e=>{db.still=e.detail.checked;settings();persist()})
   }
 }
 function show(box){
   if(box.open)return
   box.inert=false
   box.showModal()
   if(box===editor&&origin){
     const b=box.getBoundingClientRect()
     box.style.transformOrigin=Math.max(0,Math.min(b.width,origin.x-b.left))+'px '+Math.max(0,Math.min(b.height,origin.y-b.top))+'px'
   }
   cue(box,[{opacity:0,translate:box===drawer?'-75% 0':'0 28px',scale:box===drawer?'1':'.86'},
     {opacity:1,translate:'0 0',scale:'1'}],'reveal')
 }
 function close(box){
   if(!box.open||box.inert)return
   box.inert=true
   const end=()=>{
     box.close()
     box.inert=false
     if(box===drawer){detail=null;document.body.append(notice)}
     $('.panel',box).replaceChildren()
   }
   const exit=cue(box,[{opacity:1,translate:'0 0'},{opacity:0,translate:box===drawer?'-35% 0':'0 16px'}],'confirm')
   if(exit)exit.finished.then(end,end)
   else end()
 }
 for(const box of [drawer,editor]){
   box.oncancel=e=>{e.preventDefault();close(box)}
   box.onclick=e=>{
     if(e.target!==box)return
     const b=box.getBoundingClientRect()
     if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close(box)
   }
 }
 function select(name,label,items,val){
   return `<label>${label}<select name="${name}" aria-label="${label}">${items.map(([k,v])=>`<option value="${k}" ${k===val?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
 }
 function enhance(root){all('select',root).forEach(s=>AMMenu.enhance(s))}
 const field=(k,label,value='',opts='required')=>`<label>${label}<input name="${k}" value="${esc(value)}" maxlength="90" ${opts}></label>`
 function form(title,body,save,submit='ذخیره'){
   $('.panel',editor).innerHTML=`<div class="row"><h2 id="formTitle">${title}</h2>${round('close','بستن','close')}</div>
   <form id="edit">${body}<small role="alert"></small><div class="row">${action('close','انصراف','','soft')}<button class="primary">${icon('check')}${submit}</button></div></form>`
   show(editor)
   const f=$('#edit')
   enhance(f)
   const error=$('[role=alert]',f)
   f.onsubmit=e=>{
     e.preventDefault()
     const values=Object.fromEntries(new FormData(f))
     for(const key in values)values[key]=values[key].trim()
     for(const node of all('[required]',f))if(!values[node.name]){error.textContent='همهٔ فیلدهای ضروری را پر کنید.';node.focus();return}
     const message=save(values)
     if(message){error.textContent=message;return}
     close(editor)
   }
 }
 const choices=arr=>arr.map((v,i)=>[i,v])
 const amount=v=>Number(digits(v).replace(/[,٬]/g,''))
 function dealForm(existing,stage=0,customer){
   const d=existing||{stage,client:customer||db.customers[0]?.id,owner:Math.max(0,owner)}
   const items=db.customers.map(c=>[c.id,c.company])
   items.push(['new','+ مشتری جدید'])
   form(existing?'ویرایش فرصت':'فرصت جدید',field('title','عنوان فرصت',d.title)+select('client','مشتری',items,d.client)+
     '<div id="inlineClient">'+field('company','نام شرکت','','')+field('name','نام مخاطب','','')+'</div>'+
     field('value','ارزش قرارداد (میلیون تومان)',d.value,'required inputmode="numeric"')+
     select('stage','مرحله',choices(stages),d.stage)+select('owner','کارشناس',choices(team),d.owner),v=>{
       const value=amount(v.value)
       if(!Number.isSafeInteger(value)||value<1||value>999999999)return 'مبلغ را به عدد صحیح مثبت وارد کنید.'
       if(v.client==='new'&&(!v.company||!v.name))return 'نام شرکت و مخاطب را وارد کنید.'
       update(existing?'فرصت ویرایش شد':'فرصت ثبت شد',()=>{
         if(v.client==='new'){
           v.client=id()
           db.customers.push({id:v.client,name:v.name,company:v.company,logo:db.customers.length,phone:'',email:''})
         }
         const item={id:existing?.id||id(),title:v.title,client:v.client,value,stage:+v.stage,owner:+v.owner}
         if(existing)Object.assign(existing,item)
         else db.deals.unshift(item)
         record(item.id,(existing?'ویرایش':'ثبت')+' فرصت در '+stages[item.stage],'edit')
         if(item.stage!==4)mobileLane=item.stage
       })
     })
   const sel=$('#edit select[name=client]')
   const toggle=()=>$('#inlineClient').hidden=sel.value!=='new'
   sel.onchange=toggle;toggle()
 }
 function clientForm(c){
   form(c?'ویرایش مشتری':'مشتری جدید',field('company','نام شرکت',c?.company)+field('name','نام مخاطب',c?.name)+
     field('phone','تلفن',c?.phone,'dir="ltr" type="tel"')+field('email','ایمیل',c?.email,'dir="ltr" type="email"'),v=>{
       update('مشتری ذخیره شد',()=>{
         if(c)Object.assign(c,v)
         else db.customers.unshift({...v,id:id(),logo:db.customers.length})
       })
     })
 }
 function taskForm(t,k){
   if(!db.deals.length){dealForm();return}
   let day=t?.day??today()
   form(t?'ویرایش پیگیری':'پیگیری جدید',field('title','شرح پیگیری',t?.title)+
     select('deal','فرصت فروش',db.deals.map(d=>[d.id,client(d).company+' · '+d.title]),t?.deal||k)+
     `<div>موعد پیگیری<am-date-picker value="${jalali(day)}"></am-date-picker></div>`+
     (t?action('deleteTask:'+t.id,'حذف پیگیری','trash','danger'):''),v=>{
       update('پیگیری ذخیره شد',()=>{
         const item={day,title:v.title,deal:v.deal}
         if(t)Object.assign(t,item)
         else db.tasks.unshift({...item,id:id(),done:false})
         record(v.deal,'پیگیری «'+v.title+'» برای '+date(day),'calendar')
       })
     })
   $('am-date-picker',editor).addEventListener('am-change',e=>{day=Date.parse(e.detail.iso)/dayMs})
 }


 function theme(button){
   AMDesignPro.revealTheme(button,()=>{
     db.dark=!db.dark;settings();persist()
   })
 }
 function changeStage(k,index){
   const d=deal(k)
   if(!d||d.stage===index)return
   const from=d.stage
   update('انتقال به «'+stages[index]+'»',()=>{
     d.stage=index
     if(index<4)mobileLane=index
     record(k,stages[from]+' ← '+stages[index],'move')
   })
   const el=all('.ticket').find(el=>el.dataset.key===k)
   if(!el)return
   if(page==='board'&&mode==='board'&&index<4)ink?.pluck(index,260)
   const seam=all('.dyed',el).at(-1)
   cue(seam,[{scale:'1 .12',rotate:'-20deg'},{scale:'1 1.5',rotate:'36deg'},{scale:'1',rotate:'23deg'}],'reveal')
   cue($('.symbol',el),[{rotate:'-16deg',scale:'.78'},{rotate:'6deg',scale:'1.18'},{rotate:'0deg',scale:'1'}],'reveal')
   if(index===3){
     cue($('.sealed',el),[{opacity:0,scale:'2.4',rotate:'-18deg'},{opacity:1,scale:'.88',rotate:'4deg',offset:.67},{opacity:1,scale:'1',rotate:'0deg'}],'reveal')
   }
 }
 function popup(anchor,html){
   if(pop.matches(':popover-open'))pop.hidePopover()
   pop.className=anchor.closest('.lane')?.classList[1]||'s0'
   pop.innerHTML=html
   pop.showPopover()
   const b=anchor.getBoundingClientRect()
   pop.style.left=Math.max(10,Math.min(innerWidth-pop.offsetWidth-10,b.left+b.width/2-pop.offsetWidth/2))+'px'
   const up=b.bottom+pop.offsetHeight>innerHeight-10
   pop.style.top=Math.max(10,up?b.top-pop.offsetHeight-7:b.bottom+7)+'px'
   pop.style.transformOrigin=up?'bottom':'top'
   $('button',pop).focus({preventScroll:true})
   cue(pop,[{scale:'.91 .68',opacity:0},{scale:'1',opacity:1}],'shift')
 }
 pop.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp'].includes(e.key))return
   e.preventDefault()
   const items=all('button',pop)
   items[(items.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()
 }
 function confirmChange(label,text,fn){
   form(label,'<p>'+text+'</p>',()=>{update(label,fn)},'تأیید')
 }
 function download(){
   const rows=[['مشتری','فرصت','میلیون تومان','وضعیت','کارشناس']]
   const items=drawer.open?db.deals:db.deals.filter(byDeal).filter(d=>page==='reports'||(d.stage===4)===(page==='lost'))
   for(const d of items)rows.push([client(d).company,d.title,d.value,stages[d.stage],team[d.owner]])
   const data=rows.map(row=>row.map(x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv;charset=utf-8'}))
   a.download='Pood-'+jalali(today())+'.csv'
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 let origin
 function handle(btn){
   const rect=btn.getBoundingClientRect()
   origin={x:rect.left+rect.width/2,y:rect.top+rect.height/2}
   const [act,k,i]=btn.dataset.do.split(':')
   const d=deal(k),c=lookup(db.customers,k)
   if(pop.contains(btn))pop.hidePopover()
   switch(act){
     case 'route': routes(k);break
     case 'dye':{
       const from=$('.dyes [aria-pressed=true]').getBoundingClientRect()
       $('.dyes .glide')?.remove()
       db.dye=k;settings();persist()
       all('.dyes button').forEach(b=>{
         b.setAttribute('aria-pressed',String(b===btn))
         $('svg',b)?.remove()
       })
       btn.insertAdjacentHTML('afterbegin',icon('check'))
       travel(btn,from)
       cue($('svg',btn),[{scale:'.45',rotate:'-40deg'},{scale:'1.2',rotate:'6deg'},{scale:'1',rotate:'0deg'}])
       break
     }
     case 'theme': theme(btn);break
     case 'collapse':btn.setAttribute('aria-expanded',String(!document.body.classList.toggle('compact')));break
     case 'clear':owner=-1;clearSearch();render();break
     case 'lane':
       mobileLane=+k;content()
       cue($('.lane.chosen'),[{translate:'0 8px',opacity:.4},{translate:'0 0',opacity:1}],'shift')
       if(!matchMedia('(max-width:700px)').matches)$('.lane.chosen .openCard')?.focus({preventScroll:true})
       break
     case 'owners':popup(btn,[-1,0,1,2,3].map(j=>`<button data-do="owner:${j}" aria-pressed="${j===owner}">${j<0?icon('people')+'همهٔ تیم':face(j)+team[j]}</button>`).join(''));break
     case 'owner':owner=+k;render();break
     case 'sort':popup(btn,['custom','value','next'].map((key,a)=>action('order:'+key,['ترتیب ثبت','بیشترین ارزش','نزدیک‌ترین پیگیری'][a],'','',`aria-pressed="${key===order}"`)).join(''));break
     case 'order':order=k;content();break
     case 'scope':switchView(btn,()=>{taskScope=k;content()});break
     case 'mode':switchView(btn,()=>{mode=k;render()});break
     case 'deal':case 'client':case 'bell':case 'settings':panel(act,k);break
     case 'newDeal':dealForm(null,Number(k||0));break
     case 'forClient':dealForm(null,0,k);break
     case 'editDeal':dealForm(d);break
     case 'newClient':clientForm();break
     case 'editClient':clientForm(c);break
     case 'newTask':taskForm(null,k);break
     case 'editTask':taskForm(lookup(db.tasks,k));break
     case 'deleteDeal':confirmChange('حذف فرصت','فرصت و پیگیری‌های آن حذف شوند؟',()=>{
       db.deals=db.deals.filter(r=>r!==d)
       for(const key of ['events','tasks'])db[key]=db[key].filter(t=>t.deal!==k)
     });break
     case 'deleteClient':
       if(db.deals.some(x=>x.client===k))form('مشتری دارای پرونده','<p>ابتدا فرصت‌های این مشتری را حذف کنید یا به مشتری دیگری انتقال دهید.</p>',()=>{},'متوجه شدم')
       else confirmChange('حذف مشتری','مشتری از دفتر حذف شود؟',()=>db.customers=db.customers.filter(x=>x!==c))
       break
     case 'deleteTask':confirmChange('حذف پیگیری','پیگیری حذف شود؟',()=>db.tasks=db.tasks.filter(x=>x.id!==k));break
     case 'options':popup(btn,action('deal:'+k,'پرونده','note')+action('editDeal:'+k,'ویرایش','edit')+action('newTask:'+k,'پیگیری جدید','plus')+
       '<hr>'+stages.map((s,i)=>action('move:'+k+':'+i,s,d.stage===i?'check':'move','s'+i,`aria-pressed="${d.stage===i}"`)).join(''));break
     case 'recover':changeStage(k,1);break
     case 'move':changeStage(k,+i);break
     case 'advance':if(d.stage===3)panel('deal',k);else changeStage(k,d.stage+1);break
     case 'goal':form('هدف فروش تیم',field('goal','هدف کل (میلیون تومان)',db.goal,'required inputmode="numeric"'),v=>{
       const goal=amount(v.goal)
       if(!Number.isSafeInteger(goal)||goal<1)return 'عدد مثبت وارد کنید.'
       update('هدف تغییر کرد',()=>db.goal=goal)
     });break
     case 'close':close(btn.closest('dialog'));break
     case 'dismiss':notice.hidden=true;break
     case 'undo':undo?.();break
     case 'export':download();break
     case 'inspect':case 'seller':{
       const selection=db.deals.filter(x=>byDeal(x)&&(act==='seller'?x.owner===+k&&x.stage===3:x.stage===+k))
       all('.barLine').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
       $('#drill').innerHTML='<h3>'+(act==='seller'?team[k]:stages[k])+'</h3>'+dealList(selection)
       cue($('#drill'),[{translate:'0 -12px',opacity:.25},{translate:'0 0',opacity:1}])
       $('#drill').scrollIntoView({block:'nearest',behavior:reduced(document.body)?'instant':'smooth'})
       break
     }
     case 'reset':confirmChange('بازنشانی داده‌ها','همهٔ تغییرات محلی با داده‌های نمونه جایگزین شوند؟',()=>{
       db={...Pood.fixture(),dark:db.dark,still:db.still,dye:db.dye}
       owner=-1;taskScope='open';clearSearch()
     });break
   }
 }
 document.addEventListener('click',e=>{
   const btn=e.target.closest('[data-do]')
   if(btn){handle(btn);return}
   const ticket=e.target.closest('.ticket')
   if(ticket)panel('deal',ticket.dataset.key)
 })
 document.addEventListener('change',e=>{
   if(!e.target.dataset.task)return
   const t=lookup(db.tasks,e.target.dataset.task)
   if(!t)return
   const checked=e.target.checked
   const row=e.target.closest('.job')
   if(!row||row.inert)return
   row.inert=true
   const finish=()=>{
     if(!db.tasks.includes(t))return
     update(checked?'انجام پیگیری ثبت شد':'پیگیری باز شد',()=>{
       t.done=checked
       record(t.deal,(checked?'انجام شد: ':'باز شد: ')+t.title,'check')
     })
   }
   const effect=cue(row,[{opacity:1},{opacity:1,offset:.62,translate:'2px 0'},{opacity:.26,translate:'-16px 0'}],'expand')
   if(effect)effect.finished.then(finish,finish)
   else finish()
 })
 $('am-search').addEventListener('am-query',e=>{
   query=norm(e.detail.query);content()
 })
 document.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'&&!document.querySelector('dialog[open]')){
     e.preventDefault();$('am-search input').focus();$('am-search input').select()
   }
 })
 // A drag is a preview. Only releasing over a stage commits a move.
 let drag,skip=false
 const boardRoot=$('#board')
 boardRoot.addEventListener('pointerdown',e=>{
   const el=e.target.closest('.ticket')
   if(!el||e.button!==0||!e.isPrimary||e.target.closest('.round')||e.pointerType==='touch'||drag)return
   const b=el.getBoundingClientRect()
   drag={el,pointer:e.pointerId,x:e.clientX,y:e.clientY,b}
 })
 function cancelDrag(target){
   if(!drag)return
   const {el,ghost,pointer}=drag
   drag=null
   if(!ghost)return
   if(el.hasPointerCapture(pointer))el.releasePointerCapture(pointer)
   // Hand the pointer's last position to flow before it measures the real card.
   const here=ghost.getBoundingClientRect(),home=el.getBoundingClientRect()
   const delta=(here.left-home.left)+'px '+(here.top-home.top)+'px'
   ghost.remove()
   el.classList.remove('picked')
   all('.drop').forEach(el=>el.classList.remove('drop'))
   skip=true;setTimeout(()=>skip=false,0)
   if(target!=null&&deal(el.dataset.key)?.stage!==target){
     el.style.translate=delta
     changeStage(el.dataset.key,target)
   }else cue(el,[{translate:delta},{translate:'0 0'}],'reveal')
 }
 window.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.pointer)return
   const {el,x,y,b}=drag
   const dx=e.clientX-x,dy=e.clientY-y
   if(!drag.ghost){
     if(Math.hypot(dx,dy)<6)return
     el.setPointerCapture(e.pointerId)
     const copy=el.cloneNode(true)
     copy.inert=true;copy.classList.add('ghost')
     Object.assign(copy.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px'})
     document.body.append(copy)
     drag.ghost=copy;el.classList.add('picked')
   }
   drag.ghost.style.transform='translate('+dx+'px,'+dy+'px) rotate('+(reduced(el)?0:Math.max(-4,Math.min(4,dx/30)))+'deg)'
   const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('.lane,.stage')
   const lane=over?.matches('.stage')?all('.lane')[all('.stage').indexOf(over)]:over
   if(lane!==drag.lane){
     drag.lane?.classList.remove('drop')
     lane?.classList.add('drop');drag.lane=lane
     if(lane)ink?.pluck(+lane.dataset.lane,220)
   }
 })
 window.addEventListener('pointerup',e=>{if(drag?.pointer===e.pointerId)cancelDrag(drag.lane?Number(drag.lane.dataset.lane):null)})
 window.addEventListener('pointercancel',()=>cancelDrag())
 window.addEventListener('blur',()=>cancelDrag())
 window.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag()})
 window.addEventListener('click',e=>{if(skip){e.preventDefault();e.stopImmediatePropagation()}},true)
 settings()
 routes('board')
})()
