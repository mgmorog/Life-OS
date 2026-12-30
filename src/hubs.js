/* ---------- Life area hubs: each tool is real records you add to ---------- */
const money=v=>{const n=+v||0;return get.settings().hideAmounts?'••••':`${get.settings().currency||'$'}${n.toLocaleString(numLoc(),Number.isInteger(n)?{}:{minimumFractionDigits:2,maximumFractionDigits:2})}`;};
const money0=v=>{const n=+v||0;return get.settings().hideAmounts?'••••':`${n<0?'−':''}${get.settings().currency||'$'}${Math.abs(Math.round(n)).toLocaleString(numLoc())}`;};
const moneyK=v=>{const n=+v||0;if(get.settings().hideAmounts)return '••••';return Math.abs(n)>=1000?`${n<0?'−':''}${get.settings().currency||'$'}${(Math.abs(n)/1000).toFixed(1).replace(/\.0$/,'')}k`:money0(n);};
/* a tool's own settings live in one record that never shows up as an item */
const isCfg=x=>x.f&&x.f.t==='cfg';
const entries=(hub,tool)=>get.all('entry').filter(x=>x.hub===hub&&x.tool===tool&&!isCfg(x));
const ofType=(hub,tool,ty)=>entries(hub,tool).filter(x=>(x.f.t||'')===(ty||''));
function cfg(hub,tool){const id=`cfg-${hub}-${tool}`.replace(/\s/g,'');return get.id(id)||{id,kind:'entry',hub,tool,f:{t:'cfg'}};}
const sumBy=(list,f)=>list.reduce((n,x)=>n+(+x.f[f]||0),0);
const thisMonth=x=>(x.f.date||'').slice(0,7)===monthKey(today());
const thisWeek=x=>{const[a,b]=weekRange(todayK());return (x.f.date||'')>=a&&(x.f.date||'')<=b;};
const dueState=(x,f='every')=>{const last=x.f.last,ev=+x.f[f]||0;/* v428 · a visit already on the books isn't overdue */if(x.tool==='care'&&x.f.date&&x.f.date>=todayK())return{txt:`Booked ${mD(x.f.date)}`,over:false,left:daysBetween(todayK(),x.f.date)};/* v430 · past due with nothing booked is simply Overdue */if(x.tool==='care'&&ev){const l=last?daysBetween(todayK(),addK(last,ev)):-1;if(l<0)return{txt:'Overdue',over:true,left:l};}if(!ev)return{txt:last?`Last ${relDay(last)}`:'',over:false};if(!last)return{txt:'Not done yet',over:true,left:-1};const left=daysBetween(todayK(),addK(last,ev));return{txt:left<0?(left<-60?`${Math.round(-left/30)} months overdue`:`${-left} day${left<-1?'s':''} overdue`):left===0?'Due today':left>45?`Due ${dueMonth(addK(last,ev))}`:`In ${left} day${left>1?'s':''}`,over:left<=0,left};};
const dueMonth=d=>{const x=fromK(d);return MONL[x.getMonth()]+(x.getFullYear()!==today().getFullYear()?` ${x.getFullYear()}`:'');};
/* keep one calendar item in step with a hub record */
function syncCal(x,{title,start,end=null,yearly=false,color='sage',reminder=null}){if(x.f.added&&!x.f.calId)return;if(!start)return;const c=x.f.calId&&get.id(x.f.calId);if(c){c.title=title;c.start=start;c.end=end;put(c,{silent:true});return;}const r=create('allday',{title,notes:'',start,end,repeat:yearly?{type:'custom',unit:'year',n:1,end:null}:{type:'never',end:null},reminder,area:x.hub,color,icon:x.f&&x.f.kind==='Birthday'?'cake':null});x.f.calId=r.id;put(x,{silent:true});}
const newTask=(title,o={})=>create('task',Object.assign({title,notes:'',steps:[],date:null,time:null,repeat:{type:'never',end:null},reminder:null,deadline:null,priority:'normal',part:null,area:null,color:'sage',icon:null},o));
const GIFT_ST=['Idea','Bought','Wrapped','Given'],WIN_KINDS=['Shipped','Led','Improved','Helped','Learned'],JOB_ST=['Saved','Applied','Interviewing','Offer','Closed'];
const F=(id,label,type='text',extra={})=>Object.assign({id,label,type},extra);
const DATE=F('date','Date','date');

/* small pieces the tool screens are built from */
const later=()=>setTimeout(()=>App.refresh(),820);
/* section headers stay pinned under the status bar while their section scrolls by */
/* a section label's right side keeps actions and real figures; hints ("Bars fill until…") and bare counts ("2 dates") go */
const lblQuiet=r=>{const x=r.trim();return !/\d/.test(x)||/^\d+( [A-Za-z]+){0,2}$/.test(x);};
const lblClean=t=>typeof t!=='string'||/overdue|late|due/i.test(t)?t:t.replace(/ · \d+( of \d+)?( (left|more|planned|saved|ideas?|items?|portions?|dates?|done))?$/i,'');
const lblRow=(t,r)=>SectionLabel(lblClean(t),{sticky:true,count:typeof r==='string'&&/^\d+$/.test(r.trim())&&!lblQuiet(r)?r.trim():null,action:typeof r==='string'?(lblQuiet(r)||/^\d+$/.test(r.trim())?null:Caption(r)):typeof r==='number'?null:r||null});
const lnk=(label,fn,icon)=>Button(label,{variant:'link',size:'sm',icon,onclick:fn});
const bigN=(v,rest)=>Stat({value:v,label:rest||null,size:'lg'});
/* "all is well" labels say nothing; only a status that needs attention gets a pill */
const pill=(t,c='')=>!t||/^(On track|On pace|Up to date|All good)$/.test(t)?null:Chip(t,{variant:'status',as:'span',cls:'hpill '+(c||'neu')});
const AMBER='var(--mood-4)',RUST='var(--red)';
const meter=(f,{c,mark,tall}={})=>Progress(f,{tone:c||null,mark,size:tall?'lg':'md'});
const paceC=f=>f>=1?RUST:f>=.75?AMBER:null;
const tk=(on,fn,label)=>el('span',{class:'tick-hit'},tickBtn(on,fn,label));
const rowX=({l,t,s,sc,r,on,strike,big,hold})=>{const n=Row({as:'div',style:''},l||null,el(on?'button':'div',{class:'grow',style:'text-align:left',onclick:on||null},el('b',{style:`font-weight:${big?600:500}${strike?';color:var(--ink-3);text-decoration:line-through':''}`},t),s?el('small',{class:sc||null},s):null),r||null);return hold?withPress(n,hold):n;};
const rows=(list,fn)=>el('div',{class:'list'},list.map(fn));
const chipsH=(items,val,on)=>FilterRow(items,val,on,{cls:'hscroll'});
const btnP=(label,fn,extra={})=>{const{icon,...x}=extra;return Button(icon?[el('span',{style:'display:grid',html:ic(icon,IC.sm)}),label]:label,{variant:'primary',onclick:fn,...x});};
const btnL=(label,fn,extra={})=>Button(label,{variant:'secondary',onclick:fn,...extra});
const btns=(...b)=>el('div',{class:'btnrow2'},b);
const dtile=(dk,c='')=>DateBadge(dk,{tone:c==='warn'||c==='due'?'warn':null});const wkDays=dk=>{const a=weekRange(dk)[0];return Array.from({length:7},(_,i)=>addK(a,i));};
const PAL=['var(--red-soft)','var(--blue-soft)','var(--violet-soft)','var(--sage-100)','var(--amber-soft)','var(--a-travel-soft)','var(--a-relationships-soft)'];
const avatar=(name,sz=36)=>{const s=String(name||'?'),h=[...s].reduce((n,c)=>n+c.charCodeAt(0),0);return el('span',{class:'avi',style:`width:${sz}px;height:${sz}px;background:${PAL[h%PAL.length]}`,'aria-hidden':'true'},s[0].toUpperCase());};
const fmtH=m=>{m=Math.round(m||0);return m<60?`${m}m`:`${Math.floor(m/60)}h ${pad2(m%60)}m`;};
const mD=d=>{const x=fromK(d);return `${mdS(x)}`;};
const nextYearly=d=>{const t=today(),x=fromK(d);let n=new Date(t.getFullYear(),x.getMonth(),x.getDate());if(k(n)<todayK())n=new Date(t.getFullYear()+1,x.getMonth(),x.getDate());return k(n);};
const seasonOf=d=>['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Fall','Fall','Fall','Winter'][d.getMonth()];
const seasonEnd=d=>{const m=d.getMonth(),y=d.getFullYear();const e={Winter:new Date(m===11?y+1:y,1,28),Spring:new Date(y,4,31),Summer:new Date(y,7,31),Fall:new Date(y,10,30)}[seasonOf(d)];return k(e);};
const everyWord=n=>({1:'Daily',7:'Weekly',14:'Every 2 weeks',30:'Monthly',60:'Every 2 months',90:'Every 3 months',180:'Every 6 months',182:'Every 6 months',365:'Yearly'}[+n]||(+n%365===0?`Every ${+n/365} years`:+n%30===0?`Every ${+n/30} months`:+n%7===0?`Every ${+n/7} weeks`:`Every ${n} days`));
const stepper=(val,lo,hi,step,on,fmt=v=>v)=>Stepper(val,{min:lo,max:hi,step,format:fmt,onChange:on});
/* a module's line under its title earns its place only with a real figure: taglines and bare counts of what's listed below are left out */
const toolSub=s=>typeof s!=='string'?s:(!/\d/.test(s)||/^\d+ [A-Za-z]+(?: [A-Za-z]+)?\.?$/.test(s.trim()))?null:s;
/* v300 · module pages open with the same white add field as Organize; Enter opens the form with what you typed (Wins saves straight away) */
const toolAddOK=t=>{if(t.wheel||!t.fields||!t.fields.length)return false;const f0=t.fields[0].type==='select'?t.fields[1]:t.fields[0];return !!f0&&(f0.type==='text'||f0.type==='area');};
let toolHead=(page,hub,t,{sub,actions,add,ph}={})=>{page.append(pageHead(t.name,toolSub(sub)||null,{back:hub,to:'area',icon:t.icon,actions:actions||plusB(t.word,()=>entrySheet(hub,t))}));
  if(add===false||(add==null&&actions!=null)||!toolAddOK(t))return;const f0=t.fields[0].type==='select'?t.fields[1]:t.fields[0],w=t.word||'entry';
  page.append(addField(ph||`Add ${/^[aeiou]/i.test(w)?'an':'a'} ${w}`,'tool-new-'+t.id,v=>{if(v&&hub==='Career'&&t.id==='wins'){create('entry',{hub,tool:'wins',f:{what:v,kind:WIN_KINDS[0],impact:'',date:todayK()}});toast('Win saved');return;}entrySheet(hub,t,null,v?{preset:{[f0.id]:v}}:{});}));};
