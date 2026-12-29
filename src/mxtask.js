/* ---------- v418 · tasks that ask for a number ----------
   A task can point at Health measurements (r.measure = [ids]). Ticking it opens a short form for them.
   Save keeps it ticked, Cancel unticks it, and anything already logged that day (say, synced from a scale) isn't asked again. */
const mtList=r=>(r&&r.kind==='task'&&Array.isArray(r.measure)?r.measure:[]).map(id=>get.id(id)).filter(x=>x&&x.kind==='entry'&&x.tool==='measure');
const mtLast=x=>{const L=mxLogs(x);return L[L.length-1]||null;};
function mtPut(x,dk,v){x.f.logs=[...(x.f.logs||[]).filter(l=>l.date!==dk),{date:dk,v}];put(x,{silent:true});}
function mtAsk(r,dk){if(!isDone(r,dk))return;const tk=todayK(),L=mtList(r).filter(x=>!(x.f.logs||[]).some(l=>l.date===tk));if(!L.length){toast('Already logged today');return;}
  let saved=false;askFields({title:r.title,addLabel:'Save',word:'reading',isEdit:false,D:{date:tk},fields:[...L.map(x=>{const z=mtLast(x);return F(x.id,`${x.f.what}${x.f.unit?` (${x.f.unit})`:''}`,'number',{blank:true,ph:z?`Last ${z.v}`:''});}),F('date','Date','date')],
    save:D=>{const got=L.filter(x=>D[x.id]!==''&&D[x.id]!=null&&!isNaN(+D[x.id]));if(!got.length){toast('Add at least one number');return false;}saved=true;got.forEach(x=>mtPut(x,D.date||tk,+D[x.id]));App.refresh();setTimeout(()=>toast(got.map(x=>`${x.f.what} ${+D[x.id]}${x.f.unit==='%'?'%':x.f.unit?' '+x.f.unit:''}`).join(' · ')),260);},
    onClose:()=>{if(saved)return;setTaskDone(r,dk,false,{quiet:true});App.refresh();}});}
{const s0=setTaskDone;setTaskDone=function(r,dk,on,opts){const out=s0.apply(this,arguments);if(on&&(!(opts&&opts.quiet)||opts.ask)&&mtList(r).length)setTimeout(()=>mtAsk(r,dk),520);return out;};}
/* the row in a task's details */
function mtRow(ctx,box,D,open,redraw){const all=ofType('Health','measure',''),on=(D.measure||[]).filter(id=>all.some(x=>x.id===id));if(!all.length||(!on.length&&!open))return;
  box.append(ctx.row('measure','chart','Ask me to log',on.length?all.filter(x=>on.includes(x.id)).map(x=>x.f.what).join(', '):'Nothing',{tap:()=>menuAt(all.map(x=>{const h=on.includes(x.id);return{label:`${h?'✓ ':''}${x.f.what}`,onclick:()=>{D.measure=h?on.filter(i=>i!==x.id):[...on,x.id];if(!D.measure.length)delete D.measure;redraw();}};}))}));}
window.__mxtask={mtAsk,mtList};
