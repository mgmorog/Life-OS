/* ---------- Today ---------- */
const HH=56;
/* v239 · one time grid: the hour height, overlap lanes, travel bands and now-line are shared by Today's day and Calendar's week */
function gridLanes(items,minDur=20){const lanes=[];const ps=items.slice().sort((a,b)=>a.time-b.time).map(e=>{const end=e.time+Math.max(e.dur||30,minDur);let c=lanes.findIndex(x=>x<=e.time);if(c<0){c=lanes.length;lanes.push(0);}lanes[c]=end;return{e,c,end};});
  ps.forEach(p=>{p.n=Math.max(...ps.filter(q=>q.e.time<p.end&&q.end>p.e.time).map(q=>q.c))+1;});return ps;}
function travelBand(e,top,{pos='',hh=HH}={}){const tr=+(e.rec&&e.rec.travel)||0;if(!tr||e.kind!=='block'||e.cont)return null;const th=tr/60*hh;return el('div',{class:'travelband','aria-hidden':'true',style:`--c:${e.color||'var(--action)'};top:${top-th}px;height:${th}px;${pos}`},th>=18?el('span',{},`Travel · ${fmtDurS(tr)}`):null);}
function nowLine(top,{id=null}={}){return el('div',{class:'now',id,style:top!=null?`top:${top}px`:null},id?el('span',{class:'npill',id:'nowpill'}):null,el('span',{class:'bar'}));}
function snapItem(e){const before=clone(e.rec),ids=new Set(get.all(before.kind).map(r=>r.id));return()=>{put(before,{silent:true});get.all(before.kind).forEach(r=>{if(!ids.has(r.id))remove(r.id,{silent:true});});App.refresh();};}
function pickProject(r){let inst;const ps=get.all('project').filter(p=>!p.finished&&p.id!==r.part);
  inst=Picker({title:`Add “${r.title}” to`,recentKey:'project',items:ps.map(p=>({value:p.id,label:p.title,sub:p.area||null})),emptyText:'No open projects',onPick:id=>{const p=get.id(id),was=r.part;r.part=p.id;if(!r.area&&p.area)r.area=p.area;put(r);toast(`Added to ${p.title}`,()=>{r.part=was;put(r);},'Undo',{open:dest('plan',{id:p.id})});},
    footer:r.part?el('div',{class:'list',style:'margin-top:var(--s3)'},Row({style:'color:var(--overdue)',onclick:()=>{const was=r.part;r.part=null;put(r);inst.close();toast('Removed from project',()=>{r.part=was;put(r);});}},'Remove from its project')):null});}
