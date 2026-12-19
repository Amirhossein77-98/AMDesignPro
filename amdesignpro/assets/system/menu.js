// Single-choice selects remain the form's source of truth.
(() => {
 let serial=0, dismiss
 const enhanced=new WeakMap()
 function enhance(select){
   if(!HTMLElement.prototype.showPopover||select.multiple||select.size>1)return
   if(enhanced.has(select))return enhanced.get(select)()
   const label=select.labels[0]?.cloneNode(true)
   label?.querySelector('select')?.remove()
   const name=select.getAttribute('aria-label')||label?.textContent.trim()||select.name
   const id='ad-list-'+(++serial)
   const button=document.createElement('button')
   button.type='button'
   button.className='ad-select'
   button.setAttribute('role','combobox')
   button.setAttribute('aria-expanded','false')
   button.setAttribute('aria-haspopup','listbox')
   button.innerHTML='<span></span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20"><path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>'
   const sync=()=>{
     button.disabled=select.disabled
     const text=select.selectedOptions[0]?.label||'انتخاب'
     button.firstChild.textContent=text
     button.setAttribute('aria-label',name+'، '+text)
   }
   enhanced.set(select,sync)
   select.hidden=true
   select.before(button)
   select.addEventListener('change',sync)
   select.form?.addEventListener('reset',()=>queueMicrotask(sync))
   sync()
   let close
   const open=()=>{
     if(close)return
     dismiss?.()
     const options=[...select.options].filter(o=>!o.hidden&&!o.disabled&&!o.parentElement.disabled)
     if(!options.length)return
     const list=document.createElement('div')
     list.className='ad-list'
     list.id=id
     list.popover='manual'
     list.setAttribute('role','listbox')
     list.setAttribute('aria-label',name)
     const rows=options.map((option,i)=>{
       const row=document.createElement('div')
       row.id=id+'-'+i
       row.setAttribute('role','option')
       row.setAttribute('aria-selected',String(option.selected))
       row.textContent=option.label
       row.onclick=()=>choose(i)
       list.append(row)
       return row
     })
     const dialog=select.closest('dialog')
     const owner=dialog||select.closest('.am')||document.body
     owner.append(list)
     list.showPopover()
     const rect=button.getBoundingClientRect()
     const up=innerHeight-rect.bottom<Math.min(320,list.scrollHeight+20)&&rect.top>innerHeight-rect.bottom
     const height=Math.max(58,(up?rect.top:innerHeight-rect.bottom)-18)
     const rtl=button.matches(':dir(rtl)')
     const width=Math.min(innerWidth-20,Math.max(190,rect.width,list.offsetWidth))
     const left=Math.max(10,Math.min(innerWidth-width-10,rtl?rect.right-width:rect.left))
     Object.assign(list.style,{width:width+'px',left:left+'px',maxHeight:Math.min(320,height)+'px',
       [up?'bottom':'top']:(up?innerHeight-rect.top+7:rect.bottom+7)+'px',
       transformOrigin:(rect.left+rect.width/2-left)+'px '+(up?'bottom':'top')})
     button.toggleAttribute('data-up',up)
     button.setAttribute('aria-expanded','true')
     button.setAttribute('aria-controls',id)
     const life=new AbortController()
     const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:life.signal,capture:true})
     const small='translateY('+(up?8:-8)+'px) scale(.88,.72)'
     const still=()=>AMDesignPro.reduced(button)
     const entrance=!still()&&list.animate([{opacity:0,transform:small},{opacity:1,transform:'scale(1.006,1.014)',offset:.72},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.78,.18,1)'})
     close=dismiss=()=>{
       life.abort()
       close=dismiss=null
       button.setAttribute('aria-expanded','false')
       button.removeAttribute('aria-controls')
       button.removeAttribute('aria-activedescendant')
       list.inert=true
       button.removeAttribute('data-up')
       list.removeAttribute('id')
       rows.forEach(row=>row.removeAttribute('id'))
       list.style.pointerEvents='none'
       if(still()||!list.isConnected)return list.remove()
       const style=getComputedStyle(list)
       const start={opacity:style.opacity,transform:style.transform}
       if(entrance)entrance.cancel()
       const exit=list.animate([start,{opacity:0,transform:small}],{duration:145,easing:'ease-in'})
       exit.finished.then(()=>list.remove(),()=>list.remove())
     }
     let active,typed='',lastKey=0
     const normalize=text=>text.toLocaleLowerCase().replaceAll('ي','ی').replaceAll('ك','ک')
     rows.forEach((row,i)=>row.onpointermove=e=>{
       if(e.pointerType==='mouse'&&i!==active&&(e.movementX||e.movementY))highlight(i,false)
     })
     function highlight(i,scroll=true){
       rows[active]?.removeAttribute('data-active')
       active=(i+rows.length)%rows.length
       const row=rows[active]
       row.setAttribute('data-active','')
       button.setAttribute('aria-activedescendant',row.id)
       list.style.setProperty('--ad-row-y',row.offsetTop+'px')
       list.style.setProperty('--ad-row-height',row.offsetHeight+'px')
       if(!scroll)return
       if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop
       else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight
     }
     function choose(i){
       close()
       button.focus({preventScroll:true})
       if(select.selectedIndex===options[i].index)return
       const direction=options[i].index>select.selectedIndex?1:-1
       select.selectedIndex=options[i].index
       AMDesignPro.cue(button.querySelector('span'),[
         {translate:'0 '+direction*9+'px',opacity:.25},
         {translate:'0 '+(-direction*2)+'px',opacity:1,offset:.67},
         {translate:'0 0',opacity:1}
       ],'shift')
       for(const type of ['input','change'])select.dispatchEvent(new Event(type,{bubbles:true}))
     }
     highlight(Math.max(0,options.indexOf(select.selectedOptions[0])))
     listen(document,'pointerdown',e=>{if(!button.contains(e.target)&&!list.contains(e.target))close()})
     listen(document,'focusin',e=>{if(!button.contains(e.target)&&!list.contains(e.target))close()})
     listen(window,'resize',close)
     window.addEventListener('blur',close,{signal:life.signal})
     listen(document,'scroll',e=>{if(e.target!==list)close()})
     if(dialog)listen(dialog,'close',close)
     listen(document,'keydown',e=>{
       if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return
       const keys={ArrowDown:active+1,ArrowUp:active-1,Home:0,End:rows.length-1}
       if(e.key==='Tab')return close()
       if(e.key==='Escape')close()
       else if(e.key==='Enter'||e.key===' ')choose(active)
       else if(Object.hasOwn(keys,e.key))highlight(keys[e.key])
       else if(e.key.length===1){
         const now=performance.now(),key=normalize(e.key)
         typed=now-lastKey<650&&typed!==key?typed+key:key
         lastKey=now
         for(let step=1;step<=options.length;step++){
           const i=(active+step)%options.length
           if(normalize(options[i].label).startsWith(typed)){highlight(i);break}
         }
       }
       else return
       e.preventDefault()
       e.stopPropagation()
     })
   }
   button.onclick=()=>close?close():open()
   button.onkeydown=e=>{
     if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();open()}
   }
 }
 window.AMMenu=Object.freeze({enhance})
})()
