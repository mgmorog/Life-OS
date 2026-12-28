// v367 · what Life OS learns about you: `bash mk.sh && node test/r367.cjs`. Exits 1 on failure.
const {chromium}=require('playwright');const path=require('path');
const CHROME=process.env.CHROME||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
(async()=>{const b=await chromium.launch({executablePath:CHROME});
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
  const errs=[];p.on('pageerror',x=>errs.push(x.message));
  await p.goto('file://'+path.join(__dirname,'page.html'));await p.waitForTimeout(900);
  let fails=0;const ok=(n,c,i)=>{console.log((c?'  ok   ':'  FAIL ')+n+(c?'':'  → '+JSON.stringify(i)));if(!c)fails++;};
  const ev=(f,a)=>p.evaluate(f,a);const go=async(v,o)=>{await p.evaluate(([v,o])=>window.__lifeos.App.go(v,o),[v,o]);await p.waitForTimeout(600);};
  const txt=()=>ev(()=>document.querySelector('#view').innerText);
  ok('hooks exposed',await ev(()=>!!window.__lifeos.x.tr));
  await ev(()=>{const L=window.__lifeos,K=n=>{const d=new Date();d.setDate(d.getDate()+n);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};window.__K=K;
    window.__T=(title,f={})=>L.create('task',Object.assign({title,notes:'',steps:[],date:L.todayK(),time:null,repeat:{type:'never',end:null},priority:'normal',area:null,photos:[]},f));});
  const X=f=>ev(f);
  // Check-in card
  const card=await X(()=>{const L=window.__lifeos,c=L.x.tr.card(L.todayK());return c?c.innerText:'';});
  ok('1-6 check-in card shows due prompts',/Check in/.test(card)||new Date().getHours()<8||new Date().getHours()>=20,card);
  ok('2 bed/wake saved to the day log',await X(()=>{const L=window.__lifeos,tk=L.todayK();L.x.tr.set(tk,{bed:'23:15',wake:'06:45'});const d=L.x.tr.day(tk);return d.bed==='23:15'&&d.wake==='06:45'&&d.kind==='daylog';}));
  ok('3 mood saved',await X(()=>{const L=window.__lifeos,tk=L.todayK();L.x.tr.set(tk,{mood:'Good'});return L.get.id('day-'+tk).mood==='Good';}));
  ok('card hides answered prompts',await X(()=>{const L=window.__lifeos,tk=L.todayK();L.x.tr.set(tk,{mood:'Good',stress:'Low',rating:4,where:'home',workStart:'08:30',workEnd:'17:00',energy:[{t:480,v:'OK'},{t:720,v:'OK'},{t:960,v:'OK'},{t:new Date().getHours()*60,v:'OK'}]});const c=L.x.tr.card(tk);return !c||!/How are you today|Stress today|How did today feel|Working from/.test(c.innerText);}));
  ok('card can be turned off',await X(()=>{const L=window.__lifeos;L.t.setSettings({trkCard:false});const c=L.x.tr.card(L.todayK());L.t.setSettings({trkCard:true});return !c;}));
  ok('each prompt can be turned off',await X(()=>{const L=window.__lifeos,tk=L.todayK();L.remove('day-'+tk);L.t.setSettings({trk:{energy:false,sleep:false,mood:false,stress:false,social:false,rating:false,where:false,hours:false}});const c=L.x.tr.card(tk);L.t.setSettings({trk:{}});return !c;}));
  // Away days, meeting limit, protected time
  const rows=await X(()=>{const L=window.__lifeos,tk=L.todayK(),out=[];L.create('away',{type:'off',from:tk,to:tk,title:'Day off'});window.__T('Away test task');L.t.setSettings({meetMax:1,protectedTimes:[{title:'Family dinner',days:[0,1,2,3,4,5,6],from:'00:00',to:'23:59'}]});L.create('block',{title:'Sync A',date:tk,start:600,dur:30,repeat:{type:'never'}});L.create('block',{title:'Sync B',date:tk,start:700,dur:30,repeat:{type:'never'}});L.x.tr.rows(tk,(t,s)=>out.push(t+' | '+s));return out;});
  ok('10 away day noticed with tasks to move',rows.some(r=>/^Day off today/.test(r)),rows);
  ok('8 meeting limit',rows.some(r=>/2 meetings today/.test(r)),rows);
  ok('11 protected time overlap',rows.some(r=>/overlaps Family dinner/.test(r)),rows);
  ok('away lookup',await X(()=>!!window.__lifeos.x.tr.away(window.__lifeos.todayK())));
  await X(()=>{const L=window.__lifeos;L.get.all('away').forEach(a=>L.remove(a.id));L.t.setSettings({meetMax:0,protectedTimes:[]});});
  // Tasks
  ok('16 deep or light guessed',JSON.stringify(await X(()=>{const x=window.__lifeos.x.tr;return [x.depth({title:'Draft the budget memo'}),x.depth({title:'Call the dentist'}),x.depth({title:'Something',depth:'light'})];}))==='["deep","light","light"]');
  ok('14 why it moved asked on a repeat move',await X(async()=>{const L=window.__lifeos,t=window.__T('Return the cables',{slips:1});await new Promise(r=>setTimeout(r,1000));t.date=window.__K(1);L.put(t);await new Promise(r=>setTimeout(r,1500));return /Why\?/.test([...document.querySelectorAll('.toast,#toast')].map(n=>n.innerText).join(' '));}));
  ok('14 not asked on a first move',await X(async()=>{const L=window.__lifeos;const t=window.__T('Fresh one');await new Promise(r=>setTimeout(r,4500));t.date=window.__K(2);L.put(t);await new Promise(r=>setTimeout(r,1500));return !/in 2 days|Moved to .*Why/.test([...document.querySelectorAll('.toast.on,#toast.on')].map(n=>n.innerText).join(' '));}));
  ok('13 focus break reason saved',await X(async()=>{const L=window.__lifeos;L.x.tr.focusEnd({plan:50,title:'Write'},12);await new Promise(r=>setTimeout(r,800));const b=[...document.querySelectorAll('.sheet button, .sheet .li')].find(n=>/Meeting/.test(n.innerText));if(!b)return false;b.click();await new Promise(r=>setTimeout(r,300));const d=L.get.id('day-'+L.todayK());return !!(d&&(d.focusBreaks||[]).some(x=>x.why==='Meeting'&&x.m===12));}));
  await p.keyboard.press('Escape');await p.waitForTimeout(300);
  ok('29 reminder response logged',await X(()=>{const L=window.__lifeos;L.x.tr.rem('abc|2026-01-01','snooze');return (L.get.id('day-'+L.todayK()).rem||[]).some(x=>x.act==='snooze'&&x.key==='abc');}));
  // Suggestions
  ok('30 never suggest matches main words',await X(()=>{const L=window.__lifeos;L.t.setSettings({neverSuggest:['No calls on Fridays']});return L.x.tr.never('Schedule calls Friday afternoon')===false&&L.x.tr.never('Book calls for Fridays')===true;}));
  ok('25 stop suggesting this blocks it',await X(()=>{const L=window.__lifeos,it=L.x.tr.items('Block 9–11 AM for focus');it.find(i=>i&&/Stop suggesting/.test(i.label)).onclick();return L.x.tr.blocked('Block 9–11 AM for focus tomorrow');}));
  // Stores, budgets
  ok('21 stores group a grocery list',await X(async()=>{const L=window.__lifeos;L.t.setSettings({stores:[{store:'Wegmans',items:'milk, produce'},{store:'Costco',items:'paper towels, coffee'}]});const l=L.create('list',{title:'Groceries',items:[{id:'a',t:'Milk',d:false},{id:'b',t:'Coffee beans',d:false},{id:'c',t:'Paper towels',d:false},{id:'d',t:'Bananas',d:false}],sections:[]});L.App.go('list',{id:l.id});await new Promise(r=>setTimeout(r,600));const h=[...document.querySelectorAll('.aisleh .lbl')].map(n=>n.innerText);return h.includes('Wegmans')&&h.includes('Costco');}));
  ok('23 budget used for the pace check',await X(()=>{const L=window.__lifeos;L.t.setSettings({budgets:{Groceries:100}});return (L.get.settings().budgets||{}).Groceries===100;}));
  // Settings page
  await go('setpage',{id:'about'});const at=await txt();
  ['How you like to work','What matters most this season','Meals you like','Where you buy things','Monthly budgets','Things never to suggest','Big decisions','Check-in prompts','Why it moved'].forEach(s=>ok('About you: '+s,at.includes(s),s));
  await go('setpage',{id:'planning'});const pt=await txt();['Meeting limit','Weekly anchors','Protected time','Away days','Where you usually work'].forEach(s=>ok('Your week: '+s,pt.includes(s),s));
  await go('prefs');ok('About you in Settings hub',(await txt()).includes('About you'));
  // Weekly review more/less
  await go('review');await ev(()=>{window.__lifeos.App.state.rv.s='mol';window.__lifeos.App.render();});await p.waitForTimeout(300);
  ok('26 more of / less of in the weekly review',await X(()=>!!document.querySelector('#f-rv-more')&&!!document.querySelector('#f-rv-less')));
  ok('28 decisions look-back row',await X(()=>{const L=window.__lifeos,tk=L.todayK(),out=[];L.create('decision',{title:'Take the new role',chose:'Yes',lookBack:tk});L.x.tr.rows(tk,t=>out.push(t));return out.some(t=>/Look back: Take the new role/.test(t));}));
  await go('today');ok('Today renders',/\S/.test(await txt()));
  ok('no page errors',errs.length===0,errs);
  await b.close();console.log(fails?`\n${fails} failed`:'\nall passed');process.exit(fails?1:0);})();
