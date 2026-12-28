/* ---------- v408 · check-ins ----------
   Nights (Sunday to Thursday): how was today, then up to three lines. Fridays: one win and Monday's first task.
   Sundays: one card that gets longer when it needs to. Week, then the last Sunday of a month adds habits and health,
   and the last Sunday of a quarter adds goals. Planning the week is always the last step.
   Missed ones disappear. Moods and lines live in the day's `daylog`, wins in Career, Sundays as ordinary reviews. */
const CK_FROM='2027-01-03';/* the first Sunday reset; nights start the day after, with the wind-down */
const ckS=()=>Object.assign({on:true,from:CK_FROM,night:1360,nights:[6,0,1,2,3],fri:false,friAt:1005,sun:1020,rem:true,more:false},get.settings().ck||{});
const ckSet=p=>setSettings({ck:Object.assign({},get.settings().ck||{},p)});
const ckLive=dk=>{const c=ckS();return c.on!==false&&dk>=c.from;};
const CK_MOOD={Great:'var(--sage-600)',Good:'var(--sage-400)',Okay:'var(--mood-3)',Low:'var(--mood-2)',Rough:'var(--mood-1)'};
const CK_WORD={Great:'A great day',Good:'A good day',Okay:'An okay day',Low:'A low day',Rough:'A rough day'};
const CK_LINES=[['g','A good thing'],['h','A hard thing'],['a','Something to look forward to']];
/* after midnight the night check-in still belongs to the day that just ended */
const ckNightK=()=>nowMin()<180?addK(todayK(),-1):todayK();
const ckIsNight=dk=>ckLive(dk)&&dk!==CK_FROM&&ckS().nights.includes(monIdx(fromK(dk)));
const ckNextQ=dk=>{const d=fromK(dk);return k(new Date(d.getFullYear(),Math.floor(d.getMonth()/3)*3+6,0));};
/* which Sunday is this: an ordinary week, the last of a month, or the last of a quarter */
function ckSunKind(dk){if(fromK(dk).getDay()!==0)return null;const n=addK(dk,7);if(n.slice(0,7)===dk.slice(0,7))return 'week';return (+dk.slice(5,7))%3===0?'quarter':'month';}
function ckWeek(dk){const d=fromK(dk),ws=weekStartOf(d),late=daysBetween(k(ws),dk)>=RV_CUT,a=k(late?ws:addD(ws,-7));return{a,b:addK(a,6),pw:addK(a,7)};}
const ckSunDone=dk=>!!trDay(dk).sunAt||rvCovered(ckWeek(dk).a);
/* what's due right now: {k:'night'|'friday'|'week'|'month'|'quarter', dk} */
function ckDue(){const c=ckS(),tk=todayK(),m=nowMin(),nk=ckNightK(),late=m>=c.night||m<180;
  if(late&&ckIsNight(nk)&&!trDay(nk).mood)return{k:'night',dk:nk};
  if(!ckLive(tk))return null;
  if(c.fri&&fromK(tk).getDay()===5&&m>=c.friAt&&!trDay(tk).friAt)return{k:'friday',dk:tk};
  const s=ckSunKind(tk);if(s&&m>=c.sun&&!ckSunDone(tk))return{k:s,dk:tk};return null;}
const CK_CARD={friday:['Friday check-in','3 min','Close out the week','One win, then Monday’s first task.'],week:['Sunday reset','10 min','Look back, then plan the week','Your week is already filled in. You just read it and choose.'],month:['Month-end check-in','15 min',null,'Your Sunday reset, plus a quick look at each habit and your health.'],quarter:['Quarter-end check-in','25 min',null,'Goals first, then your habits and health, then your week.']};
const ckTitle=(kd,dk)=>kd==='month'?`How did ${MONL[fromK(dk).getMonth()]} go?`:kd==='quarter'?{3:'Three months in',6:'Halfway through the year',9:'Nine months in',12:'The whole year'}[+dk.slice(5,7)]:CK_CARD[kd][2];
const ckMoods=(on,fn)=>el('div',{class:'cichips circ'},ciDecorate('Mood',MOODS5.slice().reverse().map(v=>trChip(v,on===v,()=>fn(v)))));
const ckFace=(m,cls='')=>el('span',{class:'ckf '+cls+(m?'':' none'),role:'img','aria-label':m||'No check-in',style:m?`--c:${CK_MOOD[m]}`:null,'data-m':m||null,html:m?`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${CI_ICONS.mood[m].replace(/<circle[^>]*>/,'')}</svg>`:''});
function ckOpen(kd,dk=todayK(),step=0){const S=App.state;S.ck=ckDraft(kd,dk);if(step)S.ck.s=step;App.go('checkin',{k:kd,dk});}