function itemMenu(e,dk,x,y){
  const r=e.rec;
  if(e.kind==='gcal'){openMenu(x,y,[{label:'See details',icon:'cal',onclick:()=>Gcal.details(e)}]);return;}
  if(e.kind==='routine'){openMenu(x,y,[{label:'Open routine',icon:'routine',onclick:()=>App.go('routine',{id:r.id})},{label:e.done?'Mark not done':'Mark done',icon:'task',onclick:()=>{toggleItem(e,dk);App.refresh();}}]);return;}
  const canDup=['task','block','allday'].includes(e.kind),movable=e.kind!=='allday';const occDay=e.kind==='allday'?allDayOccStart(r,dk):dk;
  openMenu(x,y,[
    (e.title||'').length>48?{header:e.title}:null,
    {label:'Edit',icon:'edit',onclick:()=>openItem(e,dk)},
    e.kind==='task'&&!e.done?{label:'Help me start',icon:'spark',onclick:()=>smHelpStart(r)}:null,
    e.kind==='task'&&typeof trDepth==='function'?{label:trDepth(r)==='deep'?'Mark as light':'Mark as deep work',icon:'layers',onclick:()=>{r.depth=trDepth(r)==='deep'?'light':'deep';put(r,{silent:true});toast(r.depth==='deep'?'Marked as deep work':'Marked as light');}}:null,
    ['block','allday','task'].includes(e.kind)?{label:'Copy',icon:'copy',onclick:()=>calCopy(e)}:null,
    ['task','block','allday','habit'].includes(e.kind)&&r&&r.title!=null?{label:'Rename',icon:'edit',onclick:()=>{const row=document.querySelector(`.trow[data-id="${CSS.escape(e.id)}"] .tt`)||document.querySelector(`[data-k="t:${CSS.escape(r.id)}"] .tt`);if(row){const t=[...row.childNodes].reverse().find(n=>n.nodeType===3)||row;const sp=document.createElement('span');row.replaceChildren(sp);renameInPlace(sp,r);}else askFields({title:'Rename',req:true,D:{t:r.title},fields:[F('t','Name','text')],save:v=>{const t=String(v.t||'').trim();if(t){r.title=t;put(r);App.refresh();}}});}}:null,
    (e.kind==='task'||e.kind==='habit')&&r?{label:'Ask Claude about this',icon:'spark',onclick:()=>c3AskItem(r)}:null,
    e.kind==='task'&&!e.done&&r?{label:'Plan a focus session',icon:'hour',onclick:()=>c4FocusPlan(r)}:null,
    e.kind==='task'?{label:'Select more',icon:'check',onclick:()=>{App.state.taskSel=new Set([r.id]);if(App.state.view==='tasks')App.refresh();else App.go('tasks');toast('Tap others to select them',null,'OK',{force:true});}}:null,
    e.kind==='habit'&&r.track==='count'?{label:'Set today’s number',icon:'edit',onclick:()=>askFields({title:r.title,fields:[F('n',`How many ${r.unit||''}`.trim(),'number')],D:{n:typeof (r.logs||{})[dk]==='number'?r.logs[dk]:0},addLabel:'Save',save:D=>{logHabit(r,dk,0,{set:Math.max(0,+D.n||0)});App.refresh();}})}:null,
    e.kind!=='allday'?{label:e.done?'Mark not done':'Mark done',icon:'task',onclick:()=>{toggleItem(e,dk);App.refresh();}}:null,
    movable?{label:e.time!=null?'Change the time':'Set a time',icon:'time',onclick:()=>timeSheet(e,dk)}:null,
    {label:'Move to tomorrow',icon:'arrow',onclick:()=>{const u=snapItem(e),d=addK(occDay,1);moveItemDay(e,occDay,d);toast(`Moved to ${relDay(d)}`,u);}},
    movable&&e.kind==='task'?{label:'Move to this weekend',icon:'arrow',onclick:()=>{const u=snapItem(e),t=fromK(todayK()),d=k(addD(t,(6-t.getDay()+7)%7||(occDay===todayK()?7:0)));moveItemDay(e,occDay,d);toast(`Moved to ${relDay(d)}`,u);}}:null,
    movable&&e.kind==='task'?{label:'Move to next week',icon:'arrow',onclick:()=>{const u=snapItem(e),d=k(addD(weekStartOf(today()),7));moveItemDay(e,occDay,d);toast(`Moved to ${relDay(d)}`,u);}}:null,
    {label:'Move to another day',icon:'cal',onclick:()=>moveSheet(e,occDay)},
    e.time!=null&&e.kind!=='block'?{label:'Remove the time',icon:'x',onclick:()=>{const u=snapItem(e);setItemTime(e,dk,null);App.refresh();toast('Time removed',u);}}:null,
    (e.kind==='task'||e.kind==='entry')&&!e.done&&!t3Get(dk).some(q=>q.id===r.id)?{label:'Make it a priority',icon:'target',onclick:()=>{const l=t3Get(dk);if(l.length>=T3_MAX){toast('Three priorities is the limit. Remove one first.');return;}t3Set(dk,[...l,{id:r.id}]);buzz(12);toast('Added to priorities',()=>t3Set(dk,t3Get(dk).filter(q=>q.id!==r.id)));}}:null,
    e.kind==='task'?{label:r.part&&get.id(r.part)?`Project: ${get.id(r.part).title}`:'Move to a project…',icon:'project',onclick:()=>{const ps=[...get.all('project').filter(p=>!p.finished),...get.all('goal').filter(g=>!g.finished)];if(!ps.length){toast('No open projects or goals yet');return;}Picker({title:'Move to',recentKey:'project',items:[{value:'',label:'None'},...ps.map(p=>({value:p.id,label:p.title,sub:p.area||null}))],onPick:id=>{const was=r.part;r.part=id||null;const pp=id&&get.id(id);if(pp&&!r.area&&pp.area)r.area=pp.area;put(r);toast(pp?`Moved to ${pp.title}`:'Removed from project',()=>{r.part=was;put(r);});}});}}:null,
    e.kind==='task'?{label:r.area?`Life area: ${r.area}`:'Set a life area…',icon:'leaf',onclick:()=>pickOne('Life area',areaOpts(),r.area||'',v=>{r.area=v||null;put(r);})}:null,
    e.kind==='task'?{label:r.priority==='high'?'Remove high priority':'Mark high priority',icon:'flag',onclick:()=>{const was=r.priority;r.priority=was==='high'?'normal':'high';put(r);toast(r.priority==='high'?'Marked high priority':'Priority cleared',()=>{r.priority=was;put(r);});}}:null,
    (e.kind==='task'||e.kind==='block')&&!e.done?{label:frNow()&&frNow().id===r.id?'Back to the timer':'Start focus',icon:'play',onclick:()=>frNow()&&frNow().id===r.id?App.go('timer'):focusLenSheet(r)}:null,
    e.kind==='task'&&r.part&&(get.id(r.part)||{}).kind==='project'?{label:'Waits for…',icon:'layers',onclick:()=>depSheet(r)}:null,
    e.kind==='task'&&get.all('project').some(p=>!p.finished)?{label:r.part?'Move to another project':'Add to a project',icon:'project',onclick:()=>pickProject(r)}:null,
    canDup?{label:'Duplicate',icon:'copy',onclick:()=>{const c=clone(r);delete c.id;delete c.createdAt;delete c.doneDates;delete c.skip;delete c.stepDone;delete c.autoSteps;(c.steps||[]).forEach(x=>{x.d=false;x.doneAt=null;});if(c.repeat&&c.repeat.type!=='never'){c.repeat={type:'never',end:null};if(c.kind==='allday'){if(c.end)c.end=addK(occDay,daysBetween(c.start,c.end));c.start=occDay;}else c.date=dk;}const made=put(Object.assign({id:uid(r.kind[0])},c));toast('Duplicated',()=>remove(made.id));}}:null,
    e.kind==='habit'&&(r.sessions||{})[dk]?{label:'Remove from this day',icon:'x',danger:true,onclick:()=>{const u=snapItem(e);delete r.sessions[dk];put(r);toast('Removed from this day',u);}}:null,
    canDup?{label:'Delete',icon:'trash',danger:true,onclick:()=>deleteFlow(r,occDay)}:null,
  ]);
}
function openItem(e,dk){
  if(e.rec&&e.rec.tripId&&get.id(e.rec.tripId)){App.go('trip',{id:e.rec.tripId});return;}
  if(e.rec&&e.rec.bookId){const bk=get.id(e.rec.bookId);if(bk&&bk.f.trip&&get.id(bk.f.trip)){App.go('trip',{id:bk.f.trip});return;}}
  /* v361 · time blocks and all-day items open as a card first, like Apple Calendar */if((e.kind==='block'||e.kind==='allday')&&!e._edit&&!e.holiday&&typeof calCard==='function'&&get.settings().calCards!==false){calCard(e,dk);noteRecent(e.rec);return;}
  if(e.kind==='task')taskSheet(e.rec,{occ:dk});else if(e.kind==='block')blockSheet(e.rec,{occ:dk});else if(e.kind==='allday')alldaySheet(e.rec,{occ:dk});else if(e.kind==='habit')App.go('habit',{id:e.rec.id});else if(e.kind==='step')App.go('plan',{id:e.rec.id});else if(e.kind==='routine')App.go('routine',{id:e.rec.id});else if(e.kind==='gcal'){Gcal.details(e);return;}
  noteRecent(e.rec);
}
/* one occurrence of a repeating item becomes its own item on that day */
function detachIfRepeating(r,dk){if(r.repeat&&r.repeat.type!=='never'){r.skip=[...(r.skip||[]),dk];put(r,{silent:true});const c=clone(r);delete c.createdAt;delete c.skip;delete c.doneDates;delete c.autoSteps;const sd=(c.stepDone||{})[dk];delete c.stepDone;if(sd)(c.steps||[]).forEach(x=>{x.d=!!sd[x.id];});c.id=uid(r.kind[0]);c.repeat={type:'never',end:null};if(r.kind==='allday'){if(c.end)c.end=addK(dk,daysBetween(c.start,c.end));c.start=dk;}else c.date=dk;return put(c,{silent:true});}return r;}
function moveItemDay(e,dk,dest){
  if(e.kind==='task'||e.kind==='block'){const r=detachIfRepeating(e.rec,dk);r.date=dest;put(r);}
  else if(e.kind==='allday'){const r=detachIfRepeating(e.rec,dk);if(r.end)r.end=addK(dest,daysBetween(r.start,r.end));r.start=dest;put(r);}
  else if(e.kind==='step'){e.step.date=dest;put(e.rec);}
  else if(e.kind==='habit'){const h=e.rec;h.sessions=h.sessions||{};const se=h.sessions[dk];delete h.sessions[dk];h.sessions[dest]=se||{time:null};put(h);}
}
function setItemTime(e,dk,time){
  if(e.kind==='task'){const r=detachIfRepeating(e.rec,dk);r.time=time;r.date=r.date||dk;if(time!=null&&r.reminder==null)r.reminder=0;if(time==null)r.reminder=null;put(r,{silent:true});}
  else if(e.kind==='block'){const r=detachIfRepeating(e.rec,dk);if(time!=null)r.start=time;put(r,{silent:true});}
  else if(e.kind==='step'){e.step.time=time;e.step.date=e.step.date||dk;put(e.rec,{silent:true});}
  else if(e.kind==='habit'){const h=e.rec;h.sessions=h.sessions||{};h.sessions[dk]={time};put(h,{silent:true});}
}
function timeSheet(e,dk){
  let val=e.time!=null?e.time:(dk===todayK()?nextQuarter():9*60),inst;
  const c=formCtx(()=>{});const u=snapItem(e);
  inst=openSheet({title:e.time!=null?'Change the time':'Set a time',left:{label:'Cancel'},right:{label:'Done',onclick:()=>{setItemTime(e,dk,val);inst.close();toast(`Set for ${fmtT(val)}`,u);}},build:b=>{b.append(el('p',{class:'muted'},e.title),Card({as:'div'},c.wheel(()=>val,v=>{val=v;})));}});
}
/* Habit sessions: put a habit on a day (and optionally a time), move a planned session, or take it off */
function planHabitDay(h,d,time=null){h.sessions=h.sessions||{};const was=clone(h.sessions);h.sessions[d]=Object.assign({},h.sessions[d],{time});put(h);App.refresh();toast(`Planned for ${relDay(d)}`,()=>{h.sessions=was;put(h);App.refresh();},'Undo',{open:App.state.view==='today'&&App.state.sel===d?null:dayDest(d)});}
function habitPlanSheet(h){
  /* one sheet: planned days on top; tap Move on one, then tap its new day on the calendar below */
  let inst,moving=null;const c=formCtx(()=>{});const tk=todayK();
  inst=openSheet({title:'Plan a session',left:{label:'Close'},build:b=>{
    const draw=()=>{b.innerHTML='';const up=Object.keys(h.sessions||{}).filter(d=>d>=tk).sort();
      b.append(Caption('Tap a day to plan it, tap it again to take it off. Hold one on Today to set a time.',{as:'p'}));
      /* v369 · the next free times that fit */{const sl=sessionSlots(h);if(sl.length)b.append(SectionLabel(`Free times · ${fmtDurS(+h.dur||30)}`),el('div',{class:'list'},sl.map(x=>Row({as:'div'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},relDay(x.d)),el('small',{},`${fmtT(x.t)} – ${fmtT(x.t+x.len)}`)),Button('Pick',{variant:'link',size:'sm',onclick:()=>{planHabitDay(h,x.d,x.t);draw();}})))));}
      if(up.length)b.append(SectionLabel('Planned'),el('div',{class:'list'},up.map(d=>{const se=h.sessions[d]||{},mv=moving===d;return el('div',{class:'li'+(mv?' moving':''),style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},relDay(d)),el('small',{},mv?'Now tap its new day below':se.time!=null?fmtT(se.time):'Any time')),
        el('button',{class:'chip'+(mv?' on':''),onclick:()=>{moving=mv?null:d;draw();}},mv?'Cancel':'Move'),
        mv?null:Chip('Remove',{onclick:()=>{delete h.sessions[d];put(h);draw();App.refresh();}}));})));
      b.append(SectionLabel(moving?`Move ${relDay(moving)} to`:up.length?'Add another':'Pick a day'),Card({as:'div'},c.calendar(null,d=>{if(!d)return;if(d<tk){toast('That day has passed');return;}
        if(moving){if(d!==moving){const x=h.sessions[moving];delete h.sessions[moving];h.sessions[d]=x||{time:null};put(h);toast(`Moved to ${relDay(d)}`);}moving=null;draw();App.refresh();return;}
        /* tapping a shaded (planned) day takes it off the plan */
        if(h.sessions&&h.sessions[d]){delete h.sessions[d];put(h);draw();App.refresh();return;}
        planHabitDay(h,d);draw();},{minK:tk,marks:new Set(up),ring:moving})));};
    draw();}});
}
function moveSheet(e,dk){
  let inst;const c=formCtx(()=>{});const u=snapItem(e);
  inst=openSheet({title:'Move to',build:b=>{b.append(el('p',{class:'muted'},e.title),Card({as:'div'},c.calendar(dk,d=>{if(!d||d===dk){inst.close();return;}moveItemDay(e,dk,d);inst.close();toast(`Moved to ${relDay(d)}`,u);})));}});
}
function goDay(dk){const S=App.state;if(dk===S.sel)return;const dir=dk>S.sel?1:-1;S._anim=null;S.sel=dk;S._fresh=true;S._gridTop=null;if(S.view!=='today'){App.refresh();return;}daySwap(()=>{clearTimeout(App._r);App.render();},dir);}
/* reminders: an alert in the app, never fired twice, kept until dealt with */
function inQuiet(d){const q=get.settings().quiet;if(!q||!q.on)return false;const m=d.getHours()*60+d.getMinutes();return q.from<q.to?(m>=q.from&&m<q.to):(m>=q.from||m<q.to);}
const remState=()=>get.id('remstate')||{id:'remstate',kind:'remstate',map:{}};
function dueReminders(){
  const now=Date.now(),tk=todayK(),st=remState(),out=[];
  for(let i=0;i<=14;i++){const dk=addK(tk,i),d=dayItems(dk);
    [...d.allDay,...d.timed].forEach(e=>{const m=e.rec.reminder;if(m==null||e.done||e.kind==='habit'||e.kind==='step'||e.kind==='gcal')return;if(e.kind==='allday'&&allDayOccStart(e.rec,dk)!==dk)return;
      const base=fromK(dk).getTime()+(e.time||0)*6e4;let fire=base-m*6e4;if(base-m*6e4>now)return;if(inQuiet(new Date(fire))&&inQuiet(new Date(now)))return;
      const key=e.id+'|'+dk,v=st.map[key];if(v==='x'||(typeof v==='number'&&v>now))return;
      out.push({e,dk,key,base});});}
  get.all('allday').forEach(r=>{if(r.reminder==null||r.reminder<14*1440)return;for(let i=15;i<=60;i++){const dk=addK(tk,i);if(!occursOn(r.start,r.repeat,dk,r.skip))continue;if(fromK(dk).getTime()-r.reminder*6e4>now)continue;const key=r.id+'|'+dk,v=st.map[key];if(v==='x'||(typeof v==='number'&&v>now))continue;out.push({e:{kind:'allday',id:r.id,rec:r,title:r.title,color:colorHex(r.color),icon:r.icon,area:r.area},dk,key,base:fromK(dk).getTime()});}});
  return out.sort((a,b)=>a.base-b.base);
}
function setRem(key,v){const st=remState(),tk=todayK();st.map[key]=v;for(const x in st.map){if(x.split('|')[1]<tk)delete st.map[x];}put(st);}
function reminderCard(){
  const due=dueReminders();if(!due.length)return null;
  return Card({cls:'remcard',role:'status'},el('div',{class:'eyebrow',style:'display:flex;gap:var(--s2);align-items:center;color:var(--overdue)',html:ic('bell',IC.sm)+`<span>Reminder${due.length>1?'s':''}</span>`}),due.slice(0,4).map(({e,dk,key})=>el('div',{class:'remrow'},el('button',{class:'grow',style:'text-align:left',onclick:()=>{setRem(key,'x');openItem(e,dk);}},el('b',{},e.title),el('small',{},`${relDay(dk)}${e.time!=null?' · '+fmtT(e.time):' · All day'}`)),
      el('span',{class:'remacts'},e.kind!=='allday'?Chip('Done',{onclick:()=>{toggleItem(e,dk);setRem(key,'x');buzz(8);}}):null,Chip('10 min',{onclick:()=>{setRem(key,Date.now()+10*6e4);toast('Reminding you in 10 minutes');}}),IconButton(`Dismiss ${e.title}`,{size:'sm',html:ic('x',IC.sm),onclick:()=>setRem(key,'x')})))));
}
const toastedRem=new Set();
function checkReminders(){{const s=get.settings(),fr=s.focusRun;if(fr&&s.focusQuiet!==false&&!fr.pausedAt)return;if(shutDown())return;}dueReminders().forEach(({e,key})=>{if(toastedRem.has(key))return;toastedRem.add(key);if(App.state.view==='today'&&!sheetStack.length){App.refresh();return;}buzz(30);toast(`Reminder: ${e.title}`);});}
function viewToday(root){
  const S=App.state,dk=S.sel,sel=fromK(dk),tk=todayK(),isToday=dk===tk;
  const first=!S._painted;
  const page=el('div',{class:'page'+(first?' firstpaint':'')});
  const inboxN=get.all('idea').length;
  page.append(el('header',{},
    el('div',{class:'hd'},
      (b=>{fitHdDate(b);return b;})(el('button',{class:'date'+(S.dateDrop?' open':''),'aria-label':'Pick a date','aria-expanded':String(!!S.dateDrop),onclick:()=>dateDrop(),html:`<span>${isToday?DOW[sel.getDay()]:DOW[sel.getDay()].slice(0,3)}, ${mdS(sel)}${sel.getFullYear()!==today().getFullYear()?`, ${sel.getFullYear()}`:''}</span>`+ic('chevd',IC.md)})),
      el('div',{class:'icons'},
        !isToday?Button('Today',{variant:'link',cls:'hdtoday',onclick:()=>goDay(tk)}):null,
        ...hdIconsOf(get.settings()).map(id=>id==='rewards'?(isToday&&!(S.loading&&!recs.size)?rwRing(dk):null):id==='inbox'?IconButton(inboxNew()?'Inbox, something new':'Inbox',{html:ic('inbox',IC.lg)+(inboxNew()||newVerN()?'<span class="badge dot"></span>':''),onclick:()=>App.go('inbox')}):id==='search'?IconButton('Search',{html:ic('search',IC.lg),onclick:()=>App.go('search')}):id==='done'?IconButton('What you’ve done',{html:ic('check',IC.lg),onclick:()=>App.go('done')}):id==='focus'?IconButton('Focus',{html:ic('time',IC.lg),onclick:()=>App.go('tasks')}):null),
        moreB('Today options',e=>Menu([{label:'Share this day',icon:'share',onclick:()=>shareDaySheet(dk)},{label:'Plan tomorrow',icon:'cal',onclick:()=>planTomorrowSheet(todayK())},{label:'See what you’ve done',icon:'check',onclick:()=>App.go('done')},{label:get.settings().todayNote?'Edit pinned note':'Pin a note',icon:'pin',onclick:()=>noteSheet()},...smTodayMenu(dk),{label:'Edit Today',icon:'layers',onclick:()=>App.go('setpage',{id:'today'})}],{at:e})))),
    S.dateDrop?dateDropEl(dk):null,S.dateDrop?null:weekStrip(dk),
    (()=>{let hc=hdChips(dk,isToday);const mc=modeChip(),th=dayTheme(dk),wx=isToday?wxChip():null;const extra=[mc,th?el('span',{class:'chip themechip'},th.name):null,wx].filter(Boolean);if(!extra.length)return hc;if(hc&&hc.append){hc.prepend(...extra);return hc;}return el('div',{class:'hdchips'},...extra);if(!mc)return hc;if(hc&&hc.append){hc.prepend(mc);return hc;}return el('div',{class:'hdchips'},mc);})()));
  if(S.loading&&!recs.size){page.append(...todaySkeleton());root.append(page);return;}
  const s=get.settings();
  {const fr=frNow(),onPrio=fr&&isToday&&t3Get(dk).some(x=>x.id===fr.id);const fc=onPrio?null:focusRunChip();if(fc)page.append(fc);}
  {try{const yc=yirNudge(dk);if(yc)page.append(yc);}catch(e){}}
  if(!s.introDone&&!recs.size)page.append(introCard());
  {try{const mc=morningCard(dk);if(mc)page.append(mc);}catch(e){console.warn(e);}}
  if(isToday&&s.todayNote&&s.todayNote.t&&!(s.todayNote.until&&s.todayNote.until<tk))page.append(noteCard(s.todayNote));
  if(isToday){const gc=gsCard();if(gc)page.append(gc);}

  /* v308 · Today is laid out from Settings › Today: built-in sections and module cards, in your order */
  const dc=dayCard(dk),secs={},rest=[],extras=[];dc.forEach(n=>{if(n&&n.dataset&&n.dataset.tk)secs[n.dataset.tk]=n;else if(n)rest.push(n);});
  if(isToday){try{const fz=rwFreezeCard();if(fz)extras.push(fz);}catch(e){console.warn(e);}const pe=planEveCard(dk);if(pe)extras.push(pe);}
  const rem=reminderCard();if(rem)extras.push(rem);
  /* v363 · Noticed joins Suggestions */let notice=null;if(isToday){try{notice=noticedCard();}catch(e){console.warn(e);}}
  const look=[];
  const qw=quietWkd(dk)||modeQuiet();
  const also=[];const aRow=(t,sub,fn)=>qw||(typeof trSugBlocked==='function'&&(trSugBlocked(t)||((App.state._sugHide||{})[t]===todayK())))?null:also.push(Row({onclick:()=>{try{trSug(t,'acted');}catch(e){}fn&&fn();},menu:typeof trSugItems==='function'?()=>trSugItems(t):null},el('span',{class:'grow'},el('b',{},t),sub?el('small',{},sub):null),typeof c4Why==='function'&&C3_ON('why')?el('button',{class:'c4why','aria-label':'Why this suggestion?',onclick:e=>{e.stopPropagation();c4Why(t,sub);}},'Why?'):null,RowEnd('chevron')));
  if(isToday&&s.checkinCard&&reviewPeriod(dk)&&sel.getDay()===(s.reviewDay??0)&&s.checkinDone!==dk&&!(s.onboardedAt&&Date.now()-s.onboardedAt<6*864e5))aRow('Weekly review','A few minutes on the week behind and ahead',()=>App.go('review'));
  if(isToday){const gz=goalPulseCard();if(gz)extras.push(gz);
    const g=get.all('goal').find(x=>goalCheckDue(x)&&App.state.goalLater!==x.id+todayK());if(g)aRow(`Check in on ${g.title}`,'How is this going?',()=>{const inst=openSheet({title:'Goal check-in',left:{label:'Close'},build:b=>{const c=goalCheckCard();if(c){c.style.boxShadow='none';c.style.padding='0';b.append(c);b.addEventListener('click',e=>{if(e.target.closest('.chip'))setTimeout(()=>inst.close(),150);});}}});});
    const cf=cfg('Health','checkin').f;if(cf.rem&&!checkOn(dk)&&nowMin()>=(tMin(cf.at||'21:00')??1260))aRow('Daily check-in','Energy, water and sleep',()=>App.go('tool',{hub:'Health',tool:'checkin'}));
    waitOpen().filter(w=>w.follow&&w.follow<=dk).slice(0,3).forEach(w=>aRow(`Follow up${w.who?` with ${w.who}`:''}`,w.title,()=>waitSheet(w)));
    try{if(learnOn('realistic')){const u=usualFinish(),its=dayItems(dk),open=[...its.timed,...its.anytime].filter(e=>e.kind==='task'&&!e.done).length;if(u&&open>u.done+2&&nowMin()<15*60)aRow(`${open} tasks left today`,`You usually finish about ${u.done}. Move a few to tomorrow?`,()=>{try{planTomorrowSheet(todayK());}catch(e){App.go('studio');}});}}catch(e){}
    try{talkRows().forEach(({x,line,first,ev})=>aRow(`Talk to ${String(x.f.what).split(' ')[0]} about ${first}`,[ev?`At ${ev}`:null,line].filter(Boolean).join(' · '),()=>App.go('tool',{hub:'Relationships',tool:'people'})));}catch(e){}
    /* v355 · fill the gap, someday, shutdown */try{if(get.settings().fillGap!==false&&!shutDown()){const g=nextGap();const pick=g&&gapPick(g.gap);if(pick)aRow(`${g.gap>=90?Math.floor(g.gap/60)+'h '+(g.gap%60?g.gap%60+'m':''):g.gap+' min'} free · ${pick.t.title}`,`${fmtDurS(pick.dur)}${pick.t.priority==='high'?' · important':''}. Tap to start focus`,()=>{try{startFocus(pick.t,pick.dur);}catch(e){taskSheet(pick.t);}});}}catch(e){}
    try{const sd=somedayDue();if(sd.length&&new Date().getDay()%6===0)aRow(`${sd.length} someday task${sd.length>1?'s':''} to look at`,'Keep, schedule or let go',()=>somedaySheet(sd));}catch(e){}
    try{const h=new Date().getHours();if(get.settings().shutdown!==false&&h*60+new Date().getMinutes()>=(get.settings().shutdownFrom??1020)&&!shutDown())aRow('Shut down for the day','Move what’s left, tidy the Inbox, glance at tomorrow',shutdownSheet);}catch(e){}
    {const ideas=get.all('idea').filter(i=>!(i.snooze&&i.snooze>todayK()));if(s.inboxNudge!==false&&ideas.length>=(s.inboxAt||5))aRow(`${ideas.length} ideas in Inbox`,'Tidy up in a couple of minutes',()=>tidySheet(ideas.sort((a,b)=>a.createdAt-b.createdAt)));}
    try{smartTodayRows(dk,aRow,extras);}catch(e){console.warn(e);}
    get.all('list').filter(l=>l.pinned&&(l.items||[]).some(i=>!i.d)).slice(0,2).forEach(l=>{const o2=l.items.filter(i=>!i.d);aRow(l.title,`${o2.length} left · ${o2.slice(0,3).map(i=>i.t).join(', ')}${o2.length>3?'…':''}`,()=>App.go('list',{id:l.id}));});}
  {const tc=tripTodayCard(dk);if(tc)extras.push(tc);}
  if(isToday){try{const ly=lastYearCard(dk);if(ly)extras.push(ly);}catch(e){}}
  {let xd=false;if(!App.state._tdWin)App.state._tdWin=tdWindow();todayLayout().forEach(x=>{if(x.hidden)return;if(x.id==='also'){extras.forEach(n=>page.append(n));xd=true;const sc=sugCard(notice,also,dk);if(sc)page.append(sc);return;}if(x.id.startsWith('v:')){if(isToday){let c=null;try{c=vwTodayCard(x.id.slice(2));}catch(e){console.warn(e);}if(c)page.append(c);}return;}if(x.id.startsWith('m:')){if(isToday){let c=null;try{c=todayModCard(x);}catch(e){console.warn(e);}if(c){if(c.dataset&&!c.dataset.tk)c.dataset.fold=x.id;page.append(c);}}return;}if(secs[x.id])page.append(secs[x.id]);});if(!xd)extras.forEach(n=>page.append(n));rest.forEach(n=>page.append(n));try{todayEmpty(page,dk,secs);}catch(e){console.warn(e);}}
  /* v339 · fold any card: the chevron on its title folds it to one line, remembered */
  {const fold=new Set(s.todayFold||[]);page.querySelectorAll(':scope > section.card[data-tk], :scope > .card[data-fold]').forEach(c=>{const key=c.dataset.fold||c.dataset.tk,hd=c.querySelector(':scope > .bl');if(!hd||!key||['note','morning'].includes(key))return;const f=fold.has(key);c.classList.toggle('folded',f);hd.append(el('button',{class:'foldb','aria-label':f?'Unfold card':'Fold card','aria-expanded':String(!f),html:ic('chevd',IC.sm),onclick:e=>{e.stopPropagation();const L=new Set(get.settings().todayFold||[]);if(!L.has(key)){try{learnFold(key);}catch(e){}}L.has(key)?L.delete(key):L.add(key);setSettings({todayFold:[...L]});buzz(6);}}));});}
  {const tp=isToday?tipCard(dk):null;if(tp){const t=page.querySelector('[data-tk="tasks"]')||page.querySelector('[data-tk]');if(t)t.after(tp);else page.append(tp);}}
  try{const jb=jumpBar(page);if(jb)page.querySelector(':scope > header').after(jb);}catch(e){console.warn(e);}
  /* v228 · wide screens: your list on the left, Coming up (and the expanded day) on the right */
  if(innerWidth>=BP.tablet&&!(innerWidth>=BP.desktop&&innerWidth<BP.wide)){const kids=[...page.children],up=kids.find(n=>n.classList&&n.classList.contains('upcard'));if(up&&kids.length>2){const L=el('div',{class:'tcol'}),R=el('div',{class:'tcol tcol-r'});kids.slice(1).forEach(n=>(n===up?R:L).append(n));page.classList.add('today-wide');page.append(el('div',{class:'tcols'},L,R));}}
  root.append(page);
  S._painted=true;S._anim=null;
  const mini=$('#mini');mini._pg=null;mini.textContent=`${mdS(sel)}`;mini.onclick=()=>scrollTo({top:0,behavior:'smooth'});
}
/* the one thing happening now or next, under the date */
/* free time left today, counted like Studio: waking hours, minus work and meetings, from now on */
function freeLine(dk){try{const nowM=nowMin(),s=get.settings(),sh=shiftsOn(dk);let awake=[[Math.max(420,nowM),1320]];const cut=(a,b)=>{awake=awake.flatMap(([x,y])=>b<=x||a>=y?[[x,y]]:[[x,Math.max(x,a)],[Math.min(y,b),y]]).filter(([x,y])=>y>x);};
  sh.forEach(x=>cut(x.start,x.end>x.start?x.end:1440));if(s.protectEvenings&&sh.some(x=>!x.carry))cut(Math.max(...sh.filter(x=>!x.carry).map(x=>x.end>x.start?x.end:1440)),1440);
  dayItems(dk).timed.filter(e=>e.kind!=='habit'&&e.kind!=='task').forEach(e=>cut(e.time,e.time+(e.dur||30)));const f=awake.reduce((n,[a,b])=>n+b-a,0);
  return f>=15?el('span',{class:'freeline'},`${fmtDurS(f)} free today, outside work and meetings`):null;}catch(e){return null;}}
