(() => {
 const {define,number, reduced}=AMDesignPro
 const ticket=`<svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
 <rect x="14" y="7" width="44" height="58" rx="9" fill="var(--am-paper)" stroke="var(--am-line)"/>
 <path d="M23 21h26M23 28h16" stroke="var(--am-muted)" stroke-width="3" stroke-linecap="round"/>
 <path d="M19 38h34v18H19z" fill="var(--am-action)" rx="5"/>
 <path d="M36 52V41m-5 5 5-5 5 5" stroke="var(--am-on-action)" fill="none" stroke-width="2"/></svg>`
 const folder=`<svg width="96" height="80" viewBox="0 0 96 80" aria-hidden="true">
 <path class="ad-flap" d="M4 66V17q0-9 8-9h22l9 9h41q8 0 8 8v41q0 7-8 7H12q-8 0-8-7" fill="#e99132"/>
 <rect class="ad-page" x="11" y="21" width="74" height="38" rx="5" fill="#fffaed"/>
 <rect x="3" y="27" width="90" height="48" rx="9" fill="#ffc25a"/>
 <path d="M48 27v48" stroke="#774116" stroke-width="8" stroke-dasharray="2 2"/>
 <g class="ad-zip"><rect x="41" y="27" width="14" height="11" rx="3" fill="#45322a"/><rect x="45" y="32" width="6" height="11" rx="3" fill="#ffede0"/></g></svg>`
 for(const zip of [false,true]){
   define(zip?'zip':'upload',`<div class="ad-stack">
    <div class="ad-drop">`+(zip?folder:ticket)+`<bdi></bdi>
    <progress value="0" max="100" aria-label="پیشرفت"></progress></div>
    <span role="status"></span>
    <div class="ad-row"><button class="ad-fill"></button><button hidden class="ad-soft">لغو</button></div>
    <input type="file" hidden></div>`,({host,$,on,emit,signal})=>{
     const main=$('button'), stop=$('.ad-soft'), file=$('input'), bar=$('progress')
     const zone=$('.ad-drop'),status=$('[role=status]')
     let active, selection, state='ready', backwards=false
     const demo=host.hasAttribute('demo')
     if(!zip&&host.getAttribute('accept'))file.accept=host.getAttribute('accept')
     const name=host.getAttribute('filename')||'Brand-kit'
     // The file falls into the same capsule that reports the operation.
     // Its fill follows bytes, while the confirmation morph follows acceptance.
     const payload=zone.querySelector('svg')
     const liquid=document.createElement('div')
     liquid.className='ad-liquid'
     liquid.setAttribute('aria-hidden','true')
     liquid.innerHTML=`<div class="ad-ink"></div>
       <svg viewBox="0 0 48 48" width="48" height="48"><path d="M11 25 20 34 38 15" stroke="currentColor" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>`
     if(!zip)zone.prepend(liquid)
     const ink=liquid.firstElementChild
     const shape=AMDesignPro.spring(host,signal,(x,v)=>{
       const t=AMDesignPro.clamp(x)
       liquid.style.transform='scale('+(1-.64*x)+','+(1+.09*Math.sin(t*Math.PI))+')'
       liquid.lastElementChild.style.transform='translate(-50%,-50%) scaleX('+1/(1-.64*x)+')'
       liquid.querySelector('path').style.strokeDashoffset=String(1-AMDesignPro.clamp((t-.52)*2.1))
       payload.style.opacity=String(1-t)
       $('bdi').style.opacity=String(1-t)
     },0,16,.78)
     const drop=AMDesignPro.spring(host,signal,(x,v)=>{
       if(!zip){
         payload.style.transform='translateY('+((x-1)*-18)+'px) rotate('+((x-1)*9)+'deg) scale('+(1-.38*x)+')'
         liquid.style.borderRadius=(20+30*x)+'px'
       }
     },0,18,.66)
     function paint(phase,message,button){
       if(!zip){
         shape.to(phase==='done'?1:0)
         drop.to(phase==='ready'?0:1)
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
     function progress(value){
       if(zip&&value!==null){
         const fraction=AMDesignPro.clamp((backwards?100-value:value)/100)
         host.style.setProperty('--page-shift',(-6*(1-fraction))+'px')
         host.style.setProperty('--flap-turn',(-5*(1-fraction))+'deg')
       }
       if(zip&&window.AMFeedback)AMFeedback.meter(bar,value)
       if(value===null){
         bar.removeAttribute('value')
         if(!zip)ink.style.transform='translateX('+(host.matches(':dir(rtl)')?100:-100)+'%)'
         return
       }
       bar.value=Math.max(0,Math.min(100,value))
       if(!zip)ink.style.transform='translateX('+(host.matches(':dir(rtl)')?1:-1)*(100-bar.value)+'%)'
       if(zip)$('.ad-zip').style.transform='translateY('+((backwards?100-bar.value:bar.value)*.30)+'px)'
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
         main.textContent=n===null?'در حال پردازش…':number(Math.round(bar.value))+'٪'
         if(n>=100)status.textContent='در انتظار تأیید'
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
         value+=5
         if(value<=100)update(value)
         if(value>=115){clearInterval(timer);finish(true)}
       },85)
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
       on(zone,'dragover',e=>{e.preventDefault();if(!active){zone.classList.add('ad-over');drop.to(.55)}})
       on(zone,'dragleave',()=>{zone.classList.remove('ad-over');if(!active)drop.to(state==='ready'?0:1)})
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
 <svg class="ad-tension" aria-hidden="true" viewBox="0 0 280 32" width="100%" height="32">
 <path fill="none" stroke="currentColor" stroke-width="2" d="M4 6Q140 6 276 6"/></svg>
 <small id="__id__" role="status"></small>`,({host,$,on,animate})=>{
   const input=$('input'),line=$('svg.ad-tension path'),hint=$('small'),eye=$('.ad-eye')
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
   input.name=host.getAttribute('name')||'password'
   function check(){
     const empty=!input.value,ok=!empty&&input.validity.valid&&input.value.length>=min
     line.setAttribute('d',!empty&&!ok?'M4 6Q140 44 276 6':'M4 6Q140 6 276 6')
     line.style.color=empty?'var(--am-line)':ok?'var(--am-good)':'var(--am-error)'
     host.dataset.valid=empty?'empty':ok?'yes':'short'
     const text=ok?'✓ طول کافی است':empty?'حداقل '+number(min)+' نویسه':number(min-input.value.length)+' نویسهٔ دیگر'
     if(hint.textContent!==text){
       hint.textContent=text
       if(ok)animate(line,[{transform:'translateY(6px)'},{transform:'translateY(0)'}])
     }
   }
   on(input,'input',check)
   on(input,'blur',()=>input.setAttribute('aria-invalid',String(!input.validity.valid)))
   on(input,'input',()=>input.removeAttribute('aria-invalid'))
   if(input.form)on(input.form,'reset',()=>queueMicrotask(()=>{reveal(false);check()}))
   check()
 })
})()
