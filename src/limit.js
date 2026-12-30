/* ---------- v435 · limits: habits you want to stay under ----------
   A habit counts up to a target. A limit is the other way round: "3 nights out a week, at most".
   It's its own kind of record, so streaks, rewards, reminders and habit rates never cheer for doing more of it.
   Each morning Today asks about the night before. log[date] is true (it happened) or false (it didn't);
   a night with no answer stays unknown and is never counted either way. */
KINDN.limit='Limit';
const lmAll=()=>get.all('limit').filter(l=>!l.archived);
const lmMax=l=>Math.max(0,+l.max||0);
const lmAns=(l,dk)=>(l.log||{})[dk];
const lmFrom=l=>l.startDate||k(new Date(l.createdAt||Date.now()));
const lmWeek=dk=>{const s=habWeekStart(fromK(dk));return[...Array(7)].map((_,i)=>k(addD(s,i)));};
const lmN=(l,days)=>days.filter(d=>lmAns(l,d)===true).length;
const lmCount=(l,dk=todayK())=>`${lmN(l,lmWeek(dk))} of ${lmMax(l)}`;
const lmNoun=l=>String(l.title||'').toLowerCase();
/* v441 · a yes can be followed by two more questions: who with, and was it worth it. info[date]={who:[],worth:true|false|null} */
const lmFollow=l=>l.follow!==undefined?!!l.follow:/\bgo out\b/i.test(l.q||'');
const lmInfo=(l,dk)=>(l.info||{})[dk]||{};
const lmNames=t=>{const seen=new Set();return String(t||'').split(/[,\n]|\s+(?:and|&)\s+/i).map(x=>x.trim()).filter(x=>x&&!seen.has(x.toLowerCase())&&seen.add(x.toLowerCase()));};
/* the people you go out with most, for one-tap answers */
const lmCrew=l=>{const c=new Map();Object.keys(l.info||{}).sort().reverse().forEach(d=>(l.info[d].who||[]).forEach(w=>{const q=w.toLowerCase(),o=c.get(q)||{w,n:0};o.n++;c.set(q,o);}));return[...c.values()].sort((a,b)=>b.n-a.n).slice(0,6).map(o=>o.w);};
const lmStep=(l,dk)=>{const a=lmAns(l,dk),i=lmInfo(l,dk);return a===undefined?1:a!==true||!lmFollow(l)?0:!i.who?2:i.worth===undefined?3:0;};
function lmPatch(l,dk,p){l.info=Object.assign({},l.info,{[dk]:Object.assign({},lmInfo(l,dk),p)});put(l);}
function lmSet(l,dk,v,quiet){l.log=Object.assign({},l.log);if(v==null)delete l.log[dk];else l.log[dk]=!!v;if(v!==true&&l.info&&l.info[dk]){l.info=Object.assign({},l.info);delete l.info[dk];}put(l);if(!quiet)App.refresh();}
/* after midnight the night isn't over yet, so the question waits for 4 AM */
const LM_AT=240;
const lmDue=(l,tk=todayK())=>{const y=addK(tk,-1);return !l.paused&&nowMin()>=LM_AT&&y>=lmFrom(l)&&lmStep(l,y)>0;};
function lmTodayCards(tk){if(tk!==todayK())return[];return lmAll().filter(l=>lmDue(l,tk)).map(l=>{const y=addK(tk,-1),wkw=lmWeek(y)[0]===lmWeek(tk)[0]?'this':'last',DR=App.state.lmDraft=App.state.lmDraft||{},dk=l.id+y;let busy=false;
  const card=el('section',{class:'card cicard ckcard lmcard','data-lm':l.id});
  /* each answer is saved as it's given, so leaving halfway picks up at the next question */
  const move=(fn,focus)=>{if(busy)return;busy=true;buzz(6);const go=()=>{fn();busy=false;if(lmStep(l,y)){draw();card.classList.remove('lmgo');if(focus)card.querySelector('h2').focus({preventScroll:true});}else{delete DR[dk];const v=lmAns(l,y);toast(v?`${lmCount(l,y)} ${lmNoun(l)} ${wkw} week`:'Saved',()=>lmSet(l,y,null),'Undo',{force:true});App.refresh();}};if(!motionOK()){go();return;}card.classList.add('lmgo');setTimeout(go,240);};
  const yn=(yes,no)=>el('div',{class:'lmyn'},Button('Yes',{variant:'secondary',onclick:yes}),Button('No',{variant:'secondary',onclick:no}));
  const foot=(back,skip)=>el('div',{class:'lmft'},Button('Back',{variant:'link',onclick:()=>move(back,true)}),skip?Button('Skip',{variant:'link',onclick:()=>move(skip,true)}):null);
  const draw=()=>{const st=lmStep(l,y);card.replaceChildren(el('div',{class:'ckhd'},el('span',{class:'lbl',role:'heading','aria-level':'2'},DOW[fromK(y).getDay()]+' night'),el('small',{class:'tnum'},`${lmCount(l,y)} ${wkw} week`)),
    el('h2',{tabindex:'-1'},st===2?'Who with?':st===3?'Was it worth it?':l.q||`${l.title} last night?`));
    if(st===1)card.append(yn(()=>move(()=>lmSet(l,y,true,true),true),()=>move(()=>lmSet(l,y,false,true))));
    else if(st===2){const val=()=>DR[dk]||'',has=w=>lmNames(val()).some(x=>x.toLowerCase()===w.toLowerCase());
      const save=()=>move(()=>lmPatch(l,y,{who:lmNames(val())}),true);
      const inp=el('input',{class:'crin',value:val(),placeholder:'Names, separated by commas',autocomplete:'off',autocapitalize:'words',enterkeyhint:'next','aria-label':'Who with',oninput:e=>{DR[dk]=e.target.value;sync();},onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();save();}}});
      const chips=lmCrew(l).map(w=>Chip(w,{onclick:()=>{const N=lmNames(val());DR[dk]=(has(w)?N.filter(x=>x.toLowerCase()!==w.toLowerCase()):[...N,w]).join(', ');inp.value=DR[dk];sync();}}));
      const nx=Button('Next',{variant:'secondary',full:true,onclick:save});
      const sync=()=>{chips.forEach(c=>{const on=has(c.textContent);c.classList.toggle('on',on);c.setAttribute('aria-pressed',String(on));});nx.textContent=lmNames(val()).length?'Next':'Skip';};sync();
      card.append(...[chips.length?el('div',{class:'chips'},chips):null,inp,nx,foot(()=>lmSet(l,y,null,true))].filter(Boolean));}
    else card.append(yn(()=>move(()=>lmPatch(l,y,{worth:true})),()=>move(()=>lmPatch(l,y,{worth:false}))),foot(()=>{DR[dk]=(lmInfo(l,y).who||[]).join(', ');l.info=Object.assign({},l.info);delete l.info[y];put(l);},()=>lmPatch(l,y,{worth:null})));};
  draw();return card;});}
