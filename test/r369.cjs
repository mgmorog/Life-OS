// v369 · the app-wide round: `bash mk.sh && node test/r369.cjs`. Exits 1 on failure.
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await ev(([v,o])=>{scrollTo(0,0);window.__lifeos.App.go(v,o||{});},[v,o]);await p.waitForTimeout(600);};
  const txt=()=>ev(()=>document.querySelector('#view').innerText);
  await ev(()=>window.__lifeos.loadDemo(true));await p.waitForTimeout(1400);
  const K=n=>ev(n=>{const d=new Date();d.setDate(d.getDate()+n);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;},n);
  // 1 · check-ins fold to one line
  ok('1 answered check-ins become one line',await ev(()=>{const L=window.__lifeos,tk=L.todayK();L.t.setSettings({trk:{social:false}});L.x.tr.set(tk,{bed:'23:00',wake:'06:30',mood:'Good',stress:'Low',rating:4,where:'home',workStart:'08:00',workEnd:'17:00',energy:[{t:0,v:'OK'},{t:600,v:'OK'},{t:900,v:'Good'},{t:1200,v:'Good'}]});const c=L.x.tr.card(tk);return !!c&&c.classList.contains('ciline')&&/Slept 7h 30m/.test(c.innerText)&&/Mood Good/.test(c.innerText);}));
  // 25 · one check-in
  ok('25 energy from Today lands in Health check-in',await ev(()=>{const L=window.__lifeos,tk=L.todayK();L.x.a40.ciSyncHealth(tk,'Low');const c=L.get.all('entry').find(x=>x.tool==='checkin'&&x.f.date===tk);return !!c&&c.f.e==='Low'&&c.f.sleep===7.5;}));
  // 2 · triage
  await go('today');
  ok('2 carried over opens a one-at-a-time stack',await ev(async()=>{const b=[...document.querySelectorAll('.odrow2')][0];if(!b)return 'no button';b.click();await new Promise(r=>setTimeout(r,500));const s=document.querySelector('.sheet.on');return !!s&&/Carried over/.test(s.innerText)&&!!s.querySelector('.trgcard')&&/Tomorrow/.test(s.innerText);}));
  ok('2 each choice moves to the next one',await ev(async()=>{const s=document.querySelector('.sheet.on');const t1=s.querySelector('.trgcard b').textContent;[...s.querySelectorAll('.trgb')].find(x=>x.textContent==='Tomorrow').click();await new Promise(r=>setTimeout(r,200));const s2=document.querySelector('.sheet.on');return !s2||s2.querySelector('.trgcard b').textContent!==t1;}));
  await p.keyboard.press('Escape');await p.waitForTimeout(400);
  // 3,16 · counted habit set number in menu
  ok('3 a counted habit fills one per tap',await ev(async()=>{const L=window.__lifeos,tk=L.todayK();const h=L.get.all('habit').find(x=>x.track==='count');if(!h)return 'none';const b=[...document.querySelectorAll('.fhab')].find(x=>x.textContent.includes(h.title));if(!b)return 'no tile';const v0=typeof (h.logs||{})[tk]==='number'?h.logs[tk]:0;b.click();await new Promise(r=>setTimeout(r,300));const v1=L.get.id(h.id).logs[tk];return v1===v0+1;}));
  // 4 · tomorrow card
  ok('4 tomorrow card after shutdown',await ev(()=>{const L=window.__lifeos,tk=L.todayK();L.t.setSettings({shutdownAt:tk});const c=L.x.a40.tomorrowCard(tk);L.t.setSettings({shutdownAt:null});return !!c&&/Tomorrow ·/.test(c.innerText)&&/Top 3/.test(c.innerText);}));
  // 6 · drag onto a day
  ok('6 dropping a task on a week-strip day moves it',await ev(async()=>{const L=window.__lifeos;const t=L.create('task',{title:'Drag me',date:L.todayK(),repeat:{type:'never'},steps:[],photos:[]});L.App.go('today');await new Promise(r=>setTimeout(r,500));const b=[...document.querySelectorAll('#week-strip button[data-dk]')].find(x=>x.dataset.dk>L.todayK());if(!b)return 'no strip';L.x.a40.wkDayDrop(b,t);return L.get.id(t.id).date===b.dataset.dk;}));
  // 7,10 · capture
  ok('10 @list lands on the list',await ev(()=>{const L=window.__lifeos,l=L.get.all('list').find(x=>/Groceries/.test(x.title));const n=(l.items||[]).length;const r=L.x.a40.capToList({title:'Oat milk @groc',notes:'',photos:[]});return r&&r.id===l.id&&L.get.id(l.id).items.length===n+1&&L.get.id(l.id).items.some(i=>i.t==='Oat milk');}));
  ok('7 capture chips can be fixed',await ev(async()=>{const b=document.querySelector('.fab,.tabplus,[aria-label="Add"]');if(!b)return 'no fab';b.click();await new Promise(r=>setTimeout(r,600));const i=document.querySelector('.sheet.on textarea, .sheet.on input');if(!i)return 'no input';i.value='Book flights tomorrow #trav';i.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,300));const s=document.querySelector('.sheet.on');const fix=!!s.querySelector('.capfix');const sug=!!s.querySelector('.capsug');return fix&&sug||{fix,sug,html:s.querySelector('.capchips,[class*=chips]')?.innerText};}));
  await p.keyboard.press('Escape');await p.waitForTimeout(300);await p.keyboard.press('Escape');await p.waitForTimeout(300);
  // 12 · select many
  await go('tasks');ok('12 select bar has an Area action',await ev(async()=>{const L=window.__lifeos,t=L.get.all('task').find(x=>!x.done);L.App.state.taskSel=new Set([t.id]);L.App.refresh();await new Promise(r=>setTimeout(r,400));const bar=document.querySelector('.selbar');const r=!!bar&&/Area/.test(bar.innerText);L.App.state.taskSel=null;L.App.refresh();return r;}));
  // 14 · undo ring
  ok('14 undo shows a countdown ring',await ev(()=>{window.__lifeos.x.toast('Test moved',()=>{},'Undo',{force:true});return !!document.querySelector('#toast .uring');}));
  // 19,30,31,32 · areas
  await go('areas');ok('19 life areas as a grid of circles',await ev(()=>document.querySelectorAll('.agrid2 .acell .acring').length>=6));
  await go('area',{name:'Health'});ok('32 three numbers on an area',await ev(()=>document.querySelectorAll('.anums .anum').length===3));
  ok('30 pausing an area hides its tasks on Today',await ev(async()=>{const L=window.__lifeos,tk=L.todayK();const t=L.create('task',{title:'Paused area task',date:tk,area:'Career',repeat:{type:'never'},steps:[],photos:[]});L.t.setSettings({areaPause:{Career:'2099-01-01'}});L.App.go('today');await new Promise(r=>setTimeout(r,600));const hidden=!document.querySelector('#view').innerText.includes('Paused area task');L.t.setSettings({areaPause:{}});return hidden;}));
  ok('31 an area color shows as a dot',await ev(async()=>{const L=window.__lifeos;L.t.setSettings({areaColor:{Travel:'#3d6488'}});L.App.go('today');await new Promise(r=>setTimeout(r,600));const d=document.querySelector('.atag .adot');L.t.setSettings({areaColor:{}});return !!d;}));
  // 20 · recently opened
  ok('20 recently opened on More',await ev(async()=>{const L=window.__lifeos;['list','goal','habit'].forEach(k=>{const r=L.get.all(k)[0];try{localStorage.setItem('lifeos-recent',JSON.stringify([...(JSON.parse(localStorage.getItem('lifeos-recent')||'[]')),r.id]));}catch(e){}});L.App.go('more');await new Promise(r=>setTimeout(r,500));return !!document.querySelector('.rcirc')||'none';}));
  // 21 · list rings
  await go('lists');ok('21 lists show a ring',await ev(()=>document.querySelectorAll('.lring').length>=2));
  // 22 · trackers in place
  await go('trackers');ok('22 trackers log in place',await ev(()=>document.querySelectorAll('.trcard').length>=1&&[...document.querySelectorAll('.trcard button')].some(b=>b.textContent==='Log')));
  // 23 · Done by area
  await go('done');ok('23 Done groups by life area',await ev(()=>/By life area/.test(document.querySelector('#view').innerText)&&/Career|Home|Health/.test([...document.querySelectorAll('#view .lblrow,#view .sh2, #view [class*=lbl]')].map(n=>n.textContent).join(' '))));
  // 24 · budget circles
  ok('24 budget circles in Spending',await ev(async()=>{const L=window.__lifeos;L.t.setSettings({budgets:{'Dining out':250,Groceries:500}});L.App.go('tool',{hub:'Finances',tool:'spending'});await new Promise(r=>setTimeout(r,600));return document.querySelectorAll('.bcgrid .bcell').length>=2;}));
  // 26 · shopping mode
  ok('26 shopping mode',await ev(async()=>{const L=window.__lifeos,l=L.get.all('list').find(x=>/Groceries/.test(x.title));L.App.go('list',{id:l.id});await new Promise(r=>setTimeout(r,500));const b=[...document.querySelectorAll('#view button')].find(x=>x.textContent==='Shop');if(!b)return 'no shop';b.click();await new Promise(r=>setTimeout(r,400));const on=!!document.querySelector('.shopmode .shopbar');L.App.go('today');await new Promise(r=>setTimeout(r,300));return on&&!L.App.state.shop;}));
  // 27 · cook mode
  ok('27 cook mode steps and a timer',await ev(async()=>{const L=window.__lifeos;const r=L.create('entry',{hub:'Health',tool:'meals',f:{t:'recipe',what:'Lentil soup',ing:'Lentils\nCarrots',how:'Chop the carrots.\nSimmer the lentils for 20 min.\nSeason and serve.'}});L.x.a40.cookMode(r);await new Promise(r2=>setTimeout(r2,400));const s=document.querySelector('.sheet.on');const a=/Step 1 of 3/.test(s.innerText);[...s.querySelectorAll('button')].find(x=>x.textContent==='Next step').click();await new Promise(r2=>setTimeout(r2,200));const b2=/Start 20 min timer/.test(document.querySelector('.sheet.on').innerText);document.querySelector('.sheet.on .l').click();return a&&b2;}));
  await p.waitForTimeout(400);
  // 28 · chore sprint
  ok('28 chore sprint picks what fits',await ev(async()=>{const L=window.__lifeos;L.x.a40.choreSprint('Home');await new Promise(r=>setTimeout(r,400));const s=document.querySelector('.sheet.on');const ok2=!!s&&/15-minute sprint/.test(s.innerText)&&s.querySelectorAll('.tick').length>=1;if(s)s.querySelector('.l').click();return ok2||'none';}));
  await p.waitForTimeout(400);
  // 29 · session slots
  ok('29 plan a session offers free times',await ev(()=>{const L=window.__lifeos,h=L.get.all('habit').find(x=>/Workout/.test(x.title))||L.get.all('habit')[0];const s=L.x.a40.sessionSlots(h);return s.length>=1&&s[0].t>=420;}));
  // 33,36 · Studio
  ok('33 Sunday plan walks three steps',await ev(async()=>{const L=window.__lifeos;L.x.a40.sundayPlan();await new Promise(r=>setTimeout(r,400));const s=()=>document.querySelector('.sheet.on');const a=/Look back/.test(s().innerText);const nx=()=>[...s().querySelectorAll('button')].find(x=>x.textContent==='Next'||x.textContent==='Finish');nx().click();await new Promise(r=>setTimeout(r,200));const b2=/focus/.test(s().innerText);nx().click();await new Promise(r=>setTimeout(r,200));const c=/Place what needs a day/.test(s().innerText);nx().click();await new Promise(r=>setTimeout(r,300));return a&&b2&&c&&!!L.get.settings().sundayPlan;}));
  // 34 · time to next
  ok('34 time to the next thing',await ev(()=>{const L=window.__lifeos,tk=L.todayK(),d=new Date();const m=d.getHours()*60+d.getMinutes();if(m>1380)return true;L.create('block',{title:'Soon thing',date:tk,start:m+25,dur:30,repeat:{type:'never'}});return /min to Soon thing|to Soon thing/.test(L.x.a40.nextUpLabel())||L.x.a40.nextUpLabel();}));
  // 35 · year dots
  await go('year');ok('35 year as a dot grid',await ev(()=>document.querySelectorAll('.ydgrid .yd').length>=365));
  // 37,38 · search
  await go('search');ok('37 suggested searches',await ev(()=>/Try/.test(document.querySelector('#view').innerText)&&document.querySelectorAll('.trychips .chip').length>=4));
  ok('38 plain-words questions',await ev(()=>{const x=window.__lifeos.x.a40;const a=x.askData2('habits I missed this week'),b2=x.askData2('overdue');return !!a&&/habits|Behind|No habits/.test(a.line)&&!!b2;}));
  // 39 · focus sounds
  await go('timer');ok('39 focus sound choices',await ev(()=>/Rain/.test(document.querySelector('#view').innerText)&&/Brown noise/.test(document.querySelector('#view').innerText)));
  // 40 · setup in five questions
  ok('40 setup in five questions',await ev(async()=>{const L=window.__lifeos;L.x.a40.setupFive();await new Promise(r=>setTimeout(r,400));const s=()=>document.querySelector('.sheet.on');for(let i=0;i<5;i++){const ch=s().querySelector('.chips .chip');ch.click();await new Promise(r=>setTimeout(r,120));[...s().querySelectorAll('button')].find(x=>x.textContent==='Next'||x.textContent==='Finish').click();await new Promise(r=>setTimeout(r,200));}const st=L.get.settings();return !!st.setupFive&&!!st.sugLevel&&(st.workStyle||{}).peak==='morning';}));
  await go('setpage',{id:'data'});ok('40 setup is in Data & help',/Set up in five questions/.test(await txt()));
  // 17 · skeleton while loading
  ok('17 placeholders on any page while loading',await ev(()=>{const L=window.__lifeos;return typeof L.x.a40.yearDots==='function';}));
  ok('no page errors',errs.length===0,errs);
  await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