/* ---- Today ---- */
function ckCard(tk){if(!ckLive(tk)&&!ckIsNight(ckNightK()))return null;const D=ckDue();
  if(D&&D.k==='night')return el('section',{class:'card cicard ckcard'},el('div',{class:'ckhd'},el('span',{class:'lbl',role:'heading','aria-level':'2'},'Nightly check-in'),el('small',{},'1 min')),el('h2',{},'How was today?'),ckMoods(null,v=>{trSet(D.dk,{mood:v,nightAt:Date.now()});ckOpen('night',D.dk,1);}),Caption('One tap counts. Three lines come next if you feel like it.',{as:'p'}));
  if(D)return el('section',{class:'card cicard ckcard'},el('div',{class:'ckhd'},el('span',{class:'lbl',role:'heading','aria-level':'2'},CK_CARD[D.k][0]),el('small',{},CK_CARD[D.k][1])),el('h2',{},ckTitle(D.k,D.dk)),el('p',{class:'muted'},CK_CARD[D.k][3]),Button(ckHasDraft(D.k,D.dk)?'Pick up where you left off':'Start',{variant:'primary',onclick:()=>ckOpen(D.k,D.dk)}));
  const nk=ckNightK(),d=trDay(nk);if(d.mood&&(nowMin()>=ckS().night||nowMin()<180||(nk===tk&&d.nightAt)))return el('section',{class:'card cicard ckdone'},el('button',{onclick:()=>ckOpen('night',nk)},ckFace(d.mood,'big'),el('span',{class:'grow'},el('b',{},'Checked in'),el('small',{},`${CK_WORD[d.mood]}. Tap to change it.`)),el('span',{class:'chev',html:ic('chevr',IC.sm)})));
  return null;}
{const c0=ciCard;ciCard=function(dk){if(!ckLive(todayK()))return c0.apply(this,arguments);if(dk!==todayK()||get.settings().trkCard===false)return null;let c=null;try{c=ckCard(dk);}catch(e){console.warn(e);}return c||(ckS().more?c0.apply(this,arguments):null);};}

/* ---- the flow: one question per screen ---- */
const ckDK=(kd,dk)=>`lo-ck-${kd}-${dk}`;
const ckHasDraft=(kd,dk)=>{try{const d=JSON.parse(localStorage.getItem(ckDK(kd,dk))||'null');return !!(d&&d.touched);}catch(e){return false;}};
function ckDraft(kd,dk){const S=App.state;if(S.ck&&S.ck.k===kd&&S.ck.dk===dk)return S.ck;let d=null;try{d=JSON.parse(localStorage.getItem(ckDK(kd,dk))||'null');}catch(e){}if(d&&d.k===kd&&d.dk===dk)return d;
  const L=trDay(dk),w=ckWeek(dk),o=get.id('wkset-'+w.pw);return{k:kd,dk,s:0,lines:Object.assign({g:'',h:'',a:''},L.lines||{}),win:L.win||'',mon:null,monT:'',hab:{},goal:{},health:Object.assign({},L.health||{}),three:o&&(o.three||[]).length?[0,1,2].map(i=>({t:o.three[i]?rvRef(o.three[i]).t:'',key:o.three[i]?o.three[i].key:null})):[0,1,2].map(()=>({t:'',key:null}))};}
const ckKeep=(D,touch=true)=>{if(touch)D.touched=true;try{localStorage.setItem(ckDK(D.k,D.dk),JSON.stringify(D));}catch(e){}};
const ckArea=(id,label,val,on,ph='')=>el('label',{class:'ckta',for:id},el('span',{},label),el('textarea',{id,rows:2,placeholder:ph,oninput:e=>on(e.target.value)},val||''));
const ckRows=L=>Card({as:'div',cls:'ckrows'},L.map(([a,b])=>el('div',{},el('b',{},a),el('span',{},b))));
const ckNote=(...x)=>el('div',{class:'cknote'},...x);
const ckSeg=(L,on,fn,label)=>el('div',{class:'ckseg',role:'group','aria-label':label},L.map(([v,l])=>el('button',{class:on===v?'on':'','aria-pressed':String(on===v),onclick:()=>{buzz(6);fn(v);}},l)));
const ckNight=(a,b)=>{const out=[];for(let d=a;d<=b;d=addK(d,1))if(ckIsNight(d))out.push(d);return out;};
const ckGood=L=>L.filter(d=>['Good','Great'].includes(trDay(d).mood)).length;
const ckNum=n=>['no','one','two','three','four','five','six','seven'][n]||String(n);

