/* ---------- v420 · the top of every life area page ----------
   Modules as a row of circles you swipe, then one switch for Goals, Habits and Tasks.
   The area's own cards (hero, week, care…) keep their order underneath. */
const AT_TABS=[['goals','Goals'],['habits','Habits'],['tasks','Tasks']];
const AT_SHORT={'Meds and supplements':'Meds',Measurements:'Measure',Certifications:'Certificates','Daily check-in':'Check-in','Commonplace book':'Quotes','Emergency info':'Emergency','Faith practice':'Faith','Home improvements':'Projects','Home inventory':'Inventory','Important documents':'Documents','Insurance policies':'Insurance','Language practice':'Languages','Letters to future self':'Letters','Personal curriculum':'Curriculum','School planner':'School','Shareable wishlists':'Wishlists','Symptoms log':'Symptoms','Travel documents':'Documents','Year in review':'Year','Places I’ve been':'Places'};
const atOff=(name,id)=>!!AREA_SECS[name]&&secHidden(name).includes(id);
const atShort=n=>AT_SHORT[n]||(n.length>13?n.split(/ and | & |, /)[0]:n);
/* a module counts as used once it holds anything, its own settings record included */
const atUsed=(name,t)=>t.id==='meds'?medAll().length>0:t.id==='skin'?skLive().length>0:!!t.always||entries(name,t.id).length>0||!!get.id(`cfg-${name}-${t.id}`);
const atTools=name=>toolsOf(name).filter(t=>!t.hide&&!(name==='Health'&&t.id==='checkin'));/* check-ins live on Today */
/* your own order once you've set one; anything newer follows, used modules first */
function atOrder(name,ts){const o=(get.settings().modOrder||{})[name]||[],at=t=>{const i=o.indexOf(t.id);return i<0?1e3+(atUsed(name,t)?0:1):i;};return ts.map((t,i)=>[t,at(t),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]);}
function atModules(name){if(atOff(name,'modules'))return null;const S=App.state,all=atTools(name),L=atOrder(name,all.filter(t=>toolOn(name,t.id)));if(!all.length)return null;
  const cell=(icon,label,full,on)=>el('button',{class:'atm',type:'button','aria-label':full,onclick:on},el('span',{class:'atc',html:ic(icon,IC.lg)}),el('span',{class:'atl'},label));
  const row=el('div',{class:'atmods',role:'group','aria-label':`${name} modules`},L.length?L.map(t=>cell(t.icon||'grid',atShort(t.name),t.name,()=>App.go('tool',{hub:name,tool:t.id}))):cell('plus','Add',`Add a module to ${name}`,()=>atModSheet(name)));
  /* swiping along the row survives a refresh */S._atX=S._atX||{};row.addEventListener('scroll',()=>{S._atX[name]=row.scrollLeft;},{passive:true});const x=S._atX[name];if(x)requestAnimationFrame(()=>{row.scrollLeft=x;});
  return el('section',{class:'atmodw'},lblRow('Modules',lnk('Edit',()=>atModSheet(name))),row);}
/* v422 · which modules show, and in what order */
function atModSheet(name){const all=atTools(name),byId=new Map(all.map(t=>[t.id,t])),on=new Set(all.filter(t=>toolOn(name,t.id)).map(t=>t.id));let O=[...atOrder(name,all.filter(t=>on.has(t.id))),...all.filter(t=>!on.has(t.id))].map(t=>t.id),inst;
  const save=()=>{const s=get.settings(),hid=(s.hubHidden||{})[name]||[],sh=(s.hubShown||{})[name]||[],rest=L=>L.filter(x=>!byId.has(x));
    setSettings({modOrder:Object.assign({},s.modOrder,{[name]:O.slice()}),hubHidden:Object.assign({},s.hubHidden,{[name]:[...rest(hid),...O.filter(i=>!on.has(i))]}),hubShown:Object.assign({},s.hubShown,{[name]:[...rest(sh),...O.filter(i=>on.has(i)&&byId.get(i).optIn)]})});App.state._atX&&delete App.state._atX[name];App.refresh();};
  inst=openSheet({title:'Modules',left:{label:'Cancel'},right:{label:'Save',closes:true,onclick:save},build:b=>{const box=el('div',{class:'list crreord'});
    const draw=()=>box.replaceChildren(...O.map((id,i)=>{const t=byId.get(id),r=el('div',{class:'row crro'+(on.has(id)?'':' off'),'data-i':i},el('span',{class:'atmi',html:ic(t.icon||'grid',IC.md)}),el('span',{class:'grow'},el('b',{},t.name)),swMake(on.has(id),`Show ${t.name}`,v=>{v?on.add(id):on.delete(id);r.classList.toggle('off',!v);}),el('span',{class:'h','aria-label':`Move ${t.name}. Drag, or use the up and down arrow keys.`,role:'button',tabindex:0,html:ic('handle',IC.md)})),h=r.querySelector('.h');
      reorderable(h,r,box,()=>{const c=O.slice();O=[...box.children].map(n=>c[+n.dataset.i]);draw();});
      h.addEventListener('keydown',e=>{const j=i+(e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0);if(j===i||j<0||j>=O.length)return;e.preventDefault();[O[i],O[j]]=[O[j],O[i]];draw();box.children[j].querySelector('.h').focus();});return r;}));
    draw();b.append(Caption('Turn a module off to hide it. Nothing in it is deleted.',{as:'p',style:'padding:0 var(--s1) var(--s3)'}),box,Button('Build your own module',{variant:'link',size:'sm',style:'margin-top:var(--s3)',onclick:()=>{inst.close();setTimeout(()=>modSheet(null),260);}}));}});}