/* the same two answers for a night filled in later, or to change one */
function lmNight(l,dk){const i=lmInfo(l,dk),D={who:(i.who||[]).join(', '),worth:i.worth===true?'Yes':i.worth===false?'No':'Not sure'};askFields({title:`${DOW[fromK(dk).getDay()]} night, ${mdS(fromK(dk))}`,word:'night',req:false,D,fields:[F('who','Who with?'),F('worth','Was it worth it?','select',{opts:['Yes','No','Not sure']})],save:V=>{lmPatch(l,dk,{who:lmNames(V.who),worth:V.worth==='Yes'?true:V.worth==='No'?false:null});App.refresh();}});}
function lmAsk(l,dk){const a=lmAns(l,dk);pickOne(`${DOW[fromK(dk).getDay()]} night, ${mdS(fromK(dk))}`,[['y','Yes, it counts'],['n','No'],['x','Not answered']],a===true?'y':a===false?'n':'x',v=>{lmSet(l,dk,v==='y'?true:v==='n'?false:null);if(v==='y'&&lmFollow(l))setTimeout(()=>lmNight(l,dk),380);});}
const lmState=(l,dk)=>{const a=lmAns(l,dk);return a===true?'yes':a===false?'no':'';};
const lmSay=(l,dk)=>`${shortDay(dk)}, ${{yes:'yes',no:'no','':'not answered'}[lmState(l,dk)]}`;
/* tonight can be answered early; later days can't */
function lmDays(l,days){const tk=todayK();return el('div',{class:'atdays',role:'group','aria-label':'This week'},days.map(d=>el('button',{class:'atday',type:'button',disabled:d>tk||null,'aria-label':lmSay(l,d),onclick:()=>lmAsk(l,d)},el('i',{class:['lmd',lmState(l,d),d===tk?'attdy':'',d>tk?'fut':''].filter(Boolean).join(' ')},DOW[fromK(d).getDay()][0]))));}
function lmCard(l){return withPress(el('section',{class:'card atcard athab'+(l.paused?' off':''),'aria-label':l.title,'data-lm':l.id},el('div',{class:'athd'},el('button',{class:'grow',type:'button',onclick:()=>App.go('limit',{id:l.id})},el('b',{},l.title),el('small',{},`At most ${lmMax(l)} a week`)),el('small',{class:'tnum'},l.paused?'Paused':lmCount(l))),lmDays(l,lmWeek(todayK()))),(x,y)=>openMenu(x,y,lmMenu(l)));}
const lmCards=area=>lmAll().filter(l=>!area||l.area===area).map(lmCard);
function lmMenu(l,page){return[page?null:{label:'Open',icon:'chevr',onclick:()=>App.go('limit',{id:l.id})},{label:'Edit',icon:'edit',onclick:()=>lmSheet(l)},{label:l.paused?'Resume':'Pause',icon:'time',onclick:()=>{l.paused=!l.paused;put(l);App.refresh();}},{label:'Archive',icon:'archive',onclick:()=>{archiveFlow(l);if(page)App.back('habits');else App.refresh();}},{label:'Delete',icon:'trash',danger:true,onclick:()=>{const c=clone(l);remove(l.id);if(page)App.back('habits');else App.refresh();toast('Limit deleted',()=>{put(c);App.refresh();});}}].filter(Boolean);}
function lmSheet(l){const D=l?{title:l.title,max:lmMax(l),q:l.q||'',notes:l.notes||'',follow:lmFollow(l)?'On':'Off'}:{title:'',max:3,q:'',notes:'',follow:'Off'};
  askFields({title:l?'Edit limit':'New limit',word:'limit',isEdit:!!l,addLabel:l?'Save':'Add',D,fields:[F('title','What to stay under, like Nights out'),F('max','At most this many a week','number'),F('q','Morning question, like Did you go out last night?'),F('follow','After a yes, ask who with and if it was worth it','select',{opts:['On','Off']}),F('notes','What counts','area')],
    save:V=>{const p={title:String(V.title||'').trim(),max:Math.min(7,Math.max(0,Math.round(+V.max||0))),q:String(V.q||'').trim(),notes:String(V.notes||'').trim(),follow:V.follow==='On'};if(!p.title)return;if(l){Object.assign(l,p);put(l);}else create('limit',Object.assign({log:{},area:null,startDate:todayK()},p));App.refresh();}});}
