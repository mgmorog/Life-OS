// Cases added by later releases; loaded by test/todaylayout.cjs.
global.__todayMore=global.__todayMore||[];

// v309 · a real card for every module template
global.__todayMore.push(async({ev,ok,setL,today,base,W})=>{
  const pick=await ev(()=>{const L=window.__lifeos,out={};for(const h of ['Health','Home','Finances','Career','Family','Learning','Relationships','Recreation','Community','Life admin','Pets','Travel','Personal growth']){let ts=[];try{ts=L.toolsOf(h);}catch(e){}ts.forEach(t=>{if(t.tpl&&!out[t.tpl]&&!t.hide&&!(h==='Health'&&t.id==='checkin'))out[t.tpl]=[h,t.id];});}return out;});
  ok('v309 every template has a module to try',['log','checklist','countdown','collection'].every(k=>pick[k]),pick);
  const L=[...base.slice(0,3),...Object.values(pick).map(([h,id])=>({id:`m:${h}|${id}`})),{id:'also'}];
  await ev(()=>{});await setL(L);
  await ev(p=>{const T=window.__lifeos.t;Object.values(p).forEach(([h,id])=>T.setToolOn(h,id,true));},pick);await today();
  const seen=await ev(p=>Object.fromEntries(Object.entries(p).map(([k,[h,id]])=>{const c=document.querySelector(`[data-tk="m:${h}|${id}"]`);return[k,c?c.querySelector('.tmct small')?.textContent||'(no line)':null];})),pick);
  ok('v309 a card for each template',Object.values(seen).every(Boolean),seen);

  // checklist: make one item due, tick it from the card
  const [ch,cid]=pick.checklist;
  const made=await ev(([h,id])=>{const L=window.__lifeos;const r=L.create('entry',{hub:h,tool:id,f:{what:'Test filter',every:30,last:'2020-01-01',note:''}});return r.id;},[ch,cid]);
  await today();
  const ticked=await ev(([h,id,rid])=>{const c=document.querySelector(`[data-tk="m:${h}|${id}"]`);const row=[...c.querySelectorAll('.tmcli')].find(n=>n.textContent.includes('Test filter'));if(!row)return'no row';row.querySelector('.tick-hit button,.tick-hit [role=checkbox],.tick-hit *').click();return window.__lifeos.get.id(rid).f.last===window.__lifeos.todayK();},[ch,cid,made]);
  ok('v309 tick on a checklist card marks it done',ticked===true,ticked);
  await ev(id=>window.__lifeos.remove(id,{hard:true,silent:true}),made);

  // log: Log again adds one entry for today
  const [lh,lid]=pick.log;
  const r=await ev(([h,id])=>{const L=window.__lifeos,n0=L.t.entries(h,id).length;const t=L.toolOf(h,id);if(t.money)return{skip:true};L.create('entry',{hub:h,tool:id,f:{what:'Test log',n:'',note:'',date:'2020-01-02'}});return{n0:n0+1};},[lh,lid]);
  if(!r.skip){await today();
    const n1=await ev(([h,id])=>{const c=document.querySelector(`[data-tk="m:${h}|${id}"]`);const b=[...c.querySelectorAll('button')].find(x=>x.textContent==='Log again');if(!b)return -1;b.click();return window.__lifeos.t.entries(h,id).length;},[lh,lid]);
    ok('v309 Log again adds one entry',n1===r.n0+1,{n1,want:r.n0+1});
    await W(200);
    const undone=await ev(([h,id])=>{const u=[...document.querySelectorAll('.toast button,[class*=toast] button')].find(b=>/undo/i.test(b.textContent));if(!u)return'no undo';u.click();return window.__lifeos.t.entries(h,id).length;},[lh,lid]);
    ok('v309 and Undo takes it back',undone===r.n0,undone);
    await ev(([h,id])=>{window.__lifeos.t.entries(h,id).filter(x=>x.f.what==='Test log').forEach(x=>window.__lifeos.remove(x.id,{hard:true,silent:true}));},[lh,lid]);}
});

