(() => {
 const lines={
   board:'M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v11h-4z',
   people:'M15 20v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 4a4 4 0 0 1 0 7m1 3q5 0 5 6',
   tasks:'M9 5H5Q3 5 3 7v12q0 2 2 2h14q2 0 2-2V7q0-2-2-2h-4M9 3h6v4H9zM8 14l3 3 6-6',
   reports:'M11 3a9 9 0 1 0 10 10H11zM15 2v7h7a9 9 0 0 0-7-7z',
   lost:'M3 5h18v4H3zM5 9v10q0 2 2 2h10q2 0 2-2V9M10 13h4',
   plus:'M12 5v14M5 12h14',close:'M6 6l12 12M6 18 18 6',check:'M4 12l5 5L20 6',
   arrow:'M19 12H5m6-6-6 6 6 6',down:'M6 9l6 6 6-6',back:'M5 12h14m-6-6 6 6-6 6',
   sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
   edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
   clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2',
   calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2M8 17h2',
   phone:'M7 3H4q-2 0-1 4 3 11 14 14 4 1 4-2v-3l-5-3-3 3-5-5 2-3z',
   note:'M4 3h16v13l-5 5H4zM14 21v-6h6M8 8h8m-8 4h5',
   list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',more:'M5 12h.1m6.9 0h.1m6.9 0h.1',
   moon:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11z',
   sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
   export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
   goal:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5m0 5 9-9m-4 0v4h4',
   bell:'M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 20q2 3 4 0',
   undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
   gear:'M3 6h9m4 0h5M3 18h4m4 0h10M14 4a2 2 0 1 1 0 4 2 2 0 1 1 0-4M9 16a2 2 0 1 1 0 4 2 2 0 1 1 0-4',
   pin:'M9 3h6v6l4 4v2H5v-2l4-4zM12 15v7',
   panel:'M3 4h18v16H3zM15 4v16M8 9l3 3-3 3',mail:'M3 5h18v14H3zM3 6l9 7 9-7',
   move:'M8 6h13m-4-4 4 4-4 4M16 18H3m4-4-4 4 4 4',
   sort:'M6 20V4L2 8M6 4l4 4M18 4v16l4-4m-4 4-4-4'
 }
 const icon=(key,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${key==='more'?3.6:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${lines[key]}"/></svg>`
 const logo=`<svg viewBox="0 0 56 56" width="46" height="46" aria-hidden="true" fill="none" stroke-width="9" stroke-linecap="round"><path stroke="#6646ef" d="M6 30 27 9a9 9 0 0 1 13 13L18 44"/><path stroke="#fc785c" d="m16 14 22 22"/><path stroke="#4127b8" d="m16 34 10-10"/><path stroke="#9078ff" d="M25 49 49 25"/></svg>`
 const shades=['#ff632e','#4c59ee','#0a9478','#915bdd','#172c71','#348c4e','#d84d37','#2e59e7','#b33877','#78912b','#146d62','#874be3','#41536c']
 const marks=[
 '<circle cx="20" cy="24" r="13"/><path d="M20 10Q20 2 34 3Q33 13 20 10" fill="#318854"/>',
 '<path d="M4 8h12l10 12-10 12H4l10-12zm15 0h9l10 12-10 12h-9l10-12z"/>',
 '<path d="M4 30Q4 8 20 4q2 21-16 26M11 35q23 1 25-25Q15 11 11 35"/>',
 '<path d="M7 6h13a14 14 0 1 1 0 28H7V23h13a3 3 0 1 0 0-6H7z"/>',
 Array.from({length:9},(_,i)=>'<ellipse cx="20" cy="10" rx="3.6" ry="9" transform="rotate('+i*40+' 20 20)"/>').join(''),
 '<path d="M16 4h8v12h12v8H24v12h-8V24H4v-8h12z"/><circle cx="29" cy="10" r="4"/>',
 '<path d="M4 4h13v9H4zm16 0h16v9H20zM4 16h32v8H4zm0 11h17v9H4zm20 0h12v9H24z"/>',
 '<path d="M5 20h1m6-9v18m8-24v30m8-24v18m7-9h1" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
 '<circle cx="14" cy="14" r="10"/><circle cx="26" cy="14" r="10" fill="#fb9741"/><circle cx="14" cy="26" r="10" fill="#5763db"/><circle cx="26" cy="26" r="10" fill="#0fac91"/>',
 '<path d="M18 36C-5 29 0 10 18 20 6-5 34 1 24 20 43 5 42 33 18 36"/>',
 '<path d="M20 2 35 27h-7l8 9H4l8-9H5z"/>',
 '<path d="M20 1Q22 18 39 20 22 22 20 39 18 22 1 20 18 18 20 1"/>',
 '<path d="M6 6h28v8H14v20H6zm12 12h16v16h-8v-8h-8z"/>'
 ]
 function mark(i){
   const c=shades[i%marks.length]
   return `<svg class="symbol" aria-hidden="true" viewBox="0 0 40 40" style="color:${c}" fill="currentColor">${marks[i%marks.length]}</svg>`
 }
 function face(i){
   const bg=['#ffbc93','#a5c3ff','#ffafce','#a6dcc4'][i],skin=['#f0a46c','#ce764b','#f9bd80','#f7a86f'][i]
   const hair=[
    'M9 22Q3 7 19 6Q38 0 38 26L34 32 29 18Q23 10 21 14L10 24Z',
    'M10 23Q2 8 16 8Q20-1 28 6Q40 2 36 13L32 22 30 14Q21 19 12 16Z',
    'M8 30Q0 4 21 6Q37 0 39 33L33 34 29 13Q23 19 12 19L12 33Z',
    'M11 26Q1 12 9 9Q10 2 21 5Q35 2 37 12L32 24 30 15 13 16Z'
   ][i]
   return `<svg class="face" aria-hidden="true" viewBox="0 0 44 44" style="background:${bg}"><path d="M4 49Q6 32 21 32T41 49" fill="${['#5534af','#ed7c3e','#174f55','#423e76'][i]}"/><path d="M18 29h8v8h-8z" fill="${skin}"/><ellipse cx="22" cy="21" rx="12" ry="13" fill="${skin}"/><path d="${hair}" fill="#2a2032"/><path d="M17 22v1m10-1v1m-7 5q2 2 5 0" stroke="#2a2032" fill="none" stroke-linecap="round" stroke-width="1.7"/>${i===3?'<g fill="none" stroke="#28213f" stroke-width="1.6"><circle cx="16" cy="22" r="5"/><circle cx="28" cy="22" r="5"/><path d="M21 22h2"/></g>':''}</svg>`
 }
 window.PoodArt={icon,logo,face,mark}
})()
