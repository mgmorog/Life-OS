/* ===== Life OS 61: modules with their own logic ===== */
const MOODS=['Great','Good','Okay','Low','Rough'];
const moodN=v=>{const i=MOODS.indexOf(v);return i<0?null:5-i;};
const PROMPTS=['What went well today?','What’s on your mind right now?','What are you looking forward to?','What drained you today, and what gave you energy?','What did you learn this week?','Who made your day better?','What would make tomorrow a good day?','What are you avoiding, and why?','What are you proud of lately?','What do you need more of?','What surprised you today?','What would you tell yourself a year ago?'];
const promptOf=dk=>PROMPTS[(+dk.slice(8)+(+dk.slice(5,7))*31)%PROMPTS.length];
const minsOfTime=t=>{if(!t||!/^\d{1,2}:\d\d/.test(t))return null;const[h,m]=t.split(':').map(Number);return h*60+m;};
const sleepHrs=x=>{const b=minsOfTime(x.f.bed),w=minsOfTime(x.f.wake);if(b==null||w==null)return null;let d=w-b;if(d<=0)d+=1440;return Math.round(d/6)/10;};
const fmtHM=m=>{m=((Math.round(m)%1440)+1440)%1440;const h=Math.floor(m/60),mm=m%60;return `${h%12||12}:${String(mm).padStart(2,'0')} ${h<12?'AM':'PM'}`;};
function sleepStats(l){const r=l.filter(x=>x.f.bed&&x.f.wake).sort((a,b)=>a.f.date<b.f.date?1:-1).slice(0,14);if(r.length<3)return null;const bm=r.map(x=>{let v=minsOfTime(x.f.bed);if(v<720)v+=1440;return v;}),wm=r.map(x=>minsOfTime(x.f.wake)),sd=a=>{const m=a.reduce((n,v)=>n+v,0)/a.length;return Math.sqrt(a.reduce((n,v)=>n+(v-m)**2,0)/a.length);},avg=a=>a.reduce((n,v)=>n+v,0)/a.length,spread=(sd(bm)+sd(wm))/2,score=Math.max(0,Math.min(100,Math.round(100-spread*1.1))),hrs=r.map(sleepHrs).filter(v=>v!=null);
  return{score,bed:fmtHM(avg(bm)),wake:fmtHM(avg(wm)),hrs:hrs.length?avg(hrs):null,n:r.length,spread:Math.round(spread)};}
const streakOf=dates=>{const s=new Set(dates);let n=0,d=todayK();if(!s.has(d))d=addK(d,-1);while(s.has(d)){n++;d=addK(d,-1);}return n;};
const sumN=(l,f='n')=>l.reduce((n,x)=>n+(+x.f[f]||0),0);
const inYear=(d,y)=>!!d&&String(d).slice(0,4)===String(y);
const addMonthsK=(d,n)=>{const x=fromK(d);x.setMonth(x.getMonth()+(+n||0));return k(x);};
const smallBtn=(label,fn,aria)=>Button(label,{variant:'secondary',size:'sm','aria-label':aria||label,onclick:e=>{e.stopPropagation();fn();}});
const mBar=(p,late)=>el('div',{class:'mbar'+(late?' late':'')},el('i',{style:`width:${Math.max(0,Math.min(100,p*100))}%`}));

/* ---------- Health ---------- */
HUBS.Health.tools.push(
 tplTool({id:'sleep',name:'Sleep',icon:'moon',word:'night',tpl:'log',optIn:true,whatLabel:'Note (optional)',extra:[F('bed','Bedtime','time'),F('wake','Woke up','time'),F('rested','How rested','select',{opts:['Rested','OK','Tired']})],addLabel:'Log a night',
   say:'Bedtime, wake time and how rested you feel, with a consistency score.',shows:[['R','Your sleep this week'],['F','Average sleep in your scorecard']],
   titleX:x=>x.f.date?mD(x.f.date):(x.f.what||'Night'),
   subX:x=>[x.f.bed&&x.f.wake?`${fmtHM(minsOfTime(x.f.bed))} → ${fmtHM(minsOfTime(x.f.wake))}`:null,x.f.rested,x.f.what||null].filter(Boolean).join(' · '),rowR:x=>sleepHrs(x)!=null?el('span',{class:'tside tnum'},`${sleepHrs(x)} h`):null,
   head:(hub,t,l)=>{const s=sleepStats(l);if(!s)return null;return Card({as:'div',cls:'mhead'},kv('Usual bedtime',s.bed),kv('Usual wake time',s.wake),s.hrs?kv('Average',`${s.hrs.toFixed(1)} h`):null,Caption(s.score>=80?'Steady. Your bed and wake times rarely move.':s.score>=60?`Your times move about ${s.spread} minutes night to night.`:`Your times swing about ${s.spread} minutes. A steady wake time helps most.`,{as:'p',style:'flex-basis:100%;margin:0'}));},
   sumX:l=>{const s=sleepStats(l);return s&&s.hrs?`${s.hrs.toFixed(1)} h average`:`${l.length} nights`;},tileX:l=>{const s=sleepStats(l);return s?{v:String(s.score),sub:'consistency'}:{v:String(l.length),sub:'nights'};},
   afterX:x=>{if(!x.f.what)x.f.what=x.f.rested||'Night';}}),
 tplTool({id:'mindful',name:'Mindfulness',icon:'leaf',word:'session',tpl:'log',num:'Minutes',unit:'min',optIn:true,whatLabel:'What you did',extra:[F('kind','Kind','select',{opts:['Meditation','Breathing','Body scan','Mindful walk','Other']})],addLabel:'Log a session',
   say:'Meditation and breathing sessions with a simple timer and a streak.',subX:(x,d)=>[x.f.kind,d(x)].filter(Boolean).join(' · '),
   head:(hub,t,l)=>{const st=streakOf(l.map(x=>x.f.date)),wk=sumN(l.filter(thisWeek));return Card({as:'div',cls:'mhead'},kv('Streak',`${st} day${st===1?'':'s'}`),kv('This week',`${wk} min`),el('div',{style:'flex-basis:100%;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--s2)'},[5,10,15,20].map(n=>el('button',{class:'ob-pill',style:'padding:0;display:inline-flex;align-items:center;justify-content:center;gap:var(--s1);min-width:0',onclick:()=>startFocus(null,n,{mod:{hub,tool:'mindful',what:'Meditation',kind:'Meditation'}})},el('span',{style:'display:grid',html:ic('play',IC.xs)}),`${n} min`))));},
   tileX:l=>{const st=streakOf(l.map(x=>x.f.date));return{v:String(st),small:'days',sub:'streak'};}}),
 tplTool({id:'skin',name:'Skincare',icon:'spark',word:'product',tpl:'collection',optIn:true,whatLabel:'Product',statusLabel:'When',statuses:['Morning','Evening','Both','As needed','Retired'],extra:[F('step','Step','select',{opts:['Cleanser','Toner','Serum','Treatment','Eye cream','Moisturizer','Sunscreen','Mask','Other']}),F('opened','Opened on','date',{blank:true}),F('pao','Good for (months after opening)','number',{def:12}),F('exp','Replace by','date',{blank:true})],noteLabel:'What it does for you',
   dueKey:'exp',dueWord:'Replace by',dueWin:21,cal:false,closed:x=>x.f.status==='Retired',feedTitle:x=>`Replace or reorder ${x.f.what}`,addLabel:'Add a product',
   say:'Morning and evening routines you tick off, a shelf with open dates and reorder alerts, and notes on what works.',shows:[['T','When a product needs replacing']],
   subX:x=>[x.f.step,x.f.status,x.f.exp?`replace by ${mD(x.f.exp)}`:null].filter(Boolean).join(' · '),
   afterX:x=>{if(x.f.opened&&+x.f.pao&&(!x.f.exp||x.f._auto===x.f.exp)){x.f.exp=addMonthsK(x.f.opened,+x.f.pao);x.f._auto=x.f.exp;}},
   head:(hub,t,l)=>skinRoutines(l),
   starter:{q:'What’s on your shelf?',opts:[['Gentle cleanser',{status:'Both',step:'Cleanser'}],['Vitamin C serum',{status:'Morning',step:'Serum',pao:6}],['Retinol',{status:'Evening',step:'Treatment',pao:6}],['Moisturizer',{status:'Both',step:'Moisturizer'}],['Sunscreen',{status:'Morning',step:'Sunscreen'}],['Eye cream',{status:'Evening',step:'Eye cream'}]],note:'Add the open dates after, and you’ll get a heads-up before each one turns.'}}),
 tplTool({id:'groom',name:'Grooming',icon:'heart',word:'appointment',tpl:'checklist',optIn:true,whatLabel:'What',extra:[F('who','Who does it'),F('cost','Cost','number',{blank:true})],
   say:'Haircuts, facials, nails and brows: how often, the last and next visit, who does it and what it costs.',feedTitle:x=>`Time to book: ${x.f.what}`,
   subX:(x,d)=>[d(x),x.f.who,+x.f.cost?money0(+x.f.cost):null].filter(Boolean).join(' · '),
   head:null,
   starter:{q:'What do you keep up with?',opts:[['Haircut',{every:42}],['Mani-pedi',{every:21}],['Facial',{every:42}],['Brows',{every:28}],['Beard trim',{every:14}],['Massage',{every:60}]],stagger:true,note:'Add who does it and the cost after.'}}));