/* habits over a stretch: how many times, against how many were planned */
function ckHabStats(a,b){return get.all('habit').filter(h=>!h.paused&&!h.archived&&!h.everyN).map(h=>{const wk=habitWeekly(h),per=wk?(+h.target||1):h.days.length,st=habStart(h),from=st>a?st:a;let got=0,due=0,n=0;for(let d=from;d<=b;d=addK(d,1)){n++;if(habitDone(h,d))got++;if(!wk&&h.days.includes(monIdx(fromK(d))))due++;}if(wk)due=Math.max(n?1:0,Math.round(n/7*per));return{h,wk,per,got,due,n};}).filter(x=>x.n>0);}
const ckEaseTo=x=>x.per>1?x.per-1:null;
const ckTimes=n=>`${n} day${n===1?'':'s'} a week`;
function ckHabCard(D,x,re){const h=x.h,c=D.hab[h.id]||{},ready=growReady(h),set=v=>{D.hab[h.id]=c.c===v?undefined:Object.assign({c:v,n:x.per,next:h.nextV||'',after:''},v===c.c?{}:{});ckKeep(D);re();},ez=ckEaseTo(x),upd=p=>{Object.assign(D.hab[h.id],p);ckKeep(D);};
  return Card({as:'div',cls:'ckhab'},el('div',{class:'ckhabt'},el('span',{class:'grow'},el('b',{},h.title),el('small',{},`${x.got} of ${x.due} ${x.due===1?'time':'times'}`)),ready?el('span',{class:'rvtag on'},'Ready'):null),
    ckSeg([['keep','Keep'],['ease',ez?'Ease':'Pause'],['up','Move up']],c.c,set,h.title),
    c.c==='ease'?el('p',{class:'small'},ez?`${ckTimes(ez)} instead of ${x.per}.`:'It rests until you bring it back.'):null,
    c.c==='up'?el('div',{class:'ckup'},h.nextV?el('p',{class:'small'},el('b',{},'Next: '),h.nextV):ckArea('f-ck-nx-'+h.id,'What’s the next version?',c.next,v=>upd({next:v}),'A small step up'),el('div',{class:'ckday'},el('span',{},'Days a week'),stepper(c.n,1,7,1,v=>{upd({n:v});re();})),ckArea('f-ck-af-'+h.id,'And after that? (optional)',c.after,v=>upd({after:v}))):null);}
/* goals: what was due by now, and what slipped */
function ckGoalStats(dk){const q=k(new Date(fromK(dk).getFullYear(),Math.floor(fromK(dk).getMonth()/3)*3,1)),end=ckNextQ(addK(q,-5));return rvGoals().map(g=>{const S=(g.steps||[]).filter(s=>s.date&&s.date<=end),due=S.filter(s=>s.date>=q||!s.d),late=due.filter(s=>!s.d&&s.date<=dk),done=due.filter(s=>s.d);return{g,due,late,done};}).filter(x=>x.due.length).sort((x,y)=>y.late.length-x.late.length);}
function ckComing(dk){const t=get.all('task').filter(t=>isOpenTask(t)&&t.area==='Health'&&t.date&&t.date>dk&&t.date<=addK(dk,62)&&(!t.repeat||t.repeat.type==='never')).sort((x,y)=>x.date<y.date?-1:1)[0];return t?`Coming up: ${t.title}, ${relDay(t.date)}.`:null;}
/* the week's fixed points, so the plan starts from what's already on */
function ckFixed(pw){const by={};for(let i=0;i<7;i++){const d=addK(pw,i);dayItems(d).timed.filter(e=>(e.kind==='block'||e.kind==='gcal'||e.kind==='habit')&&e.time!=null).forEach(e=>{const x=by[e.title]=by[e.title]||{t:e.title,d:[],m:e.time};if(!x.d.includes(d))x.d.push(d);});}
  const L=Object.values(by).sort((x,y)=>y.d.length-x.d.length).slice(0,5).map(x=>[x.t,`${x.d.length>=5?`${x.d.length} days`:x.d.map(d=>rvDow(d).slice(0,3)).join(', ')}, ${fmtT(x.m)}`]);
  const B=[];try{for(let i=0;i<7;i++){const n=fromK(addK(pw,i)).getDate();ofType('Finances','bills','').forEach(b=>{if(+b.f.day===n)B.push(b.f.what);});}}catch(e){}if(B.length)L.push(['Bills due',B.slice(0,3).join(', ')+(B.length>3?` and ${B.length-3} more`:'')]);return L;}
