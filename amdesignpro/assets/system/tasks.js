(() => {
 const {define,number, reduced}=AMDesignPro
 const ticket=`<svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
 <rect x="14" y="7" width="44" height="58" rx="9" fill="var(--am-paper)" stroke="var(--am-line)"/>
 <path d="M23 21h26M23 28h16" stroke="var(--am-muted)" stroke-width="3" stroke-linecap="round"/>
 <path d="M19 38h34v18H19z" fill="var(--am-action)" rx="5"/>
 <path d="M36 52V41m-5 5 5-5 5 5" stroke="var(--am-on-action)" fill="none" stroke-width="2"/></svg>`
 const folder=`<svg width="96" height="80" viewBox="0 0 96 80" aria-hidden="true">
 <path d="M4 66V17q0-9 8-9h22l9 9h41q8 0 8 8v41q0 7-8 7H12q-8 0-8-7" fill="#e99132"/>
 <rect x="11" y="21" width="74" height="38" rx="5" fill="#fffaed"/>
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
     function paint(phase,message,button){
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
       if(value===null){bar.removeAttribute('value');return}
       bar.value=Math.max(0,Math.min(100,value))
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
       on(zone,'dragover',e=>{e.preventDefault();if(!active)zone.classList.add('ad-over')})
       on(zone,'dragleave',()=>zone.classList.remove('ad-over'))
       on(zone,'drop',e=>{e.preventDefault();zone.classList.remove('ad-over');choose(e.dataTransfer.files[0])})
     }
     reset()
   })
 }
 define('password',`<label class="ad-stack">گذرواژهٔ جدید
 <input class="ad-input" dir="ltr" type="password" autocomplete="new-password" aria-describedby="__id__"></label>
 <svg aria-hidden="true" viewBox="0 0 280 32" width="100%" height="32">
 <path fill="none" stroke="currentColor" stroke-width="2" d="M4 6Q140 6 276 6"/></svg>
 <small id="__id__" role="status"></small>`,({host,$,on,animate})=>{
   const input=$('input'),line=$('path'),hint=$('small')
   const min=Math.max(1,parseInt(host.getAttribute('minlength'),10)||12)
   input.minLength=min
   input.name=host.getAttribute('name')||'password'
   function check(){
     const empty=!input.value,ok=!empty&&input.validity.valid&&input.value.length>=min
     line.setAttribute('d',!empty&&!ok?'M4 6Q140 44 276 6':'M4 6Q140 6 276 6')
     line.style.color=empty?'var(--am-line)':ok?'var(--am-good)':'var(--am-error)'
     const text=ok?'✓ طول کافی است':'حداقل '+number(min)+' نویسه'
     if(hint.textContent!==text){
       hint.textContent=text
       if(ok)animate(line,[{transform:'translateY(6px)'},{transform:'translateY(0)'}])
     }
   }
   on(input,'input',check)
   on(input,'blur',()=>input.setAttribute('aria-invalid',String(!input.validity.valid)))
   on(input,'input',()=>input.removeAttribute('aria-invalid'))
   if(input.form)on(input.form,'reset',()=>queueMicrotask(check))
   check()
 })
})()
