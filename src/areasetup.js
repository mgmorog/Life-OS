/* ---------- v380 · Life area setup: three plain steps instead of a wall of empty modules ----------
   Each area asks what you want help with (goals in everyday words), a couple of details that make a
   first real entry, then shows what's on, offers Today cards, and keeps the rest under "Add later".
   Goals turn on only their modules; the area's other everyday modules are tucked away until asked for. */
const AS_ICON={pay:'cal',spend:'chart',save:'target',worth:'coins',move:'habit',eat:'list',care:'shield',feel:'spark',sleep:'moon',chores:'check',upkeep:'time',info:'archive',car:'car',touch:'users',dates:'cal',gifts:'gift',wins:'star',ones:'users',skills:'target',jobs:'flag',read:'books',course:'list',memo:'spark',path:'compass',trip:'plane',docs:'archive',points:'star',out:'compass',hobby:'heart',watch:'play',food:'list',compass:'compass',wheel:'target',exp:'spark',lessons:'bookmark',journal:'edit',renew:'time',paper:'archive',accts:'list',ins:'shield',school:'cal',sizes:'list',allow:'coins',pet:'heart',walks:'habit',vol:'users',give:'gift',faith:'leaf'};
/* g(id,title,sub,mods,{ask,today}) · ask: {tool,type,keys,labels,defs,head} makes a first entry; {cfg:tool,...} sets the module's settings */
const asG=(id,t,sub,mods,o={})=>Object.assign({id,t,sub,mods},o);
const AREA_SETUP={
  Health:[asG('move','Move more','A few workouts a week, on days that suit you',['workouts'],{today:['workouts'],ask:{cfg:'workouts',head:'Move more',fields:[['target','Workouts a week','number',{def:3}]]}}),
    asG('eat','Eat better','Plan meals and keep a few go-to recipes',['meals']),
    asG('care','Stay on top of appointments and meds','Checkups, refills and reminders',['care'],{ask:{tool:'care',type:'med',head:'A medication or vitamin, if you take one',keys:['what','time'],labels:{what:'Name'}}}),
    asG('feel','Notice how I feel','A ten-second check-in each day',['checkin'],{today:['checkin']}),
    asG('sleep','Sleep better','When you went to bed, when you got up, how rested you feel',['sleep'])],
  Finances:[asG('pay','Know when I get paid and what’s due','Your next payday and the bills before it',['income','bills'],{today:['income'],ask:{tool:'income',type:'source',head:'When do you get paid?',keys:['every','amount','start','acct','what'],labels:{every:'How often you’re paid',amount:'Take-home each payday',start:'Your next payday',what:'Source'},defs:{what:'Paycheck'}}}),
    asG('spend','See where my money goes','Log spending and watch it by category',['spending'],{today:['spending']}),
    asG('save','Save for something','A goal, a date, and how much to put aside',['savings'],{ask:{tool:'savings',head:'What are you saving for?',keys:['what','target','by']}}),
    asG('worth','Track what I own and owe','Accounts and debts in one number',['networth'])],
  Home:[asG('chores','Keep up with chores','A light rotation so nothing piles up',['chores'],{ask:{tool:'chores',head:'One chore to start with',keys:['what','room','every'],labels:{every:'Every how many days'},defs:{every:7}}}),
    asG('upkeep','Remember home upkeep','Filters, gutters and smoke alarms on a schedule',['upkeep'],{ask:{tool:'upkeep',head:'One upkeep job',keys:['what','every'],labels:{every:'Every how many days'},defs:{every:90}}}),
    asG('info','Keep home info in one place','Warranties, models and who to call',['info']),
    asG('car','Look after my car','Mileage, service and what’s due next',['vehicle'])],
  Relationships:[asG('touch','Keep in touch','A nudge when it’s been a while',['people'],{ask:{tool:'people',head:'Someone you want to stay close to',keys:['what','circle','every'],labels:{what:'Name',every:'Check in every how many days'},defs:{every:14}}}),
    asG('dates','Remember birthdays','Birthdays and anniversaries, with a heads-up',['dates'],{ask:{tool:'dates',head:'A date to remember',keys:['what','kind','date'],labels:{what:'Whose'}}}),
    asG('gifts','Have gift ideas ready','Jot ideas down when they come to you',['gifts'])],
  Career:[asG('wins','Remember my wins','Ready for reviews and updates',['wins'],{ask:{tool:'wins',head:'A recent win',keys:['what','kind']}}),
    asG('ones','Prep for 1:1s','Topics and notes before each one',['oneonones'],{ask:{tool:'oneonones',head:'A regular 1:1',keys:['what','every'],labels:{what:'With',every:'Every how many days'},defs:{every:14}}}),
    asG('skills','Grow a skill','Where you are and where you’re heading',['skills'],{ask:{tool:'skills',head:'A skill to grow',keys:['what','level','target']}}),
    asG('jobs','Find a new job','Applications and next steps',['jobs'])],
  Learning:[asG('read','Read more','What you’re reading and what’s next',['reading'],{today:['reading'],ask:{tool:'reading',head:'What are you reading?',keys:['what','by'],defs:{status:'Reading'}}}),
    asG('course','Finish a course','Lessons done and what’s next',['courses'],{ask:{tool:'courses',head:'Your course',keys:['what','lessons']}}),
    asG('memo','Memorize something','Flashcards that come back just before you forget',['review'],{today:['review']}),
    asG('path','Follow a learning path','A goal with the steps to get there',['paths'])],
  Travel:[asG('trip','Plan a trip','Dates, bookings and a packing list',['trips','packing'],{ask:{tool:'trips',head:'Your next trip',keys:['what','date','end'],labels:{what:'Where to'}}}),
    asG('docs','Keep travel documents handy','Passport and more, with a heads-up before they expire',['docs'],{ask:{tool:'docs',head:'A document',keys:['what','expires']}}),
    asG('points','Track points and loyalty','Balances and when they expire',['points'])],
  Recreation:[asG('out','Get out more','Ideas for places to go and things to do',['outings']),
    asG('hobby','Make time for a hobby','A little time each week',['hobbies'],{ask:{tool:'hobbies',head:'Your hobby',keys:['what','perWeek'],labels:{perWeek:'Times a week'}}}),
    asG('watch','Keep track of what to watch','Shows, movies and games, up next',['queue']),
    asG('food','Remember restaurants','Places to try and what to order',['restaurants'])],
  'Personal growth':[asG('compass','Figure out what matters','Your values, in your own words',['compass']),
    asG('wheel','See how life feels','Rate each area now and then',['wheel']),
    asG('exp','Try a small change','A short experiment, then a look back',['experiments'],{ask:{tool:'experiments',head:'Your experiment',keys:['what','len'],labels:{len:'For how many days'},defs:{len:14}}}),
    asG('journal','Journal','A few lines and what you’re grateful for',['journal'])],
  'Life admin':[asG('renew','Never miss a renewal','License, passport, registrations',['renewals'],{ask:{tool:'renewals',head:'Something that renews',keys:['what','date']}}),
    asG('paper','Know where documents are','Where each important paper lives',['documents']),
    asG('accts','Keep accounts in one list','Banks, cards, utilities, insurers',['accounts']),
    asG('ins','Keep insurance straight','Policies, coverage and renewal dates',['insurance'])],
  Family:[asG('school','School and activities','Dates with a heads-up',['school']),
    asG('sizes','Sizes and key info','Sizes, medical and school details',['familyinfo']),
    asG('allow','Track allowance','Paid out, spent and saved',['allowance'])],
  Pets:[asG('pet','Pet care on schedule','Vet visits, meds and grooming',['petcare'],{ask:{tool:'petcare',head:'One thing to stay on top of',keys:['what','kind','every'],labels:{every:'Every how many days'}}}),
    asG('walks','Log walks','How often and how long',['walks'])],
  Community:[asG('vol','Volunteer','Hours and where you gave them',['volunteer']),
    asG('give','Track giving','What you gave and receipts for taxes',['giving']),
    asG('faith','A faith practice','Reading, service, prayer or meditation',['faith'])],
};
const asState=a=>(get.settings().areaSetup||{})[a]||null;
const asSet=(a,v)=>setSettings({areaSetup:Object.assign({},get.settings().areaSetup||{},{[a]:v})});
/* an area asks to be set up until you've set it up, chosen to browse, or put something in it */
function areaNeedsSetup(a){if(!AREA_SETUP[a]||asState(a))return false;try{return !get.all('entry').some(x=>x.hub===a&&!isCfg(x));}catch(e){return false;}}
function asGoalMods(a){const s=new Set();(AREA_SETUP[a]||[]).forEach(g=>g.mods.forEach(m=>s.add(m)));return[...s];}
/* the invitation that stands in for an empty area page */
function areaSetupCard(page,a){const n=toolsOf(a).filter(t=>!t.hide).length;
  page.append(el('section',{class:'card asinv'},el('span',{class:'e1c','aria-hidden':'true',html:ic(areaIcon(a),IC.xl)}),el('b',{},`Let’s set up ${a}`),el('span',{class:'asinv-s'},'Tell us what you want help with and we’ll turn on just that. About a minute.'),
    btnP(`Set up ${a}`,()=>areaSetupSheet(a),{style:'width:100%'}),Button('Not now',{variant:'link',onclick:()=>App.back('areas')})),
    SectionLabel('Or pick a module yourself'),el('div',{class:'list'},Row({onclick:()=>{asSet(a,'browse');App.refresh();}},el('span',{class:'grow'},el('b',{},`Browse all ${n} modules`),el('small',{},toolsOf(a).filter(t=>!t.hide&&!t.optIn).map(t=>t.name).join(', '))),RowEnd('chevron'))));}