const plusB=(word,fn)=>IconButton(`New ${word}`,{cls:'green',html:ic('plus',IC.lg),onclick:fn});
const moreB=(label,fn)=>IconButton(label,{cls:'green',html:sv('<circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none"/>',22),onclick:fn});
const sVal=(key,def)=>{const S=App.state;return S['t_'+key]===undefined?def:S['t_'+key];};
const sSet=(key,v)=>{App.state['t_'+key]=v;App.refresh();};
const fileUrl=u=>/^www\./i.test(u)?'https://'+u:u;

/* v415 · one editor for every life area page: drag to order, switch a section off to hide it. Each area registers its sections here. */
const AREA_SECS={};
function secOrder(name){const A=AREA_SECS[name],S=A.secs.map(x=>x[0]),o=(A.get().order||[]).filter(x=>S.includes(x));
  S.forEach(x=>{if(!o.includes(x))o.push(x);});return o;}
/* v432 · every life area opens as just its modules and Goals, Habits, Tasks. The other cards stay off until you turn them on (Edit this page, or Settings › Life areas) */
const areaCardsOn=()=>get.settings().areaCards===true;
const secHidden=name=>{const h=AREA_SECS[name].get().hide;return h||(areaCardsOn()?[]:AREA_SECS[name].secs.map(x=>x[0]).filter(x=>x!=='modules'&&x!=='goals'));};
const areaPlain=name=>AREA_SECS[name]?!secShown(name).length:!areaCardsOn();
/* v420 · Modules and the Goals, Habits, Tasks switch always sit on top, so they can be hidden but not moved */
const SEC_TOP=['modules','goals'],SEC_TOPL={modules:'Modules',goals:'Goals, habits and tasks'};
const secShown=name=>secOrder(name).filter(x=>!SEC_TOP.includes(x)&&!secHidden(name).includes(x));
/* v416 · an empty card would only repeat its row in Modules, so it waits until there's something to show (or Modules is hidden) */
const secEmptyDup=(name,tool)=>!secHidden(name).includes('modules')||hubHidden(name).includes(tool);
function areaSecSheet(name){const A=AREA_SECS[name];let O=secOrder(name).filter(x=>!SEC_TOP.includes(x)),H=new Set(secHidden(name));const topBox=el('div',{class:'list crtopsecs'}),drawTop=()=>topBox.replaceChildren(...SEC_TOP.map(id=>el('div',{class:'row crrt'+(H.has(id)?' off':'')},el('span',{class:'grow'},el('b',{},SEC_TOPL[id])),swMake(!H.has(id),`Show ${SEC_TOPL[id]}`,v=>{v?H.delete(id):H.add(id);}))));
  openSheet({title:`Edit ${name}`,left:{label:'Cancel'},right:{label:'Save',closes:true,onclick:()=>{A.set({order:O,hide:[...SEC_TOP,...O].filter(x=>H.has(x))});App.refresh();}},build:b=>{const box=el('div',{class:'list crreord'});
    const draw=()=>box.replaceChildren(...O.map((id,i)=>{const label=A.secs.find(s=>s[0]===id)[1],r=el('div',{class:'row crro'+(H.has(id)?' off':''),'data-i':i},el('span',{class:'grow'},el('b',{},label)),swMake(!H.has(id),`Show ${label}`,v=>{v?H.delete(id):H.add(id);r.classList.toggle('off',!v);}),el('span',{class:'h','aria-label':`Move ${label}. Drag, or use the up and down arrow keys.`,role:'button',tabindex:0,html:ic('handle',IC.md)})),h=r.querySelector('.h');
      reorderable(h,r,box,()=>{const c=O.slice();O=[...box.children].map(n=>c[+n.dataset.i]);draw();});
      h.addEventListener('keydown',e=>{const j=i+(e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0);if(j===i||j<0||j>=O.length)return;e.preventDefault();[O[i],O[j]]=[O[j],O[i]];draw();box.children[j].querySelector('.h').focus();});return r;}));
    draw();drawTop();b.append(Caption('Turn a section off to hide it here; nothing in it is deleted.',{as:'p',style:'padding:0 var(--s1) var(--s3)'}),SectionLabel('Always on top'),topBox,SectionLabel('Below, in the order you like'),box,Button('Reset to default',{variant:'link',size:'sm',onclick:()=>{O=A.secs.map(s=>s[0]).filter(x=>!SEC_TOP.includes(x));H=new Set(areaCardsOn()?[]:O);draw();drawTop();}}));}});}

