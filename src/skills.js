/* ---------- v450 · Learning › Skills: a list of its own. How confident you are out of 5, where it stands, and anything that backs it up. Nothing else in the app reads or writes it. ---------- */
const SKL_ST=['Developing','Completed','On hold'];
const sklSt=x=>SKL_ST.includes(x.f.st)?x.f.st:'Developing';
/* skills saved before this kept a level word or a 1-5 level */
const sklRate=x=>{const r=+x.f.rate;if(r>=0&&x.f.rate!=null&&x.f.rate!=='')return Math.min(5,Math.round(r));if(x.f.lv!=null&&x.f.lv!=='')return Math.min(5,+x.f.lv+2);return Math.max(0,Math.min(5,Math.round(+x.f.level||0)));};
const sklAll=()=>ofType('Learning','lskills','').sort((a,b)=>sklRate(b)-sklRate(a)||(a.f.what||'').localeCompare(b.f.what||''));
const sklUrl=u=>{const s=String(u||'').trim();if(!s)return '';const v=/^[a-z][\w+.-]*:/i.test(s)?s:`https://${s}`;return /^https?:\/\//i.test(v)?v:'';};
const sklDots=n=>el('span',{class:'skldots',role:'img','aria-label':n?`Confidence ${n} out of 5`:'Not rated yet'},[1,2,3,4,5].map(i=>el('i',{class:i<=n?'on':''})));
function sklResEditor(D){const box=el('div',{class:'list'});const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'');}catch(e){return '';}};
  const edit=(r,i)=>askFields({title:r?'Edit resource':'Add a resource',addLabel:r?'Save':'Add',D:r?clone(r):{t:'',url:'',note:''},fields:[F('t','What it is','text',{ph:'A course, book, video, certificate'}),F('url','Link (optional)'),F('note','Note (optional)')],save:X=>{const url=sklUrl(X.url);if(String(X.url||'').trim()&&!url){toast('That link doesn’t look right.');return false;}const o={id:r?r.id:uid('sr'),t:String(X.t).trim(),url,note:String(X.note||'').trim()};if(r)D.res[i]=o;else D.res=[...(D.res||[]),o];draw();}});
  const draw=()=>box.replaceChildren(...(D.res||[]).map((r,i)=>Row({as:'div',style:''},el('button',{class:'grow',type:'button',style:'text-align:left;min-width:0',onclick:()=>edit(r,i)},el('b',{style:'font-weight:var(--fw-medium)'},r.t),r.note||r.url?el('small',{},[r.note,host(r.url)].filter(Boolean).join(' · ')):null),r.url?Button('Open',{variant:'link',size:'sm',onclick:()=>window.open(r.url,'_blank','noopener')}):null,el('button',{class:'x',type:'button','aria-label':`Remove ${r.t}`,html:ic('x',IC.xs),onclick:()=>{D.res.splice(i,1);draw();}}))),
    el('button',{class:'qempty addrow',type:'button',onclick:()=>edit(null)},el('span',{class:'pplus',html:ic('plus',IC.xs)}),'Add a resource'));
  draw();return box;}
function sklSheet(rec,{preset=null}={}){const isEdit=!!rec,D=isEdit?Object.assign(clone(rec.f),{rate:sklRate(rec),st:sklSt(rec)}):Object.assign({what:'',rate:0,st:'Developing',res:[],files:[],note:''},preset||{});
  return crForm({title:isEdit?'Edit skill':'New skill',word:'skill',D,isEdit,label:'Skill',ph:'Spanish, public speaking, Python',
    extra:body=>{const rate=el('div',{class:'sklrate',role:'radiogroup','aria-label':'Confidence out of 5'}),st=el('div');
      const dr=()=>rate.replaceChildren(...[1,2,3,4,5].map(i=>el('button',{type:'button',class:i<=D.rate?'on':'',role:'radio','aria-checked':String(i===D.rate),'aria-label':`${i} out of 5`,onclick:()=>{D.rate=D.rate===i?0:i;dr();}},String(i)))),
        ds=()=>st.replaceChildren(seg(SKL_ST.map(s=>[s,s]),D.st,v=>{D.st=v;ds();}));dr();ds();
      body.append(SectionLabel('How confident are you?'),rate,SectionLabel('Status'),st,SectionLabel('Resources'),sklResEditor(D),crFilesEditor(D,{word:'file or photo'}),fieldNotes('f-skl-note','Notes','Optional',D.note||'',v=>D.note=v,{rows:1,min:26}));},
    save:D=>{delete D.lv;delete D.lvHist;delete D.level;delete D.target;delete D.goal;if(isEdit){rec.f=D;put(rec);toast('Saved');}else{create('entry',{hub:'Learning',tool:'lskills',f:D});toast('Skill added');}},
    del:isEdit?()=>crDel(rec,'Skill'):null});}
function sklRow(s){const n=(s.f.res||[]).length+(s.f.files||[]).length;
  return crSwipe(Row({as:'div',cls:'crskill',style:''},el('button',{class:'grow',type:'button',style:'text-align:left;min-width:0',onclick:()=>sklSheet(s)},el('b',{style:'font-weight:var(--fw-medium)'},s.f.what)),n?el('span',{class:'crclip',title:`${n} resource${n===1?'':'s'}`,html:ic('link',IC.xs)}):null,sklDots(sklRate(s))),
    {right:{label:'Edit',color:'var(--accent)',run:()=>sklSheet(s)},left:{label:'Delete',color:'var(--red)',run:()=>crDel(s,'Skill')}});}
function lnVSkills(page,hub,t){const S=sklAll();toolHead(page,hub,t,{actions:plusB('skill',()=>sklSheet())});
  if(!S.length){page.append(crEmpty('bolt','What you’re learning or already good at, and how confident you feel in each.','Add a skill',()=>sklSheet()));return;}
  SKL_ST.forEach(st=>{const L=S.filter(s=>sklSt(s)===st);if(L.length)page.append(lblRow(st),el('div',{class:'list'},L.map(sklRow)));});}