/* what the three tabs hold */
function atData(name){const c=areaRecords(name),tk=todayK(),byD=(a,b)=>(a.deadline||'9999').localeCompare(b.deadline||'9999'),rep=t=>!!(t.repeat&&t.repeat.type!=='never');
  const goals=c.goals.filter(g=>!g.finished&&!g.archived).sort(byD),mine=new Set(goals.map(g=>g.id)),habits=get.all('habit').filter(h=>!h.archived&&(h.area===name||mine.has(h.part)||goals.some(g=>g.habitId===h.id))&&!rtCovers(h)),routines=get.all('routine').filter(r=>r.area===name);
  const T=c.tasks.filter(t=>!t.archived&&!onHold(t)),due=t=>occursOn(t.date,t.repeat,tk,t.skip)?tk:missedOcc(t,tk);
  const once=T.filter(t=>!rep(t)).sort((a,b)=>(a.date||a.deadline||'9').localeCompare(b.date||b.deadline||'9')),reps=T.filter(t=>rep(t)&&!(t.repeat.end&&t.repeat.end<tk)).map(t=>({t,dk:due(t),nx:nextOcc(t)})).sort((a,b)=>(a.dk?0:1)-(b.dk?0:1)||a.nx.localeCompare(b.nx));
  return{goals,habits,routines,once,reps};}
/* the tab you used last, per area; an empty one gives way to one with something in it */
const atMem=()=>{try{return JSON.parse(localStorage.getItem('lo-areatab')||'{}')||{};}catch(e){return App.state._atTab||{};}};
function atKeep(name,v){const m=atMem();m[name]=v;App.state._atTab=m;try{localStorage.setItem('lo-areatab',JSON.stringify(m));}catch(e){}}
const atHas={goals:d=>d.goals.length,habits:d=>d.habits.length+d.routines.length,tasks:d=>d.once.length+d.reps.length};
function atPick(name,d){const m=atMem()[name];if(m&&atHas[m])return m;const f=AT_TABS.find(([k2])=>atHas[k2](d));return f?f[0]:'goals';}

const atEmpty=(line,btn,on)=>el('div',{class:'atempty'},el('p',{class:'muted'},line),Button(btn,{variant:'secondary',size:'sm',onclick:on}));
const atRepTxt=r=>{const n=r.n||1,u=r.unit||'week';if(u==='day')return n===1?'Every day':n===2?'Every other day':`Every ${n} days`;if(u!=='week')return repeatLabel(r);const d=(r.days||[]).slice().sort(),full=i=>DOW[(i+1)%7],s=d.length===7?'Every day':d.join('')==='01234'?'Weekdays':d.length===1&&n===1?full(d[0])+'s':d.map(i=>full(i).slice(0,3)).join(', ');return n===1?s:n===2?`Every other ${s}`:`Every ${n} weeks, ${s}`;};

function atGoals(name,d){if(!d.goals.length)return[atEmpty(`No goals in ${name} yet.`,'Add a goal',()=>goalSheet(null,{seed:{area:name}}))];const one=d.goals.length===1,out=[];
  d.goals.forEach(g=>{const tr=g.track||'milestones',st=(g.steps||[]).filter(s=>!s.d),nx=tr==='milestones'?st[0]:null,p=goalProgress(g);
    const finish=on=>{if(!on)return;nx.d=true;nx.doneAt=Date.now();if(nx.task){const t=get.id(nx.task);if(t)setTaskDone(t,t.date||todayK(),true);}put(g,{silent:true});toast(`${nx.t} done`,()=>{nx.d=false;nx.doneAt=null;put(g);});setTimeout(()=>{if(g.steps.every(q=>q.d)&&!g.finished)achieveSheet(g);else App.refresh();},420);};
    out.push(el('section',{class:'card atgoal','aria-label':g.title},el('button',{class:'atgt',type:'button',onclick:()=>App.go('plan',{id:g.id})},el('span',{class:'grow'},g.title),el('span',{class:'chev',html:ic('chevr',IC.sm)})),Progress(p,{'aria-label':`${Math.round(p*100)}% done`}),
      nx?el('div',{class:'atnext tick-host'},tk(false,finish,`${nx.t} done`),el('button',{class:'grow',type:'button',onclick:()=>milestoneSheet(g,nx)},nx.t),nx.date?el('small',{class:nx.date<todayK()?'late':null},mD(nx.date)):null)
        :tr==='milestones'?el('button',{class:'atadd',type:'button',onclick:()=>milestoneSheet(g)},'+ Add the next milestone'):el('small',{class:'atsub'},g.paused?'Paused':goalTrackText(g))));
    if(one&&nx&&st.length>1)out.push(el('div',{class:'atsec'},el('div',{class:'lbl'},'Up next'),el('div',{class:'atlist'},st.slice(1,5).map(s=>el('button',{class:'atrow',type:'button',onclick:()=>milestoneSheet(g,s)},el('span',{class:'grow'},s.t),s.date?el('small',{},`By ${mD(s.date)}`):null)))));});
  return out;}

