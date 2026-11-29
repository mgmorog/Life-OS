/* ---------- v369 · the app-wide round: 36 kept ideas ----------
   Today: check-ins fold to a line, triage what carried over, counted habits, tomorrow after shutdown, drag onto a day.
   Capture: tap a chip to fix it, @list and #area. Motion: undo ring, calm settle, ripple, placeholders, half sheets.
   Pages: life areas as circles, recently opened, list rings, trackers in place, Done by area, budget circles,
   one check-in, shopping and cook modes, chore sprint, session times, pause and color an area, three numbers,
   Sunday plan, time to next, year dots, repeat last week, search, focus sounds, setup in five questions. */
SET_INDEX.push(['Set up in five questions','data'],['Pause an area','areas'],['Area colors','areas'],['Focus sounds','tasks']);

/* ---------- life areas: pause, color, this week's numbers ---------- */
const areaPausedUntil=a=>{const u=((get.settings().areaPause||{})[a]);return u&&u>=todayK()?u:null;};
const areaPausedFor=e=>{if(!e||!e.rec)return false;const r=e.rec,a=e.kind==='task'?areaOfTask(r):(r.area||r.hub||null);return !!(a&&areaPausedUntil(a));};
const AREA_HUES=['#3f6b57','#3d6488','#6a5a95','#a35f40','#56606e','#8a6d2f','#2f7a7a','#9a4f6a'];
const areaHue=a=>((get.settings().areaColor||{})[a])||null;
function areaPauseSheet(a){const u=areaPausedUntil(a);if(u){setSettings({areaPause:Object.assign({},get.settings().areaPause||{},{[a]:null})});toast(`${a} is back`);App.refresh();return;}
  pickOne(`Pause ${a} until`,[[addK(todayK(),7),'A week'],[addK(todayK(),14),'Two weeks'],[k(new Date(today().getFullYear(),today().getMonth()+1,1)),'Next month'],['pick','Pick a date…']],null,v=>{const go=d=>{setSettings({areaPause:Object.assign({},get.settings().areaPause||{},{[a]:d})});toast(`${a} paused until ${shortDay(d)}. Its tasks and reminders wait.`,()=>{setSettings({areaPause:Object.assign({},get.settings().areaPause||{},{[a]:null})});App.refresh();},'Undo',{force:true});App.refresh();};
    if(v==='pick')askFields({title:`Pause ${a} until`,fields:[F('d','Until','date')],D:{d:addK(todayK(),7)},addLabel:'Pause',save:D=>{if(D.d)go(D.d);}});else go(v);});}
function areaColorSheet(a){const cur=areaHue(a);openSheet({title:`${a} color`,left:{label:'Close'},build:b=>{b.append(Caption('A soft dot on tasks, blocks and calendar events from this area.',{as:'p',style:'padding:0 var(--s1) var(--s3)'}),el('div',{class:'ahues',role:'group','aria-label':'Colors'},[null,...AREA_HUES].map(h=>el('button',{class:'ahue'+(cur===h?' on':''),style:h?`--c:${h}`:'','aria-label':h||'None','aria-pressed':String(cur===h),onclick:()=>{setSettings({areaColor:Object.assign({},get.settings().areaColor||{},{[a]:h})});App.refresh();b.closest('.sheet')&&sheetStack.length&&sheetStack[sheetStack.length-1].close();}},h?null:el('span',{html:ic('x',IC.xs)})))));}});}
/* this week in an area: tasks done, habits kept, and one number you pick */
function areaWeek(a){const tk=todayK(),ws=k(weekStartOf(today()));let done=0;try{done=rwDoneItems(ws,tk).filter(x=>x.area===a&&/task|chore/i.test(x.type||'')).length;}catch(e){}
  const H=get.all('habit').filter(h=>h.area===a&&!h.paused&&!h.archived);let kept=null;if(H.length){let got=0,want=0;H.forEach(h=>{const t=habitWeekly(h)?(+h.target||1):7;got+=Math.min(t,habitWeek(h,tk));want+=t;});kept=want?got/want:0;}
  const open=get.all('task').filter(t=>isOpenTask(t)&&areaOfTask(t)===a&&t.date&&t.date<=k(addD(weekStartOf(today()),6))).length;
  return{done,kept,open,pct:kept!=null?kept:(done+open?done/(done+open):0)};}
const AREA_STATS=[['open','Due this week'],['goals','Goals on pace'],['spend','Spent this month'],['workouts','Workouts this week'],['entries','Logged this week']];
function areaStat3(a){const pick=((get.settings().areaStat||{})[a])||(a==='Finances'?'spend':a==='Health'?'workouts':'open'),tk=todayK(),ws=k(weekStartOf(today()));
  if(pick==='spend'){let s=0;try{const m0=k(new Date(today().getFullYear(),today().getMonth(),1));s=entries('Finances','spending').filter(x=>x.f&&!x.f.t&&x.f.date>=m0).reduce((x,y)=>x+(+y.f.amount||0),0);}catch(e){}return{v:money0(s),l:'spent this month',p:null,id:pick};}
  if(pick==='workouts'){let n=0;try{n=wkLogs().filter(x=>x.f.date>=ws).length;}catch(e){}return{v:String(n),l:'workouts',p:Math.min(1,n/4),id:pick};}
  if(pick==='goals'){const G=get.all('goal').filter(g=>g.area===a&&!g.finished&&!g.archived);const on=G.filter(g=>{try{const x=goalPaceState(g);return x.state==='ontrack'||x.state==='early';}catch(e){return false;}}).length;return{v:G.length?`${on}/${G.length}`:'0',l:'goals on pace',p:G.length?on/G.length:null,id:pick};}
  if(pick==='entries'){const n=get.all('entry').filter(x=>x.hub===a&&x.f&&x.f.date>=ws).length;return{v:String(n),l:'logged',p:null,id:pick};}
  const w=areaWeek(a);return{v:String(w.open),l:'due this week',p:null,id:'open'};}