/* v249 · one row of chips under the week strip: what's next, free time, all-day items */
function hdChips(dk,isToday){const out=[];
  if(isToday){const nowM=nowMin(),e=dayItems(dk).timed.filter(x=>!x.done&&x.kind!=='habit'&&x.time+(x.dur||30)>nowM).sort((a,b)=>a.time-b.time)[0];
    if(e){const during=e.time<=nowM;out.push(el('button',{class:'hdchip next','aria-label':`${during?'Now':'Next'}: ${e.title} at ${fmtT(e.time)}`,onclick:()=>openItem(e,dk)},el('b',{},during?'Now':`Next ${fmtT(e.time)}`),el('span',{},'· '+shortName(e.title))));}
    const f=freeLine(dk);if(f){const m=f.textContent.match(/^(.*?) free/);out.push(el('span',{class:'hdchip',title:'Free today, outside work and meetings'},`${m?m[1]:''} free`));}}
  const{allDay}=dayItems(dk);allDay.filter(x=>!(x.rec&&x.rec.tripId)).forEach(x=>{const b=x.holiday?el('button',{class:'hdchip hol','aria-label':Holidays.name(dk)+(x.dayoff?', day off':'')},el('span',{class:'holi','aria-hidden':'true',html:ic(x.hicon||'holiday',IC.md)}),el('span',{class:'clip'},Holidays.name(dk))):el('button',{class:'hdchip'},el('span',{class:'clip'},x.title));b.onclick=x.holiday?()=>App.go('setpage',{id:'holidays'}):()=>openItem(x,dk);if(!x.holiday)onPress(b,(mx,my)=>itemMenu(x,dk,mx,my));out.push(b);});
  return out.length?el('div',{class:'hdchips'},...out):null;}
/* the Inbox dot: only for ideas that arrived since you last opened it */
const inboxNew=()=>{let seen=0;try{seen=+localStorage.getItem('lifeos-inboxSeen')||0;}catch(e){}return get.all('idea').some(x=>(x.createdAt||0)>seen);};
/* v250 · a dot marks a day that matters: an all-day item or a deadline, not just any item */
function sigDay(xk){try{const d=dayItems(xk);if(d.allDay.length)return true;return get.all('task').some(t=>t.deadline===xk&&isOpenTask(t))||get.all('goal').some(g=>g.deadline===xk&&!g.finished)||get.all('project').some(p=>p.deadline===xk&&!p.finished);}catch(e){return false;}}
function weekStrip(dk){
  const sel=fromK(dk),start=weekStartOf(sel),tk=todayK();
  const strip=el('div',{class:'weekstrip',id:'week-strip','aria-label':'Choose a day'});
  [-7,0,7].forEach(off=>{const pg=el('div',{class:'wkpage'});for(let i=0;i<7;i++){const x=addD(start,off+i),xk=k(x),any=sigDay(xk);
    const hn=typeof Holidays!=='undefined'&&Holidays.name(xk);pg.append(el('button',{'data-dk':xk,class:(xk===dk?'sel ':'')+(xk===tk?'today ':'')+(any?'has ':'')+(hn?'hol':''),'aria-label':shortDay(xk)+(hn?`, ${hn}`:''),'aria-current':xk===dk?'date':null,onclick:()=>{if(strip._moved)return;goDay(xk);}},el('span',{class:'dl'},DOW[x.getDay()][0]),el('span',{class:'dn'},String(x.getDate()))));}strip.append(pg);});
  /* v363 · land on the week that holds the selected day, and snap back there if the width changes */const home=()=>{const pg=strip.children[1];if(pg)strip.scrollLeft=pg.offsetLeft-strip.children[0].offsetLeft;};requestAnimationFrame(()=>{home();strip._ready=true;});try{const ro=new ResizeObserver(()=>{if(!strip.isConnected){ro.disconnect();return;}if(!strip._drag){strip._ready=false;home();requestAnimationFrame(()=>strip._ready=true);}});ro.observe(strip);}catch(e){}
  let t;strip.addEventListener('scroll',()=>{if(!strip._ready||strip._drag)return;clearTimeout(t);t=setTimeout(()=>{if(!strip.isConnected)return;const w=strip.clientWidth;if(!w)return;const p=Math.round(strip.scrollLeft/w);if((p!==0&&p!==2)||Math.abs(strip.scrollLeft-p*w)>2)return;goDay(addK(App.state.sel,p===0?-7:7));},110);},{passive:true});
  // mouse: drag the strip the way a finger does
  strip.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;const x0=e.clientX,s0=strip.scrollLeft;let on=false;
    const mv=ev=>{const dx=ev.clientX-x0;if(!on&&Math.abs(dx)>5){on=true;strip._drag=true;strip._moved=true;strip.style.scrollSnapType='none';strip.style.cursor='grabbing';}if(on)strip.scrollLeft=s0-dx;};
    const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(!on)return;const w=strip.clientWidth,dx=ev.clientX-x0,p=Math.abs(dx)>w*.18?(dx<0?2:0):1;strip._drag=false;strip.style.cursor='';strip.scrollTo({left:p*w,behavior:'smooth'});setTimeout(()=>{strip._moved=false;if(p===1)strip.style.scrollSnapType='';},320);};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);});
  return strip;
}
function dueExtras(dk,shown){
  const tk=todayK();return get.all('task').filter(t=>isOpenTask(t)&&t.deadline&&(t.deadline===dk||(dk===tk&&t.deadline<dk))&&!shown.has(t.id)&&!occursOn(t.date,t.repeat,dk,t.skip));
}
/* Today, Stack layout: To-do, Habits and Coming up cards (the day's time grid opens inline in Coming up) */
function habRing(p,inner,c){const r=17,C=2*Math.PI*r,d=Math.max(0,Math.min(1,p))*C;return el('span',{class:'hring','aria-hidden':'true',style:c?`--c:${c}`:null,html:`<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="${r}" fill="none" stroke="var(--line)" stroke-width="3.5" style="stroke:var(--hab-track);stroke-width:var(--hab-ring-w)"/><circle cx="20" cy="20" r="${r}" fill="none" stroke="var(--c,var(--accent))" stroke-width="3.5" stroke-linecap="round" style="stroke-width:var(--hab-ring-w)" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C-d).toFixed(2)}" transform="rotate(-90 20 20)" class="hr-fill"/></svg><span class="hring-in">${inner||''}</span>`});}
function habProg(h,dk){const v=(h.logs||{})[dk];if(h.track==='count'||h.track==='time'){const n=typeof v==='number'?v:v?h.goalN:0;return n/Math.max(h.goalN||1,1);}if(h.days&&h.days.length)return habitWeek(h,dk)/h.days.length;if(h.target)return habitWeek(h,dk)/h.target;return habitDone(h,dk)?1:0;}
/* v315 · the streak under a habit, when there is one worth showing */
function rwStreakTag(h,dk){if(dk!==todayK()||!rwOn('rwStreaks')||h.everyN)return '';const s=habitStreak(h);return s.n>=2?`${s.n} ${s.unit==='week'?'weeks':'days'}`:'';}

