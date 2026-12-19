const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const url=file=>pathToFileURL(path.resolve(__dirname,'../amdesignpro/assets/system/',file)).href
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
   const p=await browser.newPage({viewport:{width:1366,height:940}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(url('dashboard.html'))
   await p.waitForTimeout(450)
   for(const width of [1366,390]){
     await p.setViewportSize({width,height:940})
     const result=await p.evaluate(async()=>{
       const q=s=>document.querySelector(s)
       const route=name=>q('[data-page='+name+']').click()
       const top=()=>q('#entries').getBoundingClientRect().top
       const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
       const first=q('.entry')
       const initial=top()
       route('history')
       await wait(95)
       const middle=top()
       route('home')
       const jump=Math.abs(top()-middle)
       await wait(430)
       return {jump,delta:Math.abs(initial-top()),same:first===q('.entry'),leaks:!!q('[data-retiring]')}
     })
     console.log(width,result)
     assert.ok(result.jump<2&&result.delta<2&&result.same&&!result.leaks)
   }
   await p.goto(url('index.html'))
   const table=p.locator('am-data-table')
   await table.scrollIntoViewIfNeeded()
   const report=await table.evaluate(async host=>{
     const controls=host.nextElementSibling.children
     const first=host.querySelector('tbody tr')
     first.querySelector('input').click()
     controls[0].click()
     const moved=first.rowIndex===2&&first.getAnimations().length>0
     controls[1].click()
     controls[2].click()
     const hidden=first.cells[2].hidden
     controls[2].click()
     await new Promise(r=>setTimeout(r,450))
     return [moved,hidden,!first.cells[2].hidden,first.rowIndex===1,first.querySelector('input').checked]
   })
   assert.deepEqual(report,[true,true,true,true,true])
   await p.emulateMedia({reducedMotion:'reduce'})
   assert.equal(await table.evaluate(host=>{
     host.setColumnVisible(1,false)
     return host.querySelector('table').getAnimations({subtree:true}).length
   }),0)
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