function asFields(a,g){const k=g.ask;if(!k)return[];const t=toolOf(a,k.cfg||k.tool);if(!t)return[];
  if(k.cfg)return k.fields.map(([id,l,ty,x])=>F(id,l,ty,x||{}));
  const base=k.type?((t.types||{})[k.type]||{}).fields||[]:t.fields||[];
  return k.keys.map(id=>{const f=base.find(x=>x.id===id);if(!f)return null;const c=Object.assign({},f);if((k.labels||{})[id])c.label=k.labels[id];if((k.defs||{})[id]!=null)c.def=k.defs[id];return c;}).filter(Boolean);}
/* a goal's first entry, or its module settings; nothing is made when the main field is left empty */
function asApply(a,g,D){const k=g.ask;if(!k)return null;try{
  if(k.cfg){const c=cfg(a,k.cfg);c.f=Object.assign({},c.f,D);put(c);return null;}
  const fs=asFields(a,g),main=fs.find(f=>f.type==='text'||f.type==='area');if(main&&!String(D[main.id]??'').trim())return null;
  if(!main&&!fs.some(f=>String(D[f.id]??'').trim()))return null;
  const f=Object.assign({},k.defs||{},D);if(k.type)f.t=k.type;const t=toolOf(a,k.tool),r=create('entry',{hub:a,tool:k.tool,f});try{t&&t.after&&t.after(r);}catch(e){}return r;}catch(e){console.warn(e);return null;}}