function ckNextWork(dk){let d=addK(dk,1);while([0,6].includes(fromK(d).getDay()))d=addK(d,1);return d;}
function ckOpenWork(dk){const a=addK(dk,-6);return get.all('task').filter(t=>isOpenTask(t)&&!onHold(t)&&(!t.repeat||t.repeat.type==='never')&&((t.date&&t.date>=a&&t.date<=dk)||t.area===CR&&(t.priority==='high'||t.date&&t.date<=addK(dk,5)))).sort((x,y)=>(y.date===dk)-(x.date===dk)||(y.area===CR)-(x.area===CR)||((x.date||'9')<(y.date||'9')?-1:1)).slice(0,4);}

const CK_SCR={
 mood:{h:()=>['How was today?','One tap counts.'],draw:(D,re)=>[ckMoods(trDay(D.dk).mood,v=>{trSet(D.dk,{mood:v,nightAt:Date.now()});re(1);})]},
 lines:{h:()=>['Three lines about today','Write one, two or none.'],draw:D=>CK_LINES.map(([id,l])=>ckArea('f-ck-'+id,l,D.lines[id],v=>{D.lines[id]=v;ckKeep(D);}))},
 win:{h:()=>['What’s one win from this week?','Big or small. It’s saved for your year-end review.'],draw:D=>{const L=rvDid(addK(D.dk,-4),D.dk).slice(0,4);return[ckArea('f-ck-win','This week’s win',D.win,v=>{D.win=v;ckKeep(D);}),L.length?Card({as:'div',cls:'cklist'},el('b',{},'Finished this week'),L.map(x=>el('button',{onclick:()=>{const t=$('#f-ck-win');D.win=x.title;ckKeep(D);if(t)t.value=x.title;}},x.title))):null];}},
 monday:{h:D=>[`What’s first on ${rvDow(ckNextWork(D.dk))}?`,'Pick one. The rest can wait.'],draw:(D,re)=>{const L=ckOpenWork(D.dk),own=D.mon==='own'||!L.length;return[el('div',{class:'ckpick'},[...L.map(t=>[t.id,t.title]),L.length?['own','Something else']:null].filter(Boolean).map(([v,l])=>el('button',{class:D.mon===v?'on':'','aria-pressed':String(D.mon===v),onclick:()=>{buzz(6);D.mon=D.mon===v?null:v;ckKeep(D);re();}},l))),own?ckArea('f-ck-mon','Monday’s first task',D.monT,v=>{D.monT=v;D.mon='own';ckKeep(D);}):null];}},
 back:{h:D=>{const w=ckWeek(D.dk),N=ckNight(w.a,addK(D.dk,-1)).filter(d=>trDay(d).mood),g=ckGood(N);return['Here’s your week',N.length?`${g===N.length&&N.length>1?'All good days':g?`${ckNum(g).replace(/^./,c=>c.toUpperCase())} good day${g===1?'':'s'}`:'A harder week'}, from ${ckNum(N.length)} check-in${N.length===1?'':'s'}.`:rvRange(w.a,w.b)];},draw:D=>{const w=ckWeek(D.dk),days=[...Array(7)].map((_,i)=>addK(w.a,i)),miss=days.filter(d=>d<D.dk&&ckIsNight(d)&&!trDay(d).mood),H=rvHabs({a:w.a}).filter(x=>!x.isNew||x.got).slice(0,7),q=days.map(d=>[d,trDay(d).lines]).filter(x=>x[1]&&(x[1].g||x[1].h)).pop();
   return[Card({as:'div',cls:'ckweek'},el('div',{class:'ckdays'},days.map(d=>el('span',{},trDay(d).mood||(d<D.dk&&ckIsNight(d))?ckFace(trDay(d).mood):el('i',{class:'ckf off','aria-hidden':'true'}),el('small',{},rvDow(d).slice(0,3))))),miss.length?Caption(`No check-in on ${miss.map(rvDow).join(' or ')}. That’s fine.`,{as:'p'}):null),
    H.length?ckRows(H.map(x=>[x.h.title,`${x.got} of ${x.t}`])):null,q?ckNote(`“${q[1].g||q[1].h}”`,el('small',{},`Your line from ${rvDow(q[0])}`)):null];}},
 habits:{h:()=>['How are your habits doing?','Keep what works. Ease what doesn’t.'],draw:(D,re)=>{const dk=D.dk,m=+dk.slice(5,7),a=D.k==='quarter'?k(new Date(fromK(dk).getFullYear(),m-3,1)):dk.slice(0,8)+'01',L=ckHabStats(a,dk).sort((x,y)=>!!growReady(y.h)-!!growReady(x.h));return L.length?L.map(x=>ckHabCard(D,x,re)):[ckNote('No habits running yet. They’ll show here once you add some.')];}},
 health:{h:()=>['A quick health check','Three taps. Nothing to type.'],draw:(D,re)=>[...[['sleep','Sleep'],['energy','Energy'],['body','Body']].map(([id,l])=>Card({as:'div',cls:'ckhab'},el('b',{},l),ckSeg([['Low','Low'],['OK','OK'],['Good','Good']],D.health[id],v=>{D.health[id]=D.health[id]===v?null:v;ckKeep(D);re();},l))),(n=>n?ckNote(n):null)(ckComing(D.dk))]},
 goals:{h:()=>['Where your goals stand','Anything behind can be moved or let go.'],draw:(D,re)=>{const L=ckGoalStats(D.dk),end=ckNextQ(D.dk);return L.length?L.map(x=>Card({as:'div',cls:'ckhab'},el('div',{class:'ckhabt'},el('span',{class:'grow'},el('b',{},x.g.title),el('small',{},`${x.done.length} of ${x.due.length} step${x.due.length===1?'':'s'} this quarter`)),el('span',{class:'rvtag '+(x.late.length?'w':'on')},x.late.length?`${x.late.length} behind`:x.done.length===x.due.length?'Done':'On track')),
   x.late.map(s=>{const c=D.goal[s.id];return el('div',{class:'cklate'},el('p',{class:'small'},s.t),ckSeg([['done','It’s done'],['move',`By ${fmtMD(end)}`],['drop','Let it go']],c,v=>{D.goal[s.id]=c===v?undefined:v;ckKeep(D);re();},s.t));}))):[ckNote('No goal steps were due this quarter.')];}},
 plan:{h:()=>['What matters this week?','Three things at most.'],draw:(D,re)=>{const w=ckWeek(D.dk),have=D.three.map(x=>x.t.trim().toLowerCase()),sg=rvSuggest({pw:w.pw,three:[],goals:[],fix:null}).filter(x=>!have.includes(x.t.trim().toLowerCase())).slice(0,4),fx=ckFixed(w.pw);
   return[el('div',{class:'ckthree'},D.three.map((x,i)=>el('label',{for:'f-ck-t'+i},el('span',{'aria-hidden':'true'},String(i+1)),el('input',{id:'f-ck-t'+i,class:'rvin','aria-label':`Thing ${i+1}`,value:x.t,placeholder:i===2?'Leave blank if two is enough':'',autocomplete:'off',oninput:e=>{x.t=e.target.value;x.key=null;ckKeep(D);}})))),
    sg.length&&D.three.some(x=>!x.t.trim())?el('div',{class:'cksug'},Caption('Tap to add',{as:'p'}),el('div',{class:'rvpick'},sg.map(x=>el('button',{class:'rvp',onclick:()=>{const s=D.three.find(y=>!y.t.trim());if(!s)return;s.t=x.t;s.key=x.key;buzz(6);ckKeep(D);re();}},x.t)))):null,fx.length?ckRows(fx):null];}}};