/* weeks that are over, fully answered, and at or under the limit */
function lmKept(l){const out=[];let w=k(addD(habWeekStart(today()),-7));for(let i=0;i<8;i++){const D=lmWeek(w);if(D[6]<lmFrom(l))break;if(lmN(l,D)>lmMax(l))out.push(false);else if(D.every(d=>d<lmFrom(l)||lmAns(l,d)!==undefined))out.push(true);w=addK(w,-7);}return out;}
function lmOften(l){const c=[0,0,0,0,0,0,0];let n=0;for(const d in(l.log||{}))if(l.log[d]===true){c[fromK(d).getDay()]++;n++;}if(n<6)return null;const m=Math.max(...c),i=c.indexOf(m);return m>=3&&c.filter(x=>x===m).length===1?`${DOW[i]} is the most common night: ${m} of ${n}.`:null;}
function viewLimit(root,id){const l=get.id(id),S=App.state;if(!l||l.kind!=='limit'){if(S.loading){root.append(tabSkeleton('more'));return;}App.back('habits');return;}
  const tk=todayK(),ym=S.lmM||tk.slice(0,7),d0=fromK(ym+'-01'),y=d0.getFullYear(),m=d0.getMonth(),n=new Date(y,m+1,0).getDate(),wk=weekStartOf(d0),lead=Math.round((d0-wk)/864e5),mv=x=>{S.lmM=k(new Date(y,m+x,1)).slice(0,7);App.refresh();},W=lmWeek(tk),kept=lmKept(l),mk=[...Array(n)].map((_,i)=>`${ym}-${pad2(i+1)}`);
  const outs=Object.keys(l.log||{}).filter(d=>l.log[d]===true).sort().reverse(),rated=outs.filter(d=>typeof lmInfo(l,d).worth==='boolean'),mo=lmFollow(l)?outs.filter(d=>d.slice(0,7)===ym):[];
  const page=el('div',{class:'page'+(l.paused?' held':'')},el('header',{},el('div',{class:'pghead'},backBtn('Habits','habits'),moreB('Limit options',e=>Menu(lmMenu(l,true),{at:e}))),el('h1',{class:'pgtitle',style:'margin-top:var(--s2)'},l.title),el('div',{class:'small muted',style:'margin-top:var(--s2)'},`${l.paused?'Paused · ':''}At most ${lmMax(l)} a week`)));
  page.append(Card({as:'div',cls:'athab'},el('div',{class:'athd'},el('b',{class:'grow'},'This week'),el('small',{class:'tnum'},lmCount(l))),lmDays(l,W)));
  page.append(StatRow([[String(lmN(l,mk)),MONL[m]],[kept.length?`${kept.filter(Boolean).length} of ${kept.length}`:'—','Weeks within limit'],...(rated.length?[[`${rated.filter(d=>lmInfo(l,d).worth).length} of ${rated.length}`,'Worth it']]:[])],{cls:'hstats',size:'sm'}));
  page.append(Card({as:'div',cls:'ckmonth'},el('div',{class:'ckmh'},IconButton('Earlier month',{html:ic('chevl',IC.md),onclick:()=>mv(-1)}),el('b',{},`${MONL[m]} ${y}`),IconButton('Later month',{html:ic('chevr',IC.md),disabled:ym>=tk.slice(0,7)||null,onclick:()=>mv(1)})),
    el('div',{class:'ckgrid'},[...Array(7)].map((_,i)=>el('small',{},DOW[addD(wk,i).getDay()][0])),[...Array(lead)].map(()=>el('span')),mk.map((d,i)=>d>tk?el('span',{class:'ckn'},String(i+1)):el('button',{class:'ckn lmd '+lmState(l,d),'aria-label':lmSay(l,d),onclick:()=>lmAsk(l,d)},String(i+1)))),
    el('div',{class:'ckleg lmleg'},[['yes','Yes'],['no','No'],['','Not answered']].map(([c,t])=>el('span',{},el('i',{class:'lmd '+c}),t)))));
  const o=lmOften(l);if(o)page.append(ckNote(o));
  if(mo.length)page.append(SectionLabel('Nights'),el('div',{class:'list'},mo.map(d=>{const i=lmInfo(l,d);return Row({title:(i.who||[]).join(', ')||'Add who with',sub:shortDay(d),trail:i.worth===true?{value:'Worth it'}:i.worth===false?{value:'Not worth it'}:'chevron',onOpen:()=>lmNight(l,d)});})));
  if(l.notes)page.append(SectionLabel('What counts'),el('p',{style:'margin:0 var(--s1);white-space:pre-wrap;overflow-wrap:anywhere'},l.notes));root.append(page);}
{const o0=openRec;openRec=function(r){if(r&&r.kind==='limit'){App.go('limit',{id:r.id});return;}return o0.apply(this,arguments);};}
window.__limit={lmAll,lmDue,lmKept,lmN,lmWeek,lmOften,lmStep,lmCrew};
