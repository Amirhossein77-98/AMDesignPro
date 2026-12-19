/* Interactive reference surfaces. No DOM capture or network access. */
(() => {
 const {define,clamp,spring,reduced}=AMDesignPro
 const names=['عدسی','نوار شناور','کلید','قطره‌ها']
 const hints=[
  'شیشه را بکشید یا با کلیدهای جهت جابه‌جا کنید. برای تغییر فرم، روی آن بزنید.',
  'نشانگر را بین سه ابزار بکشید یا ابزار را انتخاب کنید.',
  'دستگیره را بکشید یا برای تغییر وضعیت روی کلید بزنید.',
  'قطره را نزدیک دایرهٔ وسط ببرید و دوباره جدا کنید.'
 ]
 const tools=['خانه','علاقه‌مندی‌ها','پیام‌ها']
 const icons=[
  'M3 10 12 3 21 10V21H15V14H9V21H3Z',
  'M12 21C-5 10 5-1 12 7 19-1 29 10 12 21Z',
  'M4 4H20V17H11L5 21V17H4Z M8 9H16 M8 12H13'
 ]
 // Draw once per image or size change. Both the DOM and shader use this exact bitmap.
 function artwork(canvas,kind,photo){
   const c=canvas.getContext('2d',{alpha:false}), w=canvas.width,h=canvas.height
   c.resetTransform()
   if(kind==='photo'&&photo){
     const s=Math.max(w/photo.width,h/photo.height)
     c.drawImage(photo,(w-photo.width*s)/2,(h-photo.height*s)/2,photo.width*s,photo.height*s)
     return
   }
   if(kind==='grid'){
     c.fillStyle='#ecebfc';c.fillRect(0,0,w,h)
     const unit=Math.max(14,Math.round(Math.min(w,h)/16))
     for(let i=0;i*unit<Math.max(w,h);i++){
       c.fillStyle=i%4?'#625eaa':'#231b51'
       const line=i%4?1:3
       c.fillRect(i*unit,0,line,h);c.fillRect(0,i*unit,w,line)
     }
     c.fillStyle='#ef5631';c.fillRect(w*.49,0,w*.02,h)
     return
   }
   // Original layered paper artwork with fine ridges to make ray bending legible.
   c.translate(w/2,h/2)
   const scale=Math.max(w/1060,h/640)
   c.scale(scale,scale)
   const dusk=kind==='dusk'
   const wash=c.createLinearGradient(-200,-340,190,275)
   wash.addColorStop(0,dusk?'#090e26':'#f4edff')
   wash.addColorStop(1,dusk?'#302477':'#9aa7ff')
   c.fillStyle=wash;c.fillRect(-600,-360,1200,720)
   function band(x,y,angle,rx,ry,colors){
     c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry)
     const blend=c.createRadialGradient(-.14,.15,.31,0,0,1)
     colors.forEach((color,i)=>blend.addColorStop(i/(colors.length-1),color))
     c.beginPath();c.arc(0,0,1,0,Math.PI*2)
     c.fillStyle=blend;c.fill()
     for(let i=0;i<38;i++){
       c.beginPath();c.arc(0,0,1-i*.015,0,Math.PI*2)
       c.lineWidth=.0026;c.strokeStyle='rgba(255,255,255,'+(.33-i*.008)+')';c.stroke()
     }
     c.restore()
   }
   band(-340,-318,-.61,634,420,dusk?['#200a53','#4464ff','#a293ff']:['#ff4e6c','#ff7b45','#ffe599'])
   band(310,-156,-.58,499,254,dusk?['#30218a','#663cff','#fe87fc']:['#4e27b4','#9653fa','#e9baff'])
   band(-297,183,-.67,527,207,dusk?['#0a174a','#1c53ee','#51edf3']:['#3337b6','#6b56f8','#c6cbff'])
   band(307,297,-.62,493,311,dusk?['#020a23','#101b5f','#4558fb']:['#ec3967','#ff6746','#ffdc93'])
   band(-12,483,.34,560,298,dusk?['#100836','#390f86','#b049ff']:['#49169b','#9e49ec','#f4c3ff'])
 }
 define('studio',`<div class="ag-shell">
   <div class="ag-stage" dir="ltr">
    <canvas class="ag-source" aria-hidden="true"></canvas>
    <div class="as-optical">
    <canvas class="ag-gl" aria-hidden="true"></canvas>
    <div class="ag-object" aria-hidden="true"></div>
    <div class="ag-object ag-static" aria-hidden="true" hidden></div>
    </div>
    <button class="ag-handle" aria-label="جابه‌جایی و تغییر فرم عدسی"></button>
    <div class="ag-dock" role="group" aria-label="ابزارها"></div>
    <button class="ag-toggle" role="switch" aria-checked="false" aria-label="روشنایی"><span></span></button>
    <span class="as-edge" aria-hidden="true"></span>
    <span class="ag-render" dir="auto"></span>
   </div>
   <div class="ag-side">
    <div class="ag-title"><span lang="en" dir="ltr">AM / OPTICS</span><a href="glass.html">نمای مستقل ↗</a></div>
    <h2>شیشهٔ مایع</h2>
    <div class="ag-modes" role="group" aria-label="نوع شیشه"></div>
    <p class="ag-hint"></p>
    <label class="ag-range">ضریب شکست <input class="ag-ior" type="range" dir="ltr" min="100" max="180" value="150"><output></output></label>
    <div class="ag-themes" role="group" aria-label="پس‌زمینه">
      <button aria-label="مرجانی" data-art="coral" aria-pressed="true"></button>
      <button aria-label="شفق" data-art="dusk" aria-pressed="false"></button>
      <button aria-label="شبکهٔ آزمایش" data-art="grid" aria-pressed="false"></button>
      <button class="ag-pick">تصویر خودم</button>
      <input type="file" accept="image/png,image/jpeg,image/webp" hidden>
    </div>
    <div class="ag-foot"><button class="ag-compare" aria-pressed="false">بدون شیشه</button>
    <details><summary>تنظیمات نور</summary>
      <label>ضخامت<input class="ag-depth" type="range" min="4" max="40" value="24" dir="ltr"></label>
      <label>ماتی<input class="ag-frost" type="range" min="0" max="40" value="0" dir="ltr"></label>
      <label><input type="checkbox" class="ag-prism" checked> پاشندگی رنگ</label>
    </details></div>
    <small class="ag-status" role="status"></small>
   </div>
 </div>`,ctx=>{
   const {host,$,signal,on,emit}=ctx
   const stage=$('.ag-stage'),source=$('.ag-source'),canvas=$('.ag-gl')
   const handle=$('.ag-handle'),dock=$('.ag-dock'),toggle=$('.ag-toggle'),placeholder=$('.ag-object')
   const ior=$('.ag-ior'),depth=$('.ag-depth'),frost=$('.ag-frost'),prism=$('.ag-prism')
   const status=$('.ag-status'),renderer=$('.ag-render'),fixedBead=$('.ag-static')
   const reducedGlass=matchMedia('(prefers-reduced-transparency: reduce)')
   const root=host.closest('.am')||host
   let lens,mode=0,kind='coral',photo,photoVersion=0,width=0,height=0,r=0
   let visible=false,dirty=true,raf=0,drag,turned=false,choice=1,round=true,compare=false
   let px=.52,py=.5,pressure=0,corner=1,stretch=0,velocity=0
   const contrast=matchMedia('(forced-colors: active)')
   const disabled=()=>root.dataset.glass==='off'||reducedGlass.matches||contrast.matches
   let adaptive=false,slowFrames=0,lastDraw=0,recover
   function returnToFull(){
     slowFrames=0;lastDraw=0
     if(adaptive&&active()){adaptive=false;layout();invalidate()}
   }
   const active=()=>visible&&!document.hidden&&!signal.aborted
   const targets=()=>mode===1?(.5+(choice-1)*unit()/width):mode===2?.5+(turned?1:-1)*unit()*.54/width:.52
   const unit=()=>Math.min(94,width*.24)
   let lastShape=null,from=null,progress=1
   const blend=spring(host,signal,t=>{
     progress=clamp(t)
     if(t===1&&from){from=null;layout()}
     invalidate()
   },1,19,.97)
   const dockButtons=tools.map((label,i)=>{
     const b=document.createElement('button')
     b.setAttribute('aria-label',label)
     b.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>'
     dock.append(b)
     on(b,'click',()=>pick(i))
     return b
   })
   function invalidate(){
     if(!raf&&active())raf=requestAnimationFrame(render)
   }
   const axisX=spring(host,signal,(x,v)=>{px=x;velocity=v;invalidate()},px,20,.77)
   const axisY=spring(host,signal,y=>{py=y;invalidate()},py,20,.77)
   const force=spring(host,signal,x=>{pressure=x;invalidate()},0,23,.76)
   const morph=spring(host,signal,x=>{corner=x;invalidate()},1,16,.8)
   const shear=spring(host,signal,x=>{stretch=x;invalidate()},0,19,.76)
   function pick(i){
     choice=i
     dockButtons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
     axisX.to(targets())
     emit('select',{index:i,label:tools[i]})
   }
   function switchTo(next){
     turned=next
     toggle.setAttribute('aria-checked',String(next))
     axisX.to(targets())
     emit('toggle',{checked:next})
   }
   on(toggle,'click',()=>switchTo(!turned))
   on(handle,'click',()=>{
     if(mode===0){
       round=!round;morph.to(round?1:.32)
       handle.setAttribute('aria-pressed',String(!round))
     }else if(mode===3){
       axisX.to(px>.56?.5:.5+Math.min(.28,2.7*r/width));axisY.to(.5)
     }
   })
   function layout(){
     if(!width)return
     r=Math.min(100,width*.205,height*.245)
     if(mode===3)r*=.56
     if(mode===1)r=unit()*.39
     if(mode===2)r=unit()*.46
     const u=unit()
     dock.style.width=(u*3)+'px'
     toggle.style.width=(u*2)+'px'
     toggle.style.height=(u*.92)+'px'
     // Includes the peak spring deformation and the penumbra. Never resize per pointer event.
     const bounds=[[2.56,2.22],[2.96,2.22],[2.56,2.22],[5.36,5.02]][mode]
     const oldW=from?Math.abs(from.x-from.bx)+Math.max(from.rx,from.bead)*2:0
     const oldH=from?Math.abs(from.y-from.by)+Math.max(from.ry,from.bead)*2:0
     lens?.size(Math.max(oldW,bounds[0]*r)+32,Math.max(oldH,bounds[1]*r)+38,adaptive?.84:1.65)
   }
   function render(time){
     raf=0
     if(!active()||!width||!height)return
     const off=disabled()
     host.toggleAttribute('data-opaque',off)
     if(dirty){
       const s=Math.min(2,Math.sqrt(1350000/(width*height)))
       source.width=Math.round(width*s);source.height=Math.round(height*s)
       artwork(source,kind,photo)
       dirty=false
       lens?.upload()
     }
     if(!off&&!compare&&!lens && window.AMGlass){
       lens=new AMGlass.Lens(canvas,source,signal,state=>{
         host.dataset.renderer=state
         if(lens)invalidate()
       })
       layout()
     }
     const glOn=!!lens?.ready&&!off&&!compare
     canvas.hidden=!glOn&&!(swiping&&compare&&lens?.ready&&!off)
     placeholder.hidden=glOn||(compare&&!swiping)||(swiping&&compare&&lens?.ready&&!off)
     fixedBead.hidden=placeholder.hidden||mode!==3
     if(!fixedBead.hidden){
       fixedBead.style.width=fixedBead.style.height=r*1.9+'px'
     }
     const caption=compare?'تصویر اصلی':glOn?'WebGL 2':off?'سطح مات':host.dataset.renderer==='lost'?'بازیابی شیشه':'نمای ساده'
     if(renderer.textContent!==caption)renderer.textContent=caption
     for(const input of [ior,depth,prism,frost]){
       if(input.disabled===glOn)input.disabled=!glOn
     }
     const fixed=mode===1||mode===2
     const p=reduced(host)?0:pressure
     const dx=reduced(host)?0:clamp(velocity*.04+stretch,-.26,.26)
     const radius=r*(1+p*.09)
     const rx=radius*((mode===1?1.18:1)+Math.abs(dx)*.56)
     const ry=radius*(1-Math.abs(dx)*.25)
     const x=clamp(px*width,rx+3,width-rx-3)
     const y=fixed?height/2:clamp(py*height,ry+3,height-ry-3)
     const roundness=mode===0?clamp(corner,.27):1
     const br=Math.min(rx,ry)*roundness
     const bx=mode===3?width/2:x,by=mode===3?height/2:y
     const frame={width,height,x,y,rx,ry,radius:br,bead:mode===3?r*.95:0,bx,by,
       ior:ior.valueAsNumber/100,depth:depth.valueAsNumber*radius/86,
       gap:radius*.24,dispersion:prism.checked?.008:0,softness:frost.valueAsNumber/10,
       tiltX:dx*.27,tiltY:p*.035}
     if(from&&progress<1){
       for(const key of ['x','y','rx','ry','radius','depth','gap','bx','by','bead']){
         frame[key]=from[key]+(frame[key]-from[key])*progress
       }
     }
     lastShape=frame
     if(glOn){
       const interval=time-lastDraw
       lastDraw=time
       // Avoid allocation thrash on single long frames. Step down once per busy burst.
       if(interval>90)slowFrames=0
       else if(interval>24)slowFrames++
       else slowFrames=Math.max(0,slowFrames-1)
       if(!adaptive&&slowFrames>=4){adaptive=true;layout()}
       if(adaptive){
         clearTimeout(recover)
         recover=setTimeout(returnToFull,220)
       }
       lens.draw(frame)
     }
     for(const el of [handle,placeholder]){
       el.style.width=frame.rx*2+'px';el.style.height=frame.ry*2+'px'
       el.style.transform='translate3d('+(frame.x-frame.rx)+'px,'+(frame.y-frame.ry)+'px,0)'
       el.style.borderRadius=frame.radius+'px'
     }
     if(mode===1)dockButtons.forEach((b,i)=>{
       const a=Math.max(0,1-Math.abs((x-width/2)/unit()-(i-1)))
       b.firstChild.style.transform='scale('+(1+a*.17)+')'
     })
   }
   if(location.pathname.endsWith('/glass.html'))$('.ag-title a').hidden=true
   function updateSize(){
     const w=stage.clientWidth,h=stage.clientHeight
     if(!w||!h||w===width&&h===height)return
     width=w;height=h;dirty=true
     from=lastShape=null
     blend.hold(1);layout()
     if(mode===1||mode===2)axisX.hold(targets())
     invalidate()
   }
   const modes=names.map((text,i)=>{
     const b=document.createElement('button')
     b.textContent=text
     $('.ag-modes').append(b)
     on(b,'click',()=>change(i))
     return b
   })
   function change(i){
     cancel()
     if(lastShape&&mode!==i&&!reduced(host)){
       from=lastShape
       blend.hold(0)
       blend.to(1)
     }
     mode=i
     host.dataset.mode=String(i)
     modes.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===mode)))
     handle.hidden=i===1||i===2
     dock.hidden=i!==1
     toggle.hidden=i!==2
     dockButtons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===choice)))
     handle.setAttribute('aria-label',i===3?'جابه‌جایی و اتصال قطره‌ها':'جابه‌جایی و تغییر فرم عدسی')
     handle.removeAttribute('aria-pressed')
     $('.ag-hint').textContent=hints[i]
     layout()
     const split=width?Math.min(.18,2.4*r/width):.18
     axisX.hold(i===3?.5+split:width?targets():.52)
     axisY.hold(.5)
     invalidate()
   }
   let swallow=false
   on(stage,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||drag)return
     const target=e.target.closest('button')
     if(!target||compare)return
     swallow=false
     wipe?.finish()
     if(from){
       const current=lastShape
       blend.hold(1)
       if(mode===0||mode===3){axisX.hold(current.x/width);axisY.hold(current.y/height)}
     }
     const rect=stage.getBoundingClientRect()
     const local=(e.clientX-rect.left)/width
     const anchor=mode===1&&Math.abs(local-px)*width>unit()*.6?local:px
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,px,py,anchor,move:false,last:e.clientX,time:e.timeStamp,v:0}
     if(mode===0||mode===3)target.setPointerCapture(e.pointerId)
     axisX.hold(px);axisY.hold(py);force.to(1)
   })
   on(stage,'pointermove',e=>{
     if(!drag||e.pointerId!==drag.id)return
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y
     if(!drag.move){
       if((mode===1||mode===2)&&Math.abs(dy)>Math.abs(dx))return
       if(Math.hypot(dx,dy)<4)return
       drag.move=true;stage.setPointerCapture(e.pointerId)
     }
     const dt=Math.max(6,e.timeStamp-drag.time)
     drag.v=clamp((e.clientX-drag.last)*1000/width/dt,-3,3)
     drag.time=e.timeStamp;drag.last=e.clientX
     const u=unit()/width
     const limit=mode===1?u:mode===2?u*.54:mode===3?Math.min(r*2.78/width,.5-r/width):.5-r/width
     axisX.hold(clamp(drag.anchor+dx/width,.5-limit,.5+limit))
     if(mode===0||mode===3){
       const bound=mode===3?Math.min(r*2.78/height,.5-r/height):.5-r/height
       axisY.hold(clamp(drag.py+dy/height,.5-bound,.5+bound))
     }
     shear.hold(drag.v*.075);shear.to(0)
   })
   function cancel(){
     if(!drag)return
     const old=drag
     drag=null;swallow=old.move
     if(stage.hasPointerCapture(old.id))stage.releasePointerCapture(old.id)
     axisX.to(mode===1||mode===2?targets():old.px,0)
     axisY.to(old.py,0);force.to(0)
   }
   on(window,'pointerup',e=>{
     if(!drag||drag.id!==e.pointerId)return
     const old=drag;drag=null;swallow=old.move;force.to(0)
     if(!old.move){
       if(mode===1||mode===2)axisX.to(targets())
       return
     }
     const v=e.timeStamp-old.time<75?old.v:0
     const projection=px+v*.054
     if(mode===1)pick(clamp(Math.round((projection-.5)*width/unit())+1,0,2))
     if(mode===2)switchTo(projection>.5)
     if(mode===1||mode===2)axisX.to(targets(),v)
   })
   stage.addEventListener('click',e=>{
     if(swallow&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
     swallow=false
   },{capture:true,signal})
   on(stage,'lostpointercapture',e=>{if(e.target===stage&&e.pointerId===drag?.id)cancel()})
   on(window,'blur',cancel)
   on(stage,'pointercancel',cancel)
   on(document,'keydown',e=>{if(e.key==='Escape')cancel()})
   on(handle,'keydown',e=>{
     if(from)blend.hold(1)
     const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
     if(!keys[e.key])return
     e.preventDefault()
     const [a,b]=keys[e.key],step=e.shiftKey?32:12
     const lx=mode===3?Math.min(.5-r/width,2.78*r/width):.5-r/width
     const ly=mode===3?Math.min(.5-r/height,2.78*r/height):.5-r/height
     axisX.hold(clamp(px+a*step/width,.5-lx,.5+lx))
     axisY.hold(clamp(py+b*step/height,.5-ly,.5+ly))
   })
   function settings(){
     $('output').textContent=(ior.valueAsNumber/100).toFixed(2)
     invalidate()
   }
   for(const el of [ior,depth,frost,prism])on(el,'input',settings)
   let swiping=false,wipe
   on($('.ag-compare'),'click',()=>{
     compare=!compare
     stage.inert=compare
     host.toggleAttribute('data-original',compare)
     // Clip the existing optical layer and stop drawing while it leaves.
     const full='inset(0 0 0 0)',empty='inset(0 0 0 100%)'
     const pass=AMDesignPro.cue($('.as-optical'),[
       {clipPath:compare?full:empty},{clipPath:compare?empty:full}
     ],'reveal')
     wipe=pass
     swiping=!!pass
     const settle=()=>{
       if(wipe!==pass||signal.aborted)return
       swiping=false
       invalidate()
     }
     if(pass)pass.finished.then(settle,settle)
     AMDesignPro.cue($('.as-edge'),[
       {translate:compare?'0 0':'100% 0',opacity:0},
       {opacity:1,offset:.36},
       {translate:compare?'100% 0':'0 0',opacity:0}
     ],'reveal')
     $('.ag-compare').setAttribute('aria-pressed',String(compare))
     invalidate()
   })
   const pickPhoto=$('.ag-pick'),file=$('input[type=file]')
   const scenes=[...host.querySelectorAll('[data-art]')]
   function artworkChanged(next){
     kind=next;dirty=true
     scenes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.art===kind)))
     pickPhoto.setAttribute('aria-pressed',String(kind==='photo'))
     status.textContent=''
     invalidate()
   }
   scenes.forEach(b=>on(b,'click',()=>{photoVersion++;photo?.close();photo=null;artworkChanged(b.dataset.art)}))
   on(pickPhoto,'click',()=>file.click())
   on(file,'change',async()=>{
     const chosen=file.files[0];file.value=''
     if(!chosen)return
     const version=++photoVersion
     try{
       if(chosen.size>16*1024*1024||!['image/png','image/jpeg','image/webp'].includes(chosen.type))throw Error()
       const bitmap=await createImageBitmap(chosen)
       if(version!==photoVersion||signal.aborted){bitmap.close();return}
       photo?.close();photo=bitmap
       artworkChanged('photo')
     }catch{if(version===photoVersion)status.textContent='یک تصویر PNG، JPEG یا WebP تا ۱۶ مگابایت انتخاب کنید.'}
   })
   const ro=new ResizeObserver(updateSize)
   ro.observe(stage)
   const io=new IntersectionObserver(([entry])=>{
     visible=entry.isIntersecting
     if(visible){updateSize();invalidate()}
     else cancel()
   })
   io.observe(stage)
   const mo=new MutationObserver(invalidate)
   mo.observe(root,{attributes:true,attributeFilter:['data-glass','data-still']})
   on(reducedGlass,'change',invalidate)
   on(contrast,'change',invalidate)
   on(document,'visibilitychange',()=>{if(document.hidden)cancel();else invalidate()})
   on(signal,'abort',()=>{
     clearTimeout(recover);cancelAnimationFrame(raf);ro.disconnect();io.disconnect();mo.disconnect();photo?.close()
     delete host.stats
   })
   host.stats=()=>({frames:lens?.frames||0,uploads:lens?.uploads||0,pixels:canvas.width*canvas.height,visible})
   updateSize();change(0);settings()
 })
})()
