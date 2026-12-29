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
function lmSet(l,dk,v){l.log=Object.assign({},l.log);if(v==null)delete l.log[dk];else l.log[dk]=!!v;put(l);App.refresh();}
/* after midnight the night isn't over yet, so the question waits for 4 AM */
const LM_AT=240;
const lmDue=(l,tk=todayK())=>{const y=addK(tk,-1);return !l.paused&&nowMin()>=LM_AT&&y>=lmFrom(l)&&lmAns(l,y)===undefined;};
function lmTodayCards(tk){if(tk!==todayK())return[];return lmAll().filter(l=>lmDue(l,tk)).map(l=>{const y=addK(tk,-1),n=lmN(l,lmWeek(y));let sent=false;
  const say=v=>{if(sent)return;sent=true;buzz(6);const fin=()=>{lmSet(l,y,v);toast(v?`${lmCount(l,y)} ${lmNoun(l)} ${lmWeek(y)[0]===lmWeek(tk)[0]?'this':'last'} week`:'Saved',()=>lmSet(l,y,null),'Undo',{force:true});};if(!motionOK()){fin();return;}card.classList.add('lmgo');setTimeout(fin,240);};
  const card=el('section',{class:'card cicard ckcard lmcard','data-lm':l.id},el('div',{class:'ckhd'},el('span',{class:'lbl',role:'heading','aria-level':'2'},DOW[fromK(y).getDay()]+' night'),el('small',{class:'tnum'},`${n} of ${lmMax(l)} ${lmWeek(y)[0]===lmWeek(tk)[0]?"this":"last"} week`)),el('h2',{},l.q||`${l.title} last night?`),el('div',{class:'lmyn'},Button('Yes',{variant:'secondary',onclick:()=>say(true)}),Button('No',{variant:'secondary',onclick:()=>say(false)})),l.notes?Caption(l.notes,{as:'p'}):null);return card;});}
function lmAsk(l,dk){const a=lmAns(l,dk);pickOne(`${DOW[fromK(dk).getDay()]} night, ${mdS(fromK(dk))}`,[['y','Yes, it counts'],['n','No'],['x','Not answered']],a===true?'y':a===false?'n':'x',v=>lmSet(l,dk,v==='y'?true:v==='n'?false:null));}
const lmState=(l,dk)=>{const a=lmAns(l,dk);return a===true?'yes':a===false?'no':'';};
const lmSay=(l,dk)=>`${shortDay(dk)}, ${{yes:'yes',no:'no','':'not answered'}[lmState(l,dk)]}`;
/* tonight can be answered early; later days can't */
function lmDays(l,days){const tk=todayK();return el('div',{class:'atdays',role:'group','aria-label':'This week'},days.map(d=>el('button',{class:'atday',type:'button',disabled:d>tk||null,'aria-label':lmSay(l,d),onclick:()=>lmAsk(l,d)},el('i',{class:['lmd',lmState(l,d),d===tk?'attdy':'',d>tk?'fut':''].filter(Boolean).join(' ')},DOW[fromK(d).getDay()][0]))));}
function lmCard(l){return withPress(el('section',{class:'card atcard athab'+(l.paused?' off':''),'aria-label':l.title,'data-lm':l.id},el('div',{class:'athd'},el('button',{class:'grow',type:'button',onclick:()=>App.go('limit',{id:l.id})},el('b',{},l.title),el('small',{},`At most ${lmMax(l)} a week`)),el('small',{class:'tnum'},l.paused?'Paused':lmCount(l))),lmDays(l,lmWeek(todayK()))),(x,y)=>openMenu(x,y,lmMenu(l)));}
const lmCards=area=>lmAll().filter(l=>!area||l.area===area).map(lmCard);
function lmMenu(l,page){return[page?null:{label:'Open',icon:'chevr',onclick:()=>App.go('limit',{id:l.id})},{label:'Edit',icon:'edit',onclick:()=>lmSheet(l)},{label:l.paused?'Resume':'Pause',icon:'time',onclick:()=>{l.paused=!l.paused;put(l);App.refresh();}},{label:'Archive',icon:'archive',onclick:()=>{archiveFlow(l);if(page)App.back('habits');else App.refresh();}},{label:'Delete',icon:'trash',danger:true,onclick:()=>{const c=clone(l);remove(l.id);if(page)App.back('habits');else App.refresh();toast('Limit deleted',()=>{put(c);App.refresh();});}}].filter(Boolean);}
function lmSheet(l){const D=l?{title:l.title,max:lmMax(l),q:l.q||'',notes:l.notes||''}:{title:'',max:3,q:'',notes:''};
  askFields({title:l?'Edit limit':'New limit',word:'limit',isEdit:!!l,addLabel:l?'Save':'Add',D,fields:[F('title','What to stay under, like Nights out'),F('max','At most this many a week','number'),F('q','Morning question, like Did you go out last night?'),F('notes','What counts','area')],
    save:V=>{const p={title:String(V.title||'').trim(),max:Math.min(7,Math.max(0,Math.round(+V.max||0))),q:String(V.q||'').trim(),notes:String(V.notes||'').trim()};if(!p.title)return;if(l){Object.assign(l,p);put(l);}else create('limit',Object.assign({log:{},area:null,startDate:todayK()},p));App.refresh();}});}