const CK_FLOW={night:['mood','lines'],friday:['win','monday'],week:['back','plan'],month:['habits','health','plan'],quarter:['goals','habits','health','plan']};
const CK_LAST={night:'Done',friday:'Done for the week',week:'Set the week',month:'Set the week',quarter:'Set the week'};

/* saving */
function ckApplyHabits(D){let n=0;Object.entries(D.hab||{}).forEach(([id,c])=>{const h=c&&get.id(id);if(!h||!c.c||c.c==='keep')return;const per=habitWeekly(h)?(+h.target||1):h.days.length,to=v=>{if(v===per)return;h.days=[];h.howOften='times';h.target=v;};
  if(c.c==='ease'){if(per>1)to(per-1);else{h.paused=true;h.pausedAt=Date.now();}}
  else{const nx=h.nextV||String(c.next||'').trim();if(!nx&&c.n===per)return;if(nx){h.versions=[...(h.versions||[]),{d:todayK(),t:growNow(h)}].slice(-40);h.nowV=nx;h.nextV=String(c.after||'').trim();h.versionAt=todayK();}to(c.n);}
  put(h,{silent:true});n++;});return n;}
function ckApplyGoals(D){const end=ckNextQ(D.dk);rvGoals().forEach(g=>{let ch=false;(g.steps||[]).slice().forEach(s=>{const v=(D.goal||{})[s.id];if(!v||s.d)return;ch=true;if(v==='done'){s.d=true;s.doneAt=Date.now();}else if(v==='move')s.date=end;else g.steps=g.steps.filter(z=>z!==s);});if(ch)put(g,{silent:true});});}
function ckSaveReview(D){const w=ckWeek(D.dk),now=Date.now(),wins=crWinsOnly().filter(x=>x.f.date>=w.a&&x.f.date<=w.b).map(x=>x.f.what).join('\n');
  const T=D.three.filter(x=>x.t.trim()).map(x=>{const t=x.t.trim();if(!x.key||rvRef({key:x.key,t}).fresh){const same=get.all('task').find(y=>isOpenTask(y)&&(y.title||'').toLowerCase()===t.toLowerCase());return{t,key:'t:'+(same||rvPlain(t,{planWeek:w.pw})).id};}return{t,key:x.key};});
  const st=weekStats(w.a,w.b),f={period:'week',week:w.a,to:w.b,wins,blocks:'',next:T.map(x=>x.t).join(', '),answers:{},title:`Week of ${shortDay(w.a)}`,stats:st,score:st.planned?Math.round(Math.min(1,st.done/st.planned)*100):null,ck:D.k},old=rvSaved(w.a);let rec;if(old){rec=Object.assign(old,f,{wins:old.wins||wins,answers:old.answers||{}});put(rec,{silent:true});}else rec=create('review',f);
  const ps=D.k==='quarter'?['month','quarter']:D.k==='month'?['month']:[];ps.forEach(per=>{const y=fromK(D.dk).getFullYear(),m=fromK(D.dk).getMonth(),a=k(new Date(y,per==='month'?m:Math.floor(m/3)*3,1));if(get.all('review').some(r=>r.period===per&&r.week===a))return;const cw=crWinsOnly().filter(x=>x.f.date>=a&&x.f.date<=D.dk).map(x=>x.f.what).join('\n');create('review',{period:per,week:a,wins:cw,blocks:'',next:'',answers:{},title:per==='month'?MONL[m]:'Quarter',stats:weekStats(a,D.dk),score:null,health:D.health,ck:D.k});});
  const o=get.id('wkset-'+w.pw)||{id:'wkset-'+w.pw,kind:'weekset',week:w.pw,focus:'',goals:[],fix:null};put(Object.assign(o,{three:T,review:rec.id,at:now}),{silent:true});return{w,T};}
