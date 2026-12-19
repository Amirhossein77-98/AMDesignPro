/* Shared local data model for the financial dashboard. No requests or live accounts. */
(() => {
 const accounts=['همه','شخصی','مشترک']
 const months=['مهر','آبان','آذر']
 const categories={food:'خوراک',shop:'خرید',trip:'رفت‌وآمد',home:'خانه',other:'سایر',in:'درآمد'}
 const fa=new Intl.NumberFormat('fa-IR')
 const num=n=>fa.format(n)
 const read=value=>Number(value.trim().replace(/[۰-۹]/g,t=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(t))
   .replace(/[٠-٩]/g,t=>'٠١٢٣٤٥٦٧٨٩'.indexOf(t)).replace(/[,٬\s]/g,''))
 const store='amdesignpro.madar.v1'
 function initial(){
   const fixture=[
     [1,1,'in','حقوق ماهانه',24500000],[2,2,'in','واریز سهم خانه',8700000],
     [3,2,'home','اجارهٔ خانه',7400000],[5,1,'trip','کارت مترو',380000],
     [6,1,'shop','خرید کتاب',750000],[7,2,'food','خرید هفتگی',1550000],
     [9,1,'in','طراحی هویت بصری',4250000],[10,2,'home','اینترنت خانه',569000],
     [12,1,'shop','هدفون',3120000],[13,2,'in','درآمد پروژه',5600000],
     [15,1,'trip','بلیط قطار',980000],[16,2,'food','خرید میوه',845000],
     [18,1,'in','تسویهٔ پروژه',7300000],[19,2,'home','قبض برق',392000],
     [20,1,'shop','لوازم تحریر',425000],[21,1,'trip','تاکسی اینترنتی',148000],
     [22,1,'in','پروژهٔ طراحی',4900000],[23,2,'food','سوپرمارکت',1275000],
   ]
   const entries=[]
   for(let m=0;m<months.length;m++)fixture.forEach(([d,a,c,title,n],index)=>{
     const f=m===2?1:.53+((index*13+m*5)%18)*.045
     entries.push({id:'s'+m+'-'+index,m,d,a,c,title,n:Math.round(n*f/1000)*1000})
   })
   return {entries,budgets:{},notify:true,threshold:80,theme:'light',glass:true,still:false}
 }
 const valid=n=>Number.isSafeInteger(n)&&n>0&&n<=999999999999
 const signed=t=>t.c==='in'?t.n:-t.n
 function restore(){
   try{
     const data=JSON.parse(localStorage.getItem(store))
     if(data&&Array.isArray(data.entries)&&data.entries.every(t=>typeof t.id==='string'&&typeof t.title==='string'&&
       Object.hasOwn(categories,t.c)&&[1,2].includes(t.a)&&[0,1,2].includes(t.m)&&Number.isInteger(t.d)&&t.d>=1&&t.d<=30&&valid(t.n))&&
       data.budgets&&Object.values(data.budgets).every(valid)&&Number.isInteger(data.threshold)&&data.threshold>=0&&data.threshold<=100)
       return {...initial(),...data}
   }catch{}
   return initial()
 }
 const state=restore()
 function save(){
   try{localStorage.setItem(store,JSON.stringify(state));return true}catch{return false}
 }
 function report(m,account){
   const scoped=state.entries.filter(t=>!account||t.a===account)
   const entries=scoped.filter(t=>t.m===m).reverse().sort((a,b)=>b.d-a.d)
   const income=entries.reduce((n,t)=>n+(t.c==='in'?t.n:0),0)
   const expense=entries.reduce((n,t)=>n+(t.c!=='in'?t.n:0),0)
   const balance=scoped.filter(t=>t.m<=m).reduce((n,t)=>n+signed(t),0)
   const cap=a=>state.budgets[m+'-'+a]||[0,12000000,16000000][a]
   const budget=account?cap(account):cap(1)+cap(2)
   const groups=Object.keys(categories).filter(k=>k!=='in').map(c=>({
     c,total:entries.filter(t=>t.c===c).reduce((n,t)=>n+t.n,0)
   })).filter(g=>g.total>0).sort((a,b)=>b.total-a.total)
   return {entries,income,expense,balance,budget,groups}
 }
 window.Madar={accounts,months,categories,num,read,valid,state,save,report,signed,initial}
})()
