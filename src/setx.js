/* ---------- v368 · Settings, reorganized ----------
   A clearer Settings home, a card that helps finish About you, search that shows where a setting lives and lets you flip it,
   recently changed settings, Suggestions on Today as its own page, header icons as a picker, gestures in one group,
   every reminder time in Notifications, your personal log, and light mode only. Each setting lives on one page. */
SET_PAGES.push(['suggest','Suggestions on Today','','target'],['asks','Things to ask Claude','','link']);
{const p=SET_PAGES.find(x=>x[0]==='planning');if(p)p[1]='Your week & planning';}
SET_ALIAS.learners='smart';
SET_INDEX.push(['Archive','archive'],['Recently deleted','trash'],['Show suggestions','today'],['Suggestions on Today','suggest'],['How many suggestions','suggest'],['Stopped suggestions','suggest'],['Things to ask Claude','asks'],['Gestures','motion'],['Your personal log','data'],['Download my log','data'],['Clear my log','data'],['Deleted tasks it still learns from','data'],['Keep check-ins for','data'],['Bedtime goal','about'],['Wind-down reminder','notify'],['Work hours limit','planning'],['How full a day should be','planning'],['Learn the best reminder time','notify'],['Protected time on Calendar','calendar'],['Weekly anchors on Calendar','calendar'],['Check-ins for Claude','claude'],['Claude may change About you','claude'],['Ask again each quarter','about'],['Header icons','today'],['Health check-in','about'],['When to ask','about']);
/* each moved setting points to its new page */
{const MOVE={'Inbox nudge':'suggest','Goal check-ins':'suggest','Someday check':'suggest','Heads-up when a day is full':'suggest','Review day card':'suggest','This time last year':'suggest','Fill the gap':'suggest','Noticed':'suggest',
  'Your best hours':'smart','Why did it slip?':'about','Daily health check-in':'about','Batch similar tasks':'about','Protect focus time':'planning','Protect evenings':'planning','Quiet weekends':'planning','Daily capacity':'planning',
  'Week starts on':'formats','Year starts in':'formats','Swipe right':'motion','Swipe left':'motion','Swipe between days':'motion','Grow from the tap':'motion','Haptics':'motion',
  'Plan tomorrow from':'notify','Shut down from':'notify','Default reminder':'notify','Time block reminder':'notify','All-day reminder':'notify','Suggest an idea':'data','Send error reports':'data','Your ideas':'data','Ready-made asks':'asks','Light or dark mode':'display','Meeting limit':'planning','Weekly anchors':'planning','Protected time':'planning','Away days':'planning','Where you usually work':'planning','Where you work each day':'planning','Learners':'smart'};
  SM_TODAY.forEach(([k2,l])=>{if(!['best','slip','batch','focus'].includes(k2))MOVE[l]='suggest';});
  SET_INDEX.forEach(x=>{if(MOVE[x[0]])x[1]=MOVE[x[0]];});
  for(let i=SET_INDEX.length-1;i>=0;i--)if(SET_INDEX[i][0]==='Light or dark mode')SET_INDEX.splice(i,1);}

