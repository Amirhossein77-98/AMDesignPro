(() => {
 const {define,number, reduced}=AMDesignPro
 const ticket=`<svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
 <rect x="14" y="7" width="44" height="58" rx="9" fill="var(--am-paper)" stroke="var(--am-line)"/>
 <path d="M23 21h26M23 28h16" stroke="var(--am-muted)" stroke-width="3" stroke-linecap="round"/>
 <path d="M19 38h34v18H19z" fill="var(--am-action)" rx="5"/>
 <path d="M36 52V41m-5 5 5-5 5 5" stroke="var(--am-on-action)" fill="none" stroke-width="2"/></svg>`
 const teeth=Array.from({length:12},(_,i)=>'<rect x="-3" width="6" height="2.7" rx="1.25" fill="#724025"/>').join('')
 const folder=`<svg class="ad-archive" width="144" height="114" viewBox="0 0 144 114" aria-hidden="true">
 <defs><linearGradient id="__id__-paper" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#ffe58d"/><stop offset="1" stop-color="#f7a13e"/></linearGradient></defs>
 <ellipse cx="72" cy="104" rx="49" ry="5" fill="#8e5325" opacity=".14"/>
 <path class="ad-flap" d="M14 86V31q0-12 12-12h29l12 11h50q13 0 13 12v44q0 10-12 10H26Q14 96 14 86Z" fill="#e78131"/>
 <g class="ad-page"><rect x="25" y="26" width="86" height="53" rx="7" fill="#c4adff" transform="rotate(-7 70 50)"/>
 <rect x="28" y="26" width="88" height="56" rx="7" fill="#fdfaff" transform="rotate(5 72 50)"/>
 <path d="M40 36h30m-30 6h49" stroke="#cdc7ef" stroke-width="3" stroke-linecap="round"/></g>
 <rect class="as-pocket" x="12" y="40" width="120" height="62" rx="14" fill="url(#__id__-paper)"/>
 <path class="ad-gap" fill="#9d5229"/>
 <g class="ad-teeth">${teeth}${teeth}</g>
 <g class="ad-zip"><rect x="63" y="34" width="18" height="17" rx="6" fill="#522e26"/>
 <rect x="66" y="36" width="12" height="8" rx="3" fill="#896048"/>
 <path class="ad-pull" d="M72 42v13q0 3 3 3h1q3 0 3-3V45q0-3-3-3Z" fill="#fff1cc" stroke="#693a27" stroke-width="1.7" stroke-linejoin="round"/></g>
 <g class="ad-seal"><circle cx="112" cy="82" r="13" fill="#126956"/><path d="M106 82l4 4 8-9" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g></svg>`
 // A single moving cross-section rides over the straight bore. The two
 // shoulders meet the bore tangentially, so no path tessellation per frame.
 function makePipe(host,zone,signal){
   const stage=document.createElement('div')
   stage.className='ad-conduit'
   stage.setAttribute('aria-hidden','true')
   stage.innerHTML=`<div class="ad-bore"><i></i></div>
     <div class="ad-route"><div class="ad-parcel">
       <svg class="ad-sleeve" viewBox="0 0 128 84" preserveAspectRatio="none">
         <path d="M0 30 C28 30 23 4 64 4 S100 30 128 30 V54 C100 54 105 80 64 80 S28 54 0 54Z"/>
         <path d="M0 30 C28 30 23 4 64 4 S100 30 128 30 M0 54 C28 54 23 80 64 80 S100 54 128 54"/>
         <path d="M35 17 Q48 5 69 8"/>
       </svg>
       <div class="ad-cargo">`+ticket+`<strong dir="ltr"></strong></div>
     </div></div>`
   zone.prepend(stage)
   const parcel=stage.querySelector('.ad-parcel'),bore=stage.querySelector('i')
   const label=stage.querySelector('strong'),cargo=stage.querySelector('.ad-cargo')
   // Fixed-width wheels keep text shaping out of the progress loop.
   const digits=Array.from({length:10},(_,i)=>number(i)).join('\n')
   label.innerHTML='<span><i></i></span>'.repeat(3)+'٪'
   const wheels=[...label.querySelectorAll('i')]
   for(const wheel of wheels)wheel.textContent=digits
   const sleeve=stage.querySelector('.ad-sleeve')
   const sign=host.matches(':dir(rtl)')?-1:1
   const pinch=(t,center)=>Math.exp(-(((t-center)/.062)**2))
   const travel=AMDesignPro.spring(host,signal,(x,v)=>{
     const t=AMDesignPro.clamp(x)
     // Approach a constriction, store strain, then release. Peak lag < 7%.
     const load=v===0?0:(pinch(t,.34)+pinch(t,.73))*Math.min(1,Math.abs(v)*9)
     const position=AMDesignPro.clamp(t-.064*load)
     parcel.style.transform='translateX('+(sign*position*100)+'%)'
     bore.style.transform='translateX('+(sign*(position-1)*100)+'%)'
     sleeve.style.transform='scale('+(1-.075*load)+','+(1+.12*load)+')'
     cargo.style.transform='rotate('+(sign*(load*6-Math.min(1,Math.abs(v))*3))+'deg) scale('+(1-.07*load)+','+(1+.055*load)+')'
   },0,35,1)
   let pending,frame=0,previous,visible=true
   const observer=window.IntersectionObserver&&new IntersectionObserver(([entry])=>{
     visible=entry.isIntersecting
     if(!visible)travel.hold((previous??0)/100)
     else if(pending!==undefined)draw()
   })
   observer?.observe(zone)
   function draw(){
     frame=0
     if(!visible||pending===previous)return
     previous=pending
     label.classList.toggle('ad-unknown',pending===null)
     const value=String(Math.round(pending)).padStart(3,' ')
     for(let i=0;i<wheels.length;i++){
       const wheel=wheels[i]
       if(wheel.digit===value[i])continue
       wheel.digit=value[i]
       wheel.style.transform='translateY(-'+(value[i]===' '?10:Number(value[i]))*18+'px)'
     }
     label.style.transform='translateX(-'+(value[0]===' '?value[1]===' '?9:4.5:0)+'px)'
     if(pending!==null)travel.to(pending/100)
     else travel.hold(travel.value)
   }
   function update(value){
     pending=value
     if(!visible)return
     if(reduced(host))draw()
     else if(!frame)frame=requestAnimationFrame(draw)
   }
   function stop(){
     cancelAnimationFrame(frame)
     frame=0
     previous=pending=undefined
     travel.hold(0)
   }
   signal.addEventListener('abort',()=>{
     observer?.disconnect()
     cancelAnimationFrame(frame)
   },{once:true})
   return {update,stop}
 }
 for(const zip of [false,true]){
   define(zip?'zip':'upload',`<div class="ad-stack">
    <div class="ad-drop">`+(zip?folder:'')+`<bdi></bdi>
    <progress value="0" max="100" aria-label="پیشرفت"></progress></div>
    <span role="status"></span>
    <div class="ad-row"><button type="button" class="ad-fill"></button><button type="button" hidden class="ad-soft">لغو</button></div>
    <input type="file" hidden></div>`,({host,$,on,emit,signal})=>{
     const main=$('button'), stop=$('.ad-soft'), file=$('input'), bar=$('progress')
     const zone=$('.ad-drop'),status=$('[role=status]')
     let active, selection, state='ready', backwards=false
     const demo=host.hasAttribute('demo')
     if(!zip&&host.getAttribute('accept'))file.accept=host.getAttribute('accept')
     const name=host.getAttribute('filename')||'Brand-kit'
     const pipe=!zip&&makePipe(host,zone,signal)
     if(!zip){
       const receipt=document.createElement('div')
       receipt.className='ad-liquid'
       receipt.setAttribute('aria-hidden','true')
       receipt.innerHTML='<svg viewBox="0 0 48 48" width="48" height="48"><path d="M11 25 20 34 38 15" stroke="currentColor" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>'
       zone.prepend(receipt)
     }
     const tick=$('.ad-liquid path')
     function paint(phase,message,button){
       if(!zip){
         tick.style.strokeDashoffset=phase==='done'?'0':'1'
         if(phase!=='done')pipe.stop()
       }
       if(state!==phase){
         AMDesignPro.cue(status,[{opacity:.4,translate:'0 6px'},{opacity:1,translate:'0 0'}],'shift')
         if(phase==='done')AMDesignPro.cue(main,[{scale:'.94 1.04'},{scale:'1.04 .97'},{scale:'1'}],'expand')
       }
       state=phase
       host.dataset.state=phase
       status.textContent=message
       main.textContent=button
       main.disabled=phase==='running'
       const restore=document.activeElement===stop
       stop.hidden=!main.disabled
       if(restore&&stop.hidden)main.focus()
     }
     // Both rows of teeth converge at the pull. Reverse the same geometry on extraction.
     const zipper=zip&&(()=>{
       const teeth=[...zone.querySelectorAll('.ad-teeth rect')]
       const levels=teeth.map((tooth,i)=>{
         const y=42+(i%12)*4.85+(i<12?0:2.35)
         tooth.setAttribute('y',y)
         return y
       })
       const pocket=$('.as-pocket'),sheets=$('.ad-page').querySelectorAll('rect')
       const gap=$('.ad-gap'),handle=$('.ad-zip'),pull=$('.ad-pull')
       return AMDesignPro.spring(host,signal,(position,speed)=>{
         const t=AMDesignPro.clamp(position),y=42+t*54
         // Pressure builds at the moving teeth and dissipates as the pull seats.
         const force=Math.min(1,Math.abs(speed)*1.6)*Math.sin(t*Math.PI)
         pocket.style.transform='scale('+(1-.07*t+.055*force)+','+(1-.085*force)+')'
         sheets[0].style.rotate=(-(1-t)*12-force*6)+'deg'
         sheets[1].style.rotate=((1-t)*9+force*4)+'deg'
         const split=h=>Math.max(0,(h-y)/58)**1.6*17
         const spread=split(102)
         gap.setAttribute('d','M72 '+y+'Q72 95 '+(72-spread)+' 102H'+(72+spread)+'Q72 95 72 '+y)
         teeth.forEach((tooth,i)=>{
           const x=69+(i<12?-1:1)*(2+split(levels[i]))
           if(tooth.position===x)return
           tooth.position=x
           tooth.setAttribute('x',x)
         })
         handle.setAttribute('transform','translate(0 '+(y-42)+')')
         pull.setAttribute('transform','rotate('+(-Math.min(1,t*4)*58+Math.max(-24,Math.min(24,speed*15)))+' 72 42)')
         host.style.setProperty('--page-shift',(-12*(1-t))+'px')
         host.style.setProperty('--flap-turn',(-4*(1-t))+'deg')
       },0,31,.9)
     })()
     function progress(value){
       if(zip&&value!==null){
         const fraction=AMDesignPro.clamp((backwards?100-value:value)/100)
         zipper.to(fraction)
       }
       if(zip&&window.AMFeedback)AMFeedback.meter(bar,value)
       if(value===null){
         bar.removeAttribute('value')
         if(!zip)pipe.update(null)
         return
       }
       bar.value=Math.max(0,Math.min(100,value))
       if(!zip)pipe.update(bar.value)

     }
     function reset(){
       $('bdi').textContent=zip?name:selection?.name||'PDF · ZIP · JPG'
       progress(0)
       paint('ready',zip?'آمادهٔ فشرده‌سازی':selection?'آمادهٔ انتقال':'فایل را اینجا رها کنید',zip?'فشرده‌سازی':selection?'شروع بارگذاری':'انتخاب فایل')
     }
     function launch(){
       const task=new AbortController()
       active=task
       const operation=zip?(backwards?'extract':'compress'):'upload'
       const valid=()=>active===task && !task.signal.aborted
       const update=n=>{
         if(!valid() || (n!==null&&!Number.isFinite(n)))return
         progress(n)
         if(zip)main.textContent=n===null?'در حال پردازش…':number(Math.round(bar.value))+'٪'
         const next=n>=100?'در انتظار تأیید':zip?(backwards?'در حال باز کردن':'در حال فشرده‌سازی'):'در حال انتقال'
         if(status.textContent!==next)status.textContent=next
       }
       const finish=(ok,message)=>{
         if(!valid())return
         active=null
         if(ok){
           progress(100)
           if(zip){
             backwards=!backwards
             $('bdi').textContent=backwards?name+'.zip':name
           }
           paint('done',message||(zip?(backwards?'فشرده شد':'از حالت فشرده خارج شد'):'فایل ثبت شد'),zip?(backwards?'باز کردن':'فشرده‌سازی'):'انتخاب فایل دیگر')
         }else paint('failed',message||'عملیات تأیید نشد','تلاش دوباره')
       }
       paint('running',zip?(backwards?'در حال باز کردن':'در حال فشرده‌سازی'):'در حال انتقال','در حال پردازش…')
       update(null)
       if(!demo){
         if(typeof host.run!=='function'){finish(false,'اتصال به سرویس تنظیم نشده');return}
         Promise.resolve().then(()=>valid()&&host.run({operation,file:selection,signal:task.signal,update}))
           .then(result=>finish(result?.ok===true,result?.message),()=>finish(false))
         return
       }
       let value=0
       const timer=setInterval(()=>{
         value+=zip?5:2.5
         if(value<=100)update(value)
         if(value>=(zip?115:110)){clearInterval(timer);finish(true)}
       },zip?85:68)
       task.signal.addEventListener('abort',()=>clearInterval(timer),{once:true})
     }
     function choose(item){
       if(!item||active)return
       selection=item
       reset()
     }
     on(main,'click',()=>{
       if(active)return
       if(!zip&&(!selection||state==='done')){
         if(demo){choose(new File(['demo'],'Report-042.pdf'));launch()}
         else file.click()
       }else launch()
     })
     on(stop,'click',()=>{
       active?.abort();active=null
       paint('stopped','پردازش محلی متوقف شد','شروع دوباره')
     })
     on(signal,'abort',()=>active?.abort())
     if(!zip){
       on(file,'change',()=>{choose(file.files[0]);file.value=''})
       on(zone,'dragover',e=>{e.preventDefault();if(!active){zone.classList.add('ad-over')}})
       on(zone,'dragleave',()=>{zone.classList.remove('ad-over')})
       on(zone,'drop',e=>{e.preventDefault();zone.classList.remove('ad-over');choose(e.dataTransfer.files[0])})
     }
     reset()
   })
 }
 define('password',`<div class="ad-stack"><label for="__id__-pass">گذرواژهٔ جدید</label>
 <div class="ad-field">
 <input class="ad-input" dir="ltr" type="password" autocomplete="new-password" id="__id__-pass" aria-describedby="__id__">
 <button class="ad-eye" type="button" aria-pressed="false" aria-label="نمایش گذرواژه">
 <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
 <path d="M2 12Q12 -2 22 12Q12 26 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="ad-slash" pathLength="1" d="M4 4L20 20"/></svg></button></div></div>
 <div class="ad-under">
   <svg class="ad-tension" aria-hidden="true" viewBox="0 0 280 36" preserveAspectRatio="none" width="100%" height="36">
     <path d="M4 6Q72 6 140 6"/><path d="M140 6Q208 6 276 6"/>
   </svg>
   <svg class="as-lock" aria-hidden="true" viewBox="0 0 40 40" width="40" height="40">
     <path class="as-shackle" d="M12 21V13a8 8 0 0 1 16 0v6" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
     <rect x="6" y="16" width="28" height="21" rx="8" fill="currentColor"/>
     <path class="as-verified" d="M13 26l5 5 9-10" fill="none" stroke="var(--am-paper)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>
   </svg>
   <div class="ad-beads" aria-hidden="true"></div>
 </div>
 <small id="__id__" role="status"></small>`,({host,$,on,signal})=>{
   const input=$('input'),line=$('.ad-tension'),hint=$('small'),eye=$('.ad-eye')
   const [left,right]=line.children,beads=$('.ad-beads')
   const tension=AMDesignPro.spring(host,signal,x=>{
     const y=6+19*x
     left.setAttribute('d','M4 6Q72 '+y+' 140 '+y)
     right.setAttribute('d','M140 '+y+'Q208 '+y+' 276 6')
   },0,23,.76)
   let revision=0,burst=[]
   function clearBurst(){
     burst.forEach(a=>a.cancel())
     burst=[]
     beads.replaceChildren()
   }
   function snap(){
     clearBurst()
     if(reduced(host)||!line.animate||document.hidden)return
     const motion=(node,frames,duration,delay=0)=>{
       const effect=node.animate(frames,{duration,delay,fill:'both',easing:'linear'})
       burst.push(effect)
       return effect
     }
     // Pull the two halves down together, separate the seam, recoil, rejoin.
     const pull=tension.value
     tension.hold(1)
     for(const [part,side] of [[left,1],[right,-1]]){
       motion(part,[
         {transform:'scaleY('+pull+')'},
         {offset:.2,transform:'scaleY(1.35)'},
         {offset:.29,transform:'rotate('+(side*4)+'deg) scale(.76,1.16)'},
         {offset:.47,transform:'rotate('+(-side*5)+'deg) scale(.27,.5)'},
         {offset:.64,transform:'rotate('+(side*2)+'deg) scale(.5,.2)'},
         {offset:.88,transform:'scale(1,0.09)'},
         {transform:'scale(1,.001)'}
       ],720)
     }
     // Fixed dummy beads carry neither the characters nor their count.
     const origin=input.offsetLeft+15, width=beads.offsetWidth
     for(let i=0;i<8;i++){
       const dot=document.createElement('i')
       const offset=i-3.5
       dot.style.left=(50+offset*4)+'%'
       beads.append(dot)
       const dx=offset*7
       const start=(origin+i*7-width*(.5+offset*.04))+'px'
       motion(dot,[
         {transform:'translate('+start+',-36px) scale(.78)',opacity:1},
         {offset:.08,transform:'translate('+start+',-21px)',opacity:1},
         {offset:.27,transform:'translate('+(-dx*.6)+'px,24px) scale(1.14,.85)',opacity:1},
         {offset:.42,transform:'translate('+(-dx*.7)+'px,32px) scale(.85,1.19)',opacity:1},
         {offset:.72,transform:'translate('+dx+'px,65px)',opacity:.65},
         {transform:'translate('+(dx*1.6)+'px,108px) scale(.5)',opacity:0}
       ],490+(i%3)*36,Math.abs(offset)*13)
     }
     const owner=burst[0]
     owner.onfinish=()=>{
       if(owner!==burst[0])return
       if(!signal.aborted&&host.dataset.valid==='rejected'){tension.hold(0);clearBurst()}
     }
   }
   function reveal(visible){
     if((input.type==='text')===visible)return
     const start=input.selectionStart,end=input.selectionEnd
     input.type=visible?'text':'password'
     eye.setAttribute('aria-pressed',String(visible))
     input.setSelectionRange(start,end)
     if(input.value)AMDesignPro.revealValue(input,!visible)
   }
   on(eye,'pointerdown',e=>{if(document.activeElement===input)e.preventDefault()})
   on(eye,'click',()=>reveal(input.type==='password'))
   on(host,'focusout',e=>{if(!host.contains(e.relatedTarget))reveal(false)})
   on(document,'visibilitychange',()=>{if(document.hidden)reveal(false)})
   const min=Math.max(1,parseInt(host.getAttribute('minlength'),10)||12)
   input.minLength=min
   input.required=host.hasAttribute('required')
   input.name=host.getAttribute('name')||'password'
   function check(){
     revision++
     clearBurst()
     const empty=!input.value,ok=!empty&&input.validity.valid&&input.value.length>=min
     tension.to(!empty&&!ok?1:0)
     line.style.color=empty?'var(--am-line)':ok?'var(--am-good)':'var(--am-error)'
     host.dataset.valid=empty?'empty':ok?'yes':'short'
     input.removeAttribute('aria-invalid')
     const text=ok?'طول کافی است':empty?'حداقل '+number(min)+' نویسه':number(min-input.value.length)+' نویسهٔ دیگر'
     if(hint.textContent!==text)hint.textContent=text
   }
   function reject(){
     if(signal.aborted)return
     const filled=!!input.value
     const short=input.value.length<min
     revision++
     input.value=''
     reveal(false)
     host.dataset.valid='rejected'
     input.setAttribute('aria-invalid','true')
     line.style.color='var(--am-error)'
     hint.textContent=short?'حداقل '+number(min)+' نویسه وارد کنید.':'گذرواژه پذیرفته نشد. دوباره وارد کنید.'
     if(filled)snap()
     input.focus({preventScroll:true})
   }
   function accept(){
     if(signal.aborted||!input.value)return
     revision++
     clearBurst()
     reveal(false)
     tension.hold(0)
     input.removeAttribute('aria-invalid')
     line.style.color='var(--am-good)'
     host.dataset.valid='accepted'
     hint.textContent='گذرواژه تأیید شد'
     if(reduced(host)||document.hidden)return
     const play=(node,frames)=>{
       if(node.animate)burst.push(node.animate(frames,{duration:720,easing:'linear'}))
     }
     play(line,[{scale:'1 1'},{scale:'.14 1.6',offset:.32},{scale:'.08 1',offset:.48},{scale:'0 1',offset:.65},{scale:'0 1'}])
     play($('.as-lock'),[
       {opacity:0,transform:'translateY(-13px) scale(.2)'},
       {opacity:0,transform:'translateY(-13px) scale(.2)',offset:.2},
       {opacity:1,transform:'translateY(2px) scale(1.1,.9)',offset:.43},
       {opacity:1,transform:'translateY(-3px) scale(.98,1.06)',offset:.63},
       {opacity:1,transform:'none'}
     ])
     play($('.as-shackle'),[
       {transform:'none'},{transform:'none',offset:.43},
       {transform:'translateY(-6px) rotate(-32deg)',offset:.65},
       {transform:'translateY(-3px) rotate(-23deg)'}
     ])
     play($('.as-verified'),[{strokeDashoffset:1},{strokeDashoffset:1,offset:.64},{strokeDashoffset:0}])
   }
   // Both outcomes belong to one attempt. A newer edit invalidates either.
   host.accept=accept
   host.beginAttempt=()=>{
     const at=++revision
     const failure=()=>{if(at===revision)reject()}
     failure.accept=()=>{if(at===revision)accept()}
     return failure
   }
   host.reject=reject
   on(input,'invalid',e=>{e.preventDefault();reject()})
   on(input,'input',check)
   on(input,'blur',()=>{
     if(host.dataset.valid!=='rejected')input.setAttribute('aria-invalid',String(!input.validity.valid))
   })
   if(input.form)on(input.form,'reset',()=>queueMicrotask(()=>{reveal(false);check()}))
   if(host.hasAttribute('demo')){
     const test=document.createElement('button')
     test.type='button'
     test.className='ad-soft ad-test'
     const sample='AMDesign-123'
     const submit=()=>input.value===sample?accept():reject()
     test.textContent='بررسی رمز'
     const example=test.cloneNode(false)
     example.textContent='نمونهٔ درست'
     const actions=document.createElement('div')
     actions.className='ad-row as-tests'
     actions.append(example,test)
     host.append(actions)
     on(test,'click',submit)
     on(example,'click',()=>{
       input.value=sample
       check()
       accept()
     })
     on(input,'keydown',e=>{
       if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit()}
     })
   }
   on(signal,'abort',clearBurst)
   check()
 })
})()