// v310 · log in plain words (capture)
global.__todayMore.push(async({ev,ok,today,W,p})=>{
  const table=[
    ['spent 42 at Wegmans','Finances|spending'],['paid 18 for lunch','Finances|spending'],['slept 7 hours','Health|checkin'],['ran 3 miles','Health|workouts'],
    ['did yoga','Health|workouts'],['read 20 pages','Learning|reading'],['weighed 172 lb','Health|measure'],['walked Biscuit 20 min','Pets|walks'],
    ['volunteered 3 hours at food bank','Community|volunteer'],['donated 50 to Red Cross','Community|giving'],['meditated 20 min','Health|mindful'],['20 minutes meditation','Health|mindful'],
    ['meditated','Health|mindful'],['journal: long day','Personal growth|journal'],['journaled','Personal growth|journal'],['prayed 15','Community|faith'],
    ['practiced 30 min spanish','Learning|paths'],['allowance 10 Maya','Family|allowance'],['side business 120 logo job','Finances|sidebiz'],['symptom: headache','Health|symptoms'],
    ['pay 42 rent',null],['buy milk',null],['call mom tomorrow',null],['dinner with Sam friday',null],['journal entry tomorrow',null],
    ['meeting at 3',null],['gym 3 times a week',null],['read Dune',null],['taxes due April 15',null],['spent',null]];
  const got=await ev(tb=>tb.map(([x])=>{const q=window.__lifeos.t.quickLog(x);if(!q)return null;if(q.hub)return`${q.hub}|${q.tool}`;
    const L=q.label;return /^Log \$|on /.test(L)&&/^Log \$/.test(L)?'Finances|spending':/sleep/.test(L)?'Health|checkin':/workout/.test(L)?'Health|workouts':/pages/.test(L)?'Learning|reading':/weight/.test(L)?'Health|measure':/walk with/.test(L)?'Pets|walks':/volunteer/.test(L)?'Community|volunteer':/gift/.test(L)?'Community|giving':L;}),table);
  const bad=table.map(([x,want],i)=>[x,want,got[i]]).filter(([,w,g])=>(w||null)!==(g||null));
  ok(`v310 ${table.length} phrases go where expected`,!bad.length,bad);
  const cat=await ev(()=>{const L=window.__lifeos,r=L.create('entry',{hub:'Finances',tool:'spending',f:{what:'Corner Shop',amount:9,cat:'Household',date:L.todayK()}});const c=L.t.learnCat('corner shop');L.remove(r.id,{hard:true,silent:true});return c;});
  ok('v310 category learned from your history',cat==='Household',cat);
  const off=await ev(()=>{const T=window.__lifeos.t;T.setToolOn('Health','mindful',false);const q=T.quickLog('meditated 20 min');T.setToolOn('Health','mindful',true);return q;});
  ok('v310 turned-off modules are never matched',!off,off);
  // Return logs a sure phrase instead of saving to Inbox
  const before=await ev(()=>({n:window.__lifeos.t.entries('Pets','walks').length,i:window.__lifeos.get.all('idea').length}));
  await ev(()=>window.__lifeos.App.go('today'));await W(300);
  await p.click('.fab, button[aria-label="Quick capture"], button[aria-label="Capture"]').catch(()=>{});await W(500);
  const has=await p.locator('#f-cap-title').count();
  if(has){await p.fill('#f-cap-title','walked Biscuit 20 min');await W(200);await p.press('#f-cap-title','Enter');await W(400);
    const after=await ev(()=>({n:window.__lifeos.t.entries('Pets','walks').length,i:window.__lifeos.get.all('idea').length}));
    ok('v310 Return logs a sure phrase, not to Inbox',after.n===before.n+1&&after.i===before.i,{before,after});
    await p.keyboard.press('Escape');await W(300);}
  else ok('v310 capture sheet opens',false,'no capture field');
});

// v311 · Today by time of day
global.__todayMore.push(async({ev,ok,ids,setL,set,today,onPage,base,W})=>{
  await set({todayLayout:null,todayPins:[],work:{start:540,end:1020}});
  const w=await ev(()=>{const f=window.__lifeos.t.tdWindow;return[f(480),f(700),f(1019),f(1020),f(1300)];});
  ok('v311 windows: morning, day, evening',JSON.stringify(w)===JSON.stringify(['morning','day','day','evening','evening']),w);
  const plain=await ev(()=>Array.isArray(window.__lifeos.get.settings().todayLayout)||window.__lifeos.get.settings().todayLayout==null);
  await setL(base);
  ok('v311 off by default, stored as a plain list',plain&&await ev(()=>Array.isArray(window.__lifeos.get.settings().todayLayout)));
  await ev(()=>{const T=window.__lifeos.t;T.setTdByTime(true);T.setTodayLayout([{id:'habits'},{id:'tasks'},{id:'sched'},{id:'also'}],'morning');T.setTodayLayout([{id:'sched'},{id:'tasks'},{id:'habits'},{id:'also'}],'evening');});
  const orderAt=async win=>{await ev(w=>{const A=window.__lifeos.App;A.go('today');A.state._tdWin=w;A.refresh();},win);await W(400);const pg=await onPage();return pg.filter(x=>['tasks','habits','sched'].includes(x))[0];};
  const m=await orderAt('morning'),d=await orderAt('day'),e=await orderAt('evening');
  ok('v311 each time of day has its own order',m==='habits'&&d==='tasks'&&e==='sched',{m,d,e});
  // frozen while on screen: refresh keeps the window it drew
  await ev(()=>{const A=window.__lifeos.App;A.go('today');A.state._tdWin='morning';A.refresh();});await W(300);
  await ev(()=>{window.__lifeos.App.refresh();});await W(300);
  ok('v311 the order never changes while Today is on screen',(await onPage()).filter(x=>['tasks','habits','sched'].includes(x))[0]==='habits');
  // adding a card from a module page lands in every window
  await ev(()=>{const L=window.__lifeos;L.t.togglePin('Learning',L.toolOf('Learning','reading'));});
  const every=await ev(()=>['fixed','morning','day','evening'].map(w=>window.__lifeos.t.todayLayout(w).some(x=>x.id==='m:Learning|reading')));
  ok('v311 a card added from a module goes into every window',every.every(Boolean),every);
  // restore keeps a v2 layout
  const snap=await ev(()=>JSON.stringify({app:'life-os',version:2,records:[window.__lifeos.get.settings()]}));
  await set({todayLayout:null,todayPins:[]});
  await ev(async s=>{await window.__lifeos.t.importData({text:async()=>s});},snap);await W(300);
  const r=await ev(()=>{const t=window.__lifeos.t;return{by:window.__lifeos.get.settings().todayLayout.mode,ev:t.todayLayout('evening')[0].id};});
  ok('v311 restore keeps the time-of-day layout',r.by==='byTime'&&r.ev==='sched',r);
  // turning it off goes back to one order, which old versions can read
  await ev(()=>window.__lifeos.t.setTdByTime(false));
  const off=await ev(()=>({mode:window.__lifeos.get.settings().todayLayout.mode,pins:window.__lifeos.get.settings().todayPins}));
  ok('v311 turning it off returns to one order; pins kept for older versions',off.mode==='fixed'&&off.pins.includes('Learning|reading'),off);
  await set({todayLayout:null,todayPins:[]});
});

