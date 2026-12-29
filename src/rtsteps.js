/* ---------- v411 · Routine steps you tick off, with sub-steps ----------
   A step can hold its own sub-steps (s.subs) or open into a live checklist (s.src): "skin:am", "skin:pm", or meds for a time of day ("med:am").
   What's ticked today lives in r.prog[day] = {stepId:true | [subIds]}; a finished day still lands in r.runs like before. */
const RT_SRC=[['skin:am','Morning skincare'],['skin:pm','Evening skincare'],['med:am','Morning meds'],['med:noon','Midday meds'],['med:pm','Evening meds'],['med:bed','Bedtime meds']];
const rtSrcOk=()=>RT_SRC.filter(([v])=>{const[a,b]=v.split(':');return a==='skin'?skSteps(b).length:medDue(b).length;});
const rtSrcName=v=>(RT_SRC.find(x=>x[0]===v)||[])[1]||'';
const rtProg=(r,dk)=>(r.prog||{})[dk]||null;
/* marked done in one go (or before v411): every step reads as done */
const rtWhole=(r,dk)=>!!(r.runs||{})[dk]&&!rtProg(r,dk);
function rtSubs(r,s,dk){const all=rtWhole(r,dk);
  if(s.src){const[a,b]=s.src.split(':');
    if(a==='skin')return skSteps(b,dk).map(x=>{const p=skP(x.pid);return{id:x.id,t:skShort(p),d:x.d,g:x.g,p,rx:!!p.rx,on:all||skTicks(b,dk).includes(x.id)};});
    return medDue(b,dk).map(m=>({id:m.id,t:m.f.what,d:medHow(m),on:all||medTook(m,dk,b)}));}
  const v=(rtProg(r,dk)||{})[s.id];return(s.subs||[]).map(x=>({id:x.id,t:x.t,on:all||v===true||(Array.isArray(v)&&v.includes(x.id))}));}
function rtStepOn(r,s,dk){if(rtWhole(r,dk))return true;const L=rtSubs(r,s,dk);if(!L.length&&s.src&&s.src.startsWith('med:')&&medDue(s.src.slice(4)).length)return true;/* only weekly meds here, none due that day */return L.length?L.every(x=>x.on):(rtProg(r,dk)||{})[s.id]===true;}
const rtNeed=r=>{const L=(r.steps||[]).filter(s=>!s.opt);return L.length?L:(r.steps||[]);};
function rtCount(r,dk){const L=r.steps||[];return{n:L.length,d:L.filter(s=>rtStepOn(r,s,dk)).length};}
function rtDay(r,dk,keep){const all=rtWhole(r,dk);r.prog=Object.assign({},r.prog);if(!r.prog[dk]){r.prog[dk]={};if(all)(r.steps||[]).forEach(s=>{r.prog[dk][s.id]=true;if(!keep)rtSrcAll(s,dk,true);});}
  const cut=addK(todayK(),-14);Object.keys(r.prog).forEach(d=>{if(d<cut)delete r.prog[d];});return r.prog[dk];}
/* the live checklists keep their own ticks, so Skincare, Meds and the routine always agree */
function rtSkinTicks(k,dk,ids){const f=skF();f.ticks[k]=f.ticks[k]||{};f.ticks[k][dk]=ids;put(skC(),{silent:true});skSyncHabit(k,dk);}
function rtSrcAll(s,dk,on){if(!s.src)return;const[a,b]=s.src.split(':');if(a==='skin'){if(skSteps(b,dk).length)rtSkinTicks(b,dk,on?skSteps(b,dk).map(x=>x.id):[]);}else medDue(b,dk).forEach(m=>medMark(m,dk,b,on));}
function rtSrcOne(s,dk,id,on){const[a,b]=s.src.split(':');if(a==='skin'){const t=new Set(skTicks(b,dk));on?t.add(id):t.delete(id);rtSkinTicks(b,dk,[...t]);}else{const m=get.id(id);if(m)medMark(m,dk,b,on);}}
/* habits a step or the whole routine checks off; only undone here if it was done here */
function rtHabit(r,id,dk,on){const h=id&&get.id(id);if(!h||h.archived)return;const P=r.prog[dk],mine=P._h||[];
  if(on){if(habitDone(h,dk))return;h.logs=Object.assign({},h.logs,{[dk]:h.track==='count'||h.track==='time'?(h.goalN||1):true});if(h.skips)delete h.skips[dk];P._h=[...mine,id];}
  else{if(!mine.includes(id))return;h.logs=Object.assign({},h.logs);delete h.logs[dk];P._h=mine.filter(x=>x!==id);}
  put(h,{silent:true});try{syncHabitGoals(h);}catch(e){}}