const asOnToday=(a,id)=>todayLayout().some(x=>x.id==='m:'+pinKey(a,id));
/* quietly add or remove a module's Today card (togglePin toasts, which would cover the last step) */
function asPin(a,id,on){const key='m:'+pinKey(a,id);tdEach(L=>{const i=L.findIndex(x=>x.id===key);if(on){if(i>=0||L.filter(x=>x.id.startsWith('m:')).length>=6)return false;const k=L.findIndex(x=>x.id==='also');L.splice(k>=0?k:L.length,0,{id:key,when:'always'});}else{if(i<0)return false;L.splice(i,1);}});}
function areaSetupSheet(a){const G=AREA_SETUP[a];if(!G)return;const pick=new Set(),D={};let step=1,inst,made={};
  const chosen=()=>G.filter(g=>pick.has(g.id)),asks=()=>chosen().filter(g=>g.ask),total=()=>asks().length?3:2;
  const finish=()=>{const keep=new Set(chosen().flatMap(g=>g.mods));
    toolsOf(a).forEach(t=>{if(keep.has(t.id)){if(!toolOn(a,t.id))setToolOn(a,t.id,true);}else if(!t.optIn&&!t.hide&&toolOn(a,t.id))setToolOn(a,t.id,false);});
    asks().forEach(g=>{const r=asApply(a,g,D[g.id]||{});if(r)made[g.id]=r;});asSet(a,'done');
    /* daily ones start on Today; you can switch them off on the last step */
    chosen().flatMap(g=>g.today||[]).forEach(id=>{try{asPin(a,id,true);}catch(e){}});};
  const draw=()=>{const b=inst.body;b.replaceChildren();const N=total(),k=step===3&&N===2?2:step;
    b.append(el('div',{class:'asprog','aria-label':`Step ${k} of ${N}`},[...Array(N)].map((_,i)=>el('i',{class:i<k?'on':''}))));
    if(step===1){b.append(el('h2',{class:'ash'},'What do you want help with?'),el('p',{class:'ass'},'Pick up to two. You can add more later.'),
      el('div',{class:'asopts'},G.map(g=>{const on=pick.has(g.id),ts=g.mods.map(m=>(toolOf(a,m)||{}).name).filter(Boolean);return el('button',{class:'asopt'+(on?' on':''),'aria-pressed':String(on),onclick:()=>{if(!on&&pick.size>=2){toast('Two to start. You can add more later.');return;}on?pick.delete(g.id):pick.add(g.id);buzz(6);draw();}},
        el('span',{class:'asoi','aria-hidden':'true',html:ic(AS_ICON[g.id]||'grid',IC.lg)}),el('span',{class:'grow'},el('b',{},g.t),el('small',{},g.sub),el('small',{class:'asmod'},`Turns on ${ts.join(' and ')}`)),el('span',{class:'astick','aria-hidden':'true',html:on?ic('check',IC.sm):''}));})),
        btnP('Continue',()=>{if(!pick.size)return;step=asks().length?2:3;if(step===3)finish();draw();b.scrollTop=0;},{cls:'asgo',disabled:!pick.size||null}));}
    else if(step===2){b.append(el('h2',{class:'ash'},asks().length>1?'A couple of details':(asks()[0].ask.head||'One detail')),el('p',{class:'ass'},'Optional. Leave anything blank and add it later.'));
      asks().forEach(g=>{const fs=asFields(a,g),d=D[g.id]=D[g.id]||{};fieldDefaults(fs,d);const box=el('div',{class:'asgrp'});if(asks().length>1)box.append(el('span',{class:'lbl'},g.ask.head||g.t));renderFields(box,fs,d,()=>{});b.append(box);});
      b.append(btnP('Continue',()=>{finish();step=3;draw();b.scrollTop=0;},{cls:'asgo'}),Button('Back',{variant:'link',onclick:()=>{step=1;draw();}}));}
    else{const on=[...new Set(chosen().flatMap(g=>g.mods))].map(id=>toolOf(a,id)).filter(Boolean),today=[...new Set(chosen().flatMap(g=>g.today||[]))].map(id=>toolOf(a,id)).filter(Boolean);
      const line=t=>{const g=chosen().find(x=>x.ask&&x.ask.tool===t.id),r=g&&made[g.id];if(t.id==='income'&&typeof payPeriod==='function'){const P=payPeriod();if(P&&P.payToday)return`Payday today · about ${money0(P.amt)}`;if(P&&P.next)return`Next payday ${mD(P.next)} · about ${money0(P.amt)}`;}if(r&&t.title)try{return`First one: ${t.title(r)}`;}catch(e){}return(TOOL_INTRO[t.id]||t.intro||{}).say||t.say||'Ready when you are';};
      const later=asGoalMods(a).filter(id=>!on.some(t=>t.id===id)).map(id=>toolOf(a,id)).filter(Boolean);
      b.append(el('span',{class:'asdone','aria-hidden':'true',html:ic('check',IC.lg,2.8)}),el('h2',{class:'ash'},`${a} is ready`),el('p',{class:'ass'},'Here’s what’s on. Everything else stays tucked away.'),
        SectionLabel('Turned on'),el('div',{class:'list'},on.map(t=>Row({as:'div'},IconTile(null,{html:ic(t.icon||'grid',IC.md)}),el('span',{class:'grow'},el('b',{},t.name),el('small',{},line(t)))))),
        today.length?SectionLabel('On Today'):null,today.length?el('div',{class:'list'},today.map(t=>Switch({on:asOnToday(a,t.id),label:`${t.name} card`,onChange:v=>{try{asPin(a,t.id,v);}catch(e){}}}))):null,
        later.length?el('div',{class:'aslater'},el('span',{class:'lbl'},`Add later from ${a}`),el('div',{class:'chips'},later.map(t=>el('button',{class:'chip asadd',onclick:e=>{turnOnTool(a,t);e.currentTarget.classList.add('on');e.currentTarget.disabled=true;e.currentTarget.lastChild.textContent=`${t.name} added`;}},el('span',{style:'display:grid','aria-hidden':'true',html:ic('plus',IC.xs)}),el('span',{},t.name))))):null,
        btnP(`Go to ${a}`,()=>{inst.close();App.refresh();},{cls:'asgo'}));}};
  inst=openSheet({title:`Set up ${a}`,full:true,left:{label:'Not now'},build:()=>{},onClose:()=>{App.refresh();}});draw();return inst;}
