/* v421 · Workouts: one Quick log button, then "Add a specific workout?"; Routine care shows what's added */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME}),errs=[];let n=0,f=0;const ok=(t,c,x)=>{console.log(c?'  ok  ':'  FAIL',t,c?'':JSON.stringify(x));c?n++:f++;};
for(const w of [360,393]){const p=await (await b.newContext({viewport:{width:w,height:852},hasTouch:true,isMobile:true})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+__dirname+'/page.html');await p.waitForTimeout(1500);const ev=(g,a)=>p.evaluate(g,a),T=ms=>p.waitForTimeout(ms);
 const logs=()=>ev(()=>{const L=window.__lifeos;return L.get.all('entry').filter(x=>x.tool==='workouts'&&!x.f.t&&x.f.date===L.todayK()).map(x=>x.f);});
 const tap=t=>ev(t=>{const B=[...document.querySelectorAll('.sheet.on button, #view button')].filter(x=>x.textContent.trim()===t);(B[0]||{click(){throw Error('no '+t);}}).click();},t);
 await ev(()=>{const L=window.__lifeos;L.get.all('entry').filter(x=>x.tool==='workouts'||x.tool==='care').forEach(x=>L.remove(x.id));L.create('entry',{hub:'Health',tool:'workouts',f:{t:'routine',what:'Workout A',min:60}});L.App.go('tool',{hub:'Health',tool:'workouts'});});await T(700);
 let t=await ev(()=>document.querySelector('#view').innerText);ok(w+' the box and chips are gone',!/Adds active minutes|\bSwim\b/.test(t)&&!(await ev(()=>!!document.querySelector('#view .ocapi'))),t);
 await tap('Quick log a workout');await T(700);let L=await logs();ok(w+' one tap logs it',L.length===1&&L[0].what==='Workout',L);
 t=await ev(()=>document.querySelector('.sheet.on').innerText);ok(w+' it asks which one',/Add a specific workout\?/.test(t)&&/Workout A/.test(t)&&/Skip/.test(t),t);
 await p.screenshot({path:`/tmp/ql-${w}.png`});
 await tap('Skip');await T(600);L=await logs();ok(w+' skip keeps the plain log',L.length===1&&L[0].what==='Workout'&&!(await ev(()=>!!document.querySelector('.sheet.on'))),L);await p.screenshot({path:`/tmp/ql2-${w}.png`});
 await tap('Quick log a workout');await T(600);await tap('Workout A');await T(600);L=await logs();ok(w+' a routine names it',L.length===2&&L.some(x=>x.what==='Workout A'&&x.rid&&x.min===60),L);
 await tap('Quick log a workout');await T(600);await tap('Walk');await T(600);L=await logs();ok(w+' a walk is active minutes',L.length===3&&L.some(x=>x.what==='Walk'&&x.src==='activity'&&x.min===30),L);
 await tap('Quick log a workout');await T(600);await tap('Undo this log');await T(600);L=await logs();ok(w+' undo takes it back',L.length===3,L);
 await ev(()=>window.__lifeos.App.go('tool',{hub:'Health',tool:'care'}));await T(700);await tap('Routine care');await T(600);
 t=await ev(()=>document.querySelector('.sheet.on').innerText);ok(w+' eye exam yearly, cleaning every 6 months',/Eye exam\s+Yearly/.test(t)&&/Dental cleaning\s+Every 6 months/.test(t),t);
 await ev(()=>[...document.querySelectorAll('.sheet.on .list button')].find(x=>x.textContent.trim()==='Add').click());await T(600);
 await ev(()=>{const S=[...document.querySelectorAll('.sheet.on')].pop();[...S.querySelectorAll('button')].filter(x=>x.textContent.trim()==='Add').pop().click();});await T(700);
 const c=await ev(()=>[...document.querySelectorAll('.sheet.on .list button')].filter(x=>x.textContent.trim()==='Add').length);ok(w+' an added checkup stops saying Add',c===4,c);await p.close();}
ok('no page errors',!errs.length,errs);console.log(n+' ok, '+f+' failed');await b.close();process.exit(f?1:0);})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
