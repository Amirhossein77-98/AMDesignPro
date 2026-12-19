(() => {
 const {define,cue,carry}=AMDesignPro
 function landscape(id){
  return `<svg viewBox="0 0 360 224" width="100%" aria-hidden="true">
   <defs>
    <linearGradient id="sky" x2=".35" y2="1"><stop stop-color="#8175df"/><stop offset=".62" stop-color="#ffb3ac"/><stop offset="1" stop-color="#ffda93"/></linearGradient>
    <linearGradient id="ridge" x2=".8" y2=".8"><stop stop-color="#322365"/><stop offset="1" stop-color="#a974d9"/></linearGradient>
   </defs>
   <path fill="url(#sky)" d="M0 0h360v224H0z"/>
   <circle cx="212" cy="101" r="49" fill="#fff1b4"/>
   <path fill="#fc907f" d="M0 103q31-31 75-10t94 27q68 9 105-27t86-48v179H0Z"/>
   <path fill="url(#ridge)" d="M0 59q48 8 95 48t118 24q94-37 147-13v106H0Z"/>
   <path fill="#ffc6b4" d="M157 136q127-1 35 16t50 72h-87q-58-33 22-59t-20-29"/>
   <path fill="#332662" d="M0 130q70 1 160 94H0zm360-10q-43 4-122 104h122Z"/>
   <g fill="none" stroke="#4a326e" stroke-width="2"><path d="M104 69q8-3 12 4 3-9 12-8m-3-16q7-1 9 4 4-7 10-6"/></g>
  </svg>`.replaceAll('sky',id+'sky').replaceAll('ridge',id+'ridge')
 }
 define('lens',`<div class="ad-scene">`+landscape('__id__a')+`<div class="ad-lens">`+landscape('__id__b')+`</div></div>
 <label class="ad-stack">موقعیت عدسی<input type="range" dir="ltr" value="55" aria-label="موقعیت افقی عدسی"></label><label class="ad-vertical">موقعیت عمودی عدسی<input type="range" dir="ltr" value="50"></label>`,({host,$,on,emit,signal})=>{
   const scene=$('.ad-scene'), lens=$('.ad-lens'), range=$('input')
   const vertical=$(".ad-vertical input")
   const sight=document.createElement('i')
   sight.className='as-sight'
   sight.setAttribute('aria-hidden','true')
   lens.append(sight)
   function focusMark(){
     cue(sight,[{scale:'1.48',opacity:0},{scale:'.9',opacity:1,offset:.48},{scale:'1',opacity:0}],'reveal')
   }
   const reset=document.createElement('button')
   let x=.55,y=.5,grab,origin
   const home=AMDesignPro.spring(host,signal,t=>{
     if(!origin)return
     x=origin.x+(.5-origin.x)*t
     y=origin.y+(.5-origin.y)*t
     range.value=x*100;vertical.value=y*100
     draw()
   })
   const interrupt=()=>{origin=null;home.hold(0)}
   reset.className='ad-soft ad-recenter'
   reset.textContent='بازگشت به مرکز'
   host.append(reset)
   on(reset,'click',()=>{
     if(grab)return
     origin={x,y}
     home.hold(0);home.to(1);focusMark()
   })
   on(vertical,"input",()=>{interrupt();y=vertical.valueAsNumber/100;draw()})
   function draw(){
     const w=scene.clientWidth,h=scene.clientHeight,r=lens.offsetWidth/2
     if(!w)return
     const left=x*(w-2*r), top=y*(h-2*r)
     lens.style.transform='translate('+left+'px,'+top+'px)'
     const picture=lens.firstElementChild
     picture.style.width=(w*1.65)+'px'
     picture.style.transform='translate('+(r-(left+r)*1.65)+'px,'+(r-(top+r)*1.65)+'px)'
   }
   const resize=new ResizeObserver(draw)
   resize.observe(scene)
   on(signal,'abort',()=>resize.disconnect())
   on(range,'input',()=>{interrupt();x=range.valueAsNumber/100;draw()})
   on(lens,'pointerdown',e=>{
     if(grab||e.button!==0)return
     interrupt()
     lens.setPointerCapture(e.pointerId)
     grab={px:e.clientX,py:e.clientY,x,y,id:e.pointerId}
   })
   const clamp=n=>Math.min(1,Math.max(0,n))
   on(lens,'pointermove',e=>{
     if(grab?.id!==e.pointerId)return
     x=clamp(grab.x+(e.clientX-grab.px)/Math.max(1,scene.clientWidth-lens.offsetWidth))
     y=clamp(grab.y+(e.clientY-grab.py)/Math.max(1,scene.clientHeight-lens.offsetHeight))
     vertical.value=y*100;range.value=x*100
     draw()
   })
   on(lens,'pointerup',()=>{grab=null;focusMark()})
   for(const axis of [vertical,range])on(axis,'change',focusMark)
   function cancel(){
     if(grab){x=grab.x;y=grab.y;vertical.value=y*100;range.value=x*100;draw();grab=null}
   }
   on(lens,'lostpointercapture',cancel)
   on(document,'keydown',e=>{if(e.key==='Escape')cancel()})
   draw()
 })
 define('stack',`<button class="ad-pile" aria-label="باز کردن نگارخانه">`+landscape('__id__c')+`</button>
 <dialog aria-label="نگارخانه"><div class="ad-art">`+landscape('__id__d')+landscape('__id__e')+`</div>
 <div class="ad-steps" aria-label="انتخاب تصویر" role="group"></div>
 <div class="ad-row"><button class="ad-soft">قبلی</button><span role="status"></span><button class="ad-soft">بعدی</button>
 <button class="ad-fill" autofocus>بستن</button></div></dialog>`,({host,$,on,animate,signal})=>{
   const open=$('button'), dialog=$('dialog'), art=$('.ad-art')
   const [prev,next,close]=dialog.querySelectorAll('button')
   let i=0
   let captured=null, offset=0
   const titles=['غروب','سپیده','شفق']
   const slides=[...art.querySelectorAll('svg')]
   let front=slides[0]
   slides[1].setAttribute('hidden','')
   const steps=titles.map((title,n)=>{
     const btn=document.createElement('button')
     btn.setAttribute('aria-label',title)
     btn.setAttribute('aria-pressed',String(n===0))
     on(btn,'click',()=>{if(n!==i)move(n-i)})
     $('.ad-steps').append(btn)
     return btn
   })
   function scene(svg,n){
     svg.style.filter='hue-rotate('+[0,174,302][n]+'deg)'
     const sun=svg.querySelector('circle')
     sun.setAttribute('cx',[212,99,265][n])
     sun.setAttribute('cy',[101,70,50][n])
     sun.setAttribute('r',[49,29,20][n])
     svg.querySelector('g').setAttribute('transform','translate('+[0,110,32][n]+' '+[0,-20,10][n]+')')
     svg.querySelectorAll(':scope > path')[3].style.opacity=n===2?'.25':'1'
   }
   function move(step){
     const outgoing=front
     const previousIndex=i
     front=slides.find(s=>s!==front)
     const sign=Math.sign(step)*(host.matches(':dir(rtl)')?1:-1)
     i=(i+step+3)%3
     $('span').textContent=titles[i]
     steps.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===i)))
     AMDesignPro.glide($('.ad-steps'),steps[previousIndex],steps[i])
     // On reversal the old scene may still be in flight. Reuse its visible pose.
     const returning=front.dataset.slide===String(i)&&!front.hasAttribute('hidden')
     const entry=returning?getComputedStyle(front).transform:'translateX('+(-sign*95)+'%) scale(.93)'
     const alpha=returning?getComputedStyle(front).opacity:.65
     outgoing.dataset.slide=String(previousIndex)
     front.dataset.slide=String(i)
     scene(front,i);scene(open.firstElementChild,i)
     front.removeAttribute('hidden')
     front.style.zIndex='2';outgoing.style.zIndex='1'
     const start=getComputedStyle(outgoing).transform
     const exit=animate(outgoing,[{transform:offset?'translateX('+offset+'px)':start,opacity:1},
       {transform:'translateX('+sign*40+'%) scale(.88)',opacity:0}],320)
     const done=()=>{if(front!==outgoing)outgoing.setAttribute('hidden','')}
     if(exit)exit.finished.then(done,done)
     else done()
     animate(front,[{transform:entry,opacity:alpha},
       {transform:'translateX('+sign*1.3+'%) scale(1)',opacity:1,offset:.8},{transform:'none'}],460)
     animate(front.querySelector('circle'),[{transform:'translate('+(-sign*42)+'px,14px)'},{transform:'none'}],590)
     animate(front.querySelector('g'),[{opacity:0},{opacity:1}],460)
     // The foreground bank settles later than the distant ridge.
     const bank=front.querySelector(':scope > path:last-of-type')
     cue(bank,[{translate:(-sign*23)+'px 6px'},{translate:sign*3+'px 0'},{translate:'0 0'}],'reveal')
     cue($('.ad-row span'),[{translate:'0 10px',opacity:0},{translate:'0 0',opacity:1}],'shift')
     offset=0
   }
   on(open,'click',()=>{
     dialog.showModal()
     const a=open.getBoundingClientRect(),b=art.getBoundingClientRect()
     const from='translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+a.width/b.width+')'
     animate(art,[{transform:from},{transform:'none'}],320)
   })
   function release(commit){
     if(!captured)return
     const {id,width}=captured
     captured=null
     if(art.hasPointerCapture(id))art.releasePointerCapture(id)
     const pose=art.style.transform
     art.style.transform=''
     if(commit&&Math.abs(offset)>Math.min(65,width*.2)){
       move((offset>0?1:-1)*(host.matches(':dir(rtl)')?1:-1))
     }else{
       animate(art,[{transform:pose||'none'},{transform:'none'}],260)
       offset=0
     }
   }
   on(art,'pointerdown',e=>{
     if(captured||!e.isPrimary||e.button!==0)return
     captured={id:e.pointerId,x:e.clientX,width:art.clientWidth}
     art.setPointerCapture(e.pointerId)
     art.getAnimations().forEach(a=>a.cancel())
     front.getAnimations().forEach(a=>a.cancel())
   })
   on(art,'pointermove',e=>{
     if(captured?.id!==e.pointerId)return
     const dx=e.clientX-captured.x
     offset=Math.sign(dx)*Math.min(Math.abs(dx),captured.width*.38)
     if(!AMDesignPro.reduced(host)){
       const tilt=offset/captured.width
       art.style.transform='translateX('+offset+'px) rotate('+(tilt*8)+'deg)'
     }
   })
   on(art,'pointerup',()=>release(true))
   on(art,'lostpointercapture',()=>release(false))
   on(art,'pointercancel',()=>release(false))
   on(dialog,'close',()=>release(false))
   on(prev,'click',()=>move(-1));on(next,'click',()=>move(1))
   let leaving=false
   function dismiss(){
     if(leaving)return
     release(false)
     const a=open.getBoundingClientRect(),b=dialog.getBoundingClientRect()
     const dx=a.left-b.left+(a.width-b.width)/2,dy=a.top-b.top+(a.height-b.height)/2
     const exit=animate(dialog,[{opacity:1,transform:'none'},
       {opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale('+Math.min(1,a.width/b.width)+')'}],260)
     if(!exit)return dialog.close()
     leaving=true
     dialog.inert=true
     const done=()=>{
       leaving=false;dialog.inert=false
       if(dialog.open)dialog.close()
     }
     exit.finished.then(done,done)
   }
   on(close,'click',dismiss)
   on(dialog,'cancel',e=>{e.preventDefault();dismiss()})
   on(dialog,'keydown',e=>{
     if(!leaving&&!captured&&['ArrowLeft','ArrowRight'].includes(e.key)){
       e.preventDefault()
       move((e.key==='ArrowLeft'?1:-1)*(host.matches(':dir(rtl)')?1:-1))
     }
   })
   on(dialog,'close',()=>{if(host.isConnected)open.focus()})
   on(signal,'abort',()=>dialog.close())
   $('span').textContent=titles[0]
 })
 define('dock',`<div class="ad-presence" hidden id="__id__"><strong>وضعیت من</strong></div>
 <div class="ad-row am-chrome"><span role="status"></span>
 <button class="ad-avatar" aria-controls="__id__" aria-label="انتخاب وضعیت" aria-expanded="false">آ<i></i></button></div>`,({host,$,on,emit,signal})=>{
   const menu=$('.ad-presence'),button=$('.ad-avatar')
   const names=['در دسترس','مشغول','آفلاین'],colors=['var(--am-good)','var(--am-error)','var(--am-muted)']
   let expanded=false
   const portrait=$('.ad-avatar'), badge=$('i')
   const token=document.createElement('b')
   token.className='as-carry'
   token.setAttribute('aria-hidden','true')
   badge.append(token)
   const panel=AMDesignPro.spring(host,signal,(x,v)=>{
     const t=AMDesignPro.clamp(x)
     menu.style.transform='translateY('+(94+(1-t)*53)+'px) scale('+(1+(x-t)*.7)+')'
     menu.style.clipPath='inset('+(1-t)*83+'% '+(1-t)*62+'% 0 0 round '+(24+(1-t)*40)+'px)'
     menu.style.opacity=String(Math.min(1,t*3.5))
     portrait.style.transform='translateY('+(-6*t)+'px) scale('+(1+Math.min(.16,Math.abs(v)*.014))+')'
     badge.style.transform='scale('+(1-.35*t)+')'
     for(let i=0;i<menu.children.length;i++){
       const item=menu.children[i]
       const fraction=AMDesignPro.clamp(t*1.6-(menu.children.length-i-1)*.14)
       item.style.opacity=String(fraction)
       item.style.transform='translateY('+((1-fraction)*15)+'px)'
     }
     if(!expanded&&x===0&&v===0)menu.hidden=true
   },0,17,.76)
   function show(open){
     if(open===expanded)return
     expanded=open
     button.setAttribute('aria-expanded',String(open))
     menu.inert=!open
     if(open){
       if(menu.hidden){menu.style.opacity='0';menu.hidden=false}
       menu.querySelector('[aria-pressed=true]').focus({preventScroll:true})
     }
     panel.to(Number(open))
   }
   function select(i){
     const changed=$('span').textContent&&$('span').textContent!==names[i]
     $('span').textContent=names[i]
     host.style.setProperty('--ax-presence',colors[i])
     if(changed)cue($('span'),[{translate:'0 5px',opacity:.4},{translate:'0 0',opacity:1}],'shift')
     $('i').style.background=colors[i]
     menu.querySelectorAll('button').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
   }
   names.forEach((text,i)=>{
     const item=document.createElement('button')
     item.textContent=text
     item.style.setProperty('--presence',colors[i])
     menu.append(item)
     on(item,'click',()=>{
       const bounds=item.getBoundingClientRect()
       const x=host.matches(':dir(rtl)')?bounds.right-18:bounds.left+18
       token.style.background=colors[i]
       carry(token,{left:x,top:bounds.top,width:0,height:bounds.height})
       select(i);show(false);button.focus();emit('change',{index:i,text})
     })
   })
   select(0)
   on(button,'click',()=>show(!expanded))
   on(host,'keydown',e=>{
     const choices=[...menu.querySelectorAll('button')]
     if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
     e.preventDefault()
     if(!expanded){show(true);return}
     const i=choices.indexOf(document.activeElement)
     const step=e.key==='ArrowUp'?-1:1
     choices[e.key==='Home'?0:e.key==='End'?choices.length-1:(i+step+choices.length)%choices.length].focus()
   })
   on(host,'keydown',e=>{if(e.key==='Escape'&&expanded){e.stopPropagation();show(false);button.focus()}})
   on(document,'pointerdown',e=>{if(!host.contains(e.target))show(false)})
   on(host,'focusout',e=>{if(e.relatedTarget&&!host.contains(e.relatedTarget))show(false)})
 })
 const icons=[
  ['خانه','<path d="M7 30Q5 28 9 25L28 9Q32 6 36 9L56 26Q60 30 55 33V49Q55 55 49 55H15Q9 55 9 49V32Z"/><rect x="22" y="31" width="20" height="24" rx="4" fill="#ffce6a"/><path class="moving" d="M22 55V35Q22 31 26 31H38Q42 31 42 35V55" fill="#f98a45"/><circle class="detail" cx="36" cy="43" r="2.5" fill="#fff"/>','scaleX(.22) skewY(-16deg)'],
  ['برچسب','<g class="moving"><path d="M8 15Q8 8 15 8H30Q33 8 36 11L55 30Q60 35 55 40L40 55Q35 60 30 55L11 36Q8 33 8 30Z"/><circle cx="19" cy="19" r="5" fill="#fd864d"/><path d="M27 39L39 27M34 45L45 34" stroke="#ffad75" stroke-linecap="round" stroke-width="4"/></g>','rotate(-24deg)'],
  ['کیف پول','<rect x="7" y="15" width="49" height="38" rx="8" fill="#492594"/><rect class="detail" x="16" y="16" width="38" height="24" rx="5" fill="#83efd4"/><g class="moving"><rect x="12" y="19" width="39" height="26" rx="5" fill="#ffd46f"/><path d="M17 26H45" stroke="#dd7f2f" stroke-width="3" stroke-linecap="round"/></g><rect x="7" y="26" width="50" height="29" rx="8"/><path d="M57 35H46a5 5 0 0 0 0 10H57" fill="#8258cd"/><circle cx="47" cy="40" r="2" fill="#fff"/>','translate(-3px,-13px) rotate(-8deg)'],
  ['پیام','<path d="M8 21Q8 10 19 10H45Q56 10 56 21V37Q56 47 45 47H30L17 56V47Q8 46 8 37Z"/><g class="moving" fill="#13816d"><circle cx="21" cy="29" r="3.6"/><circle cx="32" cy="29" r="3.6"/><circle cx="43" cy="29" r="3.6"/></g>','translateY(-7px)'],
  ['اعلان','<circle class="detail" cx="32" cy="50" r="6" fill="#ffe09a"/><path class="moving" d="M28 14a4 4 0 1 1 8 0Q48 17 48 30Q48 39 54 43Q56 48 51 48H13Q8 48 10 43Q16 39 16 30Q16 17 28 14Z"/>','rotate(19deg)'],
  ['نشانک','<path d="M14 17Q14 9 22 9H42Q50 9 50 17V53Q50 58 45 55L32 45L19 55Q14 58 14 53Z"/><path class="moving" d="M23 28l6 6 13-14" fill="none" stroke="#bc4469" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>','translateY(4px) scale(.76)']
 ]
 define('icons','<div class="ad-row"></div>',({host,$,on,emit,animate,signal})=>{
   icons.forEach(([label,art,motion],index)=>{
     const btn=document.createElement('button')
     btn.setAttribute('aria-label',label)
     btn.innerHTML='<svg viewBox="0 0 64 64" width="44" height="44" fill="white" aria-hidden="true">'+art+'</svg>'
     $('div').append(btn)
     const glyph=btn.querySelector('svg')
     btn.title=label
     // Window light, perforated tag, coin, outgoing message, chime and ribbon.
     const marks=[
       'M28 24h8m-4-4v8',
       'M15 12q-7-10 4-9q9 2 1 11',
       'M32 19a7 7 0 1 1 .01 0M32 9v6',
       'M40 10l7-6 6 6M47 4v13',
       'M12 14q-8 7-7 17M52 14q8 7 7 17',
       'M17 47l-6 7m13-4-2 9m24-12 6 7'
     ]
     const mark=document.createElementNS('http://www.w3.org/2000/svg','path')
     mark.setAttribute('d',marks[index])
     mark.setAttribute('pathLength','1')
     mark.setAttribute('class','as-mark')
     glyph.append(mark)
     const horizontal=AMDesignPro.spring(host,signal,x=>{
       glyph.style.transform='translateX('+x*4+'px) rotate('+x*7+'deg)'
     },0,24,.62)
     const vertical=AMDesignPro.spring(host,signal,y=>{
       btn.style.translate='0 '+y+'px'
       btn.style.scale=String(1-y*.012)
     },0,23,.63)
     on(btn,'pointermove',e=>{
       if(e.pointerType!=='mouse'||AMDesignPro.reduced(host))return
       const box=btn.getBoundingClientRect()
       horizontal.to(2*(e.clientX-box.left)/box.width-1)
       vertical.to(e.buttons?2:-5)
     })
     const rest=()=>{horizontal.to(0);vertical.to(0)}
     on(btn,'pointerdown',()=>{if(!AMDesignPro.reduced(host))vertical.to(3)})
     on(btn,'pointerleave',rest)
     on(btn,'pointerup',rest)
     on(btn,'pointercancel',rest)
     const moving=btn.querySelector('.moving'),detail=btn.querySelector('.detail')
     const play=()=>{
       if(AMDesignPro.reduced(host))return
       cue(mark,[{strokeDashoffset:1,opacity:0},{strokeDashoffset:0,opacity:1,offset:.45},
         {strokeDashoffset:0,opacity:1,offset:.72},{strokeDashoffset:-1,opacity:0}],'reveal')
       const bounce=(node,to,back='none',delay=0)=>{
         const start=getComputedStyle(node).transform
         animate(node,[{transform:start,offset:0},{transform:start,offset:delay},
           {transform:to,offset:delay+.32},{transform:back,offset:delay+.65},{transform:'none'}],460)
       }
       if(index===3){
         Array.from(moving.children).forEach((dot,n)=>bounce(dot,motion,'none',n*.11))
         return
       }
       bounce(moving,motion,index===1?'rotate(9deg)':index===4?'rotate(-13deg)':'none')
       if(detail)bounce(detail,['translateX(-11px)',null,'translate(3px,-9px) rotate(11deg)',null,'translateX(-7px)'][index])
     }
     on(btn,'focus',()=>{if(btn.matches(':focus-visible'))play()})
     on(btn,'pointerenter',e=>{if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches)play()})
     on(btn,'click',()=>{
       play()
       for(const item of host.querySelectorAll('button'))item.classList.toggle('ad-last',item===btn)
       emit('action',{index,label})
     })
   })
 })
})()
