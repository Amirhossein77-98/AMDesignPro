(() => {
 const {define,number,reduced,scrub,clamp,cue}=AMDesignPro
 define('switch',`<button role="switch" aria-checked="false">
  <span class="ad-track"><i></i><i></i></span><span class="ad-label"></span>
 </button>`,ctx=>{
   const {host,$,on,emit}=ctx
   $('.ad-label').textContent=host.getAttribute('label')||'یادآوری'
   const button=$('button'), track=$('.ad-track')
   const [tail,thumb]=track.querySelectorAll('i')
   const index=()=>Number(host.hasAttribute('checked'))
   function set(i){
     if(i!==index())cue(track,[
       {scale:'1'},{scale:'1.08 .94',offset:.45},{scale:'.975 1.04',offset:.76},{scale:'1'}
     ])
     if(i!==index())cue($('.ad-label'),[{translate:'0 0'},{translate:'0 -3px'},{translate:'0 0'}],'shift')
     host.toggleAttribute('checked',!!i)
     button.setAttribute('aria-checked',String(!!i))
     emit('change',{checked:!!i})
   }
   button.setAttribute('aria-checked',String(!!index()))
   const select=scrub(ctx,track,2,index,set,(x,v,press)=>{
     window.AMLiquid?.pose(host,{x,speed:v,press})
     const dir=track.matches(':dir(rtl)')?-1:1
     const stretch=clamp(Math.abs(v)/6)
     track.style.setProperty('--fill',clamp(x)*100+'%')
     const lead=dir*x*30
     const lag=dir*clamp(v*1.9,-12,12)
     tail.style.transform='translateX('+(lead-lag)+'px) scale('+(1+press*.1)+','+(1-stretch*.2)+')'
     thumb.style.transform='translateX('+lead+'px) scale('+(1+stretch*.38+press*.16)+','+(1-stretch*.13+press*.16)+')'
   },true)
   on(button,'click',()=>{set(1-index());select(index())})
 })
 define('slider',`<label class="ad-stack"><span></span>
 <span class="ad-slider-bed"><span class="ad-readout" aria-hidden="true"></span><input type="range" min="0" max="100" step="1"></span></label><output></output>`,({host,$,on,emit})=>{
   $('span').textContent=host.getAttribute('label')||'شدت نور'
   const input=$('input')
   input.value=host.getAttribute('value')||'62'
   const dial=document.createElement('i')
   dial.className='ax-dial'
   dial.setAttribute('aria-hidden','true')
   $('span').prepend(dial)
   const ruler=document.createElement('span')
   ruler.className='as-ruler'
   ruler.setAttribute('aria-hidden','true')
   const ticks=Array.from({length:21},()=>{
     const tick=document.createElement('i')
     ruler.append(tick)
     return tick
   })
   $('.ad-slider-bed').append(ruler)
   let pressure=0
   const force=AMDesignPro.spring(host,host.life.signal,t=>{
     pressure=t
     window.AMLiquid?.pose(host,{x:input.valueAsNumber/100,press:pressure})
   })
   on(input,'pointerdown',()=>force.to(1))
   for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])on(input,event,()=>force.to(0))
   function paint(){
     const value=input.valueAsNumber
     dial.style.setProperty('--turn',value*1.8+'deg')
     dial.style.setProperty('--intensity',.35+value*.0065)
     ticks.forEach((tick,i)=>{
       const distance=Math.abs(i-value/5)
       const height=distance<3?1+1.8*(1-distance/3)**2:1
       if(tick.factor===height)return
       tick.factor=height
       tick.style.transform='scaleY('+height+')'
       tick.style.opacity=height>1?1:.42
     })
     window.AMLiquid?.pose(host,{x:value/100,press:pressure})
     $('.ad-readout').textContent=$('output').textContent=number(value)+'٪'
     host.style.setProperty('--level',value+'%')
     input.setAttribute('aria-valuetext',$('output').textContent)
   }
   paint()
   on(input,'input',()=>{paint();emit('input',{value:input.valueAsNumber})})
 })
 define('segments',`<fieldset><legend></legend><div></div></fieldset>`,ctx=>{
   const {host,$,on,emit}=ctx
   const group=$('div')
   const options=(host.getAttribute('options')||'روز|هفته|ماه').split('|')
   $('legend').textContent=host.getAttribute('label')||'بازهٔ زمانی'
   const key='period-'+crypto.getRandomValues(new Uint32Array(1))[0]
   const radios=[]
   let chosen=0
   const select=scrub(ctx,group,options.length,()=>chosen,i=>{
     radios[i].checked=true
     radios[i].focus({preventScroll:true})
     radios[i].dispatchEvent(new Event('change',{bubbles:true}))
   },(x,v,press)=>{
     window.AMLiquid?.pose(host,{x,speed:v,press,count:options.length})
     const dir=group.matches(':dir(rtl)')?-1:1
     const near=Math.max(0,Math.min(options.length-1,Math.round(x)))
     if(radios.length&&group.dataset.nearest!==String(near)){
       group.dataset.nearest=String(near)
       radios.forEach((radio,i)=>radio.parentElement.classList.toggle('ad-near',i===near))
     }
     group.style.setProperty('--position',dir*(x-clamp(v*.005,-.05,.05))*100+'%')
     group.style.setProperty('--wide',1+clamp(Math.abs(v)*.012,0,.12)+press*.035)
     group.style.setProperty('--tall',1-clamp(Math.abs(v)*.005,0,.04)+press*.035)
   })
   if(host.closest('form'))on(host.closest('form'),'reset',()=>{chosen=0;select(0)})
   group.style.setProperty('--count',options.length)
   options.forEach((text,index)=>{
     const label=document.createElement('label')
     const radio=document.createElement('input')
     radio.type='radio';radio.name=key;radio.value=text;radio.defaultChecked=index===0
     label.classList.toggle('ad-near',index===0)
     radios.push(radio)
     const caption=document.createElement('span')
     caption.textContent=text
     label.append(radio,caption)
     group.append(label)
     on(radio,'change',()=>{
       const direction=Math.sign(index-chosen)*(group.matches(':dir(rtl)')?-1:1)
       cue(caption,[{translate:direction*7+'px 0'},{translate:'0 -4px',scale:'1.07',offset:.65},{translate:'0 0',scale:'1'}])
       chosen=index
       select(index)
       emit('change',{index,text})
     })
   })
 })
 define('action','<button class="ad-soft"><span></span></button>',({host,$,on,signal,emit})=>{
   const button=$('button')
   $('span').textContent=host.getAttribute('label')||'انتخاب'
   on(button,'pointerdown',e=>button.style.setProperty('--impact',(e.clientX-button.getBoundingClientRect().left)+'px'))
   on(button,'click',()=>{
     cue($('span'),[{scale:'.9 1.04'},{scale:'1.06 .97',offset:.58},{scale:'1'}])
     emit('action',{label:$('span').textContent})
   })
   if(!host.hasAttribute('liquid'))return
   let x=0,y=.5,press=0
   const paint=()=>window.AMLiquid?.pose(host,{x,y,press})
   const horizontal=AMDesignPro.spring(host,signal,n=>{x=n;paint()})
   const vertical=AMDesignPro.spring(host,signal,n=>{y=n;paint()},.5)
   const weight=AMDesignPro.spring(host,signal,n=>{press=n;paint()})
   on(button,'pointermove',e=>{
     if(reduced(host))return
     const b=button.getBoundingClientRect()
     horizontal.to(2*(e.clientX-b.left)/b.width-1)
     vertical.to((e.clientY-b.top)/b.height)
   })
   on(button,'pointerdown',()=>weight.to(1))
   on(button,'pointerup',()=>weight.to(0))
   for(const event of ['pointerleave','pointercancel','blur'])on(button,event,()=>{
     horizontal.to(0);vertical.to(.5);weight.to(0)
   })
 })
 const clearButton=`<button class="ad-clear" type="button" aria-label="پاک کردن متن" hidden>
 <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" opacity=".14"/><path d="M8 8l8 8m0-8-8 8" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg></button>`
 function clearable({$,on}){
   const input=$('input'),clear=$('.ad-clear')
   const sync=()=>clear.hidden=!input.value||input.disabled||input.readOnly
   const erase=()=>{
     input.value=''
     input.focus({preventScroll:true})
     input.dispatchEvent(new Event('input',{bubbles:true}))
   }
   on(clear,'click',erase)
   on(input,'input',sync)
   on(input,'focus',sync)
   sync()
   return {sync,erase}
 }
 define('field',`<div class="ad-stack">
  <label for="__id__"></label>
  <div class="ad-field"><input id="__id__" class="ad-input" aria-describedby="__id__-hint">`+clearButton+`</div>
  <div class="ad-notes"><small id="__id__-hint"></small><output aria-hidden="true"></output></div>
 </div>`,ctx=>{
   const {host,$,on}=ctx,input=$('input'),note=$('small')
   $('label').textContent=host.getAttribute('label')||'عنوان'
   for(const attr of ['name','value','required','disabled','readonly','minlength','maxlength','placeholder','autocomplete','inputmode','pattern','dir']){
     if(host.hasAttribute(attr))input.setAttribute(attr,host.getAttribute(attr))
   }
   if(['text','email','url','tel'].includes(host.getAttribute('type')))input.type=host.getAttribute('type')
   const {sync}=clearable(ctx)
   const stroke=document.createElement('span')
   stroke.className='as-writing'
   stroke.setAttribute('aria-hidden','true')
   $('.ad-field').append(stroke)
   let touched=false,wasInvalid=false
   const paint=()=>{
     const invalid=touched&&!input.validity.valid
     const fraction=input.maxLength>0?input.value.length/input.maxLength:input.value.length/(input.value.length+6)
     stroke.style.transform='scaleX('+Math.min(1,fraction)+')'
     if(wasInvalid!==invalid){
       cue($('.ad-notes'),invalid?[{translate:'0 -4px'},{translate:'0 3px'},{translate:'0 0'}]:
         [{opacity:.45,translate:'0 4px'},{opacity:1,translate:'0 0'}])
       wasInvalid=invalid
     }
     input.setAttribute('aria-invalid',String(invalid))
     note.textContent=invalid?(host.getAttribute('error')||input.validationMessage):(host.getAttribute('hint')||'')
     $('output').textContent=input.maxLength>=0?number(input.value.length)+' / '+number(input.maxLength):''
     sync()
   }
   const validate=()=>{touched=true;paint()}
   on(input,'input',paint)
   on(input,'blur',validate)
   on(input,'invalid',validate)
   if(input.form)on(input.form,'reset',()=>queueMicrotask(()=>{touched=false;paint()}))
   paint()
 })
 define('search',`<div class="ad-stack">
 <div class="ad-field ad-query">
 <svg class="ad-magnifier" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6" stroke-linecap="round"/></svg>
 <input class="ad-input" type="search" enterkeyhint="search" placeholder="جست‌وجو…" aria-label="جست‌وجو">
 `+clearButton+`
 <button type="button" class="ad-fill" aria-label="فیلترها" aria-controls="__id__" aria-expanded="false">
 <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true"><g><path d="M3 7h18"/><circle cx="15" cy="7" r="3"/></g><g><path d="M3 17h18"/><circle cx="9" cy="17" r="3"/></g></svg></button></div>
 <div id="__id__" role="group" aria-label="فیلترها" class="ad-row ad-options" hidden></div>
 <button type="button" class="ad-chip" hidden><span></span> ×</button>
 </div>`,ctx=>{
   const {host,$,on,emit}=ctx
   const menu=$('.ad-options'),trigger=$('.ad-fill'),input=$('input'),chip=$('.ad-chip')
   const {sync,erase}=clearable(ctx)
   trigger.hidden=host.hasAttribute('plain')
   for(const attr of ['placeholder','name'])if(host.hasAttribute(attr))input.setAttribute(attr,host.getAttribute(attr))
   input.setAttribute('aria-label',host.getAttribute('label')||input.placeholder)
   let filter='',prior=''
   const publish=()=>{
     const value=input.value
     const key=JSON.stringify([value,filter])
     if(key===prior)return
     prior=key
     if(value)cue($('.ad-magnifier circle'),[{scale:'1'},{scale:'.58',offset:.35},{scale:'1.13',offset:.75},{scale:'1'}],'shift')
     emit('query',{query:value,filter})
   }
   const expanded=()=>trigger.getAttribute('aria-expanded')==='true'
   function toggle(open){
     if(expanded()===open)return
     chip.hidden=open||!filter
     AMDesignPro.disclose(trigger,menu,open)
   }
   function select(value){
     filter=value
     for(const el of menu.children)el.setAttribute('aria-pressed',String(el.textContent===filter))
     trigger.setAttribute('aria-label',filter?'فیلتر فعال، '+filter:'فیلترها')
     trigger.classList.toggle('ad-filtered',!!filter)
     chip.firstElementChild.textContent=filter
     chip.setAttribute('aria-label','حذف فیلتر '+filter)
     const source=menu.querySelector('[aria-pressed=true]')?.getBoundingClientRect()
     chip.hidden=!filter
     toggle(false)
     if(filter&&source){
       const dest=chip.getBoundingClientRect()
       cue(chip,[{translate:(source.left-dest.left)+'px '+(source.top-dest.top)+'px',opacity:.45},{translate:'0 0',opacity:1}])
     }
     publish()
   }
   on(chip,'click',()=>{select('');input.focus()})
   on(trigger,'click',()=>toggle(!expanded()))
   on(document,'pointerdown',e=>{if(!host.contains(e.target))toggle(false)})
   on(host,'focusout',e=>{if(e.relatedTarget&&!host.contains(e.relatedTarget))toggle(false)})
   on(host,'keydown',e=>{
     if(e.isComposing)return
     if(e.key==='Escape'&&(expanded()||input.value||filter)){
       e.preventDefault();e.stopPropagation()
       if(expanded()){toggle(false);trigger.focus()}
       else if(input.value)erase()
       else if(filter){select('');input.focus()}
     }
     if(e.target===trigger&&e.key==='ArrowDown'){
       e.preventDefault();toggle(true)
       const first=menu.querySelector('[aria-pressed=true]')||menu.firstElementChild
       first?.focus()
     }else if(menu.contains(e.target)&&['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
       e.preventDefault()
       const step=(e.key==='ArrowRight'?1:-1)*(host.matches(':dir(rtl)')?-1:1)
       const n=menu.children.length,i=[...menu.children].indexOf(e.target)
       menu.children[e.key==='Home'?0:e.key==='End'?n-1:(i+step+n)%n].focus()
     }
   })
   on(input,'input',e=>{if(!e.isComposing)publish()})
   on(input,'compositionend',publish)
   if(input.form)on(input.form,'reset',()=>queueMicrotask(()=>{sync();select('')}))
   host.reset=()=>{input.value='';sync();select('')}
   if(trigger.hidden)return
   for(const name of (host.getAttribute('filters')||'فایل|تصویر|سند').split('|').filter(Boolean)){
     const b=document.createElement('button')
     b.type='button'
     b.textContent=name
     b.setAttribute('aria-pressed','false')
     menu.append(b)
     on(b,'click',()=>{trigger.focus({preventScroll:true});select(filter===name?'':name)})
   }
 })
 define('theme',`<button aria-pressed="false" class="ad-soft">
 <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor"/></svg>
 <span>تم تیره</span></button>`,({host,$,on,emit,signal})=>{
   const root=host.closest('.am'),button=$('button')
   if(!root)return
   let dark=root.dataset.theme==='dark', effect
   $('svg').innerHTML='<circle class="as-sun" cx="12" cy="12" r="6" fill="currentColor"/><path class="as-rays" d="M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1 1M19 19l1 1M4 20l1-1M19 5l1-1" stroke-linecap="round"/><circle class="as-shadow" cx="12" cy="12" r="5.8" stroke="none"/>'
   const sync=()=>button.setAttribute('aria-pressed',String(dark))
   const observer=new MutationObserver(()=>{
     dark=root.dataset.theme==='dark'
     sync()
   })
   observer.observe(root,{attributes:true,attributeFilter:['data-theme']})
   on(signal,'abort',()=>observer.disconnect())
   sync()
   on(signal,'abort',()=>effect?.skipTransition())
   on(button,'click',()=>{
     dark=!dark
     effect?.skipTransition()
     const apply=()=>{
       root.dataset.theme=dark?'dark':'light'
       sync()
       emit('change',{theme:root.dataset.theme})
     }
     if(!host.hasAttribute('reveal'))return apply()
     effect=AMDesignPro.revealTheme(button,apply)
   })
 })
})()