// v313 · starter set
global.__todayMore.push(async({ev,ok,set,setL,base,W,p})=>{
  await set({todayLayout:null,todayPins:[]});await setL(base);
  await ev(()=>window.__lifeos.t.setToolOn('Health','sleep',false));
  const r1=await ev(()=>window.__lifeos.t.applyStarters(['sleep','reading','bills']));
  const st=await ev(()=>{const t=window.__lifeos.t,L=t.todayLayout().map(x=>x.id);return{sleep:t.toolOn('Health','sleep'),bills:t.toolOn('Finances','bills'),L};});
  ok('v313 picks turn on modules and add daily cards only',st.sleep&&st.bills&&st.L.includes('m:Health|sleep')&&st.L.includes('m:Learning|reading')&&!st.L.includes('m:Finances|bills'),{r1,st});
  ok('v313 cards go before Also, built-ins keep their order',JSON.stringify(st.L)===JSON.stringify(['tasks','habits','sched','m:Health|sleep','m:Learning|reading','also']),st.L);
  const r2=await ev(()=>window.__lifeos.t.applyStarters(['sleep','reading','bills']));const L2=await ev(()=>window.__lifeos.t.todayLayout().map(x=>x.id));
  ok('v313 running it again adds nothing twice',JSON.stringify(L2)===JSON.stringify(st.L)&&r2.mods===0,{r2,L2});
  await setL([{id:'sched'},{id:'tasks'},{id:'m:Health|workouts'},{id:'habits'},{id:'also'}]);
  await ev(()=>window.__lifeos.t.applyStarters(['energy','workouts','sleep','reading','journal','walks']));const L3=await ev(()=>window.__lifeos.t.todayLayout().map(x=>x.id));
  ok('v313 from Settings it only adds: your order stays, at most four new cards',L3.slice(0,4).join()==='sched,tasks,m:Health|workouts,habits'&&L3.filter(x=>x.startsWith('m:')).length<=5,L3);
  await set({todayLayout:null,todayPins:[]});
});

// v313 · week in numbers (weekly review)
global.__todayMore.push(async({ev,ok,W})=>{
  const r=await ev(()=>{const L=window.__lifeos,t=L.t,d=L.todayK();const add=(n,dd)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10);};
    const a='2031-03-03',b='2031-03-09';const mk=[];['2031-03-04','2031-03-05','2031-03-06'].forEach(dd=>mk.push(L.create('entry',{hub:'Health',tool:'workouts',f:{what:'Run',min:30,feel:'Steady',date:dd}})));
    mk.push(L.create('entry',{hub:'Health',tool:'workouts',f:{what:'Run',min:20,feel:'Steady',date:'2031-02-25'}}));
    const fr=t.weekNumbers(a,b,'week'),div=document.createElement('div');if(fr)div.append(fr);const txt=div.textContent;mk.forEach(x=>L.remove(x.id,{hard:true,silent:true}));
    const empty=t.weekNumbers('2040-01-01','2040-01-07','week');return{txt,empty:!!empty};});
  ok('v313 a line per module you used, against last week',/Workouts/.test(r.txt)&&/3 workouts/.test(r.txt)&&/2 workouts more than last week/.test(r.txt),r.txt);
  ok('v313 worth noticing when a change is big enough',/Worth noticing · Workouts went up/.test(r.txt),r.txt);
  ok('v313 a week with nothing logged shows no section',!r.empty);
});

// v314 · one area page for every area
global.__todayMore.push(async({ev,ok,W,p})=>{
  const names=await ev(()=>[...new Set([...(window.__lifeos.get.settings().areas||[]),'Health','Travel','Pets'])]);const bad=[];
  for(const n of names){await ev(n=>window.__lifeos.App.go('area',{name:n}),n);await W(250);
    const o=await ev(()=>{const pg=document.querySelector('.page');if(!pg)return null;const labs=[...pg.querySelectorAll('.lbl,.lblrow,.sh2')].map(x=>x.textContent.trim());const mi=labs.findIndex(t=>/^Modules/.test(t)),gi=labs.findIndex(t=>/^(Goals|Projects|Habits|Tasks)\b/.test(t));return{head:!!pg.querySelector('h1,.ph-title,.pagehead'),mi,gi};});
    if(!o||(o.gi>=0&&o.mi>=0&&o.gi>o.mi))bad.push([n,o]);}
  ok('v314 every area page: linked items, then modules',!bad.length,bad);
});