/* weeks that are over, fully answered, and at or under the limit */
function lmKept(l){const out=[];let w=k(addD(habWeekStart(today()),-7));for(let i=0;i<8;i++){const D=lmWeek(w);if(D[6]<lmFrom(l))break;if(lmN(l,D)>lmMax(l))out.push(false);else if(D.every(d=>d<lmFrom(l)||lmAns(l,d)!==undefined))out.push(true);w=addK(w,-7);}return out;}
function lmOften(l){const c=[0,0,0,0,0,0,0];let n=0;for(const d in(l.log||{}))if(l.log[d]===true){c[fromK(d).getDay()]++;n++;}if(n<6)return null;const m=Math.max(...c),i=c.indexOf(m);return m>=3&&c.filter(x=>x===m).length===1?`${DOW[i]} is the most common night: ${m} of ${n}.`:null;}
function viewLimit(root,id){const l=get.id(id),S=App.state;if(!l||l.kind!=='limit'){if(S.loading){root.append(tabSkeleton('more'));return;}App.back('habits');return;}
  const tk=todayK(),ym=S.lmM||tk.slice(0,7),d0=fromK(ym+'-01'),y=d0.getFullYear(),m=d0.getMonth(),n=new Date(y,m+1,0).getDate(),wk=weekStartOf(d0),lead=Math.round((d0-wk)/864e5),mv=x=>{S.lmM=k(new Date(y,m+x,1)).slice(0,7);App.refresh();},W=lmWeek(tk),kept=lmKept(l),mk=[...Array(n)].map((_,i)=>`${ym}-${pad2(i+1)}`);
  const page=el('div',{class:'page'+(l.paused?' held':'')},el('header',{},el('div',{class:'pghead'},backBtn('Habits','habits'),moreB('Limit options',e=>Menu(lmMenu(l,true),{at:e}))),el('h1',{class:'pgtitle',style:'margin-top:var(--s2)'},l.title),el('div',{class:'small muted',style:'margin-top:var(--s2)'},`${l.paused?'Paused · ':''}At most ${lmMax(l)} a week`)));
  page.append(Card({as:'div',cls:'athab'},el('div',{class:'athd'},el('b',{class:'grow'},'This week'),el('small',{class:'tnum'},lmCount(l))),lmDays(l,W)));
  page.append(StatRow([[String(lmN(l,mk)),MONL[m]],[kept.length?`${kept.filter(Boolean).length} of ${kept.length}`:'—','Weeks within limit']],{cls:'hstats',size:'sm'}));
  page.append(Card({as:'div',cls:'ckmonth'},el('div',{class:'ckmh'},IconButton('Earlier month',{html:ic('chevl',IC.md),onclick:()=>mv(-1)}),el('b',{},`${MONL[m]} ${y}`),IconButton('Later month',{html:ic('chevr',IC.md),disabled:ym>=tk.slice(0,7)||null,onclick:()=>mv(1)})),
    el('div',{class:'ckgrid'},[...Array(7)].map((_,i)=>el('small',{},DOW[addD(wk,i).getDay()][0])),[...Array(lead)].map(()=>el('span')),mk.map((d,i)=>d>tk?el('span',{class:'ckn'},String(i+1)):el('button',{class:'ckn lmd '+lmState(l,d),'aria-label':lmSay(l,d),onclick:()=>lmAsk(l,d)},String(i+1)))),
    el('div',{class:'ckleg lmleg'},[['yes','Yes'],['no','No'],['','Not answered']].map(([c,t])=>el('span',{},el('i',{class:'lmd '+c}),t)))));
  const o=lmOften(l);if(o)page.append(ckNote(o));
  if(l.notes)page.append(SectionLabel('What counts'),el('p',{style:'margin:0 var(--s1);white-space:pre-wrap;overflow-wrap:anywhere'},l.notes));root.append(page);}
{const o0=openRec;openRec=function(r){if(r&&r.kind==='limit'){App.go('limit',{id:r.id});return;}return o0.apply(this,arguments);};}
window.__limit={lmAll,lmDue,lmKept,lmN,lmWeek,lmOften};
