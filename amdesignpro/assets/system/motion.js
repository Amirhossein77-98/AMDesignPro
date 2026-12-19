/* Optional AMMotion. All visual effects may be skipped without losing state. */
(() => {
 const running=new WeakMap()
 const preference=matchMedia('(prefers-reduced-motion: reduce)')
 const still=el=>preference.matches||el.closest('[data-still="true"]')
 function play(el,frames,role='shift',curve='settle'){
   running.get(el)?.cancel()
   if(still(el)||!el.animate)return null
   const style=getComputedStyle(el)
   const ms=parseFloat(style.getPropertyValue('--am-'+role))
   const animation=el.animate(frames,{
     duration:Number.isFinite(ms)?ms:260,
     easing:style.getPropertyValue('--am-'+curve).trim()||'ease-out'
   })
   running.set(el,animation)
   const stop=()=>animation.cancel()
   preference.addEventListener('change',stop)
   const done=()=>{
     preference.removeEventListener('change',stop)
     if(running.get(el)===animation)running.delete(el)
   }
   animation.finished.then(done,done)
   return animation
 }
 function enter(el){
   return play(el,[{transform:'translateY(10px) scale(.975)',opacity:0},
    {transform:'none',opacity:1}],'expand')
 }
 function draw(path){
   path.setAttribute('pathLength','1')
   return play(path,[{strokeDasharray:'1',strokeDashoffset:1},
     {strokeDasharray:'1',strokeDashoffset:0}],'confirm')
 }
 function lift(el){
   return play(el,[{transform:'none'},{transform:'translateY(-10px) rotate(6deg)',offset:.45},
    {transform:'none'}],'expand','spring')
 }
 // The mutation is synchronous. Use this on a wrapper with no persistent transform.
 function move(el,mutate){
   const from=el.getBoundingClientRect()
   running.get(el)?.cancel()
   mutate()
   const to=el.getBoundingClientRect()
   if(!from.width||!to.width||!from.height||!to.height)return null
   const x=from.left-to.left,y=from.top-to.top
   return play(el,[{transformOrigin:'0 0',transform:'translate('+x+'px,'+y+'px) scale('+from.width/to.width+','+from.height/to.height+')'},
    {transformOrigin:'0 0',transform:'none'}],'expand')
 }
 // SVG tangent bridge between two equal discs. Draw it behind the circles.
 function bridge(path,a,b,r){
   const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
   if(!(r>0)||!d||d>=r*3.5){path.removeAttribute('d');return}
   const neck=Math.max(0,1-(d-r)/(2.5*r))
   const edge=r*.85,m=d/2,k=edge*neck
   path.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')')
   path.setAttribute('opacity',String(Math.min(1,neck*5)))
   path.setAttribute('d',[
    'M',0,-edge,'C',m*.8,-edge,m*.55,-k,m,-k,
    'S',d-m*.8,-edge,d,-edge,'V',edge,
    'C',d-m*.8,edge,m*1.45,k,m,k,
    'S',m*.8,edge,0,edge,'Z'
   ].join(' '))
 }
 window.AMMotion=Object.freeze({play,enter,draw,lift,move,bridge})
})()