function areaNumbers(a){const w=areaWeek(a),s3=areaStat3(a),pz=areaPausedUntil(a);
  const circ=(v,l,p,on)=>el('button',{class:'anum',onclick:on||null,'aria-label':`${v} ${l}`},el('span',{class:'anring',style:`--pp:${Math.round((p??0)*100)}%`},el('b',{class:'tnum','data-roll':'an:'+l},v)),el('small',{},l));
  return el('section',{class:'card anums'},el('div',{class:'bl'},el('span',{class:'lbl'},pz?`Paused until ${shortDay(pz)}`:'This week'),el('span',{class:'anact'},Button(pz?'Resume':'Pause',{variant:'link',size:'sm',onclick:()=>areaPauseSheet(a)}),Button('Color',{variant:'link',size:'sm',onclick:()=>areaColorSheet(a)}))),
    el('div',{class:'anrow'},circ(String(w.done),'tasks done',w.done+w.open?w.done/(w.done+w.open):0),w.kept!=null?circ(`${Math.round(w.kept*100)}%`,'habits kept',w.kept):(()=>{const G=get.all('goal').filter(g=>g.area===a&&!g.finished&&!g.archived);if(!G.length)return circ(String(get.all('project').filter(x=>x.area===a&&!x.finished&&!x.archived).length),'open projects',null);const on=G.filter(g=>{try{const x=goalPaceState(g);return x.state==='ontrack'||x.state==='early';}catch(e){return false;}}).length;return circ(`${on}/${G.length}`,'goals on pace',on/G.length);})(),circ(s3.v,s3.l,s3.p,()=>pickOne('Third number',AREA_STATS,s3.id,v=>setSettings({areaStat:Object.assign({},get.settings().areaStat||{},{[a]:v})})))));}
function areasGrid(shown){return el('div',{class:'agrid2'},shown.map(a=>{const w=areaWeek(a),hu=areaHue(a),pz=areaPausedUntil(a);return el('button',{class:'acell'+(pz?' paused':''),onclick:()=>App.go('area',{name:a})},el('span',{class:'acring',style:`--pp:${Math.round(w.pct*100)}%`+(hu?`;--c:${hu}`:'')},el('span',{class:'acin',html:ic(areaIcon(a),IC.md)})),el('span',{class:'actx'},el('b',{},a),el('small',{},pz?`Paused · ${shortDay(pz)}`:w.kept!=null?`${Math.round(w.kept*100)}% habits`:w.done?`${w.done} done`:w.open?`${w.open} due`:'Quiet')));}));}

/* ---------- Today: check-ins as one line, an edit sheet for the day log ---------- */
function ciLine(dk){const d=trDay(dk),bits=[];if(d.bed&&d.wake){let m=tMin(d.wake)-tMin(d.bed);if(m<0)m+=1440;bits.push(`Slept ${Math.floor(m/60)}h${m%60?` ${m%60}m`:''}`);}const E=(d.energy||[]);if(E.length)bits.push(`Energy ${E[E.length-1].v}`);if(d.mood)bits.push(`Mood ${d.mood}`);if(d.stress)bits.push(`Stress ${d.stress.toLowerCase()}`);if(d.rating)bits.push(`Day ${d.rating}/5`);
  if(!bits.length)return null;return el('section',{class:'card cicard ciline','data-fold':'checkin'},el('button',{class:'cilb',onclick:()=>ciEditSheet(dk)},el('span',{class:'lbl'},'Check in'),el('span',{class:'grow'},bits.join(' · ')),el('span',{class:'chev',html:ic('chevr',IC.sm)})));}
function ciEditSheet(dk){let inst;inst=openSheet({title:'Check in',left:{label:'Close'},build:b=>{const draw=()=>{const d=trDay(dk),E=d.energy||[];const r=(q,opts,cur,fn)=>Row({as:'div',style:'display:block;padding-block:var(--s3)'},el('b',{style:'font-weight:500;display:block;margin-bottom:var(--s2)'},q),el('div',{class:'cichips circ'},opts.map(v=>trChip(v,cur===v,()=>{fn(v);draw();App.refresh();}))));
  b.replaceChildren(el('div',{class:'list'},Row({as:'div',style:'display:block;padding-block:var(--s3)'},el('b',{style:'font-weight:500;display:block;margin-bottom:var(--s2)'},'Last night'),el('div',{class:'cichips'},el('button',{class:'chip cichip tm',onclick:()=>clockSheet('Went to bed',tMin(d.bed||trGuessBed()),v=>{trSet(dk,{bed:smHM(v)});ciSyncHealth(dk);draw();})},`Bed ${fmtT(tMin(d.bed||trGuessBed()))}`),el('button',{class:'chip cichip tm',onclick:()=>clockSheet('Got up',tMin(d.wake||trGuessWake()),v=>{trSet(dk,{wake:smHM(v)});ciSyncHealth(dk);draw();})},`Up ${fmtT(tMin(d.wake||trGuessWake()))}`))),
    r('Energy right now',ENERGY,null,v=>{trSet(dk,{energy:[...(trDay(dk).energy||[]),{t:nowMin(),v}]});ciSyncHealth(dk,v);}),E.length?el('small',{style:'display:block;padding:0 var(--s4) var(--s3);color:var(--ink-3)'},E.map(x=>`${fmtT(x.t)} ${x.v}`).join(' · ')):null,
    r('Mood',MOODS5,d.mood,v=>trSet(dk,{mood:v})),r('Stress',STRESS,d.stress,v=>trSet(dk,{stress:v})),r('How the day felt',['1','2','3','4','5'],d.rating?String(d.rating):null,v=>trSet(dk,{rating:+v}))));};draw();}});}
/* one check-in, not two: energy and sleep from Today land in Health's Daily check-in too */
function ciSyncHealth(dk,energy){try{if(dk!==todayK()||typeof todayCheck!=='function'||!toolOn('Health','checkin'))return;const d=trDay(dk);todayCheck(q=>{if(energy){q.f.e=energy;q.f.eAt=Date.now();}if(d.bed&&d.wake){let m=tMin(d.wake)-tMin(d.bed);if(m<0)m+=1440;q.f.sleep=Math.round(m/30)/2;}q.f.fromToday=true;});}catch(e){}}
function ciHealthNote(dk){const d=trDay(dk),E=d.energy||[],bits=[];if(E.length)bits.push(`Energy ${E.map(x=>`${x.v} at ${fmtT(x.t)}`).join(', ')}`);if(d.bed&&d.wake)bits.push(`Sleep ${fmtT(tMin(d.bed))} – ${fmtT(tMin(d.wake))}`);return bits.length?Caption(`From Check in on Today: ${bits.join(' · ')}`,{as:'p',style:'padding:0 var(--s1) var(--s3)'}):null;}