function ckFinish(D){const S=App.state,clean=()=>{try{localStorage.removeItem(ckDK(D.k,D.dk));}catch(e){}S.ck=null;};
  if(D.k==='night'){const L={};CK_LINES.forEach(([id])=>{const v=String(D.lines[id]||'').trim();if(v)L[id]=v;});trSet(D.dk,{lines:Object.keys(L).length?L:null,nightAt:trDay(D.dk).nightAt||Date.now()});clean();App.go('today');toast('Checked in. Sleep well.',null,'Undo',{force:true});return;}
  if(D.k==='friday'){const d=trDay(D.dk),t=String(D.win||'').trim(),old=d.winId&&get.id(d.winId);let id=d.winId||null;if(t&&old){old.f.what=t;put(old,{silent:true});}else if(t)id=crQuickWin(t,{date:D.dk}).id;
    const nx=ckNextWork(D.dk),mt=String(D.monT||'').trim();let first=null;if(D.mon&&D.mon!=='own'){const r=get.id(D.mon);if(r){r.date=nx;r.time=null;r.priority='high';put(r,{silent:true});first=r.title;}}else if(D.mon==='own'&&mt){rvPlain(mt,{date:nx,priority:'high',area:CR});first=mt;}
    trSet(D.dk,{win:t||null,winId:t?id:null,friAt:Date.now()});try{crSet({seen:Object.assign({},crS().seen||{},{fri:D.dk})});}catch(e){}clean();App.go('today');toast(first?`${rvDow(nx)} starts with “${first}”`:'Done for the week',null,'Undo',{force:true});return;}
  ckApplyHabits(D);if(D.k==='quarter')ckApplyGoals(D);const{w,T}=ckSaveReview(D),H=Object.values(D.health||{}).some(Boolean);trSet(D.dk,Object.assign({sunAt:Date.now()},H?{health:D.health}:{}));setSettings({checkinDone:todayK()});clean();S.rvFin={per:'week',a:w.a,b:w.b,pw:w.pw,next:'',three:T,at:Date.now()};App.go('review');}
