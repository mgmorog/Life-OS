/* ---------- v401 · Skincare (Health): routines, shelf and restock ----------
   One config record (cfg Health/skin) holds products, steps, routines and the day's ticks.
   AM and PM routines each get a daily count habit; tapping the habit opens the checklist. */
const SK_ST={use:'In routine',buy:'To buy',park:'Parked',out:'Removed'};
const SK_GRP=['Shower','Face','Body','Weekly'];
/* until the first save there is no record yet, so keep handing out the same draft; two fresh ones would lose the edits */
let skDraft=null;const skC=()=>{const c=cfg(HL,'skin');if(get.id(c.id)){skDraft=null;return c;}return skDraft||(skDraft=c);};
const skF=()=>{const c=skC(),f=c.f;f.prods=f.prods||{};f.steps=f.steps||[];f.order=f.order||{};f.trash=f.trash||[];f.rt=f.rt||{am:[],pm:[]};f.rt.am=f.rt.am||[];f.rt.pm=f.rt.pm||[];f.ticks=f.ticks||{am:{},pm:{}};f.shave=f.shave||{};f.low=f.low||{};f.hab=f.hab||{};f.mask=f.mask||{dow:null,pids:[]};return f;};
const skSave=()=>put(skC());
const skP=id=>skF().prods[id];
const skLive=()=>{const f=skF();return Object.keys(f.prods).filter(id=>!f.trash.includes(id));};
const skStep=id=>skF().steps.find(s=>s.id===id);
function skOrder(sid){const f=skF(),mine=skLive().filter(id=>f.prods[id].step===sid),prev=(f.order[sid]||[]).filter(id=>mine.includes(id));return[...prev,...mine.filter(id=>!prev.includes(id))];}
const skImg=(p,cls='skth')=>{const box=el('span',{class:cls});if(p&&p.img){const im=el('img',{src:`skin/${p.img}.jpg`,alt:'',loading:'lazy'});im.onerror=()=>{im.remove();box.textContent=skAbbr(p);box.classList.add('noimg');};box.append(im);}else{box.textContent=skAbbr(p);box.classList.add('noimg');}return box;};
const skAbbr=p=>!p?'':p.rx?'Rx':(p.short||p.n).split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const skShort=p=>p?(p.short||p.n):'';
/* ---------- the day ---------- */
const skShaving=(dk=todayK())=>{const f=skF(),v=f.shave[dk];return v!=null?!!v:Array.isArray(f.shaveDays)?f.shaveDays.includes(monIdx(fromK(dk))):f.shaveDef!==false;};
/* v419 · the days you shave (0 = Monday); the switch still changes any one day */
const skShaveTxt=()=>{const f=skF(),d=f.shaveDays;return Array.isArray(d)?(d.length===7?'Every day':d.length?d.map(i=>WDN[i].slice(0,3)).join(', '):'None'):f.shaveDef===false?'None':'Every day';};
function skShaveDays(){const f=skF(),D=Array.isArray(f.shaveDays)?f.shaveDays.slice():f.shaveDef===false?[]:[0,1,2,3,4,5,6];openSheet({title:'Shave days',left:{label:'Close'},build:b=>{const draw=()=>b.replaceChildren(Caption('Steps marked “Shave days” show on these mornings. You can still switch any one day.',{as:'p',style:'padding:0 var(--s1) var(--s3)'}),el('div',{class:'wdays shavedays',role:'group','aria-label':'Shave days'},wdMap((d,i)=>{const on=D.includes(i);return el('button',{class:on?'on':'',type:'button','aria-label':DOW[(i+1)%7],'aria-pressed':String(on),onclick:()=>{if(on)D.splice(D.indexOf(i),1);else{D.push(i);D.sort();}f.shaveDays=D.slice();put(skC(),{silent:true});skSyncHabit('am');draw();App.refresh();}},d);})));draw();}});}
const skMaskNight=(dk=todayK())=>{const d=skF().mask.dow;return d!=null&&monIdx(fromK(dk))===d;};
function skSteps(k,dk=todayK()){return(skF().rt[k]||[]).filter(s=>skP(s.pid)&&!skF().trash.includes(s.pid)&&!(s.shave&&!skShaving(dk)));}
const skTicks=(k,dk=todayK())=>((skF().ticks[k]||{})[dk]||[]);
function skProg(k,dk=todayK()){const L=skSteps(k,dk),t=skTicks(k,dk);return{n:L.length,d:L.filter(s=>t.includes(s.id)).length};}
const skHabit=k=>{const id=skF().hab[k],h=id&&get.id(id);return h&&!h.deleted&&!h.archived?h:null;};
/* keeps the linked habit's ring in step with the ticks */
function skSyncHabit(k,dk=todayK()){const h=skHabit(k);if(!h)return;const{n,d}=skProg(k,dk);h.logs=h.logs||{};if(dk===todayK()&&n)h.goalN=n;
  if(n&&d>=n){h.logs[dk]=true;if(h.skips)delete h.skips[dk];}else if(d)h.logs[dk]=d;else delete h.logs[dk];put(h,{silent:true});try{syncHabitGoals(h);}catch(e){}}