/* ---------- Today: triage what carried over, one at a time ---------- */
function triageSheet(list,dk,all){const L=(list||[]).map(x=>x&&(x.rec||x)).filter(r=>r&&r.kind==='task'&&isOpenTask(r));if(!L.length){all&&all();return;}
  let i=0,inst;const undo=[];const act=(fn,word)=>{const t=L[i];undo.push(clone(t));fn(t);put(t,{silent:true});buzz(8);i++;if(i>=L.length){inst.close();App.refresh();toast(`${L.length} sorted`,()=>{undo.forEach(u=>put(u,{silent:true}));App.refresh();},'Undo',{force:true});}else draw();};
  const draw=()=>{const t=L[i],b=inst.body;b.replaceChildren(el('div',{class:'trgstep'},Progress((i)/L.length,{kind:'bar',label:`${i} of ${L.length} sorted`}),el('small',{},`${i+1} of ${L.length}`)),
    el('div',{class:'trgcard'},el('b',{},t.title),el('small',{},[t.area||areaOfTask(t),t.date?`from ${shortDay(t.date)}`:null,(t.moves||0)>1?`moved ${t.moves} times`:null].filter(Boolean).join(' · '))),
    el('div',{class:'trgacts'},...[['Today',t2=>{t2.date=todayK();}],['Tomorrow',t2=>{t2.date=addK(todayK(),1);t2.moves=(t2.moves||0)+1;}],['Someday',t2=>{t2.date=null;t2.time=null;}],['Done',t2=>{setTaskDoneRaw(t2,t2.date||todayK(),true,{quiet:true});}],['Let go',t2=>{t2.archived=true;t2.archivedAt=Date.now();}]].map(([l,fn])=>el('button',{class:'chip trgb'+(l==='Let go'?' quiet':''),onclick:()=>act(fn,l)},l))),
    all?Button('See them all at once',{variant:'link',size:'sm',onclick:()=>{inst.close();all();}}):null);};
  inst=openSheet({title:'Carried over',left:{label:'Close'},build:()=>{}});draw();}

/* ---------- Today: tomorrow, once you've shut down ---------- */
function tomorrowCard(tk){const s=get.settings();if(s.shutdownAt!==tk||todayK()!==tk)return null;const tm=addK(tk,1),it=dayItems(tm),first=(it.timed||[]).filter(e=>e.kind!=='habit').sort((a,b)=>a.time-b.time)[0];let t3=[];try{t3=t3Get(tm).map(x=>get.id(x.id)).filter(Boolean).map(t=>t.title);}catch(e){}
  const w=typeof wxCache==='function'?wxCache():null,rows=[];if(first)rows.push(['First up',`${fmtT(first.time)} · ${first.title}`]);rows.push(['Top 3',t3.length?t3.join(', '):'Not picked yet']);if(w&&s.weather&&w.tHi!=null)rows.push(['Weather',`${WX_CODE(w.tCode)[0]}, high ${w.tHi}°`]);
  return el('section',{class:'card tmcard'},el('div',{class:'bl'},el('span',{class:'lbl'},`Tomorrow · ${DOW[fromK(tm).getDay()]}`),el('small',{class:'muted'},'Rest well')),el('div',{class:'list'},rows.map(([l,v])=>Row({as:'div'},el('span',{class:'grow'},el('small',{},l),el('b',{style:'font-weight:500'},v))))),!t3.length?Button('Pick tomorrow’s Top 3',{variant:'link',size:'sm',onclick:()=>goDay(tm)}):null);}

/* ---------- Today: drag a task onto a day in the week strip ---------- */
function wkDayAt(x,y){let hit=null;document.querySelectorAll('#week-strip button[data-dk]').forEach(b=>{const r=b.getBoundingClientRect();if(r.width&&x>=r.left-4&&x<=r.right+4&&y>=r.top-6&&y<=r.bottom+6)hit=b;});return hit;}
function wkDayHot(b){document.querySelectorAll('#week-strip button.drophot').forEach(n=>{if(n!==b)n.classList.remove('drophot');});if(b&&!b.classList.contains('drophot')){b.classList.add('drophot');buzz(5);}}
function wkDayDrop(b,rec){if(!b||!rec||rec.kind!=='task')return false;const d=b.dataset.dk,before=rec.date;if(!d||d===before)return true;if(rec.repeat&&rec.repeat.type!=='never'){toast('Repeating tasks keep their days');return true;}rec.date=d;rec.moves=(rec.moves||0)+(before&&d>before?1:0);put(rec);App.refresh();toast(`Moved to ${relDay(d).toLowerCase()}`,()=>{rec.date=before;put(rec);App.refresh();},'Undo',{force:true});return true;}