const HUBS={
 Health:{tools:[
  {id:'workouts',name:'Workouts',icon:'hour',word:'workout',view:vWorkouts,fields:[F('what','Workout'),F('min','Minutes','number'),F('miles','Distance (optional)','number',{blank:true}),F('feel','How it felt','select',{opts:['Steady','Easy','Hard']}),DATE],
   types:{routine:{word:'routine',fields:[F('what','Routine name'),F('kind','Type','select',{opts:['Strength','Cardio','Other']}),F('min','About how long (minutes)','number',{def:45}),F('ex','Exercises, one per line','area',{ph:'Bench press, 3 x 8, 140'})]}},
   title:x=>x.f.what,sub:x=>`${relDay(x.f.date)}${x.f.min?` · ${x.f.min} min`:''}`,sum:l=>`${l.filter(x=>!x.f.t).filter(thisWeek).length} this week`,tile:wkTile},
  {id:'meals',name:'Meals',icon:'list',word:'meal',view:vMeals,fields:[F('meal','Meal','select',{opts:['Dinner','Breakfast','Lunch','Snack']}),F('what','What'),F('tag','Tag','select',{opts:['None','Prep','Out']}),F('note','Note'),DATE],
   types:{recipe:{word:'recipe',fields:[F('what','Recipe'),F('min','Minutes','number',{blank:true}),F('serves','Serves','number',{blank:true}),F('ing','Ingredients, one per line','area'),F('how','Steps','area')]}},
   title:x=>x.f.what||x.f.meal,sub:x=>x.f.t==='recipe'?'Recipe':`${x.f.meal} · ${relDay(x.f.date)}`,sum:l=>`${l.filter(x=>x.f.date===todayK()).length} logged today`,tile:mealTile},
  {id:'prep',name:'Meal prep',icon:'layers',word:'batch',view:vPrep,fields:[F('what','Dish'),F('servings','Portions made','number',{def:4}),F('left','Portions left','number',{def:4}),F('where','Kept in','select',{opts:['Fridge','Freezer']}),F('date','Cooked on','date'),F('useBy','Eat by (optional)','date',{blank:true})],
   title:x=>x.f.what,sub:x=>`${x.f.left||0} left · ${x.f.where||'Fridge'}`,sum:l=>`${l.reduce((n,x)=>n+(x.f.tossed?0:(+x.f.left||0)),0)} portions ready`,tile:prepTile},
  {id:'measure',name:'Measurements',icon:'chart',word:'measurement',view:vMeasure,fields:[F('what','What you track (Blood pressure, top number)'),F('unit','Unit (mmHg, lb, bpm)')],title:x=>x.f.what,sub:x=>x.f.unit||'',sum:l=>`${l.length} tracked`,tile:()=>({v:'',sub:''})},
  {id:'care',name:'Care',icon:'heart',word:'appointment',view:vCare,recurring:true,fields:[F('what','Appointment or checkup'),F('who','Who it’s with'),F('date','Booked for','date',{blank:true}),F('time','Time','time',{blank:true}),F('every','Repeat every (days, optional)','number',{blank:true,long:true}),F('last','Last done','date',{blank:true}),F('qs','Questions to ask','area',{ph:'One per line'}),F('visit','Notes from the visit','area',{ph:'What they said, next steps'})],
   types:{med:{word:'medication',fields:[F('what','Name'),F('time','When','time',{def:'08:00'}),F('note','How (1 tablet, with food)'),F('supply','Days of supply left','number',{blank:true})]},provider:{word:'provider',fields:[F('what','Name'),F('org','Company or practice'),F('addr','Office address'),F('phone','Phone'),F('note','Notes')]},pharmacy:{word:'pharmacy',fields:[F('what','Pharmacy','text',{ph:'Walgreens'}),F('addr','Address'),F('phone','Phone'),F('note','Notes')]},ins:{word:'insurance plan',photos:true,fields:[F('what','Plan (Medical, Dental, Vision)'),F('carrier','Insurance company'),F('member','Member ID'),F('group','Group number'),F('phone','Member services phone'),F('note','Note','area')]}},
   after:x=>{if(!x.f.t&&x.f.date)syncCal(x,{title:x.f.what,start:x.f.date,color:'plum'});},
   title:x=>x.f.what,sub:x=>[dueState(x).txt,x.f.who].filter(Boolean).join(' · '),sum:l=>{const n=l.filter(x=>!x.f.t&&dueState(x).over).length;return n?`${n} due`:'All up to date';},tile:careTile},
  {id:'checkin',name:'Daily check-in',icon:'clip',say:'Energy, water and sleep in a few taps each day.',word:'check-in',view:vCheckin,fields:[F('e','Energy','select',{opts:['OK','Low','Good']}),F('water','Water (glasses)','number',{def:0}),F('sleep','Sleep (hours)','number',{def:7}),F('note','A note'),DATE],
   title:x=>`Energy ${eOf(x)}`,sub:x=>`${relDay(x.f.date)} · ${x.f.sleep} hrs sleep${x.f.note?' · '+x.f.note:''}`,sum:l=>l.some(x=>x.f.date===todayK())?'Done today':'Not yet today'}],
  high:()=>{const c=cfg('Health','workouts').f.target||3,w=ofType('Health','workouts','').filter(thisWeek).length;return w?['chart',w>=c?`You hit your workout target this week`:`${w} of ${c} workouts this week`]:null;},up:healthUp},
 Finances:{tools:[
  {id:'spending',name:'Spending',icon:'chart',word:'expense',view:vSpending,fields:[F('what','What for','text',{ph:'Groceries, coffee, a gift'}),F('amount','Amount','number'),F('cat','Category','select',{opts:()=>SPEND_CATS}),DATE,F('tax','For taxes','select',{opts:['','Tax-deductible']})],title:x=>x.f.what||x.f.cat,sub:x=>`${catOf(x)} · ${relDay(x.f.date)}`,trail:x=>money(x.f.amount),sum:l=>`${money(sumBy(l.filter(thisMonth),'amount'))} this month`,tile:spendTile},
  {id:'income',name:'Income',icon:'m_income',word:'income',view:vIncome,fields:[F('what','Source','text',{ph:'Paycheck, a client, a refund'}),F('amount','Amount','number'),DATE],types:{source:{word:'regular income',fields:[F('what','Source','text',{ph:'Paycheck'}),F('amount','About how much each time (take-home)','number'),F('every','How often','select',{opts:['Every 2 weeks','Weekly','Twice a month','Monthly']}),F('start','Your last or next payday','date',{def:todayK()}),F('day2','If twice a month, the other payday (day of the month)','number',{blank:true}),F('acct','Deposits into','text',{ph:'Checking, savings…'}),F('end','Ends (optional)','date',{blank:true})]}},title:x=>x.f.what,sub:x=>x.f.t?x.f.every:relDay(x.f.date),trail:x=>money(x.f.amount),sum:()=>`${money0(incIn(monthKey(today())))} this month`,tile:()=>({v:'',sub:''})},
  {id:'bills',name:'Bills',icon:'cal',word:'bill',view:vBills,fields:[F('what','Bill'),F('amount','Amount','number'),F('day','Due day of month','number',{def:1}),F('pay','How it’s paid','select',{opts:['Pay by hand','Autopay']}),F('acct','From account')],
   types:{sub:{word:'subscription',fields:[F('what','Subscription'),F('amount','Cost a month','number'),F('day','Renews on day of month (optional)','number',{blank:true}),F('note','Note (renews, last used)'),F('trial','Free trial ends','date',{blank:true}),F('flag','Flag to review','select',{opts:['No','Yes']})]}},
   title:x=>x.f.what,sub:x=>x.f.t==='sub'?'Subscription':`Due on the ${x.f.day}`,trail:x=>money(x.f.amount),sum:l=>{const b=billDays();return b.length?`${money0(b.reduce((n,o)=>n+(+o.x.f.amount||0),0))} next 30 days`:`${l.filter(x=>!x.f.t).length} bills`;},tile:billTile},
  {id:'savings',name:'Savings',icon:'target',word:'savings goal',view:vSavings,fields:[F('what','Saving for'),F('target','Target','number'),F('saved','Saved so far','number',{def:0}),F('monthly','Plan each month','number',{blank:true}),F('by','By when','date',{blank:true})],title:x=>x.f.what,sub:x=>`${money(x.f.saved)} of ${money(x.f.target)}${x.f.proj&&get.id(x.f.proj)?' · for a goal':''}`,sum:l=>`${money(sumBy(l,'saved'))} saved`,tile:saveTile},
  {id:'networth',name:'Net worth',icon:'m_worth',word:'account',view:vNetWorth,legacy:'snap',fields:[F('what','Account'),F('note','Note'),F('group','Type','select',{opts:['Cash','Investments','Debts']}),F('val','Balance (debts as a positive number)','number',{def:0})],t:'acct',
   types:{snap:{word:'snapshot',fields:[F('assets','Assets','number'),F('debts','Debts','number',{def:0}),DATE]}},
   title:x=>x.f.what||money((+x.f.assets||0)-(+x.f.debts||0)),sub:x=>x.f.what?(x.f.group||''):relDay(x.f.date),sum:l=>money0(nwNow().now),tile:nwTile}],
  high:()=>{const p=spendPlan(),s=spendSum(monthKey(today()));return p>0&&s<p?['chart',`${money0(p-s)} left in your spending plan`]:null;},up:finUp,eye:true},
 Home:{tools:[
  {id:'chores',name:'Chores',icon:'task',word:'chore',view:vChores,recurring:true,fields:[F('what','Chore'),F('room','Room','select',{opts:['Kitchen','Bathroom','Living','Bedroom','Laundry','Outdoor','Other']}),F('every','Every (days)','number',{def:7}),F('min','Minutes','number',{def:10}),F('last','Last done','date',{blank:true})],title:x=>x.f.what,sub:x=>dueState(x).txt,sum:l=>{const n=l.filter(x=>dueState(x).over).length;return n?`${n} due`:'All caught up';},tile:choreTile},
  {id:'upkeep',name:'Upkeep',icon:'gear',word:'upkeep item',view:vUpkeep,recurring:true,fields:[F('what','Upkeep item'),F('note','Note (filter size, how many)'),F('every','Every (days)','number',{def:90}),F('last','Last done','date',{blank:true})],
   types:{season:{word:'seasonal check',fields:[F('what','Check'),F('note','Note'),F('season','Season','select',{opts:()=>{const s=seasonOf(today());return [s,...['Spring','Summer','Fall','Winter'].filter(x=>x!==s)];}})]},service:{word:'service',photos:true,fields:[F('what','What was done'),F('note','Who or how'),F('cost','Cost','number',{def:0}),DATE]}},
   title:x=>x.f.what,sub:x=>dueState(x).txt,sum:l=>{const n=l.filter(x=>!x.f.t&&dueState(x).over).length;return n?`${n} due`:'Nothing due';},tile:upkeepTile},
  {id:'info',name:'Home info',icon:'books',word:'appliance',view:vInfo,legacy:'ess',t:'app',photos:true,fields:[F('what','Appliance'),F('room','Where'),F('warranty','Warranty ends','date',{blank:true}),F('model','Model'),F('serial','Serial'),F('bought','Bought','date',{blank:true}),F('part','Parts'),F('url','Manual link')],
   types:{pro:{word:'pro',fields:[F('what','What they do'),F('who','Name'),F('phone','Phone'),F('note','Last job'),F('again','Hire again','select',{opts:['Yes','No']})]},ess:{word:'detail',photos:true,fields:[F('what','What (Wi-Fi, water shutoff…)'),F('val','Details','area'),F('secret','Hide until tapped','select',{opts:['No','Yes']})]}},
   title:x=>x.f.what,sub:x=>x.f.val||x.f.room||x.f.who||'',sum:l=>{const n=ofType('Home','info','app').filter(x=>x.f.warranty&&daysBetween(todayK(),x.f.warranty)>=0&&daysBetween(todayK(),x.f.warranty)<=60).length;return n?`${n} warrant${n>1?'ies end':'y ends'} soon`:`${l.length} saved`;},tile:infoTile},
  {id:'vehicle',name:'Vehicle',icon:'hour',word:'service',view:vVehicle,photos:true,fields:[F('what','Service or repair'),DATE,F('note','Shop and notes'),F('cost','Cost','number',{blank:true}),F('mo','Repeat every (months)','number',{blank:true})],
   types:{due:{word:'upcoming item',fields:[F('what','What'),F('note','Note'),F('date','By','date',{blank:true})]},crash:{word:'accident',photos:true,fields:[F('what','What happened'),DATE,F('time','Time'),F('where','Where'),F('who','Other driver’s name'),F('phone','Their phone'),F('addr','Their address'),F('olic','Their license number'),F('ocar','Their car'),F('plate','Their plate'),F('oins','Their insurance and policy number'),F('rep','Police report number'),F('wit','Witnesses','area'),F('claim','Your claim number'),F('cost','What you paid','number',{blank:true}),F('note','Notes','area')]}},
   title:x=>x.f.what,sub:x=>relDay(x.f.date),trail:x=>x.f.cost?money(x.f.cost):'',sum:()=>{const n=hmSvcNext()[0];if(n)return n.late?`${n.what} overdue`:`${n.what} due ${mD(n.date)}`;const l=hmSvcLog()[0];return l?`Last: ${l.f.what}`:'No service logged';},tile:vehicleTile}],
  high:()=>{const s=seasonOf(today()),a=ofType('Home','upkeep','season').filter(x=>x.f.season===s);if(!a.length)return null;const y=today().getFullYear(),d=a.filter(x=>(x.f.doneY||{})[y]).length,left=Math.ceil(daysBetween(todayK(),seasonEnd(today()))/7);return['leaf',`${s} checklist: ${d} of ${a.length} done${left>0?`, ${left} week${left>1?'s':''} left`:''}`];},up:homeUp},
 Relationships:{tools:[
  {id:'people',name:'People',icon:'heart',word:'person',view:vPeople,recurring:true,fields:[F('what','Name'),F('circle','Circle','select',{opts:['Family','Friends','Work','Other']}),F('phone','Phone'),F('every','Reach out every (days)','number',{def:30}),F('last','Last in touch','date',{blank:true}),F('topics','Talk about next time','area'),F('note','Notes','area')],title:x=>x.f.what,sub:x=>[x.f.circle||x.f.rel,dueState(x).txt].filter(Boolean).join(' · '),sum:l=>{const n=l.filter(x=>dueState(x).over).length;return n?`${n} to reach out to`:`${l.length} people`;},tile:peopleTile},
  {id:'dates',name:'Dates',icon:'cal',word:'date',view:vDates,fields:[F('what','Whose or what (Mom’s birthday)'),F('kind','Kind','select',{opts:['Birthday','Anniversary','Milestone','Other']}),F('date','Date (use the real year if you know it)','date'),F('note','Note')],
   after:x=>syncCal(x,{title:x.f.what,start:x.f.date,yearly:true,color:'plum',reminder:6*1440+15*60}),title:x=>x.f.what,sub:x=>relDay(nextYearly(x.f.date)),sum:l=>{const tk=todayK(),u=l.filter(x=>x.f.date).map(x=>{const d=fromK(x.f.date),y=today().getFullYear();let n=k(new Date(y,d.getMonth(),d.getDate()));if(n<tk)n=k(new Date(y+1,d.getMonth(),d.getDate()));return{x,n};}).sort((a,b)=>a.n<b.n?-1:1)[0];return u?`${u.x.f.what} ${u.n===tk?'today':mD(u.n)}`:`${l.length} saved`;},tile:dateTile},
  {id:'gifts',name:'Gifts',icon:'star',word:'gift idea',view:vGifts,fields:[F('what','Gift'),F('who','For (leave empty to keep as an idea)'),F('occ','Occasion','select',{opts:['Holidays','Birthday','Other']}),F('price','Price','number',{blank:true}),F('status','Status','select',{opts:GIFT_ST})],title:x=>x.f.what,sub:x=>[x.f.who,x.f.status].filter(Boolean).join(' · '),sum:l=>`${l.filter(x=>x.f.status==='Idea').length} ideas`,tile:giftTile}],
  high:()=>{const[a,b]=weekRange(todayK()),n=ofType('Relationships','people','').filter(x=>(x.f.logs||[]).some(d=>d>=a&&d<=b)).length;return n?['heart',`You reached out to ${n} ${n===1?'person':'people'} this week`]:null;},up:relUp},
 Career:{tools:[
  {id:'wins',name:'Wins',icon:'star',word:'win',view:vWins,fields:[F('what','What you got done','area'),F('kind','Type','select',{opts:WIN_KINDS}),F('impact','Impact (optional)'),DATE],title:x=>x.f.what,sub:x=>relDay(x.f.date),sum:l=>`${l.filter(thisMonth).length} this month`,tile:winTile},
  {id:'oneonones',name:'1:1s',icon:'heart',word:'series',view:vOnes,legacy:'past',t:'series',fields:[F('what','With (Manager, Mentor…)'),F('every','Every (days)','number',{def:14}),F('date','Next one','date'),F('time','Time','time',{blank:true})],
   types:{past:{word:'past 1:1',fields:[F('what','With'),F('note','Notes and follow-ups','area'),DATE]}},
   title:x=>x.f.what,sub:x=>`${relDay(x.f.date)}${x.f.note?' · '+x.f.note:''}`,sum:l=>`${l.length} logged`,tile:oneTile},
  {id:'skills',name:'Skills',icon:'chart',word:'skill',view:vSkills,fields:[F('what','Skill'),F('level','Level (1–5)','number',{def:1}),F('target','Target level','number',{def:3}),F('focus','Focus now','select',{opts:['No','Yes']}),F('note','How you’re building it')],
   types:{cert:{word:'certification',fields:[F('what','Certification'),F('state','Status','select',{opts:['Studying','Held']}),F('exam','Exam date','date',{blank:true}),F('mods','Modules','number',{blank:true}),F('done','Modules done','number',{def:0}),F('plan','Hours planned','number',{blank:true}),F('hours','Hours so far','number',{def:0}),F('renew','Renew or valid until','date',{blank:true}),F('cneed','Credits needed to renew','number',{blank:true}),F('cgot','Credits so far','number',{blank:true}),F('note','Note')]}},
   title:x=>x.f.what,sub:x=>x.f.t?(x.f.state||'Certification'):`Level ${x.f.level} of 5${x.f.note?' · '+x.f.note:''}`,sum:l=>`${l.length} tracked`,tile:skillTile},
  {id:'jobs',name:'Job search',icon:'project',word:'role',view:vJobs,fields:[F('what','Role'),F('co','Company'),F('status','Stage','select',{opts:JOB_ST}),F('next','Next step'),F('url','Link'),F('note','Notes','area'),DATE],title:x=>x.f.what,sub:x=>[x.f.co,x.f.status].filter(Boolean).join(' · '),sum:l=>`${l.filter(x=>x.f.status!=='Closed').length} open`,tile:jobTile}],
  high:()=>{const n=winsIn(quarterKey(today())).length;return n?['star',`${n} win${n>1?'s':''} logged this quarter`]:null;},up:careerUp},
 Learning:{tools:[
  {id:'reading',name:'Reading',icon:'books',word:'book',view:vReading,fields:[F('what','Title'),F('by','Author'),F('status','Status','select',{opts:['To read','Reading','Finished']}),F('pages','Pages','number',{blank:true}),F('page','On page','number',{blank:true}),F('note','Why this book'),F('finOn','Finished on','date',{blank:true})],
   after:x=>{if(x.f.t)return;if(x.f.status==='Finished'&&!x.f.finOn){x.f.finOn=todayK();put(x,{silent:true});}},
   types:{note:{word:'reading note',fields:[F('what','The note','area'),F('book','Book'),F('page','Page','number',{blank:true})]}},
   title:x=>x.f.what,sub:x=>[x.f.by,x.f.status].filter(Boolean).join(' · '),sum:l=>`${l.filter(x=>x.f.status==='Reading').length} reading now`,tile:readTile},
  {id:'courses',name:'Courses',icon:'project',word:'course',view:vCourses,fields:[F('what','Course'),F('type','Type','select',{opts:['Online course','Language app','In person','Other']}),F('lessons','Lessons','number',{blank:true}),F('done','Lessons done','number',{def:0}),F('min','Minutes a lesson','number',{def:20}),F('nextL','Next lesson'),F('url','Link')],title:x=>x.f.what,sub:x=>`${Math.round(coursePct(x)*100)}% done`,sum:l=>`${l.filter(x=>coursePct(x)<1).length} in progress`,tile:courseTile},
  {id:'review',name:'Flashcards',icon:'rep',word:'card',view:vReview,recurring:true,fields:[F('what','Question or idea','area'),F('a','Answer','area'),F('src','Source')],title:x=>x.f.what,sub:x=>dueState(x).txt,sum:l=>{const n=revDue().length;return n?`${n} to review`:'Nothing due';},tile:revTile},
  {id:'paths',name:'Paths',icon:'target',word:'path',view:vPaths,fields:[F('what','What you want to learn'),F('note','Steps, one per line (Book: Thinking in Systems)','area')],types:{interest:{word:'interest',fields:[F('what','What to learn next')]}},title:x=>x.f.what,sub:x=>x.f.t?'Interest':`${x.f.cur||0} of ${pathSteps(x).length} steps`,sum:l=>`${l.length} paths`,tile:pathTile}],
  high:()=>{const n=revStreak();return n>1?['spark',`Reviewed ${n} days in a row`]:null;},up:learnUp},
 Travel:{tools:[
  {id:'trips',name:'Trips',icon:'cal',word:'trip',view:vTrips,fields:[F('what','Where to'),F('kind','Kind of trip','select',{opts:['Personal','Work']}),F('status','Stage','select',{opts:['Planned','Dreaming','Done']}),F('date','Starts','date',{blank:true}),F('end','Ends','date',{blank:true}),F('who','Who with'),F('budget','Budget','number',{blank:true}),F('save','Saved so far (dreaming)','number',{blank:true}),F('note','Notes','area')],
   types:{book:{word:'booking',photos:true,fields:[F('bk','Type','select',{opts:()=>BK_TYPES}),F('what','What (Flight to Denver)'),F('date','Date','date'),F('time','Starts','time',{blank:true}),F('endT','Ends','time',{blank:true}),F('outDate','Check-out or return date','date',{blank:true}),F('outTime','Check-out or return time','time',{blank:true}),F('where','Where or flight number'),F('conf','Confirmation number'),F('cost','Cost','number',{blank:true}),F('need','Still needs booking','select',{opts:['No','Yes']}),F('note','Note','area')]}},
   after:tripAfter,onDelete:tripOnDelete,title:x=>x.f.what,sub:x=>[x.f.status,x.f.date?relDay(x.f.date):''].filter(Boolean).join(' · '),sum:()=>{const a=tripsAll(),n=a.filter(x=>tripLive(x)&&tripEnd(x)>=todayK()).length,d=a.filter(x=>x.f.status==='Dreaming').length;return [n?`${n} planned`:null,d?`${d} dreaming`:null].filter(Boolean).join(', ')||`${a.length} past`;},tile:()=>({v:'',sub:''})},
  {id:'packing',name:'Packing lists',icon:'list',word:'template',view:vPacking,always:true,fields:[F('what','List name','text',{ph:'Weekend trip, beach week'})],title:x=>x.f.what,sub:()=>'',sum:()=>`${dCount(packTemplates().length,'template')}`,tile:()=>({v:'',sub:''})},
  {id:'docs',name:'Travel documents',icon:'books',word:'document',view:vDocs,photos:true,fields:[F('what','What (Passport, Known traveler number)'),F('val','Number or details'),F('secret','Hide until tapped','select',{opts:['No','Yes']}),F('expires','Expires','date',{blank:true}),F('note','Note')],title:x=>x.f.what,sub:x=>x.f.note||'',sum:l=>`${l.length} saved`,tile:()=>({v:'',sub:''})}],up:()=>null},
 Recreation:{tools:[
  {id:'outings',name:'Outings',icon:'compass',word:'outing',view:vOutings,fields:[F('what','Where to go or what to do'),F('mins','About how long (minutes)','number',{blank:true}),F('cost','Cost (Free, $, $45)'),F('where','Setting','select',{opts:['Outdoors','Indoors']}),F('who','With','select',{opts:['Anyone','Solo','With friends']}),F('bucket','Bucket list','select',{opts:['No','Yes']}),F('note','Notes')],title:x=>x.f.what,sub:x=>[x.f.status,x.f.note].filter(Boolean).join(' · '),sum:l=>`${l.filter(x=>x.f.status!=='Been').length} to try`,tile:outingTile},
  {id:'hobbies',name:'Hobbies',icon:'heart',word:'hobby',view:vHobbies,fields:[F('what','Hobby'),F('perWeek','Sessions a week (optional)','number',{blank:true}),F('next','Working on or next up'),F('every','Remind every (days, optional)','number',{blank:true}),F('last','Last time','date',{blank:true})],
   types:{sess:{word:'session',fields:[F('what','Hobby'),F('min','Minutes','number',{def:30}),DATE]}},title:x=>x.f.what,sub:x=>x.f.t?`${x.f.min} min · ${relDay(x.f.date)}`:dueState(x).txt,sum:l=>`${ofType('Recreation','hobbies','').length} hobbies`,tile:hobbyTile},
  {id:'queue',name:'Movies, TV & more',icon:'list',word:'queue item',view:vQueue,fields:[F('what','Show, movie, game…'),F('type','Type','select',{opts:['Show','Movie','Documentary','Game','Board game','Podcast','Album','Music','Other']}),F('status','Status','select',{opts:['Up next','In progress','Finished']}),F('eps','Episodes this season','number',{blank:true}),F('ep','Episodes watched','number',{blank:true}),F('note','Note (length, season)'),F('from','Who recommended it'),F('where','Where it streams'),F('with','Watching with'),F('season','Season','number',{blank:true})],title:x=>x.f.what,sub:x=>[x.f.type,x.f.status].filter(Boolean).join(' · '),sum:l=>`${l.filter(x=>x.f.status==='Up next').length} up next`,tile:queueTile}],
  high:()=>{const n=ofType('Recreation','outings','').filter(x=>(x.f.doneOn||'').slice(0,7)===monthKey(today())).length;return n?['spark',`${n} outing${n>1?'s':''} this month`]:null;},up:recUp},
 'Personal growth':{tools:[
  {id:'compass',name:'Compass',icon:'compass',say:'The values you want to live by, in your own words.',word:'value',view:vCompass,fields:[F('what','A value you live by'),F('note','What it means to you','area')],title:x=>x.f.what,sub:x=>x.f.note,sum:l=>`${l.length} values`,tile:compassTile},
  {id:'wheel',name:'Wheel',icon:'m_wheel',say:'Rate each life area now and then, and see where you stand.',word:'wheel check',view:vWheel,wheel:true,fields:[],title:x=>relDay(x.f.date),sub:x=>{const v=Object.entries(x.f.scores||{});return v.length?`Average ${(v.reduce((n,e)=>n+e[1],0)/v.length).toFixed(1)} of 10`:'';},sum:l=>{const s=l.slice().sort((a,b)=>a.f.date<b.f.date?1:-1)[0];return s?`Last check ${relDay(s.f.date)}`:'Not rated yet';},tile:wheelTile},
  {id:'experiments',name:'Experiments',icon:'spark',word:'experiment',view:vExperiments,fields:[F('what','I’ll try'),F('why','To find out'),F('len','How many days','number',{def:14}),F('status','Status','select',{opts:['Running','Finished']}),F('result','What happened','area'),F('date','Starts','date')],title:x=>x.f.what,sub:x=>[x.f.status,x.f.result||x.f.why].filter(Boolean).join(' · '),sum:l=>`${l.filter(x=>x.f.status==='Running').length} running`,tile:expTile},
  {id:'lessons',name:'Lessons',icon:'books',word:'lesson',view:vLessons,fields:[F('lesson','What you learned','area'),F('area','Area','select',{opts:()=>['Unsorted',...(get.settings().areas||AREAS)]}),F('from','Where it came from'),DATE],title:x=>x.f.lesson,sub:x=>[relDay(x.f.date),x.f.from].filter(Boolean).join(' · '),sum:l=>`${l.length} kept`,tile:lessonTile}],
  high:()=>{const c=cfg('Personal growth','compass').f;return c.theme?['compass',`${today().getFullYear()} theme: ${c.theme}`]:null;},up:growthUp},
};
const toolOf=(hub,id)=>toolsOf(hub).find(t=>t.id===id);
function viewAreas(root){
  const page=el('div',{class:'page'}),areas=get.settings().areas||AREAS;
  page.append(pageHead('Life areas',null,{icon:'heart',actions:IconButton('Manage life areas',{cls:'green',html:ic('gear',IC.lg),onclick:()=>App.go('setpage',{id:'areas'})})}));
  const S=App.state,used=a=>{const c=areaRecords(a);return c.tasks.length+c.habits.length+c.goals.length+c.resources.length>0||get.all('entry').some(x=>x.hub===a&&!isCfg(x))||toolsOf(a).some(t=>!t.hide&&toolOn(a,t.id));};
  const quiet=areas.filter(a=>!used(a)),shown=S.areasAll?areas:areas.filter(used);const nexts=areaNexts();
  /* v369 · a grid of circles: each ring is this week's progress */page.append(areasGrid(shown));
  if(quiet.length)page.append(Button([S.areasAll?'Hide areas you haven’t started':`${quiet.length} more area${quiet.length===1?'':'s'} you haven’t started`,el('span',{style:'display:grid;'+(S.areasAll?'transform:rotate(-90deg)':'transform:rotate(90deg)'),html:ic('chevr',IC.xs)})],{variant:'link',style:'margin:var(--nudge) var(--s1) 0',onclick:()=>{S.areasAll=!S.areasAll;App.refresh();}}));
  {const loose=get.all('resource').filter(r=>!r.area&&!r.archived);if(loose.length)page.append(lblRow('Resources without an area'),Caption('Give each one a life area and it moves there.',{as:'p',style:'margin:calc(var(--nudge) * -1) var(--s1) var(--s2)'}),el('div',{class:'list'},loose.map(r=>resRow(r))));}
  root.append(page);
}
/* the next thing coming up in each life area over the next two weeks, and how many land this week */
function areaNexts(){const tk=todayK(),we=k(addD(weekStartOf(today()),6)),first={},n={};
  for(let i=0;i<14;i++){const d=addK(tk,i),x=dayItems(d);[...x.allDay,...x.timed,...x.anytime].forEach(e=>{if(e.kind==='habit'||e.kind==='routine'||e.done||e.kind==='trip')return;if(d===tk&&e.time!=null&&e.time+(e.dur||30)<nowMin())return;const r=e.rec||{};const ar=e.area||r.area||(e.kind==='task'?areaOfTask(r):null)||(r.hub)||null;if(!ar)return;if(!first[ar])first[ar]={t:e.title,d,tm:e.time};if(d<=we)n[ar]=(n[ar]||0)+1;});}
  const out={};Object.keys(first).forEach(a=>{const f=first[a];out[a]=`${f.t} ${f.d===tk?(f.tm!=null?'at '+fmtT(f.tm):'today'):relDay(f.d).replace(/^Tomorrow$/,'tomorrow')}${(n[a]||0)>1?` · ${n[a]} this week`:''}`;});return out;}
