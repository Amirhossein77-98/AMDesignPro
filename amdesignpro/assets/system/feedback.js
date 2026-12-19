// The native element owns the value. The wrapper only presents it.
(() => {
 function meter(bar,value){
   let rail=bar.parentElement
   if(!rail.classList.contains('ad-meter')){
     rail=document.createElement('span')
     rail.className='ad-meter'
     bar.before(rail)
     rail.append(bar)
   }
   const previous=bar.position
   if(value==null)bar.removeAttribute('value')
   else bar.value=Math.min(bar.max,Math.max(0,value))
   if(bar.position===1&&previous!==1&&previous>0){
     window.AMDesignPro?.cue(rail,[{scale:'1'},{scale:'1 1.32',offset:.58},{scale:'1'}],'reveal')
   }
   rail.toggleAttribute('data-busy',value==null)
   rail.toggleAttribute('data-complete',bar.position===1)
   rail.style.setProperty('--completed',Math.max(0,bar.position)*100+'%')
 }
 window.AMFeedback=Object.freeze({meter})
})()