/* after any tick: habits follow their steps, and the day is done once every step that counts is */
function rtSettle(r,dk,{off=false,quiet=false}={}){(r.steps||[]).forEach(s=>{if(s.habit)rtHabit(r,s.habit,dk,rtStepOn(r,s,dk));});
  const need=rtNeed(r),done=need.length>0&&need.every(s=>rtStepOn(r,s,dk)),had=!!(r.runs||{})[dk];
  if(done&&!had){r.runs=Object.assign({},r.runs,{[dk]:Date.now()});if(!quiet){buzz(10);toast(`${r.title} done`);}}
  else if(!done&&off&&had){r.runs=Object.assign({},r.runs);delete r.runs[dk];}
  if(r.habit)rtHabit(r,r.habit,dk,!!(r.runs||{})[dk]);put(r,{silent:true});}
function rtTick(r,s,dk,on,sub,o={}){if(App.state._rtBack)delete App.state._rtBack[r.id+dk];const P=rtDay(r,dk),ids=rtSubs(r,s,dk).map(x=>x.id);
  if(s.src&&ids.length){sub?rtSrcOne(s,dk,sub,on):rtSrcAll(s,dk,on);}
  else if(!ids.length||!sub){if(on)P[s.id]=true;else delete P[s.id];}
  else{const h=new Set(P[s.id]===true?ids:P[s.id]||[]);on?h.add(sub):h.delete(sub);P[s.id]=ids.every(i=>h.has(i))?true:[...h];}
  rtSettle(r,dk,Object.assign({off:!on},o));}
/* the whole routine at once, with a way back to exactly how it was */
function rtSnap(r,dk){const run=(r.runs||{})[dk],pr=rtProg(r,dk),P=pr?clone(pr):null,hs=[...new Set([r.habit,...(r.steps||[]).map(s=>s.habit)].filter(Boolean))].map(get.id).filter(Boolean).map(h=>[h,(h.logs||{})[dk]]),src=(r.steps||[]).filter(s=>s.src).map(s=>[s,rtSubs(r,s,dk).filter(x=>x.on).map(x=>x.id)]);
  return()=>{src.forEach(([s,on])=>{const all=rtSubs(r,s,dk);all.forEach(x=>{const w=on.includes(x.id);if(x.on!==w)rtSrcOne(s,dk,x.id,w);});});hs.forEach(([h,v])=>{h.logs=Object.assign({},h.logs);if(v)h.logs[dk]=v;else delete h.logs[dk];put(h,{silent:true});});
    r.runs=Object.assign({},r.runs);if(run)r.runs[dk]=run;else delete r.runs[dk];r.prog=Object.assign({},r.prog);if(P)r.prog[dk]=P;else delete r.prog[dk];put(r);};}
function rtAll(r,dk,on){const P=rtDay(r,dk);(r.steps||[]).forEach(s=>{if(on)P[s.id]=true;else delete P[s.id];rtSrcAll(s,dk,on);});
  if(on){r.runs=Object.assign({},r.runs,{[dk]:(r.runs||{})[dk]||Date.now()});rtSettle(r,dk,{quiet:true});}
  else{r.runs=Object.assign({},r.runs);delete r.runs[dk];rtSettle(r,dk,{off:true,quiet:true});delete r.prog[dk];put(r,{silent:true});}}
