// Browser integration, ray displacement and idle rendering. No production readbacks.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const base=pathToFileURL(path.resolve(__dirname,'../amdesignpro/assets/system/glass.html')).href
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
  const p=await browser.newPage({viewport:{width:1366,height:900}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const q=s=>p.locator(s)
  p.setDefaultTimeout(5000)
  await p.goto(base)
  await p.waitForSelector('am-studio[data-renderer=webgl2]')
  const stats=()=>q('am-studio').evaluate(el=>el.stats())
  const settle=()=>p.waitForTimeout(370)
  // Use a linear red ramp as a ruler. An IOR of 1 transmits the original pixel.
  const rays=await p.evaluate(()=>{
    const input=document.createElement('canvas'),output=document.createElement('canvas')
    input.width=input.height=200
    const ctx=input.getContext('2d')
    for(let i=0;i<200;i++){ctx.fillStyle='rgb('+i+',0,0)';ctx.fillRect(i,0,1,200)}
    const life=new AbortController()
    const lens=new AMGlass.Lens(output,input,life.signal,()=>{})
    lens.size(200,200,1)
    const buffer=document.createElement('canvas')
    buffer.width=buffer.height=200
    const reader=buffer.getContext('2d',{willReadFrequently:true})
    const samples=[1,1.5].map(ior=>{
      lens.draw({width:200,height:200,x:100,y:100,rx:90,ry:90,radius:90,depth:38,gap:16,ior,dispersion:0})
      reader.drawImage(output,0,0)
      return [36,100,164].map(x=>reader.getImageData(x,100,1,1).data[0])
    })
    life.abort()
    return samples
  })
  console.log('Red ramp samples at 1.00 and 1.50',rays)
  assert.ok(rays[0].every((x,i)=>Math.abs(x-[36,100,164][i])<=2))
  assert.ok(rays[1][0]>rays[0][0]+6 && rays[1][2]<rays[0][2]-6)
  assert.ok(Math.abs(rays[1][1]-100)<6)
  await settle()
  const idle=await stats()
  await settle()
  assert.deepEqual(await stats(),idle)
  const intervals=await p.evaluate(async()=>{
   const handle=document.querySelector('.ag-handle'),clock=[]
   for(let i=0;i<72;i++){
     clock.push(await new Promise(requestAnimationFrame))
     handle.dispatchEvent(new KeyboardEvent('keydown',{key:i%28<14?'ArrowRight':'ArrowLeft'}))
   }
   return clock.slice(1).map((t,i)=>t-clock[i]).sort((a,b)=>a-b)
  })
  await settle()
  const after=await stats()
  assert.equal(idle.uploads,after.uploads)
  assert.ok(after.frames>idle.frames && after.frames-idle.frames<=75)
  assert.ok(after.pixels<=240000)
  console.log({idle,after,rafMedian:intervals[35],rafP95:intervals[67]})
  await q('[data-art=grid]').click()
  await settle()
  assert.equal((await stats()).uploads,idle.uploads+1)
  await q('.ag-compare').click()
  await q('.ag-gl').waitFor({state:'hidden'})
  await q('.ag-compare').click()
  await q('.ag-gl').waitFor({state:'visible'})
  const stage=await q('.ag-stage').boundingBox()
  const handle=q('.ag-handle')
  const box=await handle.boundingBox()
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await p.mouse.down()
  await p.mouse.move(stage.x+120,stage.y+140,{steps:8})
  await p.mouse.up()
  await settle()
  assert.ok((await handle.boundingBox()).x<box.x-80)
  await q('.ag-modes button').nth(1).click()
  await q('.ag-dock button').last().click()
  assert.equal(await q('.ag-dock button').last().getAttribute('aria-pressed'),'true')
  await q('.ag-modes button').nth(2).click()
  await q('.ag-toggle').press('Space')
  assert.equal(await q('.ag-toggle').getAttribute('aria-checked'),'true')
  await q('.ag-modes button').nth(3).click()
  await handle.press('Enter')
  await settle()
  assert.equal((await stats()).uploads,idle.uploads+1)
  const extension=await p.evaluate(()=>{
   window.loss=document.querySelector('.ag-gl').getContext('webgl2').getExtension('WEBGL_lose_context')
   window.loss?.loseContext()
   return !!window.loss
  })
  if(extension){
    await q('am-studio[data-renderer=lost]').waitFor()
    await q('.ag-object:not(.ag-static)').waitFor({state:'visible'})
    await p.waitForTimeout(120)
    await p.evaluate(()=>window.loss.restoreContext())
    await q('am-studio[data-renderer=webgl2]').waitFor()
    await q('.ag-gl').waitFor({state:'visible'})
    console.log('Context loss and recovery passed')
  }
  await p.evaluate(()=>document.body.dataset.glass='off')
  await q('.ag-object:not(.ag-static)').waitFor({state:'visible'})
  await p.evaluate(()=>document.body.dataset.glass='on')
  await q('.ag-gl').waitFor({state:'visible'})
  await p.goto(new URL('index.html',base).href)
  await q('.ag-gl').waitFor({state:'visible'})
  await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight))
  await p.waitForFunction(()=>!document.querySelector('am-studio').stats().visible)
  const before=await stats()
  await p.evaluate(()=>document.querySelector('.ag-ior').dispatchEvent(new Event('input')))
  await settle()
  assert.deepEqual(before,await stats())
  await p.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(key,...args){
      if(key==='webgl2')return null
      return original.call(this,key,...args)
    }
  })
  await p.goto(base)
  await q('am-studio[data-renderer=fallback]').waitFor()
  await q('.ag-object:not(.ag-static)').waitFor({state:'visible'})
  await q('.ag-modes button').nth(2).click()
  await q('.ag-toggle').click()
  assert.equal(await q('.ag-toggle').getAttribute('aria-checked'),'true')
  assert.deepEqual(errors,[])
  console.log('Optics, visibility and fallback passed')
 }finally{await browser.close()}
})()
