/* AMDesignPro · plain browser scripts, no build step. */
(() => {
  'use strict'
  const digits = new Intl.NumberFormat('fa-IR')
  const preference=matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = host => preference.matches ||
    !!host.closest('[data-still="true"]')
  // One animation clock per page. Idle components never register a recurring callback.
  let pending=new Set(),spare=new Set()
  let scheduled=0
  function flush(now){
    scheduled=0
    const batch=pending
    pending=spare
    spare=batch
    for(const tick of batch){
      try{tick(now)}catch(error){queueMicrotask(()=>{throw error})}
    }
    batch.clear()
  }
  function schedule(tick){
    pending.add(tick)
    if(!scheduled)scheduled=requestAnimationFrame(flush)
  }
  // All positions are in logical slots, all velocities in slots per second.
  // A smaller substep keeps the solver stable across display refresh rates.
  function spring(host, signal, draw, initial=0, frequency=19, damping=.81) {
    let x=initial, v=0, target=x, frame=0, last=0
    function stop(){
      pending.delete(tick)
      frame=0
    }
    function hold(value,speed=0){
      stop()
      x=target=value
      v=speed
      draw(x,v)
    }
    function tick(now){
      if(signal.aborted||!frame)return
      if(reduced(host)||now-last>220)return hold(target)
      let dt=Math.min(.05,Math.max(.001,(now-last)/1000))
      last=now
      while(dt>0){
        const t=Math.min(dt,1/240)
        v+=((target-x)*frequency*frequency-2*damping*frequency*v)*t
        x+=v*t
        dt-=t
      }
      if(Math.abs(target-x)<.0004&&Math.abs(v)<.008)return hold(target)
      draw(x,v)
      frame=1; schedule(tick)
    }
    function to(value,speed=v){
      target=value
      v=speed
      if(signal.aborted)return
      if(reduced(host)||x===target&&v===0)return hold(value)
      if(!frame){
        last=performance.now()
        frame=1; schedule(tick)
      }
    }
    signal.addEventListener('abort',stop,{once:true})
    return {to,hold,get value(){return x},get speed(){return v}}
  }
  const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x))

  // Capture only after horizontal intent. Ordinary taps still activate native controls.
  function scrub(ctx, track, count, index, commit, paint, switchMode=false){
    const {host,signal,on}=ctx
    let drag, suppress=false, press=0, position=index(), speed=0
    const render=()=>{const still=reduced(host);paint(position,still?0:speed,still?0:press)}
    const travel=spring(host,signal,(x,v)=>{position=x;speed=v;render()},position)
    const pressure=spring(host,signal,x=>{press=x;render()},0,27,.72)
    const sign=()=>getComputedStyle(track).direction==='rtl'?-1:1
    const select=i=>travel.to(i)
    const cancel=()=>{
      if(!drag)return
      const {id,moving}=drag
      clearTimeout(drag.rest)
      suppress=moving
      drag=null
      if(track.hasPointerCapture(id))track.releasePointerCapture(id)
      pressure.to(0)
      travel.to(index(),0)
    }
    on(track,'pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||drag)return
      suppress=false
      const rect=track.getBoundingClientRect()
      const slot=switchMode?rect.width-28-8:rect.width/count
      const local=(sign()>0?e.clientX-rect.left:rect.right-e.clientX)/slot-.5
      const caught=switchMode||Math.abs(local-position)<.65
      drag={id:e.pointerId,start:e.clientX,last:e.clientX,time:e.timeStamp,
        slot:Math.max(slot,1),dir:sign(),base:caught?position:local,v:0,moving:false}
      if(caught)travel.hold(position)
      pressure.to(1)
    })
    on(track,'pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return
      const dx=e.clientX-drag.start
      if(!drag.moving){
        if(Math.abs(dx)<4)return
        drag.moving=true
        track.setPointerCapture(e.pointerId)
      }
      const dt=Math.max(5,e.timeStamp-drag.time)
      const v=(e.clientX-drag.last)*1000*drag.dir/(dt*drag.slot)
      drag.v=clamp(.35*drag.v+.65*v,-8,8)
      drag.time=e.timeStamp
      drag.last=e.clientX
      travel.hold(clamp(drag.base+dx*drag.dir/drag.slot,0,count-1),drag.v)
      const sample=drag
      clearTimeout(drag.rest)
      drag.rest=setTimeout(()=>{
        if(drag===sample&&!signal.aborted){sample.v=0;travel.to(travel.value,0)}
      },76)
    })
    on(window,'pointerup',e=>{
      if(!drag||drag.id!==e.pointerId)return
      const current=drag
      clearTimeout(drag.rest)
      drag=null
      pressure.to(0)
      if(!current.moving){travel.to(index());return}
      suppress=true
      const v=e.timeStamp-current.time<75?current.v:0
      // Landing on a choice is more specific than residual flick velocity.
      const nearest=Math.round(position)
      const captured=nearest!==index()&&Math.abs(position-nearest)<.17
      const dest=captured?nearest:clamp(Math.round(position+clamp(.075*v,-.32,.32)),0,count-1)
      if(dest!==index())commit(dest)
      travel.to(dest,clamp(v,-5,5))
    })
    track.addEventListener('click',e=>{
      if(suppress&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}
      suppress=false
    },{capture:true,signal})
    on(track,'pointercancel',cancel)
    // Touch implicitly captures the child icon. Moving capture to the strip
    // bubbles a loss from that child, which is not a cancelled drag.
    on(track,'lostpointercapture',e=>{if(e.target===track&&drag?.id===e.pointerId)cancel()})
    on(window,'blur',cancel)
    on(signal,'abort',()=>clearTimeout(drag?.rest))
    on(document,'keydown',e=>{if(e.key==='Escape')cancel()})
    render()
    return select
  }
  function bind(track,count,index,commit,paint,switchMode=false){
    const life=new AbortController()
    const {signal}=life
    const on=(node,type,fn)=>node.addEventListener(type,fn,{signal})
    const select=scrub({host:track,on,signal},track,count,index,commit,paint,switchMode)
    return {select,dispose:()=>life.abort()}
  }
  // Secondary details own a single effect each. Sample any interrupted
  // presentation before replacing it, leaving parent layout motion intact.
  const cues=new WeakMap()
  function cue(node,frames,token='expand'){
    if(!node)return
    const old=cues.get(node)
    if(reduced(node)||document.hidden||!node.animate){old?.cancel();return}
    const style=getComputedStyle(node)
    const duration=parseFloat(style.getPropertyValue('--am-'+token))
    if(!duration)return
    if(old?.playState==='running'){
      const start={...frames[0]}
      for(const key of Object.keys(start))if(key in style)start[key]=style[key]
      frames=[start,...frames.slice(1)]
    }
    old?.cancel()
    const effect=node.animate(frames,{duration,easing:style.getPropertyValue('--am-settle').trim()||'ease-out'})
    cues.set(node,effect)
    effect.finished.then(release,release)
    function release(){if(cues.get(node)===effect)cues.delete(node)}
    return effect
  }
  // Carry a local marker from an object's last position to its new home.
  function carry(marker,from){
    if(!from||!marker||reduced(marker))return
    const target=marker.parentElement.getBoundingClientRect()
    const x=from.left+from.width/2-target.left-target.width/2
    const y=from.top+from.height/2-target.top-target.height/2
    cue(marker,[
      {translate:x+'px '+y+'px',scale:'.65',opacity:1},
      {translate:x*.38+'px '+(y*.38-12)+'px',scale:'1.24 .86',opacity:1,offset:.55},
      {translate:'0 0',scale:'1',opacity:1,offset:.9},
      {translate:'0 0',scale:'.4',opacity:0}
    ],'reveal')
  }
  // Transfer a backing pill without moving labels or replacing the focused control.
  // A reversal starts at the currently painted bounds, including on wrapped tracks.
  const handoffs=new WeakMap()
  function glide(track,from,to){
    const prior=handoffs.get(track)
    const start=(prior?.marker||from)?.getBoundingClientRect()
    prior?.animation.cancel()
    prior?.marker.remove()
    handoffs.delete(track)
    if(!start?.width||!to||from===to||reduced(track)||document.hidden||!to.animate)return
    const end=to.getBoundingClientRect()
    if(!end.width||!end.height)return
    const marker=document.createElement('span')
    marker.className='ax-glide'
    marker.setAttribute('aria-hidden','true')
    to.append(marker)
    const x=start.left-end.left+(start.width-end.width)/2
    const y=start.top-end.top+(start.height-end.height)/2
    const animation=cue(marker,[
      {translate:x+'px '+y+'px',scale:start.width/end.width+' '+start.height/end.height},
      {translate:'0 0',scale:'1'}
    ],'expand')
    if(!animation){marker.remove();return}
    handoffs.set(track,{animation,marker})
    animation.onfinish=animation.oncancel=()=>{
      marker.remove()
      if(handoffs.get(track)?.marker===marker)handoffs.delete(track)
    }
  }
  let uid = 0
  function define(name, template, init) {
    class Widget extends HTMLElement {
      connectedCallback() {
        if (this.life) return
        this.life = new AbortController()
        const {signal} = this.life
        const on = (node,type,fn) => node.addEventListener(type,fn,{signal})
        const emit = (type,detail) => this.dispatchEvent(new CustomEvent('am-'+type,
          {detail,bubbles:true,composed:true}))
        this.classList.add('amd')
        // Only static library-owned markup goes through the HTML parser.
        this.innerHTML = template.replaceAll('__id__','amd-'+(++uid))
        const $ = selector => this.querySelector(selector)
        const effects=new WeakMap()
        const animate = (node,frames,duration=260) => {
          if (reduced(this) || !node.animate) return
          effects.get(node)?.cancel()
          const next=node.animate(frames,{duration,easing:'cubic-bezier(.2,.85,.22,1)'})
          effects.set(node,next)
          return next
        }
        init({host:this,$,on,emit,signal,animate})
        window.AMLiquid?.attach(this,signal)
        for(const button of this.querySelectorAll('button:not([type])'))button.type='button'
      }
      disconnectedCallback() {
        this.life?.abort()
        this.life = null
      }
    }
    customElements.define('am-'+name,Widget)
  }
  // Reveal an in-flow panel. Read its current height before interrupting a reversal.
  // Read presentation geometry BEFORE cancelling only the effects we own.
  // The mutation is synchronous even for keyboard input and reduced motion.
  const flights=new WeakMap()
  function fly(node,frames,duration,done){
    const effect=node.animate(frames,{duration,easing:'cubic-bezier(.22,.78,.18,1)'})
    flights.set(node,effect)
    effect.onfinish=effect.oncancel=()=>{
      if(flights.get(node)!==effect)return
      flights.delete(node)
      done?.()
    }
  }
  function stopFlight(node){
    flights.get(node)?.cancel()
    flights.delete(node)
  }
  function flow(root,change,{items=()=>root.children,resize=false,retire=false}={}){
    const active=!reduced(root)&&root.animate&&root.isConnected&&!document.hidden
    // Use parent-local coordinates when an outer flow moves the parent too.
    let base=retire&&root.getBoundingClientRect()
    const snapshot=node=>{
      const box=node.getBoundingClientRect()
      if(!box.width||!box.height)return
      return {box,left:box.left-(base?base.left:0),top:box.top-(base?base.top:0),opacity:getComputedStyle(node).opacity}
    }
    const before=new Map()
    const height=resize&&active?root.offsetHeight:0
    for(const node of items())before.set(node,active&&snapshot(node))
    for(const node of before.keys()){
      stopFlight(node)
      unpin(node)
    }
    if(resize)stopFlight(root)
    change()
    if(!active)return
    base=retire&&root.getBoundingClientRect()
    const after=Array.from(items(),node=>[node,snapshot(node)])
    const end=resize&&root.offsetHeight
    if(resize&&height!==end){
      fly(root,[height,end].map(h=>({height:h+'px',overflow:'clip',boxSizing:'border-box'})),320)
    }
    for(const [node,to] of after){
      const from=before.get(node)
      if(!to){
        // Only opt in for positioned containers with direct, retained panels.
        if(retire&&node.hidden&&from&&inView(from.box)){
          const b=from.box
          node.inert=true
          node.setAttribute('data-retiring','')
          node.style.setProperty('--retire-x',from.left+'px')
          node.style.setProperty('--retire-y',from.top+'px')
          node.style.setProperty('--retire-w',b.width+'px')
          node.style.setProperty('--retire-h',b.height+'px')
          fly(node,[{opacity:from.opacity,translate:'0 0'},{opacity:0,translate:'0 -8px'}],155,()=>unpin(node))
        }
        continue
      }
      const b=to.box
      if(!inView(b)&&!(from&&inView(from.box)))continue
      const x=from?from.left-to.left:0,y=from?from.top-to.top:10
      const shrink=retire&&from&&from.box.height>b.height+1
      const inset=from?Math.max(0,b.height-from.box.height):0
      if(!x&&!y&&!inset&&!shrink&&from?.opacity===to.opacity)continue
      const start={translate:x+'px '+y+'px',opacity:from?from.opacity:0}
      const finish={translate:'0 0',opacity:to.opacity}
      if(shrink){
        Object.assign(start,{height:from.box.height+'px',overflow:'clip'})
        Object.assign(finish,{height:b.height+'px',overflow:'clip'})
      }
      if(inset){
        start.clipPath='inset(0 0 '+inset+'px 0 round 16px)'
        finish.clipPath='inset(0 0 0 0 round 0px)'
      }
      fly(node,[start,finish],from?340:240)
    }
  }
  function inView(box){return box.bottom>0&&box.top<innerHeight}
  function unpin(node){
    if(!node.hasAttribute('data-retiring'))return
    node.removeAttribute('data-retiring')
    node.inert=false
    for(const key of ['x','y','w','h'])node.style.removeProperty('--retire-'+key)
  }
  function disclose(trigger,panel,open){
    const start=panel.hidden?0:panel.getBoundingClientRect().height
    const opacity=panel.hidden?0:getComputedStyle(panel).opacity
    const transform=panel.hidden?'translateY(-6px)':getComputedStyle(panel).transform
    stopFlight(panel)
    trigger.setAttribute('aria-expanded',String(open))
    panel.inert=!open
    panel.hidden=false
    if(reduced(trigger)||!panel.animate){panel.hidden=!open;return}
    const end=open?panel.getBoundingClientRect().height:0
    fly(panel,[
      {height:start+'px',opacity,overflow:'clip',transform},
      {height:end+'px',opacity:open?1:0,overflow:'clip',transform:'translateY('+(open?0:-6)+'px)'}
    ],open?290:175,()=>{if(panel.inert)panel.hidden=true})
  }
  let effect
  function revealTheme(button,apply){
     const host=button
     effect?.skipTransition()
     if(reduced(host)||!document.startViewTransition)return apply()
     const box=button.getBoundingClientRect(), x=box.left+box.width/2, y=box.top+box.height/2
     const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))
     const html=document.documentElement
     html.classList.add('ad-reveal')
     const transition=document.startViewTransition(apply)
     effect=transition
     transition.ready.then(()=>{
       if(effect!==transition||reduced(host))return
       // Keep identical vertex counts so the snapshot interpolates as a single contour.
       const polarity=button.getAttribute('aria-pressed')==='true'?1:-1
       const contour=(t,edge=false)=>{
         const phase=polarity*t
         const points=Array.from({length:96},(_,i)=>{
         const a=i*Math.PI/48
         const wave=.16*Math.sin(5*a+4*phase)+.07*Math.cos(9*a-3*phase)+.04*Math.sin(17*a+7*phase)+.014*Math.cos(31*a-8*phase)
         const r=radius*1.04*t*(1+wave*Math.sin(Math.PI*t))+(edge?4*Math.sin(Math.PI*t):0)
         return (x+r*Math.cos(a)).toFixed(1)+'px '+(y+r*Math.sin(a)).toFixed(1)+'px'
         })
         if(edge)return 'polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+points.join(',')+','+points[0]+')'
         return 'polygon('+points.join(',')+')'
       }
       const frames=[0,.07,.14,.22,.32,.44,.59,.76,.9,1]
       const sweep=old=>html.animate({clipPath:frames.map(t=>contour(t,old))},
         {duration:590,easing:'cubic-bezier(.35,.1,.16,1)',pseudoElement:old?'::view-transition-old(root)':'::view-transition-new(root)'})
       sweep(false)
       if(CSS.supports('clip-path','polygon(evenodd,0 0,0 100%,100% 0)'))sweep(true)
     }).catch(()=>{})
     transition.finished.finally(()=>{
       if(effect===transition){html.classList.remove('ad-reveal');effect=null}
     })
     return transition
  }
  // Replace first, then animate only the new content. Never snapshot the secret.
  const swaps=new WeakMap()
  function revealValue(node,hidden=false){
    swaps.get(node)?.cancel()
    if(!node.animate||reduced(node))return
    const from=node.matches(':dir(rtl)')?'0 0 0 100%':'0 100% 0 0'
    const motion=node.animate([
      {clipPath:'inset('+from+' round 12px)',opacity:.3,transform:'translateY('+(hidden?-3:4)+'px)'},
      {clipPath:'inset(0 0 0 0 round 0px)',opacity:1,transform:'none'}
    ],{duration:hidden?180:320,easing:'cubic-bezier(.2,.85,.22,1)'})
    swaps.set(node,motion)
  }
  window.AMDesignPro = Object.freeze({cue,carry,glide,flow,revealValue,disclose,revealTheme,define,reduced,spring,scrub,bind,clamp,number:n=>digits.format(n)})
})()