function areaRecords(a){return{tasks:get.all('task').filter(r=>r.area===a&&isOpenTask(r)),habits:get.all('habit').filter(r=>r.area===a),goals:get.all('goal').filter(r=>r.area===a),resources:get.all('resource').filter(r=>r.area===a)};}
function hubHidden(name){const s=get.settings(),off=(s.hubHidden||{})[name]||[],on=(s.hubShown||{})[name]||[];return[...off,...toolsOf(name).filter(t=>t.optIn&&!on.includes(t.id)).map(t=>t.id)];}
function viewArea(root,name){
  if(!name){viewAreas(root);return;}
  markGs('area');
  if(name==='Health')(typeof viewHealth2==='function'?viewHealth2:viewHealth)(root);else if(name==='Home'&&typeof viewHome2==='function')viewHome2(root);else if(name==='Finances'&&typeof viewFinances2==='function')viewFinances2(root);else if(name==='Relationships'&&typeof viewRel2==='function')viewRel2(root);else if(name==='Recreation'&&typeof viewRec2==='function')viewRec2(root);else if(name==='Travel')(typeof viewTravel2==='function'?viewTravel2:viewTravel)(root);else if(name==='Personal growth'&&typeof viewGrowth2==='function')viewGrowth2(root);else if(name==='Career'&&typeof viewCareer==='function')viewCareer(root);else if(name==='Learning'&&typeof viewLearning==='function')viewLearning(root);else if(DASH_SPECS[name])viewDash(root,name);else viewDashPlain(root,name);
  /* v369 · three numbers for this week, pause and color (v391 · Career has its own hero instead) */if(!areaPlain(name)&&!root.querySelector('.asinv')&&name!=='Career'&&name!=='Learning'&&name!=='Health'&&name!=='Home'&&name!=='Finances'&&name!=='Relationships'&&name!=='Recreation'&&name!=='Travel'&&name!=='Personal growth')try{const pg0=root.querySelector('.page'),h0=pg0&&pg0.querySelector('.pghead,.pagehead,header,h1');const nums=areaNumbers(name);if(pg0){const anchor=pg0.querySelector('.attabs')||(h0?(h0.closest('.page>*')||h0):null);if(anchor&&anchor.parentElement===pg0)anchor.after(nums);else pg0.prepend(nums);}}catch(e){console.warn(e);}
  /* v282 · Inbox ideas given this life area wait at the bottom of its page */
  const ideas=get.all('idea').filter(i=>i.area===name&&!(i.snooze&&i.snooze>todayK())),pg=root.querySelector('.page');
  if(ideas.length&&pg)pg.append(SectionLabel(`Ideas · ${ideas.length}`),el('div',{class:'list'},ideas.map(i=>Row({onclick:()=>captureSheet(i)},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},typeof ideaTitle==='function'?ideaTitle(i):i.title),el('small',{},`In Inbox · ${shortAgo(i.createdAt)}`)),RowEnd('chevron')))));
}
/* one form builder shared by every hub record */
const optsOf=f=>typeof f.opts==='function'?f.opts():f.opts;
/* v423 · "how often" is a few taps, not a number of days to work out; Other still takes any number */
const RHYTHMS=[[7,'Weekly'],[14,'2 weeks'],[30,'30 days'],[60,'60 days'],[90,'90 days'],[180,'6 months'],[365,'1 year']];
const isRhythm=f=>f.type==='number'&&/^(every|feed)$/.test(f.id)&&/days/i.test(f.label);
function rhythmField(f,D,update){const L=f.long?RHYTHMS.filter(x=>x[0]>=30):RHYTHMS,near=n=>n===182||n===183?180:n===91||n===92?90:n,box=el('div',{class:'chips rhythm',role:'group'}),none=f.blank||/optional|blank/i.test(f.label);
  const name=f.label.replace(/\s*\(.*\)\s*$/,'').replace(/^Every how many days$/,'How often').replace(/^Every$/,'How often');
  const set=v=>{D[f.id]=v;update();draw();},draw=()=>{const n=near(+D[f.id]||0),known=L.some(x=>x[0]===n);box.replaceChildren(...[none?Chip(f.none||'Never',{selected:!n,onclick:()=>set('')}):null,...L.map(([v,l])=>Chip(l,{selected:n===v,'aria-pressed':String(n===v),onclick:()=>set(v)})),Chip(n&&!known?everyWord(n):'Other…',{selected:!!n&&!known,onclick:()=>askFields({title:name,addLabel:'Use',D:{n:n||''},req:false,fields:[F('n','Number of days','number')],save:X=>{const v=Math.round(+X.n);if(v>0)set(v);}})})].filter(Boolean));};draw();box.setAttribute('aria-label',name);
  return el('div',{class:'field segfield',id:`f-x-${f.id}`},el('span',{class:'eyebrow'},name),box);}