/* the area page offers it again once set up */
function areaSetupAgain(page,a){if(!AREA_SETUP[a]||asState(a)!=='done')return;page.append(el('div',{class:'asagain'},Button(`Change what ${a} helps with`,{variant:'link',size:'sm',onclick:()=>areaSetupSheet(a)})));}

/* ---------- v390 · Payday setup: how often, how much, where it lands, or skip ----------
   The Income module starts here instead of a blank form. One-off income stays one tap away, second. */
const PAY_EVERY=['Weekly','Every 2 weeks','Twice a month','Monthly'];
const payAccts=()=>{try{return nwAccts().filter(a=>a.f.group!=='Debts'&&a.f.what).map(a=>a.f.what);}catch(e){return[];}};
/* the payday form: in a sheet, or right on the Income page the first time (box = where it draws, close = what ends it) */
function paydayForm(box,{close=()=>{},after=null,intro=false}={}){const hub='Finances',t=toolOf(hub,'income');if(!t)return;const D={what:'Paycheck',every:null,amount:'',start:todayK(),acct:null},accts=payAccts();let other=false,save=null;
  const ok=()=>!!D.every&&+D.amount>0;
  const draw=()=>{const b=box;b.replaceChildren();save=null;
    if(!intro)b.append(el('p',{class:'ass'},'Your take-home pay counts itself on each payday, and Today shows what’s due before the next one.'));
    const q=(head,...kids)=>el('div',{class:'pdq'},el('span',{class:'lbl'},head),...kids);
    b.append(q('How often are you paid?',el('div',{class:'chips pdchips',role:'group','aria-label':'How often you’re paid'},PAY_EVERY.map(v=>Chip(v,{selected:D.every===v,'aria-pressed':String(D.every===v),onclick:()=>{D.every=v;buzz(6);draw();}})))));
    const fb=el('div',{class:'pdf'});renderFields(fb,[F('amount','Take-home each payday','number'),F('start','Your next payday','date'),...(D.every==='Twice a month'?[F('day2','The other payday (day of the month)','number',{blank:true})]:[])],D,()=>{if(save)save.disabled=!ok();});b.append(fb);
    b.append(q('Where does it go?',el('div',{class:'chips pdchips',role:'group','aria-label':'Where your pay is deposited'},
      ...accts.map(v=>Chip(v,{selected:D.acct===v&&!other,'aria-pressed':String(D.acct===v&&!other),onclick:()=>{other=false;D.acct=D.acct===v?null:v;draw();}})),
      Chip(accts.length?'Another account':'Name the account',{selected:other,'aria-pressed':String(other),onclick:()=>{other=!other;if(!other)D.acct=null;draw();}}),
      Chip('Skip',{selected:!other&&!D.acct,'aria-pressed':String(!other&&!D.acct),onclick:()=>{other=false;D.acct=null;draw();}}))));
    if(other){const ob=el('div',{class:'pdf'});renderFields(ob,[F('acct','Account','text',{ph:'Checking, savings…'})],D,()=>{});b.append(ob);}
    const nb=el('div',{class:'pdf'});renderFields(nb,[F('what','Name it (optional)','text',{ph:'Paycheck'})],D,()=>{});b.append(nb);
    save=btnP('Save payday',()=>{if(!ok())return;const f={t:'source',what:String(D.what||'').trim()||'Paycheck',amount:+D.amount,every:D.every,start:D.start||todayK()};if(D.every==='Twice a month'&&+D.day2)f.day2=+D.day2;const a=String(D.acct||'').trim();if(a)f.acct=a;
      const r=create('entry',{hub,tool:'income',f});try{t.after&&t.after(r);}catch(e){}toolMark('toolSeen',toolKey(hub,'income'));close();toast('Payday saved');after&&after(r);App.refresh();},{cls:'asgo',disabled:ok()?null:true});
    b.append(save,el('div',{class:'pdalt'},Button('Skip for now',{variant:'link',onclick:()=>{todoSkip(hub,'payday',true);toolMark('toolSeen',toolKey(hub,'income'));close();App.refresh();}}),
      Button('No regular paycheck? Log other income',{variant:'link',size:'sm',onclick:()=>{close();setTimeout(()=>entrySheet(hub,t),220);}})));};
  draw();}
