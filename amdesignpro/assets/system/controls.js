(() => {
 const {define,number,reduced,scrub,clamp}=AMDesignPro
 define('switch',`<button role="switch" aria-checked="false">
  <span class="ad-track"><i></i><i></i></span><span class="ad-label"></span>
 </button>`,ctx=>{
   const {host,$,on,emit}=ctx
   $('.ad-label').textContent=host.getAttribute('label')||'یادآوری'
   const button=$('button'), track=$('.ad-track')
   const [tail,thumb]=track.querySelectorAll('i')
   const index=()=>Number(host.hasAttribute('checked'))
   function set(i){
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
 <span class="ad-slider-bed"><input type="range" min="0" max="100" step="1"></span></label><output></output>`,({host,$,on,emit})=>{
   $('span').textContent=host.getAttribute('label')||'شدت نور'
   const input=$('input')
   input.value=host.getAttribute('value')||'62'
   let pressure=0
   const force=AMDesignPro.spring(host,host.life.signal,t=>{
     pressure=t
     window.AMLiquid?.pose(host,{x:input.valueAsNumber/100,press:pressure})
   })
   on(input,'pointerdown',()=>force.to(1))
   for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])on(input,event,()=>force.to(0))
   function paint(){
     const value=input.valueAsNumber
     window.AMLiquid?.pose(host,{x:value/100,press:pressure})
     $('output').textContent=number(value)+'٪'
     input.style.setProperty('--level',value+'%')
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
     group.style.setProperty('--position',dir*(x-clamp(v*.012,-.16,.16))*100+'%')
     group.style.setProperty('--wide',1+clamp(Math.abs(v)*.037,0,.52)+press*.035)
     group.style.setProperty('--tall',1-clamp(Math.abs(v)*.012,0,.15)+press*.10)
   })
   if(host.closest('form'))on(host.closest('form'),'reset',()=>{chosen=0;select(0)})
   group.style.setProperty('--count',options.length)
   options.forEach((text,index)=>{
     const label=document.createElement('label')
     const radio=document.createElement('input')
     radio.type='radio';radio.name=key;radio.value=text;radio.defaultChecked=index===0
     radios.push(radio)
     label.append(radio,text)
     group.append(label)
     on(radio,'change',()=>{
       chosen=index
       select(index)
       emit('change',{index,text})
     })
   })
 })
 define('action','<button class="ad-soft"><span></span></button>',({host,$,on,signal,emit})=>{
   const button=$('button')
   $('span').textContent=host.getAttribute('label')||'انتخاب'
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
   on(button,'click',()=>emit('action',{label:$('span').textContent}))
 })
 define('search',`<div class="ad-stack">
 <div class="ad-row"><input class="ad-input" type="search" placeholder="جست‌وجو…" aria-label="جست‌وجو">
 <button class="ad-fill" aria-label="فیلترها" aria-controls="__id__" aria-expanded="false">
 <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 7h9m4 0h7M2 17h3m4 0h13"/><circle cx="13" cy="7" r="2"/><circle cx="7" cy="17" r="2"/></svg></button></div>
 <div id="__id__" class="ad-row ad-options" hidden></div></div>`,({host,$,on,emit,animate})=>{
   const menu=$('.ad-options'),trigger=$('button'),input=$('input')
   let filter='',prior=''
   const publish=()=>{
     const value=input.value
     const key=JSON.stringify([value,filter])
     if(key===prior)return
     prior=key
     emit('query',{query:value,filter})
   }
   function toggle(open){
     menu.hidden=!open
     trigger.setAttribute('aria-expanded',String(open))
     if(open){
       const from=trigger.getBoundingClientRect()
       const positions=Array.from(menu.children,el=>[el,el.getBoundingClientRect()])
       for(const [el,to] of positions){
         const x=from.left-to.left+(from.width-to.width)/2
         const y=from.top-to.top+(from.height-to.height)/2
         animate(el,[
           {transform:'translate('+x+'px,'+y+'px) scale(.35)',opacity:0},
           {transform:'translate('+x*.2+'px,'+y*.06+'px) scale(.94,1.05)',opacity:.92,offset:.62},
           {transform:'none',opacity:1}
         ],Math.min(370,265+Math.abs(x)*.36))
       }
     }
   }
   on(trigger,'click',()=>toggle(menu.hidden))
   on(host,'keydown',e=>{
     if(e.key==='Escape'&&!menu.hidden){
       e.preventDefault();e.stopPropagation();toggle(false);trigger.focus()
     }
   })
   on(input,'input',e=>{if(!e.isComposing)publish()})
   on(input,'compositionend',publish)
   for(const name of (host.getAttribute('filters')||'فایل|تصویر|سند').split('|')){
     const b=document.createElement('button')
     b.textContent=name
     b.setAttribute('aria-pressed','false')
     menu.append(b)
     on(b,'click',()=>{
       filter=filter===name?'':name
       for(const el of menu.children)el.setAttribute('aria-pressed',String(el.textContent===filter))
       trigger.setAttribute('aria-label',filter?'فیلتر فعال، '+filter:'فیلترها')
       trigger.classList.toggle('ad-filtered',!!filter)
       publish()
     })
   }
 })
 define('theme',`<button aria-pressed="false" class="ad-soft">
 <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor"/></svg>
 <span>تم تیره</span></button>`,({host,$,on,emit,signal})=>{
   const root=host.closest('.am'),button=$('button')
   if(!root)return
   let dark=root.dataset.theme==='dark', effect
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
     if(reduced(host)||!document.startViewTransition||!host.hasAttribute('reveal'))return apply()
     const box=button.getBoundingClientRect(), x=box.left+box.width/2, y=box.top+box.height/2
     const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))
     const html=document.documentElement
     html.classList.add('ad-reveal')
     const transition=document.startViewTransition(apply)
     effect=transition
     transition.ready.then(()=>{
       if(effect!==transition||reduced(host))return
       // Keep identical vertex counts so the snapshot interpolates as a single contour.
       const contour=t=>'polygon('+Array.from({length:96},(_,i)=>{
         const a=i*Math.PI/48
         const wave=.14*Math.sin(5*a+4*t)+.06*Math.cos(9*a-2*t)+.034*Math.sin(17*a+7*t)
         const r=radius*1.04*t*(1+wave*Math.sin(Math.PI*t))
         return (x+r*Math.cos(a)).toFixed(1)+'px '+(y+r*Math.sin(a)).toFixed(1)+'px'
       }).join(',')+')'
       html.animate({clipPath:[0,.13,.29,.5,.74,1].map(contour)},
        {duration:590,easing:'cubic-bezier(.35,.1,.16,1)',pseudoElement:'::view-transition-new(root)'})
     }).catch(()=>{})
     transition.finished.finally(()=>{
       if(effect===transition){html.classList.remove('ad-reveal');effect=null}
     })
   })
 })
})()
