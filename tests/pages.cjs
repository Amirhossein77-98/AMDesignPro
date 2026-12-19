const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const base=process.argv[2]
const url=/^https?:/.test(base)?base:pathToFileURL(base+'/').href
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
 try{
   const p=await b.newPage({reducedMotion:'reduce'})
   p.setDefaultTimeout(8000)
   const errors=[]
   p.on('pageerror',err=>errors.push(err.message))
   for(const file of ['index.html','pood.html','dashboard.html']){
     const response=await p.goto(new URL(file,url).href,{timeout:30000})
     assert.ok(response.ok(),file+' '+response.status())
     if(file==='index.html'){
       assert.equal(await p.locator('#grid article').count(),21)
       await p.locator('[data-tone=jade]').click()
       assert.equal(await p.locator('#palette').inputValue(),'jade')
       await p.locator('.start-tour').click()
       await p.locator('am-password .ad-test').first().waitFor()
     }else if(file==='pood.html'){
       await p.locator('[data-do="route:people"]').click()
       await p.locator('.contact').first().waitFor()
     }else{
       await p.locator('[data-page=plan]').click()
       await p.locator('[data-page=plan][aria-current]').waitFor()
     }
     assert.deepEqual(errors,[])
     console.log(file,response.status(),await p.title())
   }
 }finally{await b.close()}
})()