function viewCheckin(root){const S=App.state,P=S.params||{},kd=CK_FLOW[P.k]?P.k:'night',dk=P.dk||(kd==='night'?ckNightK():todayK());if(S.loading&&!recs.size){root.append(tabSkeleton('more'));return;}
  const D=S.ck=ckDraft(kd,dk),F=CK_FLOW[kd],i=Math.max(0,Math.min(F.length-1,D.s||0)),X=CK_SCR[F[i]],last=i===F.length-1;
  const go=(n,dir)=>{D.s=n;ckKeep(D,false);try{document.activeElement&&document.activeElement.blur();}catch(e){}stepSwap(dir);},re=n=>{if(n===1&&!last)setTimeout(()=>go(i+1,1),0);else App.refresh();},[h,sub]=X.h(D),noMood=kd==='night'&&i===0&&!trDay(dk).mood;
  root.append(el('div',{class:'page rvf ckflow','data-s':F[i]},el('header',{class:'rvtop'},el('div',{class:'pghead'},el('button',{class:'rvx',onclick:()=>{ckKeep(D,false);S.ck=null;App.go('today');}},'Close'),el('span',{},`${i+1} of ${F.length}`)),el('div',{class:'ckbars','aria-hidden':'true'},F.map((_,n)=>el('i',{class:n<=i?'on':''})))),
    el('div',{class:'rvbody'},rvH(h,sub),X.draw(D,re)),
    el('div',{class:'rvfoot'},el('div',{class:'in'},i?Button('Back',{variant:'quiet',onclick:()=>go(i-1,-1)}):null,Button(last?CK_LAST[kd]:'Next',{variant:'primary',cls:'rvnext',disabled:noMood||null,onclick:()=>{if(!last)return go(i+1,1);ckFinish(D);}})))));}

/* ---- looking back: a month of moods, your lines and your wins ---- */
function ckDaySheet(dk){const d=trDay(dk),L=d.lines||{};let inst;inst=openSheet({title:shortDay(dk),left:{label:'Close'},right:{label:'Change',onclick:()=>{inst.close();setTimeout(()=>ckOpen('night',dk),260);}},build:b=>{b.append(el('div',{class:'ckdone'},ckFace(d.mood,'big'),el('span',{class:'grow'},el('b',{},d.mood?CK_WORD[d.mood]:'No check-in'),d.win?el('small',{},`Win: ${d.win}`):null)));const R=CK_LINES.filter(([id])=>L[id]);R.forEach(([id,l])=>b.append(SectionLabel(l),el('p',{style:'white-space:pre-wrap;overflow-wrap:anywhere;margin:0 var(--s1)'},L[id])));if(d.mood&&!R.length)b.append(Caption('No lines that night.',{as:'p',style:'padding:var(--s3) var(--s1)'}));}});}
/* one honest pattern, only with enough days on both sides */
function ckPattern(a,b){const N=[];for(let d=a;d<=b;d=addK(d,1))if(trDay(d).mood)N.push(d);if(N.length<10)return null;let best=null;get.all('habit').forEach(h=>{const y=N.filter(d=>habitDone(h,d)),n=N.filter(d=>!habitDone(h,d));if(y.length<4||n.length<4)return;const p=ckGood(y)/y.length,q=ckGood(n)/n.length;if(p-q>=.15&&(!best||p-q>best.x))best={x:p-q,t:`${h.title} days went better: ${ckGood(y)} of ${y.length} were good or great, against ${ckGood(n)} of ${n.length} other days.`};});return best&&best.t;}
function viewCheckins(root){const S=App.state,tk=todayK(),ym=S.ckM||tk.slice(0,7),d0=fromK(ym+'-01'),y=d0.getFullYear(),m=d0.getMonth(),end=k(new Date(y,m+1,0)),n=+end.slice(8),lead=(d0.getDay()-(get.settings().weekStart??1)+7)%7,mv=x=>{S.ckM=k(new Date(y,m+x,1)).slice(0,7);App.refresh();},wk=weekStartOf(d0),D=ckDue(),nk=ckNightK();
  const page=el('div',{class:'page'},pageHead('Check-ins',null,{back:'More',to:'more',actions:moreB('Check-in options',e=>Menu([{label:'Check in now',icon:'check',onclick:()=>ckOpen('night',nk)},{label:'Friday check-in',icon:'trophy',onclick:()=>ckOpen('friday')},{label:'Look back and plan the week',icon:'cal',onclick:()=>ckOpen('week')},{label:'Check-in settings',icon:'gear',onclick:()=>App.go('setpage',{id:'reviews'})}],{at:e}))}));
  if(D&&D.k==='night'||!trDay(nk).mood)page.append(Card({as:'div',cls:'ckcard'},el('h2',{},'How was today?'),ckMoods(null,v=>{trSet(nk,{mood:v,nightAt:Date.now()});ckOpen('night',nk,1);})));
  page.append(Card({as:'div',cls:'ckmonth'},el('div',{class:'ckmh'},IconButton('Earlier month',{html:ic('chevl',IC.md),onclick:()=>mv(-1)}),el('b',{},`${MONL[m]} ${y}`),IconButton('Later month',{html:ic('chevr',IC.md),disabled:ym>=tk.slice(0,7)||null,onclick:()=>mv(1)})),
    el('div',{class:'ckgrid'},[...Array(7)].map((_,i)=>el('small',{},DOW[addD(wk,i).getDay()][0])),[...Array(lead)].map(()=>el('span')),[...Array(n)].map((_,i)=>{const dk=`${ym}-${pad2(i+1)}`,md=trDay(dk).mood,miss=!md&&dk<tk&&ckIsNight(dk);return dk>tk||(!md&&!miss&&!trDay(dk).win)?el('span',{class:'ckn'},String(i+1)):el('button',{class:'ckn'+(md?' on':' miss'),'data-m':md||null,style:md?`--c:${CK_MOOD[md]}`:null,'aria-label':`${shortDay(dk)}, ${md||'no check-in'}`,onclick:()=>ckDaySheet(dk)},String(i+1));})),
    el('div',{class:'ckleg'},MOODS5.slice().reverse().map(x=>el('span',{},el('i',{style:`background:${CK_MOOD[x]}`}),x)))));
  const W=crWinsOnly().filter(w=>(w.f.date||'').startsWith(ym)).sort((a,b)=>a.f.date<b.f.date?1:-1);page.append(Card({as:'div',cls:'ckwins'},el('b',{},'Wins'),W.length?W.slice(0,12).map(w=>el('button',{onclick:()=>crWinSheet(w)},el('small',{},fmtMD(w.f.date)),el('span',{},w.f.what))):Caption('Your Friday wins collect here.',{as:'p'})));
  const pt=ckPattern(ym+'-01',end>tk?tk:end);if(pt)page.append(ckNote(pt));root.append(page);}

