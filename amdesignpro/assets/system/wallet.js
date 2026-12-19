/* Artwork is painted only on resize or account changes. Every overlaid control
   samples this same source, in CSS pixel coordinates. */
(() => {
 const canvas=document.querySelector('.wallet canvas')
 const palettes=[
   ['#23166a','#5134c9','#9570ff','#d2a0ff','#ffc9ab'],
   ['#102957','#2344b0','#517bf6','#79d3fc','#c5ffe8'],
   ['#47123e','#a72d68','#ed6372','#ffb16e','#ffe1ac']
 ]
 let scope=0,last=''
 function paint(){
   const w=canvas.clientWidth,h=canvas.clientHeight,key=[w,h,scope,devicePixelRatio].join('/')
   if(!w||!h||last===key)return
   last=key
   const scale=Math.min(devicePixelRatio,2,Math.sqrt(1280000/(w*h)))
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
   const c=canvas.getContext('2d',{alpha:false}),colors=palettes[scope]
   c.scale(canvas.width/640,canvas.height/380)
   const sky=c.createLinearGradient(610,24,54,330)
   sky.addColorStop(0,colors[0]);sky.addColorStop(.52,colors[1]);sky.addColorStop(1,colors[2])
   c.fillStyle=sky;c.fillRect(0,0,640,380)
   function fabric(start,end,palette,opacity){
     c.save()
     for(let i=0;i<138;i++){
       const u=i/137,coords=start.map((x,n)=>x+(end[n]-x)*u)
       const [x,y,...points]=coords
       const tone=c.createLinearGradient(0,0,560,330)
       palette.forEach((id,j)=>tone.addColorStop(j/(palette.length-1),colors[id]))
       c.globalAlpha=opacity*(.12+.88*Math.pow(u,2))
       c.beginPath();c.moveTo(x,y);c.bezierCurveTo(...points)
       c.strokeStyle=tone;c.lineWidth=5;c.stroke()
       c.globalAlpha=opacity*(.05+.45*Math.pow(u,5))
       c.strokeStyle=i%3?'#ffffff':'#ffd4bf'
       c.lineWidth=.8;c.stroke()
     }
     c.restore()
   }
   fabric([-100,122,42,277,350,225,370,-95],[-100,210,129,459,376,163,291,-75],[4,2,1,3],.56)
   fabric([-56,430,255,235,-138,8,241,-120],[-210,500,494,367,-60,19,328,-90],[4,3,2,1],.87)
   fabric([-210,440,260,435,288,73,741,276],[-154,476,166,498,465,0,694,380],[0,2,3,1],.72)
   fabric([130,460,249,60,495,499,703,175],[70,455,186,102,483,596,709,105],[3,2,1,2],.46)
   const veil=c.createLinearGradient(100,0,640,18)
   veil.addColorStop(0,'#0c092100');veil.addColorStop(1,'#10073576')
   c.fillStyle=veil;c.fillRect(0,0,640,380)
   AMLiquid.redraw(canvas)
 }
 new ResizeObserver(paint).observe(canvas)
 // Crossfade two fixed planes. The live refractive layer samples its destination
 // immediately, without uploading the intermediate artwork on every frame.
 let fade
 window.walletArt=a=>{
   if(scope!==a&&last&&!AMDesignPro.reduced(canvas)){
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
   scope=a;paint()
 }
 paint()
})()