// v315 · the day ring: beside the date when something's due, gone when nothing is or it's turned off
global.__todayMore.push(async({p,ev,ok,set,today,W})=>{
  await set({rwOn:true,rwRing:true});await today();
  const st=await ev(()=>window.__lifeos.t.rw.day(window.__lifeos.todayK()));
  const has=await ev(()=>!!document.querySelector('.hd .icons .dring'));
  ok('v315 ring shows when something is due today',st.total>0?has:!has,{st,has});
  if(has){await p.click('.hd .icons .dring');await W(500);const sh=await ev(()=>[...document.querySelectorAll('.sheet,[role=dialog]')].some(n=>/Today so far/.test(n.textContent)));ok('v315 tapping the ring opens Today so far',sh);await p.keyboard.press('Escape');await W(400);
    await ev(()=>{document.querySelectorAll('.sheet .sheet-left,.sheet button').forEach(b=>{if(/^Close$/.test(b.textContent.trim()))b.click();});});await W(400);}
  await set({hdIcons:['inbox']});await today();ok('v315 ring hides when turned off',!(await ev(()=>!!document.querySelector('.dring'))));
  /* v358 · every card on Today is switched in Settings › Today, and only there */
  await ev(()=>window.__lifeos.App.go('setpage',{id:'today'}));await p.waitForTimeout(400);{const tx=await ev(()=>document.querySelector('.page').innerText);
    ok('v368 Today settings open with a live preview and a Suggestions link',/Preview · changes as you set things below/.test(tx)&&/Suggestions on Today/.test(tx),tx.slice(0,300));
    ok('v358 Today settings own the Today cards',['Morning plan','Evening','Evening shutdown','Header icons','Weather on Today'].every(x=>tx.includes(x)),tx.slice(0,400));}
  await ev(()=>window.__lifeos.App.go('setpage',{id:'planning'}));await p.waitForTimeout(400);{const tx=await ev(()=>document.querySelector('.page').innerText);ok('v358 Planning no longer repeats them',!/Morning plan|Evening shutdown|Fill the gap|What if/.test(tx),tx.slice(0,300));}
  await set({hdIcons:null});await today();

  await set({rwRing:true});await today();
  ok('v315 the ring never shows on another day',await ev(async()=>{const L=window.__lifeos;L.App.state.sel=L.todayK().slice(0,8)+'01'===L.todayK()?'2020-01-02':L.todayK().slice(0,8)+'01';L.App.go('today');await new Promise(r=>setTimeout(r,400));const none=!document.querySelector('.dring');L.App.state.sel=L.todayK();L.App.go('today');return none;}));
});
// v318 · Settings › Today: icons, no "Built in", options below; Add to Today: a line for every module, search
(global.__todayMore=global.__todayMore||[]).push(async({p,ev,ok,W,set})=>{
  await set({todayLayout:null,todayPins:[]});
  await ev(()=>window.__lifeos.App.go('setpage',{id:'today'}));await W(500);
  const pg=await ev(()=>({txt:document.querySelector('.page').innerText,icons:document.querySelectorAll('.tsrow .tmci svg').length,rows:document.querySelectorAll('.tsrow').length,labels:[...document.querySelectorAll('.page .list')].length}));
  ok('v318 no "Built in" under built-in cards',!/Built in/.test(pg.txt));
  ok('v318 every row on Settings › Today has an icon',pg.icons===pg.rows&&pg.rows>=4,pg);
  ok('v318 Top 3, nudges and carry-over live on Settings › Today',/Top 3/.test(pg.txt)&&/Suggestions on Today/.test(pg.txt)&&/Carry over unfinished tasks/.test(pg.txt)&&/Change with the time of day/.test(pg.txt));
  await ev(()=>document.querySelector('.tsaddrow').click());await W(500);
  const miss=await ev(()=>[...document.querySelectorAll('.sheet .tsaddli')].filter(r=>!(r.querySelector('small')||{}).textContent).map(r=>r.querySelector('b').textContent));
  ok('v318 every module in Add to Today has a description',!miss.length,miss);
  await p.fill('.sheet .tsaddq input','journal');await W(300);
  const hits=await ev(()=>[...document.querySelectorAll('.sheet .tsaddli b')].map(n=>n.textContent));
  ok('v318 Add to Today search finds Journal',hits.length>=1&&hits.includes('Journal'),hits);
  await ev(()=>{document.querySelectorAll('.sheet button').forEach(b=>{if(/^Done$/.test(b.textContent.trim()))b.click();});});await W(400);
});
// v319 · starter set: icons on tiles, and anything already on Today shows as added
(global.__todayMore=global.__todayMore||[]).push(async({p,ev,ok,W,set})=>{
  await set({todayLayout:[{id:'tasks'},{id:'habits'},{id:'sched'},{id:'m:Health|workouts',when:'always'},{id:'also'}]});
  await ev(()=>window.__lifeos.t.setSettings({}));
  const r=await ev(async()=>{const L=window.__lifeos;L.App.go('setpage',{id:'today'});await new Promise(r=>setTimeout(r,400));const row=[...document.querySelectorAll('.page b')].find(n=>n.textContent==='Add a starter set');row.closest('button,[role],div').click();await new Promise(r=>setTimeout(r,500));
    const tiles=[...document.querySelectorAll('.sheet .ob-opt')];const w=tiles.find(t=>t.querySelector('b').textContent==='Workouts');const out={icons:tiles.filter(t=>t.querySelector('.ob-oi svg')).length,n:tiles.length,have:w&&w.classList.contains('have')&&w.disabled};
    document.querySelectorAll('.sheet button').forEach(b=>{if(/^Cancel$/.test(b.textContent.trim()))b.click();});return out;});
  await W(400);
  ok('v319 every starter tile has an icon',r.icons===r.n&&r.n>0,r);
  ok('v319 a module already on Today shows as added',!!r.have,r);
});

// v339 · fold a card, header icons, pinned note, quiet weekends
global.__todayMore.push(async({ev,ok,setL,today,base,W})=>{
  await setL(base);await today();
  await ev(()=>window.__lifeos.t.setSettings({todayFold:[],hdIcons:['inbox','search'],todayNote:{t:'Call the vet',until:null},quietWkd:false}));await today();
  let r=await ev(()=>({fold:!!document.querySelector('[data-tk=tasks] > .bl .foldb'),icons:[...document.querySelectorAll('header .icons button')].map(b=>b.getAttribute('aria-label')),note:document.querySelector('.notecard')?.innerText||''}));
  ok('v339 cards have a fold button',r.fold,r);
  ok('v339 header icons follow settings',r.icons.some(x=>/^Search/.test(x))&&r.icons.some(x=>/^Inbox/.test(x)),r.icons);
  ok('v339 pinned note shows',/Call the vet/.test(r.note),r.note);
  await ev(()=>document.querySelector('[data-tk=tasks] > .bl .foldb').click());await W(400);
  r=await ev(()=>{const c=document.querySelector('[data-tk=tasks]');return{folded:c.classList.contains('folded'),kids:[...c.children].filter(n=>getComputedStyle(n).display!=='none').length};});
  ok('v339 fold hides everything but the title',r.folded&&r.kids===1,r);
  await ev(()=>window.__lifeos.t.setSettings({todayFold:[],hdIcons:null,todayNote:null}));await today();
  r=await ev(()=>({folded:document.querySelector('[data-tk=tasks]').classList.contains('folded'),note:!!document.querySelector('.notecard')}));
  ok('v339 unfold and unpin restore Today',!r.folded&&!r.note,r);
});