function renderFields(body,fields,D,update){
  let firstInput=null;
  fields.forEach(f=>{const id=`f-x-${f.id}`;let input;if(isRhythm(f)){body.append(rhythmField(f,D,update));return;}
    if(f.type==='select'&&f.id==='mood'&&optsOf(f).join()===MOODS.join()){body.append(el('div',{class:'field'},el('span',{class:'eyebrow'},f.label),moodPicker(D[f.id],v=>{D[f.id]=v;update();})));return;}
    if(f.type==='date'||f.type==='time'){body.append(Field({label:f.label,type:f.type,id,value:D[f.id]||'',hint:(/^(ready|due|decide)$/.test(f.id)&&D[f.id]&&D[f.id]<todayK()?'This date has passed':null)||f.hint||null,clear:f.blank||f.type==='time'||f.id==='last',onInput:v=>{D[f.id]=v;update();}}));return;}
    /* short choices (up to three) are a segmented control, not a system picker */
    if(f.type==='select'&&!f.multi){const o=optsOf(f);if(o.length>=2&&o.length<=3&&o.every(x=>String(x).length<=12)){if(!o.includes(D[f.id]))D[f.id]=o[0];body.append(el('div',{class:'field segfield'},el('span',{class:'eyebrow'},f.label),seg(o.map(x=>[x,x]),D[f.id],v=>{D[f.id]=v;update();})));return;}}
    if(f.type==='select'){const o=optsOf(f);input=el('select',{id,onchange:e=>{D[f.id]=e.target.value;update();}},o.map(x=>{const op=el('option',{value:x},x);if(D[f.id]===x)op.selected=true;return op;}));}
    else if(f.type==='area'){body.append(fieldNotes(id,f.label,f.ph||'',D[f.id]||'',v=>{D[f.id]=v;update();}));return;}
    else{const kb=fieldKeyboard(f);input=el('input',{id,type:kb.type,inputmode:kb.mode,autocapitalize:kb.cap,autocorrect:kb.cap?'off':null,spellcheck:kb.cap?'false':null,value:D[f.id]??'',placeholder:f.ph||null,autocomplete:'off',oninput:e=>{D[f.id]=f.type==='number'?numIn(e.target.value):e.target.value;update();}});if(!firstInput&&f.type==='text')firstInput=input;}/* v389 · a text field's example (ph) shows as a hint under its label */
    /* money fields show the currency in front */
    if(f.type==='number'&&/^(price|amount|cost|budget|value)$/i.test(f.id))input=el('span',{class:'moneyin'},el('span',{class:'cur','aria-hidden':'true'},get.settings().currency||'$'),input);
    body.append(Field({label:f.label,control:input,hint:f.hint||null}));});
  chainEnter(body);
  return firstInput;
}
// Keyboard per field: whole numbers get the 0–9 pad, amounts/measures the decimal pad, phones the phone pad, links the URL keyboard, IDs no autocorrect.
const WHOLE_IDS=new Set(['every','day','day2','min','servings','left','supply','water','level','mods','done','cneed','cgot','pages','page','lessons','serves','atMiles']);
const ID_IDS=new Set(['member','group','conf']);
function fieldKeyboard(f){
  if(f.type==='number')return {type:'text',mode:WHOLE_IDS.has(f.id)||/days|minutes|level|portions|glasses/i.test(f.label)?'numeric':'decimal'};
  if(f.type==='date'||f.type==='time')return {type:f.type,mode:null};
  if(f.id==='phone'||/phone/i.test(f.label))return {type:'tel',mode:'tel'};
  if(f.id==='url'||/^link$/i.test(f.label))return {type:'url',mode:'url'};
  if(ID_IDS.has(f.id))return {type:'text',mode:null,cap:'characters'};
  return {type:'text',mode:null};
}
// Number fields are text inputs (no desktop spinners or scroll-wheel changes); tolerate pasted "$1,250.75".
function numIn(v){const t=String(v).replace(/[\s$,]/g,'');if(t==='')return '';const n=+t;return isNaN(n)?'':n;}
// Return key: "Next" moves to the next field, the last one says "Done" and closes the keyboard.
function chainEnter(body){const ins=[...body.querySelectorAll('input:not([type=date]):not([type=time]):not([type=checkbox])')];ins.forEach((inp,i)=>{const nx=ins[i+1];inp.setAttribute('enterkeyhint',nx?'next':'done');inp.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;e.preventDefault();if(nx)nx.focus();else inp.blur();});});}
function fieldDefaults(fields,D){fields.forEach(f=>{if(D[f.id]!==undefined)return;if(f.def!=null)D[f.id]=f.def;else if(f.type==='select')D[f.id]=optsOf(f)[0];else if(f.type==='date'&&f.id!=='last'&&!f.blank)D[f.id]=todayK();});return D;}
function askFields({title,fields,D={},save,addLabel='Save',word='change',isEdit=true,req=true,onClose}){fieldDefaults(fields,D);const titleF=fields.find(f=>f.type==='text'||f.type==='area');const can=()=>!req||!titleF||!!String(D[titleF.id]??'').trim();
  return formSheet({title,addLabel,D,word,isEdit,onClose,canAdd:can,commit:()=>save(D),build:(body,update)=>{renderFields(body,fields,D,update);}});}
