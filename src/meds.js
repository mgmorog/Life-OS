/* ---------- v411 · Meds and supplements (Health) ----------
   Kept as Care "med" entries, so Medical ID, the doctor summary, refills and Today all read the same list. */
P.pill='<rect x="2.8" y="8.2" width="18.4" height="7.6" rx="3.8" transform="rotate(-45 12 12)"/><path d="M9.3 9.3l5.4 5.4"/>';
/* v421 · AM and PM only; a dose saved as bedtime reads as PM, and an old midday one keeps its place */
const MED_SLOT={am:'AM',noon:'Midday',pm:'PM'},MED_KEYS=['am','noon','pm'];
const MED_WHEN=[['am','AM'],['pm','PM'],['am+pm','AM and PM'],['prn','As needed']],MED_OLD=[['noon','Midday'],['am+noon+pm','AM, midday and PM']];
const medAll=()=>ofType(HL,'care','med');
const medLive=()=>medAll().filter(m=>!m.f.off);
const medWhen=m=>{if(m.f.when)return [...new Set(m.f.when.split('+').map(s=>s==='bed'?'pm':s))].join('+');return(tMin(m.f.time)??480)<720?'am':'pm';};
const medSlots=m=>medWhen(m)==='prn'?[]:medWhen(m).split('+');
/* v417 · weekly meds: f.days holds the days they're due (0 = Monday); no days means every day */
const medDays=m=>{const d=m.f.days;return Array.isArray(d)&&d.length&&d.length<7&&medSlots(m).length?d.slice().sort():null;};
const medOn=(m,dk)=>medSlots(m).length>0&&(!medDays(m)||medDays(m).includes(monIdx(fromK(dk))));
const medDaysTxt=d=>d.length===1?DOW[(d[0]+1)%7]+'s':d.join('')==='01234'?'Weekdays':d.join('')==='56'?'Weekends':d.map(i=>WDN[i].slice(0,3)).join(', ');
const medWhenTxt=m=>{const w=([...MED_WHEN,...MED_OLD].find(x=>x[0]===medWhen(m))||[])[1]||'',d=medDays(m);return d?`${medDaysTxt(d)}, ${w}`:w;};
/* with a day: what's due then. Without one: everything set for that time, any day */
const medDue=(slot,dk)=>medLive().filter(m=>medSlots(m).includes(slot==='bed'?'pm':slot)&&(!dk||medOn(m,dk))).sort((a,b)=>(tMin(a.f.time)??0)-(tMin(b.f.time)??0));
const medTook=(m,dk,slot)=>{const v=(m.f.taken||{})[dk];return v===true||(Array.isArray(v)&&(v.includes(slot)||(slot==='pm'&&v.includes('bed'))));};
const medDone=(m,dk=todayK())=>!medOn(m,dk)||medSlots(m).every(s=>medTook(m,dk,s));
const medHow=m=>[m.f.dose,m.f.note].filter(Boolean).join(' · ');
const medKind=m=>m.f.kind||'Medication';
function medCount(dk=todayK()){let n=0,d=0;medLive().filter(m=>medOn(m,dk)).forEach(m=>medSlots(m).forEach(s=>{n++;if(medTook(m,dk,s))d++;}));return{n,d};}
function medMark(m,dk,slot,on){const S=medSlots(m),h=new Set(S.filter(s=>medTook(m,dk,s)));on?h.add(slot):h.delete(slot);m.f.taken=Object.assign({},m.f.taken);if(!h.size)delete m.f.taken[dk];else m.f.taken[dk]=S.every(s=>h.has(s))?true:[...h];put(m,{silent:true});}
/* one tap from a page or Today, with any routine that holds these meds following along */
function medTick(L,slot,on,dk=todayK()){L.forEach(m=>medMark(m,dk,slot,on));rtFollow('med:'+slot,dk,on);}
function medSheet(rec,{kind='Medication',after=null}={}){const isEdit=!!rec,D=isEdit?clone(rec.f):{t:'med',what:'',kind,dose:'',when:'am',note:'',supply:'',by:'',pharm:(f=>f?f.f.what:'')(ofType(HL,'care','pharmacy')[0])};D.kind=D.kind||'Medication';D.when=isEdit?medWhen(rec):'am';const s0=isEdit?medLeft(rec):null;D.supply=s0==null?'':s0;
  const word=D.kind==='Supplement'?'supplement':'medication';
  return crForm({title:isEdit?`Edit ${word}`:`New ${word}`,word,D,isEdit,label:'Name',ph:D.kind==='Supplement'?'Creatine, vitamin D…':'As it reads on the label',details:(ctx,box,D,rd)=>{
      const pick=(key,label,opts,icon)=>box.append(ctx.row(key,icon,label,opts.find(o=>o[0]===D[key])[1],{tap:()=>menuAt(opts.map(([v,l])=>({label:l,onclick:()=>{D[key]=v;rd();}})))}));
      pick('kind','Type',[['Medication','Medication'],['Supplement','Supplement']],'pill');crTextRow(ctx,box,D,'dose','Dose',{icon:'list',ph:'500 mg, 1 tablet, 5 g',redraw:rd});pick('when','When',[...MED_WHEN,...MED_OLD.filter(o=>o[0]===D.when)],'time');
      if(D.when!=='prn'){box.append(ctx.row('often','cal','How often',D.days?'Weekly':'Every day',{tap:()=>menuAt([{label:'Every day',onclick:()=>{delete D.days;rd();}},{label:'Weekly',onclick:()=>{D.days=D.days||[monIdx(today())];rd();}}])}));
        if(D.days)box.append(el('div',{class:'wdays meddays',role:'group','aria-label':'Days to take it'},wdMap((d,i)=>{const on=D.days.includes(i);return el('button',{class:on?'on':'',type:'button','aria-label':DOW[(i+1)%7],'aria-pressed':String(on),onclick:()=>{if(!on)D.days=[...D.days,i].sort();else if(D.days.length>1)D.days=D.days.filter(x=>x!==i);else{toast('Keep at least one day');return;}rd();}},d);})));}
      crTextRow(ctx,box,D,'note','How',{icon:'edit',ph:'With food',redraw:rd});
      crTextRow(ctx,box,D,'supply','Days left',{icon:'rep',num:true,ph:'30',redraw:rd});if(D.kind==='Medication'){crTextRow(ctx,box,D,'why','What it’s for',{icon:'edit',redraw:rd});crTextRow(ctx,box,D,'by','Prescribed by',{icon:'heart',redraw:rd});crTextRow(ctx,box,D,'pharm','Pharmacy',{icon:'pin',redraw:rd});}},
    save:D=>{D.what=D.what.trim();if(D.when==='prn'||!D.days||D.days.length>6)delete D.days;if(D.supply===''||D.supply==null)D.supply='';else if(!isEdit||+D.supply!==s0){D.supplyAt=todayK();delete D.ordered;}else{D.supply=rec.f.supply;}
      if(!isEdit||D.when!==medWhen(rec))D.time={am:'08:00',noon:'12:00',pm:'18:00'}[D.when.split('+')[0]]||'';
      let r=rec;if(isEdit){rec.f=D;put(rec);}else r=create('entry',{hub:HL,tool:'care',f:D});toast('Saved');App.refresh();after&&after(r);},
    extra:isEdit?body=>body.append(el('button',{class:'delete',type:'button',style:'color:var(--action-text)',onclick:()=>{if(inst0)inst0.close();rec.f.off=rec.f.off?'':todayK();put(rec);toast(rec.f.off?`${rec.f.what} moved to Stopped`:`${rec.f.what} is active again`,()=>{rec.f.off=rec.f.off?'':todayK();put(rec);});}},rec.f.off?'Start taking again':'Stop taking')):null,
    del:isEdit?()=>crDel(rec,D.kind):null});}
