const test=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto'),C=require('../account-core');
const a=randomUUID(),b=randomUUID(),h=randomUUID(),p=randomUUID(),date='2027-01-02';
const task=(id,name,done=false)=>({id,name,done,date,kind:0,area:2,proj:''});
const empty=C.empty;
const row=(section,itemKey,payload,revision=1,deleted=false)=>({section,itemKey,payload,revision,deleted,updatedAt:new Date().toISOString()});
const keyed=(...rows)=>Object.fromEntries(rows.map(r=>[C.key(r.section,r.itemKey),r]));
test('guest data, settings, per-day habits and all persisted sections round trip',()=>{
 const d={...empty(),tasks:[task(a,'A'),{...task(b,'sample'),demo:true}],projects:[{id:p,name:'P',area:2,note:''}],habits:[{id:h,name:'H',icon:'gym',marks:{[date]:2}}],days:{[date]:{gain:'walk'}},weeks:{[date]:{mode:1}},wheel:{'2027-01':[1,2,3,4,5,6,7,8]},goals:{'2027':{g:['Goal']}},notes:{[date]:'note'},steps:{[date]:{count:5,source:'manual'}},stepGoals:{[date]:5000},auto:false};
 const records=C.flatten(d);assert(!records['tasks/'+b]);assert.equal(records['habits/'+h+':'+date].payload,2);
 assert.deepEqual(C.reconstruct(records,d),d);
});
test('new account import never deletes or changes guest object',()=>{
 const d={...empty(),tasks:[task(a,'A')]};const snapshot=JSON.stringify(d);
 const plan=C.plan({},C.flatten(d),{});assert(plan.changes.some(x=>x.itemKey===a&&x.expectedRevision===0));assert.equal(JSON.stringify(d),snapshot);
});
test('empty cloud and previously synced records cannot wipe local data',()=>{
 const orig=row('tasks',a,task(a,'A'));const base=keyed(orig);
 const plan=C.plan(base,C.flatten({...empty(),tasks:[task(a,'A')]}),{});
 assert.equal(plan.merged['tasks/'+a].payload.name,'A');assert.equal(plan.conflicts.length,0);
});
test('two devices editing different records merge both changes',()=>{
 const base=keyed(row('tasks',a,task(a,'A')),row('tasks',b,task(b,'B')));
 const local=C.flatten({...empty(),tasks:[task(a,'A',true),task(b,'B')]});
 const remote={...base,...keyed(row('tasks',b,task(b,'B remote'),2))};
 const r=C.plan(base,local,remote);assert.equal(r.conflicts.length,0);
 assert(r.changes.some(x=>x.itemKey===a&&x.expectedRevision===1));assert.equal(r.merged['tasks/'+b].payload.name,'B remote');
});
test('same record changed on two devices yields explicit conflict',()=>{
 const base=keyed(row('tasks',a,task(a,'A')));
 const local=C.flatten({...empty(),tasks:[task(a,'A local')]});
 const remote=keyed(row('tasks',a,task(a,'A remote'),2));
 const r=C.plan(base,local,remote);assert.equal(r.conflicts.length,1);assert.equal(r.merged['tasks/'+a].payload.name,'A local');assert(!r.changes.some(x=>x.itemKey===a));
});
test('remote tombstone removes only unmodified record',()=>{
 const base=keyed(row('tasks',a,task(a,'A')));
 const remote=keyed(row('tasks',a,null,2,true));
 assert(!C.plan(base,C.flatten({...empty(),tasks:[task(a,'A')]}),remote).merged['tasks/'+a]);
 const r=C.plan(base,C.flatten({...empty(),tasks:[task(a,'A edited')]}),remote);
 assert.equal(r.conflicts.length,1);assert.equal(r.merged['tasks/'+a].payload.name,'A edited');
});
test('local deletion is sent with exact revision',()=>{
 const base=keyed(row('tasks',a,task(a,'A'),4));const r=C.plan(base,C.flatten(empty()),base);
 assert.deepEqual(r.changes.find(x=>x.itemKey===a),{section:'tasks',itemKey:a,expectedRevision:4,deleted:true,payload:null});
});
test('duplicate acknowledgement and property order do not create conflict',()=>{
 const base=keyed(row('tasks',a,task(a,'A')));
 const local=C.flatten({...empty(),tasks:[task(a,'A',true)]});
 const remote=keyed(row('tasks',a,{...task(a,'A'),done:true},2));
 const r=C.plan(base,local,remote);assert.equal(r.conflicts.length,0);assert(!r.changes.some(x=>x.itemKey===a));
 assert(C.eq({a:1,b:2},{b:2,a:1}));
});
test('habit marks on different days merge independently',()=>{
 const meta={id:h,name:'H',icon:'gym',_orbitaOrder:0};const day2='2027-01-03';
 const base=keyed(row('habits',h,meta),row('habits',h+':'+date,1));
 const local=C.flatten({...empty(),habits:[{id:h,name:'H',icon:'gym',marks:{[date]:2}}]});
 const remote={...base,...keyed(row('habits',h+':'+day2,1))};
 const r=C.plan(base,local,remote);assert.equal(r.conflicts.length,0);
 assert.deepEqual(C.reconstruct(r.merged).habits[0].marks,{[date]:2,[day2]:1});
});
test('unsafe IDs and unexpected keys rejected',()=>{
 assert.throws(()=>C.flatten({...empty(),tasks:[task("x' onclick='", 'bad')]}));
 assert.throws(()=>C.reconstruct(keyed(row('notes','constructor','bad'))));
});
test('regressed revisions rejected rather than overwriting data',()=>{
 const b=keyed(row('tasks',a,task(a,'A'),2));assert.throws(()=>C.plan(b,b,keyed(row('tasks',a,task(a,'Old'),1))));
});