function pickSheet(title,opts,on){if(opts.length<=4){menuAt(opts.map(([v,l])=>({label:l,onclick:()=>on(v)})));return;}Picker({title,items:opts,onPick:on});}
function entrySheet(hub,t,rec,{seed=null,after=null,type=null,preset=null}={}){
  if(t.wheel){wheelSheet(hub,t,rec);return;}
  if(hub==='Health'&&t.id==='workouts'&&(type==='routine'||(rec&&rec.f&&rec.f.t==='routine'))){workoutRoutineSheet(rec,{after});return;}
  const isEdit=!!rec,ty=type!==null?type:(isEdit?(rec.f.t||t.legacy||''):(t.t||'')),def=(t.types&&t.types[ty])||t,fields=def.fields,word=def.word||t.word,D=isEdit?clone(rec.f):fieldDefaults(fields,{});
  if(!isEdit&&ty)D.t=ty;
  if(!isEdit&&preset)Object.assign(D,preset);
  const titleF=fields[0].type==='select'?fields[1]:fields[0];
  /* v354 · a fresh journal entry starts with today’s prompt */if(!isEdit&&t.id==='journal'&&!D.note){try{D.note=journalPrompt();}catch(e){}/* v371 · or one from your week, by Claude */setTimeout(()=>{const ta=document.querySelector('.sheet.on textarea');if(!ta||ta.parentElement.querySelector('.c3jp'))return;ta.before(el('button',{class:'linkbtn small c3jp',type:'button',onclick:e=>{const bt=e.currentTarget;bt.textContent='Thinking…';c3JournalPrompt(p=>{ta.value=p;ta.dispatchEvent(new Event('input',{bubbles:true}));bt.textContent='Another prompt from my week';});}},'A prompt from my week'));},350);}
  if(seed){const raw=seed.title&&seed.title!=='Unnamed Idea'?seed.title:'',w=parseWhen(raw,new Date());D[titleF.id]=w.title||raw;const nf=fields.find(f=>['note','val','why','result'].includes(f.id)&&f.id!==titleF.id);if(nf&&seed.notes)D[nf.id]=seed.notes;const df=fields.find(f=>f.type==='date'&&f.id!=='last');if(df&&(w.date||w.deadline))D[df.id]=w.date||w.deadline;if((seed.photos||[]).length)D.photos=seed.photos;if(seed.f)Object.assign(D,seed.f);}
  const can=()=>titleF.type==='number'?true:!!String(D[titleF.id]??'').trim();
  const hasPhotos=def.photos||(t.photos&&def===t)||(D.photos||[]).length;
  formSheet({title:isEdit?`Edit ${word}`:`New ${word}`,addLabel:isEdit?'Save':'Add',D,word,isEdit,canAdd:can,commit:()=>{let r;if(isEdit){rec.f=D;r=rec;put(rec);toast('Saved');}else{r=create('entry',{hub,tool:t.id,f:D});toast(`Added to ${t.id==='queue'?'Watch & listen':t.name}`,null,'Undo',{open:dest('tool',{hub,tool:t.id})});after&&after();}if(t.after)t.after(r);},build:(body,update,i)=>{body.classList.add('esheet');
    const short=!isEdit&&!(OB_TEST()&&!window.__LIFEOS_INTROS__)&&fields.length>3&&!entries(hub,t.id).some(x=>(x.f.t||'')===(ty||''));
    const first=renderFields(body,short?fields.slice(0,3):fields,D,update);
    if(short){const more=el('div',{hidden:true});renderFields(more,fields.slice(3),D,update);const tg=el('button',{class:'ob-more','aria-expanded':'false',onclick:()=>{more.hidden=!more.hidden;tg.setAttribute('aria-expanded',String(!more.hidden));tg.querySelector('.chev').style.transform=more.hidden?'':'rotate(90deg)';}},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'More details'),el('small',{},andList(fields.slice(3).map(f=>f.label.replace(/\s*\(.*\)$/,'').toLowerCase())).replace(/^./,c=>c.toUpperCase()))),RowEnd('chevron'));body.append(tg,more);}
    if(hasPhotos)body.append(SectionLabel('Photos'),photosEditor(D));
    if(isEdit)body.append(el('button',{class:'delete',onclick:()=>{const c=clone(rec),cal=rec.f.calId&&get.id(rec.f.calId),cc=cal&&clone(cal),un=t.onDelete?t.onDelete(rec):null;if(cal)remove(cal.id,{silent:true});remove(rec.id);i.close();toast('Deleted',()=>{put(c);if(cc)put(cc);if(un)un();App.refresh();});}},`Delete ${word}`));else if(first&&!first.value)focusIfKeyboard(first);}});
}
function wheelSheet(hub,t,rec){const areas=(get.settings().areas||AREAS),D=rec?clone(rec.f):{date:todayK(),scores:Object.fromEntries(areas.map(a=>[a,5]))},isEdit=!!rec;let box;const ctx=formCtx(()=>draw());const draw=()=>{box.innerHTML='';areas.forEach(a=>box.append(ctx.row(a,'leaf',a,null,{expand:false,trailing:ctx.stepper(D.scores[a]??5,1,10,v=>{D.scores[a]=v;draw();})})));};
  const inst=openSheet({title:'Rate your life areas',left:{label:'Cancel'},right:{label:'Save',onclick:()=>{if(isEdit){rec.f=D;put(rec);}else create('entry',{hub,tool:t.id,f:D});inst.close();toast('Saved');}},build:b=>{box=el('div',{class:'group'});b.append(Caption('1 is struggling. 10 is thriving. Be honest, it’s only for you.',{as:'p'}),box);draw();}});}