function atHabits(name,d){const tk0=todayK(),wk=wkDays(tk0);if(!d.habits.length&&!d.routines.length)return[atEmpty(`No habits in ${name} yet.`,'Add a habit',()=>habitSheet(null,{area:name}))];
  const out=d.habits.map(h=>{const n=habitWeek(h,tk0),t=h.everyN?null:(h.days&&h.days.length)||h.target||1,g=h.part&&get.id(h.part),setDays=!!(h.days&&h.days.length);
    const day=dk=>{const on=habitDone(h,dk),fut=dk>tk0,rest=setDays&&!occursHabit(h,dk);return el('button',{class:'atday',type:'button',disabled:fut?'':null,'aria-pressed':String(on),'aria-label':`${h.title}, ${relDay(dk)}${on?', done':''}`,onclick:()=>{buzz(on?6:10);
        if(dk===tk0){toggleItem({kind:'habit',id:h.id,rec:h},dk);App.refresh();}else logHabit(h,dk,0,{set:on?0:(h.track==='count'||h.track==='time')?(h.goalN||1):1});}},el('i',{class:[on?'on':'',dk===tk0?'attdy':'',fut?'fut':'',rest&&!on?'rest':''].filter(Boolean).join(' ')||null},DOW[fromK(dk).getDay()][0]));};
    const box=el('section',{class:'athab'+(h.paused?' off':''),'aria-label':h.title},el('div',{class:'athd'},el('button',{class:'grow',type:'button',onclick:()=>App.go('habit',{id:h.id})},el('b',{},h.title),g&&g.kind==='goal'?el('small',{},`For ${g.title.split(':')[0]}`):null),el('small',{class:t&&n>=t?'ok':null},h.paused?'Paused':t?`${n} of ${t}`:`${n} this week`)),el('div',{class:'atdays',role:'group','aria-label':'This week'},wk.map(day)));
    return withPress(box,(x,y)=>habitMenu(h,tk0,x,y));});
  if(d.routines.length)out.push(el('div',{class:'atsec'},el('div',{class:'lbl'},'Routines'),el('div',{class:'atlist'},d.routines.map(r=>dGest(el('button',{class:'atrow',type:'button',onclick:()=>App.go('routine',{id:r.id})},el('span',{class:'grow'},r.title),el('small',{},rtLine(r,tk0))),r,'routine')))));return out;}

const AT_FEW=4;
function atTasks(name,d){const S=App.state,tk0=todayK();if(!d.once.length&&!d.reps.length)return[atEmpty(`No open tasks in ${name}.`,'Add a task',()=>taskSheet(null,{area:name,date:null}))];
  const row=(t,when,dk,late)=>{const dn=!!(dk&&isDone(t,dk)),r=el('div',{class:'atrow attask tick-host'+(dn?' done':'')},dk?tk(dn,on=>{r.classList.toggle('done',on);setTaskDone(t,dk,on);setTimeout(()=>App.refresh(),820);},`${t.title} done`):el('span',{class:'atrep','aria-hidden':'true',html:ic('rep',IC.sm)}),el('button',{class:'grow',type:'button',onclick:()=>openRec(t)},t.title),when?el('small',{class:late?'late':null},when):null);return dk&&!dn?dGest(r,t,'task'):r;};
  const out=[],all=S._atAll===name,L=all?d.once:d.once.slice(0,AT_FEW),more=d.once.length-AT_FEW;
  if(d.once.length)out.push(el('div',{class:'atsec'},el('div',{class:'lbl'},'One-time'),el('div',{class:'atlist'},L.map(t=>{const w=t.date||t.deadline;return row(t,w?relDay(w):'',t.date||tk0,!!((t.date&&t.date<tk0)||(t.deadline&&t.deadline<tk0)));})),more>0?el('button',{class:'atmore',type:'button','aria-expanded':String(all),onclick:()=>{S._atAll=all?null:name;App.refresh();}},all?'Show less':`Show ${more} more`):null));
  if(d.reps.length)out.push(el('div',{class:'atsec'},el('div',{class:'lbl'},'Repeating'),el('div',{class:'atlist'},d.reps.map(({t,dk})=>row(t,atRepTxt(t.repeat),dk)))));return out;}

function atTabs(name){if(atOff(name,'goals'))return null;const d=atData(name),panel=el('div',{class:'atpanel'}),draw=v=>panel.replaceChildren(...({goals:atGoals,habits:atHabits,tasks:atTasks})[v](name,d)),v0=atPick(name,d);draw(v0);
  return el('div',{class:'attabs'},seg(AT_TABS,v0,v=>{atKeep(name,v);draw(v);}),panel);}
