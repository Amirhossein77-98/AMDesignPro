/* A single coordinate drives the sky, terrain, lens and selected mark. */
(() => {
 const {define,scrub,clamp}=AMDesignPro
 const paths=[
 'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 'M3 18h15a4 4 0 0 0 0-8h-1a6 6 0 0 0-11 1 3.5 3.5 0 0 0-3 7M15 4l1-2m4 6 2-1',
 'M2 16h20m-17 4h14M6 14a6 6 0 1 1 12 0M12 2v2m-8 2 2 2m14-2-2 2',
 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM17 3v6m-3-3h6'
 ]
 const titles=['سپیده','روز','غروب','شب']
 const colors=[
   ['#7a81e2','#ffc6af','#ffec95','#ffac86','#be72a8','#624590','#362d63'],
   ['#398ecd','#b8f3eb','#fff4bf','#87d6bf','#3395a5','#16617c','#163856'],
   ['#9e5fa7','#ffb273','#ffdd79','#fb7657','#ce5262','#7f305b','#361c4a'],
   ['#101436','#504aa0','#e5e8ff','#4e58a5','#373577','#242357','#121639']
 ].map(row=>row.map(hex=>[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16))))
 const stars=Array.from({length:36},(_,i)=>'<circle cx="'+((i*83)%700)+'" cy="'+(18+((i*103)%145))+'" r="'+(.7+i%3*.5)+'"/>').join('')
 define('tide',`<div class="tide-scene">
 <svg class="tide-world" aria-hidden="true" viewBox="0 0 680 320" preserveAspectRatio="xMidYMid slice">
  <defs>
   <linearGradient id="__id__-sky" x2="0" y2="1"><stop stop-color="var(--s0)"/><stop offset=".68" stop-color="var(--s1)"/></linearGradient>
   <radialGradient id="__id__-glow"><stop stop-color="var(--s2)" stop-opacity=".82"/><stop offset="1" stop-color="var(--s2)" stop-opacity="0"/></radialGradient>
   <mask id="__id__-moon"><circle r="46" fill="white"/><circle class="tide-phase" cx="105" cy="-14" r="44" fill="black"/></mask>
  </defs>
  <path fill="url(#__id__-sky)" d="M0 0h680v320H0z"/>
  <path class="as-comet" stroke="#fff6cf" stroke-width="2" stroke-linecap="round" pathLength="1" d="M104 16l106 78"/>
  <g class="tide-stars" fill="#fff">`+stars+`</g>
  <g class="tide-sun"><circle fill="url(#__id__-glow)" r="134"/><circle fill="var(--s2)" r="46" mask="url(#__id__-moon)"/></g>
  <g class="tide-cloud" fill="white" opacity=".48">
   <path d="M40 103q5-13 33-12 9-19 26-15 26-35 58 9 27-5 43 18Z"/>
   <path d="M436 56q8-12 24-10 8-23 26-12 28-32 53 8 19-1 24 14Z"/>
  </g>
  <g class="tide-land">
   <path fill="var(--s3)" d="M-200 142Q-80 70 104 141T335 159Q420 108 497 129T920 83V350H-200Z"/>
   <path fill="var(--s4)" d="M-200 132q124 64 234 10T270 168Q361 202 487 138T920 112V340H-200Z"/>
   <path fill="var(--s5)" d="M-200 195Q13 86 203 173T512 189Q595 161 750 148L920 80V350H-200Z"/>
   <path fill="var(--s6)" d="M-200 143Q12 147 160 220T466 229Q604 157 920 174V360H-200Z"/>
  </g>
  <g class="tide-birds" stroke="#251c48" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M139 76q10 1 13 9 2-10 12-12m-2-13q7 1 10 6 1-6 7-8"/></g>
 </svg>
 <div class="tide-caption"><span lang="en">LIQUID MOTION</span><strong aria-live="polite"></strong></div>
 <div class="tide-strip" role="group" aria-label="زمان روز"><div class="tide-glass" aria-hidden="true"><i></i></div></div></div>`,ctx=>{
   const {host,$,on,emit}=ctx
   const strip=$('.tide-strip'),glass=$('.tide-glass'),world=$('svg')
   const land=[...$('.tide-land').children]
   const sun=$('.tide-sun'),cloud=$('.tide-cloud'),birds=$('.tide-birds'),phase=$('.tide-phase'),stars=$('.tide-stars')
   const buttons=paths.map((d,i)=>{
     const button=document.createElement('button')
     button.innerHTML='<svg viewBox="0 0 24 24" width="25" height="25" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
     button.setAttribute('aria-label',titles[i])
     strip.append(button)
     on(button,'click',()=>{commit(i);select(i)})
     return button
   })
   let selected=0
   function commit(i,notify=true){
     if(notify&&selected!==i){
       ctx.animate($('strong'),[{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'none'}])
       ctx.animate(buttons[i].querySelector('path'),[{strokeDasharray:'120',strokeDashoffset:120},{strokeDasharray:'120',strokeDashoffset:0}],320)
     }
     selected=i
     buttons.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===i)))
     $('strong').textContent=titles[i]
     if(notify){
       if(i===3)AMDesignPro.cue($('.as-comet'),[
         {opacity:0,strokeDashoffset:1},{opacity:1,strokeDashoffset:.75,offset:.43},{opacity:0,strokeDashoffset:-1}
       ],'reveal')
       else AMDesignPro.cue(birds,[{translate:'-15px 6px'},{translate:'0 -5px'},{translate:'0 0'}],'reveal')
       emit('change',{index:i,text:titles[i]})
     }
   }
   commit(0,false)
   let last=-1
   const select=scrub(ctx,strip,4,()=>selected,commit,(x,v,p)=>{
     const y=clamp(x,0,3), i=Math.min(2,Math.floor(y)),t=y-i
     const dir=strip.matches(':dir(rtl)')?-1:1
     const stretch=Math.min(.14,Math.abs(v)*.016)
     const lag=clamp(v*.014,-.19,.19)
     glass.style.transform='translateX('+dir*(x-lag)*100+'%) scale('+(1+stretch+p*.025)+','+(1-stretch*.32+p*.04)+')'
     glass.firstElementChild.style.transform='translateX('+dir*lag*90+'%)'
     buttons.forEach((btn,n)=>{
       const weight=Math.max(0,1-Math.abs(n-x))
       btn.firstElementChild.style.transform='translateY('+(-weight*(3+p*5))+'px) scale('+(1+weight*.2)+')'
     })
     if(last===y)return
     last=y
     for(let k=0;k<7;k++){
       const rgb=colors[i][k].map((a,c)=>Math.round(a+(colors[i+1][k][c]-a)*t))
       world.style.setProperty('--s'+k,'rgb('+rgb.join(',')+')')
     }
     const heights=[121,68,142,84]
     const h=heights[i]+(heights[i+1]-heights[i])*(1-Math.cos(Math.PI*t))/2
     sun.setAttribute('transform','translate('+(420-y*54)+' '+h+')')
     phase.setAttribute('cx',105-85*clamp(y-2))
     stars.style.opacity=clamp(y-2)
     birds.style.opacity=clamp(3-y)
     birds.setAttribute('transform','translate('+y*60+' '+(-y*10)+')')
     cloud.setAttribute('transform','translate('+(-60+y*49)+' 0)')
     cloud.style.opacity=.48*clamp(3-y)
     land.forEach((path,n)=>path.setAttribute('transform','translate('+((y-1)*(n+1)*21)+' 0)'))
   })
 })
})()
