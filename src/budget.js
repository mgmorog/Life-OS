/* ---------- v449 · Budget: one paycheck split three ways. Bills, subscriptions and savings goals place themselves; anything else is a line you add, and it repeats every paycheck. ---------- */
const BG_B=[['Need','Needs'],['Want','Wants'],['Savings','Savings']],BG_IDS=BG_B.map(b=>b[0]);
const bgOf=(r,def)=>BG_IDS.includes(r.f.bk)?r.f.bk:def;
function bgPlan(){const C=fnCur();if(!C)return null;const L={Need:[],Want:[],Savings:[]},add=(b,o)=>L[b].push(o);
  C.bills.forEach(o=>{const sub=o.r.f.t==='sub';add(bgOf(o.r,sub?'Want':'Need'),{k:'bill',r:o.r,t:o.r.f.what,amt:o.amt});});
  if(C.yr)add('Need',{k:'yr',t:'Yearly bills, set aside',amt:C.yr});
  fnGoals().forEach(g=>{const v=fnGoalPer(g);if(v>0)add('Savings',{k:'goal',r:g,t:g.f.what,amt:v});});
  ofType(FN,'budget','').forEach(r=>add(bgOf(r,'Need'),{k:'line',r,t:r.f.what,amt:+r.f.amount||0}));
  const sum=Object.fromEntries(BG_IDS.map(b=>[b,L[b].reduce((n,o)=>n+o.amt,0)])),pay=C.amt+C.side,used=BG_IDS.reduce((n,b)=>n+sum[b],0);return{C,L,sum,pay,used,left:pay-used};}
function vBudget(page,hub,t){const P=bgPlan(),add=b=>entrySheet(hub,t,null,b?{preset:{bk:b}}:{});
  toolHead(page,hub,t,{actions:plusB(t.word,()=>add())});
  if(!P){page.append(Card({title:'Add your paycheck first'},Caption('Your budget splits each paycheck into needs, wants and savings.',{as:'p'}),Button('Add paycheck',{variant:'link',size:'sm',onclick:()=>paydaySheet()})));return;}
  const over=P.left<0,base=Math.max(P.pay,P.used,1);
  page.append(Card({title:over?'Over this paycheck':'Left to budget',cls:'bgsum'},bigN(money0(Math.abs(P.left)),`of ${money0(P.pay)}`),
    el('div',{class:'bgbar',role:'img','aria-label':BG_B.map(([b,n])=>`${n} ${money0(P.sum[b])}`).join(', ')},BG_B.map(([b])=>P.sum[b]>0?el('i',{class:'bg'+b,style:`width:${P.sum[b]/base*100}%`}):null)),
    el('div',{class:'bgkey small'},BG_B.map(([b,n])=>el('span',{class:'bg'+b},n,' ',el('b',{class:'tnum'},`${Math.round(P.sum[b]/Math.max(1,P.pay)*100)}%`)))),
    Caption(`${mD(P.C.a)} paycheck, until ${mD(P.C.b)}`,{as:'p'})));
  const tap=(o,b)=>e=>{if(o.k==='line'){entrySheet(hub,t,o.r);return;}if(o.k==='yr'){App.go('tool',{hub,tool:'bills'});return;}if(o.k==='goal'){entrySheet(hub,toolOf(hub,'savings'),o.r);return;}
    Menu([...BG_B.filter(x=>x[0]!==b).map(([id,n])=>({label:`Move to ${n.toLowerCase()}`,icon:'arrow',onclick:()=>{o.r.f.bk=id;put(o.r);App.refresh();}})),{label:o.r.f.t==='sub'?'Edit subscription':'Edit bill',icon:'edit',onclick:()=>entrySheet(hub,toolOf(hub,'bills'),o.r)}],{at:e});};
  BG_B.forEach(([b,n])=>{const l=P.L[b].slice().sort((x,y)=>y.amt-x.amt);page.append(SectionLabel(n,{action:el('b',{class:'tnum bgtot'},money0(P.sum[b]))}),
    el('div',{class:'list'},l.map(o=>rowX({t:o.t,on:tap(o,b),r:el('b',{class:'tnum blamt'},money0(o.amt))})),el('button',{class:'qempty bgadd',onclick:()=>add(b)},el('span',{class:'pplus',html:ic('plus',IC.xs)}),b==='Savings'?'Add savings':`Add a ${b.toLowerCase()}`)));});
}
{const T=HUBS[FN].tools,i=T.findIndex(t=>t.id==='bills');T.splice(i+1,0,{id:'budget',name:'Budget',icon:'m_budget',word:'budget line',view:vBudget,
  fields:[F('what','What for','text',{ph:'Groceries, gas, going out'}),F('amount','Amount each paycheck','number'),F('bk','Type','select',{opts:BG_IDS})],
  title:x=>x.f.what,sub:x=>x.f.bk||'Need',trail:x=>money0(x.f.amount),
  sum:()=>{const P=bgPlan();return P?`${money0(Math.abs(P.left))} ${P.left<0?'over':'left to budget'}`:'Split each paycheck';},
  tile:()=>{const P=bgPlan();return P?{v:money0(Math.abs(P.left)),sub:P.left<0?'over this paycheck':'left to budget'}:{v:'',sub:'Split each paycheck'};}});}