const GRIPSVG='<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>';
function dGrip(){return el('span',{class:'t3grip dgrip',role:'button','aria-label':'Drag to reorder or make it a priority',html:GRIPSVG,onclick:ev=>ev.stopPropagation()});}
function dayCard(dk){
  const S=App.state,tk=todayK(),isToday=dk===tk,isPast=dk<tk,first=!S._painted,fu=first?' fade-up':'';
  let{timed,anytime}=dayItems(dk);
  /* v369 · paused life areas go quiet */{const keep=e=>!areaPausedFor(e);timed=timed.filter(keep);anytime=anytime.filter(keep);}
  /* v349 · modes */if(modeNow()&&(modeNow().areas||[]).length){const keep=e=>!(e.kind==='task'&&modeHidesArea(areaOfTask(e.rec)));timed=timed.filter(keep);anytime=anytime.filter(keep);}
  /* v339 · quiet weekends: work-area tasks wait for Monday */if(quietWkd(dk)){const W=quietAreas();if(W.length){const keep=e=>!(e.kind==='task'&&W.includes(areaOfTask(e.rec)));timed=timed.filter(keep);anytime=anytime.filter(keep);}}
  const nowM=nowMin(),late=isToday&&get.settings().carryOver?carried():[];
  const t3on=!isPast||t3Get(dk).length>0,t3ids=new Set(t3on?t3Get(dk).map(x=>x.id):[]),t3es=t3on?t3Get(dk).map(x=>t3Entry(x,dk)).filter(Boolean):[];
  const notT3=x=>!t3ids.has(x.id);
  const missedL=isToday?anytime.filter(e=>e.kind==='task'&&e.occ&&!e.done&&notT3(e)):[];
  const todoAny=anytime.filter(e=>e.kind!=='habit'&&e.kind!=='gcal'&&notT3(e)&&!(e.kind==='task'&&e.occ&&!e.done)),habAny=anytime.filter(e=>e.kind==='habit'),habTimed=timed.filter(e=>e.kind==='habit');
  const allIds=new Set([...timed,...anytime].map(e=>e.id)),lateIn=late.filter(t=>!allIds.has(t.id)&&notT3(t));
  const shown=new Set([...late.map(t=>t.id),...allIds,...t3ids]),due0=dueExtras(dk,shown),dueLate=isToday?due0.filter(t=>t.deadline<dk):[],due=due0.filter(t=>!dueLate.includes(t));
  const lateDone=isToday?get.all('task').filter(t=>t.date&&t.date<tk&&(!t.repeat||t.repeat.type==='never')&&isDone(t,t.date)&&k(new Date(typeof t.doneDates[t.date]==='number'?t.doneDates[t.date]:0))===tk):[];
  const lateList=late.filter(notT3),lateDoneL=lateDone.filter(notT3);
  const aiT=isToday?areaItems(dk).filter(r=>!r.late&&!(r.rid&&t3ids.has(r.rid))):[];const total=todoAny.length+due.length+t3es.length+aiT.length,doneN=todoAny.filter(e=>e.done).length+t3es.filter(e=>e.done).length+aiT.filter(r=>r.done).length;
  const out=[];
  /* To-do */
  /* Priorities as three rings; the first one not done sits under them as Up next; everything else folds away */
  const t3=t3on&&get.settings().top3On!==false;
  const nx0=isToday&&t3on&&get.settings().top3On!==false?t3es.find(e=>!e.done):null,foc=nx0&&frNow()&&t3es.some(e=>e.id===frNow().id);
  const FOCUSBTN=foc?el('span',{class:'prfocus3 on'},Button((()=>{const fr=frNow(),tx=frText(fr);setTimeout(frTicker,0);return fr.pausedAt?'Paused':`${tx.big} ${tx.over?'over':'left'}`;})(),{variant:'link',size:'sm',cls:'tnum',id:'fr-chip',onclick:()=>App.go('timer')}),Button('Stop',{variant:'link',size:'sm',onclick:()=>finishFocus()})):nx0?Button('Focus',{variant:'link',size:'sm',cls:'prfocus3',onclick:()=>prFocusSheet(dk)}):null;
  const todo=el('section',{class:'card daycard todo rcard'+fu},
    el('div',{class:'bl'},el('span',{class:'lbl'},(()=>{const d=isToday?'Today':relDay(dk);return t3?(['Today','Tomorrow','Yesterday'].includes(d)?`${d}’s priorities`:`Priorities · ${d}`):d;})()),el('span',{class:'blr'},FOCUSBTN)),
);
  onSwipe(todo,()=>goDay(addK(S.sel,1)),()=>goDay(addK(S.sel,-1)));
  const W=t3&&t3es.length===T3_MAX&&t3es.every(e=>e.done);
  if(W){if(S._won!==dk&&S._painted)todo.classList.add('win');todo.classList.add('won');S._won=dk;}else if(S._won===dk){S._won=null;if(motionOK())todo.classList.add('lose');}
  const freshDay=t3&&!t3es.length&&!todoAny.length&&!due.length&&!aiT.length&&!(late.length);
  if(freshDay){const open=get.all('task').filter(t=>isOpenTask(t)&&(!t.repeat||t.repeat.type==='never')).length;todo.append(el('div',{class:'fresh3'},el('p',{class:'serif',style:'font-size:var(--fs-title);line-height:1.2;margin:var(--s1) 0 var(--s2)'},dk===tk?'What are today’s three?':`What are ${relDay(dk)}’s three?`),open?Caption(`Pick from ${dCount(open,'open task')}.`,{as:'p',style:'margin:0 0 var(--s3)'}):null,btnP('Pick three',()=>t3PickSheet(dk,0),{variant:'tonal',size:'lg',style:'width:100%'})));}
  else if(t3)todo.append(priorityRings(dk,t3es,W));
  const nx=t3?t3es.find(e=>!e.done):null;
  if(W)todo.append(el('p',{class:'wonmsg'},'What mattered most is done.'));
  /* chores, bills, meds and upkeep from your life areas join the to-dos */
  const AIs=(isToday?areaItems(dk):[]).filter(r=>!(r.rid&&t3ids.has(r.rid))),aiLate=AIs.filter(r=>!r.done&&r.late),aiOpen=AIs.filter(r=>!r.done),aiDone=AIs.filter(r=>r.done);
  /* everything overdue is one red row */
  /* v363 · only one-off tasks count as carried over; missed repeats and life-area items aren't added */const nLate=lateList.length+dueLate.length;
  const odBtn=nLate?el('button',{class:'odlink',onclick:()=>nLate?replanSheet(lateList,dk,{missed:missedL,dueLate,area:aiLate}):(S.taskF=new Set(['overdue']),S.taskTab='all',App.go('tasks'))},`${nLate} overdue`,el('span',{style:'display:grid',html:ic('chevr',IC.xs)})):null;
  /* also today: the next three, timed first, then high priority, then bills and meds */
  const cand=[...due.map(t=>({t:'t',e:{kind:'task',id:t.id,rec:t,title:t.title,time:t.time??null,done:false},d:t.date||dk})),...todoAny.filter(e=>!e.done).map(e=>({t:'t',e,d:dk})),...aiOpen.map(r=>({t:'a',r}))];
  const rk=c=>c.t==='a'?[1,9e9,1,['Bill','Med'].includes(c.r.kind)?0:1]:[c.e.time!=null?0:1,c.e.time??9e9,c.e.rec.priority==='high'?0:1,1];
  cand.sort((x,y)=>{const A=rk(x),B=rk(y);for(let i=0;i<4;i++)if(A[i]!==B[i])return A[i]-B[i];return 0;});
  const SHOW=t3?3:6,tC=cand.filter(c=>c.t!=='a'),aC=cand.filter(c=>c.t==='a');S._moreOpen=S._moreOpen||{};const allOpen=!!S._moreOpen[dk];
  const shownT=allOpen?tC:tC.slice(0,SHOW),shownA=allOpen?aC:aC.slice(0,Math.max(0,Math.min(2,SHOW-shownT.length+1))),shownC=[...shownT,...shownA],more=cand.length-shownC.length;
  const a=el('div',{class:'anytime'}),dn=el('div',{class:'anytime'});
  shownT.forEach(c=>a.append(anyRow(c.e,c.d,{target:dk,slim:true})));
  if(shownA.length){a.append(el('div',{class:'fromareas'},'From your life areas'));shownA.forEach(c=>a.append(areaRow(c.r,true)));}
  todoAny.filter(e=>e.done).forEach(e=>dn.append(anyRow(e,dk,{target:dk,slim:true})));
  lateDoneL.forEach(t=>dn.append(anyRow({kind:'task',id:t.id,rec:t,title:t.title,time:null,done:true},t.date,{target:dk,slim:true})));
  aiDone.forEach(r=>dn.append(areaRow(r,true)));
  /* every row, done ones and area items too, gets a handle so it can be dropped on a ring */
  [a,dn].forEach(box=>box.querySelectorAll(':scope>.trow-wrap').forEach(w=>{if(w.classList.contains('aitem'))return;const id=w.querySelector('.trow')?.dataset.id;const r=id&&get.id(id);w.classList.add('dragrow');w.dataset.id=id||'';w.dataset.can=r&&r.kind==='task'?'1':'0';}));
  const nDone=dn.querySelectorAll(':scope>.trow-wrap').length;
  /* a thin line and a Tasks label keep the rings and the list apart */
  const canPlan=dk>=tk&&!isPast&&planDayTasks(dk).length>0;
  if(t3&&(shownC.length||!t3es.length||nLate))todo.append(el('div',{class:'secl tdiv'},'Tasks',canPlan?Button('Plan my day',{variant:'link',size:'sm',cls:'pmday',onclick:()=>planDaySheet(dk)}):null));
  else if(canPlan)todo.append(el('div',{class:'pmdrow'},Button('Plan my day',{variant:'link',size:'sm',cls:'pmday',onclick:()=>planDaySheet(dk)})));
  if(odBtn)todo.append((()=>{const ds=(lateList||[]).map(x=>(x&&(x.date||(x.rec&&x.rec.date)))||null).filter(Boolean).sort();return el('button',{class:'odrow2 soft',onclick:()=>{const all=()=>replanSheet(lateList,dk,{missed:missedL,dueLate,area:aiLate});(lateList||[]).some(x=>x&&((x.rec||x).kind==='task'))?triageSheet(lateList,dk,all):all();}},el('span',{class:'grow'},el('b',{},`${nLate} carried over`),el('small',{},joinMeta([/* the same split Reviews uses: tasks, then everything else */dueLate.length?`${dueLate.length} past due`:null,ds.length?`oldest ${mdS(fromK(ds[0]))}`:null]))),el('span',{class:'odpill'},'Review'));})());
  if(shownC.length)todo.append(a);
  if(!shownC.length&&!t3es.length&&!nLate)todo.append(el('p',{class:'sub',style:'margin:var(--s2) 0 0'},isPast?'Nothing was left open.':total?'All done. Nice work.':'Nothing to do yet.'));
  const canAdd=!isPast||!total;
  /* the bottom: add a task, and the rest of today's list in place */
  if(canAdd){const qa=QuickAdd({id:'tadd-'+dk,placeholder:'Add a task',label:'Add a task',base:dk,cls:'taddrow',onAdd:(title,w)=>{const t=newTask(title,{date:w.date||dk,time:w.time??null,deadline:w.deadline||null,color:defCol()});toast(`Added${t.date!==dk?` for ${relDay(t.date)}`:''}`,()=>remove(t.id,{hard:true}));}}),inp=qa.input;inp.classList.add('taddin');
    todo.append(el('div',{class:'taddrow'},qa,IconButton('More options',{size:'sm',style:'color:var(--ink-3)',html:sv('<circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none"/>',20),onclick:()=>taskSheet(null,Object.assign({date:dk},inp.value.trim()?{title:inp.value.trim()}:{}))})));
    if(S._taddFocus){S._taddFocus=false;setTimeout(()=>{const n=document.querySelector('.taddin');if(n)n.focus({preventScroll:true});},60);}}
  if(more>0||allOpen)todo.append(el('button',{class:'tmorerow',onclick:()=>{S._moreOpen[dk]=!S._moreOpen[dk];App.refresh();}},allOpen?'Show fewer':`Show ${more} more`));
  const doneEls=[];if(nDone){S._doneOpen=S._doneOpen||{};const op=!!S._doneOpen[dk];doneEls.push(el('button',{class:'habdone','aria-expanded':String(op),onclick:()=>{S._doneOpen[dk]=!op;App.refresh();}},op?'Hide done':el('span',{'data-roll':'donetoday'},`${nDone} done today`),el('span',{style:'display:grid',html:ic(op?'chevu':'chevr',IC.xs)})));if(op)doneEls.push(dn);}
  if(t3)wireRingDrop(todo,dk);
  todo.dataset.tk='tasks';out.push(todo);
  /* Habits */
  const loose=isToday?get.all('habit').filter(h=>(h.target||0)>habitWeek(h,dk)-(habitDone(h,dk)?1:0)&&!(h.sessions||{})[dk]&&!occursHabit(h,dk)&&!(h.days&&h.days.length)):[];
  const habE=[...habAny,...habTimed];
  if(habE.length||loose.length){
    /* one feed: habits are a quiet row of rings inside the same card */
    const hcard=el('section',{class:'card fcard'+fu,'data-tk':'habits'},el('div',{class:'bl'},el('span',{class:'lbl'},'Habits'),Button('All habits',{variant:'link',size:'sm',onclick:()=>App.go('habits')})));
    const l=el('div',{class:'fhabs'});
    const items=[...habE.map(e=>({e,loose:false})),...loose.map(h=>({e:{kind:'habit',id:h.id,rec:h,title:h.title,time:null},loose:true}))];
    /* keep the order steady while you tap; done ones sort to the end on the next visit */
    S._habOrd=S._habOrd||{};const key=dk+':'+items.map(x=>x.e.id).sort().join(',');if(!S._habOrd[key]||!S._painted)S._habOrd[key]=items.slice().sort((x,y)=>habitDone(x.e.rec,dk)-habitDone(y.e.rec,dk)).map(x=>x.e.id);
    const ord=S._habOrd[key];items.sort((x,y)=>ord.indexOf(x.e.id)-ord.indexOf(y.e.id));
    const doneH=items.filter(({e})=>habitDone(e.rec,dk)),openH=items.filter(({e})=>!habitDone(e.rec,dk));S._habDone=S._habDone||{};const hOpen=!!S._habDone[dk];
    /* v363 · done habits stay in the grid, faded, so progress is visible */(openH.length?[...openH,...doneH]:[]).forEach(({e})=>l.append(habDot(e,dk)));
    /* everything done: a quiet row of ticked circles and an "All done today" note */
    if(!openH.length&&doneH.length&&!hOpen){const bl=hcard.querySelector('.bl');bl.insertBefore(el('span',{class:'small muted habnote'},'All done today'),bl.lastChild);l.classList.add('alldone');doneH.forEach(({e})=>l.append(el('span',{class:'hdmini','aria-label':`${e.title}, done`,title:e.title,html:ic('check',IC.xs)})));}
    hcard.append(l);if(doneH.length&&openH.length){const bl=hcard.querySelector('.bl');bl.insertBefore(el('span',{class:'small muted habnote'},`${doneH.length} of ${items.length} done`),bl.lastChild);}out.push(hcard);
  }
  /* Coming up, with the full day inline */
  const sched=timed;
  const upcoming=isToday?sched.filter(e=>!e.done&&e.time+(e.dur||30)>nowM):sched;
  const open=!!S.gridOpen;
  const cu=el('section',{class:'card upcard'+fu,'data-tk':'sched'},el('div',{class:'bl'},el('span',{class:'lbl'},'Schedule')));
  const rows=el('div',{class:'uplist'});
  /* work: one quiet line for the day's shifts, or a nudge to add flexible hours */
  {const sh=shiftsOn(dk),fl=isToday?flexDue():[];if(sh.holiday&&sh.had)rows.append(el('div',{class:'upwork hol'},el('span',{style:'display:grid',html:glyph('brief',15,2)}),el('span',{},`${sh.holiday.replace(/ \(observed\)$/,'')} · day off`)));
   if(sh.length)rows.append(el('div',{class:'upwork'},el('span',{style:'display:grid',html:glyph('brief',15,2)}),el('span',{},`At ${sh.length===1?(sh[0].job==='Work'?'work':sh[0].job):'work'} · `+sh.map(x=>x.carry?`until ${fmtT(x.end)}`:`${fmtT(x.start)}–${fmtT(x.end)}`).join(', '))));
   fl.forEach(f=>rows.append(el('button',{class:'upwork due',onclick:()=>flexWeekSheet(f.job.id,f.from)},el('span',{style:'display:grid',html:ic('plus',IC.sm)}),el('span',{},`Add your ${f.job.name&&f.job.name!=='Work'?f.job.name+' ':'work '}hours for ${mdS(fromK(f.from))}–${mdS(fromK(f.to))}`))));}
  const pastE=isToday?sched.filter(e=>e.kind!=='task'&&e.time+(e.dur||30)<=nowM):[],upN=Math.min(upcoming.length,Math.max(3,6-Math.min(pastE.length,3))),showE=[...pastE.slice(-(6-upN)),...upcoming.slice(0,upN)].slice(0,6);
  {const c=dk>=tk?smClash(dk):null;if(c)rows.append(clashRow(c,sched));}
  showE.forEach(e=>{const end=e.time+(e.dur||30),gone=isToday&&end<=nowM,during=isToday&&!gone&&e.time<=nowM,isNext=e===upcoming[0];
    rows.append(el('button',{class:'uprow'+(gone?' gone':'')+(isNext?' nextup':''),style:`--c:${e.color||'var(--action)'}`,onclick:()=>openItem(e,dk)},el('span',{class:'upt tnum'},fmtT(e.time)),el('span',{class:'upbar'}),el('span',{class:'grow'},el('span',{class:'tt'},e.title),el('span',{class:'meta'},+(e.rec&&e.rec.travel)&&e.kind==='block'&&!gone&&!during?el('span',{class:'trleave'},`Leave by ${fmtT(e.time-e.rec.travel)} · `):null,e.kind==='task'?'':`Until ${fmtT(end)}`,during?el('b',{class:'upnow'},`${e.kind==='task'?'':' · '}${fmtLeft(end-nowM)} left`):isToday&&e===upcoming[0]?`${e.kind==='task'?'In':' · in'} ${fmtDurS(e.time-nowM)}`:''))));});
  if(!showE.length)rows.append(el('p',{class:'sub',style:'margin:var(--nudge) 0 0'},sched.length?'Nothing else scheduled today.':isPast?'Nothing was scheduled.':'Nothing scheduled. Open the day to block time.'));
  cu.append(rows);
  cu.append(Button([open?'Hide full day':'See full day',el('span',{style:`display:grid;transition:transform .25s var(--ease);${open?'transform:rotate(90deg)':''}`,html:ic('chevr',IC.sm)})],{variant:'link',size:'sm',cls:'uptoggle','aria-expanded':String(open),onclick:()=>{S.gridOpen=!S.gridOpen;S._gridTop=null;App.refresh();}}));
  if(open){const gw=el('div',{class:'gridin'});gw.append(timeGrid(dk,timed));cu.append(gw);}
  {/* v252 · “Show more” and “done today” share one footer line */const mr=[...todo.children].reverse().find(n=>n.classList&&n.classList.contains('tmorerow'));if(mr&&doneEls.length&&todo.lastElementChild===mr){const ft=el('div',{class:'tfoot'});mr.replaceWith(ft);ft.append(mr,doneEls[0]);todo.append(...doneEls.slice(1));}else todo.append(...doneEls);}
  out.push(cu);
  /* tomorrow as one line (in the evening the Plan tomorrow card carries it instead) */
  if(!isToday)
  {const sel=fromK(dk),tm=addD(sel,1),tmk=k(tm),td=dayItems(tmk),tl=[...td.allDay,...td.timed,...td.anytime],firstT=td.timed[0];
   out.push(el('section',{class:'card ftm'+fu},el('button',{class:'ftmrow',onclick:()=>{S.sel=tmk;S._fresh=true;S._gridTop=null;S._anim=null;S._noGlide=true;scrollTo(0,0);clearTimeout(App._r);App.render();}},
     el('span',{class:'ftmd'},el('small',{},DOW[tm.getDay()].slice(0,3).toUpperCase()),el('b',{},String(tm.getDate()))),
     el('span',{class:'grow'},el('b',{},isToday?'Tomorrow':relDay(tmk)),el('small',{},tl.length?`${tl.length} planned${firstT?`, first at ${fmtT(firstT.time)}`:''}`:'Nothing planned yet')),RowEnd('chevron'))));}
  todo.classList.add('feed');
  return out;
}
/* habit ring for the Today feed: tap to log, hold for options */
function habDot(e,dk){const h=e.rec,on=habitDone(h,dk),cnt=h.track==='count',c=h.color?colorHex(h.color):null;
  const v=cnt?(typeof (h.logs||{})[dk]==='number'?h.logs[dk]:h.logs&&h.logs[dk]?h.goalN:0):0;
  const b=el('button',{class:'fhab'+(on?' done':''),style:c?`--c:${c}`:null,'aria-pressed':String(on),'aria-label':on?`Undo ${h.title}`:cnt?`Add one to ${h.title}, ${v} of ${h.goalN}`:`Log ${h.title}`,
    onclick:()=>{if(cnt&&!on){buzz(6);logHabit(h,dk,1);if(habitDone(h,dk))habRipple(b,h,dk);return;}if(h.track==='time'&&!on){logTimeSheet(h,dk);return;}const now=toggleItem({kind:'habit',rec:h},dk);buzz(now?12:6);habDotSet(b,h,dk,now);if(now)habRipple(b,h,dk);if(now){const n=habitStreak(h);toast(n.n>1?`${h.title} · ${streakText(n)} in a row`:`${h.title} done`,()=>{toggleItem({kind:'habit',rec:h},dk);App.refresh();});}}},
    habRing(on?1:habProg(h,dk),on?ic('check',IC.md):habGlyph(h),c),el('span',{class:'fhabt'},el('small',{},h.title),cnt?el('span',{class:'hcnt tnum','data-roll':'hc:'+h.id},`${on?h.goalN:v} of ${h.goalN}`):(()=>{const t=rwStreakTag(h,dk);return t?el('span',{class:'hstk tnum'},t):null;})()));
  onPress(b,(x,y)=>itemMenu(e,dk,x,y));return b;}