function paydaySheet({after=null}={}){let inst;inst=openSheet({title:'Set up payday',left:{label:'Cancel'},build:()=>{}});paydayForm(inst.body,{close:()=>inst.close(),after});return inst;}

/* ---------- v390 · Finish setting up: a checklist per life area until its modules have what they need ----------
   Each item is done when the data is there; any item can be skipped. Finances asks for the specific things
   that make it work (payday, bills, a budget, accounts, debts); other modules ask for their first entry. */
const todoState=a=>((get.settings().areaTodo||{})[a])||{};
function todoSet(a,patch){const all=Object.assign({},get.settings().areaTodo||{});all[a]=Object.assign({},all[a]||{},patch);setSettings({areaTodo:all});}
function todoSkip(a,key,on){const s=todoState(a),sk=Object.assign({},s.skip||{});if(on)sk[key]=true;else delete sk[key];todoSet(a,{skip:sk});}
const AREA_TODO={
  Finances:[
    {key:'payday',tool:'income',t:'Add your payday',sub:'How often, how much and where it lands',done:()=>ofType('Finances','income','source').length>0,go:()=>paydaySheet()},
    {key:'bills',tool:'bills',t:'Add your bills',sub:'Rent, utilities, subscriptions',done:()=>entries('Finances','bills').some(x=>!isCfg(x)),go:()=>entrySheet('Finances',toolOf('Finances','bills'))},
    {key:'budget',tool:'spending',t:'Set a budget',sub:'A monthly amount for the categories you care about',done:()=>Object.keys(spendPlanMap()).length>0,go:()=>budgetSheet()},
    {key:'accts',tool:'networth',t:'Add your accounts',sub:'Checking and savings, with today’s balance',done:()=>{try{return nwAccts().some(a=>a.f.group!=='Debts');}catch(e){return false;}},go:()=>entrySheet('Finances',toolOf('Finances','networth'),null,{type:'acct',preset:{group:'Cash'}})},
    {key:'debts',tool:'networth',t:'Add any debts',sub:'Loans and cards, so net worth is the real number',done:()=>{try{return nwAccts().some(a=>a.f.group==='Debts');}catch(e){return false;}},go:()=>entrySheet('Finances',toolOf('Finances','networth'),null,{type:'acct',preset:{group:'Debts'}})},
    {key:'savings',tool:'savings',t:'Add a savings goal',sub:'What it’s for and how much',done:()=>entries('Finances','savings').some(x=>!isCfg(x)),go:()=>entrySheet('Finances',toolOf('Finances','savings'))}],
};
function budgetSheet(){const c=cfg('Finances','spending'),plan=Object.assign({},c.f.plan||{});askFields({title:'Monthly budget',addLabel:'Save',fields:SPEND_CATS.map(n=>F(n,n,'number',{blank:true})),D:plan,save:D=>{c.f.plan={};SPEND_CATS.forEach(n=>{if(+D[n]>0)c.f.plan[n]=+D[n];});put(c);App.refresh();}});}
/* the area's items: its own list for the modules that are on, then "add your first …" for any other module that's on and empty */
function areaTodos(a){const on=id=>{try{return toolOn(a,id);}catch(e){return false;}},own=(AREA_TODO[a]||[]).filter(x=>on(x.tool)),covered=new Set(own.map(x=>x.tool));
  const gen=a==='Career'?[]:toolsOf(a).filter(t=>!t.hide&&!t.always&&on(t.id)&&!covered.has(t.id)).map(t=>{const ti=TOOL_INTRO[t.id]||t.intro||{};return{key:'first:'+t.id,tool:t.id,t:ti.add||`Add your first ${t.word||'entry'}`,sub:ti.say||'',done:()=>entries(a,t.id).some(x=>!isCfg(x)),go:()=>{if(ti.run)ti.run(a,t);else entrySheet(a,t);}};});
  return own.concat(gen).map(x=>{let d=false;try{d=!!x.done();}catch(e){}return Object.assign({},x,{isDone:d,skipped:!!(todoState(a).skip||{})[x.key]});});}
