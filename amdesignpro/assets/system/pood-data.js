// Pood · fictional studio. Dates are local civil days, amounts in millions of tomans.
(() => {
 const stages=['سرنخ تازه','گفت‌وگو','پیشنهاد قیمت','قرارداد موفق','از دست رفته']
 const team=['رها مهران','آرین نوری','سارا روشنی','نیما فرهادی']
 const key='amdesignpro.pood.v1'
 const fa=new Intl.NumberFormat('fa-IR')
 const n=value=>fa.format(value)
 const dayMs=86400000
 const today=()=>{
   const d=new Date()
   return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/dayMs
 }
 const calendar=options=>new Intl.DateTimeFormat('fa-IR-u-ca-persian',{timeZone:'UTC',...options})
 const short=calendar({month:'long',day:'numeric'})
 const long=calendar({weekday:'long',month:'long',day:'numeric',year:'numeric'})
 const date=(d,full=false)=>(full?long:short).format(d*dayMs)
 const jalali=d=>calendar({year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d*dayMs)
   .filter(p=>['year','month','day'].includes(p.type)).sort((a,b)=>['year','month','day'].indexOf(a.type)-['year','month','day'].indexOf(b.type))
   .map(p=>digits(p.value)).join('-')
 const digits=s=>String(s).replace(/[۰-۹]/g,x=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(x)).replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x))
 const relative=d=>({0:'امروز',1:'فردا','-1':'دیروز'}[d-today()]||date(d))
 const sum=rows=>rows.reduce((a,b)=>a+b.value,0)
 const id=()=>crypto.randomUUID()
 function fixture(){
   const customers=[],deals=[],tasks=[],events=[]
   const day=today()
   const entries=[
     ['نارنج','باران احمدی','هویت بصری فروشگاه',84,0,0,0,'تماس اولیه'],
     ['چاپار','مهراد کیانی','وب‌سایت سفارش آنلاین',165,0,1,2,'بررسی نیازها'],
     ['هامون','شادی لطفی','طراحی بسته‌بندی چای',62,0,2,3,'ارسال نمونه‌کار'],
     ['دال','حسین یوسفی','کمپین معرفی محصول',120,0,3,4,'تعیین جلسه'],
     ['استودیو آبان','دریا رسولی','بازطراحی هویت برند',210,1,2,0,'جلسهٔ کشف نیاز'],
     ['رویان','یلدا شمس','طراحی اپلیکیشن سلامت',320,1,0,-1,'دریافت بریف'],
     ['آجر','سامان کرمی','کاتالوگ معماری',95,1,3,2,'تأیید زمان‌بندی'],
     ['موج','پارسا نصیری','پلتفرم پخش موسیقی',480,2,1,1,'پیگیری پیشنهاد'],
     ['کارخانهٔ رنگ','ترانه مقدم','کتاب برند و بسته‌بندی',180,2,3,0,'مذاکره دربارهٔ مبلغ'],
     ['باغ فردا','آوا کاظمی','فروشگاه گل و گیاه',135,2,2,5,'پیگیری پیش‌فاکتور'],
     ['کاج','کاوه رضایی','هویت مجموعهٔ اقامتی',355,3,0,-2,'تحویل به تیم طراحی'],
     ['سُها','ماهک قاسمی','طراحی داشبورد مالی',270,3,1,-5,'تحویل به تیم طراحی'],
     ['پلان','هستی نظری','طراحی غرفه',75,4,3,-6,'جلسهٔ نهایی']
   ]
   entries.forEach(([company,name,title,value,stage,owner,offset,action],i)=>{
     const client='c'+i,deal='d'+i
     customers.push({id:client,company,name,logo:i,phone:'۰۹۱۲ ••• '+n(3200+i*27).replace('٬',''),email:'studio'+(i+1)+'@example.com'})
     deals.push({id:deal,client,title,value,owner,stage})
     events.push({deal,day:day-12-i,text:'فرصت فروش ثبت شد',kind:'new'})
     if(stage)events.push({deal,day:day+Math.min(offset,-1),text:'انتقال به '+stages[stage],kind:'move'})
     tasks.push({id:'t'+i,deal,day:day+offset,title:action,done:stage>=3})
   })
   events.unshift({deal:'d0',day,text:'پالت رنگی و نشانه برای افتتاح شعبهٔ جدید لازم است.',kind:'note'})
   return {customers,deals,tasks,events,goal:1000,dark:false,still:false}
 }
 function read(){
   try{
     const data=JSON.parse(localStorage.getItem(key))
     if(data&&['customers','deals','events','tasks'].every(k=>Array.isArray(data[k])))return data
   }catch{}
   return fixture()
 }
 function write(data){
   try{ localStorage.setItem(key,JSON.stringify(data));return true }catch{return false}
 }
 window.Pood={stages,team,today,date,jalali,digits,relative,n,sum,id,read,write,fixture,dayMs}
})()