let inst0=null;{const m0=medSheet;medSheet=function(){return inst0=m0.apply(this,arguments);};}
/* anything that used to open the small medication form opens this one */
{const e0=entrySheet;entrySheet=function(hub,t,rec,o={}){if(hub==='Health'&&t&&t.id==='care'&&((o&&o.type==='med')||(rec&&rec.f&&rec.f.t==='med')))return medSheet(rec||null,{after:o&&o.after});return e0.apply(this,arguments);};}
function medAddMenu(){return[{label:'Medication',icon:'pill',onclick:()=>medSheet(null)},{label:'Supplement',icon:'leaf',onclick:()=>medSheet(null,{kind:'Supplement'})}];}
function medRow(m){const l=medLeft(m),low=!m.f.off&&l!=null&&l<=7;return rowX({t:m.f.what,big:true,on:()=>medSheet(m),s:[m.f.dose,m.f.off?`Stopped ${mD(m.f.off)}`:medWhenTxt(m),low?(l<=0?'Runs out today':`${l} day${l===1?'':'s'} left`):null].filter(Boolean).join(' · '),sc:low?'late':null,
  r:low?(m.f.ordered===monthKey(today())?pill('Task added','soft'):Button('Reorder',{variant:'secondary',size:'sm',onclick:()=>{const nt=newTask(`Refill ${m.f.what}`,{date:todayK(),area:HL});m.f.ordered=monthKey(today());put(m);toast('Task added',null,'Undo',{open:taskDest(nt)});}})):null});}
