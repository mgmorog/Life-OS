/* ---------- Google Calendar: read-only, through the viewer's own connection ---------- */
const Gcal={events:[],status:'off',last:null,msg:'',mcp:null,_byDay:null,
  on(dk){if(!get.settings().calendar.on||!this.events.length)return[];if(!this._byDay||this._bySig!==get.settings().calendar.declined)this.index();return this._byDay[dk]||[];},
  index(){const by={},s=get.settings().calendar;this._bySig=s.declined;this.events.forEach(ev=>{if(ev.status==='cancelled')return;const me=(ev.attendees||[]).find(a=>a.self);if(me&&me.responseStatus==='declined'&&!s.declined)return;const base={kind:'gcal',id:'g-'+ev.id,rec:{title:ev.summary,ev},title:ev.summary||'(No title)',color:colorHex('slate'),done:false,area:null};
      if(ev.start&&ev.start.date){let d=ev.start.date.slice(0,10);const end=(ev.end&&ev.end.date||ev.start.date).slice(0,10);do{(by[d]=by[d]||[]).push(Object.assign({},base,{time:null}));d=addK(d,1);}while(d<end);}
      else if(ev.start&&ev.start.dateTime){let a=new Date(ev.start.dateTime);const b=new Date((ev.end&&ev.end.dateTime)||ev.start.dateTime);for(let i=0;i<14;i++){const dk=k(a),t=a.getHours()*60+a.getMinutes(),next=new Date(a.getFullYear(),a.getMonth(),a.getDate()+1),stop=b<next?b:next;(by[dk]=by[dk]||[]).push(Object.assign({},base,{time:t,dur:Math.max(15,Math.round((stop-a)/6e4))}));if(b<=next)break;a=next;}}});this._byDay=by;},
  async start(){if(PWA.on)return;try{const c=JSON.parse(localStorage.getItem('lifeos-gcal')||'null');if(c&&c.events){this.events=c.events;this.last=c.at;}}catch(e){}if(get.settings().calendar.on)this.sync();},
  refreshIfStale(){if(get.settings().calendar.on&&(!this.last||Date.now()-this.last>15*6e4))this.sync();},
  async sync(){
    this.status='syncing';App.refresh();
    try{if(!this.mcp)this.mcp=window.claude&&window.claude.use?await window.claude.use('mcp'):null;
      if(!this.mcp){this.status='error';this.msg=PWA.on?'Google Calendar in the home-screen app is coming in a later update. It still works in Life OS on claude.ai.':'Calendar isn’t available in this view. Open Life OS on claude.ai.';App.refresh();return;}
      const from=addK(todayK(),-14),to=addK(todayK(),180);let token,out=[];
      for(let i=0;i<8;i++){const input={startTime:`${from}T00:00:00`,endTime:`${to}T23:59:59`,pageSize:250,orderBy:'startTime'};if(token)input.pageToken=token;const res=await this.mcp.callTool('Google Calendar','list_events',input);const p=res.payload||{};out=out.concat((p.events||[]).map(e=>({id:e.id,summary:e.summary,start:e.start,end:e.end,status:e.status,attendees:(e.attendees||[]).filter(a=>a.self).map(a=>({self:true,responseStatus:a.responseStatus})),location:e.location,htmlLink:e.htmlLink})));token=p.nextPageToken;if(!token)break;}
      this.events=out;this._byDay=null;this.last=Date.now();this.status='ok';this.msg='';try{localStorage.setItem('lifeos-gcal',JSON.stringify({events:out,at:this.last}));}catch(e){}
    }catch(e){this.status='error';const c=e&&e.code;this.msg=c==='server_not_connected'||c==='server_not_found'?'Google Calendar isn’t connected to your Claude account. Connect it in Claude’s settings, then try again.':c==='needs_reauth'?'Google Calendar needs you to sign in again in Claude’s settings.':c==='approval_required'?'Life OS needs your approval to read your calendar. Tap Sync now and allow it.':c==='not_granted'||c==='consent_required'?'Life OS doesn’t have permission to read your calendar. Reload the page and allow it when asked.':c==='rate_limited'?'Too many requests. Try again in a minute.':'Couldn’t reach Google Calendar. Try again in a moment.';}
    App.refresh();
  },
  clear(){this.events=[];this._byDay=null;this.last=null;this.status='off';try{localStorage.removeItem('lifeos-gcal');}catch(e){}},
  details(e){const ev=e.rec.ev||{},a=e.time!=null?fmtRange(e.time,e.time+e.dur):'All day';openSheet({title:'Calendar event',build:b=>{b.append(Card({as:'div'},el('h2',{style:'margin-top:0'},e.title),el('p',{class:'sub'},a),ev.location?el('p',{class:'sub'},ev.location):null),Caption(ev.src?`This comes from ${ev.src}. Change it there and it updates here.`:'This comes from Google Calendar. Change it there and it updates here.',{as:'p'}),/^https:\/\//.test(ev.htmlLink||'')?el('a',{class:'btn line block',href:ev.htmlLink,target:'_blank',rel:'noopener'},'Open in Google Calendar'):null);}});}
};
/* ---------- Settings ---------- */
const APP_VER=419;
const WHATS_NEW=['Pick the days you shave in Skincare: tap •••, More options, then Shave days. Your after-shave steps show only on those mornings.','A task can ask you for a number when you tick it. Open a task, then More details and Ask me to log.','Send your scale’s readings from Apple Health with a Shortcut. The steps are in Settings, under Shortcuts & Siri.','Meds and supplements can be weekly now. Pick Weekly under How often, then the days. It comes due only on those days, with its own row on Today.','Care shows once in Health: in Modules until something is coming up or due, then as its own card. Empty cards in Personal growth and Finances wait the same way.','Hide sections you don’t use on a life area page: tap + then Edit this page, and switch them off. Goals and habits can move on their own now too.','Star a product on your Skincare shelf to mark it a favorite, then tap Favorites to see just those.','On life area pages, habits now sit under the goal they move, with small circles for the week. Habits without a goal get their own list.','A routine shows on a life area page only if you gave it that life area.','Life area pages list only loose tasks. Tasks that belong to a goal stay on that goal’s page and on Today.','Routine steps tick off one by one, and any step can hold sub-steps. Tap a step to open them.','A Skincare step opens into your products in order. Ticks stay in step with the Skincare page.','Skincare and other habits inside a routine stop showing twice on days that routine runs.','New in Health: Meds and supplements. Dose, time, refills and as-needed doses, on Today or as a routine step.','Habit, routine and task rows on life area pages open when you tap them.'];
/* an unread What's new counts as one thing in the Inbox (its badge) until it's opened or dismissed */
function newVerN(){const s=get.settings();return typeof s.seenVer==='number'&&s.seenVer<APP_VER?1:0;}
function whatsNewCard(){if(!newVerN())return null;return el('div',{class:'focus-chip wncard'},IconTile(null,{html:ic('star',IC.sm),style:'border-radius:var(--r-row)'}),el('button',{class:'grow small',style:'text-align:left;min-height:var(--size-32)',onclick:()=>{whatsNew();App.refresh();}},`What’s new in Life OS ${APP_VER}`),el('button',{class:'fa',onclick:()=>{whatsNew();App.refresh();}},'See ›'),IconButton('Dismiss',{size:'sm',html:ic('x',IC.xs),onclick:()=>setSettings({seenVer:APP_VER})}));}
function whatsNew(){setSettings({seenVer:APP_VER});const inst=openSheet({title:`What’s new in ${APP_VER}`,left:{label:'Close'},build:b=>b.append(el('div',{class:'list'},WHATS_NEW.map(t=>Row({as:'div',style:'align-items:flex-start;padding-block:var(--s3)'},el('span',{style:'display:grid;color:var(--action-text);margin-top:var(--nudge)',html:ic('check',IC.sm)}),el('span',{class:'grow'},t)))))});return inst;}
let lastTS=null;
function sysTextZoom(){try{const p=document.createElement('span');p.style.font='-apple-system-body';if(!p.style.font)return 1;p.textContent='x';document.body.append(p);const px=parseFloat(getComputedStyle(p).fontSize)||17;p.remove();return Math.max(.88,Math.min(1.4,Math.round(px/17*100)/100));}catch(e){return 1;}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(get.settings().textSize||'auto')==='auto')applyPrefs();});
/* v331 · number format: the device's, or one you pick */
function numLoc(){try{const v=get.settings().numFmt;return v&&v!=='auto'?v:undefined;}catch(e){return undefined;}}
function applyPrefs(){const s=get.settings(),c=document.documentElement.classList;const ts=s.textSize||'auto';if(lastTS&&lastTS!==ts&&typeof textSizeGlide==='function')textSizeGlide(lastTS,ts);lastTS=ts;/* v232 · Automatic follows iPhone Settings › Display › Text Size (WebKit's -apple-system-body); elsewhere it equals Default */
  {const z=ts==='auto'?sysTextZoom():1;c.toggle('t-auto',ts==='auto'&&Math.abs(z-1)>.01);document.documentElement.style.setProperty('--tzoom',String(z));}
  c.toggle('t-large',s.textSize==='large');c.toggle('t-larger',s.textSize==='larger');c.toggle('a-bold',!!s.bold);c.toggle('a-borders',!!s.borders);c.toggle('a-contrast',!!s.contrast);c.toggle('a-motion',!!s.reduceMotion);c.toggle('a-solid',!!s.solid);c.toggle('a-half',!!s.halfSheets);c.toggle('a-pane',s.sidePane!==false);c.toggle('a-calm',!!s.motionCalm&&!s.reduceMotion);c.toggle('a-cb',!!s.cbSafe);c.toggle('a-hideempty',!!s.hideEmpty);c.toggle('a-sticky',!!s.stickyHeads);c.toggle('a-fill',s.fillActive!==false);try{renameApply();}catch(e){}c.toggle('c-fade',s.completed==='fade');c.toggle('c-hide',s.completed==='hide');}
/* v359 · a hub row speaks only when something needs you */
function backupHint(s){const le=s.lastExport,days=le?Math.floor((Date.now()-le)/864e5):null;if(store.mode==='synced'){if(days!=null&&days>=30)return`Last backup ${Math.round(days/7)} weeks ago`;if(days==null&&s.onboardedAt&&Date.now()-s.onboardedAt>30*864e5)return'No backup yet';return null;}if(days==null)return'No backup yet';return days>=14?`Last backup ${Math.round(days/7)} weeks ago`:null;}
function hubHint(id){try{const s=get.settings();if(id==='notify'&&PWA.on&&!PWA.pushOn())return'Off on this phone';if(id==='data')return backupHint(s);}catch(e){}return null;}
/* v359 · where a setting lives: page › group, read once from each page */
let SET_GROUPS=null;
function setGroups(){if(SET_GROUPS)return SET_GROUPS;const S=App.state,keep=S._tdEdit,M={};SET_PAGES.forEach(([id])=>{try{const d=el('div',{});viewSetPage(d,id);let g=null;d.querySelectorAll('.slabel, b').forEach(n=>{if(n.classList&&n.classList.contains('slabel')){g=n.textContent.trim();return;}const t=n.textContent.trim();if(t&&g&&!M[id+'|'+t])M[id+'|'+t]=g;});}catch(e){}});S._tdEdit=keep;S.setFocus=S.setFocus||null;return(SET_GROUPS=M);}
function setWhere(l,id){const pg=SET_PAGES.find(x=>x[0]===id),n=pg?pg[1]:id==='modules'?'Modules':id==='help'?'How Life OS works':'Settings';const g=setGroups()[id+'|'+l];return g&&g!==n?`${n} › ${g}`:n;}
/* v359 · arriving from search: the row scrolls into view and glows for a moment */
function setLand(page){const S=App.state,l=S.setFocus;if(!l)return;S.setFocus=null;setTimeout(()=>{const b=[...page.querySelectorAll('b')].find(x=>x.textContent.trim()===l);const r=b&&b.closest('.li,[role=switch],div,button');if(!r)return;const row=b.closest('.li')||r;row.scrollIntoView({block:'center',behavior:motionOK()?'smooth':'auto'});row.classList.add('setflash');setTimeout(()=>row.classList.remove('setflash'),2200);},260);}
/* v359 · a drag handle, the same one the order sheets use */
const gripEl=label=>el('span',{class:'grip','aria-label':`Drag ${label} to reorder`,html:sv('<circle cx="9" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="18" r="1"/>',18)});
/* v359 · a live Today header at the top of Settings › Today */
function todayPreview(s){const d=today(),icons=hdIconsOf(s).map(id=>{if(id==='rewards'){try{const st=rwDay(todayK());if(st.total)return el('span',{class:'tpvi',html:rwRingSvg(st,26)});}catch(e){}return el('span',{class:'tpvi',html:ic('star',IC.md)});}return el('span',{class:'tpvi',html:ic(({inbox:'inbox',search:'search',done:'check',focus:'time'})[id]||'grid',IC.md)});});
  const note=s.todayNote&&s.todayNote.t?String(s.todayNote.t):null;let wx=null;if(s.weather){const w=wxCache();wx=w&&w.hi!=null?`${WX_CODE(w.code)[0]} · ${w.hi}° / ${w.lo}° · ${Math.round(w.rain||0)}% rain`:'Weather shows here';}
  return el('div',{class:'tdprev','aria-label':'Preview of the top of Today'},el('div',{class:'tdp1'},el('b',{class:'tdpdate'},d.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})),el('span',{class:'tdpic'},...icons,el('span',{class:'tpvi tpdots'},'•••'))),wx?el('small',{},wx):null,note?el('div',{class:'tdpnote'},note):null,el('small',{class:'tdpcap'},'Preview · changes as you set things below'));}
/* v359 · swipe choices explain themselves, and a row shows what each swipe does */
const SWIPE_SAY={auto:'What each list usually does',done:'Marks it finished',edit:'Opens the task',tomorrow:'Moves it to tomorrow',nextweek:'Moves it to next week',priority:'Marks it high priority',delete:'Moves it to Recently deleted',none:'The swipe does nothing'};
function swipeOpts(side){return SWIPE_ACTS.map(([v,l])=>[v,l,v==='auto'?(side==='right'?'Done on most lists':'Tomorrow on most lists'):SWIPE_SAY[v]]);}
function swipeDemo(s){const nm=(k,d)=>{const v=k||'auto';if(v==='auto')return d;if(v==='none')return null;return(SWIPE_ACTS.find(x=>x[0]===v)||[0,d])[1];};const R=nm(s.swipeR,'Done'),L=nm(s.swipeL,'Tomorrow');
  return Row({as:'div',cls:'swdemo','aria-hidden':'true'},el('div',{class:'swtrack'},R?el('span',{class:'swa r'},R):el('span'),el('span',{class:'swrow'},el('span',{class:'tickp'}),'Pay rent'),L?el('span',{class:'swa l'},L):el('span')));}
/* v359 · Under task titles shows a real row that follows the switches */
function rowDetailsPreview(L){const on=id=>!(L.find(x=>x.id===id)||{}).hidden,bits=[['date','Fri'],['area','Finances'],['steps','1 of 3'],['status','◐ In progress'],['tags','@home'],['fields','$1,450'],['link','Move apartments']].filter(([id])=>on(id)).map(x=>x[1]);
  return el('div',{class:'list rdprev'},Row({as:'div'},el('span',{class:'tickp'}),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Pay rent'),bits.length?el('small',{},bits.join(' · ')):null)));}
/* v359 · the Home Screen icon can follow the palette */
const AI_PAL=['sage','ocean','plum','clay','slate'];
function appIconMatch(s){return s.appIconMatch??!s.appIcon;}
function appIconOf(s){return appIconMatch(s)?(AI_PAL.includes(s.palette)?s.palette:'sage'):(s.appIcon||'sage');}
/* v359 · each font choice written in its own face */
function fontFaces(g,fams){const sg=g.lastElementChild&&g.lastElementChild.querySelector('.seg');if(!sg)return;[...sg.querySelectorAll('button')].forEach((b,i)=>{if(fams[i])b.style.fontFamily=fams[i];});}
/* v359 · a tiny tick that moves the way your Motion choice does */
function motionDemo(s){const lv=s.reduceMotion?'minimal':s.motionCalm?'calm':'full',play=App.state._mdemo&&Date.now()-App.state._mdemo<1500;
  const r=Row({as:'div',cls:'mdemo m-'+lv+(play?' play':'')},el('span',{class:'mdtick','aria-hidden':'true',html:ic('check',IC.xs)}),el('span',{class:'grow'},'Water the plants'),Button('Play',{variant:'link',size:'sm',onclick:e=>{const x=e.currentTarget.closest('.mdemo');x.classList.remove('play');void x.offsetWidth;x.classList.add('play');}}));return r;}
function celebSheet(){const O=[['flow','Full'],['subtle','Subtle'],['off','Off']];let inst;const draw=b=>{const cb=celebOf(get.settings()),set=(k,v)=>{setSettings({celebBy:Object.assign({},celebOf(get.settings()),{[k]:v})});draw(b);App.refresh();};const g=el('div',{class:'list'});
  setSeg(g,'Tasks','When you tick a task off',O,cb.task,v=>set('task',v));setSeg(g,'Habits','Check-ins and streak milestones',O,cb.habit,v=>set('habit',v));setSeg(g,'Big wins','Goals reached and plans filled',O,cb.big,v=>set('big',v));b.replaceChildren(g);};
  inst=openSheet({title:'Celebrations',left:{label:'Close'},build:b=>draw(b)});}
/* v359 · erasing everything: see what goes, back up first, then type ERASE */
function eraseAll(){[...recs.keys()].forEach(i=>remove(i,{silent:true,hard:true}));['lifeos-recent','lifeos-searches','lifeos-gcal','lifeos-capture-draft'].forEach(x=>{try{localStorage.removeItem(x);}catch(e){}});Gcal.clear();App.state.sel=todayK();App.go('today');toast('Everything erased');}
function eraseSheet(){const C={};[...recs.values()].forEach(r=>{if(r.kind&&r.kind!=='settings')C[r.kind]=(C[r.kind]||0)+1;});const N=[['task','task'],['habit','habit'],['goal','goal'],['idea','idea'],['entry','entry','entries']].filter(([k])=>C[k]).map(([k,n,pl])=>`${C[k]} ${C[k]===1?n:(pl||n+'s')}`);
  let inst,typed='';const go=Button('Erase all data',{variant:'secondary',full:true,disabled:true,style:'color:var(--overdue);margin-top:var(--s3)',onclick:()=>{if(typed!=='ERASE')return;inst.close();eraseAll();}});
  inst=openSheet({title:'Erase all data',left:{label:'Cancel'},build:b=>{b.append(Caption((N.length?`This erases ${N.join(', ')} and everything else`:'This erases everything')+(store.mode==='synced'?', from your account on every device.':', on this device.')+' It can’t be undone.',{as:'p',style:'padding:0 var(--s1) var(--s3)'}),
    Button('Download a backup first',{variant:'secondary',full:true,onclick:e=>exportFill(e.currentTarget,()=>exportData(false))}),el('div',{style:'margin-top:var(--s4)'},fieldTitle('f-erase','Type ERASE to confirm','ERASE','',v=>{typed=String(v||'').trim().toUpperCase();go.disabled=typed!=='ERASE';}).wrap),go);}});}
/* v358 · a one-tap action in a list: a soft spark in front so it reads as something to tap */
function quickRow(label,sub,on){return Row({style:'',onclick:on},el('span',{class:'pplus',html:ic('spark',IC.xs)}),el('span',{class:'grow',style:'text-align:left'},el('b',{style:'font-weight:var(--fw-medium);color:var(--action-text)'},label),sub?el('small',{},sub):null));}
function setRow(label,sub,val,on){return Row({style:'',onclick:on},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},label),sub?el('small',{},sub):null),val?Caption(val,{as:'span','data-roll':'sr:'+label}):null,on&&(!val||/App\.go|setpage/.test(String(on)))?RowEnd('chevron'):null);}/* v321 · any row that opens something without showing a value gets a chevron */
/* v317 · one icon per page, no two alike; Connections folded into Calendars */
const SET_PAGES=[['today','Today','','sun'],['tasks','Tasks, habits & capture','','task'],['reviews','Reviews','','clip'],['planning','Planning & availability','','time'],['areas','Life areas','','leaf'],['display','Appearance','','palette'],['motion','Accessibility & motion','','shapes'],['formats','Formats & start','','globe'],['nav','Bottom bar & More','','pin'],['learners','Learners','','spark'],['areastart','Starting values by area','','list'],['rewards','Rewards','','star'],['calendar','Calendars','','cal'],['notify','Notifications','','bell'],['data','Data & help','','shield'],['holidays','Holidays & days off','','flag'],['fields','Fields, tags & statuses','','list'],['smart','Smart','','spark']];
const SET_ALIAS={capture:'tasks',datetime:'formats',access:'motion',privacy:'formats',help:'data',connect:'calendar'};
/* every setting, so search on Settings can jump straight to its page */
const SET_INDEX=[['Rewards','rewards'],['Day ring','rewards'],['Personal bests','rewards'],['Streaks on habit cards','rewards'],['Streak freezes','rewards'],['Weekly score','rewards'],['Area levels','rewards'],['Badges','rewards'],['Idea garden','rewards'],['Tomorrow forecast','rewards'],['Earned palettes','display'],['Holidays','holidays'],['Public holidays','holidays'],['Days off','holidays'],['Observed dates','holidays'],['Work days','planning'],['Work hours','planning'],['Protect evenings','planning'],['Daily capacity','planning'],['Suggest where things fit','planning'],
 ['Carry over unfinished tasks','today'],['Show what’s due from life areas','today'],['Finished items','tasks'],['Default habit target','tasks'],['Plan habits in Studio','tasks'],['New captures land in','tasks'],['Clear old ideas','tasks'],['Confirm each capture','tasks'],['Sort tasks by','tasks'],['Focus session length','tasks'],
 ['Top 3','today'],['Plan tomorrow','today'],['Change with the time of day','today'],['Add a card to Today','today'],['Starter set','today'],['Review day','reviews'],['Card on Today','reviews'],['Review reminder','notify'],['Week in numbers','reviews'],['What the weekly review covers','reviews'],['Monthly review','reviews'],['Quarterly review','reviews'],['Inbox nudge','today'],['Goal check-ins','today'],['Daily health check-in','today'],['Quiet hours','notify'],['Notifications','notify'],['Reminders','notify'],['Morning notification','notify'],['Afternoon notification','notify'],['Evening notification','notify'],['App icon badge','notify'],['Work hours reminder','notify'],
 ['Apple Calendar','calendar'],['Calendar link','calendar'],['Google Calendar','calendar'],['Calendars you bring in','calendar'],['iCloud or Outlook calendar','calendar'],['Life areas','areas'],['Custom area','areas'],
 ['Open the app to','display'],['Text size','display'],['Bold text','display'],['Stronger borders','display'],['Higher contrast text','display'],['Reduce motion','display'],['Haptics','display'],['Celebration','display'],['Timer chime','tasks'],['Breaks between focus sessions','tasks'],['Check-in notes','tasks'],['Shortcut links','tasks'],['Shifts on Calendar','planning'],['Week starts on','planning'],['Bottom bar labels','nav'],['Time format','display'],['Time zone','display'],['Currency','display'],['Number format','display'],['Reduce transparency','display'],['Hide money amounts','display'],['Formats','display'],
 ['Import tasks','data'],['What’s new','help'],['Export','data'],['Back up','data'],['Restore from a backup','data'],['Example data','data'],['Erase all data','data'],['Sign out','data'],['Check for updates','data'],['Help','help'],['How Life OS works','help'],['Replay setup','help'],['What’s new','data'],['Getting started','help'],['Tips','help'],
 ['Bottom bar','nav'],['Modules','areas']];
SET_INDEX.push(['Add from anywhere','tasks'],['Theme days','planning'],['Breathing room after events','planning'],['Morning plan','planning'],['Evening shutdown','planning'],['Fill the gap','planning'],['Someday check','planning'],['What if…','planning'],['Weather on Today','today'],['Your own words','tasks'],['Learn from my history','smart'],['Learners','smart'],['See what’s been noticed','smart'],['Modes','today'],['Share your setup','data'],['Side panel on wide screens','display'],['Grow from the tap','display'],['Swipe between days','display'],['Row details','tasks'],['Task sheet','tasks'],['Swipe right','tasks'],['Swipe left','tasks'],['Half-height pickers','display'],['App lock','display'],['Daily backups','data'],['Change history','data'],['Layout history','data'],['Fields','fields'],['Task statuses','fields'],['Tags','fields'],['Starting values by area','fields'],['Home Screen icon','display'],['Quiet during focus','notify'],['Default length','tasks'],['Default reminder','tasks'],['Year starts in','planning'],['Studio opens to','planning'],['Calendar display','calendar'],['Header icons','today'],['Pinned note','today'],['Quiet weekends','today'],['Celebrate tasks','display'],['Celebrate habits','display'],['Celebrate big wins','display'],['Motion','display'],['Color-blind friendly status','display'],['Relative dates','display'],['Hide what’s empty','display'],['Sticky section headers','display'],['Filled icons when active','display'],['Rename things','display'],['Accent strength','display'],['Corners','display'],['Cards','display'],['Body font','display'],['Reset to defaults','display'],['Light or dark mode','display'],['Palette and accent color','display'],['Title font','display'],['Background','display'],['Density','display'],['Date format','display']);
/* v358 · Display & motion is three pages, Bottom bar is a page, and Today owns every card that shows on Today */
{const MV={motion:['Stronger borders','Higher contrast text','Reduce motion','Haptics','Celebration','Celebrate tasks','Celebrate habits','Celebrate big wins','Motion','Color-blind friendly status','Reduce transparency','Half-height pickers','Side panel on wide screens','Grow from the tap'],formats:['Open the app to','Time format','Time zone','Currency','Number format','Hide money amounts','Formats','Relative dates','Date format','App lock'],today:['Morning plan','Evening shutdown','Fill the gap','Someday check','Card on Today','Swipe between days','Tomorrow forecast','Day ring'],nav:['Bottom bar','Bottom bar labels'],areastart:['Starting values by area'],learners:['Learners']};
 SET_INDEX.forEach(x=>{for(const id in MV)if(MV[id].includes(x[0]))x[1]=id;});
 ['What if…','Half-height pickers'].forEach(l=>{const i=SET_INDEX.findIndex(x=>x[0]===l);if(i>=0)SET_INDEX.splice(i,1);});
 SET_INDEX.push(['Week numbers','calendar'],['Open blocks as a card','calendar'],['Time block reminder','calendar'],['All-day reminder','calendar'],['Plan tomorrow from','today'],['Celebrations','motion'],['Match palette','display'],['Nudges','today'],['Moments','today']);
 SET_INDEX.push(['This time last year','today'],['One suggestion on Today','today'],['Review day card','today'],['Tap + to','nav'],['Hold + for','nav'],['More page','nav'],['Four tabs','nav'],['Shortcuts & Siri','tasks'],['Ideas before the Inbox nudge','today']);}
/* other words people use for a setting */
const SET_WORDS={'Add from anywhere':'shortcuts siri share sheet email inbox api','Theme days':'theme day admin errands monday','Breathing room after events':'buffer gap meetings','Morning plan':'morning good morning plan','Evening shutdown':'evening shutdown end of day','Fill the gap':'free time gap suggest','Someday check':'someday old tasks','What if…':'what if day off plan week','Weather on Today':'weather forecast temperature rain','Your own words':'shorthand abbreviation expand text replacement','Learn from my history':'smart learning ai suggestions patterns insights','Learners':'smart learning suggestions','See what’s been noticed':'insights patterns noticed suggestions','Modes':'work personal vacation mode focus areas','Share your setup':'export import setup template share','Side panel on wide screens':'desktop computer two pane panel split','Grow from the tap':'animation zoom open page','Swipe between days':'swipe today day next previous gesture','Arrange this page':'reorder hide sections page layout','Row details':'meta under title row show hide','Task sheet':'fields hide notes photos steps priority sheet','Swipe right':'swipe gesture done','Swipe left':'swipe gesture tomorrow delete','Half-height pickers':'sheet half picker height','App lock':'lock passcode face id privacy pin secure','Daily backups':'backup automatic nightly restore','Change history':'undo history edits','Layout history':'layout restore undo','Fields':'custom fields properties columns attributes formula rating money','Task statuses':'status in progress waiting blocked','Tags':'tags labels context tag groups','Starting values by area':'defaults area new tasks','Home Screen icon':'app icon color color home screen','Quiet during focus':'focus timer reminders hold wait notifications','Default length':'duration minutes new task','Default reminder':'reminder alert new task','Year starts in':'fiscal year quarter','Studio opens to':'default view week month quarter','Opens to':'calendar default view','Calendar display':'show tasks habits blocks calendar','Four tabs':'bottom bar plus tabs','Header icons':'inbox search rewards ring top icons','Pinned note':'note pin reminder quote','Quiet weekends':'weekend saturday sunday work rest','Fold':'collapse fold card','Celebrate tasks':'celebration halo confetti animation','Celebrate habits':'celebration streak milestone','Celebrate big wins':'celebration goal petals','Motion':'animation reduce calm minimal movement','Color-blind friendly status':'color blind colorblind red green accessibility','Relative dates':'days ago in days','Hide what’s empty':'empty nothing here hide','Sticky section headers':'sticky headings scroll','Filled icons when active':'fill icon tab active','Rename things':'rename names words call studio planner areas roles','Accent strength':'color color bold soft green intensity','Corners':'rounded radius square crisp','Cards':'shadow outline outlined flat border','Body font':'typeface text font system rounded','Reset to defaults':'restore default undo settings','Light or dark mode':'dark mode theme appearance night','Palette and accent color':'color colors theme accent','Text size':'font bigger smaller','Reduce motion':'animation','Notifications':'alerts push','Bottom bar':'tabs navigation','Erase all data':'reset delete','Back up':'backup export save','Week starts on':'monday sunday','Holidays':'thanksgiving christmas federal bank holiday vacation','Days off':'holiday pto time off'};
const icRow=(i,n,val,on)=>Row({style:'',onclick:on},IconTile(null,{html:ic(i,IC.md)}),el('span',{class:'grow',style:val?'flex:none':null},el('b',{style:'white-space:nowrap'},n)),val?el('span',{class:'small muted clip',style:'flex:1;min-width:0;text-align:right','data-roll':'sr:'+n},val):null,RowEnd('chevron'));
function viewPrefs(root){
  const s=get.settings(),S=App.state,page=el('div',{class:'page'});
  page.append(pageHead('Settings',null,{icon:'gear'}));
  /* v387 · What's new lives here (More shows a dot on the gear) */{const wn=whatsNewCard();if(wn)page.append(wn);}
  const goPage=id=>['help','archive','trash'].includes(id)?App.go(id):id==='modules'?App.go('modules'):id==='foundation'?App.go('foundation'):App.go('setpage',{id});
  const res=el('div',{class:'setres'}),body=el('div',{class:'setbody'});
  const draw=v=>{const q=v.trim().toLowerCase();res.innerHTML='';body.style.display=q?'none':'';if(!q)return;const hits=SET_INDEX.filter(([l])=>l.toLowerCase().includes(q));
    const live=hits.length?setxLive([...new Set(hits.slice(0,12).map(h=>h[1]))].filter(id=>SET_PAGES.some(x=>x[0]===id))):new Map();if(q.split(/\s+/).length>=2&&typeof c3SetRow==='function')res.append(el('div',{class:'list',style:'margin-bottom:var(--s3)'},c3SetRow(v.trim())));res.append(hits.length?el('div',{class:'list'},hits.map(([l,id])=>setxResultRow(l,id,goPage,live))):Caption(`Nothing matches “${v.trim()}”.`,{as:'p',style:'padding:var(--s2) var(--s1)'}));};
  page.append(SearchField({id:'f-set-q',placeholder:'Search settings',value:S.setQ||'',cls:'setsearch',onInput:v=>{S.setQ=v;draw(v);}}),res,body);
  const pageMain=page;{const page=body;
  /* v317 · four short groups: your day, your look, what's connected, your data */
  const pgRow=pid=>{const[id,n,,i]=SET_PAGES.find(x=>x[0]===pid);return icRow(i,n,hubHint(id),()=>App.go('setpage',{id}));};
  setxHub(page,pgRow);
  }draw(S.setQ||'');
  root.append(pageMain);
}
/* a row that only exists while the switch above it is on; motion.js grows it in */
function condRow(n){if(n&&n.classList)n.classList.add('condrow');return n;}
/* Rename a custom area everywhere it's used: settings, items, module entries and their setups, notes */
/* Add or edit a custom area: its name and its icon. Editing also offers Delete. */
const AREA_PICK=()=>['leaf','star','heart','flame','sun','moon','spark','target','flag','compass','globe','books','palette','coins','users','plane','car','shield','bookmark','pin',...['Workouts','Reading','Gifts','Pet care','Plants and garden','Faith practice','Volunteering','Side business','Collections','Restaurants','Bucket list','Journal','Experiments','Home info'].map(n=>{const i=MOD_ICONS.findIndex(x=>x[0]===n);return i<0?null:'mi'+i;}).filter(Boolean)];
function areaEditSheet(old){const s=get.settings();let v=old||'',icon=(s.areaIcons||{})[old]||'leaf',inst;
  inst=openSheet({title:old?'Edit area':'New area',left:{label:'Cancel'},right:{label:old?'Save':'Add',onclick:()=>{const nw=v.trim();if(!nw)return;const cur=get.settings(),on=cur.areas||AREAS;
      if(!old){if([...on,...AREAS,...OPT_AREAS,...(cur.areaExtra||[])].includes(nw)){toast('There’s already an area with that name');return;}setSettings({areas:[...on,nw].sort((a,b)=>a.localeCompare(b)),areaExtra:[...new Set([...(cur.areaExtra||[]),nw])],areaIcons:Object.assign({},cur.areaIcons||{},{[nw]:icon}),foundation:{...(cur.foundation||{}),areas:true}});}
      else{if(nw!==old&&!renameArea(old,nw))return;const c2=get.settings();setSettings({areaIcons:Object.assign({},c2.areaIcons||{},{[nw]:icon})});}
      inst.close();}},
    build:b=>{const T=fieldTitle('f-area-ren','Name','e.g. Faith',v,x=>v=x);b.append(T.wrap);
      const grid=el('div',{class:'icpick'}),draw=()=>{grid.replaceChildren(...AREA_PICK().map(k=>el('button',{class:'icp'+(k===icon?' on':''),'aria-label':k,'aria-pressed':String(k===icon),html:ic(k,IC.lg),onclick:()=>{icon=k;draw();}})));};draw();
      b.append(SectionLabel('Icon'),grid);
      if(old)b.append(Button('Delete area',{variant:'text',full:true,style:'color:var(--overdue);margin-top:var(--s5)',onclick:()=>{inst.close();deleteArea(old);}}));
      if(!old)focusTitle(T.input);}});}
function renameArea(old,nw){const s=get.settings(),sw=a=>a===old?nw:a,ren=o=>{if(!o||!(old in o))return o;const c=Object.assign({},o);c[nw]=c[old];delete c[old];return c;};
  if((s.areas||[]).includes(nw)||(s.areaExtra||[]).includes(nw)||AREAS.includes(nw)||OPT_AREAS.includes(nw)){toast('There’s already an area with that name');return false;}
  [...recs.values()].forEach(r=>{let ch=null;if(r.area===old)ch=Object.assign({},r,{area:nw});if(r.hub===old)ch=Object.assign({},ch||r,{hub:nw});
    if(r.id===`cfg-${old}-${r.tool}`.replace(/\s/g,'')||r.id==='area-'+old){const nid=r.id==='area-'+old?'area-'+nw:`cfg-${nw}-${r.tool}`.replace(/\s/g,'');put(Object.assign({},ch||r,{id:nid}),{silent:true});remove(r.id,{silent:true,hard:true});return;}
    if(ch)put(ch,{silent:true});});
  setSettings({areas:(s.areas||[]).map(sw),areaExtra:(s.areaExtra||[]).map(sw),hubHidden:ren(s.hubHidden),hubShown:ren(s.hubShown),areaIcons:ren(s.areaIcons),customMods:(s.customMods||[]).map(m=>m.hub===old?Object.assign({},m,{hub:nw}):m)});return true;}
/* Deleting a custom area: offer the gentler option first (turn it off keeps everything), and Undo after */
function deleteArea(a){const s0=get.settings(),isOn=(s0.areas||AREAS).includes(a);
  const doDelete=()=>{const s=get.settings(),snap={areas:s.areas,areaExtra:s.areaExtra,areaIcons:s.areaIcons},moved=[];
    [...recs.values()].forEach(r=>{if(r.area===a){moved.push(r.id);put(Object.assign({},r,{area:null}),{silent:true});}});
    const ic2=Object.assign({},s.areaIcons||{});delete ic2[a];
    setSettings({areas:(s.areas||[]).filter(x=>x!==a),areaExtra:(s.areaExtra||[]).filter(x=>x!==a),areaIcons:ic2});
    toast(`${a} deleted`,()=>{moved.forEach(id=>{const r=get.id(id);if(r)put(Object.assign({},r,{area:a}),{silent:true});});setSettings(snap);});};
  const body='Its tasks, habits and goals stay, just without an area.';
  if(isOn)askConfirm({title:`Delete ${a}?`,body:'Turning it off hides it and keeps everything in it, ready for when you want it back. Deleting removes the area. Its tasks, habits and goals stay, just without an area.',yes:'Turn it off instead',danger:false,no:'Cancel',alt:{label:'Delete area',danger:true,onclick:doDelete},onYes:()=>{const s=get.settings();setSettings({areas:(s.areas||[]).filter(x=>x!==a)});}});
  else askConfirm({title:`Delete ${a}?`,body,yes:`Delete ${a}`,no:'Keep it',onYes:doDelete});}
function setToggle(ctx,g,icon,label,sub,val,fn){g.append(Switch({on:!!val,label,sub,onChange:v=>fn(v)}));}
function setSeg(g,label,sub,opts,val,fn){/* v359 · four or more choices open a picker from a row */if(opts.length>=4){const cur=opts.find(o=>o[0]===val)||opts[0];g.append(setRow(label,sub,cur[1],()=>pickOne(label,opts,cur[0],fn)));return;}g.append(Row({as:'div',style:'display:block;padding-block:var(--s3)'},el('b',{style:'font-weight:var(--fw-medium)'},label),sub?el('small',{},sub):null,el('div',{style:'margin-top:var(--s2)'},seg(opts,val,fn))));}
function zoneName(){try{const p=new Intl.DateTimeFormat(undefined,{timeZoneName:'long'}).formatToParts(new Date()).find(x=>x.type==='timeZoneName');if(p)return p.value;}catch(e){}return Intl.DateTimeFormat().resolvedOptions().timeZone||'';}
function workDaysText(days){const d=(days||[]).slice().sort((a,b)=>a-b);if(!d.length)return'None';if(d.length>2&&d[d.length-1]-d[0]===d.length-1)return`${WDN[d[0]]} to ${WDN[d[d.length-1]]}`;return d.map(i=>WDN[i]).join(', ');}
/* v337 · the settings each page owns, so Reset only touches that page */
const SET_RESET={display:['pageLayout','appIcon','hideEmpty','stickyHeads','fillActive','names','mode','palette','customAccent','bgTone','titleFont','accentStr','corners','cardStyle','bodyFont','textSize','bold','density'],
  motion:['sidePane','growTap','halfSheets','celebBy','motionCalm','cbSafe','borders','contrast','reduceMotion','solid','haptics','hapticLevel','celebrate'],
  formats:['startPage','clock','dateFmt','numFmt','currency','hideAmounts','relDates'],
  tasks:['rowHide','sheetHide','swipeR','swipeL','taskDur','taskRem','taskSort','completed','defaultHabitTarget','studioHabits','checkinNotes','captureTo','captureToast','ibAutoClear','focusLen','focusBreaks','chime'],
  reviews:['ck','weeklyReview','monthlyReview','quarterlyReview','reviewDay','rvNumbers','rvHabits','rvGoals','rvInbox'],
  planning:['defView','shiftBands','capacity','suggestOn','protectEvenings','quietWkd','meetMax','workMax']};
function resetSetPage(id,name){askConfirm({title:`Reset ${name}?`,body:'Every setting on this page goes back to how it started. Your items and other pages stay as they are.',yes:'Reset',no:'Cancel',onYes:()=>{const s=get.settings(),before={},patch={};SET_RESET[id].forEach(k=>{before[k]=s[k];patch[k]=k in DEFAULT_SETTINGS?JSON.parse(JSON.stringify(DEFAULT_SETTINGS[k])):undefined;});setSettings(patch);App.refresh();toast(`${name} reset`,()=>{setSettings(before);App.refresh();});}});}
/* v338 · rename things: your words for a few app names, swapped in everywhere text is shown */
const RENAME=[['studio','Studio','Planner'],['areas','Life areas','Roles'],['top3','Today’s priorities','Big rocks'],['inbox','Inbox','Capture'],['habits','Habits','Routines'],['goals','Goals','Aims']];
const renameSummary=s=>{const n=Object.values(s.names||{}).filter(Boolean).length;return n?`${n} renamed`:'Off';};
let renameMap=null,renameObs=null;
function renameApply(){const nm=get.settings().names||{},pairs=[];RENAME.forEach(([id,from])=>{const to=(nm[id]||'').trim();if(to&&to!==from){pairs.push([from,to]);if(/s$/.test(from)&&id!=='top3'){pairs.push([from.slice(0,-1),to.replace(/s$/,'')]);}}});
  const key=JSON.stringify(pairs);if(renameMap&&renameMap.key===key)return;if(renameObs){renameObs.disconnect();renameObs=null;}
  if(!pairs.length){if(renameMap&&renameMap.key!=='[]'){renameMap={key:'[]',re:null};App.refresh&&setTimeout(()=>App.refresh(),0);}else renameMap={key:'[]',re:null};return;}
  pairs.sort((a,b)=>b[0].length-a[0].length);const M=new Map(pairs);const re=new RegExp('\\b('+pairs.map(p=>p[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\b','g');renameMap={key,re,M};
  const walk=root=>{if(!root)return;if(root.nodeType===3){fix(root);return;}if(root.nodeType!==1||/^(TEXTAREA|INPUT|SCRIPT|STYLE)$/.test(root.tagName)||root.isContentEditable)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const pe=n.parentElement;return pe&&(pe.closest('textarea,input,[contenteditable=true],.norename'))?2:1;}});let n;const L=[];while((n=w.nextNode()))L.push(n);L.forEach(fix);
    root.querySelectorAll&&root.querySelectorAll('[aria-label],[placeholder]').forEach(e=>['aria-label','placeholder'].forEach(a=>{const v=e.getAttribute(a);if(v&&re.test(v)){re.lastIndex=0;e.setAttribute(a,v.replace(re,m=>M.get(m)));}re.lastIndex=0;}));};
  const fix=t=>{const v=t.nodeValue;if(v&&re.test(v)){re.lastIndex=0;t.nodeValue=v.replace(re,m=>M.get(m));}re.lastIndex=0;};
  walk(document.body);renameObs=new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='characterData')fix(m.target);else m.addedNodes.forEach(walk);}));renameObs.observe(document.body,{childList:true,subtree:true,characterData:true});}
