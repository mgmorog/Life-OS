// v407 · next and ideal versions, and logging past a weekly target: `bash mk.sh && node test/versions.cjs`
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.clock.setFixedTime(new Date('2026-12-31T12:00:00'));/* a Thursday, so the week has earlier days */await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a),W=n=>p.waitForTimeout(n),go=async(v,o)=>{await ev(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await W(500);},txt=()=>ev(()=>document.querySelector('.page').innerText);
  const id=await ev(()=>{const L=window.__lifeos;L.get.all('habit').slice().forEach(h=>L.remove(h.id));return L.create('habit',{title:'Gym test',days:[],target:2,howOften:'times',track:'check',logs:{},tod:'anytime',startDate:'2020-01-01'}).id;});
  await go('habit',{id});ok('a habit offers a next version',/Add a next version/.test(await txt()));
  await p.click('.glinkl');await W(600);await p.fill('#f-nextv','Add a third day');await p.fill('#f-idealv','Four days and I love it');await p.screenshot({path:'/tmp/v1.png'});
  await ev(()=>[...document.querySelectorAll('.sheet.on button')].filter(x=>x.textContent.trim()==='Save').pop().click());await W(700);let t=await txt();
  ok('both show on the habit page',/Add a third day/.test(t)&&/Four days/.test(t)&&/Move up/.test(t),t.slice(-900));
  await ev(()=>document.querySelector('.growc').scrollIntoView({block:'center'}));await W(200);await p.screenshot({path:'/tmp/v2.png'});
  // log past the target
  await ev(id=>{const L=window.__lifeos,h=L.get.id(id),tk=L.todayK(),ws=new Date(tk+'T12:00:00');h.logs={};const mon=(ws.getDay()+6)%7;h._x=mon;let n=0;for(let i=1;i<=mon&&n<2;i++){const d=new Date(ws);d.setDate(d.getDate()-i);h.logs[d.toISOString().slice(0,10)]=true;n++;}if(n<2){h.target=Math.max(1,n);}delete h._x;L.put(h);},id);
  const before=await ev(id=>Object.keys(window.__lifeos.get.id(id).logs).length,id);
  if(before){await go('today');ok('a met habit stays on Today',/Doing more\?/.test(await ev(()=>document.body.innerText)));await ev(()=>document.querySelector('.hextra').scrollIntoView({block:'center'}));await W(200);await p.screenshot({path:'/tmp/v3.png'});await p.click('.hextra .chip');await W(600);
    const s=await ev(id=>{const h=window.__lifeos.get.id(id);return[Object.keys(h.logs).length,h.target];},id);ok('an extra day is logged',s[0]===before+1&&s[0]>s[1],s);await go('habit',{id});ok('the count goes past the target',new RegExp('Goal met · '+(before+1)).test(await txt()),(await txt()).slice(0,200));}
  else console.log('  --   first day of the week: the Today check needs an earlier day');
  // seven days
  const wk=await ev(id=>{const L=window.__lifeos,h=L.get.id(id);h.logs={};const n=new Date(L.todayK()+'T12:00:00');n.setDate(n.getDate()-7-((n.getDay()+6)%7));for(let i=0;i<7;i++){h.logs[n.toISOString().slice(0,10)]=true;n.setDate(n.getDate()+1);}h.target=2;L.put(h);return Object.keys(h.logs).length;},id);ok('all seven days can be logged',wk===7,wk);
  // ready at 80%, move up
  await ev(id=>{const L=window.__lifeos,h=L.get.id(id);h.logs={};const n=new Date(L.todayK()+'T12:00:00');for(let i=0;i<28;i++){if(i%3===0)h.logs[n.toISOString().slice(0,10)]=true;n.setDate(n.getDate()-1);}L.put(h);},id);await go('habit',{id});ok('says when it is ready',/over four weeks\. You’re ready/.test(await txt()));
  await ev(()=>[...document.querySelectorAll('.growc .btn')].pop().click());await W(600);await p.fill('#f-afterv','Four days');await p.screenshot({path:'/tmp/v4.png'});await ev(()=>[...document.querySelectorAll('.sheet.on button')].filter(x=>x.textContent.trim()==='Move up').pop().click());await W(1100);
  const h=await ev(id=>{const h=window.__lifeos.get.id(id);return[h.nowV,h.nextV,h.versions.length];},id);ok('moving up shifts the versions',h.join('|')==='Add a third day|Four days|1',h);
  await p.reload();await W(900);
  const g=await ev(()=>window.__lifeos.create('goal',{title:'Test goal',steps:[],track:'milestones',nextV:'Run it twice',idealV:'Teach it'}).id);await go('plan',{id:g});t=await txt();ok('goals show both too',/Run it twice/.test(t)&&/Teach it/.test(t),t.slice(-500));
  await ev(()=>window.__lifeos.sheets.habit(null));await W(500);ok('the new habit sheet keeps it tucked away',await ev(()=>/Next and ideal version/.test([...document.querySelectorAll('.sheet.on')].pop().innerText)&&!document.querySelector('.sheet.on #f-nextv')));
  ok('no page errors',!errs.length,errs);await b.close();process.exit(fails?1:0);})();