function skinRoutines(l){const live=l.filter(x=>x.f.status!=='Retired'),order=['Cleanser','Toner','Serum','Treatment','Eye cream','Moisturizer','Sunscreen','Mask','Other'],srt=a=>a.slice().sort((x,y)=>order.indexOf(x.f.step)-order.indexOf(y.f.step)),am=srt(live.filter(x=>x.f.status==='Morning'||x.f.status==='Both')),pm=srt(live.filter(x=>x.f.status==='Evening'||x.f.status==='Both'));if(!am.length&&!pm.length)return null;
  const log=get.settings().skinLog||{},dk=todayK(),st=w=>streakOf(Object.keys(log).filter(d=>log[d][w]));
  const card=(w,label,list)=>{if(!list.length)return null;const on=!!(log[dk]||{})[w];return el('div',{class:'card skr'+(on?' on':'')},el('div',{class:'bl'},el('span',{class:'lbl'},label),Caption(st(w)?`${st(w)}-day streak`:'',{as:'span'})),el('ol',{},list.map(x=>el('li',{},x.f.what))),el('button',{class:on?'btn line block':'btn primary block','aria-pressed':String(on),onclick:()=>{const L=Object.assign({},get.settings().skinLog||{}),cur=Object.assign({},L[dk]||{});cur[w]=!on;L[dk]=cur;Object.keys(L).sort().slice(0,-120).forEach(d=>delete L[d]);setSettings({skinLog:L});}},on?'Done today':'Done'));};
  return el('div',{class:'skrs'},card('am','Morning',am),card('pm','Evening',pm));}

/* ---------- Finances ---------- */
function debtSim(debts,extra,mode){const ds=debts.map(x=>({id:x.id,name:x.f.what,bal:+x.f.bal||0,apr:+x.f.apr||0,min:Math.max(+x.f.min||0,1)})).filter(d=>d.bal>0);if(!ds.length)return null;let month=0,interest=0;const done={},budget=ds.reduce((n,d)=>n+d.min,0)+(+extra||0);
  const order=()=>ds.filter(d=>d.bal>0.005).sort(mode==='avalanche'?(a,b)=>b.apr-a.apr||a.bal-b.bal:(a,b)=>a.bal-b.bal||b.apr-a.apr);
  while(ds.some(d=>d.bal>0.005)&&month<600){month++;ds.forEach(d=>{if(d.bal>0){const i=d.bal*d.apr/1200;d.bal+=i;interest+=i;}});let left=budget;ds.forEach(d=>{if(d.bal>0){const p=Math.min(d.min,d.bal);d.bal-=p;left-=p;}});for(const d of order()){if(left<=0)break;const p=Math.min(left,d.bal);d.bal-=p;left-=p;}ds.forEach(d=>{if(d.bal<=0.005&&!done[d.id])done[d.id]=month;});}
  return{months:month,interest,done,stuck:month>=600};}
