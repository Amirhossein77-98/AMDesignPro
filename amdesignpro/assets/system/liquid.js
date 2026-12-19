/* Optional enhancement. One demand-driven GL context per document, native inputs above it. */
(() => {
 'use strict'
 const members=new Map(), queue=new Set()
 const forced=matchMedia('(forced-colors: active)')
 const opaque=matchMedia('(prefers-reduced-transparency: reduce)')
 const reduced=AMDesignPro.reduced
 let engine,life,request=0,offscreen
 const {clamp}=AMDesignPro
 const io=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
     const view=members.get(target)
     if(!view)continue
     view.visible=isIntersecting
     if(isIntersecting)schedule(view)
   }
 })
 const resize=new ResizeObserver(entries=>{
   for(const {target} of entries){
     const view=members.get(target)
     if(view){view.dirty=true;schedule(view)}
   }
 })
 function enabled(v){
   return !opaque.matches&&!forced.matches&&!v.host.closest('[data-glass="off"]')&&v.host.hasAttribute('liquid')
 }
 function schedule(view){
   if(!view.visible||view.signal.aborted||document.hidden)return
   queue.add(view)
   if(!request)request=requestAnimationFrame(flush)
 }
 function refresh(){
   members.forEach(v=>{
     v.dirty=true
     if(!enabled(v))v.host.removeAttribute('data-optics')
     schedule(v)
   })
 }
 function flush(){
   request=0
   const batch=[...queue]
   queue.clear()
   if(document.hidden)return
   for(const v of batch){
     if(!v.visible||v.signal.aborted)continue
     if(!enabled(v)){v.host.removeAttribute('data-optics');continue}
     if(!engine){
       life=new AbortController()
       offscreen=document.createElement('canvas')
       engine=new AMGlass.Lens(offscreen,null,life.signal,state=>{
         if(state==='webgl2'){
           if(engine)refresh()
         }else members.forEach(entry=>entry.host.removeAttribute('data-optics'))
       })
     }
     if(engine.ready)draw(v)
   }
 }
 // A local rail is a real texture. For artwork, sample the visible source canvas directly.
 function paintRail(v,w,h){
   const {source,host,kind}=v
   const d=Math.min(2,devicePixelRatio)
   source.width=Math.ceil(w*d);source.height=Math.ceil(h*d)
   const c=source.getContext('2d')
   c.scale(d,d)
   const dark=!!host.closest('[data-theme=dark]')
   const grad=c.createLinearGradient(0,0,w,h)
   const strong=kind==='slider'||kind==='switch'&&host.hasAttribute('checked')
   const stops=strong?['#5040b6','#9273ff','#5c4fe0','#a091ff']:
     dark?['#27334e','#514584','#2a354d']:['#eceffc','#cecaff','#f5efff','#dcdff9']
   stops.forEach((color,i)=>grad.addColorStop(i/(stops.length-1),color))
   c.fillStyle=grad;c.fillRect(0,0,w,h)
   c.strokeStyle=strong?'#ffffff65':'#ffffffa0';c.lineWidth=1
   if(kind==='slider'){
     const bar=document.createElement('canvas')
     bar.width=source.width;bar.height=source.height
     bar.getContext('2d').drawImage(source,0,0)
     c.fillStyle=getComputedStyle(host).getPropertyValue('--am-paper').trim()||'#fff'
     c.fillRect(0,0,w,h)
     c.beginPath();c.roundRect(0,h/2-6,w,12,6);c.clip()
     c.drawImage(bar,0,0,w,h)
   }
   for(let x=-h;x<w;x+=strong?8:15){
     c.beginPath();c.moveTo(x,h);c.bezierCurveTo(x+h*.35,h*.8,x+h*.3,h*.25,x+h,0);c.stroke()
   }
   v.revision++
 }
 function draw(v){
   const {host,track,kind,out,source,plot}=v
   if(v.dirty){
     const area=track.getBoundingClientRect()
     const bounds=v.own?area:source.getBoundingClientRect()
     if(!area.width||!area.height||!bounds.width||!bounds.height)return
     v.layout={w:area.width,h:area.height,ox:area.left-bounds.left,oy:area.top-bounds.top,
       width:bounds.width,height:bounds.height,rtl:track.matches(':dir(rtl)')}
     if(v.own){
       const railKey=[area.width,area.height,devicePixelRatio,host.hasAttribute('checked'),host.closest('.am')?.dataset.theme].join('/')
       if(v.railKey!==railKey){paintRail(v,area.width,area.height);v.railKey=railKey}
     }
     v.dirty=false
   }
   const {w,h,ox,oy,width,height,rtl}=v.layout
   let {x=0,speed=0,press=0,count=1,y=.5}=v.pose
   if(reduced(host)){speed=press=0}
   const dir=rtl?-1:1
   let cx=w/2,cy=h/2,rx=w/2-2,ry=h/2-2
   if((kind==='segments'||kind==='nav')){
     const unit=w/count
     cx=rtl?w-unit*(x+.5):unit*(x+.5)
     rx=unit/2-2
   }else if(kind==='switch'){
     cx=rtl?w-18-x*(w-36):18+x*(w-36)
     rx=ry=15
   }else if(kind==='slider'){
     cx=19+(rtl?1-x:x)*(w-38)
     rx=20;ry=16
   }else if(kind==='action'){
     cx+=x*3;cy+=(y-.5)*4
   }
   const stretch=Math.min(.24,Math.abs(speed)*.028)
   rx=Math.max(4,rx*(1+stretch+press*.04))
   ry=Math.max(4,ry*(1-stretch*.38+press*.09))
   // Keep a fixed backing size throughout a gesture.
   const unit=(kind==='segments'||kind==='nav')?w/count:kind==='switch'?32:kind==='slider'?42:w
   const bw=Math.ceil(unit*1.3+24),bh=Math.ceil(h*1.16+24)
   engine.use(source,v.own?v.revision:Number(source.dataset.revision||0))
   engine.size(bw,bh,1.65)
   const ratio=Math.min(rx,ry)
   engine.draw({width,height,x:ox+cx,y:oy+cy,rx,ry,radius:ratio,ior:1.51,
     depth:ratio*(.57+press*.08),gap:ratio*.56,dispersion:.006,
     tiltX:kind==='action'?x*.19:dir*clamp(speed*.016,-.18,.18),tiltY:(y-.5)*.27+press*.04})
   if(out.width!==offscreen.width)out.width=offscreen.width
   if(out.height!==offscreen.height)out.height=offscreen.height
   out.style.width=bw+'px';out.style.height=bh+'px'
   out.style.transform='translate3d('+(Math.round(ox+cx-bw/2)-ox)+'px,'+(Math.round(oy+cy-bh/2)-oy)+'px,0)'
   plot.globalCompositeOperation='copy'
   plot.drawImage(offscreen,0,0)
   if(!host.hasAttribute('data-optics'))host.dataset.optics='webgl2'
 }
 function attach(host,signal){
   if(!window.AMGlass||!host.hasAttribute('liquid'))return
   const kind=host.localName.slice(3)
   const selector={nav:'nav',switch:'.ad-track',slider:'.ad-slider-bed',segments:'fieldset > div',action:'button'}[kind]
   if(!selector)return
   const track=host.querySelector(selector)
   if(!track)return
   const plane=host.closest('[data-liquid-scene]')?.querySelector('canvas[data-plane]')
   const source=plane||document.createElement('canvas')
   const out=document.createElement('canvas')
   out.setAttribute('aria-hidden','true')
   out.className='ad-optical'
   if(!plane){
     source.className='ad-rail'
     source.setAttribute('aria-hidden','true')
     track.prepend(source)
   }
   track.prepend(out)
   const v={host,track,out,signal,kind,source,own:!plane,pose:host.liquidPose||{},
     plot:out.getContext('2d'),revision:0,visible:false,dirty:true}
   members.set(host,v)
   io.observe(host);resize.observe(host)
   if(plane)plane.addEventListener('am-redraw',()=>{v.dirty=true;schedule(v)},{signal})
   const mo=new MutationObserver(()=>{v.dirty=true;schedule(v)})
   const root=host.closest('.am')||host
   mo.observe(root,{attributes:true,attributeFilter:['data-glass','data-theme','dir']})
   mo.observe(host,{attributes:true,attributeFilter:['liquid','checked']})
   signal.addEventListener('abort',()=>{
     members.delete(host);queue.delete(v)
     mo.disconnect();resize.unobserve(host);io.unobserve(host)
     host.removeAttribute('data-optics')
     if(![...members.values()].some(other=>other.source===source))engine?.release(source)
     if(!members.size){life?.abort();engine=life=offscreen=null}
   },{once:true})
 }
 function pose(host,data){
   if(!host.hasAttribute('liquid'))return
   host.liquidPose=data
   const v=members.get(host)
   if(v){v.pose=data;schedule(v)}
 }
 function redraw(canvas){
   canvas.dataset.revision=String(Number(canvas.dataset.revision||0)+1)
   canvas.dispatchEvent(new Event('am-redraw'))
 }
 // Remeasure art-relative offsets after the product changes its layout.
 function realign(){
   for(const view of members.values()){
     if(!view.own){view.dirty=true;schedule(view)}
   }
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 for(const media of [opaque,forced])media.addEventListener('change',refresh)
 // Keep author-provided links/buttons intact. The host owns routing and aria-current.
 customElements.define('am-nav',class extends HTMLElement{
   connectedCallback(){
     this.controller=new AbortController()
     const {signal}=this.controller
     queueMicrotask(()=>{
       if(signal.aborted)return
       const track=this.querySelector('nav')
       if(!track)return
       const items=[...track.querySelectorAll('button,a')]
       if(items.length<2)return
       this.classList.add('amd')
       const current=()=>Math.max(0,items.findIndex(b=>b.hasAttribute('aria-current')))
       const gesture=AMDesignPro.bind(track,items.length,current,i=>items[i].click(),(x,speed,press)=>{
         const sign=track.matches(':dir(rtl)')?-1:1
         track.style.setProperty('--nav-count',items.length)
         track.style.setProperty('--nav-x',sign*x*100+'%')
         track.style.setProperty('--notch',1+Math.min(1.6,Math.abs(speed)*.13)+press*.4)
         track.style.setProperty('--nav-width',1+Math.min(.09,Math.abs(speed)*.01)+press*.025)
         pose(this,{x,speed,press,count:items.length})
       })
       const observer=new MutationObserver(()=>gesture.select(current()))
       items.forEach(b=>observer.observe(b,{attributes:true,attributeFilter:['aria-current']}))
       attach(this,signal)
       signal.addEventListener('abort',()=>{
         observer.disconnect();gesture.dispose()
         track.querySelectorAll('.ad-optical,.ad-rail').forEach(el=>el.remove())
       },{once:true})
     })
   }
   disconnectedCallback(){this.controller?.abort()}
 })
 window.AMLiquid=Object.freeze({attach,pose,refresh,redraw,realign,
   stats:()=>({controls:members.size,contexts:engine?.ready?1:0,frames:engine?.frames||0,
      textures:engine?.textures?.size||0,uploads:engine?.uploads||0})})
})()