function viewTool(root,hub,id){
  const t=toolOf(hub,id);if(!t){App.back('areas');return;}const page=el('div',{class:'page'});
  App.state.params=Object.assign({},App.state.params,{name:hub});
  if(toolFresh(hub,t))toolIntroPage(page,hub,t);else{t.view(page,hub,t);dedupeSub(page);quietTool(page);try{toolPageMenu(page,hub,t);}catch(e){console.warn(e);}const an=toolAfterNote(hub,t);if(an){const h=page.firstElementChild;if(h)h.after(an);else page.prepend(an);}}root.append(page);
}

/* a module's line under its title goes when every figure in it is shown again on the page below */
function dedupeSub(page){const h=page.querySelector('header'),sub=h&&h.querySelector(':scope>.small.muted');if(!sub)return;const nums=(sub.textContent.match(/[$€£]?\d[\d,.]*/g)||[]);if(!nums.length)return;const rest=' '+[...page.children].filter(x=>x!==h).slice(0,2).map(x=>x.textContent).join(' ')+' ';if(nums.every(n=>new RegExp('(^|[^\\d.,])'+n.replace(/[$.]/g,'\\$&')+'(?![\\d,])').test(rest)))sub.remove();}

/* one quiet pass over every module page:
   empty sections become a single add row, one-time hints go, and a label with nothing under it goes too */
