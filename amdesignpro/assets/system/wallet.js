/* Artwork is painted only on resize or account changes. Every overlaid control
   samples this same source, in CSS pixel coordinates. */
(() => {
 const canvas=document.querySelector('.wallet canvas')
 // Printed dusk over a reservoir. Only the constellation encodes transactions.
 const palettes=[
   ['#092f37','#237579','#ffae71','#ffebac','#08363e'],
   ['#182c54','#57569c','#f69891','#fff0d7','#222451'],
   ['#36243c','#974258','#ffa16c','#ffe9aa','#391f36']
 ]
 let scope=0,period=2,days='',last=''
 function paint(){
   const w=canvas.clientWidth,h=canvas.clientHeight,key=[w,h,scope,period,days,devicePixelRatio].join('/')
   if(!w||!h||last===key)return
   last=key
   const scale=Math.min(devicePixelRatio,2,Math.sqrt(1280000/(w*h)))
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
   const c=canvas.getContext('2d',{alpha:false})
   const [ink,mist,glow,light,rock]=palettes[scope]
   c.scale(canvas.width/w,canvas.height/h)
   let seed=948
   const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const small=w<740
   const span=small?w*.85:w*.72
   const sx=span*(small?.22:.27+period*.037),sy=h*(small?.22:.32+period*.047)
   const radius=Math.min(h*.177,span*.132)
   const sky=c.createRadialGradient(sx,sy+radius,0,sx,sy,span*.62)
   ;[light,glow,mist,ink].forEach((color,i)=>sky.addColorStop([0,.23,.6,1][i],color))
   c.fillStyle=sky;c.fillRect(0,0,w,h)
   function dot(x,y,r,color){
     c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
   }
   for(let i=0;i<122;i++)dot(random()*span,random()*sy,.25+random()*.75,'#fff9')
   dot(sx,sy,radius,light)
   c.strokeStyle='#fff7';c.lineWidth=.8
   for(const ratio of [1.12,1.24,1.45]){
     c.beginPath();c.arc(sx,sy,radius*ratio,0,Math.PI*2);c.stroke()
   }
   const water=sy+radius*.87
   function ridge(base,depth,color,trees){
     c.beginPath()
     for(let x=0;x<=w+2;x+=2){
       const u=x/span
       const y=base+depth*(.42*Math.sin(13*u+base*.02)+.19*Math.sin(28*u)+.07*Math.cos(61*u)+.03*Math.sin(111*u)+random()*.045)
       c.lineTo(x,y)
       if(trees&&random()<.36){
         const size=(.25+random()**3)*h*.089
         c.lineTo(x+1,y-size);c.lineTo(x+2,y)
       }
     }
     c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fillStyle=color;c.fill()
   }
   ridge(water-h*(small?.025:.12),h*(small?.04:.2),ink+'47')
   ridge(water-h*(small?.01:.055),h*(small?.05:.14),ink+'70')
   const lake=c.createLinearGradient(0,water,0,h)
   lake.addColorStop(0,mist);lake.addColorStop(1,ink)
   c.fillStyle=lake;c.fillRect(0,water,w,h-water)
   for(let i=0;i<640;i++){
     const x=random()*span,y=water+random()*(h-water)
     c.fillStyle=Math.abs(x-sx)<radius*random()*1.7?light+'cc':'#ffffff26'
     c.fillRect(x,y,random()*23,.4+random())
   }
   ridge(water+h*.17,h*(small?.12:.26),rock+'d9',true)
   ridge(water+h*.33,h*.29,ink,true)
   const shade=c.createLinearGradient(0,0,span,0)
   shade.addColorStop(0,ink+'18');shade.addColorStop(.36,ink+'00');shade.addColorStop(1,ink)
   c.fillStyle=shade;c.fillRect(0,0,w,h)
   if(!small){
     const path=i=>[span*(.04+i*.022),h*(.095+1.21*(i/29-.42)**2)]
     c.beginPath()
     for(let i=0;i<30;i++)c.lineTo(...path(i))
     c.strokeStyle='#fff8';c.stroke()
     for(let i=0;i<30;i++){
       const [x,y]=path(i)
       dot(x,y,days[i]==='1'?3.4:1.4,days[i]==='1'?light:'#ffffff99')
     }
   }
   AMLiquid.redraw(canvas)
 }
 new ResizeObserver(paint).observe(canvas)
 // Crossfade two fixed planes. The live refractive layer samples its destination
 // immediately, without uploading the intermediate artwork on every frame.
 let fade
 window.walletArt=(a,m,entries)=>{
   const active=new Set(entries.map(t=>t.d))
   days=Array.from({length:30},(_,i)=>+active.has(i+1)).join('')
   if((scope!==a||period!==m)&&last&&!AMDesignPro.reduced(canvas)){
     fade?.remove()
     const old=document.createElement('canvas')
     old.width=canvas.width;old.height=canvas.height
     old.getContext('2d').drawImage(canvas,0,0)
     old.className='previous-art'
     old.setAttribute('aria-hidden','true')
     canvas.after(old)
     fade=old
     const animation=old.animate([{opacity:1},{opacity:0}],{duration:350,easing:'cubic-bezier(.22,.65,.27,1)',fill:'forwards'})
     animation.finished.then(()=>old.remove(),()=>old.remove()).finally(()=>{if(fade===old)fade=null})
   }
   scope=a;period=m;paint()
 }
 paint()
})()
