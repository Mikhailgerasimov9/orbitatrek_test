'use strict';
// Per-record optimistic merging. No replace-all cloud writes.
(function(root){
 const sections=['tasks','projects','habits','days','weeks','wheel','goals','notes','settings'];
 const arrays=['tasks','projects','habits'], dicts=['days','weeks','wheel','goals','notes'];
 const prefs=['defaultsV6','habitAreaDefaultsV1','hideExamples','setupPending','order','hidden','still','auto','hiddenReviewDay'];
 const uid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 const date=/^\d{4}-\d{2}-\d{2}$/;
 const safeKey=/^[A-Za-z0-9._:-]{1,120}$/;
 const clone=x=>JSON.parse(JSON.stringify(x));
 const own=(o,k)=>Object.hasOwn(o,k);
 const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
 const eq=(a,b)=>a===b||JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
 const key=(section,itemKey)=>section+'/'+itemKey;
 const empty=()=>({tasks:[],projects:[],habits:[],days:{},weeks:{},wheel:{},goals:{},notes:{},defaultsV6:true,habitAreaDefaultsV1:true,hideExamples:true,setupPending:false,order:['plans','mood'],hidden:['habits','goals','balance','projects','notes','compass','report','progress','events']});
 function checkKey(s,k){
  if(!sections.includes(s)||!safeKey.test(k)||['__proto__','constructor','prototype'].includes(k))throw Error('invalid_record_key');
  if(['tasks','projects'].includes(s)&&!uid.test(k))throw Error('invalid_id');
  if(s==='habits'&&!(uid.test(k)||(uid.test(k.split(':')[0])&&date.test(k.split(':')[1])&&k.split(':').length===2)))throw Error('invalid_habit_key');
 }
 function flatten(db){
  const out={};
  function put(section,itemKey,payload){checkKey(section,itemKey);if(payload===undefined||payload===null)return;out[key(section,itemKey)]={section,itemKey,payload:clone(payload),deleted:false}}
  for(const s of arrays){
   for(const [i,x] of (db[s]||[]).entries()){
    if(s==='tasks'&&x.demo)continue;
    if(s==='habits'){
     const {marks,...rest}=x;
     put(s,x.id,{...rest,_orbitaOrder:i});
     for(const [d,m] of Object.entries(marks||{}))put(s,x.id+':'+d,m);
    }else put(s,x.id,s==='projects'?{...x,_orbitaOrder:i}:x);
   }
  }
  for(const s of dicts)for(const [k,v] of Object.entries(db[s]||{}))put(s,k,v);
  for(const p of prefs)if(own(db,p))put('settings',p,db[p]);
  for(const p of ['steps','stepGoals'])for(const [k,v] of Object.entries(db[p]||{}))put('settings',p+':'+k,v);
  return out;
 }
 function reconstruct(records,current=empty()){
  const out=empty(), habits=new Map(), marks=[];
  // Preserve metadata unknown to this version of the adapter rather than stripping it.
  for(const [k,v] of Object.entries(current))if(!arrays.includes(k)&&!dicts.includes(k)&&!prefs.includes(k)&&!['steps','stepGoals'].includes(k))out[k]=clone(v);
  for(const p of prefs)delete out[p];
  for(const r of Object.values(records)){
   const {section:s,itemKey:k,payload:p,deleted}=r;
   checkKey(s,k);if(deleted)continue;
   if(s==='tasks'||s==='projects'){
    if(!p||p.id!==k||typeof p.name!=='string')throw Error('invalid_record');
    if(s==='tasks'&&p.demo)continue;
    out[s].push(clone(p));
   }else if(s==='habits'){
    if(k.includes(':'))marks.push([k,p]);
    else{if(!p||p.id!==k||typeof p.name!=='string')throw Error('invalid_record');habits.set(k,{...clone(p),marks:{}})}
   }else if(dicts.includes(s)){
    if(!/^[0-9-]+$/.test(k))throw Error('invalid_date_key');
    out[s][k]=clone(p);
   }else if(s==='settings'){
    if(prefs.includes(k))out[k]=clone(p);
    else if(/^(steps|stepGoals):\d{4}-\d{2}-\d{2}$/.test(k)){const [name,d]=k.split(':');(out[name]??={})[d]=clone(p)}
   }
  }
  for(const [k,v] of marks){const [id,d]=k.split(':');if(habits.has(id))habits.get(id).marks[d]=clone(v)}
  out.habits=[...habits.values()];
  for(const s of ['habits','projects']){out[s].sort((a,b)=>(a._orbitaOrder??0)-(b._orbitaOrder??0)||a.id.localeCompare(b.id));for(const x of out[s])delete x._orbitaOrder}
  // Demo plans only belong to the local UI; retain rather than upload.
  out.tasks.push(...(current.tasks||[]).filter(t=>t.demo).map(clone));
  return out;
 }
 const value=r=>!r||r.deleted?null:r.payload;
 function plan(base,local,remote){
  const merged={...local},known={...base},changes=[],conflicts=[];
  for(const k of new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote)])){
   const b=base[k],l=local[k],r=remote[k]||b;
   if(r&&b&&r.revision<b.revision)throw Error('remote_revision_regressed');
   const localChanged=!eq(value(l),value(b)),remoteChanged=!eq(value(r),value(b));
   if(localChanged&&remoteChanged&&!eq(value(l),value(r))){conflicts.push({key:k,local:l||null,remote:r||null});continue}
   if(r)known[k]=r;
   if(localChanged&&!eq(value(l),value(r))){
    const src=l||b;
    changes.push({section:src.section,itemKey:src.itemKey,expectedRevision:r?.revision??0,deleted:!l,payload:l?.payload??null});
   }else if(r&&!r.deleted)merged[k]=r;
   else if(r?.deleted)delete merged[k];
  }
  return {merged,known,changes,conflicts};
 }
 const api={sections,empty,flatten,reconstruct,plan,key,eq,value,uid};
 if(typeof module!=='undefined')module.exports=api;
 else root.OrbitaAccountCore=api;
})(globalThis);