/* ---- settings, search, menus, reminders ---- */
function ckSettings(group,ctx){const c=ckS(),g=group('Check-ins');setToggle(ctx,g,null,'Check-ins','Nights, Fridays and Sundays, on Today',c.on!==false,v=>ckSet({on:v}));if(c.on===false)return;
  g.append(setRow('Starts',null,c.from<=todayK()?'On now':shortDay(c.from),()=>pickOne('When do they start?',[[todayK(),'Today'],[CK_FROM,shortDay(CK_FROM)]],c.from,v=>ckSet({from:v}))));
  g.append(setRow('Nightly check-in','Sunday to Thursday',fmtT(c.night),()=>clockSheet('Nightly check-in',c.night,v=>ckSet({night:+v}))));
  setToggle(ctx,g,null,'Friday check-in','One win, then Monday’s first task',!!c.fri,v=>ckSet({fri:v}));if(c.fri)g.append(condRow(setRow('Friday time',null,fmtT(c.friAt),()=>clockSheet('Friday check-in',c.friAt,v=>ckSet({friAt:+v})))));
  g.append(setRow('Sunday reset','Longer at the end of a month or quarter',fmtT(c.sun),()=>clockSheet('Sunday reset',c.sun,v=>ckSet({sun:+v}))));
  setToggle(ctx,g,null,'Remind me','A notification when each one is due',c.rem!==false,v=>ckSet({rem:v}));
  setToggle(ctx,g,null,'More daily questions','Energy, stress, sleep and work hours',!!c.more,v=>ckSet({more:v}));}
SET_INDEX.push(['Check-ins','reviews'],['Nightly check-in','reviews'],['Friday check-in','reviews'],['Sunday reset','reviews']);
function ckReminders(tk,now){const c=ckS(),out=[];if(c.on===false||c.rem===false)return out;const add=(key,dk,m,title,body,url)=>{const f=fromK(dk).getTime()+m*6e4;if(f>now)out.push({key:`ck|${key}|${dk}`,fire_at:new Date(f).toISOString(),title,body,url});};
  for(let i=0;i<=13;i++){const dk=addK(tk,i);if(!ckLive(dk))continue;if(ckIsNight(dk)&&!trDay(dk).mood)add('night',dk,c.night,'How was today?','One tap counts.','/#today');if(c.fri&&fromK(dk).getDay()===5&&!trDay(dk).friAt)add('fri',dk,c.friAt,'Close out the week','One win, then Monday’s first task.','/#today');const s=ckSunKind(dk);if(s&&!ckSunDone(dk))add('sun',dk,c.sun,ckTitle(s,dk),`${CK_CARD[s][0]}, ${CK_CARD[s][1]}`,'/#today');}return out;}