/* drop a row on a priority ring (long-press drag) */
function ringAt(x,y){let best=null,bd=1e9;document.querySelectorAll('.todo .pring').forEach(n=>{const r=n.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,d=Math.hypot(cx-x,cy-y);if(d<r.width/2+40&&d<bd){bd=d;best=n;}});return best;}
function ringHot(n){document.querySelectorAll('.todo .pring.hot').forEach(m=>{if(m!==n)m.classList.remove('hot');});const c=document.querySelector('.todo');if(c)c.classList.toggle('dragging',!!n||App.dragging);if(n&&!n.classList.contains('hot')){n.classList.add('hot');buzz(5);}}
function ringDrop(n,id,dk){const i=+n.dataset.ring,l=t3Get(dk).filter(q=>q.id!==id);if(i<l.length)l.splice(i,1,{id});else l.push({id});t3Set(dk,l);buzz(12);const c=document.querySelector('.todo');if(c)c.classList.remove('dragging');}
function anyRow(e,dk,{late,target,addToday,slim}={}){
  const S=App.state,steps=e.kind==='task'?(e.rec.steps||[]):[];S.expanded=S.expanded||{};
  const wrap=el('div',{class:'trow-wrap'});
  const row=el('div',{class:'trow tick-host'+(e.done?' done':''),'data-id':e.id},
    el('span',{class:'tick-hit'+(slim&&e.kind==='task'&&e.rec.priority==='high'&&!e.done?' impt':'')},tickBtn(e.done,on=>{row.classList.toggle('done',on);toggleItem(e,dk);if(on)try{hapticDayDone(dk);}catch(x){}if(slim&&on)foldAway(wrap,on);setTimeout(()=>App.refresh(),slim&&on?540:slim?200:820);}),!slim&&steps.filter(x=>x.t).length&&!e.done?stepRing(e.id,steps.filter(x=>x.t&&stepDone(e.rec,x,dk)).length,steps.filter(x=>x.t).length):null),
    el('button',{class:'t',onclick:()=>openItem(e,dk),'aria-label':slim&&e.kind==='task'&&e.rec.priority==='high'?`${e.title}, important`:null},el('span',{class:'tt'},!slim&&e.kind==='task'&&e.rec.priority==='high'&&!e.done?el('span',{class:'oflag','aria-label':'High priority',html:ic('flag',IC.xs)}):null,e.title),slim?(()=>{const st=steps.filter(x=>x.t).length&&!e.done&&rowShown('steps')?`${steps.filter(x=>x.t&&stepDone(e.rec,x,dk)).length} of ${steps.filter(x=>x.t).length} steps`:null,ar=e.kind==='task'&&e.rec&&e.rec.area&&!e.done&&rowShown('area')?areaTag(e.rec.area):null,cm=!e.done&&e.rec&&(e.kind==='task'||e.kind==='habit')?cfMeta(e.rec).join(' · '):'';return st||ar||cm?el('span',{class:'meta'},ar,ar&&(st||cm)?' · ':null,st,st&&cm?' · ':null,cm||null):null;})():metaOf(e,late,dk)),
    slim&&e.time!=null&&!e.done?el('span',{class:'tside tnum'},fmtT(e.time)):null,
    e.kind==='habit'&&!e.done&&e.rec.link&&e.rec.link.log&&wkRoutines(e.rec).length?Chip([el('span',{style:'display:grid',html:ic('play',IC.xs)}),'Start'],{cls:'startchip','aria-label':`Start ${(wkFor(e.rec,dk)||{f:{}}).f.what||'a workout'}`,onclick:ev=>{ev.stopPropagation();wkStart(e.rec,dk);}}):e.kind==='habit'&&e.rec.track==='count'?Chip('+1',{'aria-label':`Add one to ${e.title}`,onclick:()=>{buzz(6);logHabit(e.rec,dk,1);}}):e.kind==='habit'&&e.rec.track==='time'?Chip('Log',{'aria-label':`Log time for ${e.title}`,onclick:()=>logTimeSheet(e.rec,dk)}):null,
    (late||addToday)?Chip('Today',{style:'height:var(--size-32);font-size:var(--fs-label)',onclick:()=>{const before=e.rec.date;e.rec.date=target;e.rec.moves=(e.rec.moves||0)+1;put(e.rec);toast('Moved to today',()=>{e.rec.date=before;put(e.rec);});}}):null,
    steps.length&&!slim?IconButton(S.expanded[e.id]?'Hide steps':'Show steps',{size:'sm',style:'color:var(--ink-3)','aria-expanded':String(!!S.expanded[e.id]),html:ic(S.expanded[e.id]?'chevu':'chevd',IC.sm),onclick:()=>{S.expanded[e.id]=!S.expanded[e.id];App.refresh();}}):null);
  const menu=(x,y)=>itemMenu(e,target||e.occ||dk,x,y);
  row.addEventListener('contextmenu',ev=>{ev.preventDefault();if(lastPointer==='mouse')menu(ev.clientX,ev.clientY);});
  const lbl=el('span',{});
  draggable(row,{label:e.title,hold:menu,
    move:(x,y)=>{const wd=e.kind==='task'?wkDayAt(x,y):null;wkDayHot(wd);if(wd){clearPreview();ringHot(null);return;}const rg=slim?ringAt(x,y):null;ringHot(rg);if(rg){clearPreview();return;}dropPreview(x,y,e.dur||30,0);autoscrollGrid(x,y);},
    drop:(x,y)=>{const wd=e.kind==='task'?wkDayAt(x,y):null;wkDayHot(null);if(wd){clearPreview();ringHot(null);wkDayDrop(wd,e.rec);return;}const rg=slim?ringAt(x,y):null;ringHot(null);if(rg&&e.kind==='task'){clearPreview();ringDrop(rg,e.id,target||S.sel);return;}const t=gridTimeAt(x,y,0,e.dur||30);clearPreview();if(t==null)return;const u=snapItem(e),d=target||S.sel;if(e.kind==='task'&&e.rec.date!==d&&(!e.rec.repeat||e.rec.repeat.type==='never'))e.rec.date=d;setItemTime(e,d,t);App.refresh();toast(`Set for ${fmtT(t)}`,u);}});
  wrap.append(!e.done&&['task','step','habit'].includes(e.kind)&&!(e.kind==='habit'&&e.rec.track&&e.rec.track!=='check')?swipeAct(row,e.kind==='task'&&e.rec?{right:swipeFor(e.rec,target||e.occ||dk,'right','done'),left:swipeFor(e.rec,target||e.occ||dk,'left','edit')}:{right:{label:'Done',color:'var(--accent)',run:()=>{toggleItem(e,dk);App.refresh();}},left:{label:'Edit',color:'var(--ink)',run:()=>{openItem(e,target||e.occ||dk);setTimeout(()=>App.refresh(),260);}}}):row);
  if(steps.length&&S.expanded[e.id]){wrap.append(el('div',{class:'stepsin'},steps.map(st=>{const was=stepDone(e.rec,st,dk);const r=el('div',{class:'stepin tick-host'+(was?' done':'')},el('span',{class:'tick-hit'},tickBtn(was,on=>{setStepDone(e.rec,st,dk,on);put(e.rec,{silent:true});r.classList.toggle('done',on);if(on&&steps.every(x=>stepDone(e.rec,x,dk))&&!isDone(e.rec,dk)){setTimeout(()=>{toggleItem(e,dk);App.refresh();toast(`All steps done · ${e.title} finished`,()=>{toggleItem(e,dk);App.refresh();});},420);}else{if(!on)$('#toast').classList.remove('on');setTimeout(()=>App.refresh(),820);}},'Mark step done')),el('span',{class:'grow'},el('span',{class:'tt'},st.t)));return r;})));}
  return wrap;
}
function metaOf(e,late,dk){
  const bits=[];if(late)bits.push(el('span',{class:'meta late'},`From ${late}`));if(e.occ)bits.push(el('span',{class:'meta late'},`Missed · was due ${relDay(e.occ)}`));
  const m=[];let overdue=false;
  if((e.rec.photos||[]).length)m.push(`${e.rec.photos.length} photo${e.rec.photos.length>1?'s':''}`);
  if(e.kind==='task'){const r=e.rec,st=r.steps||[];if(st.length)m.push(`${st.filter(s=>stepDone(r,s,dk||App.state.sel)).length}/${st.length} steps`);if(r.deadline&&!e.done){overdue=r.deadline<todayK();m.push(overdue?`Overdue · was due ${relDay(r.deadline)}`:`Due ${relDay(r.deadline)}`);}}
  if(e.kind==='step')m.push(e.from);
  /* v343 · status, tags and fields on rows */if((e.kind==='task'||e.kind==='habit')&&e.rec)m.push(...cfMeta(e.rec));
  if(e.kind==='habit')m.push(habitMeta(e.rec,App.state.sel));
  if(e.kind==='routine')m.push(`Routine · ${fmtDurS(e.dur)}`);
  if(m.length)bits.push(el('span',{class:'meta'+(overdue?' late':'')},m.join(' · ')));
  const lk=(e.kind==='task'||e.kind==='habit')&&linkLabel(e.rec);if(lk&&!e.done)bits.push(el('span',{class:'ogtag'},lk));
  if(e.rec&&e.rec.area&&e.kind==='task'){const last=[...bits].reverse().find(b=>b.classList&&b.classList.contains('meta'));if(last)last.append(' · ',areaTag(e.rec.area));else bits.push(el('span',{class:'meta'},areaTag(e.rec.area)));}
  return bits;
}
function gridTimeAt(x,y,grab=0,dur=0){const g=$('#grid');if(!g)return null;const r=g.getBoundingClientRect();if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null;const py=y-r.top+g.scrollTop-12,m=py/HH*60-grab;return Math.max(0,Math.min(1440-Math.max(dur,15),Math.round(m/15)*15));}
function dropPreview(x,y,dur=30,grab=0,text){const t=gridTimeAt(x,y,grab,dur);let p=$('#drop-prev');const cv=$('.gcanvas');if(t==null||!cv){p&&p.remove();return null;}if(!p){p=el('div',{class:'droptime',id:'drop-prev'});cv.append(p);}p.style.top=t/60*HH+12+'px';p.style.height=Math.max(dur/60*HH-2,24)+'px';p.textContent=(dropCarry&&dropCarry.title?dropCarry.title+' · ':'')+(text||(dur>=30?fmtRange(t,t+dur):fmtT(t)));carryPreview(p,t);return t;}
function clearPreview(){const p=$('#drop-prev');p&&p.remove();if(!App.dragging)dropCarry=null;}
function autoscrollGrid(x,y){const g=$('#grid');if(g&&!g.classList.contains('gfull')){const r=g.getBoundingClientRect();if(x>=r.left&&x<=r.right){if(y<r.top+36&&y>r.top-20)g.scrollTop-=7;else if(y>r.bottom-36&&y<r.bottom+20)g.scrollTop+=7;}}if(y<70)scrollBy(0,-7);else if(y>innerHeight-(innerWidth<BP.desktop?110:40))scrollBy(0,7);}
function timeGrid(dk,timed){
  const S=App.state,isToday=dk===todayK();
  const gw=el('div',{class:'gridwrap'}),g=el('div',{class:'grid',id:'grid',tabindex:0,'aria-label':'Time grid'}),cv=el('div',{class:'gcanvas'});
  for(let h=0;h<=24;h++){const lbl=get.settings().clock===24?`${pad2(h%24)}:00`:h===24?'12 AM':`${h%12||12} ${h<12?'AM':'PM'}`;
    const row=el(h<24?'button':'div',{class:'hr',style:`top:${h*HH+12}px`,'data-h':h,'aria-label':h<24?`Add a time block at ${lbl}`:null},el('span',{class:'lbl2'},lbl),el('span',{class:'ln'}));
    if(h<24)row.addEventListener('click',ev=>{const r=g.getBoundingClientRect(),y=ev.clientY-r.top+g.scrollTop-12,m=ev.detail&&ev.clientY?Math.floor(y/HH*2)/2*60:h*60,st=Math.max(0,Math.round(m));hourPlaceholder(cv,st,60,()=>blockSheet(null,{date:dk,start:st}));});
    cv.append(row);}
  /* work shifts sit behind the day as quiet bands */
  cv.append(...protBandEls(dk,m=>m/60*HH+12,HH));if(get.settings().shiftBands!==false)shiftsOn(dk).forEach(x=>{const e=x.end>x.start?x.end:1440;cv.append(el('div',{class:'shiftband',style:`top:${x.start/60*HH+12}px;height:${(e-x.start)/60*HH}px`,'aria-hidden':'true'},el('span',{},x.job)));});
  // press and drag on empty space to draw a block
  let a0=null,rng=null;
  draggable(cv,{ghost:false,filter:ev=>!!ev.target.closest('.hr'),
    start:(x,y)=>{a0=gridTimeAt(x,y);rng=null;},
    move:(x,y)=>{autoscrollGrid(x,y);const t=gridTimeAt(x,y);if(t==null||a0==null)return;const s=Math.min(a0,t),e=Math.max(a0,t)+15;rng=[s,Math.max(e-s,15)];let p=$('#drop-prev');if(!p){p=el('div',{class:'droptime',id:'drop-prev'});cv.append(p);}p.style.top=s/60*HH+12+'px';p.style.height=Math.max(rng[1]/60*HH-2,20)+'px';p.textContent=fmtRange(s,s+rng[1]);},
    hold:(x,y)=>{clearPreview();if(a0!=null)blockSheet(null,{date:dk,start:a0,dur:60});},
    drop:()=>{clearPreview();if(rng)blockSheet(null,{date:dk,start:rng[0],dur:Math.max(rng[1],15)});}});
  const placed=gridLanes([...spill(dk),...timed]).map(p=>({e:p.e,dur:Math.max(p.e.dur||30,20),c:p.c}));
  placed.forEach(({e,dur,c})=>{
    const overlap=placed.filter(o=>o.e.time<e.time+dur&&o.e.time+o.dur>e.time),n=Math.max(...overlap.map(o=>o.c))+1;
    const top=e.time/60*HH+12,hgt=Math.max(Math.min(dur,1440-e.time)/60*HH-2,26);
    const edk=e.contFrom||dk,label=e.cont?`Until ${fmtT(e.dur)}`:e.kind==='task'?fmtT(e.time):fmtRange(e.time,e.time+e.dur);
    const bm=hgt>40?el('span',{class:'bm'},label):null;
    const b=el('div',{class:'blk tick-host'+(e.done?' done':''),'data-bid':e.id,style:`--c:${e.color};top:${top}px;height:${hgt}px;`+(n>1?`left:calc(60px + (100% - 70px)/${n}*${c});right:auto;width:calc((100% - 70px)/${n} - 3px);`:'')},
      e.kind==='gcal'?null:tickBtn(e.done,on=>{b.classList.toggle('done',on);if(on)blockSweep(b);toggleItem(e,edk);setTimeout(()=>App.refresh(),820);}),
      el('button',{class:'bt',onclick:()=>openItem(e,edk)},el('i',{html:(e.icon?glyph(e.icon,14):'')+`<span>${esc(e.title)}</span>`}),bm));
    if(e.kind==='block'&&!e.cont)b.append(el('span',{class:'rz','aria-hidden':'true'}));
    const menu=(x,y)=>itemMenu(e,edk,x,y);
    b.addEventListener('contextmenu',ev=>{ev.preventDefault();if(lastPointer==='mouse')menu(ev.clientX,ev.clientY);});
    let grab=0;const span=e.kind==='task'?30:(e.dur||30);
    if(e.kind==='gcal'||e.kind==='routine'||e.cont)draggable(b,{ghost:false,hold:menu,start:()=>{},move:()=>{},drop:()=>{}});
    else draggable(b,{ghost:false,hold:menu,
      start:(x,y)=>{const r=g.getBoundingClientRect();grab=Math.max(0,(y-r.top+g.scrollTop-12)/HH*60-e.time);dropCarry={color:e.color,title:e.title};},
      move:(x,y)=>{dropPreview(x,y,span,grab);autoscrollGrid(x,y);},
      drop:(x,y)=>{const t=gridTimeAt(x,y,grab,span);dropCarry=null;clearPreview();if(t==null||t===e.time){App.state._settle=e.id;settleBlock();return;}const u=snapItem(e);setItemTime(e,dk,t);App.state._settle=e.id;App.refresh();toast(`Moved to ${fmtT(t)}`,u);}});
    const rz=b.querySelector('.rz');
    if(rz)rz.addEventListener('touchmove',tv=>{if(rz._on&&tv.cancelable)tv.preventDefault();},{passive:false});
    if(rz)rz.addEventListener('pointerdown',ev=>{if(ev.pointerType!=='mouse'&&!rz._held){const x0=ev.clientX,yy=ev.clientY;let t=setTimeout(()=>{rz._held=true;buzz(10);rz.dispatchEvent(new PointerEvent('pointerdown',{pointerId:ev.pointerId,pointerType:ev.pointerType,clientX:x0,clientY:yy,bubbles:true}));},320);const cx=m=>{if(Math.hypot(m.clientX-x0,m.clientY-yy)>8){clearTimeout(t);fin();}};const fin=()=>{clearTimeout(t);removeEventListener('pointermove',cx);removeEventListener('pointerup',fin);removeEventListener('pointercancel',fin);};addEventListener('pointermove',cx);addEventListener('pointerup',fin);addEventListener('pointercancel',fin);return;}
      rz._held=false;rz._on=true;ev.stopPropagation();ev.preventDefault();const y0=ev.clientY,d0=e.dur;try{rz.setPointerCapture(ev.pointerId);}catch(_){}App.dragging=true;let nd=d0,lastN=d0;const bub=el('span',{class:'rzbub'});cv.append(bub);const showB=()=>{bub.textContent=`Ends ${fmtT((e.time+nd)%1440)} · ${fmtDur(nd)}`;bub.style.top=(b.offsetTop+b.offsetHeight+8)+'px';};showB();if(motionOK())bub.animate([{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:MOT.fast,easing:EASE});
      const mv=m=>{nd=Math.max(15,Math.min(1440,Math.round((d0+(m.clientY-y0)/HH*60)/15)*15));b.style.height=Math.max(Math.min(nd,1440-e.time)/60*HH-2,26)+'px';if(bm)bm.textContent=fmtRange(e.time,e.time+nd);if(nd!==lastN){lastN=nd;buzz(4);}showB();};
      const up=()=>{rz._on=false;bub.remove();rz.removeEventListener('pointermove',mv);rz.removeEventListener('pointerup',up);rz.removeEventListener('pointercancel',up);App.dragging=false;App._dragEnd=Date.now();if(nd!==d0){const u=snapItem(e),r=detachIfRepeating(e.rec,dk);r.dur=nd;put(r);toast(`${e.title} now ends ${fmtT((e.time+nd)%1440)}`,u);}else App.refresh();};
      rz.addEventListener('pointermove',mv);rz.addEventListener('pointerup',up);rz.addEventListener('pointercancel',up);});
    {const tb=travelBand(e,top,{pos:n>1?`left:calc(60px + (100% - 70px)/${n}*${c});right:auto;width:calc((100% - 70px)/${n} - 3px);`:''});if(tb&&e.time-(+e.rec.travel||0)>=0)cv.append(tb);}
    cv.append(b);
  });
  if(isToday)cv.append(nowLine(null,{id:'now'}));
  g.append(cv);gw.append(g);
  /* the whole day shows at its own height (no scroll box inside the page): from 6 AM, or earlier if something starts earlier, to 11 PM or later */
  const sH=Math.max(0,Math.min(6,...timed.map(e=>Math.floor(e.time/60)))),eH=Math.min(24,Math.max(23,...timed.map(e=>Math.ceil(Math.min(1440,e.time+(e.dur||30))/60))));
  g.classList.add('gfull');g.style.height=((eH-sH)*HH+28)+'px';
  const nowTop=()=>sH*HH;
  let jump=null;
  /* the Now pill only appears after you scroll the day yourself, never while it opens or glides to now */
  let touched=false;['touchstart','wheel','pointerdown'].forEach(n=>g.addEventListener(n,()=>{touched=true;},{passive:true}));
  const syncJump=()=>{if(!jump)return;const y=nowMin()/60*HH+12;jump.hidden=!touched||(y>g.scrollTop&&y<g.scrollTop+g.clientHeight);};
  requestAnimationFrame(()=>{
    g.scrollTop=sH*HH;S._fresh=false;S._noGlide=false;
    tickNow();syncJump();
  });
  g.addEventListener('scroll',()=>{S._gridTop=g.scrollTop;syncJump();},{passive:true});
  return gw;
}
function tickNow(){const n=$('#now');if(!n)return;const m=nowMin();n.style.top=`${m/60*HH+12}px`;const p=$('#nowpill');if(p){p.textContent=fmtS(m);const nx=typeof nextUpLabel==='function'&&get.settings().calNext!==false?nextUpLabel():'';let q=n.querySelector('.nnext');if(nx){if(!q){q=el('span',{class:'nnext'});n.append(q);}q.textContent=nx;}else if(q)q.remove();}$$('.hr').forEach(r=>{const l=r.querySelector('.lbl2');if(l)l.style.opacity=Math.abs(r.dataset.h*60-m)/60*HH<20?0:1;});}
function reviewPeriod(dk){const d=fromK(dk),s=get.settings(),wk=s.weeklyReview!==false?'week':null,lastOfMonth=addD(d,7).getMonth()!==d.getMonth();if(!lastOfMonth)return wk;if(s.quarterlyReview&&(d.getMonth()-fyM()+12)%3===2)return 'quarter';return s.monthlyReview?'month':wk;}
function introCard(){return Card({cls:'fade-up'},el('div',{class:'eyebrow'},'Welcome'),el('h2',{},'Set up your foundation'),el('p',{class:'sub'},'Tell Life OS how you live, or look around with example data first. Examples are marked and can be cleared in one tap.'),el('div',{class:'btnrow'},Button('Start',{variant:'primary',onclick:()=>{App.state.ob=null;App.go('welcome');}}),Button('Load examples',{variant:'text',onclick:()=>{loadExamples();}})));}
function checkinCard(dk){return Card({},el('div',{class:'eyebrow'},'Weekly check-in'),el('h2',{},reviewPeriod(dk)==='week'?`${DOW[fromK(dk).getDay()]} check-in`:reviewPeriod(dk)==='month'?'Monthly review':'Quarterly review'),el('p',{class:'sub'},reviewPeriod(dk)==='week'?'Look back at this week, then plan the next one.':`Look back at this ${reviewPeriod(dk)}, then plan what comes next.`),el('div',{class:'btnrow'},Button('Start',{variant:'primary',onclick:()=>App.go('review',{period:reviewPeriod(dk)})}),Button('Later',{variant:'text',onclick:()=>{setSettings({checkinLater:dk});}})));}

/* ---------- share a day as an image, a PDF or text ---------- */
const emptyDayHead=dk=>{const tk=todayK();return dk<tk?'Nothing logged':dk===tk?'A clear day':'Nothing planned yet';};
function dayCanvas(dk){
  const{allDay,timed,anytime}=dayItems(dk),d=fromK(dk);
  const W=1080,rows=[...timed.map(e=>[e.kind==='task'?fmtT(e.time):fmtRange(e.time,e.time+e.dur),e.title,e.color,e.done]),...anytime.map(e=>['Anytime',e.title,tok('--ink-faint','#97A09B'),e.done])];
  const H=Math.max(720,330+(allDay.length?90:0)+Math.max(rows.length,1)*104+70);
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle=tok('--paper','#F4F4EF');x.fillRect(0,0,W,H);
  const f=(s,fam,w=400)=>`${w} ${s}px ${fam==='d'?'Newsreader,Palatino,Georgia,serif':'Figtree,system-ui,sans-serif'}`;
  x.fillStyle=tok('--ink-2','#5B6560');x.font=f(30,'b',600);x.fillText(DOW[d.getDay()].toUpperCase(),72,110);
  x.fillStyle=tok('--ink','#1E2622');x.font=f(104,'d',500);x.fillText(`${MONL[d.getMonth()]} ${d.getDate()}`,72,216);
  let y=280;
  if(allDay.length){let cx=72;x.font=f(30,'b',500);allDay.forEach(e=>{const w=x.measureText(e.title).width+44;x.fillStyle=e.color;rr(x,cx,y,w,58,14);x.fill();x.fillStyle='#fff';x.fillText(e.title,cx+22,y+40);cx+=w+14;});y+=90;}
  x.fillStyle='#fff';rr(x,48,y,W-96,Math.max(rows.length,1)*104+40,36);x.fill();y+=20;
  if(!rows.length){x.fillStyle=tok('--ink-2','#5B6560');x.font=f(38,'d',500);x.fillText(emptyDayHead(dk),96,y+66);}
  rows.forEach(([t,title,col,dn],i)=>{const ry=y+i*104;x.fillStyle=col;rr(x,88,ry+20,8,64,4);x.fill();x.fillStyle=tok('--ink-2','#5B6560');x.font=f(26,'b',500);x.fillText(t,116,ry+44);x.fillStyle=dn?tok('--ink-faint','#97A09B'):tok('--ink','#1E2622');x.font=f(36,'b',500);let tt=title;while(x.measureText(tt).width>W-240&&tt.length>4)tt=tt.slice(0,-2);if(tt!==title)tt+='…';x.fillText(tt,116,ry+86);});
  x.fillStyle=tok('--ink-faint','#97A09B');x.font=f(24,'b',500);x.fillText('Life OS',72,H-34);
  return c;
}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
function dayText(dk){const{allDay,timed,anytime}=dayItems(dk);const L=[`${DOW[fromK(dk).getDay()]}, ${MONL[fromK(dk).getMonth()]} ${fromK(dk).getDate()}`];allDay.forEach(e=>L.push(`All day: ${e.title}`));timed.forEach(e=>L.push(`${fmtT(e.time)}  ${e.title}${e.done?' (done)':''}`));anytime.forEach(e=>L.push(`Anytime  ${e.title}${e.done?' (done)':''}`));if(L.length===1)L.push(emptyDayHead(dk));return L.join('\n');}
function pdfFromJpeg(bytes,w,h){const enc=new TextEncoder(),pw=612,ph=Math.round(612*h/w),parts=[],off=[];let len=0;const add=b=>{const u=typeof b==='string'?enc.encode(b):b;parts.push(u);len+=u.length;};const obj=(n,s)=>{off[n]=len;add(`${n} 0 obj\n${s}\nendobj\n`);};
  add('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');obj(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R >>`);
  off[4]=len;add(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);add(bytes);add('\nendstream\nendobj\n');
  const cs=`q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`;obj(5,`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
  const xr=len;add(`xref\n0 6\n0000000000 65535 f \n`);for(let i=1;i<=5;i++)add(String(off[i]).padStart(10,'0')+' 00000 n \n');add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);
  const out=new Uint8Array(len);let p=0;parts.forEach(u=>{out.set(u,p);p+=u.length;});return out;}
async function saveFile(filename,data){if(!store.downloads){toast('Saving files isn’t available here. Use Copy as text.');return;}const bz=busyNote(`Preparing ${filename.replace(/^Life-OS-/,'').replace(/-\d{4}-\d\d-\d\d/,'')}…`);try{await store.downloads.save({filename,data});bz();toast('Saved');}catch(e){bz();if(e&&e.code!=='declined')toast('That file could not be saved.');}}
function shareDaySheet(dk){
  Promise.resolve(document.fonts&&document.fonts.ready).then(()=>openSheet({title:'Share this day',build:body=>{
    const c=dayCanvas(dk),base=`Life-OS-${dk}`;
    const img=el('img',{alt:`Preview of ${shortDay(dk)}`,style:'width:100%;border-radius:var(--r-card);border:1px solid var(--border);display:block',src:c.toDataURL('image/png')});
    const copy=Button('Copy as text',{variant:'quiet',full:true,onclick:async e=>{const t=dayText(dk),btn=e.currentTarget;try{await navigator.clipboard.writeText(t);toast('Copied');doneMorph(btn);}catch(e){ta.hidden=false;ta.value=t;ta.select();toast('Select the text below to copy it');}}});
    const ta=el('textarea',{id:'share-text',hidden:true,rows:6,style:'width:100%;border:1px solid var(--border);border-radius:var(--r-row);padding:var(--s3);background:var(--surface-raised);color:var(--text)'});
    body.append(img,Button('Save image',{variant:'primary',full:true,onclick:()=>c.toBlob(b=>saveFile(base+'.png',b),'image/png')}),
      Button('Save PDF',{variant:'secondary',full:true,onclick:()=>{const flat=document.createElement('canvas');flat.width=c.width;flat.height=c.height;flat.getContext('2d').drawImage(c,0,0);flat.toBlob(async b=>{const buf=new Uint8Array(await b.arrayBuffer());saveFile(base+'.pdf',new Blob([pdfFromJpeg(buf,c.width,c.height)],{type:'application/pdf'}));},'image/jpeg',.92);}}),copy,ta);
  }}));
}

/* ---------- Priority rings (v159) ----------
   Three rings: dashed = empty (tap to pick), outlined = set (tap = done), filled = done (tap again = not done).
   Press and hold a set ring for: make it up next, replace, remove. Drag a to-do's handle onto a ring to make it a priority. */
const PR_CK='<svg class="pck" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
function priorityRings(dk,es,W){const S=App.state,just=S._prJust;S._prJust=null;
  const wrap=el('div',{class:'prings'});
  for(let i=0;i<T3_MAX;i++){const e=es[i],st=!e?'empty':e.done?'done':'set',fresh=just&&e&&just.id===e.id?(e.done?' fill-in':' fill-out'):'';
    const b=el('button',{class:`pring pr-${st}${fresh}`,'data-ring':String(i),'aria-label':e?`Priority ${i+1}: ${e.title}${e.done?', done. Tap to undo':'. Tap to mark done'}`:`Set priority ${i+1}`,
      onclick:()=>{if(!e){t3PickSheet(dk,i);return;}S._prJust={id:e.id};buzz(e.done?4:10);prToggle(e,dk);}},
      el('span',{class:'pfill'}),el('span',{class:'pnum'},String(i+1)),el('span',{html:PR_CK,style:'display:contents'}));
    if(e)withPress(b,(x,y)=>{const l=t3Get(dk),nx=es.findIndex(q=>!q.done);openMenu(x,y,[
      {label:e.done?'Mark not done':'Mark done',icon:'check',onclick:()=>{S._prJust={id:e.id};prToggle(e,dk);}},
      !e.done&&nx>=0&&nx!==i?{label:'Make it up next',icon:'arrow',onclick:()=>{t3Move(dk,i,nx);}}:null,
      {label:'Replace',icon:'rep',onclick:()=>{t3Set(dk,l.filter(q=>q.id!==e.id));setTimeout(()=>t3PickSheet(dk,i),200);}},
      {label:'Open',icon:'edit',onclick:()=>e.kind==='entry'?(e.go&&e.go()):openItem(e,dk)},
      {label:'Remove from priorities',icon:'x',danger:true,onclick:()=>{t3Set(dk,l.filter(q=>q.id!==e.id));}}].filter(Boolean));});
    wrap.append(el('div',{class:'pslot'+(e&&frNow()&&frNow().id===e.id&&!e.done?' focusing':'')},b,el('button',{class:'plab pl-'+st,onclick:()=>{if(!e){t3PickSheet(dk,i);return;}e.kind==='entry'?(e.go&&e.go()):openItem(e,dk);}},e?e.title:'Choose a priority')));}
  return wrap;}
function upNext(e,dk,i){const S=App.state,fresh=S._upNext!==e.id;S._upNext=e.id;
  return el('div',{class:'upnext'+(fresh&&S._painted?' in':''),style:`--cx:${[16.5,50,83.5][i]||16.5}%`},
    el('div',{class:'grow'},el('span',{class:'k'},'Up next'),el('span',{class:'ft'},e.title),e.rec&&e.rec.area?el('span',{class:'ar'},e.rec.area):null),
    e.kind==='task'?el('button',{class:'ubtn play','aria-label':`Focus on ${e.title} for 25 minutes`,html:'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',onclick:()=>startFocus(e.rec,25)}):null,
    el('button',{class:'ubtn ok','aria-label':`Mark ${e.title} done`,html:ic('check',IC.md),onclick:()=>{S._prJust={id:e.id};buzz(10);toggleItem(e,dk);App.refresh();}}));}
/* drag a to-do's handle onto a ring */
function wireRingDrop(card,dk){card.addEventListener('pointerdown',ev=>{const g=ev.target.closest('.dgrip');if(!g||!card.contains(g))return;const w=g.closest('.dragrow,.trow-wrap'),id=w&&(w.dataset.id||w.querySelector('.trow')?.dataset.id),r=id&&get.id(id);if(!r)return;
  ev.preventDefault();ev.stopPropagation();try{g.setPointerCapture(ev.pointerId);}catch(e){}
  /* the row stays put but fades; a pill lifts out above your finger; rings pull it in when you get close */
  const src=w.getBoundingClientRect(),hdr=110;
  w.classList.add('dragsrc');const gh=el('div',{class:'prghost2'},el('span',{class:'gdot'}),el('span',{class:'gt'},r.title),el('span',{class:'gh'},''));document.body.append(gh);
  card.classList.add('dragging');App.dragging=true;buzz(8);
  let hot=null,ly=ev.clientY,lx=ev.clientX,raf=0,gx=ev.clientX,gy=ev.clientY;
  const place=()=>{gh.style.transform=`translate3d(${gx}px,${gy}px,0) translate(-50%,-150%)`;};
  const rings=()=>[...card.querySelectorAll('.pring')].map(n=>{const b=n.getBoundingClientRect();return{n,x:b.left+b.width/2,y:b.top+b.height/2,r:b.width/2};});
  const pick=()=>{let best=null;card.querySelectorAll('.pslot').forEach(sl=>{const b=sl.getBoundingClientRect(),y=ly-30;if(y>=b.top-8&&y<=b.bottom+8)best=sl.querySelector('.pring');});return best;};
  const label=n=>{if(!n)return '';const i=+n.dataset.ring,l=t3Get(dk);return l[i]&&l[i].id!==r.id?`Replace #${i+1}`:`Make #${i+1}`;};
  const loop=()=>{if(!gh.isConnected)return;
    const top=hdr+70,bot=innerHeight-140;if(ly<top)scrollBy(0,-Math.min(16,(top-ly)/5+3));else if(ly>bot)scrollBy(0,Math.min(16,(ly-bot)/5+3));
    const h=pick();if(h!==hot){hot&&hot.classList.remove('hot');hot=h;if(h){h.classList.add('hot');buzz(5);}gh.classList.toggle('on',!!h);gh.querySelector('.gh').textContent=label(h);}
    raf=requestAnimationFrame(loop);};
  const mv=e=>{lx=e.clientX;ly=e.clientY;const hw=Math.min(gh.offsetWidth,240)/2+8;gx=Math.min(innerWidth-hw,Math.max(hw,e.clientX));gy=Math.max(hdr+40,e.clientY);place();};
  const end=()=>{cancelAnimationFrame(raf);removeEventListener('pointermove',mv,true);removeEventListener('pointerup',up,true);removeEventListener('pointercancel',cancel,true);card.classList.remove('dragging');};
  const finish=()=>{gh.remove();w.classList.remove('dragsrc');App.dragging=false;App._dragEnd=Date.now();};
  const up=()=>{end();const h=hot;hot&&hot.classList.remove('hot');
    if(h){const b=h.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;buzz(12);
      const a=motionOK()?gh.animate([{transform:gh.style.transform,opacity:1},{transform:`translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(.3)`,opacity:0}],{duration:MOT.base,easing:MOT.ease,fill:'forwards'}):null;
      const go=()=>{finish();const i=+h.dataset.ring,l=t3Get(dk).filter(q=>q.id!==r.id);if(i<l.length)l.splice(i,1,{id:r.id});else l.push({id:r.id});t3Set(dk,l);};a?a.onfinish=go:go();}
    else{const b=w.getBoundingClientRect();const a=motionOK()?gh.animate([{transform:gh.style.transform,opacity:1},{transform:`translate3d(${b.left+b.width/2}px,${b.top+b.height/2}px,0) translate(-50%,-50%) scale(.9)`,opacity:0}],{duration:MOT.base,easing:MOT.ease,fill:'forwards'}):null;a?a.onfinish=finish:finish();}};
  const cancel=()=>{end();hot&&hot.classList.remove('hot');finish();};
  mv(ev);if(motionOK())gh.animate([{opacity:0,scale:'.85'},{opacity:1,scale:'1'}],{duration:MOT.fast,easing:MOT.spring});
  addEventListener('pointermove',mv,true);addEventListener('pointerup',up,true);addEventListener('pointercancel',cancel,true);raf=requestAnimationFrame(loop);},true);}


/* ---------- one list (v166): life-area items as to-dos, overdue row, replan, focus sheet ---------- */
const AI_PRE=[['dprep','Health','Meal prep'],['dpe','Health','Meal prep'],['drev','Learning','Cards'],['dm','Health','Med'],['db','Finances','Bill'],['dc','Home','Chore'],['du','Home','Upkeep'],['dv','Home','Car'],['dx','Personal growth','Experiment'],['tr','Finances','Trial']];
function areaItems(dk){if(get.settings().areaDue===false)return[];let rows=[];try{rows=areaDueRows(dk);}catch(e){console.warn(e);return[];}
  /* overdue means the date has passed (not just due soon); the area is the life area, the type is the module */
  return rows.map(r=>{const p=AI_PRE.find(([x])=>String(r.id||'').startsWith(x));const sub=String(r.sub||''),mod=sub.split(' · ')[0];const late=/overdue|\bago\b|past due|past its date|missed/i.test(sub);
    const area=p?p[1]:(r.hub||mod);
    return Object.assign({},r,{area,kind:p?p[2]:(r.hub&&mod&&mod!==r.hub?mod:null),rid:p&&!['dprep','drev'].includes(p[0])?String(r.id).slice(p[0].length):null,late:late&&!r.done});});}
function areaTag(a){const hu=typeof areaHue==='function'?areaHue(a):null;return el('span',{class:'atag'},hu?el('i',{class:'adot',style:`--c:${hu}`}):el('span',{style:'display:grid',html:ic(areaIcon(a),IC.xs)}),a);}
/* v283 · one way to say late: days for two weeks, then weeks */
function lateWord(n){return n<=1?'1 day late':n<14?`${n} days late`:`${Math.round(n/7)} weeks late`;}
const lateWords=t=>String(t).replace(/(\d+) days? (late|ago)/i,(m,n)=>lateWord(+n));
function areaRow(r,slim){const sub=String(r.sub||'').replace(new RegExp('^'+(r.kind||'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*·\\s*','i'),'');const subT=lateWords((sub===r.kind?'':sub).replace(/(\d+ days?) overdue/i,'$1 late'));
  const meta=subT?el('span',{class:'meta'},...(/\blate\b|past due|past its date/i.test(subT)&&!/\bago\b/.test(subT)?[el('span',{class:'olate'},subT)]:[subT])):null;
  const row=el('div',{class:'trow tick-host'+(r.done?' done':''),'data-id':r.rid||''},
    r.tick?el('span',{class:'tick-hit'},r.tick):el('span',{class:'tick-hit aiopen','aria-hidden':'true',html:ic(areaIcon(r.area||''),IC.sm)}),
    el('button',{class:'t',onclick:r.go},el('span',{class:'tt'},r.title),slim&&r.sub?el('span',{class:'meta'},String(r.sub).replace(/(\d+ days?) overdue/i,'$1 late')):meta),
    !r.tick?el('span',{class:'aichev',html:ic('chevr',IC.sm)}):null);
  if(slim&&r.tick)r.tick.addEventListener('click',()=>{if(!r.done)foldAway(row.closest('.trow-wrap'),true);},true);
  if(r.rid&&!slim)row.append(dGrip());
  if(r.rid&&slim)draggable(row,{label:r.title,move:(x,y)=>{const wd=wkDayAt(x,y);wkDayHot(wd);ringHot(wd?null:ringAt(x,y));},drop:(x,y)=>{const wd=wkDayAt(x,y);wkDayHot(null);if(wd){ringHot(null);wkDayDrop(wd,get.id(r.rid));return;}const rg=ringAt(x,y);ringHot(null);if(rg)ringDrop(rg,r.rid,App.state.sel);}});
  /* swipe like your own to-dos: right to finish (when it can be ticked), left to open */
  const tb=r.tick&&(r.tick.matches&&r.tick.matches('button')?r.tick:r.tick.querySelector&&r.tick.querySelector('button'));
  const sw=r.done?row:swipeAct(row,{right:tb?{label:'Done',color:'var(--accent)',run:()=>{tb.click();setTimeout(()=>App.refresh(),420);}}:null,left:r.go?{label:'Open',color:'var(--ink-2)',run:()=>{r.go();}}:null});
  return el('div',{class:'trow-wrap aitem'+(r.rid?' dragrow':''),'data-id':r.rid||'','data-can':r.rid?'1':'0'},sw);}
function prToggle(e,dk){if(e.kind==='entry'){if(e.tick)e.tick.click();else if(e.go)e.go();setTimeout(()=>App.refresh(),e.tick?420:0);return;}toggleItem(e,dk);App.refresh();}
/* Replan overdue to-dos: quick choices for all of them, or one at a time below */
function replanSheet(tasks,dk,ex){ex=ex||{};const tk=todayK(),sat=(()=>{const d=today();const n=(6-d.getDay()+7)%7||7;return addK(tk,n);})(),mon=(()=>{const d=today();const n=(8-d.getDay())%7||7;return addK(tk,n);})();
  /* everything overdue becomes one selectable list: to-dos can move or be done; missed repeats, past deadlines and life-area items can be done */
  const lateTxt=d=>{const n=daysBetween(d,tk);return n===1?'1 day late':`${n} days late`;};
  const items=[
    ...tasks.map(t=>({key:t.id,title:t.title,d:t.date,sub:[lateTxt(t.date),t.area].filter(Boolean).join(' · '),move:true,rec:t,doneK:t.date})),
    ...(ex.missed||[]).map(e=>({key:'m'+e.rec.id,title:e.rec.title,d:e.occ,sub:`Missed · was due ${relDay(e.occ)}`,move:false,rec:e.rec,doneK:e.occ,skip:e.occ})),
    ...(ex.dueLate||[]).map(t=>({key:'d'+t.id,title:t.title,d:t.deadline,sub:`Deadline was ${relDay(t.deadline)}`,move:false,rec:t,doneK:t.date||tk})),
    ...(ex.area||[]).map(r=>({key:'a'+r.id,open:!r.tick,title:r.title,d:addK(tk,-(+((String(r.sub).match(/(\d+) days?/)||[])[1]||1))),sub:[String(r.sub||'').replace(/(\d+ days?) overdue/i,'$1 late').split(' · ').slice(-1)[0],r.area].filter(Boolean).join(' · '),move:false,area:r}))
  ].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
  if(!items.length)return;
  /* pick the action first (Replan or Mark complete); the list then lets you select only what that action can do */
  const canDo=x=>!x.open,canAct=(x,a)=>a==='replan'?x.move:canDo(x);
  let act=ex.act||(items.some(x=>x.move)?'replan':'done'),inst,mode='pick';
  const S2={replan:new Set(ex.only?[ex.only]:items.filter(x=>x.move).map(x=>x.key)),done:new Set(ex.only&&act==='done'?[ex.only]:[])};
  const sel=()=>S2[act],chosen=()=>items.filter(x=>sel().has(x.key)&&canAct(x,act));
  const finish=(msg,undo)=>{inst.close();App.refresh();toast(msg,undo);};
  const markDone=()=>{const l=chosen(),snap=l.filter(x=>x.rec).map(x=>[x.rec,JSON.stringify(x.rec.doneDates||{})]);
    l.forEach(x=>{if(x.area){const b=x.area.tick&&(x.area.tick.matches('button')?x.area.tick:x.area.tick.querySelector('button'));if(b)b.click();return;}const r=x.rec;r.doneDates=Object.assign({},r.doneDates||{});r.doneDates[x.doneK]=Date.now();put(r,{silent:true});});
    finish(l.length>1?`${l.length} completed`:`${l[0].title} completed`,snap.length?()=>{snap.forEach(([r,dd])=>{r.doneDates=JSON.parse(dd);put(r,{silent:true});});App.refresh();}:null);};
  const moveTo=v=>{if(v==='drop'){const mv=chosen(),cs=mv.map(x=>clone(x.rec));mv.forEach(x=>{x.rec.archived=true;x.rec.archivedAt=Date.now();put(x.rec,{silent:true});});finish(mv.length===1?`${mv[0].title} dropped`:`${mv.length} dropped`,()=>{cs.forEach(c=>put(c,{silent:true}));App.refresh();});return;}const mv=chosen(),before=mv.map(x=>[x.rec,x.rec.date]);
    mv.forEach((x,i)=>{const t=x.rec;t.date=v==='spread'?addK(tk,1+Math.floor(i/2)):v;t.moves=(t.moves||0)+1;put(t,{silent:true});});
    finish(mv.length===1?`${mv[0].title} replanned`:`${mv.length} replanned`,()=>{before.forEach(([t,d])=>{t.date=d;put(t,{silent:true});});App.refresh();});};
  const draw=b=>{b.replaceChildren();const l=chosen(),n=l.length;
    if(mode==='move'){
      const opts=[[tk,'Today','Back on today’s list'],[addK(tk,1),'Tomorrow',relDay(addK(tk,1))],[sat,'This weekend',relDay(sat)],[mon,'Next week',relDay(mon)],...(n>1?[['spread','Spread out','2 a day from tomorrow']]:[]),[null,'Someday','No date, in Anytime'],['drop','Drop','Archive, out of the way']];
      b.append(el('button',{class:'rpback',onclick:()=>{mode='pick';draw(b);}},el('span',{style:'display:grid',html:ic('chevl',IC.sm)}),`Replan ${n} ${n===1?'to-do':'to-dos'}`),
        el('div',{class:'rpgrid'},opts.map(([v,t1,t2])=>el('button',{class:'rpopt'+(v===null?' quiet':''),onclick:()=>moveTo(v)},el('b',{},t1),el('span',{},t2))),
          el('button',{class:'rpopt wide',onclick:()=>{const ctx=formCtx(()=>{});const ps=openSheet({title:'Move to',left:{label:'Cancel'},build:bd=>bd.append(ctx.calendar(null,dk=>{ps.close();moveTo(dk);},{minK:tk}))});}},el('b',{},'Pick a date'),el('span',{},'Opens the calendar'))));
      return;}
    const pickable=items.filter(x=>canAct(x,act)),all=pickable.length&&pickable.every(x=>sel().has(x.key));
    const seg=el('div',{class:'rpseg',role:'tablist'},[['replan','Replan'],['done','Mark complete']].map(([k,t])=>el('button',{class:act===k?'on':'',role:'tab','aria-selected':String(act===k),disabled:k==='replan'&&!items.some(x=>x.move)?'':null,onclick:()=>{if(act===k)return;act=k;draw(b);}},t)));
    const hint=act==='replan'&&items.some(x=>!x.move)?el('p',{class:'rpnote2'},'Grayed items follow their own schedule, so they can’t be replanned. Switch to Mark complete to finish them.'):null;
    const allToday=act==='replan'&&items.filter(x=>x.move).length>1?Button(`Move all ${items.filter(x=>x.move).length} to today`,{variant:'secondary',full:true,onclick:()=>{items.filter(x=>x.move).forEach(x=>S2.replan.add(x.key));act='replan';moveTo(tk);}}):null;
    b.append(...[seg,allToday,el('div',{class:'rpbar'},Caption(sel().size&&n?`${n} selected`:act==='replan'?'Pick to-dos to replan':'Pick what you finished',{as:'span'}),pickable.length?Button(all?'Clear':'Select all',{variant:'link',size:'sm',onclick:()=>{if(all)sel().clear();else pickable.forEach(x=>sel().add(x.key));draw(b);}}):null),
      el('div',{class:'list rplist'},items.map(x=>{const ok=canAct(x,act),on=ok&&sel().has(x.key);
        if(x.open)return el('button',{class:'rprow nomove op',onclick:()=>{inst.close();setTimeout(()=>x.area.go&&x.area.go(),260);}},el('span',{class:'rpck op',html:ic('chevr',IC.xs)}),el('span',{class:'grow'},el('span',{class:'tt'},x.title),el('small',{},x.sub)));
        return el('button',{class:'rprow'+(on?' on':'')+(ok?'':' nomove'),disabled:ok?null:'','aria-pressed':ok?String(on):null,onclick:()=>{if(!ok)return;sel().has(x.key)?sel().delete(x.key):sel().add(x.key);draw(b);}},
          el('span',{class:'rpck',html:on?ic('check',IC.xs):''}),el('span',{class:'grow'},el('span',{class:'tt'},x.title),el('small',{},x.sub)));})),
      el('div',{class:'rpacts'},hint,act==='replan'
        ?el('button',{class:'rpmove',disabled:n?null:'',onclick:()=>{mode='move';draw(b);}},n?`Replan ${n} ${n===1?'task':'tasks'}`:'Replan')
        :el('button',{class:'rpmove',disabled:n?null:'',onclick:markDone},el('span',{style:'display:grid',html:ic('check',IC.sm)}),n?`Mark ${n} complete`:'Mark complete'))].filter(Boolean));};
  inst=openSheet({title:items.length>1?`${items.length} overdue`:items[0].title,left:{label:'Cancel'},right:{label:'See all',onclick:()=>{inst.close();const S=App.state;S.taskF=new Set(['overdue']);S.taskTab='all';setTimeout(()=>App.go('tasks'),200);}},build:b=>draw(b)});}
/* Focus: a sheet that slides up with the next priority, an editable timer (25 min), switch, pause, done */
function prFocusSheet(dk){let curId=null,mins=25,tm=null,picking=false;
  const es=()=>t3Get(dk).map(x=>t3Entry(x,dk)).filter(e=>e&&!e.done);
  {const fr=frNow();const l=es();curId=fr&&l.some(e=>e.id===fr.id)?fr.id:(l[0]||{}).id;}
  if(!curId)return;
  const scrim=el('div',{class:'fvscrim'}),box=el('div',{class:'fvsheet',role:'dialog','aria-modal':'true','aria-label':'Focus'});document.body.append(scrim,box);
  const close=()=>{clearInterval(tm);box.classList.remove('on');scrim.classList.remove('on');setTimeout(()=>{box.remove();scrim.remove();},450);App.refresh();};
  scrim.onclick=close;
  const run=()=>{const fr=frNow();return fr&&fr.id===curId?fr:null;};
  const R=78,C=2*Math.PI*R,num=id=>t3Get(dk).findIndex(q=>q.id===id)+1;
  const draw=()=>{const l=es(),e=l.find(x=>x.id===curId)||(get.id(curId)&&t3Entry({id:curId},dk));if(!e){close();return;}const fr=run();
    const secs=fr?frSecs(fr):0,plan=fr?fr.plan:mins,left=Math.max(0,plan*60-secs),p=fr?left/(plan*60):1,others=l.filter(x=>x.id!==curId);
    const head=el('button',{class:'fvtitle'+(others.length?' can':''),'aria-expanded':String(picking),onclick:()=>{if(!others.length)return;picking=!picking;draw();}},
      el('i',{},String(num(e.id)||'')),el('span',{},e.title),others.length?el('b',{html:ic('chevd',IC.sm)}):null);
    const body=picking?el('div',{class:'fvlist'},others.map(x=>el('button',{onclick:()=>{curId=x.id;picking=false;draw();}},el('i',{},String(num(x.id))),el('span',{},x.title),frNow()&&frNow().id===x.id?el('small',{},'running'):null)))
      :el('div',{class:'fvclock'},
        el('div',{class:'fvring',html:`<svg width="176" height="176" viewBox="0 0 176 176" aria-hidden="true"><circle cx="88" cy="88" r="${R}" fill="none" stroke="var(--line)" stroke-width="6"/><circle id="fv-arc" cx="88" cy="88" r="${R}" fill="none" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-p)}" style="transition:stroke-dashoffset 1s linear"/></svg>`},
          el('b',{id:'fv-t',class:'tnum'},fmtClock(left)),el('small',{},fr?(fr.pausedAt?'paused':'left'):'minutes')),
        fr?null:el('div',{class:'fvstep'},
          el('button',{'aria-label':'5 minutes less',disabled:mins<=5?'':null,onclick:()=>{mins=Math.max(5,mins-5);draw();},html:ic('minus',IC.sm)}),
          el('button',{'aria-label':'5 minutes more',disabled:mins>=180?'':null,onclick:()=>{mins=Math.min(180,mins+5);draw();},html:ic('plus',IC.sm)})));
    box.replaceChildren(...[el('div',{class:'grab','aria-hidden':'true'}),
      el('div',{class:'fvtop'},el('button',{class:'fvx',onclick:close},'Close'),el('span',{class:'fvk'},fr?(fr.pausedAt?'Paused':'Focusing'):'Focus')),
      head,body,
      picking?null:el('button',{class:'fvgo',onclick:()=>{const fr2=run();if(fr2){pauseFocus();draw();return;}
          if(frNow())finishFocus({quiet:true});const t=e.kind==='task'?e.rec:null;setSettings({focusRun:{mod:null,id:e.id,title:e.title,area:t?areaOfTask(t):null,start:Date.now(),plan:mins,paused:0,pausedAt:null,buzzed:false}});draw();}},
        fr?(fr.pausedAt?'Resume':'Pause'):`Start ${mins} min`),
      picking?null:el('button',{class:'fvdone',onclick:()=>{const fr2=run();if(fr2&&e.kind==='task'){finishFocus({done:true,quiet:true});}else{if(fr2)finishFocus({quiet:true});prToggle(e,dk);}
          setTimeout(()=>{const l2=es().filter(x=>x.id!==e.id);if(l2.length){curId=l2[0].id;draw();toast(`${e.title} done · next up`);}else{close();}},450);}},el('span',{html:ic('check',IC.sm)}),'Mark done')].filter(Boolean));};
  draw();requestAnimationFrame(()=>{box.classList.add('on');scrim.classList.add('on');});
  tm=setInterval(()=>{const fr=run(),t=$('#fv-t');if(!fr||!t)return;const left=Math.max(0,fr.plan*60-frSecs(fr));t.textContent=fmtClock(left);const a=$('#fv-arc');if(a)a.setAttribute('stroke-dashoffset',String(C*(1-left/(fr.plan*60))));},1000);
  /* swipe down to close */
  let y0=null,dy=0;box.addEventListener('pointerdown',ev=>{if(ev.target.closest('button,input,label'))return;y0=ev.clientY;dy=0;box.classList.add('drag');});
  box.addEventListener('pointermove',ev=>{if(y0==null)return;dy=Math.max(0,ev.clientY-y0);box.style.transform=`translateY(${dy}px)`;});
  const end=()=>{if(y0==null)return;y0=null;box.classList.remove('drag');box.style.transform='';if(dy>100)close();};box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);}

/* every habit gets an icon: its own, else one that fits its name, else its area's */
/* every habit gets an icon from the same set you can pick in New habit: its own, else one that fits its name, else one for its area */
const HAB_KW=[[/no phone|no screens?|screen time|phone.?free/i,'phoneoff'],[/meditat|mindful|breath/i,'lotus'],[/water|hydrat/i,'glass'],[/spanish|french|italian|german|japanese|language|duolingo/i,'chat'],[/stretch|yoga|mobility/i,'stretch'],[/journal/i,'notebook'],[/vitamin|pill|meds|medic|supplement/i,'pill'],[/\bwalk|steps\b/i,'walk'],[/\bdog\b|\bcat\b|\bpet/i,'paw'],[/sleep|bed|night|no phone|screen|pm\b/i,'moon'],[/water|hydrat/i,'drop'],[/read|book|pages|study|spanish|french|language|duolingo|learn/i,'book'],[/workout|gym|lift|push|pull|legs|weights|run|bike|swim|yoga|stretch|walk|steps|cardio/i,'dumbbell'],[/journal|write|writing|pages/i,'pencil'],[/friend|family|date night|kids/i,'users'],[/guitar|piano|music|sing/i,'music'],[/meal|cook|eat|veg|lunch|breakfast/i,'meal'],[/coffee|tea/i,'coffee'],[/meditat|breath|mindful|pray|gratitude|outside|garden|plant/i,'leaf'],[/call|text mom|text dad|phone/i,'phone'],[/dog|cat|pet|clean|tidy|dishes|laundry|home/i,'home'],[/save|budget|spend|pay/i,'pay'],[/work|email|inbox/i,'brief']];
const HAB_AREA={Health:'heart',Learning:'book','Personal growth':'leaf',Relationships:'users',Pets:'home',Recreation:'music',Career:'brief',Finances:'pay',Home:'home',Travel:'plane',Community:'users'};
function habGlyph(h){const g=x=>glyph(x,24,1.9);if(h.icon&&h.icon!=='habit'&&GL[h.icon])return g(h.icon);const k2=HAB_KW.find(([r])=>r.test(h.title||''));if(k2)return g(k2[1]);return g(HAB_AREA[h.area]||'focus');}

/* a ticked row in the Today card: the tick fills, the title fades, then the row folds shut before it moves to Done */
function foldAway(w,on){if(!w||!motionOK())return;/* v369 · the check draws first, then the row eases down and settles away */w.classList.add('settling');setTimeout(()=>{if(!w.isConnected)return;const h=w.offsetHeight;w.style.height=h+'px';w.style.overflow='hidden';w.getBoundingClientRect();w.style.transition='height var(--dur-base) var(--ease),opacity var(--dur-base) ease,transform var(--dur-base) var(--ease)';w.style.height='0px';w.style.opacity='0';w.style.transform='translateY(6px)';},240);}

/* habit ring updates in place: the ring fills and the icon swaps to a check, with no re-render */
function habDotSet(b,h,dk,on){b.classList.toggle('done',on);{const t=rwStreakTag(h,dk),s0=b.querySelector('.hstk');if(s0&&t)s0.textContent=t;else if(s0)s0.remove();else if(t){const ft=b.querySelector('.fhabt');if(ft&&!ft.querySelector('.hcnt'))ft.append(el('span',{class:'hstk tnum'},t));}}b.setAttribute('aria-pressed',String(on));const old=b.querySelector('.hring');if(!old)return;const c=h.color?colorHex(h.color):null;const nr=habRing(on?1:habProg(h,dk),on?ic('check',IC.md):habGlyph(h),c);old.replaceWith(nr);if(motionOK())nr.animate([{transform:'scale(1.1)'},{transform:'scale(1.25)'}],{duration:MOT.base,easing:MOT.spring});}

/* v228 · loading Today paints the Stack's own card outlines (Top 3, To-do, Habits, Coming up), so nothing jumps when data lands */
function todaySkeleton(){const bar=(w,h=12)=>el('div',{class:'skel',style:`height:${h}px;width:${w}`}),
  line=w=>el('div',{class:'sk-row'},el('span',{class:'sk-tick'}),bar(w)),
  card=(lab,rows)=>Card({cls:'sk-card','aria-hidden':'true'},bar('28%',10),...rows);
  return[el('span',{class:'sr-only',role:'status'},'Loading your day'),
    card('Top 3',[line('64%'),line('48%')]),
    card('To-do',[line('70%'),line('52%'),line('60%')]),
    el('div',{class:'sk-habits','aria-hidden':'true'},[0,1,2,3].map(()=>el('div',{class:'sk-hab'},el('span',{class:'sk-ring'}),bar('70%',10)))),
    card('Coming up',[line('58%'),line('44%')])];}

/* v229 · Calendar, Studio and More load the same way as Today: their own outlines, then your data fades in once */
function tabSkeleton(kind){const bar=(w,h=12,x='')=>el('div',{class:'skel',style:`height:${h}px;width:${w};${x}`});
  const page=el('div',{class:'page','aria-busy':'true'},el('span',{class:'sr-only',role:'status'},'Loading'));
  const title={calendar:'Calendar',studio:'Studio',more:'More'}[kind];
  page.append(el('div',{class:'pghead'},el('h1',{class:'pgtitle'},title)));
  if(kind==='calendar'){page.append(el('div',{class:'sk-seg'},bar('100%',38,'border-radius:12px')),
    Card({cls:'sk-card'},bar('30%',14),el('div',{class:'sk-grid'},Array.from({length:35},()=>el('span',{class:'sk-dot'})))));}
  else if(kind==='studio'){page.append(el('div',{class:'sk-habits'},[0,1,2].map(()=>el('div',{class:'sk-hab',style:'width:150px;height:84px'},bar('70%',10),bar('45%',10)))),
    ...[0,1,2,3].map(()=>Card({cls:'sk-card'},bar('24%',10),el('div',{class:'sk-row'},el('span',{class:'sk-tick'}),bar('62%')))));}
  else{page.append(bar('100%',46,'border-radius:12px'),el('div',{class:'sk-pins'},[0,1,2,3].map(()=>el('span',{class:'sk-ring',style:'width:var(--size-52);height:var(--size-52);border-width:0;background:var(--line-2)'}))),
    Card({cls:'sk-card'},...[0,1,2,3].map(()=>el('div',{class:'sk-row'},el('span',{class:'sk-tick',style:'border-radius:var(--r-row)'}),bar('50%')))));}
  return page;}

/* v339 · Today header icons you choose, a pinned note, quiet weekends */
const HD_ICONS=[['rewards','Day ring'],['inbox','Inbox'],['search','Search'],['done','What you’ve done'],['focus','Tasks']];
const hdIconsOf=s=>Array.isArray(s.hdIcons)?s.hdIcons.filter(id=>HD_ICONS.some(h=>h[0]===id)).slice(0,2):['rewards','inbox'];
const quietAreas=()=>{const s=get.settings();if(Array.isArray(s.quietAreas))return s.quietAreas;return(s.areas||[]).filter(a=>/work|job|office/i.test(typeof a==='string'?a:(a.name||a.id||''))).map(a=>typeof a==='string'?a:(a.id||a.name));};
const quietWkd=dk=>{const s=get.settings();if(!s.quietWkd)return false;const d=fromK(dk).getDay();return d===0||d===6;};
function noteCard(n){return el('section',{class:'card notecard','data-tk':'note'},el('div',{class:'bl'},el('span',{class:'lbl'},'Pinned note'),IconButton('Unpin note',{html:ic('x',IC.sm),cls:'notex',onclick:e=>{e.stopPropagation();const was=get.settings().todayNote;setSettings({todayNote:null});toast('Note unpinned',()=>setSettings({todayNote:was}));}})),el('button',{class:'notebody',onclick:()=>noteSheet()},n.t));}
function noteSheet(){const cur=get.settings().todayNote||{},D={t:cur.t||'',until:cur.until||''};askFields({title:cur.t?'Pinned note':'Pin a note',D,req:true,fields:[F('t','Note','area',{ph:'A reminder, a quote, a word for the day'}),F('until','Keep it until','date',{blank:true,hint:'Leave empty to keep it until you unpin it'})],save:v=>{const t=String(v.t||'').trim();setSettings({todayNote:t?{t,until:v.until||null}:null});}});}

/* v363 · overlaps: one row that says what clashes and fixes it */
function clashRow(c,sched){const L=sched.filter(f=>f.kind!=='task'&&f.kind!=='habit'&&f.time<c.b.time+(c.b.dur||30)+60&&f.time+(f.dur||30)>c.b.time-60);const n=Math.max(2,L.filter(f=>L.some(g=>g!==f&&g.time<f.time+(f.dur||30)&&f.time<g.time+(g.dur||30))).length);
  return el('div',{class:'upclash',role:'status'},el('span',{class:'grow'},el('b',{},`${n} things overlap around ${fmtT(c.b.time)}`),el('small',{},c.fix!=null?`Move ${c.a.title} to ${fmtT(c.fix)} and everything fits`:`${c.a.title} and ${c.b.title}`)),
    c.fix!=null?Button('Fix',{variant:'secondary',size:'sm',onclick:()=>{const r=c.a.rec,k2=c.a.kind==='block'?'start':'time',old=r[k2];r[k2]=c.fix;put(r);buzz(10);toast(`${c.a.title} moved to ${fmtT(c.fix)}`,()=>{r[k2]=old;put(r);App.refresh();},'Undo',{force:true});App.refresh();}}):Button('Open',{variant:'secondary',size:'sm',onclick:()=>smClashFix(c)}),
    Button('Skip',{variant:'link',size:'sm',onclick:()=>{setSettings({smClashNo:c.key});App.refresh();}}));}
/* v363 · Noticed and Also today in one card: the best three, the rest behind “more” */
function sugCard(notice,also,dk){const items=[...(notice?[el('div',{class:'ncard sugn'},...notice.querySelectorAll(':scope > .nrow'))]:[]),...also];if(!items.length)return null;
  const S=App.state;S._sugOpen=S._sugOpen||{};const lv=get.settings().sugLevel||'bal',cap=lv==='few'?2:3,open=lv==='few'?false:lv==='all'?S._sugOpen[dk]!==false:!!S._sugOpen[dk],shown=open?items:items.slice(0,cap),more=lv==='few'?0:items.length-shown.length;
  const nAll=notice?learnAll().filter(x=>x.act&&x.act.length).length:0;
  return el('section',{class:'card sugcard','data-fold':'also'},el('div',{class:'bl'},el('span',{class:'lbl'},'Suggestions'),nAll>1?Button(`Noticed ${nAll}`,{variant:'link',size:'sm',onclick:()=>App.go('noticed')}):null),
    el('div',{class:'suglist'},shown),more>0||open&&items.length>cap?Button(open?'Show fewer':`${more} more`,{variant:'link',size:'sm',cls:'sugmore',onclick:()=>{S._sugOpen[dk]=!open;App.refresh();}}):null);}
/* v363 · a slim row of section chips under the header that jumps down a long Today */
function jumpBar(page){if(get.settings().todayJump===false)return null;const names={tasks:'Tasks',habits:'Habits',sched:'Schedule',also:'Suggestions'};
  const T=[...page.querySelectorAll(':scope > section.card[data-tk], :scope > .card[data-fold]')].map(c=>{const id=c.dataset.tk||c.dataset.fold;let n=names[id];if(!n){const l=c.querySelector(':scope > .bl .lbl, :scope > .bl b, :scope > .bl');n=l&&l.firstChild&&String(l.firstChild.textContent||'').trim().slice(0,18);}if(id==='tasks'&&c.querySelector('.t3'))n='Priorities';return n?{n,c}:null;}).filter(Boolean);
  if(T.length<3)return null;
  /* v383 · the fade lives on an inner track, so the bar itself stays solid edge to edge */
  return el('nav',{class:'jumpbar','aria-label':'Jump to a section'},el('div',{class:'jtrack'},T.map(({n,c})=>el('button',{class:'jchip',onclick:()=>{const top=c.getBoundingClientRect().top+scrollY-110;scrollTo({top,behavior:motionOK()?'smooth':'auto'});buzz(4);}},n))));}
/* v383 · a long weekday plus the header icons can run into each other: shorten to “Wed”, then step the size down */
function fitHdDate(btn){requestAnimationFrame(()=>{if(!btn.isConnected)return;const sp=btn.querySelector('span');if(!sp)return;const over=()=>sp.scrollWidth>sp.clientWidth+1;if(over())sp.textContent=sp.textContent.replace(/^([A-Za-z]{3})[A-Za-z]+,/,'$1,');if(over())btn.classList.add('fit');});}