// v404 · saved views are gone; a leftover view card is cleaned out of the layout
global.__todayMore.push(async({ev,ok,setL,today,base,W})=>{
  await ev(()=>window.__lifeos.t.setSettings({views:[{id:'vt1',name:'Quick wins',src:'task',layout:'list',filter:{done:'open'},group:'none',sort:'due'}]}));
  await setL([{id:'v:vt1'},...base]);await today();
  let r=await ev(()=>({card:!!document.querySelector('[data-tk="v:vt1"]'),kept:window.__lifeos.t.todayLayout().some(x=>x.id==='v:vt1')}));
  ok('v404 an old view card is dropped from Today',!r.card&&!r.kept,r);
  await ev(()=>window.__lifeos.t.setSettings({views:[]}));await today();
  r=await ev(()=>({card:!!document.querySelector('[data-tk="v:vt1"]'),kept:window.__lifeos.t.todayLayout().some(x=>x.id==='v:vt1')}));
  ok('v346 deleting the view drops its card',!r.card&&!r.kept,r);
  await setL(base);
});

// v348 · swiping Today changes the day; turning it off leaves the day alone
global.__todayMore.push(async({ev,ok,today,W,p})=>{
  if(!p)return;await today();const tk=await ev(()=>window.__lifeos.todayK());
  const swipe=async dx=>{await ev(dx=>{const pg=document.querySelector('#view .page'),r=pg.getBoundingClientRect(),y=r.top+300,x=200;const T=(type,cx)=>new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[new Touch({identifier:1,target:pg,clientX:cx,clientY:y})],changedTouches:[new Touch({identifier:1,target:pg,clientX:cx,clientY:y})]});pg.dispatchEvent(T('touchstart',x));pg.dispatchEvent(T('touchend',x+dx));},dx);await W(500);};
  await swipe(-140);let sel=await ev(()=>window.__lifeos.App.state.sel);ok('v348 swipe left goes to tomorrow',sel>tk,{sel,tk});
  await swipe(140);sel=await ev(()=>window.__lifeos.App.state.sel);ok('v348 swipe right comes back',sel===tk,{sel,tk});
});

// v349 · a mode keeps other areas' tasks off Today and quiets nudges
global.__todayMore.push(async({ev,ok,today})=>{
  await ev(()=>{const L=window.__lifeos,tk=L.todayK(),base={steps:[],notes:'',photos:[],repeat:{type:'never'},priority:'normal',date:tk};L.create('task',Object.assign({title:'Mode career task',area:'Career'},base));L.create('task',Object.assign({title:'Mode home task',area:'Home'},base));L.t.setSettings({modes:[{id:'m1',name:'Work',areas:['Career'],quiet:true}],modeId:'m1'});const S=L.App.state;S._moreOpen=Object.assign({},S._moreOpen,{[tk]:true});});
  await today();let t=await ev(()=>document.querySelector('#view .page').innerText);ok('v349 mode filters Today',/Mode career task/.test(t)&&!/Mode home task/.test(t));
  await ev(()=>window.__lifeos.t.setSettings({modes:[],modeId:null}));await today();t=await ev(()=>document.querySelector('#view .page').innerText);ok('v349 no mode restores Today',/Mode home task/.test(t));
});

// v350 · the Noticed card appears on Today when a suggestion has an action, and can be turned off
global.__todayMore.push(async({ev,ok,today})=>{
  await ev(()=>{const L=window.__lifeos,tk=L.todayK();const t=L.create('task',{title:'Slip test card',steps:[],notes:'',photos:[],repeat:{type:'never'},priority:'normal',date:tk});t.slips=4;L.put(t);L.t.setSettings({noticedCard:true,learnAll:true});});
  await today();ok('v350 noticed card on Today',await ev(()=>!!document.querySelector('.ncard')));
  await ev(()=>window.__lifeos.t.setSettings({noticedCard:false}));await today();ok('v350 noticed card can be turned off',await ev(()=>!document.querySelector('.ncard')));
  await ev(()=>window.__lifeos.t.setSettings({noticedCard:true}));
});

// v352 · This time last year shows when something was done a year ago, and can be turned off
global.__todayMore.push(async({ev,ok,today})=>{
  await ev(()=>{const L=window.__lifeos,d=new Date();d.setFullYear(d.getFullYear()-1);const ly=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const t=L.create('task',{title:'Last year thing',steps:[],notes:'',photos:[],repeat:{type:'never'},priority:'normal',date:ly});t.doneDates={[ly]:d.getTime()};L.put(t);L.t.setSettings({lastYear:true});});
  await today();ok('v352 last year card',await ev(()=>/Last year thing/.test(document.querySelector('.lycard')?.innerText||'')));
  await ev(()=>window.__lifeos.t.setSettings({lastYear:false}));await today();ok('v352 last year card can be turned off',await ev(()=>!document.querySelector('.lycard')));
  await ev(()=>window.__lifeos.t.setSettings({lastYear:true}));
});