function areaTodoCard(page,a){const st=todoState(a);if(st.hidden)return;const L=areaTodos(a);if(!L.length)return;const left=L.filter(x=>!x.isDone&&!x.skipped);if(!left.length)return;
  const n=L.length-left.length,show=L.filter(x=>!x.isDone).slice(0,5);
  page.append(el('section',{class:'card astodo','aria-label':`Finish setting up ${a}`},
    el('div',{class:'astodo-h'},el('b',{},`Finish setting up ${a}`),el('small',{class:'tnum'},`${n} of ${L.length} done`)),
    el('div',{class:'astodo-bar','aria-hidden':'true'},el('i',{style:`width:${Math.round(n/L.length*100)}%`})),
    el('div',{class:'astodo-l'},show.map(x=>el('div',{class:'astodo-r'+(x.skipped?' skipped':''),'data-key':x.key},
      el('button',{class:'grow astodo-go',onclick:()=>{if(x.skipped)todoSkip(a,x.key,false);x.go();}},el('span',{class:'astodo-c','aria-hidden':'true'}),el('span',{class:'grow'},el('b',{},x.t),el('small',{},x.skipped?'Skipped':x.sub))),
      Button(x.skipped?'Undo':'Skip',{variant:'link',size:'sm',onclick:()=>{todoSkip(a,x.key,!x.skipped);App.refresh();}})))),
    left.length>show.filter(x=>!x.skipped).length?el('small',{class:'muted'},`${left.length-show.filter(x=>!x.skipped).length} more after these`):null,
    a==='Career'&&typeof crPasteResume==='function'?Button('Or paste a résumé to set up Career',{variant:'link',size:'sm',style:'align-self:flex-start',onclick:()=>crPasteResume()}):null,
    el('div',{class:'astodo-f'},Button('Hide this list',{variant:'link',size:'sm',onclick:()=>{todoSet(a,{hidden:true});App.refresh();}}))));}