function skTick(k,sid,on,dk=todayK()){const f=skF();f.ticks[k]=f.ticks[k]||{};const t=new Set(skTicks(k,dk));if(on)t.add(sid);else t.delete(sid);f.ticks[k][dk]=[...t];
  /* keep 14 days of ticks */const cut=addK(todayK(),-14);for(const kk of['am','pm'])for(const d of Object.keys(f.ticks[kk]||{}))if(d<cut)delete f.ticks[kk][d];
  put(skC(),{silent:true});const before=habitDone(skHabit(k)||{},dk);skSyncHabit(k,dk);const h=skHabit(k);if(h&&!before&&habitDone(h,dk)){try{celebrateStreak(h,dk);}catch(e){}toast(k==='am'?'AM skincare done':'PM skincare done');}App.refresh();}
/* ---------- habits ---------- */
function skEnsure(){if(App.state.loading)return;const c=get.id(`cfg-${HL}-skin`);if(!c||!c.f||!c.f.rt||c.f.off)return;const f=skF();let ch=false;
  /* v428 · an edit Claude left for this page: applied once here, so an older open copy can't undo it */const pt=get.id('patch-skin');if(pt&&pt.set){const mg=(a,b)=>{for(const k in b)if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object')mg(a[k],b[k]);else a[k]=b[k];};mg(f,JSON.parse(JSON.stringify(pt.set)));for(const k in pt.rt||{})for(const id in pt.rt[k]){const s=f.rt[k].find(x=>x.id===id);if(s)Object.assign(s,pt.rt[k][id]);}if(pt.settings)put(Object.assign({},get.settings(),pt.settings),{silent:true});remove(pt.id,{silent:true,hard:true});ch=true;}

  for(const k of['am','pm']){if(!(f.rt[k]||[]).length||f.hab[k])continue;const ex=get.all('habit').find(h=>h.link&&h.link.skin===k&&!h.deleted);if(ex){f.hab[k]=ex.id;ch=true;continue;}
    const h=create('habit',{title:k==='am'?'AM skincare':'PM skincare',notes:'',target:7,dur:k==='am'?5:8,days:[0,1,2,3,4,5,6],howOften:'days',tod:k==='am'?'morning':'evening',setTime:null,startDate:todayK(),track:'count',goalN:skSteps(k).length||1,unit:'steps',area:HL,color:null,icon:k==='am'?'sun':'moon',logs:{},link:{skin:k}});f.hab[k]=h.id;ch=true;}
  /* save only a real change: this runs on every draw, and saving each time let a stale copy replace newer edits */if(ch)put(c,{silent:true});}
{const m0=migrate;migrate=function(){const r=m0.apply(this,arguments);try{skEnsure();}catch(e){console.warn(e);}return r;};}
/* the skincare habits open their checklist instead of counting up */
{const l0=logHabit;logHabit=function(h,dk,delta,o){if(h&&h.link&&h.link.skin&&!(o&&o.set!=null)){skCheck(h.link.skin,dk);return;}return l0.apply(this,arguments);};}
{const t0=toggleItem;toggleItem=function(e,dk){if(e&&e.kind==='habit'&&e.rec&&e.rec.link&&e.rec.link.skin){skCheck(e.rec.link.skin,dk);return habitDone(e.rec,dk);}return t0.apply(this,arguments);};}
/* ---------- checklist sheet ---------- */
function skCheck(k,dk=todayK()){let inst;const isAM=k==='am';
  const draw=b=>{b.innerHTML='';const{n,d}=skProg(k,dk),L=skSteps(k,dk);
    b.append(el('div',{class:'skchead'},el('span',{class:'grow'},el('b',{},`${d} of ${n} done`),el('small',{},dk===todayK()?(isAM?'This morning':'Tonight'):shortDay(dk))),Progress(n?d/n:0,{kind:'bar'})));
    if(isAM)b.append(el('div',{class:'list skgap'},Row({as:'label',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Shaving today?'),el('small',{},'Shows the glycolic toner')),skSwitch(skShaving(dk),v=>{skF().shave[dk]=v;put(skC(),{silent:true});skSyncHabit(k,dk);draw(b);App.refresh();}))));
    let g0=null;const box=el('div',{class:'list'});L.forEach(s=>{const p=skP(s.pid),on=skTicks(k,dk).includes(s.id);
      if(s.g!==g0){g0=s.g;box.append(el('div',{class:'skgrp'},s.g||''));}
      const row=el('div',{class:'li tick-host skck'+(on?' done':'')},tk(on,v=>{skTick(k,s.id,v,dk);setTimeout(()=>{if(inst&&inst.body.isConnected)draw(inst.body);},420);},`${skShort(p)} done`),skImg(p),el('span',{class:'grow'},el('b',{class:'rt'},skShort(p)),s.d?el('small',{},s.d):null),p.rx?pill('Rx','warn'):null);
      box.append(row);});
    b.append(box);
    if(!isAM&&skMaskNight(dk)&&skF().mask.pids.length)b.append(SectionLabel('Mask night'),el('div',{class:'list'},skF().mask.pids.map(id=>skP(id)).filter(Boolean).map(p=>Row({as:'div',lead:skImg(p),title:skShort(p),sub:p.u||'Optional tonight'}))));
    if(!L.length)b.append(Caption('No steps yet. Add them on the Skincare page.',{as:'p'}));
    b.append(btnL('Open Skincare',()=>{inst.close();App.go('tool',{hub:HL,tool:'skin'});},{style:'width:100%;margin-top:var(--s3)'}));};
  inst=openSheet({title:isAM?'AM skincare':'PM skincare',left:{label:'Done'},build:draw});}
function skSwitch(on,fn){const b=el('button',{type:'button',class:'skswitch'+(on?' on':''),role:'switch','aria-checked':String(on),onclick:e=>{e.preventDefault();e.stopPropagation();const v=!b.classList.contains('on');b.classList.toggle('on',v);b.setAttribute('aria-checked',String(v));fn(v);}});return b;}
/* ---------- tile on the Health page ---------- */
function skTile(){const f=skF();if(!skLive().length)return{v:'—',sub:'Set up your routine'};const a=skProg('am'),p=skProg('pm'),done=[a,p].filter(x=>x.n&&x.d>=x.n).length,buy=skLive().filter(id=>f.prods[id].s==='buy').length+Object.keys(f.low).filter(id=>f.low[id]&&f.prods[id]).length;
  return{v:`${done} of 2`,sub:'routines done today',tag:buy?`${buy} to restock`:null,tagc:'soft'};}
/* ---------- the page ---------- */
function skImportOld(){const c=skC(),f=skF();if(f.imported)return;const old=get.all('entry').filter(x=>x.hub===HL&&x.tool==='skin'&&!isCfg(x)&&x.f&&x.f.what);f.imported=true;if(!old.length){if(get.id(c.id))put(c,{silent:true});return;}
  old.forEach(x=>{const sn=x.f.step||'Other';let st=f.steps.find(s=>s.n.toLowerCase()===sn.toLowerCase());if(!st){st={id:uid('kst'),n:sn,w:''};f.steps.push(st);}
    const id=uid('kp');f.prods[id]={n:x.f.what,step:st.id,s:x.f.status==='Retired'?'out':'use',u:[x.f.status&&x.f.status!=='Retired'?x.f.status:null,x.f.note].filter(Boolean).join(' · '),img:''};});put(c,{silent:true});}
function vSkin(page,hub,t){try{skImportOld();}catch(e){console.warn(e);}const f=skF(),S=App.state,tab=S.t_skTab||'routine';
  toolHead(page,hub,t,{sub:'Your routines, shelf and restock list',actions:[moreB('Skincare options',e=>Menu([{label:'Manage steps',icon:'list',onclick:()=>skManage()},{label:'Add a product',icon:'plus',onclick:()=>skAddProd()},{label:`Mask night: ${f.mask.dow==null?'Off':DOW[(f.mask.dow+1)%7]}`,icon:'cal',onclick:()=>skMaskDay()},{label:`Shave days: ${skShaveTxt()}`,icon:'rep',onclick:()=>skShaveDays()}],{at:e})),plusB('product',()=>skAddProd())]});
  if(!skLive().length){page.append(upCard('Skincare','',`Build your routine`,'Add the products you use, sort them into steps, and turn them into a morning and evening checklist that shows on Today.',null,btns(btnP('Start with the basics',()=>skStarter(),{style:'flex:1'}),btnL('Add a product',()=>skAddProd()))));return;}
  page.append(el('div',{class:'sktabs'},seg([['routine','Routine'],['shelf','Shelf'],['restock','Restock']],tab,v=>{S.t_skTab=v;App.refresh();})));
  if(tab==='routine')skRoutineTab(page);else if(tab==='shelf')skShelfTab(page);else skRestockTab(page);}
/* routine tab */
function skRoutineTab(page){const f=skF(),dk=todayK();
  {const sc=rtStarterCard();if(sc)page.append(sc);}
  const amRx=f.rt.am.some(s=>(skP(s.pid)||{}).rx),pmRx=f.rt.pm.some(s=>(skP(s.pid)||{}).rx);
  if(amRx&&pmRx){const nm=k=>f.rt[k].filter(s=>(skP(s.pid)||{}).rx).map(s=>skShort(skP(s.pid))).join(' and ');page.append(el('div',{class:'skrule'},el('span',{class:'skbang'},'!'),el('span',{},el('b',{},`${nm('am')} in the AM, ${nm('pm')} in the PM. `),'Keep each prescription in its own routine; some, like dapsone and benzoyl peroxide, can discolor skin when applied together. Follow your dermatologist’s directions.')));}
  for(const k of['am','pm']){const{n,d}=skProg(k),L=skSteps(k);
    page.append(lblRow(k==='am'?'AM':'PM',lnk('Edit',()=>skEditRoutine(k),'edit')));
    const box=el('div',{class:'list'});let g0=null;
    L.forEach(s=>{const p=skP(s.pid),on=skTicks(k).includes(s.id);if(s.g!==g0){g0=s.g;box.append(el('div',{class:'skgrp'},s.g||''));}
      box.append(el('div',{class:'li tick-host'+(on?' done':'')},tk(on,v=>skTick(k,s.id,v),`${skShort(p)} done`),skImg(p),el('span',{class:'grow'},el('b',{class:'rt'},skShort(p)),s.d?el('small',{},s.d):null),p.rx?pill('Rx','warn'):s.shave?pill('Shave days','soft'):null));});
    if(k==='am'&&f.rt.am.some(s=>s.shave))box.append(Row({as:'label',style:''},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Shaving today?'),el('small',{},'Shows the glycolic toner this morning')),skSwitch(skShaving(dk),v=>{f.shave[dk]=v;put(skC(),{silent:true});skSyncHabit('am');App.refresh();})));
    if(!L.length)box.append(Row({as:'div',title:'No steps yet',sub:'Tap Edit to add products to this routine'}));
    page.append(box,Caption(n?`${d} of ${n} done today${skHabit(k)?(r=>r?` · part of ${r.title}`:' · shows on Today as a habit')(rtCovers(skHabit(k))):''}`:'',{as:'p',style:'padding:var(--s1) var(--s2) 0'}));}
  const M=f.mask;page.append(lblRow('Weekly',lnk(M.dow==null?'Set a night':DOW[(M.dow+1)%7],()=>skMaskDay(),'cal')));
  const mb=el('div',{class:'list'});(M.pids||[]).map(id=>skP(id)).filter(Boolean).forEach(p=>mb.append(Row({as:'div',lead:skImg(p),title:skShort(p),sub:p.u||'',trail:M.dow!=null?pill(DOW[(M.dow+1)%7].slice(0,3),'soft'):null})));
  const extras=skLive().filter(id=>f.prods[id].step==='extras'&&f.prods[id].s==='use'&&!(M.pids||[]).includes(id));extras.forEach(id=>{const p=skP(id);mb.append(Row({as:'div',lead:skImg(p),title:skShort(p),sub:p.u||'As needed'}));});
  if(!mb.children.length)mb.append(Row({as:'div',title:'Nothing weekly yet',sub:'Masks and treatments from your shelf show here'}));page.append(mb);}
function skMaskDay(){const f=skF();pickOne('Mask night',[['off','Off'],...[0,1,2,3,4,5,6].map(i=>[i,DOW[(i+1)%7]])],f.mask.dow==null?'off':f.mask.dow,v=>{f.mask.dow=v==='off'?null:+v;if(!f.mask.pids.length)f.mask.pids=skLive().filter(id=>/mask/i.test(f.prods[id].n)&&f.prods[id].s==='use');skSave();});}
function skEditRoutine(k){const f=skF(),L=f.rt[k];let inst;
  const draw=b=>{b.innerHTML='';b.append(Caption('Reorder, remove or add steps. Steps marked “Shave days” only show when you say you’re shaving.',{as:'p',style:'padding:0 var(--s1) var(--s2)'}));
    const box=el('div',{class:'list'});L.forEach((s,i)=>{const p=skP(s.pid);if(!p)return;box.append(Row({as:'div',style:''},skImg(p),el('span',{class:'grow'},el('b',{class:'rt'},skShort(p)),el('small',{},[s.g,s.d,s.shave?'Shave days':null].filter(Boolean).join(' · '))),
      IconButton('Move up',{size:'sm',html:ic('chevu',IC.sm),disabled:i===0,onclick:()=>{[L[i-1],L[i]]=[L[i],L[i-1]];put(skC(),{silent:true});draw(b);}}),
      IconButton('More',{size:'sm',html:sv('<circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none"/>'),onclick:e=>Menu([{label:'Edit details',icon:'edit',onclick:()=>askFields({title:skShort(p),addLabel:'Save',D:{g:s.g||'Face',d:s.d||''},fields:[F('g','Part','select',{opts:SK_GRP}),F('d','How (optional)')],save:X=>{s.g=X.g;s.d=X.d;put(skC(),{silent:true});draw(b);}})},
        ...(k==='am'?[{label:s.shave?'Show every day':'Only on shave days',icon:'rep',onclick:()=>{s.shave=!s.shave;put(skC(),{silent:true});skSyncHabit(k);draw(b);}}]:[]),
        {label:'Remove from routine',icon:'trash',danger:true,onclick:()=>{f.rt[k]=L.filter(x=>x!==s);L.splice(L.indexOf(s),1);put(skC(),{silent:true});skSyncHabit(k);draw(b);}}],{at:e.currentTarget})})));});
    if(!L.length)box.append(Row({as:'div',title:'No steps yet'}));
    b.append(box,btnP('Add a step',()=>skAddStep(k,()=>draw(b)),{icon:'plus',style:'width:100%;margin-top:var(--s3)'}));};
  inst=openSheet({title:k==='am'?'AM routine':'PM routine',left:{label:'Done'},onClose:()=>{skSyncHabit(k);skEnsure();App.refresh();},build:draw});}
function skAddStep(k,after){const f=skF(),have=new Set(f.rt[k].map(s=>s.pid)),opts=skLive().filter(id=>!have.has(id)&&['use','buy'].includes(f.prods[id].s)).map(id=>[id,skShort(f.prods[id])]);
  if(!opts.length){toast('Everything on your shelf is already in this routine');return;}
  pickOne('Add which product?',opts,null,id=>{const p=f.prods[id],other=k==='am'?'pm':'am';
    const add=()=>{f.rt[k].push({id:uid('ks'),pid:id,g:p.rx?'Body':p.step==='body'?'Shower':p.step==='extras'?'Weekly':'Face',d:p.u||''});put(skC(),{silent:true});skSyncHabit(k);after&&after();};
    if(p.rx&&f.rt[other].some(s=>(skP(s.pid)||{}).rx))askConfirm({title:'Keep prescriptions apart?',body:`Your ${other==='am'?'morning':'evening'} routine already has a prescription gel. Dapsone and benzoyl peroxide applied together can turn skin orange-brown. Follow your dermatologist's directions.`,yes:'Add anyway',no:'Cancel',danger:false,onYes:add});else add();});}
/* shelf tab */
function skShelfTab(page){const f=skF(),S=App.state,live=skLive();
  const cnt=v=>v==='all'?live.length:v==='fav'?live.filter(id=>f.prods[id].fav).length:v==='trash'?f.trash.filter(id=>f.prods[id]).length:live.filter(id=>f.prods[id].s===v).length;
  /* taking the last star off while looking at Favorites goes back to All */
  if(S.t_skF==='fav'&&!cnt('fav'))S.t_skF='all';const flt=S.t_skF||'all';
  page.append(el('div',{class:'chips skchips'},[['all','All'],['fav','Favorites'],['use','In routine'],['buy','To buy'],['park','Parked'],['out','Removed'],['trash','Trash']].filter(([v])=>v==='all'||cnt(v)).map(([v,l])=>Chip(`${l} ${cnt(v)}`,{selected:flt===v,'aria-pressed':String(flt===v),onclick:()=>{S.t_skF=v;App.refresh();}}))));
  if(flt==='trash'){const T=f.trash.filter(id=>f.prods[id]);page.append(lblRow('Trash',lnk('Empty',()=>askConfirm({title:'Empty the trash?',body:'These products are deleted for good.',yes:'Empty trash',onYes:()=>{T.forEach(id=>skPurge(id));skSave();toast(`${T.length} deleted`);}}))),el('div',{class:'skgrid'},T.map(id=>skCard(id,-1))));return;}
  f.steps.forEach(st=>{const ids=skOrder(st.id),shown=ids.filter(id=>flt==='all'||(flt==='fav'?f.prods[id].fav:f.prods[id].s===flt));if(flt!=='all'&&!shown.length)return;
    page.append(lblRow(st.n,lnk('Add',()=>skAddProd(st.id),'plus')),st.w?Caption(st.w,{as:'p',style:'padding:0 var(--s2) var(--s2)'}):null,el('div',{class:'skgrid'},shown.length?shown.map(id=>skCard(id,ids.indexOf(id),ids.length)):[el('button',{class:'skadd',onclick:()=>skAddProd(st.id)},'+ Add product')]));});
  page.append(btnL('Manage steps',()=>skManage(),{style:'width:100%;margin-top:var(--s4)'}));}
function skCard(id,i,n){const f=skF(),p=f.prods[id],inT=i<0;
  const c=el('button',{class:'skcard'+(p.s==='out'?' out':'')+(i===0?' top':''),type:'button',onclick:e=>skMenu(id,e.currentTarget)},el('span',{class:'skph'},skImg(p,'skimg'),inT?null:el('span',{class:'skrank tnum'},`#${i+1}`),el('span',{class:`skst ${p.s}`},SK_ST[p.s]||'')),el('span',{class:'skname'},skShort(p)),p.u?el('small',{},p.u):null);
  if(inT)return c;
  /* v414 · the star is its own button, so tapping it never opens the menu */
  return el('div',{class:'skcardw'},c,el('button',{class:'skstar'+(p.fav?' on':''),type:'button','aria-pressed':String(!!p.fav),'aria-label':p.fav?`Remove ${skShort(p)} from favorites`:`Mark ${skShort(p)} as a favorite`,onclick:()=>skFav(id)},el('span',{html:ic('star',IC.sm)})));}
function skFav(id){const p=skP(id);buzz(6);if(p.fav)delete p.fav;else p.fav=true;skSave();}
function skMenu(id,at){const f=skF(),p=f.prods[id];if(f.trash.includes(id)){Menu([{label:'Restore',icon:'undo',onclick:()=>{f.trash=f.trash.filter(x=>x!==id);skSave();toast(`${skShort(p)} restored`);}},{label:'Delete for good',icon:'trash',danger:true,onclick:()=>{skPurge(id);skSave();toast(`${skShort(p)} deleted`);}}],{at});return;}
  const ids=skOrder(p.step),i=ids.indexOf(id),mv=d=>{const o=skOrder(p.step),j=i+d;[o[i],o[j]]=[o[j],o[i]];f.order[p.step]=o;skSave();};
  Menu([{label:p.fav?'Remove from favorites':'Mark as favorite',icon:'star',onclick:()=>skFav(id)},...Object.entries(SK_ST).filter(([v])=>v!==p.s).map(([v,l])=>({label:`Mark ${l.toLowerCase()}`,icon:v==='buy'?'list':v==='out'?'x':v==='park'?'time':'check',onclick:()=>{p.s=v;if(v==='out'||v==='park')for(const k of['am','pm'])if(f.rt[k].some(s=>s.pid===id))toast(`${skShort(p)} is still in your ${k==='am'?'morning':'evening'} routine`);skSave();}})),
    ...(i>0?[{label:'Rank higher',icon:'chevu',onclick:()=>mv(-1)}]:[]),...(i<ids.length-1?[{label:'Rank lower',icon:'chevd',onclick:()=>mv(1)}]:[]),
    {label:'Move to step',icon:'list',onclick:()=>pickOne('Move to step',[...f.steps.map(s=>[s.id,s.n]),['__new','+ New step']],p.step,v=>{if(v==='__new'){skStepForm(null,sid=>{p.step=sid;skSave();});return;}p.step=v;skSave();})},
    {label:f.low[id]?'Not running low':'Running low',icon:'list',onclick:()=>{if(f.low[id])delete f.low[id];else f.low[id]=true;skSave();}},
    {label:'Edit',icon:'edit',onclick:()=>skAddProd(p.step,id)},
    {label:'Move to trash',icon:'trash',danger:true,onclick:()=>{f.trash.unshift(id);skSave();toast(`${skShort(p)} removed`,()=>{f.trash=f.trash.filter(x=>x!==id);skSave();});}}],{at});}
function skPurge(id){const f=skF();delete f.prods[id];f.trash=f.trash.filter(x=>x!==id);delete f.low[id];for(const k of['am','pm'])f.rt[k]=f.rt[k].filter(s=>s.pid!==id);f.mask.pids=f.mask.pids.filter(x=>x!==id);}
function skAddProd(sid,id){const f=skF(),p=id?f.prods[id]:null;if(!f.steps.length){skStepForm(null,s=>skAddProd(s));return;}
  askFields({title:p?'Edit product':'New product',addLabel:p?'Save':'Add',isEdit:!!p,word:'product',D:p?{n:p.n,u:p.u||'',step:(skStep(p.step)||f.steps[0]).n,s:SK_ST[p.s]||SK_ST.use}:{n:'',u:'',step:(skStep(sid)||f.steps[0]).n,s:SK_ST.use},
    fields:[F('n','Product'),F('u','How you use it (optional)'),F('step','Step','select',{opts:f.steps.map(s=>s.n)}),F('s','Status','select',{opts:Object.values(SK_ST)})],
    save:X=>{const stepId=(f.steps.find(s=>s.n===X.step)||f.steps.find(s=>s.id===X.step)||f.steps[0]).id,st=Object.keys(SK_ST).find(k=>SK_ST[k]===X.s)||X.s||'use';
      if(p){Object.assign(p,{n:X.n.trim(),u:X.u.trim(),step:stepId,s:st});}else{const nid=uid('kp');f.prods[nid]={n:X.n.trim(),u:X.u.trim(),step:stepId,s:st,img:''};}skSave();toast(p?'Saved':'Product added');}});
}
/* steps: add, rename, delete, reorder */
function skStepForm(st,after){const f=skF();askFields({title:st?'Rename step':'New step',addLabel:st?'Save':'Add step',isEdit:!!st,word:'step',D:{n:st?st.n:'',w:st?st.w||'':''},fields:[F('n','Step name'),F('w','When (optional)')],
  save:X=>{if(st){st.n=X.n.trim();st.w=X.w.trim();}else{const s={id:uid('kst'),n:X.n.trim(),w:X.w.trim()};f.steps.push(s);after&&after(s.id);}skSave();}});}
function skManage(){const f=skF();let inst;const draw=b=>{b.innerHTML='';b.append(Caption('These are the steps on your shelf and in the Move to step menu.',{as:'p',style:'padding:0 var(--s1) var(--s2)'}));
  b.append(el('div',{class:'list'},f.steps.map((s,i)=>Row({as:'div',style:''},el('span',{class:'grow'},el('b',{class:'rt'},s.n),el('small',{},[s.w,(n=>`${n} product${n===1?'':'s'}`)(skOrder(s.id).length)].filter(Boolean).join(' · '))),
    IconButton('Move up',{size:'sm',html:ic('chevu',IC.sm),disabled:i===0,onclick:()=>{[f.steps[i-1],f.steps[i]]=[f.steps[i],f.steps[i-1]];put(skC(),{silent:true});draw(b);}}),
    IconButton('More',{size:'sm',html:sv('<circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none"/>'),onclick:e=>Menu([{label:'Rename',icon:'edit',onclick:()=>skStepForm(s)},...(f.steps.length>1?[{label:'Delete step',icon:'trash',danger:true,onclick:()=>{const to=f.steps.find(x=>x!==s);skLive().forEach(id=>{if(f.prods[id].step===s.id)f.prods[id].step=to.id;});f.steps=f.steps.filter(x=>x!==s);put(skC(),{silent:true});toast(`${s.n} deleted · products moved to ${to.n}`);draw(b);}}]:[])],{at:e.currentTarget})})))),
    btnP('Add a step',()=>skStepForm(null,()=>draw(b)),{icon:'plus',style:'width:100%;margin-top:var(--s3)'}));};
  inst=openSheet({title:'Manage steps',left:{label:'Done'},onClose:()=>App.refresh(),build:draw});}
/* restock tab */
function skShopList(){let l=get.all('list').find(x=>/^(shopping|toiletries|drugstore|target)/i.test(x.title||''));if(!l)l=create('list',{title:'Shopping',items:[],reusable:true});return l;}
function skToList(name){const l=skShopList();l.items=l.items||[];if(l.items.some(i=>!i.d&&i.t.toLowerCase()===name.toLowerCase())){toast(`Already on ${l.title}`);return;}l.items.push({id:uid('i'),t:name,d:false});put(l);toast(`Added to ${l.title}`,null,'Open',{open:dest('list',{id:l.id})});}
const skOnList=name=>{const l=get.all('list').find(x=>/^(shopping|toiletries|drugstore|target)/i.test(x.title||''));return !!(l&&(l.items||[]).some(i=>!i.d&&i.t.toLowerCase()===name.toLowerCase()));};
function skRestockTab(page){const f=skF(),live=skLive(),buy=live.filter(id=>f.prods[id].s==='buy'),low=live.filter(id=>f.low[id]&&f.prods[id].s!=='buy'),rx=live.filter(id=>f.prods[id].rx&&f.prods[id].s==='use'),park=live.filter(id=>f.prods[id].s==='park');
  const row=(id,sub,act)=>{const p=f.prods[id];return Row({as:'div',cls:'skrow'},skImg(p),el('span',{class:'grow'},el('b',{class:'rt'},skShort(p)),sub?el('small',{},sub):null),act);};
  const listBtn=id=>{const p=f.prods[id],on=skOnList(skShort(p));return Button(on?'On list':'Add to list',{variant:on?'link':'secondary',size:'sm',disabled:on,onclick:()=>skToList(skShort(p))});};
  page.append(lblRow('To buy',String(buy.length)),el('div',{class:'list'},buy.length?buy.map(id=>row(id,f.prods[id].u||null,el('span',{class:'skacts'},listBtn(id),Button('Bought',{variant:'link',size:'sm',onclick:e=>{const p=f.prods[id];Menu([{label:'Use it now',icon:'check',onclick:()=>{p.s='use';p.own=true;skSave();toast(`${skShort(p)} is in use now`);}},{label:'Save for later',icon:'time',onclick:()=>{p.s='park';p.own=true;skSave();toast(`${skShort(p)} is parked until you need it`);}}],{at:e.currentTarget});}})))):[Row({as:'div',title:'Nothing to buy',sub:'Mark a product “To buy” on the Shelf'})]));
  const used=live.filter(id=>f.prods[id].s==='use'&&!f.prods[id].rx&&!f.low[id]);
  page.append(lblRow('Running low',lnk('Mark one',()=>pickOne('Which is running low?',used.map(id=>[id,skShort(f.prods[id])]),null,id=>{f.low[id]=true;skSave();}),'plus')),el('div',{class:'list'},low.length?low.map(id=>{const nx=f.prods[id].next&&f.prods[f.prods[id].next];return row(id,nx?`Next: ${skShort(nx)}`:'Running low',el('span',{class:'skacts'},listBtn(nx?f.prods[id].next:id),Button('Restocked',{variant:'link',size:'sm',onclick:()=>{delete f.low[id];skSave();}})));}):[Row({as:'div',title:'Nothing running low',sub:'Tap “Mark one” when a bottle gets close to empty'})]));
  if(rx.length)page.append(lblRow('Prescriptions'),el('div',{class:'list'},rx.map(id=>{const p=f.prods[id],open=get.all('task').find(t=>t.skRefill===id&&!isDone(t,t.date||todayK())&&!t.deleted);return row(id,open?`Refill task ${open.date?relDay(open.date):'open'}`:'Refill through your pharmacy',Button(open?'Open task':'Refill task',{variant:'secondary',size:'sm',onclick:()=>{if(open){openItem({kind:'task',rec:open,id:open.id,title:open.title},open.date||todayK());return;}const t=create('task',{title:`Refill ${skShort(p)}`,notes:'',steps:[],date:todayK(),time:null,repeat:{type:'never',end:null},reminder:null,remUnit:'minute',deadline:null,priority:'normal',part:null,area:HL,photos:[]});t.skRefill=id;put(t);toast('Refill task added for today');}}));})));
  if(park.length)page.append(lblRow('Parked',String(park.length)),el('div',{class:'list'},park.map(id=>row(id,f.prods[id].u||null,Button(f.prods[id].own?'Start using':'Add to buy',{variant:'link',size:'sm',onclick:()=>{const p=f.prods[id];p.s=p.own?'use':'buy';skSave();toast(p.own?`${skShort(p)} is in use now`:`${skShort(p)} is on your To buy list`);}})))));}
/* a starter routine for anyone new */
function skStarter(){const c=skC(),f=skF();const S=[['wash','Cleanser','AM + PM'],['serum','Serum','AM'],['moist','Moisturizer and SPF','AM + PM']];f.steps=S.map(([id,n,w])=>({id,n,w}));
  f.prods={cleanser:{n:'Gentle cleanser',step:'wash',s:'use',u:'Face · AM + PM',img:''},moist:{n:'Moisturizer',step:'moist',s:'use',u:'Face · PM',img:''},spf:{n:'Sunscreen SPF 30+',step:'moist',s:'use',u:'Face · AM',img:''}};
  f.rt={am:[{id:uid('ks'),pid:'cleanser',g:'Face',d:'Cleanse'},{id:uid('ks'),pid:'spf',g:'Face',d:'Last step, every morning'}],pm:[{id:uid('ks'),pid:'cleanser',g:'Face',d:'Cleanse'},{id:uid('ks'),pid:'moist',g:'Face',d:'Moisturize'}]};
  put(c);skEnsure();toast('Starter routine added · rename the products to yours');}
/* register the module */
{const T=HUBS.Health.tools,i=T.findIndex(t=>t.id==='skin');const def={id:'skin',name:'Skincare',icon:'drop',word:'product',view:(...a)=>vSkin(...a),fields:[F('n','Product')],title:x=>x.f.n||'',sub:()=>'',sum:()=>{const a=skProg('am'),p=skProg('pm');return`${[a,p].filter(x=>x.n&&x.d>=x.n).length} of 2 routines today`;},tile:skTile,say:'Your products, morning and evening routines and restock list, with the routines on Today.'};if(i>=0)T.splice(i,1,def);else T.push(def);}
window.__skin={skF,skProg,skTick,skEnsure,skCheck,skSteps,skShaving,skOrder,skStarter,skToList};