/* unmarking right after puts back the steps that were already ticked */
{const t0=toggleItem;toggleItem=function(e,dk){if(e&&e.kind==='routine'&&e.rec){const on=!(e.rec.runs||{})[dk],B=App.state._rtBack=App.state._rtBack||{},key=e.rec.id+dk;if(on){B[key]=rtSnap(e.rec,dk);rtAll(e.rec,dk,true);}else if(B[key]){B[key]();delete B[key];}else rtAll(e.rec,dk,false);return on;}return t0.apply(this,arguments);};}
/* ticking on the Skincare or Meds page moves the routine along too */
function rtFollow(src,dk,on){let n=0;get.all('routine').forEach(r=>{if(!rtOn(r,dk)||!(r.steps||[]).some(s=>s.src===src))return;rtDay(r,dk,true);rtSettle(r,dk,{off:!on});n++;});return n;}
{const t0=skTick;skTick=function(k,sid,on,dk=todayK()){const r=t0.apply(this,arguments);if(rtFollow('skin:'+k,dk,on))App.refresh();return r;};}
/* a habit that lives inside a routine isn't listed twice on the days that routine runs */
function rtCovers(h,dk){return get.all('routine').find(r=>(dk?rtOn(r,dk):(r.days||[]).length)&&(r.habit===h.id||(h.link&&h.link.skin&&(r.steps||[]).some(s=>s.src==='skin:'+h.link.skin))))||null;}
const rtLine=(r,dk=todayK())=>{const c=rtCount(r,dk);return(r.runs||{})[dk]?'Done today':rtOn(r,dk)?`${c.d} of ${c.n} today`:rtWhen(r);};
/* ---------- the rows ---------- */
function rtSubRows(r,s,dk,after){const L=rtSubs(r,s,dk),box=el('div',{class:'rtsubs',role:'group','aria-label':`${s.t} sub-steps`});let g0=null;
  if(s.src==='skin:am'&&skF().rt.am.some(x=>x.shave))box.append(el('label',{class:'rtsub rtshave'},el('span',{class:'grow'},'Shaving today?'),skSwitch(skShaving(dk),v=>{skF().shave[dk]=v;put(skC(),{silent:true});skSyncHabit('am',dk);after();})));
  L.forEach(x=>{if(x.g&&x.g!==g0){g0=x.g;box.append(el('div',{class:'rtsubg'},x.g));}
    box.append(el('div',{class:'rtsub tick-host'+(x.on?' done':'')},tk(x.on,v=>{rtTick(r,s,dk,v,x.id);setTimeout(after,360);},`${x.t} done`),x.p?skImg(x.p):null,el('span',{class:'grow'},el('b',{},x.t),x.d?el('small',{},x.d):null),x.rx?pill('Rx','warn'):null));});
  if(s.src)box.append(el('button',{class:'linkbtn rtsubgo',type:'button',onclick:()=>App.go('tool',{hub:'Health',tool:s.src.startsWith('skin')?'skin':'meds'})},s.src.startsWith('skin')?'Open Skincare':'Open Meds and supplements'));
  return box;}
function rtStepRow(r,s,i,edit){const dk=todayK(),S=App.state,subs=rtSubs(r,s,dk),on=rtStepOn(r,s,dk),h=s.habit&&get.id(s.habit),key=r.id+s.id,open=S._rtOpen===key&&subs.length>0,after=()=>App.refresh();
  const sub=[subs.length?`${subs.filter(x=>x.on).length} of ${subs.length}`:null,s.opt?'Optional':null,h?`Checks off ${h.title}`:null].filter(Boolean).join(' · ');
  const tog=()=>{const back=rtSnap(r,dk);rtTick(r,s,dk,!on);setTimeout(after,360);return back;};
  const row=el('div',{class:'prow2 tick-host'+(on?' done':'')},tk(on,()=>tog(),`${s.t} done`),
    el('button',{class:'grow t rtname',type:'button','aria-expanded':subs.length?String(open):null,onclick:()=>{if(subs.length){S._rtOpen=open?null:key;App.refresh();}else edit();}},el('span',{class:'tt'},s.t),sub?el('small',{class:'otime'},sub):null),
    s.min?el('span',{class:'tside'},`${s.min} min`):null,subs.length?el('span',{class:'rtchev','aria-hidden':'true',html:ic(open?'chevu':'chevd',IC.sm)}):null);
  return el('div',{class:'rtst','data-i':String(i)},row,open?rtSubRows(r,s,dk,after):null);}
