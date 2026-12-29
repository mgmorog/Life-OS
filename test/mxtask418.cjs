// v418 · Tasks that ask for a number: `bash mk.sh && node test/mxtask418.cjs`
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+String(JSON.stringify(i)).slice(0,700)));if(!c)fails++;};
 const p=await(await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a),T=ms=>p.clock.runFor(ms),D='2027-01-03';
 await p.clock.install({time:new Date(D+'T09:00:00')});await p.goto('file://'+path.join(__dirname,'page.html'));await T(1500);
 await ev(D=>{const L=window.__lifeos,m=(what,unit,v)=>L.create('entry',{hub:'Health',tool:'measure',f:{what,unit,logs:[{date:'2026-07-14',v}]}}).id;window.M=[m('Weight','lb',199.1),m('Body fat','%',23.4)];window.K=L.create('task',{title:'Log my weight',notes:'',steps:[],date:D,repeat:{type:'custom',unit:'week',n:1,days:[6],end:null},priority:'normal',area:'Health',measure:window.M}).id;L.App.go('today');},D);await T(900);
 const top=()=>p.locator('.sheet.on').last(),n=()=>p.locator('.sheet.on').count(),done=()=>ev(D=>!!(window.__lifeos.get.id(window.K).doneDates||{})[D],D),logs=()=>ev(()=>window.M.map(i=>window.__lifeos.get.id(i).f.logs.map(l=>l.date+' '+l.v).join()));
 const tick=async()=>{await ev(()=>{const h=[...document.querySelectorAll('#view .tick-host')].filter(x=>/Log my weight/.test(x.textContent)).pop();h.querySelector('.tick').click();});await T(1800);};
 await tick();ok('ticking opens the form',await n()===1&&/Weight \(lb\)/.test(await top().innerText())&&/Body fat \(%\)/.test(await top().innerText()),await n()&&await top().innerText());await p.screenshot({path:'/tmp/v418-ask.png'});
 await top().getByRole('button',{name:'Cancel'}).click();await T(1200);ok('Cancel leaves it unticked and logs nothing',!(await done())&&(await logs())[0]==='2026-07-14 199.1',[await done(),await logs()]);
 await tick();await top().getByRole('button',{name:'Save',exact:true}).click();await T(500);ok('an empty form stays open',await n()===1);
 await top().locator('input').first().fill('200.4');await T(100);await top().getByRole('button',{name:'Save',exact:true}).click();await T(1200);
 ok('Save logs it and keeps the tick',await n()===0&&await done()&&(await logs())[0].endsWith(D+' 200.4')&&(await logs())[1]==='2026-07-14 23.4',[await n(),await done(),await logs()]);
 ok('next Sunday is still open',!(await ev(()=>!!(window.__lifeos.get.id(window.K).doneDates||{})['2027-01-10'])));
 /* already logged, e.g. by the scale */
 await ev(D=>{const L=window.__lifeos;const x=L.get.id(window.M[1]);x.f.logs.push({date:D,v:23});L.put(x);const t=L.get.id(window.K);delete t.doneDates[D];L.put(t);L.App.refresh();},D);await T(600);await tick();ok('nothing left to ask when the scale got there first',await n()===0&&await done(),[await n(),await done()]);
 /* the row in the task sheet */
 await ev(()=>window.__lifeos.App.go('tasks'));await T(700);await ev(()=>[...document.querySelectorAll('#view button')].find(x=>/Log my weight/.test(x.textContent))?.click());await T(900);const t=await n()?await top().innerText():'';ok('the task shows what it asks for',/Ask me to log\s*Weight, Body fat/.test(t),t.slice(0,900));if(await n())await p.screenshot({path:'/tmp/v418-task.png'});
 ok('no page errors',!errs.length,errs);await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