// v355 · theme chip, morning card (dismissable), shutdown quiets the evening
global.__todayMore.push(async({ev,ok,today})=>{
  await ev(()=>{const d=new Date().getDay();window.__lifeos.t.setSettings({themes:{[d]:{name:'Admin day'}},morningDone:null,morningPlan:true});});await today();
  ok('v355 theme chip on Today',await ev(()=>/Admin day/.test(document.querySelector('.themechip')?.textContent||'')));
  const h=new Date().getHours();if(h>=5&&h<11){ok('v355 morning card shows',await ev(()=>!!document.querySelector('.mcard')));await ev(()=>document.querySelector('.mcard .notex').click());await today();ok('v355 morning card dismissed',await ev(()=>!document.querySelector('.mcard')));}
  await ev(()=>window.__lifeos.t.setSettings({themes:{},morningDone:null}));
});
/* v363 · Suggestions card, jump bar, clash row, layout order still respected */
global.__todayMore.push(async({ev,ok,today,setL,W})=>{
  await today();
  ok('v363 Also today renders as one Suggestions card (or nothing)',await ev(()=>!document.querySelector('.lbl.alsol')));
  const n=await ev(()=>document.querySelectorAll('#view .page > section.card[data-tk], #view .page > .card[data-fold]').length);
  ok('v386 no jump bar under the header',await ev(()=>!document.querySelector('.jumpbar')));
  ok('v386 no free-time chip in the header',await ev(()=>![...document.querySelectorAll('#view .hdchip')].some(c=>/ free$/.test(c.textContent))));
  ok('v363 no per-row overlap tags',await ev(()=>!document.querySelector('.ovtag')));
});
global.__todayMore.push(async({ev,ok,today})=>{
  const hr=new Date().getHours();
  await ev(()=>{const L=window.__lifeos;L.remove('day-'+L.todayK());L.t.setSettings({trkCard:true,trk:{}});});await today();
  ok('v367 check-in card shows when a prompt is due',hr<8||hr>=20||await ev(()=>!!document.querySelector('#view .cicard')));
  ok('v367 check-in card shows at most three questions',await ev(()=>document.querySelectorAll('#view .cicard .cirow').length<=3));
  await ev(()=>window.__lifeos.t.setSettings({trkCard:false}));await today();
  ok('v367 check-in card can be switched off',await ev(()=>!document.querySelector('#view .cicard')));
  await ev(()=>window.__lifeos.t.setSettings({trkCard:true}));
  await ev(()=>{const L=window.__lifeos;L.t.setSettings({sugNo:{}});});
});
global.__todayMore.push(async({ev,ok,today})=>{
  await ev(()=>{const L=window.__lifeos;L.t.setSettings({shutdownAt:L.todayK()});});await today();
  ok('v369 after shutdown, Today leads with tomorrow',await ev(()=>!!document.querySelector('#view .tmcard')&&/Tomorrow ·/.test(document.querySelector('#view .tmcard').innerText)));
  await ev(()=>{const L=window.__lifeos;L.t.setSettings({shutdownAt:null});});await today();
  ok('v369 no tomorrow card before shutdown',await ev(()=>!document.querySelector('#view .tmcard')));
  ok('v369 week strip days are drop targets',await ev(()=>document.querySelectorAll('#week-strip button[data-dk]').length>=7));
});
/* v373 · Check in scales all run worse → better, and their circles are round */
global.__todayMore.push(async({ev,ok,today})=>{
  await ev(()=>{const L=window.__lifeos;L.remove('day-'+L.todayK());L.t.setSettings({trkCard:true,trk:{}});});await today();
  ok('v373 check-in scales run worse to better',await ev(()=>{const first={'How are you today?':'Rough','Stress today':'High','Energy right now':'Low'};return [...document.querySelectorAll('#view .cicard .cirow')].every(r=>{const q=(r.querySelector('.ciq')||{}).textContent,c=r.querySelector('.cichip');return !first[q]||(c&&c.textContent.trim()===first[q]);});}));
  ok('v373 check-in circles are circles',await ev(()=>[...document.querySelectorAll('#view .cichips.circ .cicon')].every(c=>{const r=c.getBoundingClientRect();return r.width>0&&Math.abs(r.width-r.height)<0.5;})));
  ok('v375 every check-in option has an icon',await ev(()=>[...document.querySelectorAll('#view .cichips.circ .cichip')].every(c=>{const i=c.querySelector('.cicon');return i&&(i.querySelector('svg')||i.querySelector('b'));})));
});
/* v374 · paydays: the Income card on Today shows the next payday and what's due before it */
global.__todayMore.push(async({ev,ok,today})=>{
  const ids=await ev(()=>{const L=window.__lifeos,d=new Date();d.setDate(d.getDate()+5);const p=n=>String(n).padStart(2,'0'),nx=`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
    const a=L.create('entry',{hub:'Finances',tool:'income',f:{t:'source',what:'Test pay',amount:5000,every:'Every 2 weeks',start:nx}});
    const b=L.create('entry',{hub:'Finances',tool:'bills',f:{t:'sub',what:'Test sub',amount:12,day:new Date(Date.now()+2*864e5).getDate()}});
    const T=L.t.todayLayout();if(!T.some(x=>x.id==='m:Finances|income')){T.splice(0,0,{id:'m:Finances|income',when:'always'});L.t.setTodayLayout(T);}return[a.id,b.id];});
  await today();
  const txt=await ev(()=>{const c=document.querySelector('[data-tk="m:Finances|income"]');return c?c.innerText:'';});
  ok('v374 Income card on Today shows the next payday in 5 days',/Next payday/.test(txt)&&/\b5\b/.test(txt)&&/\$5,000/.test(txt),txt.slice(0,120));
  {/* the card lists only a few rows, so late demo bills can crowd the sub out of view: check it counts in the total instead */
    const due=t=>{const m=t.match(/\$([\d,]+) still due/);return m?+m[1].replace(/,/g,''):null;};const d1=due(txt);
    await ev(id=>{window.__lifeos.remove(id);},ids[1]);await today();const t2=await ev(()=>{const c=document.querySelector('[data-tk="m:Finances|income"]');return c?c.innerText:'';});
    ok('v374 a subscription with a renewal day counts in the pay period',/Test sub/.test(txt)||(d1!=null&&due(t2)!=null&&d1-due(t2)===12),txt.slice(0,200));}
  await ev(ids=>{const L=window.__lifeos;ids.forEach(i=>L.remove(i));const T=L.t.todayLayout().filter(x=>x.id!=='m:Finances|income');L.t.setTodayLayout(T);},ids);
});
/* v376 · Check in sheet: tapping energy again within half an hour replaces it, and sheet titles are sans */
global.__todayMore.push(async({ev,ok,W})=>{
  await ev(()=>{const L=window.__lifeos;L.remove('day-'+L.todayK());L.t.ciEditSheet(L.todayK());});await W(600);
  for(let i=0;i<3;i++){await ev(()=>{const e=document.querySelectorAll('.sheet .cichips.circ .cichip');e[1]&&e[1].click();});await W(400);}
  const log=await ev(()=>{const c=document.querySelector('.sheet .cilog');return c?c.textContent:'';});
  ok('v376 energy taps within half an hour log once',(log.match(/ at /g)||[]).length===1,log);
  ok('v376 sheet titles are set in the body font',await ev(()=>!/Newsreader/.test(getComputedStyle(document.querySelector('.sheet .shead h2')).fontFamily)));
  await ev(()=>{document.querySelectorAll('.sheet').forEach(s=>s.remove());document.querySelectorAll('.scrim').forEach(s=>s.classList.remove('on'));});
});
/* v377 · opening a sheet leaves the compact bar and jump chips where they were */
global.__todayMore.push(async({ev,ok,today,W})=>{
  await today();await ev(()=>scrollTo(0,900));await W(400);
  const before=await ev(()=>{const j=document.querySelector('.jumpbar');return [document.getElementById('mini').style.visibility,j?Math.round(j.getBoundingClientRect().top):null];});
  await ev(()=>{const L=window.__lifeos;L.t.ciEditSheet(L.todayK());});await W(700);
  const during=await ev(()=>{const j=document.querySelector('.jumpbar');return [document.getElementById('mini').style.visibility,j?Math.round(j.getBoundingClientRect().top):null];});
  ok('v377 compact bar stays while a sheet is open',before[0]===during[0],[before,during]);
  ok('v377 jump chips stay put while a sheet is open',before[1]===during[1],[before,during]);
  await ev(()=>{const b=document.querySelector('.sheet .shead .l');b&&b.click();});await W(700);
});
/* v380 · life area setup: two goals turn on their modules, tuck the rest away, and put daily cards on Today */
global.__todayMore.push(async({ev,ok,today,W})=>{
  const snap=await ev(()=>{const s=window.__lifeos.get.settings();return JSON.stringify({hubHidden:s.hubHidden||{},hubShown:s.hubShown||{},areaSetup:s.areaSetup||{},L:window.__lifeos.t.todayLayout()});});
  await ev(()=>window.__lifeos.t.areaSetupSheet('Health'));await W(600);
  for(const i of [0,3]){await ev(i=>{const o=document.querySelectorAll('.sheet .asopt');o[i]&&o[i].click();},i);await W(200);}
  ok('v380 setup allows two goals',await ev(()=>document.querySelectorAll('.sheet .asopt.on').length===2));
  await ev(()=>document.querySelector('.sheet .asgo').click());await W(400);
  ok('v380 a detail step asks workouts a week',await ev(()=>/Workouts a week/.test(document.querySelector('.sheet').innerText)));
  await ev(()=>document.querySelector('.sheet .asgo').click());await W(500);
  const st=await ev(()=>{const L=window.__lifeos;return{hid:L.hubHidden('Health'),done:(L.get.settings().areaSetup||{}).Health,today:L.t.todayLayout().map(x=>x.id),txt:document.querySelector('.sheet').innerText};});
  ok('v380 chosen modules on, the rest tucked away',!st.hid.includes('workouts')&&!st.hid.includes('checkin')&&st.hid.includes('meals')&&st.hid.includes('care'),st.hid);
  ok('v380 daily cards land on Today',st.today.includes('m:Health|workouts')&&st.today.includes('m:Health|checkin'),st.today);
  ok('v380 the last step says the area is ready',st.done==='done'&&/Health is ready/.test(st.txt));
  await ev(s=>{const o=JSON.parse(s),L=window.__lifeos;document.querySelectorAll('.sheet').forEach(x=>x.remove());document.querySelectorAll('.scrim').forEach(x=>x.classList.remove('on'));document.documentElement.classList.remove('sheet-up');document.body.style.cssText='';L.t.setSettings({hubHidden:o.hubHidden,hubShown:o.hubShown,areaSetup:o.areaSetup});L.t.setTodayLayout(o.L);},snap);await today();
});
/* v383 · the date fits beside the header icons, the jump bar is solid with the fade on its track, no empty forecast gap, one divider in Suggestions */
global.__todayMore.push(async({ev,ok,today,W})=>{
  await today();await W(300);
  const r=await ev(()=>{const sp=document.querySelector('#view .hd .date span'),ic=document.querySelector('#view .hd .icons'),j=document.querySelector('#view .jumpbar');
    const a=sp&&sp.getBoundingClientRect(),b=ic&&ic.getBoundingClientRect();
    return{fits:!!sp&&sp.scrollWidth<=sp.clientWidth+1&&a.right<=b.left+1,bar:!j||(!!j.querySelector('.jtrack')&&(getComputedStyle(j).maskImage||getComputedStyle(j).webkitMaskImage||'none')==='none'),
      fc:[...document.querySelectorAll('#view .rwtl:empty')].every(n=>getComputedStyle(n).display==='none'),
      sug:[...document.querySelectorAll('#view .sugcard .suglist>.li+.li')].every(n=>getComputedStyle(n,'::before').display==='none')};});
  ok('v383 the date never runs under the header icons',r.fits);
  ok('v383 the jump bar is solid, its chips fade on an inner track',r.bar);
  ok('v383 an empty forecast timeline takes no space',r.fc);
  ok('v383 suggestions have one divider between rows',r.sug);
});
/* v384 · Quick capture: the fix chip's word and × don't overlap, and the one-tap Add has no trailing check */
global.__todayMore.push(async({ev,ok,W})=>{
  await ev(()=>window.__lifeos.App.go('today'));await W(300);
  await ev(()=>{document.getElementById('fab').click();});await W(800);
  await ev(()=>{const t=document.querySelector('.sheet.on #f-cap-title');t.value='Tomorrow';t.dispatchEvent(new Event('input',{bubbles:true}));});await W(600);
  const r=await ev(()=>{const c=document.querySelector('.sheet.on .capchip.fix');if(!c)return null;const [a,b]=c.querySelectorAll('button');const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();
    const h=document.querySelector('.sheet.on .caphint-b');return{sep:ra.right<=rb.left+1&&a.scrollWidth<=a.clientWidth+1,chev:h?h.querySelectorAll('.chev').length:-1};});
  ok('v384 capture fix chip: word and × sit side by side',!!r&&r.sep,JSON.stringify(r));
  ok('v384 one-tap Add has no trailing check',!!r&&r.chev===0,JSON.stringify(r));
  await ev(()=>{const t=document.querySelector('.sheet.on #f-cap-title');if(t){t.value='';t.dispatchEvent(new Event('input',{bubbles:true}));}const c=document.querySelector('.sheet.on .shead .l');c&&c.click();});await W(600);
});
/* v387 · More cleanup: two lists, swipe row, Archive at the bottom, menu and gear dot, moved rows */
global.__todayMore.push(async({ev,ok,W})=>{
  await ev(()=>window.__lifeos.App.go('more'));await W(400);
  const r=await ev(()=>{const pg=document.querySelector('#view .page'),lbls=[...pg.querySelectorAll('.lbl,.sh2 .lbl')].map(x=>x.textContent.trim()),tx=pg.innerText;
    return{lbls,noBanner:!pg.querySelector('.wncard'),menu:!!pg.querySelector('.morehd [aria-label="More options"]'),noFoot:!pg.querySelector('.morefoot'),rail:!pg.querySelector('.arail.agrid'),
      gone:!/Import tasks|Recently deleted|Noticed|Insights|Saved\b|Data\b/.test(tx),arch:!!pg.querySelector('.morearch'),photos:/Photos/.test(tx)};});
  ok('v387 More has Organize and Review lists only',r.lbls.includes('Organize')&&r.lbls.includes('Review')&&!r.lbls.includes('Plan')&&!r.lbls.includes('Insights'),r.lbls);
  ok('v387 no banner, no foot link, menu in header',r.noBanner&&r.noFoot&&r.menu);
  ok('v387 life areas swipe, Archive is in Settings, Photos is gone',r.rail&&!r.arch&&!r.photos);
  ok('v387 Import, Recently deleted and Noticed are off More',r.gone);
  await ev(()=>window.__lifeos.App.go('archive'));await W(300);
  ok('v387 Recently deleted sits inside Archive',await ev(()=>!!document.querySelector('#view .archtrash')));
  await ev(()=>window.__lifeos.App.go('reviews'));await W(300);
  ok('v387 Noticed sits inside Reviews',await ev(()=>!!document.querySelector('#view .revnoticed')));
  await ev(()=>window.__lifeos.App.go('today'));await W(300);
});
/* v389 · design pass: Today's cards sit on an alpha hairline and its toasts keep equal sides */
global.__todayMore.push(async({ev,ok,today})=>{
  await today();
  const r=await ev(()=>{const c=document.querySelector('#view .card');if(!c)return null;const cs=getComputedStyle(c);return{edge:cs.boxShadow+' '+cs.borderTopColor};});
  ok('v389 Today cards use an alpha edge',!!r&&/rgba\(/.test(r.edge),r);
});

/* v401 · skincare routines show on Today as habits and open their checklist */
global.__todayMore.push(async({ev,ok,today,W})=>{
  await ev(()=>{const c={id:'cfg-Health-skin',kind:'entry',hub:'Health',tool:'skin',f:{t:'cfg',steps:[{id:'face',n:'Face',w:''}],prods:{c1:{n:'Cleanser',step:'face',s:'use',img:''},m1:{n:'Moisturizer',step:'face',s:'use',img:''}},rt:{am:[{id:'a1',pid:'c1',g:'Face'}],pm:[{id:'p1',pid:'c1',g:'Face'},{id:'p2',pid:'m1',g:'Face'}]}}};window.__learning.put(c);window.__lifeos.App.refresh();});
  await today();await W(300);
  const r=await ev(()=>{const n=[...document.querySelectorAll('#view .fhab, #view .trow')].filter(x=>/(AM|PM) skincare/.test(x.textContent));return n.length;});
  ok('v401 AM and PM skincare show on Today',r>=2,r);
  await ev(()=>{const b=[...document.querySelectorAll('#view .fhab, #view .trow')].find(x=>/AM skincare/.test(x.textContent));(b.matches('.fhab')?b:b.querySelector('.t')).click();});await W(500);
  ok('v401 tapping it opens the checklist',await ev(()=>{const s=document.querySelector('.sheet.on');return !!s&&/AM skincare/.test(s.textContent);}));
  await ev(()=>document.querySelectorAll('.sheet.on').forEach(s=>{const c=[...s.querySelectorAll('button')].find(b=>/^(Done|Close)$/.test(b.textContent.trim()));c&&c.click();}));await W(400);
});

/* v442 · one switch hides the Suggestions card and nothing else */
global.__todayMore.push(async({p,ev,ok,set,today,W})=>{
  /* a fresh page: earlier cases leave a sheet open */await p.reload();await W(800);await ev(()=>window.__lifeos.loadDemo());await W(1200);
  await set({todayLayout:null,sugLevel:'bal'});await today();
  const has=()=>ev(()=>!!document.querySelector('#view .sugcard')),others=()=>ev(()=>[...document.querySelectorAll('#view .page > .card:not(.sugcard)')].length);
  const n=await others();ok('v442 Suggestions shows by default',await has());
  const flip=async()=>{await ev(()=>window.__lifeos.App.go('setpage',{id:'today'}));await W(500);await p.getByRole('switch',{name:/Show suggestions/}).click();await W(500);};
  await flip();await p.screenshot({path:'/tmp/s1.png'});await today();ok('v442 the switch hides it',!(await has()));ok('v442 and leaves every other card',await others()===n,[n,await others()]);
  await flip();await p.screenshot({path:'/tmp/s2.png'});await today();ok('v442 and brings it back',await has());
});
