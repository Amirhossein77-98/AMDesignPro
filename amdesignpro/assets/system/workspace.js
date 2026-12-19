(() => {
 const {define,number,reduced,cue,carry}=AMDesignPro
 const el=(tag,text)=>{
   const node=document.createElement(tag)
   if(text!=null)node.textContent=text
   if(tag==='button')node.type='button'
   return node
 }
 const words=(host,key,fallback)=> (host.getAttribute(key)||fallback).split('|')
 const glyphs={
   open:'M5 5h7M5 5v7m14 7h-7m7 0v-7M5 5l14 14',
   close:'M6 6l12 12M6 18L18 6', next:'M15 5l-7 7 7 7',prev:'M9 5l7 7-7 7',
   calendar:'M4 6q0-2 2-2h12q2 0 2 2v12q0 2-2 2H6q-2 0-2-2zM8 2v5m8-5v5M4 10h16M8 14h2m4 0h2m-8 3h2',
   check:'M4 12l5 5L20 6',menu:'M4 6h16M4 12h10M4 18h16',
   inbox:'M3 13l3-9h12l3 9v6H3zM3 13h5l2 3h4l2-3h5',
   star:'M12 3l3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1z',
   clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
   folder:'M3 8V5h7l3 3h8v12H3zM3 11h18',
   eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
   undo:'M3 10l5-5M3 10l5 5M4 10h10a6 6 0 0 1 6 6v2'
 }
 const icon=k=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path pathLength="1" d="${glyphs[k]}"/></svg>`
 const closeBtn=`<button class="aw-close" aria-label="بستن">${icon('close')}</button>`
 // The marker is local, non-interactive and contains no record content.
 function marker(parent){
   const dot=el('i')
   dot.className='as-carry'
   dot.setAttribute('aria-hidden','true')
   parent.classList.add('as-anchor')
   parent.append(dot)
   return dot
 }
 function guide(surface,item){
   surface.style.setProperty('--guide-y',(item.offsetTop+item.offsetHeight/2-10)+'px')
 }
 // Native modal semantics, with a spring whose origin is the actual opener.
 function layer({host,$,on,signal},before=()=>{}){
   const trigger=$('.aw-launch'),box=$('dialog')
   let opened=false
   const motion=AMDesignPro.spring(host,signal,(x,v)=>{
     const t=Math.min(1,Math.max(0,x))
     box.style.transform='scale('+(.84+.16*x)+','+(.75+.25*x)+')'
     box.style.opacity=String(Math.min(1,t*2.6))
     box.style.setProperty('--shade',t)
     if(!opened&&!x&&!v&&box.open){box.close();box.inert=false;trigger.focus({preventScroll:true})}
   },0,22,.82)
   function show(){
     if(opened)return
     before()
     opened=true
     box.inert=false
     const a=trigger.getBoundingClientRect()
     if(!box.open)box.showModal()
     const b=box.getBoundingClientRect()
     box.style.transformOrigin=(a.left+a.width/2-b.left)+'px '+(a.top+a.height/2-b.top)+'px'
     trigger.setAttribute('aria-expanded','true')
     motion.to(1)
   }
   function close(){
     if(!opened)return
     opened=false
     box.inert=true
     trigger.setAttribute('aria-expanded','false')
     motion.to(0)
   }
   trigger.setAttribute('aria-haspopup','dialog')
   trigger.setAttribute('aria-expanded','false')
   on(trigger,'click',show)
   on(box,'close',()=>{
     if(!box.open&&opened){
       opened=false;trigger.setAttribute('aria-expanded','false');motion.hold(0)
     }
   })
   on($('.aw-close'),'click',close)
   on(box,'cancel',e=>{e.preventDefault();close()})
   on(box,'click',e=>{
     if(e.target!==box)return
     const r=box.getBoundingClientRect()
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
   })
   on(signal,'abort',()=>box.close())
   host.open=show;host.close=close
   return close
 }
 define('modal',`<button class="aw-launch ad-fill">${icon('open')}<span></span></button>
  <dialog class="aw-layer" aria-labelledby="__id__"><header><strong id="__id__"></strong>${closeBtn}</header>
  <div class="aw-content"></div><footer><button class="ad-soft"></button><button class="ad-fill">${icon('check')}<span></span></button></footer></dialog>`,ctx=>{
   const {host,$,on,emit}=ctx
   $('.aw-launch span').textContent=host.getAttribute('label')||'باز کردن'
   $('strong').textContent=host.getAttribute('heading')||'تأیید تغییرات'
   host.content=$('.aw-content')
   host.content.textContent=host.getAttribute('message')||''
   $('footer .ad-soft').textContent='انصراف'
   $('footer span').textContent=host.getAttribute('confirm')||'تأیید'
   const receipt=marker($('.aw-launch'))
   let approved=false
   on($('dialog'),'close',()=>{
     if(!approved)return
     approved=false
     cue(receipt,[{opacity:1,scale:'.6',translate:'0 -18px'},{opacity:1,scale:'1.45',translate:'0 0',offset:.52},{opacity:0,scale:'1'}],'reveal')
     cue($('.aw-launch svg'),[{rotate:'-45deg',scale:'.65'},{rotate:'8deg',scale:'1.2'},{rotate:'0deg',scale:'1'}])
   })
   const close=layer(ctx)
   on($('footer .ad-soft'),'click',close)
   on($('footer .ad-fill'),'click',()=>{approved=true;close();emit('confirm',{})})
 })
 define('tabs',`<div id="__id__" role="tablist" class="aw-tabs"></div><div class="aw-panels"></div>`,ctx=>{
   const {host,$,on,emit,animate}=ctx
   const nav=$('.aw-tabs'),labels=words(host,'labels','امروز|هفته|ماه')
   const content=words(host,'content','')
   nav.setAttribute('aria-label',host.getAttribute('label')||'بخش‌ها')
   let active=0
   const panels=host.panels=[]
   const buttons=labels.map((name,i)=>{
     const btn=el('button',name),panel=el('div',content[i])
     btn.id=nav.id+'-'+i
     btn.setAttribute('role','tab')
     panel.id=btn.id+'-panel'
     btn.setAttribute('aria-controls',panel.id)
     panel.setAttribute('role','tabpanel')
     panel.setAttribute('aria-labelledby',btn.id)
     panel.tabIndex=0
     nav.append(btn);$('.aw-panels').append(panel);panels.push(panel)
     on(btn,'click',()=>choose(i))
     return btn
   })
   function choose(i,first=false){
     if(!first&&active===i)return
     const step=(i-active)*(host.matches(':dir(rtl)')?-1:1)
     active=i
     const update=()=>{
       buttons.forEach((b,n)=>{
         b.tabIndex=n===i?0:-1
         b.setAttribute('aria-selected',String(n===i))
         panels[n].hidden=n!==i
       })
       nav.style.setProperty('--slot',(host.matches(':dir(rtl)')?-1:1)*i*100+'%')
     }
     if(first)update()
     else{
       AMDesignPro.flow($('.aw-panels'),update,{resize:true,retire:true})
       const tab=buttons[i]
       cue(tab,[{translate:(-step*12)+'px 0'},{translate:Math.sign(step)*3+'px 0',offset:.64},{translate:'0 0'}])
       cue(nav,[{scale:'1'},{scale:'1 .93',offset:.35},{scale:'1 1.018',offset:.72},{scale:'1'}])
       emit('change',{index:i,text:labels[i]})
     }
   }
   nav.style.setProperty('--slots',buttons.length)
   on(nav,'keydown',e=>{
     const step=host.matches(':dir(rtl)')?-1:1
     const keys={ArrowLeft:active-step,ArrowRight:active+step,Home:0,End:buttons.length-1}
     if(!Object.hasOwn(keys,e.key))return
     e.preventDefault()
     choose((keys[e.key]+buttons.length)%buttons.length)
     buttons[active].focus()
   })
   choose(0,true)
 })
 define('sidebar',`<div class="aw-shell"><nav id="__id__"><button aria-label="باز و بسته کردن نوار" aria-controls="__id__" aria-expanded="false">${icon('menu')}</button></nav><div class="aw-view"></div></div>`,ctx=>{
   const {host,$,on,emit,animate}=ctx
   const nav=$('nav'),toggle=$('button'),view=$('.aw-view')
   nav.setAttribute('aria-label',host.getAttribute('label')||'ناوبری')
   const pages=words(host,'items','ورودی|ستاره‌دار|اخیر'),notes=words(host,'descriptions','')
   function expand(open){
     toggle.setAttribute('aria-expanded',String(open))
     $('.aw-shell').classList.toggle('aw-wide',open)
     buttons.forEach((item,i)=>{
       const side=host.matches(':dir(rtl)')?1:-1
       cue(item.querySelector('svg'),[{translate:'0 0'},{translate:side*(open?-1:1)*(5+i%3*2)+'px 0',offset:.36},{translate:'0 0'}])
     })
   }
   on(toggle,'click',()=>expand(toggle.getAttribute('aria-expanded')!=='true'))
   on(host,'keydown',e=>{if(e.key==='Escape'){expand(false);toggle.focus()}})
   const buttons=pages.map((name,i)=>{
     const b=el('button')
     b.innerHTML=icon(['inbox','star','clock','folder'][i%4])
     b.setAttribute('aria-label',name);b.title=name
     b.append(el('span',name));nav.append(b)
     on(b,'click',()=>choose(i))
     return b
   })
   function choose(i,init=false){
     const previous=nav.querySelector('[aria-current]')
     buttons.forEach((b,n)=>n===i?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))
     AMDesignPro.glide(nav,previous,buttons[i])
     guide(nav,buttons[i])
     const update=()=>view.replaceChildren(el('strong',pages[i]),el('small',notes[i]||''))
     if(init)update()
     else{
       AMDesignPro.flow(view,update)
       emit('change',{index:i,text:pages[i]})
     }
   }
   choose(0,true)
   const align=new ResizeObserver(()=>guide(nav,nav.querySelector('[aria-current]')))
   align.observe(nav)
   on(ctx.signal,'abort',()=>align.disconnect())
 })
 define('toast',`<button class="ad-fill aw-launch">${icon('check')}<span></span></button>
 <div class="aw-toast" popover="manual" hidden><span role="status"></span>
 <button class="aw-undo">${icon('undo')}<span></span></button>${closeBtn}<i></i></div>`,ctx=>{
   const {host,$,on,signal,emit,animate}=ctx
   const box=$('.aw-toast'),launch=$('.aw-launch'),undo=$('.aw-undo')
   launch.querySelector('span').textContent=host.getAttribute('label')||'نمایش پیام'
   let timer,start,left,paused=false,revision=0
   function stop(){clearTimeout(timer);$('i').getAnimations().forEach(a=>a.cancel())}
   function hide(){
     if(box.hidden||box.inert)return
     const request=++revision
     stop()
     if(box.contains(document.activeElement))launch.focus({preventScroll:true})
     box.inert=true
     const end=()=>{
       if(request!==revision)return
       if(box.hidePopover&&box.matches(':popover-open'))box.hidePopover()
       box.hidden=true
       $('span[role]').textContent=''
     }
     const style=getComputedStyle(box)
     const exit=animate(box,[{opacity:style.opacity,transform:style.transform},
       {opacity:0,transform:'translateY(16px) scale(.95)'}],180)
     if(exit)exit.finished.then(end,end)
     else end()
   }
   function resume(){
     if(!paused||box.hidden||box.inert||box.matches(':focus-within')||(matchMedia('(hover:hover)').matches&&box.matches(':hover'))||document.hidden)return
     paused=false
     start=performance.now()
     clearTimeout(timer)
     timer=setTimeout(hide,left)
     if(!reduced(host))$('i').animate([{transform:'scaleX('+left/6000+')'},{transform:'scaleX(0)'}],{duration:left,fill:'forwards'})
   }
   function pause(){
     if(paused||box.hidden)return
     left=Math.max(0,left-(performance.now()-start))
     paused=true;stop()
     $('i').style.transform='scaleX('+left/6000+')'
   }
   host.show=(message,action)=>{
     revision++;box.inert=false
     stop();left=6000;paused=true
     box.hidden=false
     if(box.showPopover&&!box.matches(':popover-open'))box.showPopover()
     $('span[role]').textContent=message
     undo.hidden=!action
     undo.querySelector('span').textContent=action||''
     $('i').style.transform='scaleX(1)'
     const style=getComputedStyle(box)
     const from=box.getAnimations().length?{opacity:style.opacity,transform:style.transform}:
       {opacity:0,transform:'translateY(24px) scale(.68,.94)'}
     animate(box,[from,{opacity:1,transform:'translateY(-3px) scale(1.025,.96)',offset:.73},{opacity:1,transform:'none'}],320)
     resume()
   }
   host.dismiss=hide
   on(launch,'click',()=>{
     host.show(host.getAttribute('message')||'انجام شد',host.getAttribute('action'))
     emit('show',{})
   })
   on(undo,'click',()=>{
     const track=$('i')
     const progress=getComputedStyle(track).transform
     hide()
     cue(track,[{transform:progress},{transform:'scaleX(1)'}],'confirm')
     cue(launch.querySelector('svg'),[{rotate:'-180deg',scale:'.3'},{rotate:'18deg',scale:'1.2'},{rotate:'0deg',scale:'1'}],'reveal')
     emit('action',{})
   })
   on($('.aw-close'),'click',hide)
   on(box,'pointerenter',e=>{if(e.pointerType==='mouse')pause()});on(box,'pointerleave',resume)
   on(box,'focusin',pause);on(box,'focusout',()=>queueMicrotask(resume))
   on(document,'visibilitychange',()=>document.hidden?pause():resume())
   on(document,'keydown',e=>{if(e.key==='Escape'&&!box.hidden)hide()})
   on(signal,'abort',()=>{revision++;stop()})
 })
 define('context-menu',`<button class="aw-target" aria-haspopup="menu" aria-expanded="false" aria-controls="__id__">${icon('folder')}<span></span><b aria-hidden="true">•••</b></button>
 <div id="__id__" class="aw-context" role="menu" popover="manual" hidden></div>`,ctx=>{
   const {host,$,on,signal,emit,animate}=ctx
   const trigger=$('button'),menu=$('[role=menu]')
   $('span').textContent=host.getAttribute('label')||'گزینه‌ها'
   menu.setAttribute('aria-label',$('span').textContent)
   const items=words(host,'items','باز کردن|ستاره‌دار کردن|بایگانی').map((text,index)=>{
     const b=el('button')
     b.innerHTML=icon(['open','star','inbox','clock'][index%4])
     b.append(el('span',text));b.setAttribute('role','menuitem');b.tabIndex=-1;menu.append(b)
     on(b,'focus',()=>guide(menu,b))
     on(b,'pointerenter',e=>{if(e.pointerType==='mouse')guide(menu,b)})
     on(b,'click',()=>{
       close()
       cue(trigger.querySelector('svg'),[{rotate:'0deg'},{rotate:'-14deg',scale:'1.24'},{rotate:'0deg',scale:'1'}])
       emit('action',{index,text})
     })
     return b
   })
   let motion,anchor
   function move(open){
     const style=getComputedStyle(menu)
     const rest={opacity:1,transform:'none'}
     const folded={opacity:0,transform:'translateY(-5px) scale(.94,.87)'}
     const from=motion?{opacity:style.opacity,transform:style.transform}:open?folded:rest
     motion?.cancel()
     motion=null
     const settle=()=>{
       if(!open){
         if(menu.hidePopover&&menu.matches(':popover-open'))menu.hidePopover()
         menu.hidden=true
       }
     }
     if(!menu.isConnected||AMDesignPro.reduced(host)||!menu.animate)return settle()
     const next=menu.animate([from,open?rest:folded],{duration:open?265:145,easing:'cubic-bezier(.2,.78,.18,1)'})
     motion=next
     next.onfinish=()=>{if(motion===next){motion=null;settle()}}
   }
   function close(restore=true){
     if(menu.hidden||menu.inert)return
     trigger.setAttribute('aria-expanded','false')
     menu.inert=true
     move(false)
     if(restore)trigger.focus({preventScroll:true})
   }
   function open(point){
     menu.inert=false
     anchor=trigger.getBoundingClientRect()
     menu.hidden=false
     if(menu.showPopover&&!menu.matches(':popover-open'))menu.showPopover()
     trigger.setAttribute('aria-expanded','true')
     const r=trigger.getBoundingClientRect(),x=point?.clientX??r.left+r.width/2,y=point?.clientY??r.bottom
     const w=menu.offsetWidth,h=menu.offsetHeight
     const left=Math.max(8,Math.min(x-w/2,innerWidth-w-8))
     const top=Math.max(8,Math.min(innerHeight-h-8,y+h+12<=innerHeight?y+5:(point?y:r.top)-h-5))
     Object.assign(menu.style,{left:left+'px',top:top+'px',transformOrigin:(x-left)+'px '+(y-top)+'px'})
     items[0].focus({preventScroll:true})
     move(true)
   }
   on(trigger,'click',()=>menu.hidden||menu.inert?open():close())
   on(trigger,'contextmenu',e=>{e.preventDefault();open(e.clientX||e.clientY?e:null)})
   on(trigger,'keydown',e=>{if(e.key==='ArrowDown'||e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')){e.preventDefault();open()}})
   on(menu,'keydown',e=>{
     const i=items.indexOf(document.activeElement)
     const keys={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:items.length-1}
     if(e.key==='Escape'||e.key==='Tab'){close();if(e.key==='Tab')return}
     else if(Object.hasOwn(keys,e.key))items[(keys[e.key]+items.length)%items.length].focus()
     else return
     e.preventDefault();e.stopPropagation()
   })
   on(document,'pointerdown',e=>{if(!host.contains(e.target))close(false)})
   on(document,'focusin',e=>{if(!host.contains(e.target))close(false)})
   on(window,'resize',()=>close(false))
   on(window,'scroll',()=>{
     if(menu.hidden)return
     const r=trigger.getBoundingClientRect()
     if(Math.abs(r.top-anchor.top)>1||Math.abs(r.left-anchor.left)>1)close(false)
   })
   on(signal,'abort',()=>close(false))
 })
 // A civil day is an integer UTC day. Today follows the user's local calendar.
 const dayMs=86400000
 const persian=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'})
 function parts(day){
   const p=Object.fromEntries(persian.formatToParts(day*dayMs).map(v=>[v.type,Number(v.value)]))
   return [p.year,p.month,p.day]
 }
 const key=day=>parts(day).map(v=>String(v).padStart(2,'0')).join('-')
 function startOf(y,m){
   const approx=Date.UTC(y+621,2,22)/dayMs
   const [year,month,date]=parts(approx)
   const first=year===y&&month===1?approx-date+1:approx+3-parts(approx+3)[2]+1
   return first+Math.min(m-1,6)*31+Math.max(0,m-7)*30
 }
 function parse(value){
   if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return
   const [y,m,d]=value.split('-').map(Number)
   if(y<1000||y>1999||m<1||m>12||d<1||d>31)return
   const day=startOf(y,m)+d-1
   if(key(day)===value)return day
 }
 const today=()=>{
   const now=new Date()
   return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/dayMs
 }
 const months='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ')
 const dateText=day=>{
   const [y,m,d]=parts(day)
   return number(d)+' '+months[m-1]+' '+String(y).replace(/\d/g,n=>number(n))
 }
 define('date-picker',`<input type="hidden"><button class="aw-launch ad-soft">${icon('calendar')}<span></span></button>
 <dialog class="aw-layer aw-date" aria-labelledby="__id__"><header><strong id="__id__">انتخاب تاریخ</strong>${closeBtn}</header>
 <div class="aw-month"><button aria-label="ماه قبل">${icon('prev')}</button><b aria-live="polite"></b><button aria-label="ماه بعد">${icon('next')}</button></div>
 <div class="aw-week" aria-hidden="true"></div><div class="aw-days"></div>
 <footer><button class="ad-soft">امروز</button><button class="ad-fill">انتخاب</button></footer></dialog>`,ctx=>{
   const {host,$,on,emit,animate}=ctx
   const tile=el('span')
   tile.className='aw-tile'
   tile.setAttribute('aria-hidden','true')
   if(host.hasAttribute('tile'))$('.aw-launch').prepend(tile)
   const field=$('input'),days=$('.aw-days'),trigger=$('.aw-launch')
   const min=parse(host.getAttribute('min'))??startOf(1000,1)
   const max=parse(host.getAttribute('max'))??startOf(2000,1)-1
   const clamp=d=>Math.max(min,Math.min(d,max))
   const initial=parse(host.getAttribute('value'))
   let chosen,cursor
   field.name=host.getAttribute('name')||''
   trigger.disabled=min>max||host.hasAttribute('disabled')
   $('footer .ad-soft').disabled=today()<min||today()>max
   const week='شنبه یکشنبه دوشنبه سه‌شنبه چهارشنبه پنجشنبه جمعه'.split(' ')
   week.forEach(label=>{const span=el('span',label[0]);span.title=label;$('.aw-week').append(span)})
   const weekday=d=>((d+5)%7+7)%7
   function display(day){
     chosen=day!=null&&day>=min&&day<=max?day:null
     field.value=chosen==null?'':key(chosen)
     if(tile.isConnected){
       const date=chosen??today()
       tile.replaceChildren(el('small',week[weekday(date)]),el('strong',number(parts(date)[2])))
     }
     $('.aw-launch span:last-child').textContent=chosen==null?'انتخاب تاریخ':dateText(chosen)
   }
   display(initial)
   if(field.form)on(field.form,'reset',()=>queueMicrotask(()=>display(initial)))
   function monthDelta(delta){
     const [y,m,d]=parts(cursor)
     const next=(y*12+m-1)+delta
     const start=n=>startOf(Math.floor(n/12),n%12+1)
     return Math.min(start(next)+d-1,start(next+1)-1)
   }
   function draw(day,focus=false){
     const previous=cursor
     cursor=clamp(day)
     const [y,m,d]=parts(cursor)
     const first=cursor-d+1,end=m===12?startOf(y+1,1):startOf(y,m+1)
     $('.aw-month b').textContent=months[m-1]+' '+String(y).replace(/\d/g,n=>number(n))
     $('.aw-month button').disabled=first<=min
     $('.aw-month button:last-child').disabled=end>max
     // Keep the same DOM buttons and focus while travelling within a month.
     if(previous!=null&&previous>=first&&previous<end&&days.childElementCount){
       const old=days.children[previous-first],next=days.children[cursor-first]
       if(old!==next){
         old.tabIndex=-1;old.setAttribute('aria-pressed','false')
         next.tabIndex=0;next.setAttribute('aria-pressed','true')
         AMDesignPro.glide(days,old,next)
       }
       if(focus)next.focus({preventScroll:true})
       return
     }
     const rebuild=()=>{
       days.replaceChildren()
       const current=today()
       for(let n=first;n<end;n++){
         const b=el('button',number(n-first+1))
         if(n===first)b.style.gridColumnStart=String(weekday(n)+1)
         b.dataset.date=key(n)
         b.tabIndex=n===cursor?0:-1
         b.disabled=n<min||n>max
         b.setAttribute('aria-label',week[weekday(n)]+' '+dateText(n))
         b.setAttribute('aria-pressed',String(n===cursor))
         if(n===current)b.setAttribute('aria-current','date')
         b.onclick=()=>draw(n,true)
         days.append(b)
       }
     }
     AMDesignPro.flow(days,rebuild,{items:()=>[],resize:true})
     if(focus)days.querySelector('[tabindex="0"]')?.focus({preventScroll:true})
     if(previous!=null&&(previous<first||previous>=end)){
       const direction=(previous<first?1:-1)*(host.matches(':dir(rtl)')?-1:1)
       days.style.transformOrigin=direction<0?'right center':'left center'
       animate(days,[{opacity:.18,transform:'perspective(620px) rotateY('+direction*24+'deg) translateX('+direction*14+'px)'},{opacity:1,transform:'none'}])
       cue($('.aw-month b'),[{translate:'0 60%',opacity:0},{translate:'0 0',opacity:1}])
     }
   }
   const close=layer(ctx,()=>draw(chosen??today()))
   on($('.aw-month button'),'click',()=>draw(monthDelta(-1)))
   on($('.aw-month button:last-child'),'click',()=>draw(monthDelta(1)))
   on($('footer .ad-soft'),'click',()=>draw(today(),true))
   on(days,'keydown',e=>{
     const dir=host.matches(':dir(rtl)')?-1:1
     const step={ArrowRight:dir,ArrowLeft:-dir,ArrowUp:-7,ArrowDown:7,Home:-weekday(cursor),End:6-weekday(cursor)}
     if(Object.hasOwn(step,e.key))draw(cursor+step[e.key],true)
     else if(e.key==='PageUp'||e.key==='PageDown')draw(monthDelta((e.key==='PageUp'?-1:1)*(e.shiftKey?12:1)),true)
     else return
     e.preventDefault()
   })
   on($('footer .ad-fill'),'click',()=>{
     display(cursor);close()
     cue(tile.isConnected?tile.querySelector('strong'):$('.aw-launch svg'),[
       {transform:'perspective(260px) rotateX(-84deg)',opacity:0},
       {transform:'perspective(260px) rotateX(12deg)',opacity:1,offset:.72},
       {transform:'none',opacity:1}
     ],'reveal')
     emit('change',{value:field.value,iso:new Date(cursor*dayMs).toISOString().slice(0,10)})
   })
 })
 define('data-table',`<div class="aw-tools"><input type="search" class="ad-input" placeholder="جست‌وجو در جدول" aria-label="جست‌وجو در جدول"><small role="status"></small></div>
 <div class="aw-scroll" tabindex="0" role="region"><table><thead><tr><th><input type="checkbox" aria-label="انتخاب این صفحه"></th></tr></thead><tbody></tbody></table></div>
 <div class="aw-pages"><button aria-label="صفحه قبل">${icon('prev')}</button><span></span><button aria-label="صفحه بعد">${icon('next')}</button></div>`,ctx=>{
   const {host,$,on,emit,animate}=ctx
   const body=$('tbody'),search=$('input[type=search]'),master=$('th input')
   const label=host.getAttribute('label')||'جدول'
   $('.aw-scroll').setAttribute('aria-label',label)
   $('table').setAttribute('aria-label',label)
   const limit=Math.max(1,parseInt(host.getAttribute('page-size'),10)||4)
   const columns=words(host,'columns','عنوان|مقدار')
   const collator=new Intl.Collator('fa',{numeric:true})
   const selected=new Set()
   let rows=[],page=0,sort=-1,direction=1,visible=[]
   const heads=columns.map((name,i)=>{
     const th=el('th'),b=el('button',name)
     th.scope='col';th.append(b);$('thead tr').append(th)
     on(b,'click',()=>{
       direction=sort===i?-direction:1;sort=i;page=0;render()
     })
     return th
   })
   function sync(){
     const count=visible.filter(r=>selected.has(r.id)).length
     master.disabled=!visible.length
     master.checked=!!count&&count===visible.length
     master.indeterminate=count>0&&count<visible.length
     $('small').firstChild.nodeValue=number(selected.size)+' انتخاب'
     Array.from(body.querySelectorAll('input')).forEach((b,i)=>b.checked=selected.has(visible[i].id))
   }
   $('small').append(document.createTextNode(''))
   const countMark=marker($('small'))
   function toggle(items,checked,source){
     const origin=source.getBoundingClientRect()
     items.forEach(r=>checked?selected.add(r.id):selected.delete(r.id))
     sync()
     const row=source.closest('tbody tr')
     if(row)cue(row.querySelector('td:nth-child(2)'),[
       {translate:'0 0'},{translate:(checked?'-5px':'4px')+' 0',offset:.36},{translate:'0 0'}
     ],'shift')
     if(checked)carry(countMark,origin)
     else cue($('small'),[{scale:'1'},{scale:'.83 1.06'},{scale:'1'}])
     emit('selection',{ids:[...selected]})
   }
   const normalize=v=>String(v).trim().toLowerCase().replaceAll('ي','ی').replaceAll('ك','ک').replace(/[۰-۹]/g,n=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(n))
   function render(){
     AMDesignPro.flow($('.aw-scroll'),update,{items:()=>body.rows,resize:true})
   }
   function update(){
     const term=normalize(search.value)
     const hits=rows.filter(r=>r.cells.some(c=>normalize(c).includes(term)))
     if(sort>=0)hits.sort((a,b)=>{
       const x=a.cells[sort],y=b.cells[sort]
       return direction*(typeof x==='number'&&typeof y==='number'?x-y:collator.compare(x,y))
     })
     heads.forEach((th,i)=>i===sort?th.setAttribute('aria-sort',direction===1?'ascending':'descending'):th.removeAttribute('aria-sort'))
     const pages=Math.max(1,Math.ceil(hits.length/limit))
     page=Math.min(pages-1,Math.max(0,page))
     visible=hits.slice(page*limit,(page+1)*limit)
     const focused=body.contains(document.activeElement)?document.activeElement:null
     const prior=new Map([...body.rows].map(tr=>[tr.rowKey,tr]))
     visible.forEach((row,i)=>{
       const tr=prior.get(row.id)||el('tr')
       prior.delete(row.id)
       tr.rowKey=row.id
       if(!tr.cells.length){
         const check=el('input')
         check.type='checkbox'
         check.onchange=()=>toggle([{id:tr.rowKey}],check.checked,check)
         tr.insertCell().append(check)
         columns.forEach(()=>tr.insertCell())
       }
       tr.querySelector('input').setAttribute('aria-label','انتخاب '+row.cells[0])
       row.cells.forEach((cell,index)=>{
         const td=tr.cells[index+1]
         td.hidden=heads[index].hidden
         if(td.firstChild&&td.raw===cell)return
         td.raw=cell
         td.textContent=typeof cell==='number'?number(cell):cell
         if(index===parseInt(host.getAttribute('progress-column'),10)&&typeof cell==='number'){
           const rail=el('span')
           rail.className='aw-mini'
           rail.style.setProperty('--percent',Math.max(0,Math.min(100,cell))+'%')
           td.append(rail)
         }
       })
       const next=body.rows[i]
       if(next!==tr)body.insertBefore(tr,next||null)
     })
     prior.forEach(tr=>tr.remove())
     if(focused&&focused!==document.activeElement){
       const target=focused.isConnected?focused:search
       target.focus({preventScroll:true})
     }
     if(!visible.length){
       const row=body.insertRow(),cell=row.insertCell()
       cell.colSpan=heads.filter(h=>!h.hidden).length+1;cell.textContent='نتیجه‌ای پیدا نشد'
     }
     $('.aw-pages span').textContent=number(page+1)+' از '+number(pages)+' · '+number(hits.length)+' ردیف'
     $('.aw-pages button').disabled=!page
     $('.aw-pages button:last-child').disabled=page+1===pages
     sync()
   }
   host.setColumnVisible=(index,show)=>{
     const head=heads[index]
     if(!Number.isInteger(index)||!head||head.hidden===!show)return
     if(!show&&heads.filter(h=>!h.hidden).length===1)return
     AMDesignPro.flow($('.aw-scroll'),()=>{
       head.hidden=!show
       if(!show&&index===sort){sort=-1;direction=1}
       update()
     },{items:()=>host.querySelectorAll('th,td'),resize:true})
   }
   host.setRows=items=>{
     const ids=new Set()
     for(const item of items){
       if(item.id==null||ids.has(item.id)||item.cells?.length!==columns.length)throw new TypeError('Expected unique id and one cell per column')
       ids.add(item.id)
     }
     rows=items.slice()
     for(const id of selected)if(!ids.has(id))selected.delete(id)
     page=0;render()
   }
   on(master,'change',()=>toggle(visible,master.checked,master))
   on(search,'input',()=>{page=0;render()})
   on($('.aw-pages button'),'click',()=>{page--;render()})
   on($('.aw-pages button:last-child'),'click',()=>{page++;render()})
   render()
 })
 define('chart',`<div class="aw-chart">
  <fieldset><legend>بازه</legend>
   <label><input type="radio" name="__id__" checked>هفته</label>
   <label><input type="radio" name="__id__">ماه</label>
  </fieldset>
  <div class="aw-read"><output></output><button class="ad-soft" aria-label="پنهان کردن مقادیر" aria-pressed="false">${icon('eye')}</button></div>
  <div class="aw-columns"></div>
  <label><input type="checkbox" checked> نمایش میانگین</label>
 </div>`,ctx=>{
   const {host,$,on,emit}=ctx
   const columns=$('.aw-columns'),out=$('output'),mask=$('button'),mean=$('input[type=checkbox]')
   const labels=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه']
   const radios=[...host.querySelectorAll('input[type=radio]')]
   let sets=[[],[]],active=0,hidden=false
   const period=()=>Number(radios[1].checked)
   function readPoint(selected){
     columns.style.setProperty('--probe-x',(host.matches(':dir(rtl)')?-1:1)*active*100+'%')
     columns.style.setProperty('--probe-y',hidden?'0px':(114*(1-Number(selected.style.getPropertyValue('--size'))))+'px')
     out.textContent=selected.getAttribute('aria-label')
     AMDesignPro.revealValue(out,hidden)
   }
   function paint(){
     const data=sets[period()]
     const peak=Math.max(1,...data)
     const avg=Math.round(data.reduce((n,v)=>n+v,0)/7)
     columns.style.setProperty('--mean',hidden?0:avg/peak*100)
     columns.classList.toggle('average',mean.checked&&!hidden)
     columns.classList.toggle('masked',hidden)
     const describe=i=>labels[i]+' · '+(hidden?'••••':number(data[i])+' '+(host.getAttribute('unit')||''))
     for(const [i,b] of buttons.entries()){
       b.style.setProperty('--size',hidden?'.18':String(data[i]/peak))
       b.setAttribute('aria-label',describe(i))
       b.setAttribute('aria-pressed',String(active===i))
     }
     readPoint(buttons[active])
     out.title=hidden||!mean.checked?'':'میانگین '+number(avg)
   }
   function select(i){
     if(i===active)return
     buttons[active].setAttribute('aria-pressed','false')
     active=i
     const selected=buttons[active]
     selected.setAttribute('aria-pressed','true')
     readPoint(selected)
     if(!hidden)cue(selected.querySelector('i'),[{scale:'1'},{scale:'1.12 1',offset:.45},{scale:'1'}],'shift')
     if(!hidden)cue(buttons[i].querySelector('span'),[{translate:'0 0'},{translate:'0 4px'},{translate:'0 0'}],'shift')
     emit('change',{index:i,period:period()})
   }
   const buttons=labels.map((label,i)=>{
     const b=el('button')
     b.append(el('i'),el('span',label[0]));columns.append(b)
     on(b,'click',()=>select(i))
     on(b,'pointerenter',e=>{if(e.pointerType==='mouse')select(i)})
     on(b,'keydown',e=>{
       const dir=host.matches(':dir(rtl)')?-1:1
       if(!['ArrowLeft','ArrowRight'].includes(e.key))return
       e.preventDefault()
       const next=(7+i+(e.key==='ArrowLeft'?-dir:dir))%7
       buttons[next].focus();select(next)
     })
     return b
   })
   on(columns,'pointermove',e=>{
     if(e.pointerType!=='touch')return
     const r=columns.getBoundingClientRect()
     const x=host.matches(':dir(rtl)')?r.right-e.clientX:e.clientX-r.left
     select(Math.max(0,Math.min(6,Math.floor(7*x/r.width))))
   })
   on(mask,'click',()=>{
     hidden=!hidden;mask.setAttribute('aria-pressed',String(hidden));paint()
   })
   on(mean,'change',paint)
   radios.forEach(r=>on(r,'change',paint))
   host.setSeries=(week,month)=>{
     if([week,month].some(a=>!Array.isArray(a)||a.length!==7||!a.every(v=>Number.isFinite(v)&&v>=0)))throw new TypeError('Expected two arrays of seven nonnegative numbers')
     sets=[week.slice(),month.slice()]
     paint()
   }
   host.setSeries(Array(7).fill(0),Array(7).fill(0))
 })
})()