/* ---------- Quick capture: @list and #area while you type, tap a chip to fix it ---------- */
const capListMatch=t=>{const m=String(t||'').match(/(^|\s)@([A-Za-z][\w-]*)/);if(!m)return null;const w=m[2].toLowerCase().replace(/[-_]/g,'');const l=get.all('list').filter(x=>!x.archived).find(x=>normT(x.title).replace(/\s/g,'').startsWith(w));return l?{list:l,token:m[0].trim(),rest:String(t).replace(m[0],' ').replace(/\s+/g,' ').trim()}:null;};
function capToList(D){const m=capListMatch(D.title);if(!m||!m.rest)return null;const l=m.list;l.items=l.items||[];const it={id:uid('i'),t:m.rest.replace(/^./,c=>c.toUpperCase()),d:false};l.items.push(it);put(l);toast(`Added to ${l.title}`,()=>{l.items=l.items.filter(x=>x.id!==it.id);put(l);},'Undo',{open:()=>App.go('list',{id:l.id}),force:true});return l;}
function capSuggest(text,apply){const m=String(text||'').match(/(?:^|\s)([@#])([\w-]*)$/);if(!m)return null;const w=m[2].toLowerCase();
  const L=m[1]==='@'?get.all('list').filter(x=>!x.archived&&(!w||normT(x.title).replace(/\s/g,'').startsWith(w))).slice(0,4).map(x=>[x.title,'@'+x.title.replace(/\s+/g,'')]):(get.settings().areas||AREAS).filter(a=>!w||a.toLowerCase().replace(/\s/g,'').startsWith(w)).slice(0,5).map(a=>[a,'#'+a.replace(/\s+/g,'')]);
  if(!L.length)return null;return el('div',{class:'capsug',role:'listbox','aria-label':m[1]==='@'?'Lists':'Life areas'},L.map(([l,tok])=>el('button',{class:'chip',role:'option',onmousedown:e=>e.preventDefault(),onclick:()=>apply(String(text).replace(/([@#])([\w-]*)$/,tok+' '))},m[1]==='@'?el('span',{style:'display:grid',html:ic('list',IC.xs)}):el('span',{style:'display:grid',html:ic(areaIcon(l),IC.xs)}),l)));}
function capFixChip(h,text,apply){const repl=to=>{let t=String(text);t=h.s?t.replace(h.s,' '+to+' '):t+' '+to;apply(t.replace(/\s+/g,' ').trim()+' ');};
  if(h.k==='date')pickOne('When',[['today','Today'],['tomorrow','Tomorrow'],['this weekend','This weekend'],['next week','Next week'],['pick','Pick a date…']],null,v=>{if(v==='pick')askFields({title:'Date',fields:[F('d','Date','date')],D:{d:addK(todayK(),1)},addLabel:'Use',save:D=>{if(D.d){const d=fromK(D.d);repl(`${MON[d.getMonth()]} ${d.getDate()}`);}}});else repl(v);});
  else if(h.k==='time')clockSheet('Time',540,v=>repl(`at ${fmtT(v).replace(/\s/g,'').toLowerCase()}`));
  else if(h.k==='dur')pickOne('How long',[[15,'15 min'],[30,'30 min'],[45,'45 min'],[60,'1 hour'],[120,'2 hours']],null,v=>repl(v>=60?`${v/60}h`:`${v}m`));
  else if(h.k==='area')pickOne('Life area',(get.settings().areas||AREAS).map(a=>[a,a]),null,v=>repl('#'+v.replace(/\s+/g,'')));}

/* ---------- Motion: rings ripple when a week is done ---------- */
function habRipple(b,h,dk){try{const t=habitWeekly(h)?(+h.target||1):7,n=habitWeek(h,dk);if(n===t){try{hapticKind('week');}catch(e){}}if(n===t&&motionOK()){const r=b.querySelector('.hring')||b;r.classList.remove('ripple');void r.offsetWidth;r.classList.add('ripple');setTimeout(()=>r.classList.remove('ripple'),1400);}}catch(e){}}

/* ---------- More: recently opened ---------- */
function recentCircles(){let ids=[];try{ids=readRecent();}catch(e){}const KI={task:'task',block:'cal',allday:'cal',habit:'habit',goal:'target',project:'project',routine:'routine',list:'list',idea:'inbox',resource:'link',entry:'clip'};
  const R=ids.map(id=>get.id(id)).filter(r=>r&&!r.deleted&&KI[r.kind]).slice(0,4);if(R.length<2)return null;
  return el('div',{},SectionLabel('Recently opened'),el('div',{class:'rcirc'},R.map(r=>el('button',{class:'rcb',onclick:()=>openRec(r)},el('span',{class:'rcc',html:ic(KI[r.kind],IC.md)}),el('span',{class:'rct clip'},r.title||(r.f&&r.f.what)||'Item')))));}

/* ---------- Lists: a ring for how far along ---------- */
function listRing(l){const it=l.items||[];if(!it.length)return null;const d=it.filter(i=>i.d).length;return Progress(d/it.length,{kind:'ring',size:'sm',label:'',cls:'lring','aria-label':`${d} of ${it.length} checked`});}

/* ---------- Trackers: log in place ---------- */
function trInline(x){const sum=trAgg(x)==='sum',st=+x.f.step||1;if(sum){const tk=todayK(),mine=(x.f.logs||[]).filter(l=>l.date===tk);return el('span',{class:'trstep'},!mine.length?null:el('button',{'aria-label':'Take one off',onclick:()=>{const L=(x.f.logs||[]).slice();for(let i=L.length-1;i>=0;i--)if(L[i].date===tk){L.splice(i,1);break;}x.f.logs=L;put(x);buzz(6);App.refresh();}},'−'),el('b',{class:'tnum'},String(trToday(x)??0)),el('button',{'aria-label':`Add ${st}`,onclick:()=>trAdd(x,st)},'+'));}
  const last=trLast(x),v=last?+last.v:null;if(v==null)return Button('Log',{variant:'secondary',size:'sm',onclick:()=>{try{mxLog(x);}catch(e){}}});const set=n=>{const tk=todayK();x.f.logs=[...(x.f.logs||[]).filter(l=>l.date!==tk),{date:tk,v:Math.round(n*100)/100}];put(x);buzz(6);App.refresh();};
  return el('span',{class:'trstep'},el('button',{'aria-label':'Lower',disabled:v==null||null,onclick:()=>set(v-st)},'−'),el('button',{class:'trv tnum',onclick:()=>{try{mxLog(x);}catch(e){}}},v==null?'Log':String(Math.round(v*10)/10)),el('button',{'aria-label':'Raise',disabled:v==null||null,onclick:()=>set(v+st)},'+'));}

/* ---------- Done, by life area ---------- */
function doneByArea(page,items){const by=new Map();items.forEach(x=>{const a=x.area||'No area';if(!by.has(a))by.set(a,[]);by.get(a).push(x);});[...by.entries()].sort((a,b)=>b[1].length-a[1].length).forEach(([a,l])=>{page.append(lblRow(a,String(l.length)),el('div',{class:'list'},l.slice(0,40).map(x=>Row({onclick:x.go,cls:'rwdone'},el('span',{class:'tickp on','aria-hidden':'true',html:ic('check',IC.xs)}),el('span',{class:'grow'},el('b',{style:'font-weight:500'},x.title),el('small',{},[x.type,relDay(x.d)].filter(Boolean).join(' · ')))))),l.length>40?Caption(`${l.length-40} more`,{as:'p',style:'padding:var(--s2) var(--s1)'}):null);});}

/* ---------- Spending: budget circles ---------- */
function budgetCircles(plan,list){const B=Object.assign({},get.settings().budgets||{},plan||{}),withB=Object.keys(B).filter(c=>+B[c]>0);if(!withB.length)return null;const cats=[...withB,...SPEND_CATS.filter(c=>!withB.includes(c)&&list.some(x=>catOf(x)===c))];
  return el('div',{class:'bcgrid'},cats.map(c=>{const sp=sumBy(list.filter(x=>catOf(x)===c),'amount'),b=+B[c]||0,r=b?sp/b:0;return el('button',{class:'bcell'+(r>1?' over':'')+(sVal('spCat',null)===c?' sel':''),onclick:()=>sSet('spCat',sVal('spCat',null)===c?null:c)},el('span',{class:'bring',style:`--pp:${Math.min(100,Math.round(r*100))}%`},el('b',{class:'tnum'},b?`${Math.round(r*100)}%`:'–')),el('span',{class:'grow'},el('b',{},c),el('small',{class:'tnum'},b?`${money0(sp)} of ${money0(b)}`:`${money0(sp)} · no budget`)));}));}

/* ---------- Lists: shopping mode ---------- */
let shopLock=null;
async function shopWake(on){try{if(on&&!shopLock&&navigator.wakeLock)shopLock=await navigator.wakeLock.request('screen');if(!on&&shopLock){await shopLock.release();shopLock=null;}}catch(e){}}
const shopOn=id=>App.state.shop===id;
function shopToggle(l){const on=!shopOn(l.id);App.state.shop=on?l.id:null;shopWake(on);buzz(8);App.refresh();}
function shopBanner(l){const open=(l.items||[]).filter(i=>!i.d).length;return el('div',{class:'shopbar'},el('span',{class:'grow'},el('b',{},`Shopping${(get.settings().stores||[]).length?'':''}`),el('small',{},`${open} left · screen stays on`)),Button('Done',{variant:'primary',size:'sm',onclick:()=>shopToggle(l)}));}

/* ---------- Recipes: cook mode ---------- */
function cookMode(r){const steps=String(r.f.how||'').split(/\n+|(?<=\.)\s+(?=[A-Z])/).map(s=>s.replace(/^\s*(\d+[.)]|[-•*])\s*/,'').trim()).filter(Boolean);if(!steps.length){toast('Add steps to this recipe first');return;}
  let i=0,inst,tm=null,left=0,run=null;shopWake(true);const stop=()=>{clearInterval(run);run=null;};
  const draw=()=>{const s=steps[i],mm=s.match(/(\d+)\s*(?:-|to)?\s*(\d+)?\s*(min|minutes|hour|hours|hr)\b/i),mins=mm?(+(mm[2]||mm[1]))*(/h/i.test(mm[3])?60:1):null;
    inst.body.replaceChildren(el('div',{class:'cookstep'},el('small',{},`Step ${i+1} of ${steps.length}`),el('p',{class:'cooktx'},s),
      mins?el('div',{class:'cooktm'},run||left?el('span',{class:'cookring',style:`--pp:${Math.round((1-left/(mins*60))*100)}%`},el('b',{class:'tnum'},`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`)):null,Button(run?'Pause':left?'Resume':`Start ${mins} min timer`,{variant:'secondary',size:'sm',onclick:()=>{if(run){stop();draw();return;}if(!left)left=mins*60;run=setInterval(()=>{left--;if(left<=0){stop();left=0;buzz(30);try{chime();}catch(e){}toast(`Step ${i+1} timer done`,null,'OK',{force:true});}draw();},1000);draw();}})):null,
      String(r.f.ing||'').trim()&&i===0?el('details',{class:'cooking'},el('summary',{},'Ingredients'),el('div',{},String(r.f.ing).split('\n').filter(Boolean).map(x=>el('div',{},x)))):null),
      el('div',{class:'cooknav'},Button('Back',{variant:'secondary',disabled:i===0||null,onclick:()=>{stop();left=0;i--;draw();}}),Button(i===steps.length-1?'Finish':'Next step',{variant:'primary',onclick:()=>{stop();left=0;if(i===steps.length-1){inst.close();return;}i++;draw();}})));};
  inst=openSheet({title:r.f.what,full:true,left:{label:'Close'},onClose:()=>{stop();shopWake(false);},build:()=>{}});draw();}

/* ---------- Chores: a 15-minute sprint ---------- */
function choreSprint(hub){const dk=todayK(),l=ofType(hub,'chores','').filter(x=>x.f.last!==dk&&!(x.f.snooze&&x.f.snooze>dk)).sort((a,b)=>chorePct(b)-chorePct(a));let room=15;const pick=[];l.forEach(x=>{const m=+x.f.min||10;if(m<=room&&pick.length<4){pick.push(x);room-=m;}});if(!pick.length){toast('Nothing fits in 15 minutes');return;}
  let left=15*60,run=null,inst;const stop=()=>{clearInterval(run);run=null;};
  const draw=()=>{inst.body.replaceChildren(el('div',{class:'sprintt'},el('span',{class:'cookring',style:`--pp:${Math.round((1-left/900)*100)}%`},el('b',{class:'tnum'},`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`)),Button(run?'Pause':left<900?'Resume':'Start',{variant:run?'secondary':'primary',size:'sm',onclick:()=>{if(run){stop();draw();return;}run=setInterval(()=>{left--;if(left<=0){stop();left=0;buzz(30);toast('Sprint done. Nice.',null,'OK',{force:true});}draw();},1000);draw();}})),
    el('div',{class:'list'},pick.map(x=>{const dn=x.f.last===dk;return Row({as:'div'},el('span',{class:'tick-hit'},tickBtn(dn,on=>{if(on){x.f.prev=x.f.last||null;x.f.last=dk;x.f.logs=[...(x.f.logs||[]),dk];}else{x.f.last=x.f.prev||null;}put(x);if(pick.every(y=>y.f.last===dk)){stop();setTimeout(()=>{inst.close();toast('All done in the sprint');},500);}else draw();})),el('span',{class:'grow'},el('b',{style:'font-weight:500'},x.f.what),el('small',{},`${+x.f.min||10} min${x.f.room?' · '+x.f.room:''}`)));})));};
  inst=openSheet({title:'15-minute sprint',left:{label:'Close'},onClose:()=>{stop();App.refresh();},build:()=>{}});draw();}

/* ---------- habits: the next free times for a session ---------- */
function freeSlots(dk,len,{from=7*60,to=21*60+30}={}){const it=dayItems(dk),busy=(it.timed||[]).filter(e=>e.time!=null&&e.kind!=='habit'&&!e.done).map(e=>[e.time-10,e.time+(e.dur||30)+10]);try{(shiftsOn(dk)||[]).forEach(x=>busy.push([x.start,x.end>x.start?x.end:1440]));}catch(e){}try{protBands(dk).forEach(p=>busy.push([p.from,p.to]));}catch(e){}
  busy.sort((a,b)=>a[0]-b[0]);let t=Math.max(from,dk===todayK()?Math.ceil((nowMin()+20)/15)*15:from);const out=[];for(const [a,b] of busy){if(a-t>=len)out.push(t);t=Math.max(t,b);if(out.length)break;}if(!out.length&&to-t>=len)out.push(t);return out.map(x=>Math.round(x/15)*15);}
function sessionSlots(h){const len=+h.dur||30,tk=todayK(),usual=(()=>{try{return sm2UsualAt(h);}catch(e){return null;}})(),out=[];for(let i=0;i<10&&out.length<3;i++){const d=addK(tk,i);if((h.sessions||{})[d]||habitDone(h,d))continue;let s=freeSlots(d,len);if(usual!=null){const u=freeSlots(d,len,{from:usual,to:usual+len+60});if(u.length&&u[0]<=usual+30)s=u;}if(s.length)out.push({d,t:s[0],len});}return out;}

/* ---------- Studio: Sunday plan in three steps, and repeat last week ---------- */
function sundayPlan(){let step=0,inst;const tk=todayK(),nx=fromK(tk).getDay()===0||fromK(tk).getDay()===6?addD(weekStartOf(today()),7):weekStartOf(today()),wk=k(nx),fk='w-'+weekKey(nx),lastA=addK(wk,-7),lastB=addK(wk,-1);
  const focus=focusRec(fk)||{id:'focus-'+fk,kind:'focus',areas:[]};let D=[...(focus.areas||[])];
  const draw=()=>{const b=inst.body;b.replaceChildren(el('div',{class:'spdots'},[0,1,2].map(i=>el('i',{class:i<=step?'on':''}))));
    if(step===0){let done=[];try{done=rwDoneItems(lastA,lastB);}catch(e){}const byA={};done.forEach(x=>{if(x.area)byA[x.area]=(byA[x.area]||0)+1;});const H=get.all('habit').filter(h=>!h.paused&&!h.archived);let kept=0,want=0;H.forEach(h=>{const t=habitWeekly(h)?(+h.target||1):7;kept+=Math.min(t,habitWeek(h,lastB));want+=t;});
      b.append(el('h3',{class:'sph'},'Look back'),el('div',{class:'anrow',style:'margin:var(--s3) 0'},[[String(done.length),'finished',null],[want?`${Math.round(kept/want*100)}%`:'—','habits kept',want?kept/want:null]].map(([v,l,p])=>el('div',{class:'anum'},el('span',{class:'anring',style:`--pp:${Math.round((p||0)*100)}%`},el('b',{class:'tnum'},v)),el('small',{},l)))),
        Object.keys(byA).length?Caption(`Most done in ${Object.entries(byA).sort((a,c)=>c[1]-a[1]).slice(0,2).map(([a,n])=>`${a} (${n})`).join(' and ')}.`,{as:'p'}):null);}
    if(step===1){const box=el('div',{class:'chips'});const dd=()=>{box.replaceChildren(...(get.settings().areas||AREAS).map(a=>el('button',{class:'chip'+(D.includes(a)?' on':''),'aria-pressed':String(D.includes(a)),onclick:()=>{if(D.includes(a))D=D.filter(x=>x!==a);else if(D.length<3)D.push(a);else toast('Pick up to 3');dd();}},a)));};dd();b.append(el('h3',{class:'sph'},'Next week’s focus'),Caption('Up to three life areas.',{as:'p',style:'margin-bottom:var(--s3)'}),box);}
    if(step===2){const L=get.all('task').filter(t=>isOpenTask(t)&&(!t.date||t.date<tk)&&!(t.repeat&&t.repeat.type!=='never')).slice(0,8),days=Array.from({length:7},(_,i)=>addK(wk,i));
      b.append(el('h3',{class:'sph'},'Place what needs a day'),L.length?el('div',{class:'list'},L.map(t=>Row({as:'div',style:'display:block;padding-block:var(--s3)'},el('b',{style:'font-weight:500;display:block'},t.title),el('div',{class:'spdays'},days.map(d=>el('button',{class:'chip'+(t.date===d?' on':''),onclick:()=>{t.date=d;put(t,{silent:true});buzz(6);draw();}},DOW[fromK(d).getDay()].slice(0,3))))))):emptySm('Nothing waiting for a day','Everything open already has a day.'));}
    b.append(el('div',{class:'cooknav'},step?Button('Back',{variant:'secondary',onclick:()=>{step--;draw();}}):el('span'),Button(step===2?'Finish':'Next',{variant:'primary',onclick:()=>{if(step===1){focus.areas=D;put(focus);}if(step===2){setSettings({sundayPlan:wk});inst.close();App.refresh();toast('Next week is planned');return;}step++;draw();}})));};
  inst=openSheet({title:'Sunday plan',left:{label:'Close'},build:()=>{}});draw();}
function studioNudges(P,st){const out=[],tk=todayK(),wd=fromK(tk).getDay();
  if(st.mode==='w'){const wkKeys=P.slots.map(s=>s.id),blocks=get.all('block').filter(b=>wkKeys.includes(b.date)&&!(b.repeat&&b.repeat.type!=='never')).length,last=get.all('block').filter(b=>b.date>=addK(wkKeys[0],-7)&&b.date<wkKeys[0]&&!(b.repeat&&b.repeat.type!=='never')).length;
    if(!blocks&&last>=3&&wkKeys[0]>tk)out.push(el('section',{class:'card spcard'},el('span',{class:'grow'},el('b',{},'This week is empty'),el('small',{},`Last week had ${last} time blocks.`)),Button('Copy last week',{variant:'secondary',size:'sm',onclick:()=>copyLastWeek(P)})));}
  if((wd===0||wd===6||(wd===1&&nowMin()<12*60))&&get.settings().sundayPlan!==k(wd===1?weekStartOf(today()):addD(weekStartOf(today()),7)))out.push(el('section',{class:'card spcard'},el('span',{class:'grow'},el('b',{},'Sunday plan'),el('small',{},'Look back, pick a focus, place what needs a day.')),Button('Start',{variant:'primary',size:'sm',onclick:sundayPlan})));
  return out;}

/* ---------- Calendar: time to your next thing ---------- */
function nextUpLabel(){const tk=todayK(),m=nowMin(),it=dayItems(tk),n=(it.timed||[]).filter(e=>e.kind!=='habit'&&!e.done&&e.time>m).sort((a,b)=>a.time-b.time)[0];if(!n)return'';const d=n.time-m;return d>240?'':`${fmtLeft(d)} to ${shortName(n.title,22)}`;}

/* ---------- Year: a dot for every day ---------- */
function yearDots(y){const tk=todayK(),a=`${y}-01-01`,b=`${y}-12-31`;let items=[];try{items=rwDoneItems(a,b<tk?b:tk);}catch(e){}const n={};items.forEach(x=>{n[x.d]=(n[x.d]||0)+1;});const mx=Math.max(4,...Object.values(n));
  /* v370 · weeks as columns, a letter where each month starts */const off=monIdx(fromK(a)),days=[];for(let d=a;d<=b;d=addK(d,1))days.push(d);const weeks=Math.ceil((days.length+off)/7);const mcol=[];for(let m=0;m<12;m++){const f=k(new Date(y,m,1));mcol.push(Math.floor((daysBetween(a,f)+off)/7));}
  const lab=el('div',{class:'ydmon',style:`grid-template-columns:repeat(${weeks},1fr)`},mcol.map((c,m)=>el('span',{style:`grid-column:${c+1}`},MONL[m][0])));
  const grid=el('div',{class:'ydgrid',style:`grid-template-columns:repeat(${weeks},1fr)`},...Array.from({length:off},()=>el('i',{class:'ydpad'})),...days.map(d=>{const v=n[d]||0,lv=d>tk?-1:v?Math.min(4,Math.ceil(v/mx*4)):0;return el('button',{class:`yd l${lv}`+(d===tk?' tod':''),'aria-label':`${shortDay(d)}: ${v} done`,onclick:()=>{if(d<=tk)goDay(d);}});}));
  return el('section',{class:'card ydots'},el('div',{class:'bl'},el('span',{class:'lbl'},'Every day this year'),el('small',{class:'muted'},`${items.length} things done`)),lab,grid,el('div',{class:'ydkey'},el('small',{},'Less'),[0,1,2,3,4].map(i=>el('i',{class:`yd l${i}`})),el('small',{},'More')));}

/* ---------- Search: suggested searches; more questions it can answer ---------- */
const SEARCH_TRY=[['Overdue','overdue'],['This week','this week'],['Waiting on someone','waiting'],['Groceries','groceries'],['Habits I missed this week','habits I missed this week'],['Spent this month','spent this month']];
function askData2(q){const s=String(q||'').toLowerCase().trim();let m;
  if(/^overdue$|^late$/.test(s)){const L=get.all('task').filter(t=>isOpenTask(t)&&t.date&&t.date<todayK());return{big:String(L.length),line:L.length?`Overdue: ${L.slice(0,3).map(t=>t.title).join(', ')}${L.length>3?'…':''}`:'Nothing overdue'};}
  if(/habits?.*(missed|skipped|behind)|(missed|skipped).*habits?/.test(s)){const tk=todayK();const L=get.all('habit').filter(h=>!h.paused&&!h.archived).filter(h=>{const t=habitWeekly(h)?(+h.target||1):7,wd=monIdx(fromK(tk))+1,should=habitWeekly(h)?Math.min(t,Math.ceil(t*wd/7)):wd;return habitWeek(h,tk)<should;});return{big:String(L.length),line:L.length?`Behind this week: ${L.map(h=>h.title).join(', ')}`:'No habits behind this week'};}
  if((m=s.match(/^(?:tasks?|things|what)\s+(?:with|for|about)\s+([a-z][\w ]{1,30})$/))){const w=m[1].trim();const L=get.all('task').filter(t=>isOpenTask(t)&&String(t.title+' '+(t.notes||'')).toLowerCase().includes(w));return{big:String(L.length),line:L.length?`Open with “${w}”: ${L.slice(0,3).map(t=>t.title).join(', ')}`:`No open tasks mention “${w}”`};}
  return null;}
function askCompare(q,ans){try{const s=String(q).toLowerCase();if(!ans||!/spen[dt]/.test(s))return ans;const per=askPeriod(s);if(!per||!/^in /.test(per[2]))return ans;const a=fromK(per[0]),pa=k(new Date(a.getFullYear(),a.getMonth()-1,1)),pb=k(new Date(a.getFullYear(),a.getMonth(),0));const q2=s.replace(per[2].toLowerCase(),'in '+MONL[fromK(pa).getMonth()].toLowerCase());const prev=askData(q2);if(!prev)return ans;const num=x=>+String(x.big).replace(/[^\d.]/g,'')||0,d=num(ans)-num(prev);if(!d)return ans;return Object.assign({},ans,{line:`${ans.line} · ${money0(Math.abs(d))} ${d<0?'less':'more'} than ${MONL[fromK(pa).getMonth()]}`});}catch(e){return ans;}}

/* ---------- Focus: calm sounds ---------- */
const FocusSound={ctx:null,node:null,kind:null,
  play(kind){this.stop();if(!kind||kind==='off')return;try{const C=this.ctx||(this.ctx=new (window.AudioContext||window.webkitAudioContext)());if(C.state==='suspended')C.resume();const n=C.sampleRate*4,buf=C.createBuffer(2,n,C.sampleRate);
      for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);let last=0,b0=0,b1=0,b2=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(kind==='brown'){last=(last+0.02*w)/1.02;d[i]=last*3.2;}else{b0=0.99765*b0+w*0.0990460;b1=0.96300*b1+w*0.2965164;b2=0.57000*b2+w*1.0526913;d[i]=(b0+b1+b2+w*0.1848)*0.11;}}}
      const src=C.createBufferSource();src.buffer=buf;src.loop=true;const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=kind==='rain'?2600:kind==='cafe'?900:500;const g=C.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(kind==='cafe'?.35:.5,C.currentTime+1.5);
      let out=g;if(kind==='rain'){const lfo=C.createOscillator(),lg=C.createGain();lfo.frequency.value=.15;lg.gain.value=.08;lfo.connect(lg);lg.connect(g.gain);lfo.start();}
      src.connect(f);f.connect(g);out.connect(C.destination);src.start();this.node={src,g};this.kind=kind;}catch(e){}},
  stop(){try{if(this.node){const{src,g}=this.node,C=this.ctx;g.gain.cancelScheduledValues(C.currentTime);g.gain.setValueAtTime(g.gain.value,C.currentTime);g.gain.linearRampToValueAtTime(0,C.currentTime+.6);setTimeout(()=>{try{src.stop();}catch(e){}},700);}}catch(e){}this.node=null;this.kind=null;}};
const FS_OPTS=[['off','Off'],['rain','Rain'],['brown','Brown noise'],['cafe','Café']];
function focusSoundChips(){const cur=get.settings().focusSound||'off';return el('div',{class:'fsnd'},SectionLabel('Sound'),el('div',{class:'chips',role:'group','aria-label':'Focus sound'},FS_OPTS.map(([v,l])=>el('button',{class:'chip'+(cur===v?' on':''),'aria-pressed':String(cur===v),onclick:()=>{setSettings({focusSound:v});const fr=frNow();if(fr&&!fr.pausedAt)FocusSound.play(v);else FocusSound.stop();App.refresh();}},l))));}
{const s0=startFocus,p0=pauseFocus,f0=finishFocus;
  startFocus=function(...a){const r=s0.apply(this,a);try{const k2=get.settings().focusSound;if(k2&&k2!=='off')FocusSound.play(k2);}catch(e){}return r;};
  pauseFocus=function(...a){const r=p0.apply(this,a);try{const fr=frNow();if(fr&&fr.pausedAt)FocusSound.stop();else{const k2=get.settings().focusSound;if(k2&&k2!=='off')FocusSound.play(k2);}}catch(e){}return r;};
  finishFocus=function(...a){FocusSound.stop();return f0.apply(this,a);};}

/* ---------- Setup in five questions ---------- */
function setupFive(){let q=0,inst;const s=get.settings(),A={hours:null,peak:(s.workStyle||{}).peak||null,areas:(s.seasonRank||[]).slice(0,3),habit:null,level:s.sugLevel||'bal'};
  const Q=[['When do you usually work?',[['9-17','9 to 5'],['8-16','8 to 4'],['7-15','7 to 3'],['10-18','10 to 6'],['none','Not working now']],'hours'],['When do you do your best work?',[['morning','Morning'],['afternoon','Afternoon'],['evening','Evening']],'peak'],['Which life areas matter most right now?',null,'areas'],['A habit to start with?',[['Walk','Walk'],['Read','Read'],['Drink water','Drink water'],['Meditate','Meditate'],['none','Not now']],'habit'],['How many suggestions do you want on Today?',[['few','Fewer'],['bal','Balanced'],['all','All']],'level']];
  const draw=()=>{const [t,opts,key]=Q[q],b=inst.body;b.replaceChildren(el('div',{class:'spdots'},Q.map((_,i)=>el('i',{class:i<=q?'on':''}))),el('h3',{class:'sph'},t),
    key==='areas'?el('div',{class:'chips'},(s.areas||AREAS).map(a=>el('button',{class:'chip'+(A.areas.includes(a)?' on':''),'aria-pressed':String(A.areas.includes(a)),onclick:()=>{A.areas=A.areas.includes(a)?A.areas.filter(x=>x!==a):A.areas.length<3?[...A.areas,a]:A.areas;draw();}},a))):el('div',{class:'chips'},opts.map(([v,l])=>el('button',{class:'chip'+(A[key]===v?' on':''),'aria-pressed':String(A[key]===v),onclick:()=>{A[key]=v;buzz(6);draw();}},l))),
    el('div',{class:'cooknav'},q?Button('Back',{variant:'secondary',onclick:()=>{q--;draw();}}):Button('Skip',{variant:'secondary',onclick:()=>{q++;draw();}}),Button(q===Q.length-1?'Finish':'Next',{variant:'primary',onclick:()=>{if(q<Q.length-1){q++;draw();return;}finish();}})));};
  const finish=()=>{const p={};if(A.hours&&A.hours!=='none'){const [a,b]=A.hours.split('-').map(Number),J=JSON.parse(JSON.stringify(jobsOf(get.settings())));J[0].shifts=[{id:(J[0].shifts&&J[0].shifts[0]&&J[0].shifts[0].id)||'s1',days:[0,1,2,3,4],start:a*60,end:b*60}];p.jobs=J;}
    if(A.peak)p.workStyle=Object.assign({},get.settings().workStyle||{},{peak:A.peak});if(A.areas.length){p.seasonRank=A.areas;p.seasonAt=todayK();}p.sugLevel=A.level;p.setupFive=todayK();setSettings(p);
    if(A.habit&&A.habit!=='none'&&!get.all('habit').some(h=>normT(h.title)===normT(A.habit))){try{create('habit',{title:A.habit,notes:'',target:A.habit==='Drink water'?7:4,dur:A.habit==='Walk'?20:15,days:[],howOften:'times',tod:'anytime',setTime:null,startDate:todayK(),track:A.habit==='Drink water'?'count':'check',goalN:8,unit:A.habit==='Drink water'?'glasses':'',area:'Health',color:null,icon:null,logs:{},sessions:{},part:null,reminder:null,photos:[]});}catch(e){}}
    inst.close();App.refresh();toast('All set. Life OS will plan around this.');};
  inst=openSheet({title:'Set up Life OS',left:{label:'Close'},build:()=>{}});draw();}
function app40Boot(){const go0=App.go.bind(App);App.go=function(v,p){if(App.state.shop&&v!=='list'){App.state.shop=null;shopWake(false);}return go0(v,p);};}