function vMeds(page,hub,t){const dk=todayK(),live=medLive(),c=medCount(dk),off=medAll().filter(m=>m.f.off),prn=live.filter(m=>!medSlots(m).length),rx=skLive().map(id=>skP(id)).filter(p=>p.rx&&p.s==='use');
  toolHead(page,hub,t,{sub:'What you take, when, and what needs a refill',actions:IconButton('Add a medication or supplement',{cls:'green',html:ic('plus',IC.lg),onclick:e=>Menu(medAddMenu(),{at:e})})});
  if(!live.length&&!off.length)page.append(upCard('Meds and supplements','','Keep them in one place','Add what you take with its dose and time. They show on Today, or as a step in a routine.',null,btns(btnP('Add a medication',()=>medSheet(null),{style:'flex:1'}),btnL('Add a supplement',()=>medSheet(null,{kind:'Supplement'})))));
  if(c.n){page.append(lblRow(`Today · ${c.d} of ${c.n} taken`));const box=el('div',{class:'list'});MED_KEYS.forEach(s=>{const L=medDue(s,dk);if(!L.length)return;box.append(el('div',{class:'skgrp'},MED_SLOT[s]));
      L.forEach(m=>{const on=medTook(m,dk,s);box.append(el('div',{class:'li tick-host'+(on?' done':'')},tk(on,v=>{medTick([m],s,v);later();},`${m.f.what} taken`),el('button',{class:'grow',style:'text-align:left',type:'button',onclick:()=>medSheet(m)},el('b',{class:'rt'},m.f.what),medHow(m)?el('small',{},medHow(m)):null)));});});page.append(box);}
  if(prn.length)page.append(lblRow('As needed'),el('div',{class:'list'},prn.map(m=>{const L=m.f.prn||[],z=L[L.length-1];return rowX({t:m.f.what,big:true,on:()=>medSheet(m),s:[medHow(m)||null,z?`Last taken ${relDay(k(new Date(z))).toLowerCase()} at ${clockOf(z)}`:'Not taken yet'].filter(Boolean).join(' · '),r:Button('Log',{variant:'secondary',size:'sm',onclick:()=>{m.f.prn=[...L,Date.now()].slice(-60);put(m);toast(`${m.f.what} logged`,()=>{m.f.prn=L;put(m);});}})});})));
  ['Medication','Supplement'].forEach(kd=>{const L=live.filter(m=>medKind(m)===kd);if(L.length)page.append(lblRow(kd+'s',lnk('Add',()=>medSheet(null,{kind:kd}),'plus')),el('div',{class:'list'},L.map(medRow)));});
  if(rx.length)page.append(lblRow('Prescriptions in Skincare'),el('div',{class:'list'},rx.map(p=>rowX({t:p.n,big:true,s:p.u||'',on:()=>App.go('tool',{hub:HL,tool:'skin'})}))));
  if(off.length)page.append(lblRow('Stopped'),el('div',{class:'list'},off.map(medRow)));}
HUBS.Health.tools.splice(HUBS.Health.tools.findIndex(t=>t.id==='care')+1,0,{id:'meds',name:'Meds and supplements',icon:'pill',word:'medication',view:(...a)=>vMeds(...a),fields:[F('what','Name')],title:x=>x.f.what||'',sub:()=>'',sum:()=>{const c=medCount(),low=medLive().filter(m=>{const l=medLeft(m);return l!=null&&l<=7;}).length;return low?`Refill ${low}`:c.n?`${c.d} of ${c.n} today`:`${medLive().length} saved`;},tile:()=>{const c=medCount();return{v:c.n?`${c.d} of ${c.n}`:'–',sub:c.n?'taken today':'What you take and when'};},say:'Medications and supplements with dose, time and refills, on Today or inside a routine.'});
window.__meds={medSheet,medTick,medDue,medTook,medCount,medWhen,medDone};
/* the pill now belongs to Meds */
{const c=HUBS.Health.tools.find(t=>t.id==='care');if(c)c.icon='shield';}