/* ---------- the editor: sub-steps under a step ---------- */
function rtSubEdit(s,render){const box=el('div',{class:'rtse'}),src=rtSrcOk(),has=(s.subs||[]).length,link=/skin|serum|face/i.test(s.t||'')?src.filter(x=>x[0].startsWith('skin')):/\b(med|meds|medication|pill|vitamin|supplement)/i.test(s.t||'')?src.filter(x=>x[0].startsWith('med')):[];
  const use=v=>{s.src=v;s.subs=[];s._sub=false;if(!s.t.trim())s.t=v.startsWith('skin')?'Skincare':rtSrcName(v);render();};
  if(s.src){const[a,b]=s.src.split(':'),n=a==='skin'?skSteps(b).length:medDue(b).length;box.append(el('div',{class:'rtsrc'},el('span',{class:'grow'},el('b',{},rtSrcName(s.src)),el('small',{},`${n} ${a==='skin'?'product':'item'}${n===1?'':'s'}, in order. Changes there show here.`)),Button('Unlink',{variant:'link',size:'sm',onclick:()=>{s.src=null;render();}})));return box;}
  if(has||s._sub){const list=el('div',{});(s.subs||[]).forEach((x,n)=>{const h=el('span',{class:'h',role:'button',tabindex:0,'aria-label':`Move sub-step ${n+1}. Drag, or use the up and down arrow keys.`,html:ic('handle',IC.sm),onkeydown:e=>{const j=n+(e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0);if(j===n||j<0||j>=s.subs.length)return;e.preventDefault();s.subs.splice(n,1);s.subs.splice(j,0,x);render();}});
      const it=el('div',{class:'rtsei','data-i':n},el('input',{value:x.t,'aria-label':`Sub-step ${n+1}`,placeholder:'Sub-step',autocapitalize:'sentences',oninput:e=>x.t=e.target.value,onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();add();}}}),el('button',{class:'x',type:'button','aria-label':`Delete sub-step ${n+1}`,html:ic('x',IC.xs),onclick:()=>{s.subs.splice(n,1);render();}}),h);
      list.append(it);reorderable(h,it,list,()=>{const c=s.subs.slice();s.subs=[...list.children].map(q=>c[+q.dataset.i]);render();});});
    box.append(list);}
  function add(){s.subs=[...(s.subs||[]),{id:uid('u'),t:''}];s._sub=true;s._new=true;render();}
  const more=el('div',{class:'rtsea'},Button(has?'Add another':'Add sub-steps',{variant:'link',size:'sm',onclick:add}));
  (link.length?link:s._sub&&!has?src:[]).forEach(([v,l])=>{if(!has)more.append(Button(`Use ${l.toLowerCase()}`,{variant:'link',size:'sm',onclick:()=>use(v)}));});
  if(!has&&!link.length&&!s._sub&&src.length&&!(s.t||'').trim())more.append(Button('From Health',{variant:'link',size:'sm',onclick:()=>Menu(src.map(([v,l])=>({label:l,icon:v.startsWith('skin')?'drop':'pill',onclick:()=>use(v)})),{at:tapEl()})}));
  box.append(more);if(s._new){s._new=false;setTimeout(()=>{const i=[...box.querySelectorAll('.rtsei input')].pop();if(i)i.focus();},40);}
  return box;}
const rtClean=s=>{delete s._more;delete s._sub;delete s._new;s.t=s.t.trim();s.subs=(s.subs||[]).filter(x=>(x.t||'').trim()).map(x=>({id:x.id,t:x.t.trim()}));if(!s.subs.length)delete s.subs;if(!s.src)delete s.src;return s;};
/* one tap: Morning and Night with your skincare inside; everything can be edited after */
function rtStarterCard(){const have=v=>get.all('routine').some(r=>(r.steps||[]).some(s=>s.src===v)),am=skSteps('am').length&&!have('skin:am'),pm=skSteps('pm').length&&!have('skin:pm');if(!am&&!pm)return null;
  const mk=(title,steps,o={})=>{const f=get.all('routine').find(r=>(r.title||'').toLowerCase()===title.toLowerCase());if(f){const i=(f.steps||[]).findIndex(s=>/skin/i.test(s.t||'')),n=steps.find(s=>s.src);if(i>=0)f.steps[i]=Object.assign({},f.steps[i],{src:n.src});else f.steps=[...(f.steps||[]),n];put(f);return f;}
    return create('routine',Object.assign({title,notes:'',steps,days:[0,1,2,3,4,5,6],setTime:null,startDate:todayK(),reminder:null,remUnit:'minute',area:HL,color:defCol(),runs:{}},o));};
  const st=(t,min,o)=>Object.assign({id:uid('s'),t,min,habit:null},o),names=[am?'Morning':null,pm?'Night':null].filter(Boolean);
  const go=()=>{if(am)mk('Morning',[st('Brush teeth',2),st('Skincare',5,{src:'skin:am'})]);if(pm){const w=get.all('habit').find(h=>/wind.?down/i.test(h.title||''));mk('Night',[st('Set up tomorrow',4,{subs:['Clothes','First task','Gym bag, if it’s a gym day'].map(t=>({id:uid('u'),t}))}),st('Skincare',8,{src:'skin:pm'}),st('Floss and brush',4),st('Stretch',4)],w?{habit:w.id}:{});}App.go('routines');toast(`${names.join(' and ')} ready`);};
  return Card({cls:'rtstart',style:'display:flex;flex-direction:column;gap:var(--s3)'},el('b',{style:'font-weight:var(--fw-medium)'},`Set up ${names.join(' and ')}`),Caption('Skincare becomes one step that opens into your products, in order. You can edit everything after.',{as:'p'}),btnP(`Make ${names.length>1?'both routines':'the routine'}`,go,{style:'width:100%'}));}