const monthsOut=n=>{const d=today();d.setMonth(d.getMonth()+n);return `${MON[d.getMonth()]} ${d.getFullYear()}`;};
function debtHead(hub,t,l){const live=l.filter(x=>x.f.status!=='Paid off'&&+x.f.bal>0);if(!live.length)return null;const s=get.settings(),mode=s.debtMode||'snowball',extra=+s.debtExtra||0,r=debtSim(live,extra,mode),o=debtSim(live,extra,mode==='snowball'?'avalanche':'snowball'),base=debtSim(live,0,mode),tot=sumN(live,'bal');
  const order=live.slice().sort((a,b)=>(r.done[a.id]||999)-(r.done[b.id]||999));
  return el('div',{style:'display:flex;flex-direction:column;gap:var(--s3)'},
    Card({as:'div',cls:'mhead'},kv('Owed',money0(tot)),kv('Debt-free',r.stuck?'Not at this pace':monthsOut(r.months)),kv('Interest to pay',money0(r.interest))),
    seg([['snowball','Smallest first'],['avalanche','Highest interest first']],mode,v=>setSettings({debtMode:v})),
    Row({as:'div',style:'border-radius:var(--r-row);background:var(--surface-raised);border:1px solid var(--border)'},el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},'Extra each month'),el('small',{},extra&&!base.stuck&&!r.stuck?`Saves ${money0(base.interest-r.interest)} and ${dCount(base.months-r.months,'month')}`:(()=>{const r50=debtSim(live,50,mode);return !base.stuck&&r50&&!r50.stuck&&base.interest-r50.interest>=1?`+$50 a month: debt-free ${monthsOut(r50.months)}, ${money0(base.interest-r50.interest)} less interest`:'On top of the minimums';})())),stepper(extra,0,5000,25,v=>setSettings({debtExtra:v}),v=>v?money0(v):'$0')),
    o&&!o.stuck&&!r.stuck&&Math.abs(o.interest-r.interest)>=1?el('p',{class:'small',style:'margin:0 var(--s1);color:var(--text-muted)'},o.interest<r.interest?`Highest interest first would save ${money0(r.interest-o.interest)}${mode==='snowball'?', but smallest first clears a debt sooner':''}.`:`This order saves ${money0(o.interest-r.interest)} over the other one.`):null,
    SectionLabel('Payoff order',{style:'margin-top:var(--s1)'}),el('div',{class:'list'},order.map((x,i)=>Row({style:'',onclick:()=>entrySheet(hub,t,x)},el('span',{class:'olnum'},String(i+1)),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},x.f.what),el('small',{},`${money0(+x.f.bal)} · ${+x.f.apr||0}% · ${money0(+x.f.min||0)} min`)),el('span',{class:'small tnum',style:'color:var(--action-text);font-weight:var(--fw-medium)'},r.done[x.id]?monthsOut(r.done[x.id]):'—')))));}
const wishDays=()=>+get.settings().wishDays||30;
HUBS.Finances.tools.push(
 tplTool({id:'debt',name:'Debt payoff',icon:'target',word:'debt',tpl:'collection',optIn:true,whatLabel:'Debt',statuses:['Paying','Paid off'],extra:[F('bal','Balance','number'),F('apr','Interest rate (%)','number',{blank:true}),F('min','Minimum payment','number',{blank:true})],addLabel:'Add a debt',
   listFilter:x=>x.f.status==='Paid off',listLabel:'Paid off',say:'Compare smallest-balance-first and highest-interest-first, with a payoff date and what an extra payment saves.',head:debtHead,
   subX:x=>x.f.status==='Paid off'?'Paid off':`${money0(+x.f.bal||0)} · ${+x.f.apr||0}% · ${money0(+x.f.min||0)} min`,sumX:l=>{const live=l.filter(x=>x.f.status!=='Paid off');return live.length?`${money0(sumN(live,'bal'))} owed`:'Debt-free';},
   tileX:l=>{const live=l.filter(x=>x.f.status!=='Paid off'&&+x.f.bal>0),r=live.length?debtSim(live,+get.settings().debtExtra||0,get.settings().debtMode||'snowball'):null;return r&&!r.stuck?{v:monthsOut(r.months).split(' ')[0],small:monthsOut(r.months).split(' ')[1],sub:'debt-free'}:{v:money0(sumN(live,'bal')),sub:'owed'};}}),
 tplTool({id:'wish',name:'Wishlist',icon:'star',word:'want',tpl:'collection',optIn:true,whatLabel:'What you want',statuses:['Waiting','Bought','Skipped'],extra:[F('price','Price','number',{blank:true}),F('link','Link or store'),F('ready','Decide on','date',{blank:true})],noteLabel:'Why you want it',addLabel:'Add something you want',closedLabel:'Bought and skipped',calmDue:true,
   dueKey:'ready',dueWin:0,dueOverdue:true,cal:false,closed:x=>x.f.status!=='Waiting',feedTitle:x=>`Still want ${x.f.what}?`,
   say:'Add something you want, wait 30 days, then decide. It also shows what you didn’t buy.',shows:[['T','When something is ready to decide']],
   afterX:x=>{if(!x.f.ready)x.f.ready=addK(k(new Date(x.createdAt||Date.now())),wishDays());},
   subX:x=>{if(x.f.status!=='Waiting')return [x.f.status,+x.f.price?money0(+x.f.price):null].filter(Boolean).join(' · ');const n=x.f.ready?daysBetween(todayK(),x.f.ready):wishDays();return [+x.f.price?money0(+x.f.price):null,n>0?`Decide in ${dCount(n,'day')}`:el('span',{class:'oready'},'Ready to decide')].filter(Boolean).reduce((a,b,i)=>i?[...a,' · ',b]:[b],[]);},
   rowR:x=>x.f.status==='Waiting'&&x.f.ready&&x.f.ready<=todayK()?el('span',{style:'display:flex;gap:var(--s2)'},smallBtn('Buy',()=>wishSet(x,'Bought')),smallBtn('Skip',()=>wishSet(x,'Skipped'))):null,
   head:(hub,t,l)=>{const sk=l.filter(x=>x.f.status==='Skipped'),bt=l.filter(x=>x.f.status==='Bought');return headCard(kv('Didn’t buy',money0(sumN(sk,'price'))),kv('Skipped',String(sk.length)),kv('Bought',String(bt.length)),Button(`Wait ${wishDays()} days before deciding ›`,{variant:'link',size:'sm',style:'flex-basis:100%;text-align:left',onclick:()=>askFields({title:'Waiting period',req:false,fields:[F('n','Days to wait before deciding','number')],D:{n:wishDays()},save:D=>setSettings({wishDays:Math.max(1,Math.min(90,+D.n||30))})})}));},
   sumX:l=>{const r=l.filter(x=>x.f.status==='Waiting'&&x.f.ready&&x.f.ready<=todayK()).length;return r?`${r} ready to decide`:`${money0(sumN(l.filter(x=>x.f.status==='Skipped'),'price'))} not spent`;}}));
