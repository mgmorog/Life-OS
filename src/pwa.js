/* ---------- home-screen app hooks: dormant unless window.LIFEOS_PWA is set (the claude.ai page never sets it) ---------- */
const PWA={
  on:!!window.LIFEOS_PWA,
  api(){return window.lifeosPWA||null;},
  /* reminders that will fire in the next 14 days, for push notifications when the app is closed */
  upcoming(){
    const now=Date.now(),tk=todayK(),st=remState(),out=[],q=get.settings().quiet||{};
    /* v341 · quiet during focus: anything due while a focus session runs arrives when it ends */const fr=get.settings().focusRun,fEnd=fr&&get.settings().focusQuiet!==false&&!fr.pausedAt?fr.start+(+fr.paused||0)+(+fr.plan||25)*6e4:0;
    /* v360 · small reminders bunch into one, at a time you pick */const BT=get.settings().batchOn?{}:null,small=e=>e.kind==='habit'||e.kind==='allday'||(e.kind==='task'&&e.rec&&e.rec.priority==='low');
    const push=(e,dk,base,m,sfx='')=>{const key=e.id+'|'+dk+sfx,v=st.map[key];if(v==='x')return;/* v368 · a reminder moved to when you usually act on it */{const mv=(get.settings().remMoved||{})[e.id];if(mv!=null&&typeof v!=='number'&&!sfx){base=fromK(dk).getTime()+mv*6e4;m=0;}}let fire=typeof v==='number'?v:base-m*6e4;if(fire<=now)return;if(BT&&small(e)&&typeof v!=='number'){(BT[dk]=BT[dk]||[]).push(e.title);return;}
      if(e.kind==='allday'&&typeof v!=='number'){const d=new Date(fire),h=d.getHours();if(h<8||h>=21){const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()+(h>=21?1:0),9,0);fire=t.getTime();if(fire<=now)return;}}
      if(fEnd&&fire>now&&fire<fEnd)fire=fEnd+3e4;
      /* v355 · done for the day: evening reminders wait for morning */if(get.settings().shutdownAt===todayK()){const d=new Date(fire),mo=new Date();mo.setDate(mo.getDate()+1);mo.setHours(7,0,0,0);if(d.toDateString()===new Date().toDateString())fire=mo.getTime();}
      if(q.on&&inQuiet(new Date(fire))){const d=new Date(fire);let t=new Date(d.getFullYear(),d.getMonth(),d.getDate(),Math.floor(q.to/60),q.to%60);if(t.getTime()<fire)t=new Date(t.getTime()+864e5);fire=t.getTime();}
      const when=e.kind==='allday'?(dk===tk?'Today':relDay(dk)):`${dk===tk?'':relDay(dk)+', '}${fmtT(e.time)}`;
      out.push({key,fire_at:new Date(fire).toISOString(),title:e.title,body:(typeof c3RemFor==='function'&&c3RemFor(e.id))||(m>0&&e.kind!=='allday'?`${when} · ${remLabel(m).replace(' before','')} from now`:when),url:e.kind==='task'||e.kind==='habit'?'/#rem?k='+encodeURIComponent(key):'/#today'});};
    /* flexible jobs: a reminder at 6 PM, four days before the next period starts */
    try{const S0=get.settings();if(S0.flexRemind!==false)jobsOf(S0).filter(j=>j.flex).forEach(j=>{const len=j.cycle==='2week'?14:7;[0,1].forEach(n=>{const st=addK(flexStart(j,tk),len*(n+(n?0:1))),m=(S0.flexHours||{})[j.id]||{};if(m['_'+st])return;const d=fromK(addK(st,-4)),fire=new Date(d.getFullYear(),d.getMonth(),d.getDate(),18,0).getTime();if(fire<=now)return;out.push({key:'flex|'+j.id+'|'+st,fire_at:new Date(fire).toISOString(),title:`Add your ${j.name&&j.name!=='Work'?j.name+' ':'work '}hours`,body:`For the week of ${fmtMD(st)}`,url:'/#inbox'});});});}catch(e){}
    for(let i=0;i<=14;i++){const dk=addK(tk,i),d=dayItems(dk);
      [...d.allDay,...d.timed].forEach(e=>{const m=e.rec.reminder;if(m==null||e.done||e.kind==='step'||e.kind==='gcal')return;try{if(areaPausedFor(e))return;}catch(x){}if(e.kind==='habit'&&(e.rec.tod!=='set'||e.time==null))return;if(e.kind==='allday'&&allDayOccStart(e.rec,dk)!==dk)return;
        push(e,dk,fromK(dk).getTime()+(e.time||0)*6e4,m);(e.rec.reminders2||[]).forEach((m2,j)=>{if(m2!=null&&m2!==m)push(e,dk,fromK(dk).getTime()+(e.time||0)*6e4,m2,'|r'+(j+2));});});}
    /* v364 · habits that remind you at your usual time */try{if(typeof sm2HabitRems==='function')sm2HabitRems(push);}catch(e){}
    /* v368 · wind down before your bedtime goal */try{const S1=get.settings();if(S1.bedGoal!=null&&S1.windDown!==false)for(let i=0;i<7;i++){const dk=addK(tk,i),at=(+S1.bedGoal<300?+S1.bedGoal+1440:+S1.bedGoal)-30;push({kind:'note',id:'winddown',title:'Time to wind down',time:at%1440},dk,fromK(dk).getTime()+at*6e4,0);}}catch(e){}
    get.all('allday').forEach(r=>{if(r.reminder==null||r.reminder<14*1440)return;for(let i=15;i<=60;i++){const dk=addK(tk,i);if(occursOn(r.start,r.repeat,dk,r.skip))push({kind:'allday',id:r.id,title:r.title},dk,fromK(dk).getTime(),r.reminder);}});
    try{for(let i=0;i<=7;i++){const dk=addK(tk,i);(dayItems(dk).timed||[]).forEach(e=>{const tr=+(e.rec&&e.rec.travel)||0;if(!tr||e.kind!=='block'||e.done||e.cont)return;const fire=fromK(dk).getTime()+(e.time-tr)*6e4;if(fire<=now)return;out.push({key:'leave|'+e.id+'|'+dk,fire_at:new Date(fire).toISOString(),title:'Leave now',body:`${e.title} at ${fmtT(e.time)}${e.rec.place?` · ${e.rec.place}`:` · ${fmtDurS(tr)} away`}`,url:'/#today'});});}}catch(e){}
    try{if(BT){const at=get.settings().batchAt??750;Object.entries(BT).forEach(([dk,L])=>{const fire=fromK(dk).getTime()+at*6e4;if(fire<=now)return;out.push({key:'batch|'+dk,fire_at:new Date(fire).toISOString(),title:`Life OS · ${L.length} thing${L.length===1?'':'s'}`,body:`${L.slice(0,4).join(' · ')}${L.length>4?` and ${L.length-4} more`:''}`,url:'/#today'});});}}catch(e){}
    /* v402 · three daily notifications: morning, afternoon and evening, each with its own switch and time */
    DAILY.forEach(D=>{try{const S1=get.settings(),c=dailyCfg(D);if(!c.on)return;for(let i=0;i<=13;i++){const dk=addK(tk,i),fire=fromK(dk).getTime()+c.time*6e4;if(fire<=now)continue;
      if(D.id==='evening'&&S1.shutdownAt===dk)continue;/* already done for the day */const m=D.text(dk,c.time);if(!m)continue;out.push({key:D.key+'|'+dk,fire_at:new Date(fire).toISOString(),title:m.title,body:m.body,url:'/#today'});}}catch(e){}});
    try{const bk=get.settings().focusBreak;if(bk){const end=bk.start+bk.min*6e4;if(end>now+3e4)out.push({key:'break|'+bk.start,fire_at:new Date(end).toISOString(),title:'Break’s over',body:'Ready for the next focus session?',url:'/#timer'});}}catch(e){}
    try{const fr=get.settings().focusRun;if(fr&&!fr.pausedAt){const end=fr.start+(fr.paused||0)+fr.plan*6e4;if(end>now+3e4)out.push({key:'focus|'+fr.start+'|'+fr.plan,fire_at:new Date(end).toISOString(),title:'Focus time is up',body:`${fr.title} · ${fmtDurS(fr.plan)} done. Finish, or keep going.`,url:'/#timer'});}}catch(e){}
    /* v406 · a reminder on review day that names the week and opens the first step */
    try{const S3=get.settings();if(S3.revRemind!==false){const rd=S3.reviewDay??0,tm=S3.revAt??1080;for(let i=0;i<=13;i++){const dk=addK(tk,i),d=fromK(dk);if(d.getDay()!==rd||ckLive(dk))continue;const per=reviewPeriod(dk),c=rvCur(dk);if(!per||S3.checkinDone===dk||(per==='week'&&rvCovered(c.a)))continue;const fire=d.getTime()+tm*6e4;if(fire<=now)continue;out.push({key:'rev|'+dk,fire_at:new Date(fire).toISOString(),title:per==='week'?`Ready to look back at ${rvRange(c.a,c.b)}?`:per==='quarter'?'Quarterly review':'Monthly review',body:per==='week'?`${rvMinT()}. Tap to start.`:'A few minutes to look back and set up what’s next.',url:'/#review'});}}}catch(e){}
    /* v408 · check-ins */try{ckReminders(tk,now).forEach(x=>out.push(x));}catch(e){}
    return out.sort((a,b)=>a.fire_at<b.fire_at?-1:1).slice(0,300);
  },
  /* the next 90 days as an iCalendar file, for the subscribed calendar on iPhone */
  ics(){
    const esc=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
    const dt=(dk,min)=>dk.replace(/-/g,'')+(min==null?'':`T${String(Math.floor(min/60)%24).padStart(2,'0')}${String(min%60).padStart(2,'0')}00`);
    const fold=l=>{let o='';while(l.length>74){o+=l.slice(0,74)+'\r\n ';l=l.slice(74);}return o+l;};
    const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
    const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Life OS//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Life OS','X-PUBLISHED-TTL:PT1H','REFRESH-INTERVAL;VALUE=DURATION:PT1H'];
    const tk=todayK();
    for(let i=-30;i<=90;i++){const dk=addK(tk,i),d=dayItems(dk);
      d.allDay.forEach(e=>{if(allDayOccStart(e.rec,dk)!==dk)return;const span=e.rec.end?daysBetween(e.rec.start,e.rec.end):0;
        L.push('BEGIN:VEVENT',`UID:${e.id}-${dk}@life-os`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${dt(dk)}`,`DTEND;VALUE=DATE:${dt(addK(dk,span+1))}`,fold(`SUMMARY:${esc(e.title)}`),'TRANSP:TRANSPARENT','END:VEVENT');});
      d.timed.forEach(e=>{if(e.kind==='gcal'||e.time==null)return;const end=e.time+(e.dur||30),ed=end>=1440?addK(dk,1):dk;
        L.push('BEGIN:VEVENT',`UID:${e.id}-${dk}@life-os`,`DTSTAMP:${stamp}`,`DTSTART:${dt(dk,e.time)}`,`DTEND:${dt(ed,end%1440)}`,fold(`SUMMARY:${esc((e.done?'✓ ':'')+e.title)}`),e.area?fold(`CATEGORIES:${esc(e.area)}`):null,e.kind==='task'||e.kind==='habit'?'TRANSP:TRANSPARENT':'TRANSP:OPAQUE','END:VEVENT');});}
    L.push('END:VCALENDAR');return L.filter(Boolean).join('\r\n')+'\r\n';
  },
  _sig:{},_t:null,
  /* after any change, quietly send the reminder schedule and calendar feed up (only when they changed) */
  /* v231 · a badge on the home-screen icon: overdue tasks plus new Inbox ideas, each switchable in Settings */
  badgeCount(){const s=get.settings(),tk=todayK();let n=0;
    if(s.badgeOverdue!==false)n+=get.all('task').filter(t=>isOpenTask(t)&&((t.date&&t.date<tk&&(!t.repeat||t.repeat.type==='never'))||(t.deadline&&t.deadline<tk))).length;
    if(s.badgeIdeas!==false){let seen=0;try{seen=+localStorage.getItem('lifeos-inboxSeen')||0;}catch(e){}n+=get.all('idea').filter(x=>(x.createdAt||0)>seen).length;}
    return n;},
  badge(){try{if(!('setAppBadge' in navigator))return;const n=this.badgeCount();(n?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(()=>{});}catch(e){}},
  afterChange(){
    clearTimeout(this._bt);this._bt=setTimeout(()=>this.badge(),600);
    const a=this.api();if(!a||store.mode!=='synced')return;clearTimeout(this._t);
    this._t=setTimeout(()=>{try{
      const s=get.settings();
      if(a.push&&a.push.wanted()){const rs=this.upcoming(),sig=JSON.stringify(rs);if(sig!==this._sig.r){this._sig.r=sig;a.setReminders(rs).catch(()=>{this._sig.r=null;});}}
      if(s.icsToken){const ics=this.ics(),sig=ics.replace(/DTSTAMP:\S+/g,'');if(sig!==this._sig.c){this._sig.c=sig;a.setCalFeed(s.icsToken,ics).catch(()=>{this._sig.c=null;});}}
    }catch(e){console.warn(e);}},2500);
  },
  feedUrl(tok){return `webcal://${location.host}/cal/${tok}.ics`;},
  newToken(){const b=new Uint8Array(18);crypto.getRandomValues(b);return [...b].map(x=>x.toString(16).padStart(2,'0')).join('');},
  /* extra rows on Settings pages */
  /* v323 · whether this device gets push notifications */
  pushOn(){try{const a=this.api();return !!(this.on&&a&&a.push&&a.push.wanted());}catch(e){return false;}},
  settings(id,group,page,setRow,ctx){
    const a=this.api();if(!this.on||!a)return;const s=get.settings();
    if(id==='reviews'){
      const p=a.push,g=group('Notifications');
      if(!p.supported()){g.append(Row({as:'div',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Notifications'),el('small',{},p.why()))));return;}
      const on=p.wanted();
      setToggle(ctx,g,null,'Reminders when the app is closed','Sent to this device',on,async v=>{if(v){const r=await p.enable();if(r!=='ok'){toast(r==='denied'?'Notifications are off for Life OS in your phone’s Settings.':'Couldn’t turn on notifications. Try again.');App.refresh();return;}this._sig.r=null;this.afterChange();toast('Reminders will reach you here');}else{await p.disable();toast('Notifications off on this device');}App.refresh();});
      if(on)g.append(condRow(Row({style:'color:var(--action-text);font-weight:var(--fw-medium)',onclick:async()=>{const r=await p.test();toast(r?'Sent. It should arrive in a few seconds.':'Couldn’t send a test. Check your connection.');}},'Send a test notification')));
      /* v324 · one "What to send" list, time rows like the rest of Settings */
      {const gd=group('Daily notifications');
        if(!on)gd.append(Row({as:'div',style:'display:block;padding-block:var(--s3)'},el('small',{style:'white-space:normal'},'These need Reminders when the app is closed, above.')));
        DAILY.forEach(D=>{const c=dailyCfg(D),save=o=>setSettings({[D.set]:{...(get.settings()[D.set]||{}),...o}});
          setToggle(ctx,gd,null,D.label,D.sub,c.on,v=>{save({on:v});App.refresh();});
          if(c.on){const n=dailyNext(D);gd.append(condRow(setRow(D.label.replace('notification','time'),n?`${n.when}: ${n.body}`:null,fmtT(c.time),()=>clockSheet(D.label,c.time,m=>save({on:true,time:m})))));}});
        /* the three sit first, right under the switch for this phone */{const dl=gd.previousElementSibling,first=page.querySelector('.list');if(first&&dl&&first!==gd&&!first.contains(gd))first.after(dl,gd);}
        const gw=group('What else to send');
        setToggle(ctx,gw,null,'Review reminder','On your review day, while a review is waiting',s.revRemind!==false,v=>{setSettings({revRemind:v});App.refresh();});
        if(s.revRemind!==false)gw.append(condRow(setRow('Send the reminder at',null,fmtT(s.revAt??1080),()=>clockSheet('Review reminder',s.revAt??1080,m=>setSettings({revAt:m})))));
        if(jobsOf(s).some(j=>j.flex))setToggle(ctx,gw,null,'Work hours','When a flexible job needs next period’s hours',s.flexRemind!==false,v=>setSettings({flexRemind:v}));}
      if('setAppBadge' in navigator){const g2=group('App icon badge');
        setToggle(ctx,g2,null,'Overdue tasks','Counted on the Life OS icon',s.badgeOverdue!==false,v=>{setSettings({badgeOverdue:v});this.badge();});
        setToggle(ctx,g2,null,'New ideas in the Inbox','Counted until you open the Inbox',s.badgeIdeas!==false,v=>{setSettings({badgeIdeas:v});this.badge();});}
    }else if(id==='calendar'){
      const g=group('On your iPhone calendar');
      if(!s.icsToken){g.append(setRow('Show Life OS in Apple Calendar','Blocks, timed tasks and all-day items, hourly',null,()=>{setSettings({icsToken:this.newToken(),icsAdded:false});this.afterChange();}));}
      else{const url=this.feedUrl(s.icsToken);
        const markF=()=>setSettings({icsAdded:true,foundation:{...(get.settings().foundation||{}),calendar:true}});
        const added=s.icsAdded===true||(s.icsAdded==null&&!!s.icsToken);/* links made before v66 were already subscribed */
        if(!added)g.append(Row({as:'a',href:url,style:'color:var(--action-text);font-weight:var(--fw-medium);text-decoration:none',onclick:()=>setTimeout(markF,400)},'Subscribe in Calendar'));
        else g.append(Row({as:'div',style:''},el('span',{class:'tick on',html:ic('check',IC.xs)}),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Added to Apple Calendar'),el('small',{},'Shows as “Life OS” in the Calendar app'))));
        g.append(setRow('Calendar link',null,null,e=>Menu([
          {label:'Copy the link',icon:'copy',onclick:async()=>{try{await navigator.clipboard.writeText(url.replace('webcal://','https://'));toast('Link copied');}catch(e){toast(url);}setSettings({foundation:{...(get.settings().foundation||{}),calendar:true}});}},
          added?{label:'Add it again',icon:'cal',onclick:()=>askConfirm({title:'Add Life OS again?',body:'If Life OS is already in your Calendar app, this makes a second copy. You can delete extras in Calendar › Calendars › ⓘ › Delete Calendar.',yes:'Add again',no:'Cancel',danger:false,onYes:()=>{location.href=url;}})}:null,
          {label:'Turn off and make a new link',icon:'x',danger:true,onclick:()=>askConfirm({title:'Stop this calendar link?',body:'Calendars subscribed with the old link stop updating.',yes:'Make a new link',no:'Keep it',onYes:async()=>{const old=s.icsToken;await a.dropCalFeed(old).catch(()=>{});setSettings({icsToken:null,icsAdded:false});toast('Link turned off. Delete Life OS in the Calendar app, then add it again here.');this.afterChange();}})}],{at:e})));
        page.append(Caption('Read-only. Changes in Life OS show up the next time your phone refreshes the calendar.',{as:'p',style:'padding:0 var(--s1)'}));}
    }else if(id==='data'){
      const g=group('Account');window.__acctG=g;g.append(Row({as:'div',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Signed in'),el('small',{},a.email()||''))),
        Row({style:'color:var(--overdue);font-weight:var(--fw-medium)',onclick:()=>askConfirm({title:'Sign out?',body:'Your data stays in your account. Unsynced changes on this device are sent first.',yes:'Sign out',no:'Stay signed in',onYes:async()=>{flushAll();await new Promise(r=>setTimeout(r,900));try{localStorage.removeItem(CACHE);}catch(e){}await a.signOut();location.reload();}})},'Sign out'));
    }
  },
};

/* ---------- pull down from the top of any page to refresh ---------- */
/* The page stretches down with the finger and a ring fills in the gap above it. Past the
   threshold the ring turns solid; on release the page holds open while it syncs, the ring
   becomes an "Up to date" check for a moment, then the page slides back up. */
const PTR={max:96,at:64,hold:56,okMs:1000};
function pullRefresh(){
  const C=2*Math.PI*10;
  let y0=0,x0=0,d=0,on=false,busy=false,dead=false,box=null,raf=0;
  const view=()=>$('#view');
  const node=()=>box||(box=document.body.appendChild(el('div',{id:'ptr','aria-hidden':'true',html:`<div class="p-ring"><svg viewBox="0 0 28 28" width="28" height="28" fill="none"><circle cx="14" cy="14" r="10" stroke="var(--accent-soft)" stroke-width="3"/><circle class="p-arc" cx="14" cy="14" r="10" stroke="var(--h3)" stroke-width="3" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}"/></svg></div><div class="p-done"><span class="p-ck">${ic('check',IC.xs)}</span>Up to date</div>`})));
  const place=(y,ease)=>{const v=view(),b=node(),r=b.firstChild;
    if(v){v.classList.toggle('ptr-ease',!!ease);v.classList.add('ptr-move');v.style.transform=y>0?`translate3d(0,${y}px,0)`:'';}
    b.classList.toggle('p-ease',!!ease);r.style.transform=`translateY(${Math.round(y/2-14)}px)`;};
  const paint=v=>{const b=node(),p=Math.min(1,v/PTR.at),arc=b.querySelector('.p-arc');
    place(v,false);b.firstChild.style.opacity=String(Math.min(1,v/24));
    arc.style.strokeDashoffset=(C*(1-p)).toFixed(1);arc.style.stroke=v>=PTR.at?'var(--accent)':'var(--h3)';};
  const close=()=>{const b=node();place(0,true);b.firstChild.style.opacity='0';
    /* the "Up to date" pill rides up with the page instead of sitting over the date */
    let fly=null;if(b.classList.contains('p-ok')){const pd=b.querySelector('.p-done');fly=pd.animate([{transform:'none',opacity:1},{transform:`translateY(${-PTR.hold}px)`,opacity:1,offset:.6},{transform:`translateY(${-PTR.hold-12}px)`,opacity:0}],{duration:MOT.base,easing:MOT.ease,fill:'forwards'});}
    setTimeout(()=>{if(fly)fly.cancel();if(on||busy)return;b.classList.remove('p-ok','p-spin','p-ease');const v=view();if(v){v.classList.remove('ptr-ease','ptr-move');v.style.transform='';}},380);};
  const reset=()=>{if(!box)return;close();};
  const blocked=t=>sheetStack.length||busy||!!document.querySelector('.menu:not(.out),.ghost,.lift')||(t&&t.closest&&t.closest('input,textarea,select,[contenteditable],.grid,.weekstrip,.sbody,.wcol,.hscroll,.dock,.mscrim'));
  const top=()=>(document.scrollingElement||document.documentElement).scrollTop;
  document.addEventListener('touchstart',e=>{on=false;dead=true;if(e.touches.length!==1||top()>0||blocked(e.target))return;dead=false;y0=e.touches[0].clientY;x0=e.touches[0].clientX;d=0;},{passive:true});
  document.addEventListener('touchmove',e=>{if(dead)return;const t=e.touches[0],dy=t.clientY-y0,dx=Math.abs(t.clientX-x0);
    if(!on){if(dx>12&&dx>dy){dead=true;return;}if(dy<8)return;if(top()>0||blocked()){dead=true;return;}on=true;node().classList.remove('p-ok','p-spin');}
    d=Math.max(0,Math.min(PTR.max,(dy-8)*0.55));if(document.querySelector('.ghost,.lift')){dead=true;on=false;reset();return;}
    cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>paint(d));},{passive:true});
  const end=async()=>{if(!on){dead=true;return;}on=false;dead=true;cancelAnimationFrame(raf);if(d<PTR.at){reset();return;}
    busy=true;const b=node(),arc=b.querySelector('.p-arc');
    arc.style.stroke='var(--accent)';arc.style.strokeDashoffset=(C*0.7).toFixed(1);b.firstChild.style.opacity='1';
    b.classList.add('p-spin');place(PTR.hold,true);
    try{navigator.vibrate&&navigator.vibrate(8);}catch(e){}
    const t0=Date.now();try{const a=window.lifeosPWA;if(a&&a.refresh)await a.refresh();}catch(e){}
    App.refresh();await new Promise(r=>setTimeout(r,Math.max(0,700-(Date.now()-t0))));
    b.classList.remove('p-spin');b.classList.add('p-ok');try{navigator.vibrate&&navigator.vibrate(6);}catch(e){}
    await new Promise(r=>setTimeout(r,PTR.okMs));busy=false;close();};
  document.addEventListener('touchend',end,{passive:true});document.addEventListener('touchcancel',()=>{if(on){on=false;dead=true;reset();}},{passive:true});
}
pullRefresh();
if(PWA.on){document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>PWA.badge(),1500);});setTimeout(()=>PWA.badge(),4000);}

/* ---------- v402 · the three daily notifications ----------
   The words come from the day itself, so each one says something you can act on. Settings keys: digest (morning),
   midday (afternoon), habitNudge (evening); the first and last keep their older names so saved choices carry over. */
const DAILY=[
  {id:'morning',set:'digest',key:'digest',at:450,label:'Morning notification',sub:'Your priorities and first commitment',text:dk=>dailyMorning(dk)},
  {id:'afternoon',set:'midday',key:'midday',at:780,label:'Afternoon notification',sub:'What’s done and what’s next',text:(dk,t)=>dailyAfternoon(dk,t)},
  {id:'evening',set:'habitNudge',key:'hnudge',at:1200,label:'Evening notification',sub:'What’s still open and a look at tomorrow',text:dk=>dailyEvening(dk)}];
const dailyCfg=D=>{const c=get.settings()[D.set]||{};return{on:c.on!==false,time:c.time!=null?c.time:D.at};};
/* the next one to go out, shown under its time in Settings */
function dailyNext(D){try{const c=dailyCfg(D),n=new Date(),tk=todayK(),s=get.settings(),gone=c.time<=n.getHours()*60+n.getMinutes()||(D.id==='evening'&&s.shutdownAt===tk),m=D.text(gone?addK(tk,1):tk,c.time);return m?{when:gone?'Tomorrow':'Today',...m}:null;}catch(e){return null;}}
function dailyDay(dk){const d=dayItems(dk),live=e=>{try{return !areaPausedFor(e);}catch(x){return true;}},all=[...d.timed,...d.anytime].filter(live);
  const isT=e=>e.kind==='task'||e.kind==='step',top=t3Get(dk).map(x=>x.id),rank=e=>{const i=top.indexOf(e.id);return i<0?9:i;};
  const tasks=all.filter(isT),open=tasks.filter(e=>!e.done).sort((a,b)=>rank(a)-rank(b));
  /* a priority can be something that isn't dated today, such as a goal or an undated task */
  const extra=t3Get(dk).map(x=>get.id(x.id)).filter(r=>r&&!all.some(e=>e.id===r.id)&&!(r.kind==='task'&&taskDone(r))).map(r=>({id:r.id,title:r.title}));
  const list=[...open.filter(e=>rank(e)<9),...extra].sort((a,b)=>rank(a)-rank(b));
  return{open:[...list,...open.filter(e=>rank(e)===9)],tops:list,done:tasks.filter(e=>e.done).length,
    habits:all.filter(e=>e.kind==='habit'&&!e.rec.paused),events:d.timed.filter(e=>live(e)&&e.time!=null&&!isT(e)&&e.kind!=='habit'&&e.kind!=='routine'&&!e.done&&!e.cont),
    allDay:d.allDay.filter(e=>e.kind==='allday').map(e=>e.title)};}
const dailyCut=(t,n=44)=>{t=String(t||'').trim().replace(/[.\s]+$/,'');return t.length>n?t.slice(0,n-1).trimEnd()+'…':t;};
const dailyAt=e=>`${dailyCut(e.title)} at ${fmtT(e.time)}`;
function dailyMorning(dk){const d=dailyDay(dk),nm=String(get.settings().userName||'').trim().split(/\s+/)[0],P=[],t=d.tops.slice(0,3).map(e=>dailyCut(e.title));
  if(t.length)P.push(`Start with ${t[0]}.`,t.length>1?`Then ${andList(t.slice(1))}.`:'');
  else if(d.open.length===1)P.push(`One task today: ${dailyCut(d.open[0].title)}.`);
  else if(d.open.length)P.push(`${d.open.length} tasks today. Pick the one that matters most.`);
  else P.push('Nothing on your list yet. Pick one thing worth finishing.');
  if(d.events[0])P.push(`First up: ${dailyAt(d.events[0])}.`);
  if(d.allDay.length)P.push(`Also today: ${andList(d.allDay.slice(0,2).map(x=>dailyCut(x)))}.`);
  const h=d.habits.filter(e=>!e.done).length;if(h)P.push(`${h} habit${h>1?'s':''} to check off.`);
  return{title:nm?`Good morning, ${nm}`:'Good morning',body:P.filter(Boolean).join(' ')};}
function dailyAfternoon(dk,at){const d=dailyDay(dk),n=d.open.length,P=[];
  if(n&&d.done)P.push(`${d.done} done, ${n} to go. Next: ${dailyCut(d.open[0].title)}.`);
  else if(n)P.push(`One thing to move forward: ${dailyCut(d.open[0].title)}.`);
  else if(d.done)P.push('Your list is done. The rest of the day is yours.');
  else P.push('Nothing on your list. Try one small thing, or enjoy the space.');
  const e=d.events.find(x=>x.time>=at);if(e)P.push(`Coming up: ${dailyAt(e)}.`);
  return{title:'Afternoon check-in',body:P.join(' ')};}
function dailyEvening(dk){const d=dailyDay(dk),so=!!get.settings().hnStreak,P=[];
  const late=e=>e.rec.tod==='morning'?1:0,hs=d.habits.filter(e=>!e.done&&(!so||habitStreak(e.rec).n>=7)).sort((a,b)=>late(a)-late(b)),n=d.open.length;
  if(so&&!hs.length)return null;/* "only for streaks" stays silent unless one is at risk */
  if(hs.length)P.push(`Still open: ${hs.length>3?`${hs.slice(0,2).map(e=>dailyCut(e.title)).join(', ')} and ${hs.length-2} more`:andList(hs.map(e=>dailyCut(e.title)))}.`);
  if(n)P.push(`${n} task${n>1?'s':''} to finish or move.`);
  if(!hs.length&&!n&&(d.done||d.habits.length))P.push('Everything’s done today. Nice work.');
  const m=dailyDay(addK(dk,1));
  P.push(m.events[0]?`Tomorrow starts with ${dailyAt(m.events[0])}.`:m.tops[0]?`First tomorrow: ${dailyCut(m.tops[0].title)}.`:'Pick tomorrow’s first priority before bed.');
  return{title:so&&hs.length===1?`Your ${habitStreak(hs[0].rec).n}-day streak ends tonight`:'Wrap up your day',body:P.join(' ')};}