/* ---------- the Settings home ---------- */
const SETX_HUB=[['Your day',['today','tasks','reviews']],['You',['about','planning','areas','fields']],['Smart and Claude',['suggest','smart','claude']],['Look and feel',['display','nav','motion','formats','rewards']],['Connected and data',['calendar','notify','data']]];
function setxHub(page,pgRow){const fin=aboutFinishCard();if(fin)page.append(fin);
  const rec=setRecentList();if(rec)page.append(SectionLabel('Recently changed'),rec);
  SETX_HUB.forEach(([t,ids])=>page.append(SectionLabel(t),el('div',{class:'list'},...ids.map(pgRow),/* v404 · Archive, with Recently deleted inside, lives here now */ids.includes('data')?Row({cls:'setarch',onclick:()=>App.go('archive')},IconTile(null,{html:ic('archive',IC.md)}),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Archive')),RowEnd('chevron')):null)));}
/* help Claude plan like you: the five things it uses most, until they're set */
const ABOUT5=()=>{const s=get.settings();return [['Best time for hard work',!!(s.workStyle||{}).peak,()=>pickOne('Best time for hard work',[['morning','Morning'],['afternoon','Afternoon'],['evening','Evening']],null,v=>setSettings({workStyle:Object.assign({},get.settings().workStyle||{},{peak:v})}))],
  ['What matters most',(s.seasonRank||[]).length>0,()=>trRankSheet()],['Meeting limit',s.meetMax!=null&&s.meetMax!==undefined&&'meetMax' in s,()=>pickOne('Most meetings in a day',[[0,'No limit'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']],null,v=>setSettings({meetMax:+v}))],
  ['Protected time',!!((s.protectedTimes||[]).length||s.protectEvenings),()=>trProtectedSheet()],['Things never to suggest',(s.neverSuggest||[]).length>0,()=>App.go('setpage',{id:'about'})]];};
function aboutFinishCard(){const s=get.settings();if(s.aboutCardOff)return null;const L=ABOUT5(),n=L.filter(x=>x[1]).length;if(n===L.length)return null;
  return el('section',{class:'card abfin'},el('div',{class:'abfh'},el('b',{},'Help Claude plan like you'),el('small',{},`${n} of ${L.length} set`)),Progress(n/L.length,{kind:'bar',label:`${n} of ${L.length} set`}),
    el('div',{class:'list'},L.map(([l,done,fn])=>Row({onclick:fn},el('span',{class:'abtick'+(done?' on':''),html:done?ic('check',IC.xs):''}),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},l)),Caption(done?'Set':'Not set',{as:'span'})))),
    el('div',{class:'abfb'},Button('Finish in About you',{variant:'primary',size:'sm',onclick:()=>App.go('setpage',{id:'about'})}),Button('Not now',{variant:'link',size:'sm',onclick:()=>{setSettings({aboutCardOff:true});App.refresh();}})));}
/* recently changed: switches and choices, with the page they're on */
const SETX_RK='lifeos-setrecent';
function setRecentNote(l,v){try{const S=App.state;if(S.view!=='setpage')return;const id=SET_ALIAS[(S.params||{}).id]||(S.params||{}).id;if(!id)return;const L=JSON.parse(localStorage.getItem(SETX_RK)||'[]').filter(x=>x.l!==l);L.unshift({l,id,v:String(v),t:Date.now()});localStorage.setItem(SETX_RK,JSON.stringify(L.slice(0,12)));}catch(e){}}
function setRecentList(){let L=[];try{L=JSON.parse(localStorage.getItem(SETX_RK)||'[]').filter(x=>Date.now()-x.t<14*864e5);}catch(e){}if(!L.length)return null;
  return el('div',{class:'list'},L.slice(0,3).map(x=>{const pg=SET_PAGES.find(p=>p[0]===x.id);return Row({onclick:()=>{App.state.setFocus=x.l;App.go('setpage',{id:x.id});}},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},x.l),el('small',{},`${pg?pg[1]:x.id} · ${x.v}`)),Caption(relDay(k(new Date(x.t))),{as:'span'}),RowEnd('chevron'));}));}
{const st0=setToggle,sg0=setSeg;
  setToggle=(ctx,g,icon,label,sub,val,fn)=>st0(ctx,g,icon,label,sub,val,v=>{setRecentNote(label,v?'On':'Off');fn(v);});
  setSeg=(g,label,sub,opts,val,fn)=>sg0(g,label,sub,opts,val,v=>{const o=opts.find(x=>x[0]===v);setRecentNote(label,o?o[1]:v);fn(v);});}
/* search: a switch that matches is shown live, so it can be flipped from the results */
function setxLive(ids){const out=new Map();ids.forEach(id=>{try{const S=App.state,keep={view:S.view,params:S.params,setFocus:S.setFocus};const r=el('div',{});viewSetPage(r,id);Object.assign(S,keep);r.querySelectorAll('.sw').forEach(sw=>{const row=sw.closest('.li,[class*="row"],div');const b=row&&row.querySelector('.grow b');if(b&&!out.has(id+'|'+b.textContent.trim()))out.set(id+'|'+b.textContent.trim(),row);});}catch(e){console.warn('setxLive',id,e);}});return out;}
function c3SetRow(q){return Row({style:'',onclick:()=>c3SettingsByWords(q)},el('span',{class:'c3spark',html:ic('spark',IC.sm)}),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Ask Claude to change it'),el('small',{},`“${q}”`)),RowEnd('chevron'));}
function setxResultRow(l,id,goPage,live){const row=live.get(id+'|'+l);const where=setWhere(l,id);if(row){row.classList.add('setlive');const sm=row.querySelector('.grow small');if(sm)sm.textContent=where;else{const g=row.querySelector('.grow');if(g)g.append(el('small',{},where));}return row;}
  return Row({style:'',onclick:()=>{App.state.setQ='';App.state.setFocus=l;goPage(id);}},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},l),el('small',{},where)),RowEnd('chevron'));}

/* ---------- Suggestions on Today ---------- */
const SUG_TOPICS=[['Tasks and time',['leave','startby','clash','moved','big','risk','prep','top3','email']],['Habits',['streak','save']],['Money and home',['low','bills','pace','chores','meals']],['People and places',['touch','place','weekend']]];
const SUG_HIDDEN=['best','slip','batch','focus'];
function suggestSettings(page,group,ctx){const s=get.settings();
  if(!sugShown())page.append(Caption('Suggestions are off. Turn them on in Settings › Today.',{as:'p',style:'padding:0 var(--s1) var(--s2)'}));
  let g=group(null);setSeg(g,'How many suggestions',({few:'Up to two a day, and no “more”',all:'Every suggestion, opened'})[s.sugLevel]||'Three, with the rest under “more”',[['few','Fewer'],['bal','Balanced'],['all','All']],s.sugLevel||'bal',v=>setSettings({sugLevel:v}));
  const sm=(g,k2)=>{const x=SM_TODAY.find(y=>y[0]===k2);if(x)setToggle(ctx,g,null,x[1],x[2],s['sm_'+k2]!==false,v=>setSettings({['sm_'+k2]:v}));};
  g=group('Tasks and time');{const n=s.inboxAt||5;setToggle(ctx,g,null,'Inbox nudge',`A card when ${n} or more ideas pile up`,s.inboxNudge!==false,v=>setSettings({inboxNudge:v}));if(s.inboxNudge!==false)g.append(condRow(setRow('Ideas before it shows','Your weekly review uses the same number',String(n),()=>pickOne('Ideas before it shows',[[3,'3'],[5,'5'],[10,'10']],n,v=>setSettings({inboxAt:+v})))));}
  setToggle(ctx,g,null,'Goal check-ins','A card when a goal is due',s.goalChecks!==false,v=>setSettings({goalChecks:v}));setToggle(ctx,g,null,'Someday check','Once a month, old undated tasks come back',s.someday!==false,v=>setSettings({someday:v}));setToggle(ctx,g,null,'Heads-up when a day is full','When you add a task to a packed day',s.sm_full!==false,v=>setSettings({sm_full:v}));setToggle(ctx,g,null,'Fill the gap','When free time opens up, a task that fits',s.fillGap!==false,v=>setSettings({fillGap:v}));
  SUG_TOPICS[0][1].forEach(k2=>sm(g,k2));
  SUG_TOPICS.slice(1).forEach(([t,L])=>{g=group(t);L.forEach(k2=>sm(g,k2));});
  /* anything added later still shows up */{const known=new Set([...SUG_TOPICS.flatMap(x=>x[1]),...SUG_HIDDEN]),rest=SM_TODAY.filter(x=>!known.has(x[0]));if(rest.length){g=group('More');rest.forEach(x=>sm(g,x[0]));}}
  g=group('Looking back');if(s.weeklyReview!==false||s.monthlyReview||s.quarterlyReview)setToggle(ctx,g,null,'Review day card','On your review day, until you start the review',s.checkinCard!==false,v=>setSettings({checkinCard:v}));setToggle(ctx,g,null,'This time last year','When there’s something from a year ago',s.lastYear!==false,v=>setSettings({lastYear:v}));if(s.learnAll!==false)setToggle(ctx,g,null,'Noticed','One pattern from your history you can act on',s.noticedCard!==false,v=>setSettings({noticedCard:v}));
  {const no=Object.keys(s.sugNo||{});g=group('Stopped');g.append(no.length?setRow('Suggestions you stopped',`${no.length}. Tap to bring one back`,null,()=>pickOne('Bring one back',no.map(k2=>[k2,k2]),null,k2=>{const n=Object.assign({},get.settings().sugNo);delete n[k2];setSettings({sugNo:n});})):Row({as:'div'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Nothing stopped'),el('small',{},'Hold a suggestion on Today and choose Stop suggesting this'))));}
  page.append(Caption('Your best hours are in Smart. Batching, protected time and check-ins are in About you and Your week.',{as:'p',style:'padding:var(--s2) var(--s1) 0'}));}

/* ---------- Today › Header icons, as a picker ---------- */
function headerIconPicker(page){const cur=hdIconsOf(get.settings());page.append(SectionLabel('Header icons'),Caption('Pick two, beside the ••• menu. Tapping a third swaps out the oldest.',{as:'p',style:'padding:0 var(--s1) var(--s2)'}));
  page.append(el('div',{class:'list'},Row({as:'div',style:'display:block;padding-block:var(--s3)'},el('div',{class:'hdpick',role:'group','aria-label':'Header icons'},HD_ICONS.map(([hid,l])=>{const on=cur.includes(hid);return el('button',{class:'chip'+(on?' on':''),'aria-pressed':String(on),onclick:()=>{buzz(6);let L=hdIconsOf(get.settings());if(L.includes(hid)){L=L.filter(x=>x!==hid);}else{L=[...L,hid];if(L.length>2)L=L.slice(-2);}setRecentNote('Header icons',L.map(x=>(HD_ICONS.find(h=>h[0]===x)||[0,x])[1]).join(', ')||'None');setSettings({hdIcons:L});}},on?el('span',{class:'hdn',html:ic('check',IC.xs)}):null,l);})))));}

/* ---------- Accessibility & motion › Gestures ---------- */
function gestureSettings(group,ctx){const s=get.settings(),g=group('Gestures');
  g.append(setRow('Swipe right',null,(SWIPE_ACTS.find(x=>x[0]===(s.swipeR||'auto'))||SWIPE_ACTS[0])[1],()=>pickOne('Swipe right',swipeOpts('right'),s.swipeR||'auto',v=>setSettings({swipeR:v}))),setRow('Swipe left',null,(SWIPE_ACTS.find(x=>x[0]===(s.swipeL||'auto'))||SWIPE_ACTS[0])[1],()=>pickOne('Swipe left',swipeOpts('left'),s.swipeL||'auto',v=>setSettings({swipeL:v}))),swipeDemo(s));
  setToggle(ctx,g,null,'Swipe between days','Swipe Today to change the day',s.daySwipe!==false,v=>setSettings({daySwipe:v}));
  setToggle(ctx,g,null,'Grow from the tap','Pages open from what you tapped',!!s.growTap,v=>setSettings({growTap:v}));
  if(canBuzz())setSeg(g,'Haptics','A tap when you complete something',[['off','Off'],['light','Gentle'],['firm','Firm']],s.haptics===false?'off':(s.hapticLevel||'light'),v=>{setSettings(v==='off'?{haptics:false}:{haptics:true,hapticLevel:v});if(v!=='off')setTimeout(()=>buzz(12),50);});}

/* ---------- Notifications › every reminder time in one place ---------- */
function notifyTimes(group,ctx){const s=get.settings(),g=group('When things remind you');
  const REM=[[null,'None'],[0,'At start time'],[10,'10 min before'],[30,'30 min before'],[60,'1 hour before']],BR=[[null,'None'],[0,'At the start'],[5,'5 min before'],[15,'15 min before'],[30,'30 min before'],[60,'1 hour before']],AR=[[null,'None'],[0,'Morning of, 9 AM'],[900,'Day before, 9 AM'],[6*1440+900,'A week before, 9 AM']];
  if(s.planEve!==false)g.append(setRow('Plan tomorrow','The evening card on Today',fmtT(s.planAt??1140),()=>clockSheet('Plan tomorrow from',s.planAt??1140,v=>setSettings({planAt:+v}))));
  if(s.shutdown!==false)g.append(setRow('Evening shutdown','The shutdown card on Today',fmtT(s.shutdownFrom??1020),()=>clockSheet('Shut down from',s.shutdownFrom??1020,v=>setSettings({shutdownFrom:+v}))));
  g.append(setRow('Task reminders','Default for new tasks with a time',(REM.find(x=>x[0]===(s.taskRem??null))||REM[0])[1],()=>pickOne('Default reminder',REM,s.taskRem??null,v=>setSettings({taskRem:v}))));
  g.append(setRow('Time blocks','Default for new blocks',(BR.find(x=>x[0]===(s.blockRem??null))||BR[0])[1],()=>pickOne('Time block reminder',BR,s.blockRem??null,v=>setSettings({blockRem:v}))));
  g.append(setRow('All-day items','Default for new all-day items',(AR.find(x=>x[0]===(s.alldayRem??null))||AR[0])[1],()=>pickOne('All-day reminder',AR,s.alldayRem??null,v=>setSettings({alldayRem:v}))));
  if(TR_ON('energy'))g.append(setRow('Check-ins','On the Check in card',`${trEnergyN()} a day`,trEnergySheet));
  if(s.bedGoal!=null){setToggle(ctx,g,null,'Wind-down reminder',`30 min before your ${fmtT(s.bedGoal)} bedtime goal`,s.windDown!==false,v=>setSettings({windDown:v}));}
  const gl=group('Fewer pings');setToggle(ctx,gl,null,'Learn the best reminder time','Offers to move a reminder to when you usually act on it',s.remLearn!==false,v=>setSettings({remLearn:v}));
  if(s.remLearn!==false){trRemCandidates().slice(0,3).forEach(c=>gl.append(condRow(Row({as:'div'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},c.title),el('small',{},`${fmtT(c.was)} → ${fmtT(c.at)}, when you usually do it`)),Button('Use',{variant:'link',size:'sm',onclick:()=>trRemUse(c)}),Button('No',{variant:'link',size:'sm',onclick:()=>trRemNo(c)})))));
    const mv=Object.entries(s.remMoved||{});if(mv.length)gl.append(condRow(setRow('Moved reminders',mv.map(([id,m])=>{const r=get.id(id);return r?`${r.title} ${fmtT(m)}`:null;}).filter(Boolean).slice(0,2).join(' · '),String(mv.length),()=>pickOne('Put one back',mv.map(([id])=>[id,(get.id(id)||{}).title||'Removed item']),null,id=>{const m=Object.assign({},get.settings().remMoved);delete m[id];setSettings({remMoved:m});}))));}
  return gl;}

/* ---------- Data & help › Help, and your personal log ---------- */
function helpRows(g,ctx){const s=get.settings();
  /* v372 */g.append(setRow('How do I…?','Ask Claude, answered from the app’s own guides',null,c4HelpAsk));
  g.append(setRow('Things to ask Claude',`${CX_ASKS.length} ready-made asks to copy`,null,()=>App.go('setpage',{id:'asks'})));
  g.append(setRow('Suggest an idea','Sent to the weekly Claude Code session, which builds it on a branch for you to approve',null,()=>askFields({title:'Suggest an idea',addLabel:'Send',fields:[F('t','What would make Life OS better?','area')],D:{t:''},save:D=>{const t=String(D.t||'').trim();if(!t)return;create('featurereq',{text:t.slice(0,2000),status:'new',ver:APP_VER});toast('Sent. The next weekly session will pick it up.',null,'Undo',{force:true});}})));
  {const fr=get.all('featurereq');if(fr.length)g.append(setRow('Your ideas',`${fr.filter(x=>x.status==='new').length} waiting · ${fr.filter(x=>x.status!=='new').length} picked up`,null,()=>openSheet({title:'Your ideas',left:{label:'Close'},build:b=>b.append(el('div',{class:'list'},fr.sort((a,b2)=>b2.createdAt-a.createdAt).map(x=>Row({as:'div'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium);white-space:pre-wrap'},x.text),el('small',{},`${x.status==='new'?'Waiting':x.status} · ${relDay(k(new Date(x.createdAt)))}${x.pr?` · ${x.pr}`:''}`))))))})));}
  setToggle(ctx,g,null,'Send error reports','Errors this app hits are saved to your account for the weekly health check',s.errReport!==false,v=>setSettings({errReport:v}));}
const LOG_KEEP=[[90,'3 months'],[365,'1 year'],[0,'Forever']];
function personalLogRows(group){const s=get.settings(),n=get.all('daylog').length,g=group('Your personal log');
  g.append(setRow('Keep check-ins for','Older days are cleared on their own',(LOG_KEEP.find(x=>x[0]===(s.logKeep??365))||LOG_KEEP[1])[1],()=>pickOne('Keep check-ins for',LOG_KEEP,s.logKeep??365,v=>{setSettings({logKeep:+v});logPrune();})));
  g.append(setRow('Download my log',n?`${n} day${n===1?'':'s'}, check-ins and decisions, as a spreadsheet`:'Nothing logged yet',null,()=>{if(!n&&!get.all('decision').length){toast('Nothing logged yet');return;}logDownload();}));
  g.append(Row({style:'color:var(--overdue);font-weight:var(--fw-medium)',onclick:()=>askConfirm({title:'Clear your personal log?',body:'Removes every day’s check-ins, working hours and More of / Less of notes. Your tasks, habits and big decisions stay.',yes:'Clear it',onYes:()=>{const L=[...get.all('daylog'),...get.all('weeklog')];L.forEach(r=>remove(r.id));toast(`${dCount(L.length,'entry')} cleared`);App.refresh();}})},'Clear my log'));
  const pd=get.all('pastdone');if(pd.length)g.append(setRow('Deleted tasks it still learns from','Title, area, length and when you finished. Tap to clear.',String(pd.length),()=>askConfirm({title:`Forget ${dCount(pd.length,'deleted task')}?`,body:'Life OS stops learning from them. Your other tasks stay.',yes:'Forget them',no:'Keep them',onYes:()=>{pd.forEach(r=>remove(r.id,{silent:true,hard:true}));App.refresh();toast('Forgotten');}})));}
function logPrune(){const d=+(get.settings().logKeep??365);if(!d)return 0;const cut=addK(todayK(),-d);let n=0;get.all('daylog').forEach(r=>{if(r.date&&r.date<cut){remove(r.id);n++;}});get.all('weeklog').forEach(r=>{if(r.week&&r.week<cut){remove(r.id);n++;}});return n;}
const csvQ=v=>{const t=v==null?'':Array.isArray(v)?v.join('; '):String(v);return /[",\n;]/.test(t)?`"${t.replace(/"/g,'""')}"`:t;};
function logCsv(){const rows=[['date','bed','wake','energy','mood','stress','stress causes','day rating','where','work start','work end','people time','focus breaks','more of','less of','good thing','hard thing','looking forward','win']];const W=new Map(get.all('weeklog').map(w=>[w.week,w]));
  get.all('daylog').sort((a,b)=>a.date<b.date?-1:1).forEach(d=>{const w=W.get(k(weekStartOf(fromK(d.date))))||{};rows.push([d.date,d.bed,d.wake,(d.energy||[]).map(x=>`${fmtT(x.t)} ${x.v}`),d.mood,d.stress,d.stressWhy,d.rating,d.where,d.workStart,d.workEnd,(d.social||[]).map(x=>`${x.title}: ${x.v}`),(d.focusBreaks||[]).map(x=>`${x.m}/${x.plan} min ${x.why}`),w.more,w.less,...CK_LINES.map(([id])=>(d.lines||{})[id]),d.win]);});
  const dec=get.all('decision');if(dec.length){rows.push([]);rows.push(['decision','chose','weighed','look back','outcome']);dec.forEach(x=>rows.push([x.title,x.chose,x.weighed,x.lookBack,x.outcome]));}
  return rows.map(r=>r.map(csvQ).join(',')).join('\n');}
function logDownload(){try{const b=new Blob([logCsv()],{type:'text/csv'}),a=el('a',{href:URL.createObjectURL(b),download:`life-os-log-${todayK()}.csv`});document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);toast('Your log is downloading');}catch(e){toast('Couldn’t make the file');}}

/* ---------- Things to ask Claude (from Help) ---------- */
function asksPage(page,group){page.append(Caption('Copy one and paste it into Claude. Each works once Claude is connected in Settings › Claude.',{as:'p',style:'padding:0 var(--s1) var(--s2)'}));const g=group(null);CX_ASKS.forEach(([n,when,txt])=>g.append(Row({as:'div'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},n),el('small',{},when)),Button('Copy',{variant:'link',size:'sm',onclick:()=>cxCopy(txt,`“${n}” copied. Paste it into Claude.`)}))));}

/* ---------- Calendar: protected time as soft bands, anchors with a pin ---------- */
function protBands(dk){const s=get.settings();if(s.calProt===false)return[];const wd=monIdx(fromK(dk));return (s.protectedTimes||[]).filter(p=>(p.days||[]).includes(wd)).map(p=>{const a=tMin(p.from)||0,b0=tMin(p.to);const b=b0==null||b0<=a?1440:b0;return{from:a,to:b,title:p.title};});}
function protBandEls(dk,top,hpx){return protBands(dk).map(p=>el('div',{class:'protband',style:`top:${top(p.from)}px;height:${Math.max(4,(p.to-p.from)/60*hpx)}px`,'aria-hidden':'true'},el('span',{},p.title)));}
const calAnchorPin=e=>e&&e.rec&&e.rec.anchor&&get.settings().calAnchor!==false?el('span',{class:'anpin','aria-label':'Weekly anchor',html:ic('pin',IC.xs)}):null;

/* ---------- boot: light mode only, and an old log tidied ---------- */
function setxBoot(){try{const s=get.settings();if(s.mode&&s.mode!=='light')setSettings({mode:'light'});const lk=localStorage.getItem('lifeos-logprune');if(lk!==todayK()){localStorage.setItem('lifeos-logprune',todayK());setTimeout(logPrune,4000);}}catch(e){}}

/* ---------- Your week: working hours learn your real hours; how full a day should be ---------- */
function setxRealHoursOf(){const L=get.all('daylog').filter(d=>d.workStart&&d.workEnd&&d.date>=addK(todayK(),-42)&&monIdx(fromK(d.date))<5);if(L.length<5)return null;const med=a=>{const x=[...a].sort((p,q)=>p-q);return x[Math.floor(x.length/2)];};
  return{from:Math.round(med(L.map(d=>tMin(d.workStart)))/5)*5,to:Math.round(med(L.map(d=>tMin(d.workEnd)))/5)*5,n:L.length};}
function setxRealHours(g){const r=setxRealHoursOf();if(!r)return;const J=jobsOf(get.settings()),sh=(J[0]&&(J[0].shifts||[])[0])||null;if(sh&&Math.abs((sh.start??0)-r.from)<15&&Math.abs((sh.end??0)-r.to)<15)return;
  g.append(condRow(Row({as:'div'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'You actually work'),el('small',{},`${fmtT(r.from)} – ${fmtT(r.to)}, from ${r.n} logged weekdays`)),J[0]&&sh?Button('Use these',{variant:'link',size:'sm',onclick:()=>{const s=get.settings(),jobs=JSON.parse(JSON.stringify(jobsOf(s)));jobs[0].shifts=jobs[0].shifts.map((x,i)=>i===0?Object.assign({},x,{start:r.from,end:r.to}):x);setSettings({jobs});toast(`Working hours now ${fmtT(r.from)} – ${fmtT(r.to)}`);App.refresh();}}):null)));}
function fullDaySheet(){let inst;const s=get.settings(),C=Object.assign({mode:'items',full:6},s.capacity||{});let full=C.full||6,free=(s.workStyle||{}).free||60;
  inst=openSheet({title:'How full a day should be',left:{label:'Cancel'},right:{label:'Save',onclick:()=>{setSettings({capacity:Object.assign({},C,{mode:C.mode==='hours'?'hours':'items',full}),workStyle:Object.assign({},get.settings().workStyle||{},{free})});inst.close();App.refresh();}},build:b=>{const draw=()=>{b.replaceChildren(Caption('Studio and Claude plan to this. Anything past it shows a heads-up.',{as:'p',style:'padding:0 var(--s1) var(--s3)'}),el('div',{class:'list'},
    C.mode==='hours'?setRow('Hours of work',null,`${C.hours} hours`,()=>{inst.close();filterSheet({capacity:true});}):Row({as:'div',style:'display:block;padding-block:var(--s3)'},el('b',{style:'font-weight:var(--fw-medium)'},'Tasks in a full day'),el('div',{style:'margin-top:var(--s2)'},seg([[4,'4'],[5,'5'],[6,'6'],[8,'8'],[10,'10']],full,v=>{full=+v;draw();}))),
    Row({as:'div',style:'display:block;padding-block:var(--s3)'},el('b',{style:'font-weight:var(--fw-medium)'},'Free time you like'),el('div',{style:'margin-top:var(--s2)'},seg([[30,'30 min'],[60,'1 hr'],[120,'2 hr'],[180,'3 hr']],free,v=>{free=+v;draw();}))),
    Row({style:'color:var(--action-text);font-weight:var(--fw-medium)',onclick:()=>{inst.close();filterSheet({capacity:true});}},C.mode==='hours'?'Count tasks instead':'Count hours instead')));};draw();}});}

/* ---------- Smart › what Life OS learns, with each learner's latest finding ---------- */
function learnRows(g,ctx){const s=get.settings();let found={};try{learnAll().forEach(x=>{if(x.learner&&!found[x.learner])found[x.learner]=x.title;});}catch(e){}
  LEARNERS.forEach(([id,n,sub])=>{let sb=found[id]||sub;if(id==='hours'){try{const bh=sm2BestHours();if(bh)sb=`${fmtT(bh.start)} – ${fmtT(bh.end)}`;}catch(e){}}
    setToggle(ctx,g,null,n,String(sb).replace(/<[^>]+>/g,''),learnOn(id),v=>{const L=new Set(get.settings().learnOff||[]);v?L.delete(id):L.add(id);setSettings({learnOff:[...L]});});
    if(id==='hours'&&learnOn(id))setToggle(ctx,g,null,'Offer to block them on Today','Mornings: block your Top 3 then',s.sm_best!==false,v=>setSettings({sm_best:v}));});}