function wishSet(x,s){const c=clone(x.f);x.f.status=s;x.f.decided=todayK();put(x);App.refresh();toast(s==='Bought'?`Bought ${x.f.what}`:`Skipped. ${+x.f.price?money0(+x.f.price)+' not spent.':''}`,()=>{x.f=c;put(x);App.refresh();});}

/* ---------- Home: pantry and freezer ---------- */
const pantryLive=()=>toolOn('Home','pantry')?entries('Home','pantry').filter(x=>x.f.status!=='Used up'):[];
const pantryHas=txt=>{const l=String(txt).toLowerCase();return pantryLive().find(x=>{const w=String(x.f.what||'').toLowerCase().trim();return w.length>=3&&new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}s?\\b`).test(l);});};
HUBS.Home.tools.push(tplTool({id:'pantry',name:'Pantry and freezer',icon:'archive',word:'item',tpl:'collection',optIn:true,whatLabel:'Item',statusLabel:'Where',statuses:['Pantry','Fridge','Freezer','Used up'],extra:[F('qty','How much'),F('use','Use by','date',{blank:true})],groupKey:'status',
  dueKey:'use',dueWord:'Use by',dueWin:3,cal:false,closed:x=>x.f.status==='Used up',feedTitle:x=>`Use the ${x.f.what} soon`,addLabel:'Add an item',
  say:'What’s on hand. Meal prep skips it when it builds your grocery list and suggests recipes that use it.',shows:[['T','When something should be used']],
  subX:x=>[x.f.qty,x.f.use?`Use by ${mD(x.f.use)}`:null].filter(Boolean).join(' · ')||x.f.status,
  rowR:x=>x.f.status!=='Used up'?smallBtn('Used up',()=>{const c=clone(x.f);x.f.status='Used up';put(x);App.refresh();toast(`${x.f.what} used up`,()=>{x.f=c;put(x);App.refresh();});},`${x.f.what} used up`):null,
  head:(hub,t,l)=>{const live=l.filter(x=>x.f.status!=='Used up'),rec=pantryRecipes(live);return rec.length?Card({title:'You could make',as:'div'},el('div',{class:'chips',style:'margin-top:var(--s2);flex-wrap:wrap'},rec.slice(0,6).map(([r,n])=>Chip(`${r.f.what} · ${n} on hand`,{onclick:()=>App.go('tool',{hub:'Health',tool:'meals'})})))):null;},
  sumX:l=>{const live=l.filter(x=>x.f.status!=='Used up'),soon=live.filter(x=>x.f.use&&daysBetween(todayK(),x.f.use)<=3).length;return soon?`${soon} to use soon`:`${live.length} on hand`;}}));
function pantryRecipes(live){const names=(live||pantryLive()).map(x=>String(x.f.what||'').toLowerCase().trim()).filter(w=>w.length>=3);if(!names.length)return[];return ofType('Health','meals','recipe').map(r=>{const ing=String(r.f.ing||'').toLowerCase();return[r,names.filter(w=>ing.includes(w)).length];}).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]);}

/* ---------- Career: certifications ---------- */
const certEarned=x=>(x.f.log||[]).reduce((n,e)=>n+(+e.n||0),0);
function certPace(x){const need=+x.f.need||0,got=certEarned(x),left=Math.max(0,need-got);if(!x.f.renew||!need)return{need,got,left,per:null};const mo=Math.max(.5,daysBetween(todayK(),x.f.renew)/30.4);return{need,got,left,per:left/mo,mo};}
function certLog(x){askFields({title:`Credits for ${x.f.what}`,req:false,fields:[F('n','Credits','number',{def:1}),F('what','For what'),DATE],save:v=>{x.f.log=[...(x.f.log||[]),{n:+v.n||0,what:v.what||'',d:v.date||todayK()}];put(x);App.refresh();toast(`${v.n} credit${+v.n===1?'':'s'} logged`);}});}
HUBS.Career.tools.push(tplTool({id:'certs',name:'Certifications',icon:'star',word:'certification',tpl:'collection',optIn:true,whatLabel:'Certification',statuses:['Active','Planned','Lapsed'],extra:[F('need','Credits needed to renew','number',{blank:true}),F('renew','Renewal deadline','date',{blank:true}),F('org','Issued by')],
  dueKey:'renew',dueWord:'Renew by',dueWin:60,calTitle:x=>`Renew ${x.f.what}`,addLabel:'Add a certification',
  say:'Credits earned toward each renewal, the deadline and the pace you need.',
  subX:x=>{const p=certPace(x);return [p.need?`${p.got} of ${p.need} credits`:`${p.got} credits`,x.f.renew?`renew by ${shortDay(x.f.renew)}`:null].filter(Boolean).join(' · ');},
  rowR:x=>smallBtn('+ Credits',()=>certLog(x),`Log credits for ${x.f.what}`),
  head:null}));

/* ---------- Learning ---------- */
function langWords(x){return String(x.f.words||'').split('\n').map(s=>s.trim()).filter(Boolean);}
HUBS.Learning.tools.push(
 tplTool({id:'lang',name:'Language practice',icon:'globe',word:'session',tpl:'log',num:'Minutes',unit:'min',optIn:true,whatLabel:'What you practiced',extra:[F('lang','Language'),F('words','New words, one per line (word — meaning)','area')],addLabel:'Log practice',
   say:'Daily minutes, a streak, and new words that become flashcards in Review.',shows:[['R','Minutes this week'],['F','New words in Review']],
   subX:(x,d)=>[x.f.lang,d(x),langWords(x).length?`${langWords(x).length} word${langWords(x).length>1?'s':''}`:null].filter(Boolean).join(' · '),
   afterX:x=>{const w=langWords(x),made=new Set(x.f.cards||[]);w.forEach(line=>{if(made.has(line))return;const[q,a]=line.split(/\s+[—–-]\s+|\s*=\s*/);create('entry',{hub:'Learning',tool:'review',f:{what:q.trim(),a:(a||'').trim(),src:`${x.f.lang||'Language'} practice`,every:1,last:null}});made.add(line);});x.f.cards=[...made];},
   head:(hub,t,l)=>{const st=streakOf(l.map(x=>x.f.date)),wk=sumN(l.filter(thisWeek)),words=l.reduce((n,x)=>n+langWords(x).length,0);return headCard(kv('Streak',`${st} day${st===1?'':'s'}`),kv('This week',`${wk} min`),kv('Words',String(words)));},
   tileX:l=>({v:String(streakOf(l.map(x=>x.f.date))),small:'days',sub:'streak'})}),
 tplTool({id:'curric',name:'Personal curriculum',icon:'books',word:'subject',tpl:'collection',optIn:true,whatLabel:'Subject',statuses:['Focus','Learning','Want to learn','Done'],extra:[F('why','Why it matters to you'),F('res','Books, courses and videos, one per line','area')],noteLabel:'Notes',addLabel:'Add a subject',
   say:'Subjects you want to learn, each holding its books, courses, videos and notes, with a focus subject each quarter and hours spent.',
   subX:x=>[x.f.status,(+x.f.mins||0)?`${fmtDurS(+x.f.mins)} spent`:null,String(x.f.res||'').split('\n').filter(s=>s.trim()).length?`${String(x.f.res).split('\n').filter(s=>s.trim()).length} resources`:null].filter(Boolean).join(' · '),
   rowR:x=>x.f.status!=='Done'?smallBtn('+ Time',()=>askFields({title:`Time on ${x.f.what}`,fields:[F('m','Minutes','number',{def:30})],save:v=>{x.f.mins=(+x.f.mins||0)+(+v.m||0);x.f.log=[...(x.f.log||[]),{d:todayK(),m:+v.m||0}];put(x);App.refresh();toast(`${v.m} min logged`);}}),`Log time on ${x.f.what}`):null,
   afterX:x=>{if(x.f.status==='Focus'){entries('Learning','curric').forEach(y=>{if(y.id!==x.id&&y.f.status==='Focus'){y.f.status='Learning';put(y,{silent:true});}});x.f.focusQ=`${today().getFullYear()}-Q${quarterOf(today())+1}`;}},
   head:(hub,t,l)=>{const f=l.find(x=>x.f.status==='Focus'),q=`Q${quarterOf(today())+1}`;return Card({as:'div',cls:'mhead'},kv(`${q} focus`,f?f.f.what:'Pick one'),kv('Hours this year',String(Math.round(l.reduce((n,x)=>n+(x.f.log||[]).filter(e=>inYear(e.d,today().getFullYear())).reduce((m,e)=>m+(+e.m||0),0),0)/6)/10)),kv('Subjects',String(l.filter(x=>x.f.status!=='Done').length)));}}));

/* ---------- Personal growth ---------- */
HUBS['Personal growth'].tools.push(
 tplTool({id:'journal',name:'Journal',icon:'edit',word:'entry',tpl:'log',optIn:true,whatLabel:'Title (optional)',extra:[F('mood','Mood','select',{opts:MOODS}),F('grat','One thing you’re grateful for'),F('body','Entry','area')],noteLabel:'Prompt',addLabel:'Write today’s entry',
   say:'A daily entry with an optional prompt, a mood and a gratitude line. Mood shows in Insights next to sleep and workouts.',shows:[['I','Mood next to sleep and workouts']],
   subX:(x,d)=>[d(x),x.f.mood,x.f.grat?`Grateful: ${x.f.grat}`:null].filter(Boolean).join(' · ').slice(0,100),
   afterX:x=>{if(!x.f.what)x.f.what=String(x.f.body||'').split(/[.!?\n]/)[0].slice(0,60)||'Entry';if(!x.f.note)x.f.note=promptOf(x.f.date||todayK());},
   head:(hub,t,l)=>{const dk=todayK(),done=l.some(x=>x.f.date===dk),days=Array.from({length:30},(_,i)=>addK(dk,i-29)),by={};l.forEach(x=>{if(moodN(x.f.mood))by[x.f.date]=moodN(x.f.mood);});
     return el('div',{style:'display:flex;flex-direction:column;gap:var(--s3)'},Card({title:'Today’s prompt',as:'div'},el('p',{class:'serif',style:'font-size:var(--fs-title);margin:var(--s2) 0 var(--s3);line-height:1.3'},promptOf(dk)),done?el('p',{class:'small',style:'color:var(--action-text);font-weight:var(--fw-medium);margin:0'},'You wrote today.'):btnP('Write today’s entry',()=>entrySheet(hub,t,null,{preset:{note:promptOf(dk)}}),{style:'width:100%'})),
       Object.keys(by).length>=3?Card({title:'Mood, last 30 days',as:'div'},el('div',{class:'moodrow'},days.map(d=>el('i',{class:by[d]?'m'+by[d]:'',title:`${mD(d)}${by[d]?' · '+MOODS[5-by[d]]:''}`}))),el('div',{class:'small muted',style:'display:flex;justify-content:space-between;margin-top:var(--s1)'},el('span',{},mD(days[0])),el('span',{},'Today'))):null);},
   tileX:l=>({v:String(streakOf(l.map(x=>x.f.date))),small:'days',sub:'writing streak'})}),
 tplTool({id:'decisions',name:'Decision log',icon:'layers',word:'decision',tpl:'collection',optIn:true,whatLabel:'The decision',statusLabel:'How it turned out',statuses:['Open','Went well','Mixed','Went badly'],extra:[F('opts','What else you considered'),F('expect','What you expect to happen'),F('conf','How sure you are','select',{opts:['Very sure','Fairly sure','Coin flip']}),F('review','Check back on','date',{blank:true})],noteLabel:'What actually happened',addLabel:'Log a decision',
   dueKey:'review',dueWord:'Check back',dueWin:0,dueOverdue:true,cal:false,closed:x=>x.f.status!=='Open',feedTitle:x=>`How did “${x.f.what}” turn out?`,
   say:'Write down a decision and what you expect, then get asked in three months how it turned out.',shows:[['T','When it’s time to look back']],
   afterX:x=>{if(!x.f.review)x.f.review=addK(k(new Date(x.createdAt||Date.now())),91);},
   subX:x=>x.f.status==='Open'?[x.f.conf,x.f.review?`check back ${mD(x.f.review)}`:null].filter(Boolean).join(' · '):[x.f.status,x.f.conf?`was ${x.f.conf.toLowerCase()}`:null].filter(Boolean).join(' · '),
   head:(hub,t,l)=>{const dn=l.filter(x=>x.f.status!=='Open');if(dn.length<3)return null;const sure=dn.filter(x=>x.f.conf==='Very sure'),good=xs=>xs.filter(x=>x.f.status==='Went well').length;return headCard(kv('Went well',`${good(dn)} of ${dn.length}`),sure.length?kv('When very sure',`${good(sure)} of ${sure.length}`):null);}}),
 {id:'yir',name:'Year in review',icon:'star',word:'year',optIn:true,hide:true,fields:[F('what','Theme')],view:vYir,title:x=>x.f.what,sub:()=>'',sum:()=>`${today().getFullYear()} so far`,tile:()=>({v:String(today().getFullYear()),sub:'so far'}),intro:null});
function yirStats(y){const a=`${y}-01-01`,b=`${y}-12-31`,cnt=(hub,tool,f=x=>inYear(x.f.date,y))=>entries(hub,tool).filter(f).length;
  return[
   ['Tasks finished',SC.tasks.v(a,b)],['Habit check-ins',SC.habits.v(a,b)],
   ['Goals reached',get.all('goal',{archived:true}).filter(g=>g.finished&&inYear(k(new Date(g.finishedAt||0)),y)).length],
   ['Projects finished',get.all('project',{archived:true}).filter(p=>p.finished&&inYear(k(new Date(p.finishedAt||0)),y)).length],
   ['Workouts',cnt('Health','workouts')],['Books finished',entries('Learning','reading').filter(x=>x.f.status==='Finished'&&inYear(x.f.finOn||k(new Date(x.updatedAt||0)),y)).length],
   ['Trips',cnt('Travel','trips')],['Wins logged',cnt('Career','wins')],['Hours focused',Math.round(Object.values(weekTime(a,b).actual).reduce((n,v)=>n+v,0)/60)],
   ['Journal entries',cnt('Personal growth','journal')],['Places visited',cnt('Travel','places')],['Volunteer hours',Math.round(sumN(entries('Community','volunteer').filter(x=>inYear(x.f.date,y)&&x.f.date<=todayK())))],
  ].filter(x=>x[1]>0);}
function vYir(page,hub,t){const S=App.state,y=S.yirYear||today().getFullYear(),st=yirStats(y);
  page.append(pageHead(`${y} in review`,y===today().getFullYear()?'So far this year':null,{back:hub,to:'area',actions:el('div',{style:'display:flex;gap:var(--s1)'},IconButton('Previous year',{html:ic('chevl',IC.md),onclick:()=>{S.yirYear=y-1;App.refresh();}}),y<today().getFullYear()?IconButton('Next year',{html:ic('chevr',IC.md),onclick:()=>{S.yirYear=y+1;App.refresh();}}):null)}));
  if(!st.length){page.append(el('div',{class:'list'},emptyState('Nothing logged in '+y,'As you finish tasks, log workouts and read books, your year fills in here.')));return;}
  page.append(StatRow(st.map(([l2,v])=>[Number(v).toLocaleString(numLoc()),l2]),{cls:'yirgrid',size:'lg'}));
  page.append(Button([el('span',{style:'display:grid',html:ic('play',IC.sm)}),`Play your ${y}`],{variant:'link',style:'justify-self:start',onclick:()=>rwYearStory(y)}));
  if(S._yirPlay){S._yirPlay=false;setTimeout(()=>rwYearStory(y),450);}
  {const hc=yirHighlightsCard(y);if(hc)page.append(hc);}
  {const ns=get.all('habit',{archived:true}).flatMap(h=>Object.entries(h.logNotes||{}).filter(([d,v])=>v&&inYear(d,y)).map(([d,v])=>[d,v,h.title])).sort((a,b)=>a[0]<b[0]?1:-1);if(ns.length)page.append(Card({title:'From your check-ins'},el('div',{class:'list',style:'box-shadow:none;border:0'},ns.slice(0,6).map(([d,v,t])=>Row({as:'div'},DateBadge(d,{tone:'plain'}),el('span',{class:'grow'},el('b',{style:'font-weight:var(--fw-medium)'},v),el('small',{},t)))))));}
  const wins=entries('Career','wins').filter(x=>inYear(x.f.date,y)).slice(0,5),goals=get.all('goal',{archived:true}).filter(g=>g.finished&&inYear(k(new Date(g.finishedAt||0)),y)),books=entries('Learning','reading').filter(x=>x.f.status==='Finished'&&inYear(x.f.finOn||k(new Date(x.updatedAt||0)),y)),trips=entries('Travel','trips').filter(x=>inYear(x.f.date,y));
  const sec=(title,items)=>items.length?[SectionLabel(title),el('div',{class:'list'},items.map(s=>Row({as:'div',style:''},el('span',{class:'grow'},s))))]:[];
  page.append(...sec('Goals you reached',goals.map(g=>g.title)),...sec('Wins',wins.map(x=>x.f.what)),...sec('Books',books.map(x=>`${x.f.what}${x.f.by?` · ${x.f.by}`:''}`)),...sec('Trips',trips.map(x=>`${x.f.what} · ${mD(x.f.date)}`)));
  const moods=entries('Personal growth','journal').filter(x=>inYear(x.f.date,y)&&moodN(x.f.mood));if(moods.length>=5){const avg=moods.reduce((n,x)=>n+moodN(x.f.mood),0)/moods.length;page.append(el('p',{class:'small',style:'margin:0 var(--s1)'},`Your average mood was ${MOODS[5-Math.round(avg)].toLowerCase()} across ${moods.length} entries.`));}
  const cp=cfg('Personal growth','compass'),theme=(cp.f||{}).theme||'';let v=S.yirTheme??'';
  page.append(Card({title:`A theme for ${y+1}`,as:'div',style:'display:flex;flex-direction:column;gap:var(--s3)'},theme?Caption(`This year’s theme: ${theme}`,{as:'p',style:'margin:0'}):null,el('input',{id:'f-yir-theme',placeholder:'One word or phrase: Steady, Build, Room to breathe',value:v,oninput:e=>{S.yirTheme=e.target.value;},style:'min-height:var(--size-48);border:1px solid var(--border);border-radius:var(--r-row);padding:0 var(--s3);font:inherit;background:var(--surface-raised);color:var(--text)'}),btnP('Set it as next year’s theme',()=>{const tv=String(S.yirTheme||'').trim();if(!tv){toast('Type a theme first');return;}const c=cfg('Personal growth','compass');c.f=Object.assign({},c.f,{nextTheme:tv,nextYear:y+1});if(y+1<=today().getFullYear()||today().getMonth()===11)c.f.theme=tv;put(c);toast(`${y+1}: ${tv}`);},{style:'width:100%'})));}

/* ---------- Saving for a project ---------- */
const projFund=p=>entries('Finances','savings').find(x=>x.f.proj===p.id);
function projFundCard(r){const s=projFund(r);if(!s)return r.finished?null:el('button',{class:'otidy',onclick:()=>askFields({title:`Save for ${r.title}`,fields:[F('target','How much you need','number'),F('saved','Set aside so far','number',{def:0}),F('by','By when','date',{blank:true})],D:{target:'',saved:0,by:r.deadline||''},save:v=>{create('entry',{hub:'Finances',tool:'savings',f:{what:r.title,target:+v.target||0,saved:+v.saved||0,monthly:'',by:v.by||'',proj:r.id}});App.refresh();toast('Savings goal added',null,'Undo',{open:dest('tool',{hub:'Finances',tool:'savings'})});}})},IconTile(null,{html:ic('target',IC.md)}),el('span',{class:'grow'},el('b',{},'Set money aside for this'),el('small',{},'A savings goal that shows here and in Savings')),RowEnd('chevron'));
  const p=(+s.f.saved||0)/Math.max(1,+s.f.target||1),left=Math.max(0,(+s.f.target||0)-(+s.f.saved||0)),mo=s.f.by&&s.f.by>todayK()?Math.max(1,Math.ceil(daysBetween(todayK(),s.f.by)/30.4)):null;
  return Card({as:'div'},el('div',{class:'bl',style:'display:flex;justify-content:space-between;align-items:center'},el('span',{class:'lbl'},'Money for this'),Button('Savings',{variant:'link',size:'sm',onclick:()=>App.go('tool',{hub:'Finances',tool:'savings'})})),el('p',{style:'margin:var(--s2) 0 var(--s2)'},el('b',{class:'serif',style:'font-size:var(--fs-title);font-weight:var(--fw-regular)'},money0(+s.f.saved||0)),el('span',{class:'muted'},` of ${money0(+s.f.target||0)}`)),mBar(p),el('div',{style:'display:flex;justify-content:space-between;align-items:center;margin-top:var(--s3);gap:var(--s2)'},el('small',{class:'muted'},left?mo?`${money0(left/mo)} a month to finish by ${mD(s.f.by)}`:`${money0(left)} to go`:'Fully funded'),smallBtn('Add money',()=>askFields({title:`Add to ${r.title}`,fields:[F('n','Amount','number')],save:v=>{const ym=monthKey(today()),n=+v.n||0;s.f.saved=(+s.f.saved||0)+n;s.f.log=Object.assign({},s.f.log,{[ym]:(+(s.f.log||{})[ym]||0)+n});put(s);App.refresh();toast(`${money0(+v.n||0)} added`);}}))));}

/* ---------- Insights: mood next to sleep and workouts ---------- */
function moodInsight(){if(!toolOn('Personal growth','journal'))return null;const l=entries('Personal growth','journal').filter(x=>moodN(x.f.mood)&&x.f.date>=addK(todayK(),-60));if(l.length<5)return null;const wk=new Set(entries('Health','workouts').map(x=>x.f.date)),sl={};entries('Health','sleep').forEach(x=>{const h=sleepHrs(x);if(h)sl[addK(x.f.date,0)]=h;});ofType('Health','checkin','').forEach(x=>{if(+x.f.sleep&&!sl[x.f.date])sl[x.f.date]=+x.f.sleep;});
  const avg=xs=>xs.length?xs.reduce((n,x)=>n+moodN(x.f.mood),0)/xs.length:null,a=avg(l.filter(x=>wk.has(x.f.date))),b=avg(l.filter(x=>!wk.has(x.f.date))),c=avg(l.filter(x=>sl[x.f.date]>=7)),d=avg(l.filter(x=>sl[x.f.date]&&sl[x.f.date]<7)),w=v=>MOODS[5-Math.round(v)].toLowerCase(),lines=[];
  if(a!=null&&b!=null&&Math.abs(a-b)>=.3)lines.push(`On days you worked out, your mood averaged ${w(a)}, vs. ${w(b)} on other days.`);if(c!=null&&d!=null&&Math.abs(c-d)>=.3)lines.push(`After 7+ hours of sleep your mood averaged ${w(c)}, vs. ${w(d)} on less.`);
  return Card({title:'Mood',as:'div'},el('h2',{},w(avg(l)).replace(/^./,x=>x.toUpperCase())),el('p',{class:'sub'},`Your average over ${l.length} journal entries in the last 60 days.`),...lines.map(s=>el('p',{class:'small',style:'margin:var(--s2) 0 0'},s)));}

/* ---------- Movies and TV: pick for tonight ---------- */
function pickTonight(hub,t,pool){let i=Math.floor(Math.random()*pool.length),inst;const seen=new Set();const draw=b=>{b.innerHTML='';const x=pool[i];seen.add(i);b.append(el('div',{class:'pickt'},el('span',{class:'lbl'},x.f.status==='In progress'?'Keep going with':'Tonight'),el('b',{class:'serif'},x.f.what),el('small',{class:'muted'},[x.f.type,x.f.where?`on ${x.f.where}`:null,x.f.with?`with ${x.f.with}`:null,x.f.from?`from ${x.f.from}`:null,+x.f.eps?`episode ${(+x.f.ep||0)+1} of ${x.f.eps}`:null].filter(Boolean).join(' · '))),
  Button('Watch this',{variant:'primary',full:true,onclick:()=>{if(x.f.status!=='In progress'){x.f.status='In progress';put(x);}inst.close();toast(`Enjoy ${x.f.what}`);}}),pool.length>1?Button('Something else',{variant:'secondary',full:true,onclick:()=>{if(seen.size>=pool.length)seen.clear();let j=i;while(seen.has(j)||j===i)j=Math.floor(Math.random()*pool.length);i=j;draw(b);}}):null);};
  inst=openSheet({title:'Pick for tonight',left:{label:'Close'},build:b=>draw(b)});}

/* v236 · Year in review: the highlights (best streak, busiest month, where the time went) and a picture you can save */
function yirHighlights(y){const a=`${y}-01-01`,b=`${y}-12-31`,out={};
  try{const hs=get.all('habit',{archived:true}).map(h=>[h,habitBest(h)]).filter(x=>x[1]>1).sort((p,q)=>q[1]-p[1]);if(hs.length)out.streak={n:hs[0][1],name:hs[0][0].title,weekly:habitWeekly(hs[0][0])};}catch(e){}
  try{let best=-1,bm=null;for(let m=0;m<12;m++){const s=k(new Date(y,m,1)),e=k(new Date(y,m+1,0));if(s>todayK())break;const n=SC.tasks.v(s,e)+SC.habits.v(s,e);if(n>best){best=n;bm=m;}}if(best>0)out.month={m:bm,n:best};}catch(e){}
  try{const act=weekTime(a,b).actual,pl=weekTime(a,b).planned,src=Object.values(act).some(v=>v>0)?act:pl,top=Object.entries(src).filter(x=>x[1]>0).sort((p,q)=>q[1]-p[1]).slice(0,2);if(top.length)out.areas=top.map(x=>x[0]);}catch(e){}
  try{out.tasks=SC.tasks.v(a,b);out.workouts=entries('Health','workouts').filter(x=>inYear(x.f.date,y)).length;out.goals=get.all('goal',{archived:true}).filter(g=>g.finished&&inYear(k(new Date(g.finishedAt||0)),y)).length;}catch(e){}
  return out;}
function yirHighlightsCard(y){const H=yirHighlights(y),rows=[];
  if(H.streak)rows.push(['Best streak',`${H.streak.n} ${H.streak.weekly?'weeks':'days'} · ${H.streak.name}`]);
  if(H.month)rows.push(['Busiest month',MONL[H.month.m]]);
  if(H.areas)rows.push(['Most time',H.areas.join(' and ')]);
  if(!rows.length)return null;
  return Card({title:'Highlights',action:'Save as image',onAction:()=>yirImage(y)},el('div',{class:'list',style:'box-shadow:none;border:0'},rows.map(([l,v])=>Row({as:'div'},el('span',{class:'grow'},el('small',{},l),el('b',{style:'font-weight:var(--fw-medium)'},v))))));}
/* draws the year on a canvas, then shares it as a picture (or downloads it on a computer) */
async function yirImage(y){const H=yirHighlights(y),W=1080,Hh=1350,c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d');
  const acc=tok('--action','#466B5A'),deep=tok('--accent-deep','#1E2622');const gr=g.createLinearGradient(0,0,W*.4,Hh);gr.addColorStop(0,acc);gr.addColorStop(1,deep);g.fillStyle=gr;g.fillRect(0,0,W,Hh);
  try{await document.fonts.ready;}catch(e){}
  g.fillStyle='#fff';g.font='400 112px Newsreader, Georgia, serif';g.fillText(`Your ${y}`,90,210);
  g.font='500 34px Inter, system-ui, sans-serif';g.fillStyle='rgba(255,255,255,.72)';g.fillText(y===today().getFullYear()?'So far this year':'The whole year',94,272);
  const cells=[[H.tasks,'tasks done'],[H.streak?H.streak.n:0,H.streak?`${H.streak.weekly?'week':'day'} best streak · ${H.streak.name}`:'day best streak'],[H.workouts,'workouts'],[H.goals,'goals reached']].filter(x=>x[0]>0).slice(0,4);
  cells.forEach(([n,l],i)=>{const x=90+(i%2)*460,yy=360+Math.floor(i/2)*300;g.fillStyle='rgba(255,255,255,.09)';const r=36;g.beginPath();g.roundRect?g.roundRect(x,yy,430,260,r):g.rect(x,yy,430,260);g.fill();
    g.fillStyle='#fff';g.font='600 104px Inter, system-ui, sans-serif';g.fillText(Number(n).toLocaleString(numLoc()),x+40,yy+140);g.fillStyle='rgba(255,255,255,.75)';g.font='500 32px Inter, system-ui, sans-serif';const lab=l.length>26?l.slice(0,25)+'…':l;g.fillText(lab,x+40,yy+200);});
  let ly=360+Math.ceil(cells.length/2)*300+60;g.font='500 38px Inter, system-ui, sans-serif';
  if(H.month){g.fillStyle='rgba(255,255,255,.7)';g.fillText('Busiest month',94,ly);g.fillStyle='#fff';g.fillText(MONL[H.month.m],420,ly);ly+=64;}
  if(H.areas){g.fillStyle='rgba(255,255,255,.7)';g.fillText('Most time',94,ly);g.fillStyle='#fff';g.fillText(H.areas.join(' and '),420,ly);ly+=64;}
  g.fillStyle='rgba(255,255,255,.5)';g.font='500 28px Inter, system-ui, sans-serif';g.fillText('Life OS',94,Hh-80);
  c.toBlob(async b=>{if(!b){toast('Couldn’t make the picture');return;}const f=new File([b],`life-os-${y}.png`,{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[f]})&&isTouch()){await navigator.share({files:[f],title:`My ${y}`});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    const a=el('a',{href:URL.createObjectURL(b),download:f.name});document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);toast('Picture saved');},'image/png');}
/* from mid-December into the first week of January, Today offers the review once */
function yirNudge(dk){if(dk!==todayK())return null;const d=today(),m=d.getMonth(),day=d.getDate(),y=m===0?d.getFullYear()-1:d.getFullYear();
  if(!((m===11&&day>=15)||(m===0&&day<=7)))return null;const s=get.settings();if((s.yirSeen||0)>=y)return null;
  const go=()=>{setSettings({yirSeen:y});if(!toolOn('Personal growth','yir'))setToolOn('Personal growth','yir',true);App.state.yirYear=y;App.state._yirPlay=true;App.go('tool',{hub:'Personal growth',tool:'yir'});};
  return Card({tone:'tinted',cls:'yirnudge'},el('div',{class:'bl'},el('span',{class:'lbl',style:'color:var(--action-text)'},`Your ${y}`),IconButton('Not now',{size:'sm',html:ic('x',IC.xs),onclick:()=>{setSettings({yirSeen:y});App.refresh();}})),
    el('p',{style:'margin:var(--s1) 0 var(--s3)'},'Your year in review is ready: what you finished, your best streak and where the time went.'),Button('See your year',{variant:'primary',full:true,onclick:go}));}