function quietTool(page){
  page.querySelectorAll('.empty').forEach(e=>{const b=e.querySelector('button'),t=(e.querySelector('b')||{}).textContent||'';
    const n=b?el('button',{class:'qempty',onclick:()=>b.click()},el('span',{class:'pplus',html:ic('plus',IC.xs)}),b.textContent.replace(/^\+\s*/,'').trim()):el('p',{class:'qempty muted'},t);e.replaceWith(n);});
  [...page.children].forEach(x=>{if(x.matches('p.small.muted,p.muted,div.small.muted')&&!/\d/.test(x.textContent)&&!x.querySelector('button,a,input'))x.remove();});
  [...page.children].forEach(x=>{if(x.matches('.sh2')&&x.nextElementSibling&&x.nextElementSibling.querySelector(':scope>.qempty,:scope.qempty')){const a=x.querySelector(':scope>button,:scope>.linkbtn');if(a&&x.children.length>1)a.remove();}});
  [...page.children].forEach(x=>{if(!x.matches('.sh2,.lbl,.sect'))return;const nx=x.nextElementSibling;if(!nx||nx.matches('.sh2,.lbl,.sect'))x.remove();});
  /* one stat card per module: the first one stays */
  {const st=[...page.children].filter(x=>x.matches('.mhead,.stat3,div:has(>.mhead)'));st.slice(1).forEach(x=>x.remove());page.querySelectorAll('.mhead .ring').forEach(r=>r.remove());}
  /* copy, share and export buttons live in the … menu, not on the page */
  page._extra=[];page.querySelectorAll('button.btn,button.chip').forEach(b=>{const tx=b.textContent.trim();if(!/^(Copy|Share|Export)\b/.test(tx)||b.closest('.li,.row,.dfact'))return;page._extra.push({label:tx,icon:'share',onclick:()=>b.click()});const host=b.parentElement;b.remove();if(host&&host!==page&&!host.children.length&&!host.textContent.trim())host.remove();});
  /* the + at the top adds; a second big "Log …" button only earns its place on an empty page */
  if(page.querySelector('.list .li,.list .row,.rows .row,.list button'))[...page.children].forEach(x=>{if(x.matches('button.btn.primary')&&/^(\+\s*)?(Log|Add|New)\b/.test(x.textContent.trim()))x.remove();});
}