function renameSheet(){const s=get.settings(),D={};RENAME.forEach(([id])=>D[id]=(s.names||{})[id]||'');askFields({title:'Rename things',req:false,D,fields:RENAME.map(([id,from,eg])=>F(id,from,'text',{ph:`Keep “${from}” · e.g. ${eg}`,blank:true})),save:v=>{const out={};RENAME.forEach(([id])=>{const t=String(v[id]||'').trim().slice(0,24);if(t)out[id]=t;});renameMap=null;setSettings({names:out});App.refresh();}});}
function viewSetPage(root,id){
  id=SET_ALIAS[id]||id;
  const s=get.settings(),page=el('div',{class:'page'}),meta=SET_PAGES.find(x=>x[0]===id)||[id,id];const ctx=formCtx(()=>App.refresh());
  page.append(pageHead(meta[1],null,{back:'Settings',to:'prefs',icon:meta[3]}));
  const group=t=>{const g=el('div',{class:'list'});if(t)page.append(SectionLabel(t));page.append(g);return g;};
  let notifG=null;const tog=(g,label,sub,key)=>setToggle(ctx,g,null,label,sub,s[key],v=>setSettings({[key]:v}));
  if(id==='today'){page.append(todayPreview(s));todaySettings(page,()=>{
    {const gf=group('Daily focus');tog(gf,'Top 3','Pick the three things that matter most each day','top3On');setToggle(ctx,gf,null,'Morning plan','Until you’ve looked at your day',s.morningPlan!==false,v=>setSettings({morningPlan:v}));}
    /* v358 · every card that shows on Today is switched here, and only here; the evening ones sit together */
    {const ge=group('Evening'),T=[960,1020,1080,1140,1200,1260].map(m=>[m,fmtT(m)]);tog(ge,'Plan tomorrow','Sort what’s left and pick tomorrow’s top 3','planEve');
      if(s.planEve!==false){
        if(rwOn())ge.append(condRow(Switch({on:s.rwForecast!==false,label:'Tomorrow forecast',sub:'Light, steady or full, on Plan tomorrow',onChange:v=>setSettings({rwForecast:v})})));}
      setToggle(ctx,ge,null,'Evening shutdown','Move what’s left, tidy, then rest',s.shutdown!==false,v=>setSettings({shutdown:v}));
      ge.append(Row({as:'div',style:'display:block;padding-block:var(--s3)'},el('small',{},'Their times are in Settings › Notifications.')));}
    let g=group('Suggestions');g.append(setRow('Suggestions on Today',({few:'Fewer',all:'All'})[s.sugLevel]||'Nudges, moments and what you’ve stopped',null,()=>App.go('setpage',{id:'suggest'})));
    {const gt=group('Tasks on Today');tog(gt,'Carry over unfinished tasks','Past tasks stay at the top of Today','carryOver');tog(gt,'Show what’s due from life areas','Doses, bills, chores and upkeep','areaDue');setToggle(ctx,gt,null,'Missed chores move forward','A repeating chore you missed jumps to its next date instead of piling up as late',s.choreRoll!==false,v=>setSettings({choreRoll:v}));}
    /* v339 · header icons, pinned note, quiet weekends */
    headerIconPicker(page);
    modeSettings(group,ctx);
    {const gw=group('Extras');/* v359 · weather has one switch, so it lives here */setToggle(ctx,gw,null,'Weather on Today','High, low and rain chance, from Open-Meteo',!!s.weather,v=>{setSettings({weather:v});if(v)wxFetch(true).then(()=>App.refresh());});if(s.weather){gw.append(condRow(setRow('Place',s.wxPlace||'This phone’s location',null,wxPlaceSheet)));setSeg(gw,'Units',null,[['f','°F'],['c','°C']],s.wxUnit||'f',v=>{setSettings({wxUnit:v});try{localStorage.removeItem('lifeos-wx');}catch(e){}wxFetch(true).then(()=>App.refresh());});}
      gw.append(setRow('Pinned note',get.settings().todayNote?String(get.settings().todayNote.t).slice(0,40):'A note at the top of Today',null,noteSheet));}
  });}
  else if(id==='rewards'){rwSettings(page,ctx);}
  else if(id==='planning'){
    /* v325 · your week (hours, days off, when it starts), then how Studio plans */
    let g=group('Your week');{const r=setRow('Working hours',jobsSummary(s).replace(/^[^·]*·\s*/,''),null,workSheet),days=new Set(jobsOf(s).flatMap(j=>(j.shifts||[]).flatMap(x=>x.days||[])));const gEl=r.querySelector('.grow');if(gEl)gEl.append(el('span',{class:'wkdots','aria-label':`Work days: ${workDaysText([...days])}`},...WDN.map((n,i)=>el('i',{class:days.has(i)?'on':''},n.slice(0,1)))));g.append(r);}tog(g,'Shifts on Calendar','Quiet bands on the day and week views','shiftBands');
    g.append(setRow('Holidays & days off',holSummary(s),null,()=>App.go('setpage',{id:'holidays'})));setxRealHours(g);tog(g,'Quiet weekends',`Weekends: no nudges, ${quietAreas().length?quietAreas().join(', ')+' tasks wait':'work tasks wait'} for Monday`,'quietWkd');
    g.append(setRow('How full a day should be',`${s.capacity?.mode==='hours'?`${s.capacity.hours} hours`:`${s.capacity?.full??6} tasks`} · ${(s.workStyle||{}).free?fmtDurS(s.workStyle.free)+' free':'free time not set'}`,null,fullDaySheet));trWeekRows(g,ctx);
    /* v355 · planning that learns */{const gp=group('Your days');gp.append(setRow('Theme days',(()=>{const T=s.themes||{};const n=Object.keys(T).length;return n?Object.entries(T).map(([d,t])=>`${DOW[d].slice(0,3)} ${t.name}`).join(', '):'None';})(),null,themeSheet));setSeg(gp,'Breathing room after events','Plan my day leaves this gap after meetings',[[0,'None'],[5,'5 min'],[10,'10 min'],[15,'15 min']],+s.bufferAfter||0,v=>setSettings({bufferAfter:+v}));/* v358 · its Today cards moved to Settings › Today; What if… lives in Studio’s ••• menu */}
    g=group('Studio');setSeg(g,'Studio opens to',null,[['week','Week'],['month','Month'],['quarter','Quarter']],(s.defView||{}).studio||'week',v=>setSettings({defView:Object.assign({},s.defView,{studio:v})}));
    tog(g,'Suggest where things fit','Studio proposes days for unscheduled items','suggestOn');
  }else if(id==='tasks'){
    /* v320 · Tasks, Habits, Capture, Focus timer; shortcut links tucked into one row */
    let g=group('Tasks');/* v347 · rows, sheet and swipes */g.append(setRow('Row details',`${ROW_PARTS.filter(([id])=>rowShown(id)).length} of ${ROW_PARTS.length} shown`,null,()=>{const H=new Set(get.settings().rowHide||[]);toggleOrderSheet({title:'Under task titles',items:ROW_PARTS.map(([id,n])=>({id,hidden:H.has(id),label:n})),preview:rowDetailsPreview,onDone:L=>setSettings({rowHide:L.filter(x=>x.hidden).map(x=>x.id)})});}),setRow('Task sheet','Choose what the task sheet shows',null,sheetPartsSheet));/* v340 · defaults for new tasks */{const DUR=[[0,'None'],[15,'15 min'],[30,'30 min'],[45,'45 min'],[60,'1 hour']],REM=[[null,'None'],[0,'At start time'],[10,'10 min before'],[30,'30 min before'],[60,'1 hour before']];g.append(setRow('Default length','For new tasks',(DUR.find(x=>x[0]===(s.taskDur||0))||DUR[0])[1],()=>pickOne('Default length',DUR,s.taskDur||0,v=>setSettings({taskDur:+v||null}))));}setSeg(g,'Sort tasks by','How the Tasks page orders each section',[['due','Due date'],['priority','Priority'],['new','Newest']],s.taskSort||'due',v=>setSettings({taskSort:v}));setSeg(g,'Finished items','How done items look. They sink to the bottom.',[['fade','Dim'],['show','Show'],['hide','Hide']],s.completed,v=>setSettings({completed:v}));
    g=group('Habits');g.append(Row({as:'div',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Default target'),el('small',{},'Times a week for new habits')),ctx.stepper(s.defaultHabitTarget,1,14,v=>setSettings({defaultHabitTarget:v}))));tog(g,'Plan habits in Studio','Habit sessions show up in the To plan dock','studioHabits');setToggle(ctx,g,null,'Check-in notes','Offer a quick note after you check in a habit',s.checkinNotes!==false,v=>setSettings({checkinNotes:v}));
    g=group('Capture');{const SH=get.settings().shorthand||[];const r=setRow('Your own words',SH.length?null:'No shorthands yet',null,shorthandSheet);if(SH.length){const c=el('span',{class:'shchips'},...SH.slice(0,3).map(x=>el('span',{},`${x.w} → ${x.to}`)),SH.length>3?el('span',{class:'more'},`+${SH.length-3}`):null);const gEl=r.querySelector('.grow');if(gEl)gEl.append(c);}g.append(r);}setSeg(g,'New captures land in',null,[['inbox','Inbox'],['today','Today']],s.captureTo,v=>setSettings({captureTo:v}));setToggle(ctx,g,null,'Confirm each capture','A short “Saved” note with Undo',s.captureToast!==false,v=>setSettings({captureToast:v}));setSeg(g,'Clear old ideas','Older ideas leave Inbox. Pinned ones stay.',[[0,'Never'],[60,'60 days'],[90,'90 days']],s.ibAutoClear||0,v=>setSettings({ibAutoClear:+v||0}));
    if(PWA.on)g.append(setRow('Shortcuts & Siri','Open fast, or send things to Inbox',null,anywhereSheet));
    /* v372 · email to Life OS has its own page, with the address */if(PWA.on)g.append(setRow('Email to Life OS','Your address, and what Claude does with what arrives',null,()=>App.go('setpage',{id:'mail'})));
    g=group('Focus timer');setSeg(g,'Session length','The first choice when you start focus',[[25,'25 min'],[45,'45 min'],[50,'50 min'],[60,'60 min']],s.focusLen||25,v=>setSettings({focusLen:+v}));setToggle(ctx,g,null,'Breaks between sessions','5 min after each, 15 after every fourth',s.focusBreaks!==false,v=>setSettings({focusBreaks:v,focusBreak:v?s.focusBreak:null}));tog(g,'Timer chime','A soft sound when a step or focus timer ends','chime');
  }else if(id==='reviews'){
    ckSettings(group,ctx);
    /* v322 · when first, then which reviews, then what the weekly one covers */
    const rd=s.reviewDay??0,dn=DOW[rd],anyOn=s.weeklyReview!==false||s.monthlyReview||s.quarterlyReview;
    let g=group('Which reviews');setToggle(ctx,g,null,'Weekly review',`Every ${dn}`,s.weeklyReview!==false,v=>setSettings({weeklyReview:v}));tog(g,'Monthly review',s.weeklyReview!==false?'One extra question in the first weekly review after a month ends':`The first ${dn} after a month ends`,'monthlyReview');tog(g,'Quarterly review',s.weeklyReview!==false?'One extra question in the first weekly review after a quarter ends':`The first ${dn} after a quarter ends`,'quarterlyReview');
    if(anyOn){g=group('When');g.append(setRow('Review day',null,dn,()=>pickOne('Review day',DOW.map((d,i)=>[i,d]),rd,v=>setSettings({reviewDay:v,foundation:{...(get.settings().foundation||{}),review:true}}))));}

    if(s.weeklyReview!==false){g=group('In your weekly review');
      [['rvNumbers','Your week in numbers','A line for each module you used'],['rvHabits','Habits this week','Which ones slipped: keep, ease or pause'],['rvGoals','Goal check-ins','For the goals you pick, when one is due'],['rvInbox','Inbox tidy-up',`When ${s.inboxAt||5} or more ideas are waiting, like the Inbox nudge`]].forEach(([key,l,sub])=>setToggle(ctx,g,null,l,sub,s[key]!==false,v=>setSettings({[key]:v})));
      rvQSettings(group,ctx);
      page.append(Caption('Your score is under See the numbers. Left-open tasks and planning the week are always part of it.',{as:'p',style:'padding:var(--s2) var(--s1) 0'}));}
  }else if(id==='calendar'){
    /* v317 · every calendar link in one place: what comes in, and Life OS going out (PWA rows below) */
    const c=s.calendar,upd=p=>setSettings({calendar:Object.assign({},c,p)});
    const fs=s.icalFeeds||[];let g=group('Calendars you bring in');
    fs.forEach(f=>{const n=(Ical.events[f.id]||[]).length,er=Ical.err[f.id];g.append(Row({as:'div',style:''},IconTile(null,{html:ic('cal',IC.md)}),el('button',{class:'grow',style:'text-align:left',onclick:()=>icalFeedSheet(f)},el('b',{style:'font-weight:var(--fw-medium)'},f.name),el('small',{class:er?'late':null},er||(n?`${n} event${n===1?'':'s'} · read-only`:Ical.busy?'Loading…':'Read-only'))),swMake(f.on!==false,f.name,v=>{const c=get.settings();setSettings({icalFeeds:(c.icalFeeds||[]).map(x=>x.id===f.id?Object.assign({},x,{on:v}):x)});Ical._by=null;if(v)Ical.sync(true);})));});
    if(!PWA.on){g.append(Row({as:'div',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Google Calendar'),el('small',{},c.on?(Gcal.status==='syncing'?'Syncing…':Gcal.status==='error'?Gcal.msg:Gcal.last?`Primary calendar · ${Gcal.events.length} events · synced ${timeAgo(Gcal.last)==='Today'?new Date(Gcal.last).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):timeAgo(Gcal.last)}`:'Connecting…'):'Not connected. Events are read-only and stay private to you.')),ctx.sw(!!c.on,'Connect Google Calendar',v=>{upd({on:v});if(v){setTimeout(()=>Gcal.sync(),50);setSettings({calendar:Object.assign({},c,{on:true}),foundation:{...(s.foundation||{}),calendar:true}});}else Gcal.clear();})));
      if(c.on)g.append(Row({style:'color:var(--action-text);font-weight:var(--fw-medium)',onclick:()=>Gcal.sync()},'Sync now'));
      else if(!fs.length)g.append(Caption('Adding iCloud or Outlook calendars works in the home-screen app.',{as:'p',style:'padding:var(--s3) var(--s4)'}));}
    else{g.append(Row({style:'',onclick:()=>icalFeedSheet(null)},el('span',{class:'pplus',html:ic('plus',IC.xs)}),el('span',{class:'grow',style:'text-align:left'},el('b',{style:'font-weight:var(--fw-medium);color:var(--action-text)'},'Add a calendar'),el('small',{},'Google, iCloud or Outlook, read-only')),RowEnd('chevron')));
      if(fs.length)g.append(Row({style:'color:var(--action-text);font-weight:var(--fw-medium)',onclick:()=>{Ical.sync(true);toast('Refreshing…');}},'Refresh now'));}
    if(c.on&&!PWA.on){g=group('What to show');setToggle(ctx,g,null,'Show declined events',null,c.declined,v=>{Gcal._byDay=null;upd({declined:v});});setToggle(ctx,g,null,'Count events as busy in Studio',null,c.busy,v=>upd({busy:v}));}
    /* v340 · how Calendar looks */
    {const gd=group('Calendar display');setSeg(gd,'Opens to',null,[['last','Last used'],['week','Week'],['month','Month'],['quarter','Quarter']],(s.defView||{}).calendar||'last',v=>setSettings({defView:Object.assign({},s.defView,{calendar:v})}));
      const F0=s.filters||{},T=F0.types||{};[['block','Time blocks'],['task','Tasks'],['habit','Habits'],['allday','All-day items']].forEach(([t,l])=>setToggle(ctx,gd,null,l,null,T[t]!==false,v=>setSettings({filters:Object.assign({},F0,{types:Object.assign({},T,{[t]:v})})})));}
    /* v361 · Apple-style touches */{const gx=group('Calendar extras');setToggle(ctx,gx,null,'Week numbers','Beside each week in Month, Quarter and Year',!!s.weekNums,v=>setSettings({weekNums:v}));setToggle(ctx,gx,null,'Open blocks as a card','Tap a time block or all-day item to see its details first',s.calCards!==false,v=>setSettings({calCards:v}));
      setToggle(ctx,gx,null,'Protected time','Soft bands on the day and week views',s.calProt!==false,v=>setSettings({calProt:v}));setToggle(ctx,gx,null,'Weekly anchors','Marked with a pin',s.calAnchor!==false,v=>setSettings({calAnchor:v}));}
  }else if(id==='about'){aboutSettings(page,group,ctx);}else if(id==='suggest'){suggestSettings(page,group,ctx);}else if(id==='asks'){asksPage(page,group);}else if(id==='mail'){c4MailPage(page,group,ctx);}else if(id==='claude'){claudeSettings(page,group,ctx);
  }else if(id==='autolog'){autoLogPage(page,group);
  }else if(id==='learners'){learnersSettings(page,group,ctx);
  }else if(id==='areastart'){areaStartSettings(page,group);
  }else if(id==='nav'){navSettings(page,group,ctx);
  }else if(id==='smart'){smartSettings(page,group,ctx);
  }else if(id==='fields'){fieldsSettings(page,group,ctx);
  }else if(id==='holidays'){
    const c=Holidays.country(),y=today().getFullYear(),re=()=>{Holidays._c=null;};
    page.append(Caption('Holidays show as quiet all-day items. The ones you take off clear your work hours, so free time, Plan my day and Studio treat them as days off.',{as:'p',style:'padding:0 var(--s1) var(--s2)'}));
    let g=group('Holidays');setSeg(g,'Public holidays',null,[['off','Off'],['US','US'],['CA','Canada'],['UK','UK']],c||'off',v=>{re();setSettings({holidays:v,holDays:{}});});
    if(c){const offOn=s.holidayOff!==false;
      setToggle(ctx,g,null,'Treat holidays as days off','No work hours on the days you tick below',offOn,v=>{re();setSettings({holidayOff:v});});
      setToggle(ctx,g,null,'Use observed dates',c==='US'?'A Saturday holiday is off on Friday, a Sunday one on Monday':'A weekend holiday is off on the next weekday',s.holObs!==false,v=>{re();setSettings({holObs:v});});
      /* each holiday: its next date, and whether you take it off */
      const tk=todayK(),nextOf=id=>{for(const z of [y,y+1]){const r=Holidays.recs(z).find(x=>x.id===id&&(x.off>=tk||x.dk>=tk));if(r)return r;}return null;},
        dateTxt=r=>r?(r.off!==r.dk?`${holDay(r.off)} (observed)`:holDay(r.dk)):'',
        setDay=(id,v)=>{re();setSettings({holDays:{...(get.settings().holDays||{}),[id]:v}});};
      if(offOn){/* v359 · what's next first; the rest of the year folds */const HL=Holidays.list(y,c).filter(([,,id])=>!Holidays.isExtra(id,c)).map(x=>[x,nextOf(x[2])]).sort((a,b)=>((a[1]&&a[1].off)||'9')<((b[1]&&b[1].off)||'9')?-1:1).map(x=>x[0]);const tg=(gg,[,n,id])=>setToggle(ctx,gg,null,n,dateTxt(nextOf(id)),Holidays.dayOff(id),v=>setDay(id,v));
        g=group('Coming up');HL.slice(0,3).forEach(h=>tg(g,h));if(HL.length>3){const S2=App.state;g=group('Later');if(S2._holAll)HL.slice(3).forEach(h=>tg(g,h));g.append(Row({style:'color:var(--action-text);font-weight:var(--fw-medium)',onclick:()=>{S2._holAll=!S2._holAll;App.refresh();}},S2._holAll?'Show less':`${HL.length-3} more holidays`));}
        g=group('Extra days off');(HOL_EXTRA[c]||[]).forEach(([id,n])=>{const L=Holidays.list(Holidays.list(y,c).some(x=>x[2]===id&&k(x[0])>=tk)?y:y+1,c).find(x=>x[2]===id);setToggle(ctx,g,null,n,L?holDay(k(L[0])):null,Holidays.dayOff(id),v=>setDay(id,v));});
        page.append(Caption('Extras aren’t public holidays, so they only show once you tick them.',{as:'p',style:'padding:0 var(--s1)'}));
        g=group('Planning on a day off');setSeg(g,'Studio capacity','How much Studio plans. Never work tasks.',[['full','Full'],['half','Half'],['none','None']],s.holCap||'half',v=>setSettings({holCap:v}));}
      setToggle(ctx,g,null,'Heads-up the week before','In Studio and your weekly review',s.holHeads!==false,v=>setSettings({holHeads:v}));
}
  }else if(id==='areas'){
    const az=x=>[...x].sort((a,b)=>a.localeCompare(b)),on=s.areas||AREAS,off=[...new Set([...AREAS,...OPT_AREAS,...(s.areaExtra||[])])].filter(a=>!on.includes(a)),custom=new Set((s.areaExtra||[]).filter(a=>!AREAS.includes(a)&&!OPT_AREAS.includes(a))),g=group();const mark={...(s.foundation||{}),areas:true};
    /* one A to Z list; each area opens its own page with its switch and its modules */
    const areaRow=(a)=>{const isOn=on.includes(a);return Row({style:'',onclick:()=>App.go('modules',{area:a})},IconTile(null,{html:ic(areaIcon(a),IC.md)}),el('span',{class:'grow',style:'text-align:left'},el('b',{style:'font-weight:var(--fw-medium)'},a)),RowEnd('chevron'));};
    /* v327 · what's showing, then what's off; custom areas sit with the rest and say so */
    page.lastChild.remove();const areaRow2=a=>{const r=areaRow(a);if(custom.has(a)){const b=r.querySelector('b');if(b)b.after(el('small',{},'Your area'));}return r;};
    const shown=az(on),hidden=az(off);page.append(SectionLabel('Showing'),el('div',{class:'list'},shown.map(areaRow2)));
    if(hidden.length){const S2=App.state,open=!!S2._areasOff;/* v359 · areas that are off fold into one row */page.append(SectionLabel('Off'),el('div',{class:'list'},...(open?hidden.map(areaRow2):[]),Row({style:'color:var(--action-text);font-weight:var(--fw-medium)',onclick:()=>{S2._areasOff=!open;App.refresh();}},open?'Show less':`${hidden.length} area${hidden.length===1?'':'s'} off`)));}
    page.append(el('button',{class:'tsaddrow',style:'margin-top:var(--s3)',onclick:()=>areaEditSheet(null)},el('span',{style:'display:grid',html:ic('plus',IC.sm)}),'Add a life area'));
  }else if(id==='display'){
    /* v330 · theme, then reading, then accessibility, feedback, start, formats and privacy */
    {const pv=Card({cls:'thprev','aria-hidden':'true'},el('div',{class:'thp1'},Progress(.66,{kind:'ring',size:'sm',label:'2/3'}),el('span',{class:'grow'},el('b',{},'Today’s priorities'),el('small',{},'Preview of your choices'))),el('div',{class:'thp2'},el('span',{class:'tickp on'}),el('span',{class:'grow'},'Water the plants'),Chip('Work from home',{as:'span',selected:true,style:'height:var(--size-28)'})),Button('Done today',{variant:'primary',full:true,style:'pointer-events:none'}));/* v359 · the preview stays at the top as you scroll, folded to one line */const sen=el('i',{class:'thsen','aria-hidden':'true'});pv.classList.add('thstick');page.append(sen,pv);try{const io=new IntersectionObserver(([e])=>pv.classList.toggle('stuck',!e.isIntersecting&&e.boundingClientRect.top<0),{rootMargin:'-60px 0px 0px 0px'});io.observe(sen);}catch(e){}
    const g=group('Theme');
    const cur=s.palette||'sage',sw=el('div',{class:'palrow',role:'group','aria-label':'Palette'},...PALETTES.map(([id,n])=>el('button',{class:'palsw'+(cur===id?' on':''),style:`--sw:var(--palette-${id})`,'aria-label':n,'aria-pressed':String(cur===id),onclick:()=>setSettings({palette:id})},el('i'),el('span',{},n))),el('button',{class:'palsw'+(cur==='custom'?' on':''),style:`--sw:${s.customAccent||tok('--palette-custom','#B07A3A')}`,'aria-label':'Custom','aria-pressed':String(cur==='custom'),onclick:()=>setSettings({palette:'custom',customAccent:s.customAccent||tok('--palette-custom','#B07A3A')})},el('i',{class:'cust'}),el('span',{},'Custom')));
    g.append(Row({as:'div',cls:'palli'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Palette')),sw));
    /* v315 · palettes you earn with badges */
    if(rwOn()){const rr=rwRec(),n=RW_PALS.filter(p=>rr.badges[p[4]]).length;if(!n){g.append(setRow('Earned palettes',`${RW_PALS.length} to unlock with badges`,null,()=>App.go('setpage',{id:'rewards'})));}else g.append(Row({as:'div',cls:'palli'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Earned'),el('small',{},`${n} of ${RW_PALS.length} unlocked`)),el('div',{class:'palrow',role:'group','aria-label':'Earned palettes'},...RW_PALS.map(([pid,pn,hex,,bid])=>{const has=!!rr.badges[bid],bd=RW_BADGES.find(b=>b[0]===bid);return el('button',{class:'palsw'+(cur===pid?' on':'')+(has?'':' lockd'),style:`--sw:${hex}`,'aria-label':has?pn:`${pn}, locked. ${bd?bd[2]:''}`,'aria-pressed':String(cur===pid),onclick:()=>{if(has){setSettings({palette:pid});return;}rwBadgeTile(bd,null,false).click();}},el('i',{html:has?'':ic('lock',IC.xs)}),el('span',{},pn));}))));}
    if(cur==='custom'){const inp=el('input',{type:'color',value:s.customAccent||tok('--palette-custom','#B07A3A'),'aria-label':'Custom color',oninput:e=>{setSettings({customAccent:e.target.value.toUpperCase()});}}),hx=el('input',{value:s.customAccent||tok('--palette-custom','#B07A3A'),maxlength:7,class:'hexin','aria-label':'Hex code',onchange:e=>{const v=e.target.value.trim();if(hx2rgb(v))setSettings({customAccent:(v[0]==='#'?v:'#'+v).toUpperCase()});else toast('That isn’t a color code');}});
      const used=rgb2hx(safeAccent(s.customAccent||tok('--palette-custom','#B07A3A'))),adj=used!==(s.customAccent||'').toUpperCase();
      g.append(Row({as:'div',style:'gap:var(--s3)'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Your color'),adj?el('small',{},`Darkened a little to ${used} so text stays readable`):null),inp,hx));}
    setSeg(g,'Background',null,[['warm','Warm'],['white','White']],s.bgTone||'warm',v=>setSettings({bgTone:v}));
    /* v342 · app icon */{const AI=[['sage','Sage'],['ocean','Ocean'],['plum','Plum'],['clay','Clay'],['slate','Slate'],['ink','Ink'],['light','Light']],cur=appIconOf(s),match=appIconMatch(s);g.append(Row({as:'div',cls:'aicli',style:'display:block;padding-block:var(--s3)'},el('b',{style:'font-weight:var(--fw-medium);display:block'},'Home Screen icon'),el('small',{style:'display:block'},'Used next time you add Life OS to your Home Screen'),el('div',{class:'aicrow',style:'margin-top:var(--s2)',role:'group','aria-label':'Home Screen icon'},AI.map(([id,n])=>el('button',{class:'aicon'+(cur===id?' on':''),'aria-label':n,'aria-pressed':String(cur===id),onclick:()=>setSettings({appIcon:id,appIconMatch:false})},el('img',{src:id==='sage'?'icons/apple-touch-icon.png':`icons/apple-touch-icon-${id}.png`,alt:'',width:32,height:32,onerror:e=>{e.target.replaceWith(el('i',{class:'aiph',style:`--c:var(--palette-${id},#1F2623)`}));}}))))));setToggle(ctx,g,null,'Match palette','The icon follows the palette you pick',match,v=>setSettings({appIconMatch:v}));}
    setSeg(g,'Title font',null,[['serif','Serif'],['sans','Sans']],s.titleFont||'serif',v=>setSettings({titleFont:v}));fontFaces(g,['var(--font-serif,Newsreader),Georgia,serif','Figtree,system-ui,sans-serif']);
    /* v337 · how strong the colour is, corners, cards and body text */
    const gl=group('Look');setSeg(gl,'Accent strength','How much color fills buttons and chips',[['soft','Soft'],['standard','Standard'],['bold','Bold']],s.accentStr||'standard',v=>setSettings({accentStr:v}));
    setSeg(gl,'Corners',null,[['round','Round'],['rounder','Rounder'],['crisp','Crisp']],s.corners||'round',v=>setSettings({corners:v}));
    setSeg(gl,'Cards',null,[['lifted','Lifted'],['outlined','Outlined'],['flat','Flat']],s.cardStyle||'lifted',v=>setSettings({cardStyle:v}));
    setSeg(gl,'Body font','Titles keep the title font above',[['figtree','Figtree'],['system','System'],['rounded','Rounded']],s.bodyFont||'figtree',v=>setSettings({bodyFont:v}));fontFaces(gl,['Figtree,sans-serif','-apple-system,system-ui,sans-serif','ui-rounded,"SF Pro Rounded",Nunito,system-ui,sans-serif']);}
    let g=group('Reading');setSeg(g,'Text size',s.textSize==='auto'?'Follows your iPhone’s text size':null,[['auto','Auto'],['default','Default'],['large','Large'],['larger','Larger']],s.textSize,v=>setSettings({textSize:v}));tog(g,'Bold text',null,'bold');
    setSeg(g,'Density','How much fits on screen',[['comfortable','Comfortable'],['compact','Compact']],s.density||'comfortable',v=>setSettings({density:v}));
    /* v338 · layout preferences */
    g=group('Layout');setToggle(ctx,g,null,'Hide what’s empty','Empty sections hide instead of saying so',!!s.hideEmpty,v=>setSettings({hideEmpty:v}));setToggle(ctx,g,null,'Sticky section headers','Section names stay at the top while you scroll',!!s.stickyHeads,v=>setSettings({stickyHeads:v}));setToggle(ctx,g,null,'Filled icons when active','The current tab and chosen chips get a soft fill',s.fillActive!==false,v=>setSettings({fillActive:v}));g.append(setRow('Rename things',renameSummary(s),null,renameSheet));
  }else if(id==='motion'){let g;
    g=group('Accessibility');tog(g,'Stronger borders','Darker card edges and dividers','borders');tog(g,'Higher contrast text','Darkens grey labels and hints','contrast');setSeg(g,'Motion',s.reduceMotion?'Simple fades instead of movement':s.motionCalm?'Slower, gentler movement':null,[['full','Full'],['calm','Calm'],['minimal','Minimal']],s.reduceMotion?'minimal':s.motionCalm?'calm':'full',v=>{App.state._mdemo=Date.now();setSettings({reduceMotion:v==='minimal',motionCalm:v==='calm'});});g.append(motionDemo(s));tog(g,'Color-blind friendly status','Adds a ! and orange to late items','cbSafe');tog(g,'Reduce transparency','Solid bars and sheets, no frosted glass','solid');setToggle(ctx,g,null,'Side panel on wide screens','On a computer, items open beside the list',s.sidePane!==false,v=>setSettings({sidePane:v}));
    gestureSettings(group,ctx);g=group('Feedback');/* v359 · celebrations in one row */{const cb=celebOf(s),N={flow:'Full',subtle:'Subtle',off:'Off'},vals=[cb.task,cb.habit,cb.big];g.append(setRow('Celebrations',null,vals.every(v=>v===vals[0])?`${N[vals[0]]} for all`:'Mixed',celebSheet));}
  }else if(id==='formats'){let g;
    g=group('Start');g.append(setRow('Open the app to',null,({today:'Today',studio:'Studio',calendar:'Calendar',tasks:'Tasks',habits:'Habits',inbox:'Inbox'})[s.startPage||'today'],()=>pickOne('Open the app to',[['today','Today'],['studio','Studio'],['calendar','Calendar'],['tasks','Tasks'],['habits','Habits'],['inbox','Inbox']],s.startPage||'today',v=>setSettings({startPage:v}))));
    g.append(setRow('Week starts on',null,DOW[s.weekStart??1],()=>pickOne('Week starts on',[1,2,3,4,5,6,0].map(i=>[i,DOW[i]]),s.weekStart??1,v=>{const c=get.settings(),old=c.weekStart??1;if(v===old)return;const end=addD(weekStartOf(today()),7);let f=end;while(f.getDay()!==v)f=addD(f,1);setSettings({weekStart:v,wsHist:[...(c.wsHist||[]),{from:k(f),ws:v,prev:old}]});toast(`Weeks start on ${DOW[v]}. Weekly habit counts use it from next week.`);})));
    /* v340 · fiscal year */{const MO=MONL.map((m,i)=>[i,m]);g.append(setRow('Year starts in','Quarterly reviews follow your fiscal year',MONL[s.fyStart||0],()=>pickOne('Year starts in',MO,s.fyStart||0,v=>setSettings({fyStart:+v}))));}
    g=group('Formats');setSeg(g,'Time format',null,[[12,'12-hour'],[24,'24-hour']],s.clock,v=>setSettings({clock:v}));setSeg(g,'Date format',null,[['md','Nov 17'],['dm','17 Nov']],s.dateFmt||'md',v=>setSettings({dateFmt:v}));setToggle(ctx,g,null,'Relative dates','“In 9 days” instead of a date',!!s.relDates,v=>setSettings({relDates:v}));
    setSeg(g,'Numbers',null,[['auto','Auto'],['en-US','1,234.5'],['de-DE','1.234,5'],['fr-FR','1 234,5']],s.numFmt||'auto',v=>setSettings({numFmt:v}));
    {const CUR=['$','€','£','¥','₹','C$','A$'],cv=s.currency||'$';g.append(setRow('Currency',null,cv,()=>pickOne('Currency',[...CUR.map(c=>[c,c]),['__other',CUR.includes(cv)?'Other…':`Other (${cv})`]],CUR.includes(cv)?cv:'__other',v=>{if(v!=='__other'){setSettings({currency:v});return;}askFields({title:'Currency symbol',fields:[F('c','Symbol')],D:{c:CUR.includes(cv)?'':cv},save:D=>{const c=String(D.c||'').trim().slice(0,3);if(c)setSettings({currency:c});}});})));}
    g.append(Row({as:'div',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Time zone'),el('small',{},'Follows this device')),Caption(zoneName(),{as:'span'})));
    g=group('Privacy');setToggle(ctx,g,null,'Hide money amounts','Shows •••• until you tap the eye',!!s.hideAmounts,v=>setSettings({hideAmounts:v}));lockSettings(g,ctx);
  }else if(id==='notify'){
    /* v324 · the on/off for this phone first, then quiet hours, then what gets sent (PWA rows) */
    let g=group('On this phone');notifG=g;
    /* v341 · focus */setToggle(ctx,g,null,'Quiet during focus','Reminders wait until a focus session ends',s.focusQuiet!==false,v=>setSettings({focusQuiet:v}));
    const q=s.quiet;setToggle(ctx,g,null,'Quiet hours','Reminders wait until it ends',q.on,v=>setSettings({quiet:Object.assign({},q,{on:v})}));if(q.on)g.append(setRow('From and until',null,`${fmtT(q.from)} – ${fmtT(q.to)}`,()=>rangeSheet('Quiet hours',q.from,q.to,(a,b)=>setSettings({quiet:Object.assign({},q,{from:a,to:b})}))));
    
    {const gl=notifyTimes(group,ctx);setToggle(ctx,gl,null,'Bunch small reminders','Habits, all-day items and low-priority tasks arrive together',!!s.batchOn,v=>setSettings({batchOn:v}));if(s.batchOn)gl.append(condRow(setRow('Send them at',null,fmtT(s.batchAt??750),()=>clockSheet('Send them at',s.batchAt??750,v=>setSettings({batchAt:+v})))));setToggle(ctx,gl,null,'Evening notification only for streaks','Only when a streak of 7 or more is at risk',!!s.hnStreak,v=>setSettings({hnStreak:v}));}
    if(!PWA.on)page.append(Caption('Reminders appear while Life OS is open. Notifications when it’s closed need the home-screen app.',{as:'p',style:'padding:0 var(--s1)'}));
  }else if(id==='data'){
    /* one status line, one backup row, and the rarer exports behind it */
    const mode=store.mode==='synced'?'Saved to your account':store.mode==='local'?'Saved on this device only':'Connecting…';
    const le=s.lastExport,days=le?Math.floor((Date.now()-le)/864e5):null,stale=store.mode!=='synced'?(days==null||days>=14):(days!=null&&days>=30)||(days==null&&s.onboardedAt&&Date.now()-s.onboardedAt>30*864e5);
    let g=group('Back up');{const n=typeof dirty!=='undefined'?dirty.size+deleted.size:0;g.append(Row({as:'div',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},mode),n&&store.mode==='synced'?el('small',{class:'late'},`${n} change${n===1?'':'s'} waiting to sync${navigator.onLine===false?' · offline':''}`):null),n&&store.mode==='synced'?Button('Sync now',{variant:'link',size:'sm',onclick:()=>{flushAll();setTimeout(()=>App.refresh(),1200);}}):Caption(store.mode==='synced'?'Up to date':'')));}
    g.append(Row({style:'',onclick:e=>exportFill(e.currentTarget,()=>exportData(false))},el('span',{class:'grow',style:'text-align:left'},el('b',{style:'font-weight:var(--fw-medium)'},'Download a backup'),el('small',{class:stale?'late':null},le?`Last one ${days<1?'today':days===1?'yesterday':days<14?days+' days ago':Math.round(days/7)+' weeks ago'}`:'A file with everything, kept by you')),RowEnd('chevron')));
    /* v335 · every backup action on the page, no extra sheet */
    g.append(setRow('Daily backups','Kept on this phone, the last 14',null,bkSheet));
    /* v387 · Import tasks moved here from More */g.append(setRow('Import tasks','From Todoist, TickTick, Things, Reminders or a pasted list',null,importTasksSheet));
    g.append(setRow('Share your setup','Fields, views, layout and look, as a file',null,setupExport),Row({as:'label',style:'cursor:pointer'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Use a setup'),el('small',{},'From a setup file. Your items stay as they are')),el('input',{type:'file',accept:'application/json,.json',hidden:true,onchange:e=>setupImport(e.target.files[0])}),RowEnd('chevron')));
    g.append(setRow('Backup with photos','Bigger file, for moving to a new phone',null,e=>exportFill(e.currentTarget,()=>exportData(true))),Row({as:'label',style:'cursor:pointer'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Restore from a backup'),el('small',{},'Adds items from a backup file')),el('input',{type:'file',id:'import-file',accept:'application/json,.json',hidden:true,onchange:e=>importData(e.target.files[0])}),RowEnd('chevron')));
    let exBtn=null;{const ex=[...recs.values()].some(r=>r.example),own=[...recs.values()].filter(r=>!r.example&&['task','habit','goal','block','allday','list','routine','idea','entry'].includes(r.kind)).length;if(ex||own<10){exBtn=([...recs.values()].some(r=>r.example)?Row({style:'color:var(--overdue);font-weight:var(--fw-medium)',onclick:clearExamples},'Clear example data'):Row({style:'color:var(--action-text);font-weight:var(--fw-medium)',onclick:loadExamples},'Load example data'));}}
    
    /* v344 · history */{const gh=group('History');gh.append(setRow('Change history','Your last 60 edits, each one undoable',null,()=>App.go('history')),setRow('Layout history','Today, the bottom bar and More, as they were',null,layoutHistorySheet));}
    {const gh=group('Help');gh.append(setRow('How Life OS works',`${HELP.length} short guides, setup and tips`,null,()=>App.go('help')),setRow('What’s new',`Life OS ${APP_VER}`,null,()=>{whatsNew();App.refresh();}));helpRows(gh,ctx);}personalLogRows(group);
    {const own=[...recs.values()].filter(r=>!r.example&&!r.demo&&['task','habit','goal','block','allday','list','routine','idea','entry'].includes(r.kind)).length,g0=group('Getting started');
      g0.append(setRow('Set up in five questions',s.setupFive?`Done ${shortDay(s.setupFive)}. Run it again any time`:'Work hours, best time, what matters, a habit, suggestions',null,setupFive));
      if(s.demoSnap||demoLeftovers())g0.append(Row({style:'color:var(--overdue);font-weight:var(--fw-medium)',onclick:clearDemo},'Clear the demo'));
      else if([...recs.values()].some(r=>r.example))g0.append(Row({style:'color:var(--overdue);font-weight:var(--fw-medium)',onclick:clearExamples},'Clear example data'));
      else g0.append(Row({style:'color:var(--action-text);font-weight:var(--fw-medium)',onclick:()=>askConfirm({title:'Try the demo?',body:'Fills every area with realistic data so you can see the app at full use. Your own data stays as it is, and Clear the demo removes only what the demo added.',yes:'Load demo',danger:false,no:'Cancel',onYes:loadDemo})},'Try the demo'));}

    window.__acctG=null;PWA.settings('data',group,page,setRow,ctx);
    g=group('About');g.append(setRow(`Version ${APP_VER}`,null,'What’s new',()=>{whatsNew();if(PWA.on&&window.lifeosPWA&&window.lifeosPWA.checkUpdate)window.lifeosPWA.checkUpdate(false);}));
    group(null).append(Row({style:'color:var(--overdue);font-weight:var(--fw-medium)',onclick:eraseSheet},'Erase all data'));
  }
  /* v337 · put one Settings page back to how it started, with Undo */
  if(SET_RESET[id])page.append(el('div',{class:'list',style:'margin-top:var(--s5)'},Row({style:'color:var(--action-text);font-weight:var(--fw-medium);justify-content:center',onclick:()=>resetSetPage(id,meta[1])},`Reset ${meta[1]} to defaults`)));
  {const top=el('div',{});if(id!=='data')PWA.settings(id==='notify'?'reviews':id==='reviews'?'__none':id,t=>t==='Notifications'&&notifG?top:group(t),page,setRow,ctx);if(notifG&&top.childNodes.length)notifG.prepend(...top.childNodes);}
  if(id==='notify')page.append(Caption('Cards on Today, like goal check-ins and the Inbox nudge, are in Settings › Suggestions on Today.',{as:'p',style:'padding:var(--s2) var(--s1) 0'}));
  root.append(page);setLand(page);
}
/* v320 · the Shortcuts app links, out of the way until you want them */
function shortcutSheet(){openSheet({title:'Shortcut links',left:{label:'Close'},build:b=>{const l=el('div',{class:'list'});
  b.append(el('p',{class:'small muted',style:'margin:0 var(--s1) var(--s3)'},'In the Shortcuts app, add an “Open URLs” action with one of these links. Then put the shortcut on the Action button, Back Tap (Settings › Accessibility › Touch) or your Home Screen.'),l);
  SHORTCUT_LINKS.forEach(([lab,path])=>{const url=`${location.origin}/#${path}`;l.append(Row({as:'div'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},lab),el('small',{class:'clip'},`…/#${path}`)),Button('Copy',{variant:'secondary',size:'sm',onclick:async e=>{const x=e.currentTarget;try{await navigator.clipboard.writeText(url);swapTo(x,()=>{x.textContent='Copied';});}catch(err){swapTo(x,()=>{x.textContent='Copy failed';});}setTimeout(()=>{swapTo(x,()=>{x.textContent='Copy';});},1400);}})));});}});}
/* v324 · one time, on the same wheel as Quiet hours */
function clockSheet(title,val,fn){let x=val,inst;const ctx=formCtx(()=>{});inst=openSheet({title,left:{label:'Cancel'},right:{label:'Done',onclick:()=>{fn(x);inst.close();}},build:b=>b.append(el('div',{class:'group',style:'padding:var(--s3)'},ctx.wheel(()=>x,v=>{x=v;})))});}
/* v336 · How Life OS works: searchable guides with icons, numbered steps, and setup and tips in one place */
const HELP=[
 ['sun','Today','Your day in one list',[['Pick your Top 3','The three things that matter most today'],['Tap + to capture','Anything, in your own words'],['Hold any item','Edit, move or delete from the menu'],['Swipe a task','Right to finish it, left to move it to tomorrow'],['See the full day','Coming up opens the time grid; drag across it to block time']],'today'],
 ['plus','Quick capture','Get a thought out of your head in two taps',[['Tap +','Type, dictate or add a photo'],['Save to Inbox','Or save it straight as a task, habit or list item'],['Sort it later','Inbox suggests where each idea goes; tap → to file it']],'tasks'],
 ['layers','Studio','Plan a week, month or quarter',[['Pick a period','Week, Month or Quarter at the top'],['Place cards on days','Drag a card onto a day, or tap a card then a day'],['Let it draft','Plan my week drafts a week for you to adjust'],['Lock it in','Studio picks the day; Today picks the time']],'planning'],
 ['cal','Calendar','See load at a glance',[['Read the shades','Darker days are busier'],['Open a day','Tap it to see everything on it'],['Move things','Hold an item and drag it to another day']],'calendar'],
 ['clip','Reviews','Look back once a week',[['Start the weekly review','It opens on your review day'],['Look back','Your score, what got done and what slipped'],['Close loops','Plan, move or drop what’s still open'],['Set up next week','Pick what matters and lock it in']],'reviews'],
 ['task','Tasks','Everything you need to do',[['Add a task','Type “Pay rent Friday” and the day is read for you'],['Group and filter','Use the icons at the top'],['Replan','Overdue tasks get a Replan button to sort them in one go']],'tasks'],
 ['habit','Habits','Things you repeat',[['Add a habit','“Stretch every morning” sets the schedule'],['Check in','Tap the ring on Today or the Habits page'],['Keep a streak','Earn streak freezes for the days you miss']],'tasks'],
 ['target','Goals','Outcomes and the steps toward them',[['Add a goal','Give it a date and milestones'],['Link what moves it','Habits and tasks move a goal forward'],['Check in','A goal asks how it’s going when one is due']],null],
 ['list','Lists and routines','Checklists you keep and run',[['Start a list','From a template or your own'],['Run a routine','Step through it with a timer'],['Reorder','Hold and drag any item']],null],
 ['leaf','Life areas','A page for each part of life',[['Open an area','From More, or the area chips anywhere'],['Turn on modules','Like Spending in Finances or People in Relationships'],['Add a card to Today','Settings › Today › Add a card']],'areas'],
 ['image','Photos and files','Attach and find them later',[['Attach a photo','To tasks, blocks and ideas'],['Find them all','In Search, under Photos']],null],
 ['archive','Deleting and restoring','Nothing is lost for 30 days',[['Delete anything','From its hold menu'],['Restore','Settings › Archive › Recently deleted'],['Bring back several','Tap Select, then Restore']],'data'],
 ['bell','Reminders','Only when something needs you',PWA.on?[['Turn on notifications','Settings › Notifications'],['Choose what’s sent','Morning, afternoon and evening notifications, review reminder'],['Set quiet hours','Reminders wait until they end']]:[['While it’s open','Reminders and prompts show while Life OS is open'],['When it’s closed','Needs the home-screen app']],'notify']];
function viewHelp(root){const S=App.state,page=el('div',{class:'page'});page.append(pageHead('How Life OS works',null,{back:'Data & help',to:'setpage:data',icon:'books'}));
  const res=el('div',{});const sheet=h=>{const[i,t,say,steps,set]=h;let inst;inst=openSheet({title:t,left:{label:'Close'},build:b=>{b.append(el('p',{class:'small muted',style:'margin:0 var(--s1) var(--s3)'},say),el('div',{class:'list'},steps.map(([a,x],k)=>Row({as:'div'},el('span',{class:'hstep'},String(k+1)),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},a),el('small',{},x))))));
    if(set){const pg=SET_PAGES.find(x=>x[0]===set);if(pg)b.append(el('div',{class:'list',style:'margin-top:var(--s4)'},setRow(`Settings › ${pg[1]}`,null,null,()=>{inst.close();App.go('setpage',{id:set});})));}}});};
  const draw=v=>{const q=(v||'').trim().toLowerCase();res.innerHTML='';const hits=HELP.filter(h=>!q||(h[1]+' '+h[2]+' '+h[3].flat().join(' ')).toLowerCase().includes(q));
    res.append(hits.length?el('div',{class:'list'},hits.map(h=>Row({style:'',onclick:()=>sheet(h)},IconTile(null,{html:ic(h[0],IC.md)}),el('span',{class:'grow',style:'text-align:left'},el('b',{style:'font-weight:var(--fw-medium)'},h[1]),el('small',{},h[2])),RowEnd('chevron')))):Caption(`Nothing matches “${v.trim()}”.`,{as:'p',style:'padding:var(--s2) var(--s1)'}));};
  page.append(SearchField({placeholder:'Search help',value:S.helpQ||'',onInput:v=>{S.helpQ=v;draw(v);}}),res);draw(S.helpQ||'');
  const c=get.settings(),g=el('div',{class:'list'});page.append(SectionLabel('Setup and tips'),g);
  g.append(setRow('Replay setup','The five questions, with your answers filled in',null,()=>{App.state.ob=null;App.go('welcome');}));
  g.append(Switch({on:!c.gsOff,label:'Getting started card',sub:'On Today until its five steps are done',onChange:v=>setSettings({gsOff:!v,onboardedAt:c.onboardedAt||Date.now()})}));
  g.append(Switch({on:!c.tipsOff,label:'Tips on Today',sub:'One at a time, during your first week',onChange:v=>setSettings({tipsOff:!v})}));
  g.append(setRow('Show tips again','Starts the first-week tips over',null,()=>{setSettings({tipsSeen:{},tipDay:null,tipShown:null,tipsOff:false,onboardedAt:Date.now()});toast('Tips will show on Today again');}));
  g.append(setRow('Show module introductions again','Shown again the next time one is empty',null,()=>{setSettings({toolSeen:{},toolNoted:{},toolFresh:{}});toast('Introductions reset');}));
  root.append(page);}
function rangeSheet(title,a,b,fn){let x=a,y=b,inst,render;const ctx=formCtx(()=>render());inst=openSheet({title,left:{label:'Cancel'},right:{label:'Done',onclick:()=>{fn(x,y);inst.close();}},build:body=>{const g=el('div',{class:'group'});render=()=>{g.innerHTML='';g.append(ctx.row('a','time','From',fmtT(x),{valOn:true}));if(ctx.open==='a')g.append(ctx.panel('a','wide',ctx.wheel(()=>x,v=>x=v)));g.append(ctx.row('b','ends','Until',fmtT(y),{valOn:true}));if(ctx.open==='b')g.append(ctx.panel('b','wide',ctx.wheel(()=>y,v=>y=v)));};render();body.append(g);}});}
/* Working hours: one or more jobs. A job either has set shifts (days + times, as many as you need),
   or is flexible: you add its hours each week or every two weeks when your schedule comes out. */
function workSheet(){
  const s=get.settings(),J=clone(jobsOf(s));let inst,render;
  const nj=()=>({id:uid('j'),name:'',flex:false,cycle:'week',shifts:[{id:uid('s'),days:[0,1,2,3,4],start:540,end:1020}]});
  inst=openSheet({title:'Working hours',left:{label:'Cancel'},right:{label:'Done',onclick:()=>{const jobs=J.map((j,n)=>Object.assign(j,{name:j.name.trim()||(n?`Job ${n+1}`:'Work')}));setSettings({jobs,foundation:{...(s.foundation||{}),work:true}});inst.close();toast('Working hours saved');}},build:body=>{const box=el('div',{});const ctx=formCtx(()=>render());
    render=()=>{box.replaceChildren();J.forEach((j,ji)=>{const g=el('div',{class:'group jobg'});
      g.append(el('div',{class:'jobhd'},el('input',{class:'jobname',value:j.name,placeholder:ji?`Job ${ji+1}`:'Work','aria-label':'Job name',oninput:e=>{j.name=e.target.value;}}),J.length>1?IconButton(`Remove ${j.name||'this job'}`,{html:ic('x',IC.sm),onclick:()=>{J.splice(ji,1);render();}}):null));
      g.append(el('div',{class:'jobseg'},seg([[false,'Set schedule'],[true,'Flexible']],!!j.flex,v=>{j.flex=v;render();})));
      if(j.flex){g.append(el('div',{class:'jobseg'},seg([['week','Every week'],['2week','Every two weeks']],j.cycle||'week',v=>{j.cycle=v;render();})),Caption(`You’ll get a reminder to add your hours before each ${j.cycle==='2week'?'two-week period':'week'}.`,{as:'p',style:'padding:0 var(--pad) var(--s4);margin:0'}));}
      else{j.shifts.forEach((sh,si)=>{const key=j.id+sh.id;
        g.append(el('div',{class:'shiftb'},el('div',{class:'shifthd'},el('span',{class:'lbl3'},j.shifts.length>1?`Shift ${si+1}`:'Days'),j.shifts.length>1?Button('Remove',{variant:'link',size:'sm',onclick:()=>{j.shifts.splice(si,1);render();}}):null),
          el('div',{class:'wdays'},wdMap((d,i)=>{const on=sh.days.includes(i);return el('button',{class:on?'on':'','aria-label':WDN[i],'aria-pressed':String(on),onclick:()=>{sh.days=on?sh.days.filter(x=>x!==i):[...sh.days,i];render();}},d);}))));
        g.append(ctx.row('s'+key,'time','Start',fmtT(sh.start),{valOn:true}));if(ctx.open==='s'+key)g.append(ctx.panel('s'+key,'wide',ctx.wheel(()=>sh.start,v=>{sh.start=v;})));
        g.append(ctx.row('e'+key,'ends','End',fmtT(sh.end)+(sh.end<=sh.start?' next day':''),{valOn:true}));if(ctx.open==='e'+key)g.append(ctx.panel('e'+key,'wide',ctx.wheel(()=>sh.end,v=>{sh.end=v;})));});
        g.append(el('button',{class:'qempty addrow',onclick:()=>{j.shifts.push({id:uid('s'),days:[],start:1080,end:1320});render();}},el('span',{class:'pplus',html:ic('plus',IC.xs)}),'Add a shift'));}
      box.append(g);});};
    render();body.append(box,el('button',{class:'qempty',style:'padding-left:var(--s1)',onclick:()=>{J.push(nj());render();}},el('span',{class:'pplus',html:ic('plus',IC.xs)}),'Add a job'),
      (PWA.on&&!PWA.pushOn()&&J.some(j=>j.flex))?Caption('Flexible hours remind you in your Inbox and on Today. Turn on Reminders when the app is closed to get them on your phone too.',{as:'p',style:'margin:var(--s2) var(--s1) 0'}):null);}});
}
/* a week of hours for a flexible job: tap + on any day, or copy the last period */
function flexWeekSheet(jobId,from){const s=get.settings(),j=jobsOf(s).find(x=>x.id===jobId);if(!j)return;const len=j.cycle==='2week'?14:7,days=[...Array(len)].map((_,i)=>k(addD(fromK(from),i)));
  const all=clone((s.flexHours||{})[jobId]||{}),cur={};days.forEach(d=>{cur[d]=(all[d]||[]).slice();});let inst,render;
  const prev=days.map(d=>k(addD(fromK(d),-len))),hasPrev=prev.some(d=>(all[d]||[]).length);
  inst=openSheet({title:`${j.name||'Work'} hours`,left:{label:'Cancel'},right:{label:'Save',onclick:()=>{const fh=Object.assign({},get.settings().flexHours||{}),m=Object.assign({},fh[jobId]||{});days.forEach(d=>{m[d]=cur[d];});m['_'+from]=true;fh[jobId]=m;setSettings({flexHours:fh});inst.close();toast('Hours saved');}},build:body=>{const box=el('div',{class:'group'}),ctx=formCtx(()=>render());
    render=()=>{box.replaceChildren();days.forEach(d=>{const dd=fromK(d);box.append(Row({as:'div',cls:'flexday',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},`${DOW[dd.getDay()].slice(0,3)} ${mdS(dd)}`),el('small',{},cur[d].length?cur[d].map(x=>`${fmtT(x.start)}–${fmtT(x.end)}`).join(', '):'Off')),cur[d].length?Button('Clear',{variant:'link',size:'sm',onclick:()=>{cur[d]=[];render();}}):null,IconButton(`Add a shift on ${DOW[dd.getDay()]}`,{cls:'green',html:ic('plus',IC.md),onclick:()=>{const last=Object.values(cur).flat().pop()||{start:540,end:1020};cur[d].push({start:last.start,end:last.end});ctx.open='f'+d+(cur[d].length-1);render();}})));
        cur[d].forEach((x,xi)=>{const id='f'+d+xi;box.append(ctx.row(id,'time',`Shift ${xi+1}`,`${fmtT(x.start)} – ${fmtT(x.end)}`,{valOn:true}));if(ctx.open===id)box.append(ctx.panel(id,'wide',el('div',{style:'display:grid;gap:var(--s2)'},el('span',{class:'lbl3'},'Start'),ctx.wheel(()=>x.start,v=>{x.start=v;}),el('span',{class:'lbl3'},'End'),ctx.wheel(()=>x.end,v=>{x.end=v;}))));});});};
    render();body.append(hasPrev?Button('Same as last time',{variant:'secondary',full:true,style:'margin-bottom:var(--s3)',onclick:()=>{days.forEach((d,i)=>{cur[d]=clone(all[prev[i]]||[]);});render();}}):null,box);}});}

/* Each module gets its own icon, matched by name so two modules never share one */
const MOD_ICONS=[["Workouts","<path d=\"M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11\"/>"],
["Meals","<path d=\"M3 11h18a9 9 0 0 1-18 0z\"/><path d=\"M8 11c0-3 2-5 5-6M12.5 11c0-2 2-4 4.5-4\"/>"],
["Meal prep","<path d=\"M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z\"/><path d=\"M2 10h2M20 10h2M9 6.5c0-1 1-1 1-2.5M14 6.5c0-1 1-1 1-2.5\"/>"],
["Measurements","<rect x=\"3\" y=\"8\" width=\"18\" height=\"8\" rx=\"1.5\"/><path d=\"M7 8v3M11 8v4M15 8v3\"/>"],
["Care","<path d=\"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z\"/><path d=\"m8.5 8.5 7 7\"/>"],
["Daily check-in","<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01\"/>"],
["Mindfulness","<path d=\"M12 20c-4 0-8-2-9-6 3 0 6 1 9 4 3-3 6-4 9-4-1 4-5 6-9 6z\"/><path d=\"M12 17.5c-2-2-3-4.5-3-7.5 1 .3 2 1 3 2 1-1 2-1.7 3-2 0 3-1 5.5-3 7.5z\"/>"],
["Skincare","<path d=\"M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z\"/>"],
["Grooming","<circle cx=\"6\" cy=\"6\" r=\"3\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><path d=\"M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12\"/>"],
["Health records","<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 4V3h6v1M12 10v6M9 13h6\"/>"],
["Symptoms log","<path d=\"M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z\"/><path d=\"M12 9v7\"/>"],
["Spending","<path d=\"M19 7V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2\"/><path d=\"M3 6v13a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-3\"/>"],
["Bills","<path d=\"M6 3h12v18l-3-2-3 2-3-2-3 2z\"/><path d=\"M9 8h6M9 12h6M9 16h3\"/>"],
["Savings","<path d=\"M8 3h8M9 3v3c-2 1-3.5 3-3.5 5.5V19a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-7.5C18.5 9 17 7 15 6V3\"/><path d=\"M9.5 14h5\"/>"],
["Debt payoff","<path d=\"m3 7 7 7 4-4 7 7\"/><path d=\"M21 12v5h-5\"/>"],
["Returns and receipts","<path d=\"M3 12a9 9 0 1 0 3-6.7L3 8\"/><path d=\"M3 3v5h5\"/>"],
["IOUs and shared costs","<path d=\"M4 8h15l-3-3M20 16H5l3 3\"/>"],
["Taxes","<path d=\"M19 5 5 19\"/><circle cx=\"7\" cy=\"7\" r=\"2.5\"/><circle cx=\"17\" cy=\"17\" r=\"2.5\"/>"],
["Investments and retirement","<path d=\"m3 17 6-6 4 4 8-8\"/><path d=\"M15 7h6v6\"/>"],
["Wishlist","<path d=\"M6 3h12v18l-6-4-6 4z\"/>"],
["Chores","<path d=\"m13 5 6 6M16.5 3.5l4 4-6 6-4-4z\"/><path d=\"m10.5 9.5-6 6c-1 1-1 3 0 4s3 1 4 0l6-6\"/>"],
["Upkeep","<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z\"/>"],
["Home info","<path d=\"M3 11 12 4l9 7\"/><path d=\"M5 10v10h14V10M10 20v-5h4v5\"/>"],
["Vehicle","<path d=\"M4 16v-3l2.2-5.2A1.5 1.5 0 0 1 7.6 7h8.8a1.5 1.5 0 0 1 1.4.8L20 13v3z\"/><path d=\"M4 13h16M6 16v2.5M18 16v2.5M7.5 10h.01M16.5 10h.01\"/>"],
["Pantry and freezer","<rect x=\"6\" y=\"7\" width=\"12\" height=\"14\" rx=\"2\"/><path d=\"M7.5 3h9v4h-9zM6 12h12\"/>"],
["Home improvements","<path d=\"m15 12-8.4 8.4a2.1 2.1 0 0 1-3-3L12 9\"/><path d=\"M17.6 15 22 10.6 19.5 8l-1-3L15 2H9l3 3v3.5l3 3z\"/>"],
["Room specs","<rect x=\"4\" y=\"3\" width=\"14\" height=\"6\" rx=\"1.5\"/><path d=\"M18 6h2.5v5H12v3\"/><rect x=\"10\" y=\"14\" width=\"4\" height=\"7\" rx=\"1\"/>"],
["Home inventory","<path d=\"m12 3 8 4.5v9L12 21l-8-4.5v-9z\"/><path d=\"m4 7.5 8 4.5 8-4.5M12 12v9\"/>"],
["Plants and garden","<path d=\"M12 21v-9\"/><path d=\"M12 12C12 8 9 6 5 6c0 4 3 6 7 6zM12 10c0-3 2-6 7-6 0 4-3 6-7 6z\"/>"],
["Moving","<path d=\"M2 6h12v10H2zM14 9.5h4l3 3.5v3h-7z\"/><circle cx=\"6\" cy=\"18\" r=\"2\"/><circle cx=\"17\" cy=\"18\" r=\"2\"/>"],
["People","<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20a6.5 6.5 0 0 1 13 0\"/><path d=\"M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6\"/>"],
["Dates","<path d=\"M4 21h16v-8H4zM4 16c2 1.3 4 1.3 5.3 0 1.4-1.3 4-1.3 5.4 0 1.3 1.3 3.3 1.3 5.3 0M12 13V9M12 6.5c.8 0 1.5-.8 1.5-1.8S12 2 12 2s-1.5 1.7-1.5 2.7.7 1.8 1.5 1.8z\"/>"],
["Gifts","<rect x=\"3\" y=\"8\" width=\"18\" height=\"4\" rx=\"1\"/><path d=\"M5 12v9h14v-9M12 8v13M12 8C11 5 7 4 7 6.5S10 8 12 8zM12 8c1-3 5-4 5-1.5S14 8 12 8z\"/>"],
["Events and parties","<path d=\"M4 20 8.5 7.5l8 8z\"/><path d=\"M14 3v2.5M19 9h2.5M17.5 3.5l-2 2M20.5 6.5l-2 2\"/>"],
["Date nights","<path d=\"M8 3h8l-.7 6.2a3.3 3.3 0 0 1-6.6 0z\"/><path d=\"M12 12.5V20M8.5 20h7\"/>"],
["Cards and thank-yous","<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"m3 7 9 6 9-6\"/>"],
["Shareable wishlists","<path d=\"M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1\"/><path d=\"M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1\"/>"],
["Wins","<path d=\"M8 4h8v6a4 4 0 0 1-8 0z\"/><path d=\"M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 14v3M8.5 21h7M10 17h4v4h-4z\"/>"],
["1:1s","<path d=\"M4 4h11v8H8.5L5 15v-3H4z\"/><path d=\"M15 8h5v8h-1v3l-3.5-3H11v-4\"/>"],
["Skills","<path d=\"M13 2 4 14h7l-1 8 9-12h-7z\"/>"],
["Job search","<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18\"/>"],
["Certifications","<circle cx=\"12\" cy=\"9\" r=\"5.5\"/><path d=\"m9 14 -1 7 4-2 4 2-1-7\"/>"],
["Side business","<path d=\"M4 10v10h16V10\"/><path d=\"M3 7.5 5 4h14l2 3.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z\"/><path d=\"M10 20v-5h4v5\"/>"],
["Networking","<circle cx=\"12\" cy=\"5\" r=\"2.2\"/><circle cx=\"5\" cy=\"19\" r=\"2.2\"/><circle cx=\"19\" cy=\"19\" r=\"2.2\"/><path d=\"M12 7.2V12M12 12l-5.4 5.4M12 12l5.4 5.4\"/>"],
["Interview prep","<rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6\"/>"],
["Reading","<path d=\"M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z\"/>"],
["Courses","<path d=\"m2 9 10-5 10 5-10 5z\"/><path d=\"M6 11v5c3 2 9 2 12 0v-5M22 9v6\"/>"],
["Flashcards","<rect x=\"3\" y=\"8\" width=\"13\" height=\"12\" rx=\"2\"/><path d=\"M7 8V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-3\"/>"],
["Paths","<circle cx=\"6\" cy=\"19\" r=\"2\"/><circle cx=\"18\" cy=\"5\" r=\"2\"/><path d=\"M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16\"/>"],
["Language practice","<path d=\"M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 3-3 7-6 8\"/><path d=\"m12 21 4-9 4 9M13.5 18h5\"/>"],
["Personal curriculum","<rect x=\"5\" y=\"3\" width=\"15\" height=\"18\" rx=\"2\"/><path d=\"M9 7h7M9 11h7M9 15h4M3 7h2M3 12h2M3 17h2\"/>"],
["School planner","<rect x=\"4\" y=\"4\" width=\"16\" height=\"17\" rx=\"2\"/><path d=\"M8 2v4M16 2v4M4 10h16M8 14h3M8 17h6\"/>"],
["School & activities","<path d=\"M6 10a6 6 0 0 1 12 0v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z\"/><path d=\"M9.5 4V3h5v1M9 21v-5h6v5M9 12h6\"/>"],
["Trips","<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z\"/>"],
["Packing lists","<rect x=\"6\" y=\"7\" width=\"12\" height=\"13\" rx=\"2\"/><path d=\"M9 7V4h6v3M10 11v5M14 11v5M8.5 20v1.5M15.5 20v1.5\"/>"],
["Travel documents","<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><circle cx=\"9\" cy=\"11\" r=\"2\"/><path d=\"M5.5 16c.5-1.5 1.8-2.2 3.5-2.2s3 .7 3.5 2.2M15 10h4M15 14h3\"/>"],
["Points and loyalty","<path d=\"M3 12V4h8l10 10-8 8z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\"1.5\"/>"],
["Places I’ve been","<path d=\"M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z\"/><circle cx=\"12\" cy=\"9\" r=\"2.5\"/>"],
["Outings","<path d=\"M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z\"/><path d=\"M9 4v13.5M15 6.5V20\"/>"],
["Hobbies","<path d=\"M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7h2a4 4 0 0 0 4-4c0-4.1-3.8-7.2-8.5-7.2z\"/><circle cx=\"7.5\" cy=\"11\" r=\"1\"/><circle cx=\"10\" cy=\"7.5\" r=\"1\"/><circle cx=\"14.5\" cy=\"7.5\" r=\"1\"/>"],
["Movies, TV & more","<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4\"/>"],
["Restaurants","<path d=\"M5 3v6a2 2 0 0 0 4 0V3M7 9v12M17 21V3c-2 1.5-3 4-3 7v3h3\"/>"],
["Collections","<path d=\"M6 3h12l3 6-9 12L3 9z\"/><path d=\"M3 9h18M12 21 8.5 9 10 3M12 21l3.5-12L14 3\"/>"],
["Tickets and events","<path d=\"M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z\"/><path d=\"M14 7v2M14 11v2M14 15v2\"/>"],
["Bucket list","<path d=\"m3 20 6-10 4 6 2-3 6 7z\"/><path d=\"M9 10V4l4 2-4 2\"/>"],
["Experiments","<path d=\"M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3M7.5 15h9\"/>"],
["Lessons","<path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z\"/>"],
["Commonplace book","<path d=\"M4 17c2-1 3-3 3-5.5H4V6h5v5.5C9 15 7.5 17 4 18M14 17c2-1 3-3 3-5.5h-3V6h5v5.5c0 3.5-1.5 5.5-5 6.5\"/>"],
["Letters to future self","<path d=\"M3 10.5 12 4l9 6.5V20H3z\"/><path d=\"m3 10.5 9 6 9-6\"/>"],
["Journal","<path d=\"M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z\"/><path d=\"M9.5 3v18M13 8h3M13 12h3M4 7h3M4 12h3M4 17h3\"/>"],
["Decision log","<circle cx=\"6\" cy=\"5\" r=\"2\"/><circle cx=\"18\" cy=\"5\" r=\"2\"/><circle cx=\"12\" cy=\"19\" r=\"2\"/><path d=\"M6 7v1.5a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7M12 11.5V17\"/>"],
["Renewals","<path d=\"M20 12a8 8 0 1 1-2.3-5.7L20 8.5\"/><path d=\"M20 4v4.5h-4.5M12 8v4l2.5 2\"/>"],
["Important documents","<path d=\"M6 3h8l5 5v13H6z\"/><path d=\"M14 3v5h5M9 13h6M9 17h6\"/>"],
["Accounts directory","<circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"m11 12 9-9M17 6l3 3M14 9l2 2\"/>"],
["Emergency info","<rect x=\"3\" y=\"6\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M9 6V4h6v2M12 10v6M9 13h6\"/>"],
["Sizes & info","<path d=\"M8.5 3 3 6l2 4.5 2-1V21h10V9.5l2 1L21 6l-5.5-3c-.3 1.7-1.8 3-3.5 3S8.8 4.7 8.5 3z\"/>"],
["Pet care","<circle cx=\"5\" cy=\"10.5\" r=\"1.8\"/><circle cx=\"9\" cy=\"5.5\" r=\"1.8\"/><circle cx=\"15\" cy=\"5.5\" r=\"1.8\"/><circle cx=\"19\" cy=\"10.5\" r=\"1.8\"/><path d=\"M12 11.5c-3 0-6 4-6 6.5 0 1.6 1 2.5 2.5 2.5S10.8 19.7 12 19.7s2 .8 3.5.8S18 19.6 18 18c0-2.5-3-6.5-6-6.5z\"/>"],
["Walks","<circle cx=\"13\" cy=\"4\" r=\"2\"/><path d=\"m7 21 3-7 3 3v5M10 14l1-5 4 3 3 1M11 9 7 11v3\"/>"],
["Volunteering","<path d=\"M12 10.5S8.5 8.3 8.5 6a1.8 1.8 0 0 1 3.5-.8A1.8 1.8 0 0 1 15.5 6c0 2.3-3.5 4.5-3.5 4.5z\"/><path d=\"M2 15h4l4 2h4.5a1.8 1.8 0 0 0 0-3.6H11M6 14v6.5h9l6-5\"/>"],
["Giving","<path d=\"M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z\"/><path d=\"M12 8v7M9.5 10.5h5\"/>"],
["Faith practice","<path d=\"M3 18h18M7 14.5a5 5 0 0 1 10 0M12 4v4M5 8l1.5 1.5M19 8l-1.5 1.5M2 14.5h2M20 14.5h2\"/>"]];
MOD_ICONS.forEach(([n,p],i)=>{P['mi'+i]=p;});
Object.values(HUBS).forEach(h=>(h.tools||[]).forEach(t=>{const i=MOD_ICONS.findIndex(x=>x[0]===t.name);if(i>=0)t.icon='mi'+i;}));
/* ---------- Connections: other calendars, read-only, through their private links ----------
   settings.icalFeeds=[{id,name,url,on}] ; events are cached on this device only. Anything that
   came from Life OS's own feed (UID …@life-os) is skipped so nothing shows twice. */
const Ical={events:{},last:0,busy:false,err:{},_by:null,
  load(){try{const c=JSON.parse(localStorage.getItem('lifeos-ical')||'null');if(c){this.events=c.events||{};this.last=c.at||0;}}catch(e){}},
  save(){try{localStorage.setItem('lifeos-ical',JSON.stringify({events:this.events,at:this.last}));}catch(e){}},
  feeds(){return(get.settings().icalFeeds||[]);},
  on(dk){const fs=this.feeds().filter(f=>f.on!==false);if(!fs.length)return[];if(!this._by)this.index();return this._by[dk]||[];},
  index(){const by={},on=new Set(this.feeds().filter(f=>f.on!==false).map(f=>f.id)),from=addK(todayK(),-60),to=addK(todayK(),400);
    Object.entries(this.events).forEach(([fid,evs])=>{if(!on.has(fid))return;const fd=this.feeds().find(f=>f.id===fid)||{};(evs||[]).forEach(ev=>icalOcc(ev,from,to).forEach(([s0,e0])=>{
      const base={kind:'gcal',id:'i-'+ev.uid+'-'+s0,rec:{title:ev.sum,ev:{summary:ev.sum,location:ev.loc,description:ev.desc,start:ev.allDay?{date:s0}:{dateTime:s0},end:ev.allDay?{date:e0}:{dateTime:e0},src:fd.name}},title:ev.sum||'(No title)',color:colorHex('slate'),done:false,area:null};
      if(ev.allDay){let d=s0;do{(by[d]=by[d]||[]).push(Object.assign({},base,{time:null}));d=addK(d,1);}while(d<e0);}
      else{const a=new Date(s0),b=new Date(e0),dk=k(a);(by[dk]=by[dk]||[]).push(Object.assign({},base,{time:a.getHours()*60+a.getMinutes(),dur:Math.max(15,Math.round((b-a)/6e4))}));}}));});this._by=by;},
  async sync(force){if(!PWA.on||!window.lifeosPWA||!window.lifeosPWA.fetchIcal||this.busy)return;const fs=this.feeds().filter(f=>f.on!==false);if(!fs.length)return;if(!force&&Date.now()-this.last<30*6e4)return;
    this.busy=true;await Promise.all(fs.map(async f=>{try{const t=await window.lifeosPWA.fetchIcal(f.url);this.events[f.id]=parseIcs(t);delete this.err[f.id];}catch(e){this.err[f.id]=e.message;}}));
    this.busy=false;this.last=Date.now();this._by=null;this.save();App.refresh();}};
function icsDate(v,p){if(/VALUE=DATE(?!-)/.test(p)||/^\d{8}$/.test(v))return{d:`${v.slice(0,4)}-${v.slice(4,6)}-${v.slice(6,8)}`,all:true};const m=v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/);if(!m)return null;const dt=m[7]?new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5],+m[6])):new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5],+m[6]);return{d:dt.toISOString(),all:false};}
function parseIcs(t){const L=t.replace(/\r?\n[ \t]/g,'').split(/\r?\n/),out=[];let ev=null;
  for(const line of L){if(line==='BEGIN:VEVENT'){ev={ex:[]};continue;}if(line==='END:VEVENT'){if(ev&&ev.s&&!/@life-os$/i.test(ev.uid||'')&&ev.status!=='CANCELLED'){const e=ev.e||(ev.all?{d:addK(ev.s.d,1)}:{d:new Date(new Date(ev.s.d).getTime()+36e5).toISOString()});out.push({rid:ev.rid||null,uid:ev.uid||uid('x'),sum:ev.sum,loc:ev.loc,desc:(ev.desc||'').slice(0,500),allDay:ev.s.all,s:ev.s.d,e:e.d,rr:ev.rr||null,ex:ev.ex});}ev=null;continue;}
    if(!ev)continue;const i=line.indexOf(':');if(i<0)continue;const head=line.slice(0,i),val=line.slice(i+1),name=head.split(';')[0],un=v=>v.replace(/\\n/gi,'\n').replace(/\\([,;\\])/g,'$1');
    if(name==='DTSTART'){ev.s=icsDate(val,head);if(ev.s)ev.all=ev.s.all;}else if(name==='DTEND')ev.e=icsDate(val,head);else if(name==='SUMMARY')ev.sum=un(val);else if(name==='LOCATION')ev.loc=un(val);else if(name==='DESCRIPTION')ev.desc=un(val);else if(name==='UID')ev.uid=val;else if(name==='STATUS')ev.status=val;else if(name==='RRULE')ev.rr=val;else if(name==='RECURRENCE-ID'){const d=icsDate(val,head);if(d)ev.rid=d.d.slice(0,10);}else if(name==='EXDATE')val.split(',').forEach(x=>{const d=icsDate(x,head);if(d)ev.ex.push(d.d.slice(0,10));});}
  /* a moved single occurrence replaces that date of its repeating event */
  out.filter(e=>e.rid).forEach(o=>{const m=out.find(e=>e.uid===o.uid&&e.rr&&!e.rid);if(m)m.ex.push(o.rid);});
  return out.slice(0,4000);}
/* occurrences of one event inside [from,to]: daily, weekly (with BYDAY), monthly and yearly repeats */
function icalOcc(ev,from,to){const len=new Date(ev.e)-new Date(ev.s),fmt=dt=>ev.allDay?k(dt):dt.toISOString(),out=[];const st=ev.allDay?fromK(ev.s):new Date(ev.s);
  if(!ev.rr){const s0=ev.allDay?ev.s:ev.s,dk=ev.allDay?ev.s:k(st);if(dk<=to&&(ev.allDay?ev.e:k(new Date(ev.e)))>=from)out.push([s0,ev.e]);return out;}
  const R=Object.fromEntries(ev.rr.split(';').map(x=>x.split('='))),fq=R.FREQ,iv=+(R.INTERVAL||1),cnt=R.COUNT?+R.COUNT:Infinity,until=R.UNTIL?(icsDate(R.UNTIL,'')||{}).d:null,BD=R.BYDAY?R.BYDAY.split(',').map(x=>['SU','MO','TU','WE','TH','FR','SA'].indexOf(x.slice(-2))):null;
  let n=0,cur=new Date(st);const stopK=until?until.slice(0,10):to;
  for(let guard=0;guard<3000&&n<cnt;guard++){const BDN=R.BYDAY?R.BYDAY.split(',').map(x=>{const m=x.match(/^([+-]?\d+)?(SU|MO|TU|WE|TH|FR|SA)$/);return m?[m[1]?+m[1]:0,['SU','MO','TU','WE','TH','FR','SA'].indexOf(m[2])]:null;}).filter(Boolean):null;
    const nth=(y,mo,o,w)=>{if(o>0){const d=new Date(y,mo,1,cur.getHours(),cur.getMinutes());d.setDate(1+((w-d.getDay()+7)%7)+7*(o-1));return d.getMonth()===mo?d:null;}const d=new Date(y,mo+1,0,cur.getHours(),cur.getMinutes());d.setDate(d.getDate()-((d.getDay()-w+7)%7)+7*(o+1));return d.getMonth()===mo?d:null;};
    const cands=fq==='MONTHLY'&&BDN&&BDN.some(x=>x[0])?BDN.map(([o,w])=>nth(cur.getFullYear(),cur.getMonth(),o||1,w)).filter(d=>d&&d>=st).sort((a,b)=>a-b):fq==='MONTHLY'?[new Date(cur.getFullYear(),cur.getMonth(),st.getDate(),st.getHours(),st.getMinutes())].filter(d=>d.getDate()===st.getDate()):fq==='WEEKLY'&&BD?BD.map(w=>{const d=new Date(cur);d.setDate(d.getDate()-d.getDay()+w);return d;}).filter(d=>d>=st).sort((a,b)=>a-b):[new Date(cur)];
    for(const d of cands){const dk=k(d);if(dk>stopK||dk>to)return out;n++;if(n>cnt)return out;if(dk>=from&&!ev.ex.includes(dk))out.push([fmt(d),fmt(new Date(d.getTime()+len))]);}
    if(fq==='DAILY')cur.setDate(cur.getDate()+iv);else if(fq==='WEEKLY')cur.setDate(cur.getDate()+7*iv);else if(fq==='MONTHLY')cur=new Date(cur.getFullYear(),cur.getMonth()+iv,1,st.getHours(),st.getMinutes());else if(fq==='YEARLY')cur.setFullYear(cur.getFullYear()+iv);else break;}
  return out;}
function icalFeedSheet(f){const isEdit=!!f,D=isEdit?clone(f):{id:uid('c'),name:'',url:'',on:true};let inst;
  inst=openSheet({title:isEdit?'Calendar':'Add a calendar',left:{label:'Cancel'},right:{label:isEdit?'Save':'Add',onclick:async()=>{const u=D.url.trim();if(!/^(https|webcal):\/\//i.test(u)){toast('Paste the calendar’s private link (it starts with https or webcal)');return;}D.url=u;D.name=D.name.trim()||(/google/i.test(u)?'Google Calendar':/icloud/i.test(u)?'iCloud':/outlook|office/i.test(u)?'Outlook':'Calendar');
    const s=get.settings(),l=(s.icalFeeds||[]).filter(x=>x.id!==D.id);setSettings({icalFeeds:[...l,D]});inst.close();toast('Calendar added. Loading its events…');Ical._by=null;Ical.sync(true);}},build:b=>{
    /* v335 · labelled fields; help as one step list per service */
    const H=[['Google Calendar','On a computer: Settings › your calendar › Integrate calendar › Secret address in iCal format.'],['iCloud','Calendar app › tap ⓘ next to the calendar › turn on Public Calendar › Share link.'],['Outlook','Settings › Calendar › Shared calendars › Publish a calendar › ICS link.']];
    b.append(Field({label:'Name',cls:'keeplabel',control:el('input',{value:D.name,placeholder:'e.g. Work calendar',oninput:e=>{D.name=e.target.value;}})}),Field({label:'Private link',cls:'keeplabel',control:el('input',{value:D.url,placeholder:'https://… .ics',autocapitalize:'off',autocorrect:'off',spellcheck:'false',oninput:e=>{D.url=e.target.value;}})}),
      SectionLabel('Where to find the link'),el('div',{class:'list helpl'},H.map(([t,x])=>el('details',{class:'li hsec'},el('summary',{},el('b',{style:'font-weight:var(--fw-medium)'},t),RowEnd('chevron')),el('p',{class:'muted'},x)))),
      Caption('Events are read-only and refresh about every 30 minutes. The link is never included in backups.',{as:'p',style:'padding:var(--s2) var(--s1) 0'}));
    if(isEdit)b.append(Button('Remove this calendar',{variant:'text',full:true,style:'color:var(--overdue)',onclick:()=>{const s=get.settings();setSettings({icalFeeds:(s.icalFeeds||[]).filter(x=>x.id!==D.id)});delete Ical.events[D.id];Ical._by=null;Ical.save();inst.close();toast('Calendar removed');}}));}});}

/* v238 · public holidays (US federal, Canada, UK bank holidays in England), worked out for any year */
/* v267 · holidays: on by default (US), observed dates, which ones are days off, a few common extras */
const HOL_EXTRA={US:[['thxfri','Day after Thanksgiving'],['xeve','Christmas Eve'],['nye','New Year’s Eve']],CA:[['xeve','Christmas Eve'],['nye','New Year’s Eve']],UK:[['xeve','Christmas Eve'],['nye','New Year’s Eve']]};
/* v269 · each holiday has its own icon */
const HOL_ICON={ny:'holiday',nye:'holiday',mlk:'mic',pres:'capitol',mem:'flag',jun:'star',ind:'fireworks',lab:'hammer',col:'compass',vet:'medal',thx:'turkey',thxfri:'turkey',xeve:'tree',xmas:'tree',box:'gift',gf:'egg',em:'egg',vic:'crown',cday:'leaf',tr:'heart',rem:'poppy',may:'sun',spr:'sun',sum:'sun'};
const HOL_FIXED=new Set(['ny','jun','ind','vet','xmas','cday','tr','rem','box']);
const Holidays={_c:null,
  easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da);},
  nth(y,mo,wd,n){if(n>0){const d=new Date(y,mo,1);d.setDate(1+((wd-d.getDay()+7)%7)+(n-1)*7);return d;}const d=new Date(y,mo+1,0);d.setDate(d.getDate()-((d.getDay()-wd+7)%7));return d;},
  /* [date, name, id] */
  list(y,c){const D=(m,d)=>new Date(y,m,d),N=(m,wd,n)=>this.nth(y,m,wd,n),E=this.easter(y),add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
    if(c==='US'){const th=N(10,4,4);return[[D(0,1),'New Year’s Day','ny'],[N(0,1,3),'Martin Luther King Jr. Day','mlk'],[N(1,1,3),'Presidents’ Day','pres'],[N(4,1,-1),'Memorial Day','mem'],[D(5,19),'Juneteenth','jun'],[D(6,4),'Independence Day','ind'],[N(8,1,1),'Labor Day','lab'],[N(9,1,2),'Columbus Day','col'],[D(10,11),'Veterans Day','vet'],[th,'Thanksgiving','thx'],[add(th,1),'Day after Thanksgiving','thxfri'],[D(11,24),'Christmas Eve','xeve'],[D(11,25),'Christmas Day','xmas'],[D(11,31),'New Year’s Eve','nye']];}
    if(c==='CA'){const v=new Date(y,4,24);v.setDate(24-((v.getDay()+6)%7));return[[D(0,1),'New Year’s Day','ny'],[add(E,-2),'Good Friday','gf'],[v,'Victoria Day','vic'],[D(6,1),'Canada Day','cday'],[N(8,1,1),'Labour Day','lab'],[D(8,30),'Truth and Reconciliation Day','tr'],[N(9,1,2),'Thanksgiving','thx'],[D(10,11),'Remembrance Day','rem'],[D(11,24),'Christmas Eve','xeve'],[D(11,25),'Christmas Day','xmas'],[D(11,26),'Boxing Day','box'],[D(11,31),'New Year’s Eve','nye']];}
    if(c==='UK')return[[D(0,1),'New Year’s Day','ny'],[add(E,-2),'Good Friday','gf'],[add(E,1),'Easter Monday','em'],[N(4,1,1),'Early May bank holiday','may'],[N(4,1,-1),'Spring bank holiday','spr'],[N(7,1,-1),'Summer bank holiday','sum'],[D(11,24),'Christmas Eve','xeve'],[D(11,25),'Christmas Day','xmas'],[D(11,26),'Boxing Day','box'],[D(11,31),'New Year’s Eve','nye']];
    return[];},
  country(){const c=get.settings().holidays;return c===undefined||c===null?'US':c!=='off'?c:null;},
  isExtra(id,c=this.country()){return(HOL_EXTRA[c]||[]).some(x=>x[0]===id);},
  /* is this holiday one of your days off? federal ones start on, extras start off */
  dayOff(id){const m=get.settings().holDays||{};return m[id]!=null?!!m[id]:!this.isExtra(id);},
  _sig(){const s=get.settings();return[this.country(),s.holObs!==false,JSON.stringify(s.holDays||{})].join('|');},
  /* one year's holidays: {id,n,dk (the date),off (the observed day off),extra} */
  recs(y){const c=this.country();if(!c)return[];const sig=this._sig();if(!this._c||this._c.sig!==sig)this._c={sig,y:{},ix:{}};if(this._c.y[y])return this._c.y[y];
    const obs=get.settings().holObs!==false,taken=new Set(),out=[];
    this.list(y,c).forEach(([d,n,id])=>{const extra=this.isExtra(id,c);if(extra&&!this.dayOff(id))return;const dk=k(d);let off=dk;
      if(obs&&HOL_FIXED.has(id)){const w=d.getDay();if(c==='US'){if(w===6)off=k(addD(d,-1));else if(w===0)off=k(addD(d,1));}else if(w===6||w===0){let x=addD(d,w===6?2:1);while(taken.has(k(x)))x=addD(x,1);off=k(x);}}
      taken.add(off);out.push({id,n,dk,off,extra});});
    return this._c.y[y]=out;},
  /* what a date is: the holiday itself, or its observed day off */
  entry(dk){if(!this.country()||!dk)return null;const y=+dk.slice(0,4);this.recs(y);const C=this._c;if(!C.ix[y]){const m={};[y-1,y,y+1].forEach(z=>this.recs(z).forEach(r=>{if(r.dk.startsWith(y+'-')&&!m[r.dk])m[r.dk]={r,n:r.n,obs:false,moved:r.off!==r.dk};if(r.off!==r.dk&&r.off.startsWith(y+'-')&&!m[r.off])m[r.off]={r,n:r.n+' (observed)',obs:true,moved:false};}));C.ix[y]=m;}return C.ix[y][dk]||null;},
  name(dk){const e=this.entry(dk);return e?e.n:null;},
  icon(dk){const e=this.entry(dk);return e&&HOL_ICON[e.r.id]||'holiday';},
  /* a day off: holidays count as days off, this one is ticked, and it's the observed day (not a weekend date that moved) */
  off(dk){const e=this.entry(dk);return!!e&&get.settings().holidayOff!==false&&!e.moved&&this.dayOff(e.r.id);},
  /* the next few holidays from a date */
  upcoming(from=todayK(),n=6){const y=+from.slice(0,4),out=[];[y,y+1].forEach(z=>this.recs(z).forEach(r=>{const d=r.off<r.dk?r.off:r.dk;if(r.off>=from||r.dk>=from)out.push({...r,first:d});}));return out.sort((a,b)=>a.first<b.first?-1:1).slice(0,n);},
  /* holidays between two dates, for heads-ups */
  between(a,b){const out=[];for(let d=a;d<=b;d=addK(d,1)){const e=this.entry(d);if(e&&!(e.moved&&get.settings().holidayOff!==false&&this.dayOff(e.r.id)))out.push({dk:d,n:e.n,off:this.off(d),sk:this.skipped(d)});}return out;},
  skipped(dk){const out=[];['task','block','allday'].forEach(kd=>get.all(kd).forEach(r=>{const rp=r.repeat;if(!rp||!rp.skipHol||rp.type==='never')return;const st=r.date||r.start;if(typeof st!=='string')return;const was=rp.skipHol;rp.skipHol=false;let on=false;try{on=occursOn(st,rp,dk,r.skip);}finally{rp.skipHol=was;}if(on)out.push(r.title);}));return out;},
  on(dk){const n=this.name(dk);if(!n)return[];const c=this.country(),off=this.off(dk),sk=this.skipped(dk),t=sk.length?`${n} · ${sk.length>2?`${sk.length} repeats`:sk.join(' and ')} skipped`:n;return[{kind:'gcal',holiday:true,dayoff:off,hicon:this.icon(dk),id:'hol-'+dk,rec:{title:t,ev:{summary:t,description:[off?'A day off.':null,sk.length?`Skipped for the holiday: ${sk.join(', ')}`:null].filter(Boolean).join(' '),src:`${{US:'US',CA:'Canadian',UK:'UK'}[c]} holidays`,start:{date:dk},end:{date:dk}}},title:t,time:null,color:tok('--ink-3','#747C77'),done:false,area:null}];}};
const holDay=dk=>`${DOW[fromK(dk).getDay()].slice(0,3)}, ${shortDay(dk)}`;
function holSummary(s){const c=Holidays.country();if(!c)return 'Off';const n=Holidays.upcoming(todayK(),1)[0];return[{US:'US',CA:'Canada',UK:'UK'}[c],n?(()=>{const rd=relDay(n.off<n.dk&&n.off>=todayK()?n.off:n.dk);return rd==='Today'?`${n.n} today`:rd==='Tomorrow'?`${n.n} tomorrow`:`Next: ${n.n}, ${rd}`;})():null].filter(Boolean).join(' · ');}
/* how much Studio plans on a day off: all of it, half, or nothing */
function holCapFactor(dk){if(typeof Holidays==='undefined'||!Holidays.off(dk))return 1;const v=get.settings().holCap||'half';return v==='full'?1:v==='none'?0:.5;}
/* a quiet heads-up for the holidays in a stretch of days (Studio, weekly review) */
function holNote(a,b,lead){if(get.settings().holHeads===false||typeof Holidays==='undefined')return null;const L=Holidays.between(a,b);if(!L.length)return null;const sk=L.reduce((n,x)=>n+x.sk.length,0);
  return el('div',{class:'holnote'},el('span',{class:'holi','aria-hidden':'true',html:ic(Holidays.icon(L[0].dk),IC.md)}),el('span',{class:'grow'},el('b',{},lead||(L.length>1?'Holidays this week':'Holiday this week')),...L.map(x=>el('small',{},`${x.n} on ${DOW[fromK(x.dk).getDay()]}${x.off?' · day off':''}`)),sk?el('small',{},`${sk} repeat${sk>1?'s':''} will skip`):null),Button('Settings',{variant:'link',size:'sm',onclick:()=>App.go('setpage',{id:'holidays'})}));}
