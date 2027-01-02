
'use strict'
const $=id=>document.getElementById(id), modal=$('dialog'), el=$('app'), key=window.OrbitaAccount?.storageKey||'orbita.v1'
const seq=n=>Array.from({length:n},(_,i)=>i), html=v=>String(v??'').replace(/[<>&"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function id(){
 if(typeof crypto.randomUUID==='function')return crypto.randomUUID()
 // Non-secure contexts also support getRandomValues. Keep stored IDs in UUID v4 format.
 const bytes=crypto.getRandomValues(new Uint8Array(16))
 bytes[6]=(bytes[6]&15)|64
 bytes[8]=(bytes[8]&63)|128
 const hex=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
 return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-')
}
const icons={
 events:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 3v4m8-4v4M3 10h18m-9 3v5m-2.5-2.5h5',
 walk:'M2 12h5l3-9 4 18 3-9h5',
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',plus:'M12 4v16M4 12h16',close:'M5 5l14 14M5 19 19 5',check:'m4 12 5 5L20 6',
 gear:'M10 2h4l.7 2.4 2 .9 2.3-1.1 2.6 3.6-1.7 2 .1 2.5 2 1.6-1.6 4.1-2.7-.5-2 1.7-.3 2.8H9l-.5-2.7-2.2-1.7-2.7.5L2 14l2-1.6.1-2.6-1.7-2L5 4.2l2.4 1 1.9-.8Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 plan:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4',
 habits:'M12 2Q12 12 22 12Q12 12 12 22Q12 12 2 12Q12 12 12 2ZM20 2v5M17.5 4.5h5',
 resource:'M2 12h5l3-9 4 18 3-9h5',balance:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 2v10h10M12 12l-7 7',goals:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M13.5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 projects:'M2 6q0-2 2-2h6l3 3h7q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z',edit:'M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4',
 menu:'M3 8h18M3 16h18',spark:'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z',
 gym:'M6 6v12M3 9v6M18 6v12m3-9v6M6 12h12',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',film:'M3 4h18v16H3ZM7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4',
 heart:'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z',moon:'M20 15a9 9 0 0 1-11-12A9.5 9.5 0 1 0 20 15Z',compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-2.5 5.5L8 16l2.5-5.5Z',
}
const ic=(k,n=20)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="${k==='spark'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const btn=(t,a,cl='',attrs='')=>`<button type="button" class="${cl}" onclick="${a}" ${attrs}>${t}</button>`,ib=(k,a,label,cl='')=>btn(ic(k),a,'round '+cl,`aria-label="${html(label)}" title="${html(label)}"`)
const arr=(xs,fn)=>xs.map(fn).join(''), sum=a=>a.reduce((s,n)=>s+(n||0),0), mean=a=>a.length?+(sum(a)/a.length).toFixed(1):'—'
const pad=n=>String(n).padStart(2,'0'),iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'), D=s=>new Date(s+'T12:00:00'),today=()=>iso(new Date()),add=(s,n)=>{let d=D(s);d.setDate(d.getDate()+n);return iso(d)},mon=s=>add(s,-((D(s).getDay()+6)%7)),month=s=>s.slice(0,7),year=s=>s.slice(0,4)
const moveMonth=(s,n)=>{let d=D(month(s)+'-01');d.setMonth(d.getMonth()+n);return iso(d)},cap=s=>s.charAt(0).toUpperCase()+s.slice(1),fmt=(s,opt={day:'numeric',month:'long'})=>D(s).toLocaleDateString('en-GB',opt),md=s=>cap(fmt(s,{month:'long'})),range=s=>{let a=mon(s),b=add(a,6);return (month(a)===month(b)?D(a).getDate():fmt(a))+' — '+fmt(b)+(year(b)!==year(today())&&year(a)===year(b)?' '+year(b):'')},weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const areas=['Work','Family','Health','Growth','Money','Rest','Friends','Hobbies'],colors=['#d6dbfa','#e9ddeb','#d5e5e3','#e0e6f4','#e3dfd8','#e6e2fc','#cedcec','#dcd8e9']
const habits=['Exercise','Reading','Drawing','Movies','TV shows','Anime','Games','New places','Walking','8 hours of sleep']
const nav=['Planner','Habits','Energy','Balance','Goals','Projects','Events'],navicons=['plan','habits','compass','balance','goals','projects','events'],periods=['Week','Month','Year']
const defaultAreaHabits=()=>areas.map((name,area)=>({name,area,areaStarter:true,stock:null,id:id(),icon:['plan','family','gym','book','money','moon','friends','spark'][area],marks:{}}))
function initial(){
 return {defaultsV6:true,habitAreaDefaultsV1:true,tasks:[],projects:[],habits:[],days:{},weeks:{},wheel:{},goals:{},notes:{}}
}
let db,day=today(),tab=0,period=0,toastTimer,selectedArea=0,angle=0,filter=-1,habitView=0
try{db=JSON.parse(localStorage.getItem(key))}catch{}
const firstVisit=!db
if(!db){
 db={...initial(),hideExamples:true,setupPending:false,order:[],hidden:['events']}
 save()
}
function save(){try{localStorage.setItem(key,JSON.stringify(db));window.OrbitaAccount?.schedule()}catch{alert('Could not save changes. Check browser storage permissions.')}}
function toast(msg){$('toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',2400)}
function show(title,body,action,label='Save'){
 rememberSheet()
 modal.innerHTML=`<div class="row"><h2>${title}</h2>${ib('close','closeSheet()','Close')}</div><form>${body}${action?`<button class="primary wide">${label}</button>`:''}</form>`
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();if(action)action(new FormData(e.target))}
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet()}})
function commit(msg){save();submitSheet();render();if(msg)toast(msg)}
function setDay(s){day=s;submitSheet();render()}
function shift(n){let p=tab===0?period:tab===2?0:tab===4?2:1
 if(!p)return setDay(add(day,7*n))
 let s=moveMonth(day,p===2?n*12:n)
 setDay(add(s,Math.min(D(day).getDate(),D(add(moveMonth(s,1),-1)).getDate())-1))}
function chooseDate(){show('Go to date',`<label>Date<input type="date" name="date" required min="1000-01-01" max="9999-12-31" value="${day}"></label>`,f=>setDay(f.get('date')),'Go')}
const segments=(names,current,act)=>`<div class="segments">${arr(names,(t,i)=>btn(t,act(i),i===current?'active':'',`aria-pressed="${i===current}"`))}</div>`
const linkTitle=(txt,n)=>btn(txt+ic('next',19),`go(${n})`,'linkTitle')

const pages=['','habits','resource','balance','goals','projects','events']
function clearRetiredActivityRoute(){if(location.hash==='#activity'||location.hash.startsWith('#steps='))history.replaceState({orbita:true},'',location.pathname+location.search)}
function pageIndex(){return Math.max(0,pages.indexOf(location.hash.slice(1)))}
const routeUrl=n=>location.pathname+location.search+(n?'#'+pages[n]:'')
let homeView=null,restoring=false,edgeSwipe=null,edgeTimer,routeTick=0
history.scrollRestoration='manual'
function viewNow(){
 const view={tab,day,period,filter,habitView,y:window.scrollY}
 if(tab===0){
 const focus=innerHeight*.38
 const cards=Array.from(el.querySelectorAll('section.card'))
 const sorted=cards.map((e,i)=>({i,b:e.getBoundingClientRect()})).filter(x=>x.b.bottom>0&&x.b.top<innerHeight)
 sorted.sort((a,b)=>Math.abs(a.b.top-focus)-Math.abs(b.b.top-focus))
 const card=sorted[0]
 if(card&&view.y>0){view.anchor=card.i;view.offset=card.b.top}
 }
 return view
}
function rememberView(){
 if(restoring||history.state?.sheet||pageIndex()!==tab)return
 const v=viewNow()
 if(tab===0)homeView=v
 history.replaceState({...history.state,orbita:true,view:v,home:homeView},'')
}
function restorePosition(v){
 const token=++routeTick
 restoring=true
 const apply=()=>{
 let y=v?.y||0
 if(v?.tab===0&&v.anchor!=null){
 const c=el.querySelectorAll('section.card')[v.anchor]
 if(c)y=window.scrollY+c.getBoundingClientRect().top-v.offset
 }
 window.scrollTo({top:Math.max(0,y),left:0,behavior:'instant'})
 }
 apply()
 requestAnimationFrame(()=>{if(token!==routeTick)return;apply();restoring=false;rememberView()})
}
function openView(n,v,animate=true){
 if(n===4&&tab!==4){goalStep=null;tableOpen=false}
 tab=n;filter=v?.filter??-1
 if(v){day=v.day;period=v.period;habitView=v.habitView}
 render()
 restorePosition(v)
 if(animate&&!still())el.animate([{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})
}
function go(n){
 if(!Number.isInteger(n)||n<0||n>=pages.length)return
 const sheet=!!history.state?.sheet
 if(n===tab){if(modal.open)closeSheet();return}
 clearTimeout(edgeTimer)
 if(!sheet)rememberView()
 if(modal.open)modal.close()
 if(!n&&history.state?.parent===0&&!sheet){history.back();return}
 const v=n===0?homeView:null
 const method=sheet?'replaceState':'pushState'
 history[method]({orbita:true,parent:tab,view:v,home:homeView},'',routeUrl(n))
 openView(n,v)
}
function rememberSheet(){
 if(modal.open)return
 rememberView()
 history.pushState({...history.state,orbita:true,sheet:true},'',location.href)
}
function closeSheet(){
 if(!modal.open)return
 modal.close()
 if(history.state?.sheet)history.back()
}
function submitSheet(){
 if(!modal.open)return
 modal.close()
 if(!history.state?.sheet)return
 if(pageIndex()!==tab){
 const origin=history.state.view?.tab??pageIndex()
 history.replaceState({orbita:true,parent:origin,home:homeView,view:null},'',routeUrl(tab))
 return
 }
 acceptedView={...viewNow(),anchor:undefined}
 history.back()
}
let acceptedView=null
function onHistory(e){
 clearRetiredActivityRoute()
 clearTimeout(edgeTimer);edgeSwipe=null
 const state=e.state||{},n=pageIndex()
 if(modal.open)modal.close()
 if(state.sheet)history.replaceState({...state,sheet:false},'')
 const v=acceptedView?.tab===n?acceptedView:state.view
 acceptedView=null
 homeView=state.home||homeView
 openView(n,v?.tab===n?v:null,false)
}
window.addEventListener('popstate',onHistory)
window.addEventListener('hashchange',()=>{clearRetiredActivityRoute();if(pageIndex()!==tab)onHistory({state:history.state})})
let scrollTimer
window.addEventListener('scroll',()=>{
 if(!restoring&&!modal.open){clearTimeout(scrollTimer);scrollTimer=setTimeout(rememberView,130)}
},{passive:true})
modal.addEventListener('cancel',e=>{e.preventDefault();closeSheet()})
window.addEventListener('touchstart',e=>{
 edgeSwipe=null
 if(document.documentElement.classList.contains('inSetup')||(!tab&&!modal.open)||e.touches.length!==1||e.target.closest('#wheel,.compass,.scroll,input,textarea,select,[contenteditable]'))return
 const t=e.touches[0]
 if(t.clientX<Math.min(100,innerWidth*.3))edgeSwipe={x:t.clientX,y:t.clientY,time:Date.now(),tick:routeTick}
},{passive:true})
window.addEventListener('touchmove',e=>{
 if(edgeSwipe&&(e.touches.length!==1||Math.abs(e.touches[0].clientY-edgeSwipe.y)>60))edgeSwipe=null
},{passive:true})
window.addEventListener('touchcancel',()=>{edgeSwipe=null},{passive:true})
window.addEventListener('touchend',e=>{
 const a=edgeSwipe;edgeSwipe=null
 if(!a||e.touches.length||Date.now()-a.time>950)return
 const t=e.changedTouches[0],dx=t.clientX-a.x
 if(dx<64||dx<Math.abs(t.clientY-a.y)*1.8)return
 clearTimeout(edgeTimer)
 edgeTimer=setTimeout(()=>{
 if(routeTick!==a.tick)return
 if(modal.open)closeSheet()
 else if(history.state?.parent!=null)history.back()
 else if(tab)go(0)
 },a.x<22?180:0)
},{passive:true})


function render(){
 let p=tab===0?period:tab===2?0:tab===4?2:1
 let title=[['My week','My month','My year'][period],'Habits','My energy','Balance wheel','Goals and values','Projects','Events'][tab]
 $('head').innerHTML=`<div class="brandGroup">${tab&&homeView?ib('prev','go(0)','Back to planner','toPlanner'):''}<button class="logo" onclick="go(0)"><svg viewBox="0 0 56 48" width="50" height="44" aria-hidden="true"><g transform="rotate(-22 28 24)"><path d="M28 0 Q29 23 49 24 Q29 25 28 48 Q27 25 7 24 Q27 23 28 0"/><ellipse cx="28" cy="24" rx="28" ry="8" fill="none" stroke="black" stroke-width="2.8"/></g></svg>Orbita</button></div><nav>${arr(nav,(t,i)=>allowed(i)||tab===i?btn(ic(navicon(i))+t,`go(${i})`,i===tab?'here':''):'')}</nav><div class="tools">${ib('gear','settings()','Settings')+btn(ic('plus')+'<span>Add</span>','quick()','primary','aria-label="Add"')}</div>`
 $('intro').innerHTML=`<h1 class="${title.length>12?'long':''}">${title}</h1>${tab===6?'':tab===5?`<div class="dates">${btn(ic('plus')+'New project','project()','pill')}</div>`:`<div class="dates">${ib('prev','shift(-1)','Previous period')+btn([range(day),md(day)+' '+year(day),year(day)+' '][p],'chooseDate()','date')+ib('next','shift(1)','Next')}</div>`}`
 el.innerHTML=[planner,habitPage,resource,balance,goals,projects,eventCard][tab]()
 if(tab===3)bindWheel()
 bindDial()
 document.body.dataset.tab=pages[tab]
 document.body.classList.toggle('still',!!db.still)
}
function navicon(n){return navicons[n]}


const option=(v,t,sel)=>`<option value="${v}" ${sel==v?'selected':''}>${html(t)}</option>`, options=(xs,v)=>arr(xs,(t,i)=>option(i,t,v))
const input=(t,v='',ph='',name='name')=>`<label>${t}<input name="${name}" maxlength="150" value="${html(v)}" placeholder="${html(ph)}" required pattern=".*\\S.*"></label>`
const areaSelect=a=>`<label>Area<select name="area">${options(areas,a)}</select></label>`
const tag=i=>`<span class="tag" style="--c:${colors[i]}">${areas[i]}</span>`
const findTask=k=>db.tasks.find(t=>t.id===k), findProj=k=>db.projects.find(t=>t.id===k), matches=(t,s)=>[t.date,mon(t.date),month(t.date),year(t.date)][t.kind]===[s,mon(s),month(s),year(s)][t.kind]
function task(k=null,kind=0,area=filter<0?0:filter,proj='',txt=''){
 let t=findTask(k)||{date:day,kind,area,proj,name:txt}
 show(k?'Edit plan':'New plan',input('What are you planning?',taskName(t),'For example, visit an exhibition')+`<div class="pair"><label>Period<select name="kind">${options(['Day','Week','Month','Year'],t.kind)}</select></label><label>Date in period<input type="date" name="date" required min="1000-01-01" max="9999-12-31" value="${t.date}"></label></div>${areaSelect(t.area)}<label>Project<select name="proj">${option('','No project',t.proj)+arr(db.projects,p=>option(p.id,p.name,t.proj))}</select></label>${k?btn('Delete',`removeTask('${k}')`,'danger'):''}`,f=>{
 const item=Object.fromEntries(f);item.area=+item.area;item.kind=+item.kind;item.name=item.name.trim()
 if(!k)db.tasks.push({...item,id:id(),done:false});else Object.assign(t,item,{demo:false})
 if(tab===0){day=item.date;filter=-1;if(item.kind)period=item.kind-1;else period=0}
 if(tab===3||tab===4){tab=0;period=Math.max(0,item.kind-1);day=item.date;filter=-1;window.scrollTo(0,0)}commit('Plan saved')})
}
function removeTask(k){db.tasks=db.tasks.filter(t=>t.id!==k);commit('Plan deleted')}
function toggle(k){let t=findTask(k);t.done=!t.done;commit()}
function taskList(ts,empty='No plans yet',date=false){return ts.length?arr(ts,t=>`<div class="task ${t.done?'done':''}">${btn(t.done?ic('check',16):'',`toggle('${t.id}')`,'tick',`aria-label="Done · ${html(taskName(t))}" aria-pressed="${t.done}"`)}${btn(`<span>${html(taskName(t))}</span>${date||t.proj?`<small>${[date?['Day',...periods][t.kind]:'',findProj(t.proj)?.name].filter(Boolean).map(html).join(' · ')}</small>`:''}`,`task('${t.id}')`,'tasktext')}${tag(t.area)}</div>`):`<p class="quiet">${empty}</p>`}
function dots(s){return `<i class="dots">${arr([...new Set(shownTasks().filter(t=>t.date===s&&!t.kind).map(t=>t.area))].slice(0,3),a=>`<i style="background:${colors[a]}"></i>`)}</i>`}
function dayBar(s=day){
 return `<div class="daybar">${arr(weekdays,(t,i)=>{let d=add(mon(s),i);return btn(`<span>${t}</span><b>${D(d).getDate()}</b>${dots(d)}`,`setDay('${d}')`,d===s?'chosen':d===today()?'now':'',`aria-label="${fmt(d)}" aria-pressed="${d===s}"`)})}</div>`
}
function calendar(){
 let start=month(day)+'-01',first=mon(start),num=Math.ceil(((D(start).getDay()+6)%7+D(add(moveMonth(start,1),-1)).getDate())/7)*7
 return `<div class="calendar">${arr(weekdays,t=>`<small>${t}</small>`)+arr(seq(num),i=>{let s=add(first,i);return btn(D(s).getDate()+dots(s),`setDay('${s}')`,s===day?'chosen':month(s)!==month(day)?'dim':s===today()?'now':'')})}</div>`
}
function yearGrid(){
 return `<div class="months">${arr(seq(12),i=>{let s=year(day)+'-'+pad(i+1)+'-01',ts=shownTasks().filter(t=>month(t.date)===month(s)&&t.kind!==3);return btn(md(s)+`<small>${ts.length?ts.filter(t=>t.done).length+' of '+ts.length:'No plans'}</small>`,`period=1;setDay('${s}')`,month(s)===month(today())?'now':'')})}</div>`
}
function section(t,kind,ts,more=''){return `<div class="row heading"><h3>${t}</h3>${ib('plus',`task(null,${kind})`,'Add · '+t,'add')}</div>${taskList(ts,kind?'Add a priority for this period.':'A free day. Add a task.')+' '+more}`}
function planner(){
 let ts=shownTasks().filter(t=>matches(t,day)&&(filter<0||filter===t.area)),dtitle=cap(fmt(day,{weekday:'long'}))+', '+fmt(day),nk=[mon(day),month(day),year(day)][period]
 let focus=section(['Weekly priorities','Monthly plans','Yearly plans'][period],period+1,ts.filter(t=>t.kind===period+1))
 const plans=`<section class="card plan"><div class="row"><h2>Plans</h2>${segments(periods,period,i=>`period=${i};render()`)}</div>
 ${[dayBar,calendar,yearGrid][period]()}
 ${period===0?section(dtitle,0,ts.filter(t=>!t.kind)):focus}
 <div class="row bottom">${btn(ic('plus',17)+'Add '+(period?'plan':'task'),`task(null,${period?period+1:0})`,'plain')}<select class="filter" aria-label="Filter by area" onchange="filter=+this.value;render()">${option(-1,'All areas',filter)+options(areas,filter)}</select></div>
 </section>
 `;const notes=`<section class="card"><h2>Notes</h2><textarea maxlength="5000" placeholder="Thoughts, ideas and reminders" oninput="db.notes['${nk}']=this.value;save()">${html(db.notes[nk])}</textarea></section>`
 return homePage(plans,notes,ts,focus,dtitle)
}
function yearLinks(){return linkTitle('Goals and values',4)+`<p>${matrix().g.filter(Boolean).length} of 7 goals for ${year(day)} </p>`+linkTitle('Projects',5)}
const shownTasks=()=>db.tasks.filter(t=>!t.demo)
function project(k=null){
 let p=findProj(k)||{name:'',area:0}
 show(k?'Edit project':'New project',input('Name',p.name,'For example, a trip')+areaSelect(p.area)+`<label>What outcome would you like?<textarea name="note" maxlength="1600">${html(p.note)}</textarea></label>`+(k?btn('Delete project',`deleteProject('${k}')`,'danger'):''),f=>{Object.assign(p,Object.fromEntries(f));p.area=+p.area;if(!k)db.projects.push({...p,id:id()});tab=5;commit('Project saved')})
}
function deleteProject(k){show('Delete project?','<p>All tasks will stay in the planner.</p>',()=>{db.projects=db.projects.filter(p=>p.id!==k);db.tasks.forEach(t=>{if(t.proj===k)t.proj=''});commit()},'Delete')}
function projects(){
 return db.projects.length?`<div class="two">${arr(db.projects,p=>{let ts=db.tasks.filter(t=>t.proj===p.id),done=ts.filter(t=>t.done).length;return `<section class="card"><div class="row"><h2>${html(p.name)}</h2>${ib('edit',`project('${p.id}')`,'Edit')}</div>${tag(p.area)}<p>${html(p.note)}</p><div class="row projectMeter">${orbitMeter(done,ts.length,p.id)}<span>Done ${done} of ${ts.length}</span>${ib('plus',`task(null,0,${p.area},'${p.id}')`,'New task','add')}</div>${taskList(ts,'Add your first project task.',true)}</section>`})}</div>`:`<section class="card noProjects">${orbitMeter(0,0,"project")}<div><h2>Your first project</h2><p>Group related tasks and track your progress. Project tasks also appear in the planner.</p>${btn(ic('plus')+'Create project','project()','primary')}</div></section>`
}


icons.family='M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM5 20v-2a7 7 0 0 1 14 0v2M3 11a2 2 0 1 0 0-4M21 11a2 2 0 1 1 0-4';icons.money='M12 2v20M17 6H9a4 4 0 0 0 0 8h6a4 4 0 0 1 0 8H7';icons.friends='M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20v-2a7 7 0 0 1 14 0v2M16 4a3 3 0 0 1 0 6M22 20v-2a7 7 0 0 0-4-6';icons.minus='M5 12h14';icons.undo='M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12';
const areaIcons=['plan','family','gym','book','money','moon','friends','spark']
const stockAreas=[2,3,7,5,5,5,7,5,2,2]
const habitArea=h=>Number.isInteger(h.area)&&h.area>=0&&h.area<areas.length?h.area:Number.isInteger(h.stock)&&stockAreas[h.stock]!=null?stockAreas[h.stock]:({gym:2,book:3,edit:7,film:5,spark:7,compass:5,heart:1,moon:2}[h.icon]??7)
const habitValue=v=>v===true?1:Number.isSafeInteger(v)&&v>0?v:0
const activeHabit=(h,s)=>!h.started||month(h.started)<=month(s)
const count=(h,s)=>sum(Object.entries(h.marks||{}).filter(([x])=>month(x)===month(s)&&x<=today()).map(([,v])=>habitValue(v)))
const total=s=>sum(db.habits.map(h=>count(h,s)))
function hicon(h,i){const a=habitArea(h);return `<i class="hicon" style="background:${colors[a]}">${sparkIcon(h)}</i>`}
function habitRanking(s){return db.habits.map((h,i)=>({h,i,n:count(h,s)})).filter(({h})=>activeHabit(h,s)).sort((a,b)=>b.n-a.n||a.i-b.i)}
function habitAreas(marks,s){
 return areas.map((name,a)=>({name,a,n:sum(db.habits.map((h,i)=>habitArea(h)===a?marks[i]||0:0)),configured:db.habits.some(h=>habitArea(h)===a&&activeHabit(h,s))})).sort((a,b)=>b.n-a.n||a.a-b.a)
}
function habitFavorites(r){
 const top=r[0]?.n||0
 return top?r.filter(x=>x.n===top):[]
}
function habitChange(i,delta,s=day){
 const h=db.habits[i]
 if(!h||month(s)!==month(today())||!activeHabit(h,s))return
 const t=today(),y=scrollY,oldLevel=habitLevel(total(s))
 if(delta>0){
 if(habitValue(h.marks[t])>=9999)return
 h.marks[t]=habitValue(h.marks[t])+1
 }else{
 const last=Object.keys(h.marks).filter(x=>month(x)===month(s)&&x<=t&&habitValue(h.marks[x])).sort().at(-1)
 if(!last)return
 const n=habitValue(h.marks[last])-1
 if(n)h.marks[last]=n;else delete h.marks[last]
 }
 const focus=document.activeElement?.dataset.habitAction
 save();render();window.scrollTo({top:y,left:0,behavior:'instant'})
 if(focus)document.querySelector('[data-habit-action="'+focus+'"]')?.focus({preventScroll:true})
 const liquid=document.querySelector('.planetLiquid'),newLevel=habitLevel(total(s))
 if(liquid&&oldLevel!==newLevel&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 liquid.animate([{height:oldLevel+'%'},{height:newLevel+'%'}],{duration:680,easing:'cubic-bezier(.2,.8,.25,1)'})
 }
 if(delta>0){document.querySelector('.monthPlanet')?.classList.add('sparkAdded')}
}
// A single quiet, recognizable symbol for each balance area.
const sparkShapes={
 work:'M4.6 19.2 19.3 4.5M11.5 4.7l7.8-.2-.3 7.8',
 family:'M3 11 12 3l9 8M5.5 9v11h13V9M10 20v-6h4v6',
 health:'M20.7 5.6a5.2 5.2 0 0 0-7.4 0L12 6.9l-1.3-1.3a5.2 5.2 0 0 0-7.4 7.4L12 21l8.7-8a5.2 5.2 0 0 0 0-7.4Z',
 growth:'M12 20v-7M12 13C6 13 3 10 3 5c6 0 9 2 9 8ZM12 10c0-5 3-7 9-7 0 5-3 8-9 8M8 20h8',
 money:'M5.5 4h13L22 9.5 12 21 2 9.5ZM2 9.5h20',
 rest:'M20.8 15.4A9.2 9.2 0 0 1 8.6 3.2a9.3 9.3 0 1 0 12.2 12.2Z',
 friends:'M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20v-1.5a6.5 6.5 0 0 1 13 0V20M17 3.5a3.5 3.5 0 0 1 0 6.8M21.5 20v-1.5a6 6 0 0 0-4-5.7',
 hobby:'M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15Z'
}
const sparkArea=['work','family','health','growth','money','rest','friends','hobby']
function sparkIcon(h){
 const kind=sparkArea[habitArea(h)],shape=sparkShapes[kind]||sparkShapes.hobby
 const accent=kind==='work'?'<path d="M4.6 19.2C.8 14.5 5.2 4.8 14.2 4.6C22 4.6 23.2 14.1 16.5 20" stroke="#9ba3b6"/>':kind==='money'?'<path d="M5.5 4 8.5 9.5 12 21 15.5 9.5 18.5 4" stroke="#9ba3b6"/>':kind==='hobby'?'<ellipse cx="12" cy="12" rx="11.5" ry="3.5" transform="rotate(-30 12 12)" stroke="#9ba3b6"/>':''
 return `<span class="sparkArt" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${shape}"/>${accent}</svg></span>`
}
function habitCard(){
 const r=habitRanking(day).sort((a,b)=>a.i-b.i),n=total(day),editable=month(day)===month(today())
 return `<section class="card smallhab homeHabitCard">${linkTitle('Habits',1)}
 <div class="homeHabitCompact"><div class="habitHomePlanet">${habitPlanet(day)}<div class="homeHabitReadout"><h3>${n}</h3><small>${md(day)}</small></div></div>
 <div class="homeSparkSide"><div class="row homeSparkHead"><h3>Choose your spark</h3></div>
 <div class="homeSparkGrid">${arr(r.slice(0,8),({h,i,n})=>btn(sparkIcon(h)+`<span class="homeSparkName">${html(habitName(h))}</span><b>${n}</b>`,`habitChange(${i},1)`,'homeSpark '+(n?'hasMarks':''),`aria-label="Add entry · ${html(habitName(h))}" data-habit-action="home-plus-${i}" ${!editable?'disabled':''}`))}</div>
 ${r.length===0?btn('New habit','editHabit()','homeMoreHabits'):''}</div></div></section>`
}
function editHabit(i=-1){
 let h=db.habits[i]||{icon:'habits',area:7}
 show(i<0?'New habit':'Edit habit',input('Name',i<0?'':habitName(h),'For example, stretching')+areaSelect(habitArea(h))+
 `<p>The icon follows the chosen life area.</p>`+(i>=0?btn('Delete habit',`deleteHabit(${i})`,'danger'):''),f=>{
 const name=String(f.get('name')).trim(),area=Number(f.get('area'))
 if(!name||!areas[area])return
 if(i<0||name!==habitName(h)){h.stock=null;h.areaStarter=false}
 if(h.areaStarter&&area!==habitArea(h))h.areaStarter=false
 h.personal=true;h.name=name;h.area=area;h.icon=areaIcons[area]
 if(i<0)db.habits.push({...h,id:id(),started:today(),marks:{}})
 commit('Habit saved')
 })
}
function deleteHabit(i){show('Delete habit?',`<p>“${html(habitName(db.habits[i]))}” and its entire history will be deleted.</p>`,()=>{db.habits.splice(i,1);commit()},'Delete')}

const habitLevel=n=>100*n/(12+n)
function habitPlanet(s,mini=false){
 const n=total(s),level=habitLevel(n)
 return `<div class="monthPlanet ${mini?'miniPlanet':''}" aria-hidden="true"><div class="planetHalo"></div><div class="planetOrb"><div class="planetLiquid" style="height:${level}%"><div class="liquidSheen"></div><div class="liquidSurface"></div></div><div class="planetVeil"></div></div><div class="planetOrbit orbitFirst"><i></i></div><div class="planetOrbit orbitSecond"><i></i></div><span class="planetGlint">✦</span></div>`
}
function habitAreaPanel(s,r){
 const rows=habitAreas(db.habits.map(h=>count(h,s)),s),max=Math.max(1,...rows.map(x=>x.n)),fav=habitFavorites(r),n=total(s)
 return `<section class="card habitInsight"><div class="row"><h2>Monthly recap</h2><small>${md(s)}</small></div>
 <div class="habitFavorite"><small>Favorite habit</small>${fav.length?`<strong>${fav.map(x=>html(habitName(x.h))).join(' · ')}</strong><span>${fav[0].n} ✦</span>`:'<strong>No entries yet</strong>'}</div>
 <h3>Habits by life area</h3>
 <div class="habitAreaList">${arr(rows,x=>`<div class="habitAreaRow"><i class="hicon" style="background:${colors[x.a]}">${sparkIcon({area:x.a})}</i><div><span>${x.name}</span><div class="habitAreaBar"><i style="width:${x.n*100/max}%;background:${colors[x.a]}"></i></div></div><b>${x.configured?x.n:'—'}</b></div>`)}</div>
 <small>Counts reflect entries, not how well an area is going. A dash means no habits.</small>
 </section>`
}
function habitTile(x,editable){
 const {h,i,n}=x,a=habitArea(h),name=html(habitName(h))
 return `<article class="habitTile ${n?'hasMarks':''}" style="--habitTint:${colors[a]}">
 ${btn('<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 6h10M5 10h10M5 14h10"/></svg>',`editHabit(${i})`,'sparkEdit',`aria-label="Edit · ${name}" title="Edit"`)}
 <div class="sparkIdentity">${sparkIcon(h)}<span class="habitTileName">${name}</span>${habitName(h)===areas[a]?'':'<small class="habitCategory">'+areas[a]+'</small>'}</div>
 <div class="sparkControls">${btn(ic('minus',18),`habitChange(${i},-1)`,'sparkMinus',`aria-label="Undo entry · ${name}" data-habit-action="minus-${i}" ${!editable||!n?'disabled':''}`)}<b class="sparkCount">${n}</b>${btn(ic('plus',18),`habitChange(${i},1)`,'sparkPlus',`aria-label="Add entry · ${name}" data-habit-action="plus-${i}" ${!editable?'disabled':''}`)}</div>
 </article>`
}

function monthReport(){
 const ms=seq(6).map(i=>moveMonth(day,i-5)),totals=ms.map(total),peak=Math.max(...totals,1)
 const caption=md(ms[0])+(year(ms[0])!==year(day)?' '+year(ms[0]):'')+' — '+md(day)+' '+year(day)
 const counts=db.habits.map(h=>ms.map(s=>count(h,s)))
 return `<section class="halfYear">
 <div class="halfChart"><div class="row"><h3>${caption}</h3><span aria-label="Total entries">${ic('spark',16)} ${sum(totals)}</span></div>
 <div class="monthPlot">${arr(ms,(s,j)=>`<div class="monthColumn" aria-label="${md(s)} ${year(s)} · ${totals[j]}"><div class="stem" style="--pct:${totals[j]*100/peak}%;--i:${j}"><i></i><b>${totals[j]}</b></div><small>${cap(shortMonth(s))}</small></div>`)}</div>
 </div>
 <div class="habitReport" role="table" aria-label="Six months of habits">
 <div class="habitLine monthKeys" role="row"><span role="columnheader">Habit</span>${arr(ms,s=>`<span role="columnheader">${cap(shortMonth(s))}</span>`)}</div>
 ${arr(db.habits,(h,i)=>`<div class="habitLine" role="row">
 <div role="rowheader">${btn(hicon(h,i)+`<span>${html(habitName(h))}</span>`+ic('edit',14),`editHabit(${i})`,'habitEdit')}</div>
 ${arr(counts[i],(n,j)=>`<div role="cell" aria-label="${md(ms[j])} · ${n}"><span class="monthValue ${n?'logged':''}">${n}</span></div>`)}
 </div>`)}
 <div class="habitLine monthTotal" role="row"><span role="rowheader">Total</span>${arr(totals,n=>`<span role="cell">${n}</span>`)}</div></div>
 ${sum(totals)?`<div class="habitTotals"><h3>Six-month totals</h3><div>${arr(counts,(ns,i)=>sum(ns)?`<span>${html(habitName(db.habits[i]))} <b>${sum(ns)}</b></span>`:'')}</div></div>`:''}
 </section>`
}
function habitPage(){
 const r=habitRanking(day),n=total(day),editable=month(day)===month(today())
 return `<div class="habitsLayout"><section class="card monthTracker"><div class="row habitMonthHead"><h2>My orbit · ${md(day)} ${year(day)}</h2>${segments(['Month','History'],habitView===1?1:0,i=>`habitView=${i};render()`)}</div>
 ${habitView===1?monthReport():`<div class="planetStage">${habitPlanet(day)}<div class="planetStats"><small>Entries this month</small><div class="planetReadout"><strong>${n}</strong></div></div></div>
 <div class="row habitListHead"><h3>Choose your spark</h3>${btn(ic('plus')+'Add','editHabit()','primary')}</div>
 ${editable?'':'<p class="habitTapHint">This month is available to view.</p>'}
 <div class="habitTiles">${arr([...r].sort((a,b)=>a.i-b.i),x=>habitTile(x,editable))}</div>`}</section>
 ${habitAreaPanel(day,r)}</div>`
}

const moods=['Rough','Sad','Calm','Good','Great']
let moodSerial=0
function face(i){
 const uid='m'+(++moodSerial),tilt=[24,12,-8,-17,-28][i]
 const mouths=['M25 40q2-4 5-1t6 0q3-3 5 1','M26 41q7-8 14 0','M27 39h12','M26 37q7 8 14 0','M26 36h14q-7 15-14 0Z']
 const eyes=i===0?'M23 26l6 3-6 3m20-6-6 3 6 3':i===4?'M22 30q4-7 8 0m6 0q4-7 8 0':'M25 29h.1M41 29h.1'
 const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const orbit='M2 33a31 17 0 0 0 62 0a31 17 0 0 0-62 0'
 return `<svg class="planetFace" viewBox="0 0 66 66" aria-hidden="true">
 <defs><linearGradient id="${uid}ring" x2="1" y2=".3"><stop stop-color="#565a6c"/><stop offset=".18" stop-color="#eaeefa"/><stop offset=".33" stop-color="#757b8b"/><stop offset=".56" stop-color="#fcfdff"/><stop offset=".76" stop-color="#65697d"/><stop offset="1" stop-color="#c1c6d6"/></linearGradient>
 <g id="${uid}moon"><circle r="3" fill="#12131b" transform="${still?'translate(8 43)':''}">${still?'':`<animateMotion path="${orbit}" dur="${13+i}s" begin="-${[2,6,1,7,3][i]}s" repeatCount="indefinite"/>`}</circle></g>
 <clipPath id="${uid}front"><rect x="-4" y="33" width="74" height="38"/></clipPath></defs>
 <g transform="rotate(${tilt} 33 33)"><path d="${orbit}" fill="none" stroke="url(#${uid}ring)" stroke-width="1.5"/><use href="#${uid}moon"/></g>
 <circle cx="33" cy="33" r="23.6" fill="#fdfdff" stroke="#1b1c25" stroke-width="1.65"/>
 <g stroke="#191925" fill="none" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"><path d="${eyes}" stroke-width="${i>0&&i<4?3.7:2.35}"/><path d="${mouths[i]}"/></g>
 <g transform="rotate(${tilt} 33 33)" clip-path="url(#${uid}front)">
 <path d="${orbit}" fill="none" stroke="#787e93" stroke-width="1.8"/>
 <path d="${orbit}" fill="none" stroke="url(#${uid}ring)" stroke-width="1.28"/>
 <use href="#${uid}moon"/></g>
 <path class="glint" d="M51 2Q51 10 58 10Q51 10 51 18Q51 10 44 10Q51 10 51 2" fill="url(#${uid}ring)" stroke="#676c7b" stroke-width=".55"/>
 </svg>`
}
function faces(v,act){return `<div class="faces">${arr(moods,(m,i)=>btn(face(i),act(i),v===i?'picked':'',`title="${m}" aria-label="${m}" aria-pressed="${v===i}"`))}</div>`}
function updateFaces(root,value){
 root.querySelectorAll('.faces button').forEach((button,index)=>{
  const selected=index===value
  button.classList.toggle('picked',selected)
  button.setAttribute('aria-pressed',String(selected))
 })
}
function moodLabel(v){return v!=null?fmt(day)+' · '+moods[v]:day===today()?'How are you today?':'Mood · '+fmt(day)}
function journalLabel(v){return fmt(day)+' · '+(moods[v]||'How are you?')}
function pickMood(i){
 if(day>today())return toast('This day is still ahead')
 const r=db.days[day]??={}
 if(r.mood===i)delete r.mood
 else r.mood=i
 save()
 // Keep the focused button, orbital animations and scroll container mounted.
 updateFaces(el,r.mood)
 const label=el.querySelector('.mood .hint,.moodTray h3')
 if(label)label.textContent=tab===0?moodLabel(r.mood):journalLabel(r.mood)
 const count=el.querySelector('.summaryStats > div:last-child b')
 if(count)count.textContent=collect(tab===0?period:0,day).days.length
}
function moodCard(){let v=db.days[day]?.mood;return `<section class="card mood">${linkTitle('How I feel',2)}<div class="hint">${moodLabel(v)}</div>${faces(v,i=>`pickMood(${i})`)}</section>`}
const metric=['Energy','Emotional stability','Well-being','Recovery','Workload','Project progress','Daily satisfaction']
function checkin(){
 if(day>today()){closeSheet();return toast('Choose today or an earlier date')}
 let r=db.days[day]||{}
 show('Check-in · '+fmt(day),`<h3>How much energy do you have?</h3>${dailyEnergy(r)}<input type="hidden" name="mood" value="${r.mood??''}"><div id="feel">${faces(r.mood,i=>`formMood(${i})`)}</div><details><summary>More about the day</summary>${arr(metric,(m,i)=>i===0?'':`<label>${m}<select name="v${i}">${option('','Not rated',r.v?.[i])+arr(seq(10),x=>option(x+1,x+1,r.v?.[i]))}</select></label>`)}</details><label>What gave you energy?<textarea name="gain" maxlength="1600">${html(r.gain)}</textarea></label><label>What drained you?<textarea name="loss" maxlength="1600">${html(r.loss)}</textarea></label>`,f=>{db.days[day]={...r,mood:f.get('mood')===''?null:+f.get('mood'),v:metric.map((_,i)=>+f.get('v'+i)||null),gain:f.get('gain'),loss:f.get('loss')};commit('Entry saved')})
}
function formMood(i){modal.querySelector('[name=mood]').value=i;updateFaces($('feel'),i)}


const modes=['Stability','Adventure','Gone south','Recovery'],descs=['Keep your routine and leave some time for yourself.','Plan something new. What would you like to try?','Keep only the essentials. Everything else can wait.','Take a break. What could you put off to get some rest?']

function compassDial(mode){
 const polar=(a,r)=>[200+Math.sin(a*Math.PI/180)*r,200-Math.cos(a*Math.PI/180)*r]
 const arc=(a,b,r)=>`M${polar(a,r)} A${r} ${r} 0 0 ${a<b?1:0} ${polar(b,r)}`
 return `<div class="compass"><svg viewBox="0 0 400 400" aria-label="Energy compass" role="group">
 <defs>
 <linearGradient id="metal" x1="0" x2="1" y1=".1" y2=".2">
 <stop stop-color="#161420"/><stop offset=".18" stop-color="#857991"/><stop offset=".38" stop-color="#fafaff"/><stop offset=".52" stop-color="#a1a1b6"/><stop offset=".55" stop-color="#17161a"/><stop offset=".68" stop-color="#282736"/><stop offset=".93" stop-color="#9d9db3"/><stop offset="1" stop-color="#fff"/></linearGradient>
 <radialGradient id="hub" cx="30%" cy="24%" r="74%"><stop stop-color="white"/><stop offset=".28" stop-color="#d5d6e5"/><stop offset=".8" stop-color="#1c1c23"/><stop offset="1" stop-color="#aeb6de"/></radialGradient>
 ${arr(modes,(_,i)=>`<path id="mode-${i}" d="${i===2?arc(222,138,178):arc(i*90-42,i*90+42,166)}"/>`)}
 </defs>
 <circle cx="200" cy="200" r="196" fill="#eef2ff" stroke="#181822" stroke-width="2.3"/>
 <circle cx="200" cy="200" r="147" fill="none" stroke="#181822" stroke-width="1.6"/>
 <g fill="none" stroke="#16151d">
 ${arr(seq(72),i=>`<path d="M200 58v${i%3?4:9}" stroke-width="${i%3?1:1.9}" transform="rotate(${i*5} 200 200)"/>`)}
 ${arr([128,98,68,38],(r,i)=>`<g class="orbit o${i}"><circle cx="200" cy="200" r="${r}" stroke-width="1.25"/><path d="${arc(i*98+34,i*98+94,r)}" stroke-width="${i%2?4:3}"/><path d="M${polar(i*98+162,r)}L${polar(i*98+162,r-30)}" stroke-dasharray="4 3"/><circle cx="${polar(i*98+162,r)[0]}" cy="${polar(i*98+162,r)[1]}" r="${i%2?4:5}" fill="#15151c"/></g>`)}
 <path class="thread" d="M42 300C65 284 292 135 307 109C334 62 234 110 282 131C323 149 337 103 346 88" stroke="#7474fc" stroke-width="1.4"/>
 </g>
 <g class="needle" data-turn="${mode}" style="transform:rotate(${mode*90}deg)">
 <rect x="171" y="58" width="58" height="284" fill="transparent"/>
 <path d="M200 80L219 200L200 320L181 200Z" stroke="#15151b" stroke-width="1.6" fill="url(#metal)"/>
 <path d="M200 80V200L181 200Z" fill="#15151b"/>
 <path d="M219 200H200V320Z" fill="#fafaff" stroke="#15151b" stroke-width="1.2"/>
 <circle cx="200" cy="200" r="18" fill="url(#hub)" stroke="#141418" stroke-width="2"/>
 <path d="M200 189Q201 199 211 200Q201 201 200 211Q199 201 189 200Q199 199 200 189" fill="#fff"/>
 </g>
 ${arr(modes,(m,i)=>`<g class="modeArc" tabindex="0" role="button" aria-label="${m}" aria-pressed="${mode===i}" onclick="setMode(${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();setMode(${i});document.getElementById('sector${i}').focus({preventScroll:true})}" id="sector${i}">
 <path d="${arc(i*90-45,i*90+45,171.5)}" stroke-width="49" fill="none"/>
 <path d="M${polar(i*90-45,147)}L${polar(i*90-45,196)}" stroke="#15151b" stroke-width="1.8"/>
 <text><textPath href="#mode-${i}" startOffset="50%" text-anchor="middle">${m}</textPath></text></g>`)}
 </svg></div>`
}


const shortMonth=s=>['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][D(s).getMonth()]
function scoreTrack(n){
 return `<span class="scoreTrack" aria-hidden="true">${arr(seq(10),i=>`<i class="${i<n?'lit':''} ${i===n-1?'last':''}" style="--i:${i}"></i>`)}</span>`
}
function journal(r){
 const hasNumbers=r.v?.some(Boolean)
 return `<section class="card journal">
 <h2>Daily journal</h2>${dayBar()}
 <div class="moodTray"><h3>${journalLabel(r.mood)}</h3>${faces(r.mood,i=>`pickMood(${i})`)}</div>
 ${hasNumbers?`<div class="dayScores">${arr(metric,(m,i)=>r.v[i]?`<div class="dayScore"><div class="row"><span>${m}</span><b>${r.v[i]} <small>/ 10</small></b></div>${scoreTrack(r.v[i])}</div>`:'')}</div>`:''}
 ${arr([['What gave you energy',r.gain],['What drained you',r.loss]],([t,v])=>v?`<div class="diaryNote"><small>${t}</small><p>${html(v)}</p></div>`:'')}
 ${day>today()?'<p class="quiet">You can log this day when it arrives.</p>':btn(ic('edit',17)+(r.v?'Edit entry':'Log a check-in'),'checkin()','primary recordDay')}
 </section>`
}
function weekScores(){
 const weeks=seq(4).map(i=>add(mon(day),(i-3)*7))
 const data=metric.map((_,i)=>weeks.map(w=>{
 const samples=seq(7).map(n=>db.days[add(w,n)]?.v?.[i]).filter(Boolean)
 return samples.length?mean(samples):null
 }))
 return {weeks,data}
}
function scoreRing(n,m,w){
 if(n==null)return '<span class="noSample" aria-label="Not rated">—</span>'
 const val=String(n)
 return `<span class="scoreRing" aria-label="${m}, week of ${fmt(w)}, ${val} of 10"><svg viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="18.5"/><circle pathLength="100" cx="21" cy="21" r="18.5" stroke-dasharray="${n*10} 100" transform="rotate(-90 21 21)"/></svg>${val}</span>`
}
function dynamics(){
 const {weeks,data}=weekScores(),has=data.some(a=>a.some(Boolean))
 return `<section class="card dynamics">
 <h2>Four-week trends</h2>
 ${has?`<p>Weekly average for rated days only.</p>
 <div class="weekGrid" role="table" aria-label="Four-week averages">
 <div role="row" class="weekRow timeScale"><span role="columnheader">Week of</span>${arr(weeks,w=>`<div role="columnheader" title="${range(w)}">${D(w).getDate()}<small>${shortMonth(w)}</small></div>`)}</div>
 ${arr(metric,(m,i)=>`<div class="weekRow" role="row"><span role="rowheader">${m}</span>${arr(weeks,(w,k)=>`<div role="cell">${scoreRing(data[i][k],m,w)}</div>`)}</div>`)}
 </div>${data.some(row=>row.includes(null))?'<div class="footnote"><i></i>A dash means no rating for that week.</div>':''}`:`<div class="emptyTrend">${orbitMeter(0,0,'emptyTrend')}<div><h3>Your averages will appear here</h3><p>Tap “Log a check-in” and rate at least one item from 1 to 10. Faces only track mood.</p></div></div>`}
 </section>`
}
function vals(){return db.wheel[month(day)]||Array(8).fill(null)}
const point=(i,r)=>[200+r*Math.sin(i*Math.PI/4),200-r*Math.cos(i*Math.PI/4)]

const still=()=>db.still||matchMedia('(prefers-reduced-motion: reduce)').matches
const arcPath=(i,j,r)=>`M${point(i,r)} A${r} ${r} 0 0 ${j>i?1:0} ${point(j,r)}`
const metal=(key)=>`<defs><radialGradient id="${key}" cx="30%" cy="24%" r="74%"><stop stop-color="white"/><stop offset=".25" stop-color="#dddfea"/><stop offset=".7" stop-color="#212330"/><stop offset=".88" stop-color="#656980"/><stop offset="1" stop-color="#dddff7"/></radialGradient></defs>`
function movingBands(radii){
 return arr(radii,(r,i)=>`<g class="orbit o${i%4}" style="animation-delay:-${i*4+1}s"><path d="${arcPath(i*2+.4,i*2+1.25,r)}" stroke="#1b1c29" stroke-width="${i%2?2:3}" fill="none" stroke-linecap="round"/><circle cx="${200+r}" cy="200" r="4.3" fill="#171820"/></g>`)
}
let balanceCompare=false
function habitWheelData(s){
 const rows=habitAreas(db.habits.map(h=>count(h,s)),s).sort((a,b)=>a.a-b.a)
 return {rows,total:sum(rows.map(x=>x.n)),scores:rows.map(x=>!x.configured&&!x.n?null:Math.min(10,1.25*x.n))}
}
function toggleBalanceCompare(n){
 const y=scrollY
 balanceCompare=!!n;render();window.scrollTo({top:y,left:0,behavior:'instant'})
}
function wheel(mini=false,comparison=null){
 const v=vals(),id=mini?'smallPlanet':'planet'
 return `<svg class="wheel" id="${mini?'mini':'wheel'}" viewBox="0 0 400 400" role="img" aria-label="Balance wheel. ${v.filter(Boolean).length} of 8 areas rated">
 ${metal(id)}
 <circle cx="200" cy="200" r="196" fill="#eef2ff" stroke="#171822" stroke-width="2.1"/>
 <g id="disc" style="transform:rotate(${angle}deg)">
 ${arr(areas,(name,i)=>{
 const r=15+14*(v[i]||0),k=((i+angle/45)%8+8)%8,flip=k>=3&&k<=5,sel=i===selectedArea
 return `<g>
 <path d="${arcPath(i-.5,i+.5,175.5)}" stroke="${sel?'#171822':'#e9edfc'}" stroke-width="40" fill="none"/>
 <path d="${arcPath(i+(flip?.48:-.48),i+(flip?-.48:.48),flip?181:170)}" id="name${i}" fill="none"/>
 <text font-size="16.5" font-weight="600" letter-spacing="-.45" fill="${sel?'white':'#15151b'}"><textPath href="#name${i}" startOffset="50%" text-anchor="middle">${name}</textPath></text>
 <path d="M${point(i-.5,15)}L${point(i-.5,196)}" stroke="#181923" stroke-width="1.2"/>
 ${v[i]?`<path d="M200 200 L${point(i-.5,r)} A${r} ${r} 0 0 1 ${point(i+.5,r)} Z" fill="${sel?'#636d9c':'#a3aed8'}" fill-opacity=".72"/>
 <path d="${arcPath(i-.5,i+.5,r)}" fill="none" stroke="#2b304b" stroke-width="1.8"/>`:''}
 </g>`
 })}
 ${arr(seq(10),i=>`<circle cx="200" cy="200" r="${29+i*14}" fill="none" stroke="#171822" stroke-width="${i===9?1.8:i===4?1.25:.9}" opacity="${i===9?1:.6}"/>`)}
 ${arr(seq(80),i=>`<path d="M200 45v${i%5?3:6}" transform="rotate(${i*4.5} 200 200)" stroke="#151821" stroke-width="1.1"/>`)}
 ${comparison?arr(comparison.scores,(n,i)=>{
 const r=15+14*n
 return n>0?`<path class="habitWheelSector" d="M${point(i-.5,15)}L${point(i-.5,r)} A${r} ${r} 0 0 1 ${point(i+.5,r)} L${point(i+.5,15)}" fill="#6d9d97" fill-opacity=".20" stroke="#39766d" stroke-width="2.5" stroke-dasharray="4.5 3" stroke-linejoin="round" pointer-events="none"/>`:''
 }):''}
 ${arr(v,(n,i)=>n?`<g transform="translate(${point(i,15+n*14)})"><circle r="5.6" fill="url(#${id})" stroke="#171822"/></g>`:'')}
 </g>
 ${comparison?'':movingBands([141,99,57])}
 <g pointer-events="none">
 ${comparison?'':'<path d="M52 309Q94 297 270 130C339 62 242 103 279 119S343 107 351 84" fill="none" stroke="#757ae6" stroke-width="1.4"/>'}
 <circle cx="200" cy="200" r="16" stroke="#161620" stroke-width="1.5" fill="url(#${id})"/><path d="M200 188Q200 200 212 200Q200 200 200 212Q200 200 188 200Q200 200 200 188" fill="white"/>
 </g></svg>`
}
function balance(){
 const v=vals(),prev=db.wheel[month(moveMonth(day,-1))],i=selectedArea,comparison=balanceCompare?habitWheelData(day):null
 return `<div class="grid balanceGrid"><section class="card center dialCard balanceDial">
 <div class="balanceMode">${segments(['My assessment','Compare habits'],balanceCompare?1:0,n=>`toggleBalanceCompare(${n})`)}</div>
 <div class="rot">${ib('prev','rotate(1)','Previous area')}<h2>${areas[i]} <span>${v[i]??'—'} / 10</span></h2>${ib('next','rotate(-1)','Next area')}</div>
 ${wheel(false,comparison)}
 ${comparison?`<div class="wheelCompareKey"><span><i></i>My assessment</span><span><i></i>Habit activity</span></div>
 <div class="wheelCompareInfo">${comparison.total?`<strong>${comparison.total} · Monthly entries</strong><small>Each check-in adds 1.25 points to its area. Eight fill the sector.</small>`:'<strong>No entries yet</strong><small>Log habits for this month to see the comparison.</small>'}</div>`:''}
 <div class="scale">${arr(seq(10),n=>btn(n+1,`rate(${i},${n+1})`,v[i]===n+1?'picked':'',`aria-pressed="${v[i]===n+1}" aria-label="${areas[i]} · ${n+1} of 10"`))}</div>
 <p>Spin the wheel and rate your satisfaction with this area from 1 to 10.</p>
 ${resting()?'':btn(ic('plus',18)+'Plan for the week',`task(null,1,${i})`,'primary')}
 </section><aside class="stack"><section class="card life ${comparison?'lifeCompare':''}"><div class="row"><h2>Life areas</h2><small>${v.filter(Boolean).length} of 8</small></div>
 ${arr(areas,(a,k)=>`<div class="line ${i===k?'focusLine':''}">${btn(`<span>${a}</span><i><em style="width:${10*v[k]}%"></em></i>${comparison?`<span class="habitWheelCount">${comparison.scores[k]==null?'No habits':`<small>Entries:</small> ${comparison.rows[k].n}`}</span><i class="habitCompareBar"><em style="width:${10*(comparison.scores[k]||0)}%"></em></i>`:''}`,`selectArea(${k})`,'lifeArea')}${!comparison&&prev?.[k]?`<small>Previously ${prev[k]}</small>`:''}<select aria-label="${a}" onchange="rate(${k},+this.value||null)">${option('','—',v[k])+arr(seq(10),n=>option(n+1,n+1,v[k]))}</select></div>`)}
 </section><section class="card dialCard resultNote">${wheelSummary()}</section></aside></div>`
}
function rotate(n,from=angle){
 angle+=n*45;selectedArea=((-angle/45)%8+8)%8
 render()
 if(!still()&&from!==angle)$('disc').animate([{transform:'rotate('+from+'deg)'},{transform:'rotate('+angle+'deg)'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})
}

function wheelSummary(){let v=vals(),n=v.filter(x=>x!=null).length;if(n<8)return `<b>${n} of 8 areas</b><p>Rate all areas to see which ones need more care.</p>`
 let min=Math.min(...v),low=areas.filter((_,i)=>v[i]===min)
 return `<b>Average ${mean(v)} of 10</b><p>${low.length===8?'All areas have the same score.':'Lowest score · '+low.join(', ')+' ('+min+'/10)'}</p>`
}
function selectArea(i){rotate((selectedArea-i+12)%8-4)}
function rate(i,n){let v=vals();v[i]=n;db.wheel[month(day)]=v;save();selectArea(i)}
function bindWheel(){
 let svg=$('wheel'),g=$('disc'),start,delta
 const pos=e=>{let b=svg.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;return {a:Math.atan2(x,-y)*180/Math.PI,r:Math.hypot(x,y)*400/b.width}}
 svg.onpointerdown=e=>{if(!e.isPrimary||pos(e).r>198)return;start=pos(e);svg.setPointerCapture(e.pointerId);delta=0}
 svg.onpointermove=e=>{if(!start||!e.isPrimary)return;delta=(pos(e).a-start.a+540)%360-180;g.style.transform='rotate('+(angle+delta)+'deg)'}
 svg.onpointercancel=()=>{start=null;g.style.transform='rotate('+angle+'deg)'}
 svg.onpointerup=e=>{if(!start||!e.isPrimary)return;let {a,r}=pos(e);start=null;if(Math.abs(delta)>7){rotate(Math.round(delta/45),angle+delta);return}
 let i=(Math.round((a-angle)/45)%8+8)%8;if(r>198||r<=16)rotate(0);else if(r>155)selectArea(i);else rate(i,Math.ceil((r-15)/14))}
}


function matrix(){return db.goals[year(day)]??={g:Array(7).fill(''),v:Array(7).fill(''),scores:seq(7).map(()=>Array(7).fill(null))}}


let moreValues=false,goalStep=null,activeGoal=null,tableOpen=false,viewYear='',keepDraft=''
const steps=['Values','Goals','Scores','Results']
const suggestions=['Family','Health','Freedom','Creativity','Growth','Friendship','Peace','Closeness','Prosperity','Recognition']
function goalState(m=matrix()){
 const gs=seq(7).filter(i=>m.g[i]),vs=seq(7).filter(i=>m.v[i])
 const blank=i=>vs.some(j=>m.scores[i][j]==null)
 const missing=gs.find(blank),total=gs.length*vs.length
 const filled=sum(gs.map(i=>vs.filter(j=>m.scores[i][j]!=null).length))
 const stage=!vs.length?0:!gs.length?1:missing!==undefined?2:3
 return {gs,vs,missing,total,filled,stage,blank}
}
function goStep(n,i,table=false){
 goalStep=n;activeGoal=i;tableOpen=table;keepDraft=''
 render()
 const panel=$('goalPanel'),top=panel.getBoundingClientRect().top
 if(top<0||top>innerHeight*.38)panel.scrollIntoView({block:'start',behavior:still()?'instant':'smooth'})
}
function addEntry(k,raw){
 const name=raw.trim(),m=matrix(),idx=m[k].indexOf('')
 if(!name)return toast('Enter a name')
 if(idx<0)return toast('The list already has seven items')
 if(m[k].some(t=>t.toLocaleLowerCase()===name.toLocaleLowerCase()))return toast('This item is already on the list')
 m[k][idx]=name;keepDraft='';save();render()
}
function updateEntry(k,i){
 const m=matrix(),v=k==='v',name=v?'Value':'Goal'
 show(name,`<label>Name<input name="name" required pattern=".*\\S.*" maxlength="${v?38:90}" value="${html(m[k][i])}"></label>`+btn('Delete',`deleteEntry('${k}',${i})`,'danger'),f=>{
 const t=f.get('name').trim()
 if(m[k].some((x,n)=>n!==i&&x.toLocaleLowerCase()===t.toLocaleLowerCase()))return alert('This item is already on the list')
 m[k][i]=t;commit()
 })
}
function deleteEntry(k,i){
 const m=matrix()
 show('Delete item?',`<p>“${html(m[k][i])}” and its scores will be deleted.</p>`,()=>{
 m[k][i]=''
 if(k==='v')m.scores.forEach(r=>r[i]=null);else m.scores[i].fill(null)
 commit()
 },'Delete')
}
function entryPane(m,v){
 const k=v?'v':'g',n=m[k].filter(Boolean).length
 const choices=moreValues?suggestions:suggestions.filter((t,i)=>i<6||m.v.includes(t))
 const list=arr(m[k],(t,i)=>t&&(!v||!choices.some(c=>c.toLowerCase()===t.toLowerCase()))?btn(`<span>${html(t)}</span>${ic('edit',16)}`,`updateEntry('${k}',${i})`,'entry'):'')
 const title=v?'What matters to you?':'What do you want to achieve?'
 return `<h2>${title}</h2><p>${v?'Choose up to seven values or add your own. Compare your goals against them to see where to focus.':'Write up to seven specific goals for '+year(day)+'. One outcome per goal. For example, “Take a family holiday”.'}</p>
 ${v?`<div class="suggestions">${arr(choices,(t,i)=>{const a=m.v.findIndex(x=>x.toLowerCase()===t.toLowerCase());return btn((a<0?ic('plus',15):ic('check',15))+t,a<0?`addEntry('v',suggestions[${suggestions.indexOf(t)}])`:`updateEntry('v',${a})`,a<0?'':'picked',`aria-pressed="${a>=0}" ${n===7&&a<0?'disabled':''}`)})}${btn(moreValues?'Less':'More','moreValues=!moreValues;render()','more')}</div>`:''}
 ${n<7?`<form class="entryForm" onsubmit="event.preventDefault();addEntry('${k}',this.elements.item(0).value)"><input aria-label="${v?'Your own value':'New goal'}" placeholder="${v?'Your own value':'For example, run 5 km'}" maxlength="${v?38:90}" required pattern=".*\\S.*" value="${html(keepDraft)}" oninput="keepDraft=this.value"><button class="round" aria-label="Add to list">${ic('plus')}</button></form>`:''}
 <div class="entryList">${list}</div>
 <div class="row finish"><small>${v?'Selected':'Added'} · ${n} of 7</small>${btn(v?'Go to goals':'Rate goals',`entryNext('${k}')`,'primary')}</div>`
}
function entryNext(k){
 if(keepDraft.trim()){let n=matrix()[k].filter(Boolean).length;addEntry(k,keepDraft);if(n===matrix()[k].filter(Boolean).length)return}
 if(!matrix()[k].some(Boolean))return toast(k==='v'?'Choose a value first':'Add a goal first')
 goStep(k==='v'?1:2)
}
function goalGuide(s){
 const notes=[
 ['How it works','Values are what you care about. Goals are what you want to do. List your goals and rate how each supports your values.'],
 ['How to choose a goal','If family matters to you, try “Spend 12 weekends together”. Compare this goal with each value.'],
 ['How to score','Take “Sunday walks with family”. You might give family 2 points, health 1 and prosperity 0. Choose what feels right for you.'],
 ['How to read your results','Row totals show how closely a goal matches your values. Column totals show the attention each value gets across your plans.']]
 const [t,d]=notes[goalStep]
 let n=goalStep===0?s.vs.length:goalStep===1?s.gs.length:s.filled,all=goalStep<2?7:s.total
 return `<aside class="card goalGuide">${orbitMeter(n,all,'guide')}<h3>${t}</h3><p>${d}</p>${goalStep<2?'<p>Results show your priorities and any values getting less attention.</p>':''}</aside>`
}
function missingPane(s){
 return `<h2>Where to start</h2><p>To compare goals, choose at least one value and add one goal. Try “Family” and “Spend Saturdays together”.</p>${btn(s.vs.length?'Add goal':'Choose values',`goStep(${s.vs.length?1:0})`,'primary')}`
}
function scorePane(m,s){
 if(!s.total)return missingPane(s)
 if(!s.gs.includes(activeGoal))activeGoal=s.missing??s.gs[0]
 const i=activeGoal,idx=s.gs.indexOf(i),next=[...s.gs.slice(idx+1),...s.gs.slice(0,idx)].find(s.blank)
 return `<div class="row"><small>Goal ${idx+1} of ${s.gs.length}</small><small aria-live="polite">${s.filled} of ${s.total} ratings</small></div>
 <h2 class="goalName">${html(m.g[i])}</h2>
 ${s.gs.length>1?`<div class="goalPicker">${arr(s.gs,(a,b)=>btn((s.blank(a)?'':ic('check',14))+(b+1),`goStep(2,${a})`,a===i?'picked':'',`aria-label="Goal ${b+1} · ${html(m.g[a])}"`))}</div>`:''}
 <p>How much does this goal support each value? Choose 0, 1 or 2 in each row. Scores save automatically.</p>
 <div class="legend">${arr(['No link','Partly','Strongly'],(t,x)=>`<span><b class="v${x}">${x}</b>${t}</span>`)}</div>
 ${arr(s.vs,j=>`<div class="grade"><span>${html(m.v[j])}</span><div>${arr([0,1,2],x=>btn(x,`grade(${i},${j},${x})`,m.scores[i][j]===x?'picked':'',`aria-label="${html(m.v[j])} · ${x}" aria-pressed="${m.scores[i][j]===x}"`))}</div></div>`)}
 <div class="row finish"><span>${sum(m.scores[i])} of ${s.vs.length*2} points</span>${btn(next==null?'View results':'Next goal',next==null?'goStep(3)':`goStep(2,${next})`,'primary')}</div>`
}
function grade(i,j,x){
 const m=matrix();m.scores[i][j]=m.scores[i][j]===x?null:x
 const card=document.querySelector('.goalMain'),meter=document.querySelector('.goalGuide')
 save()
 if(!card||!meter){render();return}
 const s=goalState(m),selected=card.querySelectorAll('.grade')[s.vs.indexOf(j)].querySelectorAll('button')
 selected.forEach((b,k)=>{b.classList.toggle('picked',m.scores[i][j]===k);b.setAttribute('aria-pressed',String(m.scores[i][j]===k))})
 card.querySelector('[aria-live]').textContent=s.filled+' of '+s.total+' ratings'
 card.querySelector('.finish span').textContent=sum(m.scores[i])+' of '+s.vs.length*2+' points'
 const meterText=meter.querySelector('.meter text')
 if(meterText)meterText.textContent=s.filled
 const track=meter.querySelector('circle[pathLength]')
 if(track)track.setAttribute('stroke-dasharray',s.filled/s.total*100+' 100')
 const current=card.querySelectorAll('.goalPicker button')[s.gs.indexOf(i)]
 if(current)current.innerHTML=(s.blank(i)?'':ic('check',14))+(s.gs.indexOf(i)+1)
 const flag=document.querySelectorAll('.stepNav i')[2]
 if(flag)flag.innerHTML=s.stage>2?ic('check',15):'3'
}
function resultPane(m,s){
 if(!s.total)return missingPane(s)
 if(s.missing!=null)return `<h2>Ratings left — ${s.total-s.filled}</h2><p>Rate each pair. Choose 0 if the goal does not support a value. A blank cell means you have not answered yet.</p>${btn('Continue rating',`goStep(2,${s.missing})`,'primary')}`
 const gs=s.gs.map(i=>({i,n:sum(m.scores[i])})).sort((a,b)=>b.n-a.n)
 const vs=s.vs.map(i=>({i,n:sum(s.gs.map(g=>m.scores[g][i]))})).sort((a,b)=>a.n-b.n)
 const min=vs[0].n,low=vs.filter(r=>r.n===min).map(r=>'“'+html(m.v[r.i])+'”').join(', ')
 const ranked=(items,key,max)=>arr(items,({i,n})=>`<div class="line resultLine"><div><span>${html(m[key][i])}</span><i><em style="width:${100*n/max}%"></em></i></div><b>${n} / ${max}</b>${key==='g'?ib('plus',`task(null,3,3,'',matrix().g[${i}])`,'Add to yearly plan'):''}</div>`)
 return `<h2>Priorities for ${year(day)} </h2><p>${gs.length===1?'Goal score '+gs[0].n+' of '+(vs.length*2)+' points.':'Goals that best support your values come first.'} Tap plus to add a goal to your yearly plan.</p>
 ${ranked(gs,'g',2*vs.length)}
 <h3 class="space">Attention to values</h3><p>${!min?'No goal currently supports '+low+'. What small step might change this.':vs.length===1?'Total across all goals for '+low+'.':min===vs.at(-1).n?'All values have the same score.':'Lowest score '+low+'. Which goal could you add or adjust?'}</p>
 ${ranked(vs,'v',2*gs.length)}<div class="row finish">${btn('Edit goals','goStep(1)','pill')+btn('Back to scores','goStep(2)','pill')}</div>`
}


function goalTable(m,s){
 const subtotal=r=>r.every(x=>x!=null)?sum(r):'—'
 return `<section class="card scorecard"><div class="row"><h2>All ratings</h2>${btn('Close','goStep(goalStep,activeGoal)','pill')}</div>${!s.total?missingPane(s):`
 <p>Rows are goals, columns are values. Tap a cell to rate that goal. A dash means some scores are missing.</p>
 <table class="matrix" style="--columns:${s.vs.length}" aria-label="Goals and values"><thead><tr><th>Goal</th>${arr(s.vs,j=>`<th><button onclick="updateEntry('v',${j})">${html(m.v[j])}</button></th>`)}<th>Σ</th></tr></thead>
 <tbody>${arr(s.gs,i=>`<tr><th>${btn(html(m.g[i]),`updateEntry('g',${i})`)}</th>${arr(s.vs,j=>`<td>${btn(m.scores[i][j]??'·',`goStep(2,${i})`,'cell v'+m.scores[i][j],`aria-label="${html(m.g[i])} · ${html(m.v[j])} · ${m.scores[i][j]??'not rated'}"`)}</td>`)}<td>${subtotal(s.vs.map(j=>m.scores[i][j]))}</td></tr>`)}<tr><th>Total</th>${arr(s.vs,j=>`<td>${subtotal(s.gs.map(i=>m.scores[i][j]))}</td>`)}<td>${subtotal(s.gs.flatMap(i=>s.vs.map(j=>m.scores[i][j])))}</td></tr></tbody></table>
 <div class="finish">${btn(s.missing!=null?'Continue rating':'View results',`goStep(${s.missing!=null?2:3})`,'primary')}</div>`}</section>`
}
function goals(){
 const m=matrix(),s=goalState(m)
 if(viewYear!==year(day)||goalStep==null){viewYear=year(day);goalStep=s.stage;activeGoal=null;tableOpen=false;keepDraft=''}
 return `<div id="goalPanel">
 <div class="stepNav">${arr(steps,(t,n)=>btn(`<i>${n<s.stage?ic('check',15):n+1}</i>${t}`,`goStep(${n})`,n===goalStep&&!tableOpen?'on':''))}</div>
 ${tableOpen?goalTable(m,s):`<div class="grid goalGrid"><section class="card goalMain">${goalStep<2?entryPane(m,goalStep===0):goalStep===2?scorePane(m,s):resultPane(m,s)}
 <div class="guideActions">${btn(ic('goals',18)+'How it works','guideGoals()','plain')+btn(ic('plan',18)+'Full table','goStep(goalStep,activeGoal,true)','plain')}</div></section>${goalGuide(s)}</div>`}</div>`
}
function guideGoals(){
 show('How to set priorities',`<p>Choose up to seven values and add up to seven goals. Try two values and one goal first.</p><h3>Example</h3><p>“Swim with my child once a week” supports health and family. Compare another goal against the same values.</p>
 <table class="eg"><thead><tr><th>Goal</th><th>Family</th><th>Health</th><th>Σ</th></tr></thead><tbody><tr><th>Swim together</th><td>2</td><td>2</td><td>4</td></tr><tr><th>Morning runs</th><td>0</td><td>2</td><td>2</td></tr><tr><th>Total</th><td>2</td><td>4</td><td>6</td></tr></tbody></table>
 <p>Swimming scored higher here. Family received 2 of 4 points, so you might plan another shared activity.</p>
 <p>Your scores can be different. Use 0 for no link, 1 for a partial link and 2 for a strong link. Tap again to clear.</p>
 <p>Results show priorities and overlooked values. Find all scores under “Full table”.</p>${btn('Got it','closeSheet()','primary')}`)
}
function goalShortcut(){
 const m=matrix(),s=goalState(m)
 return `<section class="card goalShortcut" >${linkTitle('Goals and values',4)}${s.gs.length?`<p class="homeGoal">${html(m.g[s.gs[0]])}</p>${btn(ic('plus',16)+'Plan a step','task()','plain')}`:''}<div class="mini">${orbitMeter(s.filled,s.total,'shortcut')}<div><b>${['Choose values','List goals','Rate connections','Year in review'][s.stage]}</b><div class="hint">${s.total?s.filled+' of '+s.total+' ratings':'Set priorities for '+year(day)+' '}</div></div></div>${btn(s.stage===3?'View results':s.stage?'Continue':'Start','goalStep=null;go(4)','pill')}</section>`
}


function orbitMeter(n,total,key){
 const progress=total?Math.min(1,n/total):0
 return `<svg class="meter" viewBox="0 0 400 400" aria-hidden="true">${metal('hub'+key)}
 <circle cx="200" cy="200" r="173" stroke="#181923" stroke-width="2.7" fill="#ecf0ff"/>
 <circle cx="200" cy="200" r="151" fill="none" stroke="#151621" stroke-dasharray="2 8.15" stroke-width="11"/>
 <circle cx="200" cy="200" r="131" stroke="#171725" stroke-width="2" fill="none"/>
 <circle cx="200" cy="200" r="131" stroke="#141521" stroke-width="14" fill="none" transform="rotate(-90 200 200)" pathLength="100" stroke-dasharray="${progress*100} 100"/>
 <g class="orbit o1"><ellipse cx="200" cy="200" rx="198" ry="78" fill="none" stroke="#8289d6" stroke-width="2.6"/><circle cx="380" cy="168" r="10" stroke="#14151c" fill="url(#hub${key})"/></g>
 <circle cx="200" cy="200" r="98" stroke="#171725" stroke-width="2" fill="#f3f5ff"/>
 ${movingBands([173,98])}
 ${total?`<text x="200" y="214" font-size="${n>99?64:85}" letter-spacing="-5" text-anchor="middle" fill="#171822">${n}</text><text x="200" y="251" font-size="29" text-anchor="middle" fill="#454958">of ${total}</text>`:`<path d="M200 119Q205 195 281 200Q205 205 200 281Q195 205 119 200Q195 195 200 119" stroke="#181822" stroke-width="2" fill="url(#hub${key})"/>`}
 </svg>`
}
function weekMeter(ts){
 const done=ts.filter(t=>t.done).length
 return `<div class="weekMeter">${orbitMeter(done,ts.length,'week')}<div><h3>${['This week','This month','This year'][period]}</h3><span>${ts.length?'Done '+done+' of '+ts.length:'Add a task to track progress'}</span></div></div>`
}
function settings(){
 show('Settings',`${window.OrbitaAccount?.display()||''}${prefs()}<p>${window.OrbitaAccount?.enabled?'Local entries stay in this browser. Sign in for a separate profile with cloud saving. Download a backup before clearing data.':'Orbita stores entries in this browser only. Anyone using this profile can see them. Download a backup before clearing data or switching devices.'}</p><label class="line">Animations<input type="checkbox" ${db.still?'':'checked'} onchange="db.still=!this.checked;save();render()"></label>${btn('Download backup','backup()','choice')}<label class="choice file">Restore backup<input type="file" accept=".json,application/json" onchange="restore(this.files[0])"></label>`)
}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({orbita:1,data:db})],{type:'application/json'}));a.download='orbita-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
async function restore(file){
 if(!file)return
 try{
 let {orbita,data:d}=JSON.parse(await file.text()),valid=s=>typeof s==='string'&&/^[\da-f-]{36}$/i.test(s)
 if(orbita!==1||!validateExtra(d)||!d.tasks.every(t=>valid(t.id)&&areas[t.area]&&[0,1,2,3].includes(t.kind)&&iso(D(t.date))===t.date)||!d.projects.every(p=>valid(p.id)&&areas[p.area])||!d.habits.every(h=>icons[h.icon]&&h.marks)||!['weeks','days','wheel','goals','notes'].every(k=>d[k]&&typeof d[k]==='object')||!Object.values(d.wheel).every(v=>v.length===8&&v.every(x=>x===null||Number.isInteger(x)&&x>0&&x<=10))||!Object.values(d.goals).every(m=>m.g.length===7&&m.v.length===7&&m.scores.length===7&&m.scores.every(r=>r.length===7&&r.every(x=>[null,0,1,2].includes(x))))||!Object.values(d.days).every(r=>(r.mood==null||Number.isInteger(r.mood))&&(!r.v||r.v.every(x=>x===null||Number.isInteger(x))))||!Object.values(d.weeks).every(r=>r.mode==null||Number.isInteger(r.mode)))throw Error()
 show('Restore data?',`<p>This file will replace your entries. Plans — ${d.tasks.length}, habits — ${d.habits.length}.</p>${btn('Download current data','backup()','choice')}`,()=>{db=d;identifySamples();commit('Data restored')},'Replace entries')
 }catch{toast('Could not read the Orbita backup')}
}
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue&&!modal.open){db=JSON.parse(e.newValue);identifySamples();render()}})


// Layout and preferences
const templates=[["\u0421\u043f\u043e\u0440\u0442", "Exercise"], ["\u0427\u0442\u0435\u043d\u0438\u0435", "Reading"], ["\u0420\u0438\u0441\u043e\u0432\u0430\u043d\u0438\u0435", "Drawing"], ["\u0424\u0438\u043b\u044c\u043c\u044b", "Movies"], ["\u0421\u0435\u0440\u0438\u0430\u043b\u044b", "TV shows"], ["\u0410\u043d\u0438\u043c\u0435", "Anime"], ["\u0418\u0433\u0440\u044b", "Games"], ["\u041d\u043e\u0432\u044b\u0435 \u043c\u0435\u0441\u0442\u0430", "New places"], ["\u041f\u0440\u043e\u0433\u0443\u043b\u043a\u0430", "Walking"], ["\u0421\u043e\u043d 8 \u0447\u0430\u0441\u043e\u0432", "8 hours of sleep"], ["\u041e\u0431\u0441\u0443\u0434\u0438\u0442\u044c \u043f\u043b\u0430\u043d\u044b \u0441 \u043a\u043e\u043c\u0430\u043d\u0434\u043e\u0439", "Discuss plans with the team"], ["\u0421\u0445\u043e\u0434\u0438\u0442\u044c \u043d\u0430 \u0442\u0440\u0435\u043d\u0438\u0440\u043e\u0432\u043a\u0443", "Work out"], ["\u0423\u0436\u0438\u043d \u0441 \u0441\u0435\u043c\u044c\u0451\u0439", "Family dinner"], ["\u041f\u043e\u0447\u0438\u0442\u0430\u0442\u044c \u043f\u0435\u0440\u0435\u0434 \u0441\u043d\u043e\u043c", "Read before bed"], ["\u041f\u0440\u043e\u0433\u0443\u043b\u043a\u0430 \u0432 \u043f\u0430\u0440\u043a\u0435", "Walk in the park"], ["\u041d\u0430\u043c\u0435\u0442\u0438\u0442\u044c \u0446\u0435\u043b\u0438 \u043d\u0430 \u043c\u0435\u0441\u044f\u0446", "Set goals for the month"], ["\u0412\u0441\u0442\u0440\u0435\u0447\u0430 \u0441 \u0434\u0440\u0443\u0437\u044c\u044f\u043c\u0438", "Meet friends"], ["\u041d\u0430\u0440\u0438\u0441\u043e\u0432\u0430\u0442\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u043a\u0443", "Draw a postcard"], ["\u0412\u0435\u0447\u0435\u0440 \u043a\u0438\u043d\u043e", "Movie night"], ["\u0420\u0430\u0437\u043e\u0431\u0440\u0430\u0442\u044c \u043f\u043e\u0447\u0442\u0443", "Clear my inbox"]]
function identifySamples(){
 if(!db.defaultsV6){
 db.habits=db.habits.filter((h,i)=>{
 const n=h.stock===undefined?i:h.stock
 return !([2,5].includes(n)&&!h.personal&&templates[n].includes(h.name)&&h.icon===(n===2?'edit':'spark')&&!Object.keys(h.marks).length)
 })
 db.defaultsV6=true
 }
 db.habits.forEach((h,i)=>{if(h.stock===undefined)h.stock=templates.slice(0,10).findIndex((a,j)=>j===i&&a.includes(h.name))})
}
const habitName=h=>h.areaStarter?areas[habitArea(h)]:(Number.isInteger(h.stock)&&habits[h.stock]||h.name)
function taskName(t){
 const names=t.demo&&templates.slice(10).find(a=>a.includes(t.name))
 return names?names[+english]:t.name
}
identifySamples()
if(!db.habitAreaDefaultsV1){
 const stockSet=[0,1,3,4,6,7,8,9]
 // Replace only untouched factory examples, not any user's own habits or historical entries.
 if(db.habits.length===8&&stockSet.every(k=>db.habits.some(h=>h.stock===k&&!h.personal&&!Object.keys(h.marks||{}).length)))db.habits=defaultAreaHabits()
 db.habitAreaDefaultsV1=true;save()
}
const widgets={plans:'Plans',mood:'How I feel',compass:'My energy',habits:'Habits',progress:'Progress and priorities',goals:'Goals and values',balance:'Balance wheel',projects:'Projects',notes:'Notes',report:'Statistics',events:'Events'}
const order=()=>[...new Set([...(db.order||[]),...Object.keys(widgets)])].filter(k=>Object.hasOwn(widgets,k))
const visible=k=>!(db.hidden||[]).includes(k)
const resting=(s=day)=>db.weeks[mon(s)]?.mode===2
function allowed(i){
 return [true,visible('habits'),visible('compass')||visible('mood'),visible('balance'),visible('goals')&&!resting(),visible('projects'),visible('events')][i]
}
function quick(){
 const acts=['task()','task(null,1)','editHabit()','project()','go(4)','checkin()']
 const enabled=[true,!resting(),allowed(1),allowed(5),allowed(4),allowed(2)]
 show('Add',arr(['Task','Weekly focus','Habit','Project','Yearly goal','Daily check-in'],(label,i)=>enabled[i]?btn(ic(['plan','goals','habits','projects','spark','resource'][i])+label,acts[i],'choice'):''))
}
function language(en){
 if(en===english)return
 try{localStorage.setItem('orbita.lang',en?'en':'ru')}catch{return}
 history.replaceState({...history.state,sheet:false},'')
 location.reload()
}
const reportTitles=['Weekly review','Monthly recap','Year in review']
function welcome(){
 show('Welcome to Orbit',`<div class="welcome">
 <img src="star.webp" alt="">
 <p>Plan your days, track habits and check in with your mood. Your weekly review shows what you got done and what gave you energy.</p>
 <div class="welcomeTip"><h3>${ic('layout',19)} My orbit</h3>
 <p>What matters most right now — work, rest or time with loved ones? Pick a layout and put your priorities first. You can rearrange the blocks anytime.</p></div>
 ${btn('Make Orbit mine','customize()','primary')}
 ${btn('Go to planner','closeSheet()','plain')}
 </div>`)
}
function revealPlans(){
 db.hidden=(db.hidden||[]).filter(k=>k!=='plans')
 db.order=['plans',...order().filter(k=>k!=='plans')]
 save();render();window.scrollTo(0,0)
}
function prefs(){
 return `<div class="row"><h3>Language</h3><div class="segments">${btn('RU','language(false)',english?'':'active')}${btn('English','language(true)',english?'active':'')}</div></div>
 ${btn(ic('layout')+'My orbit','customize()','choice')}${btn(ic('stats')+'Statistics and PDF','report(0,day)','choice')}
 ${btn(ic('spark')+'Welcome to Orbit','welcome()','choice')}
 <label class="line">Show last week’s summary<input type="checkbox" ${db.auto===false?'':'checked'} onchange="db.auto=this.checked;save();render()"></label>`
}
icons.layout='M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
icons.stats='M5 19v-6m7 6V5m7 14V9'

const orbitPresets=[
 {name:'Everyday',icon:'plan',keys:['plans','progress','mood','habits','compass','notes','report']},
 {name:'For work',icon:'projects',keys:['plans','projects','progress','goals','notes','report']},
 {name:'For me',icon:'heart',keys:['mood','compass','habits','balance','plans','progress','notes','report']}
]
function applyPreset(i){
 const keys=orbitPresets[i].keys
 db.hidden=Object.keys(widgets).filter(k=>!keys.includes(k))
 db.order=[...keys,...db.hidden]
 save();render();customize()
}
function customize(){
 const keys=order(),y=modal.querySelector('.prefsList')?modal.scrollTop:0
 show('Make Orbit yours',`<div class="layoutPresets">${arr(orbitPresets,(p,i)=>btn(ic(p.icon,22)+'<span>'+p.name+'</span>',`applyPreset(${i})`,'',`aria-pressed="${keys.filter(visible).join()===p.keys.join()}"`))}</div>
 <p>Choose a layout and make it yours. Drag the dots to reorder blocks. Use the checkboxes to hide or show any block. Your entries stay saved.</p>
 <div class="prefsList">${arr(keys,(k,i)=>`<div data-key="${k}"><input type="checkbox" aria-label="${widgets[k]}" ${visible(k)?'checked':''} onchange="layoutChange(${i},0)"><span>${widgets[k]}</span><button type="button" class="grip" aria-label="Move · ${widgets[k]}" aria-keyshortcuts="ArrowUp ArrowDown" onkeydown="moveByKey(event,${i})"><svg width="20" height="24" viewBox="0 0 20 24" fill="currentColor" aria-hidden="true">${arr(seq(6),j=>`<circle cx="${6+j%2*8}" cy="${4+Math.floor(j/2)*8}" r="2"/>`)}</svg></button></div>`)}</div>
 ${btn('Reset layout','layoutChange(-1)','plain')}
 ${btn('Done','closeSheet()','primary stickyBtn')}`)
 modal.scrollTop=y
 bindSort(modal.querySelector('.prefsList'))
}
function layoutChange(i,d){
 const keys=order(),k=keys[i]
 if(i<0){db.order=[];db.hidden=['events']}
 else if(!d)db.hidden=keys.filter(x=>x===k?visible(x):!visible(x))
 else{keys.splice(i,1);keys.splice(i+d,0,k);db.order=keys}
 save();render();customize()
}
function homePage(plans,notes,ts,focus,dtitle){
 const rest=resting()&&period===0
 const p=shownTasks().filter(t=>t.kind<=period+1&&[mon,month,year][period](t.date)===[mon,month,year][period](day)&&(filter<0||t.area===filter))
 const views={
  plans:()=>rest?`<details class="card past"><summary>My plans this week</summary>${plans}</details>`:plans,notes:()=>notes,mood:moodCard,habits:habitCard,goals:goalShortcut,
  progress:()=>`<section class="card progressCard">${weekMeter(p)}${period===0?focus:period===1?section(dtitle,0,ts.filter(t=>!t.kind))+(!resting()?section('Weekly priorities',1,ts.filter(t=>t.kind===1)):''):''}</section>`,
  compass:()=>dialCard(true),
  events:()=> `<section class="card">${linkTitle(nav[6],6)}${eventCard(true)}</section>`,
  projects:()=>`<section class="card">${linkTitle('Projects',5)}${db.projects.length?arr(db.projects.slice(0,3),v=>`<p>${html(v.name)}</p>`):btn('Create project','project()','plain')}</section>`,
  balance:()=>`<section class="card lilac">${linkTitle('Balance wheel',3)}<div class="mini">${wheel(true)}<div>${wheelSummary()}</div></div></section>`,
  report:()=>statsCard()
 }
 const keys=order().filter(k=>visible(k)&&!(resting()&&k==='goals')&&!(rest&&['progress','projects','habits','balance'].includes(k)))
 const first=[],second=[]
 keys.forEach((k,i)=>{
 const block=`<div class="widget" data-block="${k}" style="order:${i}">${views[k]()}</div>`
 if(db.order?.length?i%2===0:['plans','progress','notes','report'].includes(k))first.push(block)
 else second.push(block)
 })
 return `<div class="homeTools">${btn(ic('layout',16)+'My orbit','customize()','plain')}${btn(ic('stats',17)+reportTitles[period],'report(period,day)','plain')}</div>${weeklyNotice()}${!visible('plans')?btn(ic('plan',16)+'Show plans','revealPlans()','plain'):''}
 ${rest?relaxCard():''}<div class="grid dashboard ${!first.length||!second.length?'single':''}">${arr([first,second],a=>a.length?`<div class="stack">${a.join('')}</div>`:'')}</div>`
}
function relaxCard(){
 return `<section class="card restbox"><h2>A week without goals</h2><p>Your plans are safe. Sleep in, go for a short walk or enjoy some quiet time.</p>${btn('Change mode','chooseMode()','pill')}</section>`
}
function chooseMode(){show('Weekly mode',`<div class="pick">${arr(modes,(m,i)=>btn(m,`setMode(${i});submitSheet()`,i===db.weeks[mon(day)]?.mode?'selected':''))}</div>`)}
function dialCard(home=false){
 const mode=db.weeks[mon(day)]?.mode||0
 return `<section class="card dialCard">${home?linkTitle('My energy',2):'<h2>Weekly mode</h2>'}${compassDial(mode)}
 <h3 id="modeName">${modes[mode]}</h3><p id="modeDesc">${descs[mode]}</p>
 ${home?'':'<small>Drag the needle or tap a sector</small>'}
 ${home?btn(db.weeks[mon(day)]?.review?'My answers':'Review week',db.weeks[mon(day)]?.review?'weekResult(day)':'reflection()','pill'):''}</section>`
}
function setMode(i,turn){
 const old=document.querySelector('.needle'),pos=old?.getBoundingClientRect()
 const before=document.querySelector('.compass')?.getBoundingClientRect().top
 const a=turn??+(old?.dataset.turn||0)
 const w=db.weeks[mon(day)]??={};w.mode=i;save()
 render()
 const needle=document.querySelector('.needle')
 if(needle&&pos){
 const end=a+((i-a)%4+6)%4-2
 if(!still())needle.animate([{transform:'rotate('+a*90+'deg)'},{transform:'rotate('+end*90+'deg)'}],{duration:420,easing:'cubic-bezier(.27,.75,.3,1.22)'})
 window.scrollBy(0,document.querySelector('.compass').getBoundingClientRect().top-before)
 }
}
function bindDial(){
 const needle=document.querySelector('.needle')
 if(!needle)return
 const svg=needle.ownerSVGElement
 let start=null
 function pt(e){const b=svg.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;return {angle:Math.atan2(x,-y)*2/Math.PI,r:Math.hypot(x,y)}}
 needle.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 e.preventDefault()
 const t=pt(e),n=+needle.dataset.turn
 start={id:e.pointerId,x:e.clientX,y:e.clientY,flip:t.r>16&&Math.cos((t.angle-n)*Math.PI/2)<0?2:0,turn:n}
 needle.setPointerCapture(e.pointerId)
 needle.getAnimations().forEach(a=>a.cancel())
 needle.style.transition='none'
 }
 needle.onpointermove=e=>{
 if(!start||start.id!==e.pointerId||pt(e).r<12)return
 start.turn=pt(e).angle+start.flip
 needle.style.transform='rotate('+start.turn*90+'deg)'
 const i=(Math.round(start.turn)+8)%4
 document.querySelectorAll('.modeArc').forEach((a,k)=>a.setAttribute('aria-pressed',String(k===i)))
 $('modeName').textContent=modes[i];$('modeDesc').textContent=descs[i]
 }
 needle.onpointercancel=()=>{if(start){start=null;render()}}
 needle.onpointerup=e=>{
 if(!start||start.id!==e.pointerId)return
 const t=start;start=null
 if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<5)return render()
 setMode((Math.round(t.turn)+8)%4,t.turn)
 }
}
function resource(){
 const w=db.weeks[mon(day)]||{}
 return `<div class="grid resourceGrid"><div class="stack">${journal(db.days[day]||{})}${dynamics()}</div>
 <aside class="stack">${dialCard()}
 <section class="card reflect"><h2>Weekly review</h2><p>${range(day)}</p>${summaryStats(collect(0,day))}
 ${btn(w.review?'View results':'Review week',w.review?'weekResult(day)':'reflection()','primary wide')}
 ${w.review?btn('Edit answers','reflection()','plain'):''}
 ${guide.stats(mon(day)>mon(today())?today():day)}
 ${arr([0,1,2],i=>w['q'+i]?`<p>${html(w['q'+i])}</p>`:'')}</section>
 ${resting()?relaxCard():`<section class="card">${section('Weekly priorities',1,db.tasks.filter(t=>t.kind===1&&matches(t,day)))}</section>`}</aside></div>`
}

// Weekly reflection
const gains=['Sleep and rest','Exercise','Loved ones','Social time','Work','Personal projects','New experiences','Time alone']
const drains=['Lack of sleep','Overload','Too many decisions','Rushing','Worries','Conflict','Housework','Long journeys']
const wishes=['Catch up on sleep','Clear my head','Finish a task','Try something new','Time with loved ones','A change of scene']
const fields={feel:['Drained','Tense','Peace','Energized'],after:['Heavy','Chaotic','Neutral','Pleasant','Uplifting'],pace:['Slow','Steady','Busy','At my limit'],actual:[...modes,'A mix of everything'],plus:gains,minus:drains,outcome:['Done','Partly','Postponed','Plans changed'],want:wishes}
const prompts=['How am I now?','How was my week?','What did I gain?','What comes next?']
let draft={},reviewDay,step
function dailyEnergy(r){
 return `<div class="numbers">${arr(seq(10),n=>`<label><input type="radio" name="v0" value="${n+1}" ${r.v?.[0]===n+1?'checked':''}><span>${n+1}</span></label>`)}</div>
 <div class="row"><small>Almost none</small><small>Full of energy</small></div>${btn('Not rated',"modal.querySelectorAll('[name=v0]').forEach(x=>x.checked=false)",'plain clearRate')}`
}
function reflection(s=day){
 if(mon(s)>today())return show('Weekly review','<p>This week has not started yet.</p>')
 reviewDay=mon(s)
 draft=structuredClone(db.weeks[reviewDay]?.review||{})
 reviewStep(0)
}
function answers(k,question,multi=false,limits=null){
 const values=limits?seq(10).map(i=>i+1):fields[k]
 return `<div class="question"><h3>${question}</h3><div class="${limits?'numbers':'pick'}">${arr(values,(t,i)=>{
 const j=limits?i+1:i,active=multi?draft[k]?.includes(j):draft[k]===j
 return btn(t,`answer(this,'${k}',${j},${multi})`,active?'selected':'',`aria-pressed="${!!active}"`)
 })}</div>${limits?`<div class="row"><small>${limits[0]}</small><small>${limits[1]}</small></div>`:''}</div>`
}
function answer(b,k,j,multi){
 const a=draft[k]
 if(multi)draft[k]=a?.includes(j)?a.filter(x=>x!==j):[...(a||[]),j]
 else draft[k]=a===j?null:j
 for(const x of b.parentNode.children){
 const on=x===b?!x.classList.contains('selected'):multi&&x.classList.contains('selected')
 x.classList.toggle('selected',on);x.setAttribute('aria-pressed',String(on))
 }
 const next=$('nextReview')
 if(k==='energy')next.disabled=!draft.energy
 if(k==='plus'||k==='minus')guide.refresh(k)
}
const memo=(k,label)=>`<label>${label}<textarea maxlength="1500" oninput="draft.${k}=this.value">${html(draft[k])}</textarea></label>`
function reviewStep(i){
 step=i
 const rest=resting(reviewDay)
 const pages=[
 guide.feedback()+answers('energy','How much energy do I have right now?',false,['Almost none','Full of energy'])+
 answers('feel','How do I feel?')+answers('after','How did the week leave me feeling?'),
 answers('pace','What was my pace this week?')+`<p>Weekly mode · ${modes[db.weeks[reviewDay]?.mode||0]}</p>`+
 answers('actual','Which modes actually shaped my week?',true)+
 '<p>You can select several options.</p>'+answers('plus','What gave me energy?',true)+guide.extra('plus')+
 answers('minus','What drained my energy?',true)+guide.extra('minus'),
 (rest?'':memo('wins','What went well this week?'))+
 (rest?'':answers('outcome','What went as planned?'))+
 answers('satisfaction','How satisfied am I with my week?',false,['Not at all','Very'])+
 (rest?'':answers('progress','How much progress did I make towards my goals?',false,['None','Strongly']))+
 memo('memory','What do I want to remember?')+`<details><summary>More about this week</summary>${memo('more','What mattered most?')}${memo('support','What helped me cope?')}</details>`,
 answers('want','What do I want most right now?',true)+memo('change','What would I change next week?')+
 `<div class="dream"><h3>If I had nothing to prove, how would I spend next week?</h3><p>It is fine to just think about it.</p><details ${draft.dream?'open':''}><summary>Write a thought</summary>${memo('dream','')}</details></div>`]
 show(prompts[i],`<div class="stepInfo"><div class="row"><small>${range(reviewDay)}</small><small>${i+1} of 4</small></div><i style="--width:${25*(i+1)}%"></i></div>
 ${pages[i]}<div class="flowBtns">${i?btn('Back',`reviewStep(${i-1})`,'pill'):''}${btn(i===3?'View results':'Next',i===3?'finishReview()':`reviewStep(${i+1})`,'primary',`id="nextReview" ${!i&&!draft.energy?'disabled':''}`)}</div>`)
}
function finishReview(){
 if(!draft.energy)return reviewStep(0)
 const w=db.weeks[reviewDay]??={}
 guide.finalize()
 w.review={...draft,date:draft.date||(today()<add(reviewDay,6)?today():add(reviewDay,6)),planned:draft.planned??w.mode??0}
 save();render();weekResult(reviewDay)
}
const refuel=[
 'Leave half an hour after dinner free of chores and screens',
 'Take a short walk at your own pace after work',
 'Over dinner, invite someone close to spend an evening together',
 'At lunch, call someone you feel comfortable talking to',
 'Start the workday with the part of your job you enjoy',
 'Spend fifteen minutes on your own project after breakfast',
 'Visit a new place on the way home',
 'Spend ten minutes alone after lunch'
]
const ease=[
 'An hour before bed, leave unfinished tasks for the morning',
 'If a new task comes up, decide what can wait first',
 'Set a default for one decision you make often',
 'When booking a meeting, leave ten minutes free afterwards',
 'If your thoughts keep circling, write down what you can address today and what can wait',
 'If a conversation gets heated, suggest a break and agree when to resume',
 'Share one household chore with someone after dinner',
 'Before leaving, check which trips you can combine'
]
function direction(c){
 const r=c.reviews[0],has=(key,i)=>!!r[key]?.includes(i)
 const depleted=r.energy<=3||r.feel===0
 const strain=r.pace===3||r.feel===1||r.after===0||has('minus',1)||has('actual',2)
 const quiet=has('want',0)||has('want',1)
 const fresh=has('want',3)||has('want',5)
 const low=depleted||r.energy<=5||strain&&quiet||has('minus',0)&&has('want',0)
 const mode=depleted&&(strain||r.energy<=2)?2:low||resting(c.a)&&r.energy<7?3:r.energy>=7&&fresh&&!strain&&!quiet?1:0
 let note=mode===2?'There is no need to catch up right now. Leave a little space in the week with nothing to fill it.':
 depleted?'Your energy is low. Make room for yourself first.':
 !resting(c.a)&&r.progress>=7&&(r.energy<=5||strain)?'You made progress, but that pace may be demanding. Try leaving one evening free.':
 has('minus',0)&&has('want',0)?'It sounds like you could use more sleep. What usually pushes bedtime back.':
 has('plus',4)&&has('minus',2)?'Work gives you energy, yet many decisions wear you out. Which small choice could you make once for the whole week?':
 has('plus',2)&&has('minus',5)?'People close to you give you energy, though conflict can be tiring. Try spending time together without taking on difficult topics.':
 strain&&r.energy>=7?'You still have energy after a demanding week. Try keeping some in reserve with breaks between tasks.':
 low?'It may help to slow down a little. Which optional task could you swap for a break?':
 quiet?'Even with energy to spare, you may want quiet. Try keeping one evening free of commitments.':
 mode===1?'You have energy and curiosity. Try one small change in your usual day.':
 r.satisfaction<=4&&r.satisfaction?'It sounds like the week fell short. What could you do simply for pleasure?':
 !resting(c.a)&&r.progress&&r.progress<=4&&has('want',2)?'You want to finish something. Choose one small result you can see within a day.':
 r.satisfaction>=8?'You enjoyed the week. What would you like to repeat while there is room on your calendar?':
 'Try keeping your usual pace and notice what leaves you with energy in the evening.'
 return {mode,note,ideas:guide.recommend(c,mode)}
}
function weekResult(s){
 const {c,tip,next}=guide.start(s),r=c.reviews[0]
 if(!r)return reflection(s)
 const {mode,note}=tip,planned=db.weeks[next]?.mode
 const stats=[[r.energy,'Energy'],[r.satisfaction,'Week rating'],[!resting(s)&&r.progress,'Progress']].filter(x=>x[0])
 show('Weekly review',`<small>${range(c.a)}</small>
 <div class="summaryStats reviewScores" style="grid-template-columns:repeat(${stats.length},1fr)">${arr(stats,([v,k])=>`<div><b>${v}/10</b><small>${k}</small></div>`)}</div>
 <section class="dream guidance"><small>${range(next)}</small><h2>${modes[mode]}</h2><p>${note}</p>
 </section>
 ${guide.panel()}
 ${guide.stats(c.a)}
 ${planned!=null?`<p>Already selected · ${modes[planned]}</p>`:''}
 <details><summary>What gave and drained energy</summary>${arr([c.plus,c.minus],(list,j)=>`<h3>${j?'Drains':'Sources'}</h3><p>${list.map(x=>html(x.v)).join(' · ')||'No entries'}</p>`)}</details>
 <div class="row">${btn('Edit answers',`reflection('${c.a}')`,'plain')}${btn('Statistics and PDF',`report(0,'${c.a}')`,'plain')}</div>
 <div class="flowBtns">${btn('Review next week’s plan','guide.plan()','primary')}</div>`)
}
function planNext(s){guide.plan(s)}

// Reports are computed locally. Each check-in and each review contributes at most one mention per factor.
function bounds(kind,s){
 if(kind===0)return [mon(s),add(mon(s),6)]
 if(kind===1)return [moveMonth(s,0),add(moveMonth(s,1),-1)]
 return [year(s)+'-01-01',year(s)+'-12-31']
}
function collect(kind,s){
 const [a,b]=bounds(kind,s),inside=x=>x>=a&&x<=b
 const dates=Object.keys(db.days).filter(x=>inside(x)&&x<=today()).sort()
 const days=dates.map(x=>db.days[x]).filter(r=>r.v?.some(Boolean)||r.mood!=null||r.gain||r.loss)
 const reviews=Object.entries(db.weeks).filter(([x,w])=>w.review&&(kind===0?x===a:inside(w.review.date||add(x,6)))).sort(([x],[y])=>x.localeCompare(y)).map(([x,w])=>w.review)
 const tasks=db.tasks.filter(t=>!t.demo&&t.kind<=kind+1&&inside(t.date))
 const marks=db.habits.map(h=>sum(Object.entries(h.marks).filter(([x])=>inside(x)&&x<=today()).map(([,v])=>habitValue(v))))
 const averages=metric.map((_,i)=>mean(days.map(r=>r.v?.[i]).filter(Boolean)))
 const energy=days.map(r=>r.v?.[0]).filter(Boolean)
 const factors=(k,extra,daily)=>{
 const m=new Map()
 function addEntry(items){
 const seen=new Set()
 for(const x of items){
 const v=String(x??'').trim(),key=v?.toLocaleLowerCase()
 if(!key||seen.has(key))continue
 seen.add(key)
 const item=m.get(key)||{v,n:0};item.n++;m.set(key,item)
 }}
 reviews.forEach(r=>addEntry([...(r[k]||[]).map(i=>fields[k][i]),r[extra]]))
 days.forEach(r=>addEntry([r[daily]]))
 return [...m.values()].sort((x,y)=>y.n-x.n)
 }
 const plus=factors('plus','extraPlus','gain'),minus=factors('minus','extraMinus','loss')
 const title=kind===2?year(s):kind===1?md(s)+' '+year(s):fmt(a)+(year(a)!==year(b)?' '+year(a):'')+' — '+fmt(b)+' '+year(b)
 const habitsCount=sum(marks),done=tasks.filter(t=>t.done).length
 const any=!!(days.length||reviews.length||tasks.length||habitsCount||(kind&&Object.keys(db.wheel).some(m=>m>=month(a)&&m<=month(b)&&db.wheel[m].some(Boolean))))
 return {kind,s,a,b,title,any,marks,habitsCount,done,tasks,days,reviews,energy,averages,plus,minus}
}
function summaryStats(c){
 const v=c.reviews.at(-1)
 return `<div class="summaryStats">${arr([[c.energy.length?c.averages[0]+'/10':'No ratings','Average energy'],[c.kind===0&&v?v.energy+'/10':c.reviews.length,c.kind===0&&v?'Energy at review':'Reviews'],[c.days.length,'Days logged']],([n,k])=>`<div><b>${n}</b><small>${k}</small></div>`)}</div>`
}
function statsCard(){
 const c=collect(period,day)
 return `<section class="card">${btn(reportTitles[period]+ic('next'),`report(${period},day)`,'linkTitle')}<p>${c.title}</p>${summaryStats(c)}</section>`
}
function weeklyNotice(){
 const s=mon(today()),prev=add(s,-7)
 if(db.auto===false||db.seen===s||mon(day)!==s||period!==0||resting())return ''
 const c=collect(0,prev)
 if(!c.any)return ''
 return `<div class="card notice row"><div>${btn(ic('stats')+'Last week · '+range(prev),'seeLast()','plain')}<small>${c.energy.length?'Energy · '+c.averages[0]+' / 10':'View results'}</small></div>${ib('close','seen()','Close')}</div>`
}
function seen(){db.seen=mon(today());save();render()}
function seeLast(){seen();report(0,add(mon(today()),-7))}
const advice=['Keep an evening free of late tasks to make more time for sleep.','Leave an opening in your schedule and move one optional task.','Choose a simple default for decisions you make often.','Try leaving a break between meetings.','Write down a worry and pick one part you can influence.','Pause before a difficult conversation.','Try sharing one household chore.','Combine trips where possible and leave room for rest.']
function insights(c){
 if(c.kind===0&&c.reviews.length){
 const t=direction(c)
 return [modes[t.mode],t.note,...(t.mode===2?[]:t.ideas.map(x=>x.text))].filter(Boolean)
 }
 const p=c.plus[0]?.v,d=c.minus[0]?.v,r=c.reviews.at(-1)
 const out=[]
 if(c.kind===0&&resting(c.a))out.push('Take a week off from goals. Choose what helps you rest.')
 else if(d)out.push(advice[drains.indexOf(d)]||`See if you can ease the strain of “${d}”.`)
 if(p)out.push(`Source of energy — “${p}”. Consider making time for it next week.`)
 if(r?.want?.length)out.push('What I want most — '+r.want.map(i=>wishes[i]).join(', ')+'.')
 if(!out.length&&(c.energy.length||r))out.push('Log what gives you energy and what drains it to spot patterns.')
 return out
}
function reportRows(c){
 const rows=[],put=(title,lines)=>{lines=lines.filter(Boolean);if(lines.length)rows.push({title,lines})}
 const rest=c.kind===0&&resting(c.a)
 const factors=xs=>xs.map(e=>e.v+(e.n>1?'  × '+e.n:''))
 const r=c.reviews[0]
 if(!c.any)put('No entries for this period',['Log a check-in, mark a habit or review the week.'])
 if(c.kind===0&&r){
 put('How was my week',[r.feel!=null&&fields.feel[r.feel],r.after!=null&&'Impression · '+fields.after[r.after],r.pace!=null&&'Pace · '+fields.pace[r.pace],
 'Weekly mode · '+modes[r.planned],r.actual?.length&&'Actual modes · '+r.actual.map(i=>fields.actual[i]).join(', '),
 !rest&&r.outcome!=null&&fields.outcome[r.outcome],r.satisfaction&&'Satisfaction · '+r.satisfaction+'/10',!rest&&r.progress&&'Goal progress · '+r.progress+'/10'])
 }else if(c.reviews.length){
 put('Review averages',arrList(['energy','satisfaction','progress'],['Energy','Satisfaction','Goal progress'],c.reviews))
 }
 put('What gave me energy',factors(c.plus))
 put('What drained my energy',factors(c.minus))
 put('Where to focus',insights(c))
 if(c.kind===0&&r)put('My thoughts',[r.wins,r.memory,r.more,r.support,r.change,r.dream])
 put('Daily journal',metric.map((m,i)=>c.averages[i]!=='—'&&m+' · '+c.averages[i]+'/10'))
 put('Mood',moods.map((m,i)=>{const n=c.days.filter(d=>d.mood===i).length;return n&&m+' · '+n}))
 if(!rest){
 const projectRows=db.projects.map(p=>{const t=c.tasks.filter(t=>t.proj===p.id);return t.length&&p.name+' · '+t.filter(x=>x.done).length+' / '+t.length})
 if(c.tasks.length)put('Plans',['Done · '+c.done+' / '+c.tasks.length,...projectRows])

 }
 if(c.habitsCount){
 const ranked=db.habits.map((h,i)=>({h,n:c.marks[i]})).sort((a,b)=>b.n-a.n)
 const favorites=habitFavorites(ranked)
 put('Habits',['Total entries · '+c.habitsCount,...(favorites.length?['Favorite habit · '+favorites.map(x=>habitName(x.h)).join(', ')]:[]),...ranked.map(x=>x.n&&habitName(x.h)+' · '+x.n)])
 put('Habits by life area',habitAreas(c.marks,c.b).filter(x=>x.configured||x.n).map(x=>x.name+' · '+x.n))
 }
 const wheels=Object.keys(db.wheel).filter(m=>m>=month(c.a)&&m<=month(c.b)&&c.kind!==0)
 if(wheels.length)put('Balance wheel',areas.map((x,i)=>{const a=wheels.map(m=>db.wheel[m][i]).filter(Boolean);return a.length&&x+' · '+mean(a)+'/10'}))
 return rows
}
function arrList(keys,names,list){return keys.map((k,i)=>{const v=list.map(r=>r[k]).filter(Boolean);return v.length&&names[i]+' · '+mean(v)+'/10'})}
let current
function moveReport(n){
 const {kind,s}=current
 report(kind,kind?moveMonth(s,kind===1?n:12*n):add(s,7*n))
}
function report(k,s){
 const c=current=collect(k,s)
 const rows=reportRows(c)
 show(reportTitles[k],`${segments(periods,k,i=>`report(${i},current.s)`)}
 <div class="row periodRow">${ib('prev','moveReport(-1)','Previous period')}<h3>${c.title}</h3>${ib('next','moveReport(1)','Next')}</div>
 ${summaryStats(c)}${energyChart(c)}
 ${guide.stats(c.b>today()?today():c.b)}
 ${k===0&&c.a<=today()?`<div class="pick">${btn(c.reviews.length?'Weekly review':'Review week',c.reviews.length?'weekResult(current.a)':'reflection(current.a)','pill')}${btn('Plan next week','planNext(current.a)','pill')}</div>`:''}
 ${arr(rows,({title,lines})=>`<section class="reportBlock ${title==='Where to focus'?'dream':''}"><h3>${title}</h3>${arr(lines,t=>`<p>${html(t)}</p>`)}</section>`)}
 <small>Daily averages use rated days only. Counts show mentions in daily entries and weekly reviews. Sample tasks are excluded.</small>
 <div class="flowBtns">${btn('Preview PDF','previewReport(current)','primary')}</div>`)
}

// Local A4 export with embedded page images, including multilingual personal notes.
function reportPages(c){
 const canvas=document.createElement('canvas'),pages=[]
 canvas.width=1240;canvas.height=1754
 const g=canvas.getContext('2d')
 let y
 const font=(size,bold=false)=>g.font=(bold?'bold ':'')+size+'px Arial, sans-serif'
 const draw=(text,x,top,color='#171721')=>{g.fillStyle=color;g.fillText(String(text),x,top)}
 function start(){
 g.fillStyle='white';g.fillRect(0,0,1240,1754)
 const grad=g.createLinearGradient(0,0,1240,240)
 grad.addColorStop(0,'#e1e9ff');grad.addColorStop(1,'#eee5f5');g.fillStyle=grad;g.fillRect(0,0,1240,232)
 g.strokeStyle='#696b85';g.lineWidth=2
 for(let i=0;i<3;i++){g.beginPath();g.ellipse(1030,106,134-i*23,48,-.41+i*.44,0,Math.PI*2);g.stroke()}
 font(55,true);draw('Orbita',78,100);font(33);draw(c.title,80,172)
 font(23);draw('Statistics  /  '+periods[c.kind],80,1690,'#55576a');draw(pages.length+1,1110,1690)
 y=300
 }
 function finish(){pages.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.92).split(',')[1]),x=>x.charCodeAt(0)))}
 function room(n){if(y+n>1630){finish();start()}}
 function print(t,title=false){
 const size=title?35:29
 if(title){room(126);y+=32}
 font(size,title)
 const line=v=>{room(size+13);font(size,title);draw(v,80,y,title?'#202337':'#36394e');y+=size+13}
 for(const p of String(t).split('\n')){
 let s=''
 for(const w of p.split(' ')){
 if(s&&g.measureText(s+' '+w).width>1070){line(s);s=''}
 if(s)s+=' '
 for(const l of w){if(g.measureText(s+l).width>1070){line(s);s=''}s+=l}
 }
 line(s)
 }
 }
 start()
 print('Days logged · '+c.days.length+'       Reviews · '+c.reviews.length)
 if(c.kind===0&&c.reviews.length)print('Energy at review · '+c.reviews[0].energy+'/10')
 if(c.energy.length){print('Daily energy log',true);print(series(c).filter(b=>b.value).map(b=>b.label+'  '+b.value).join('     ·     '))}
 for(const r of reportRows(c)){print(r.title,true);for(const l of r.lines)print(l)}
 print('How this was calculated',true)
 print('Daily averages use rated days only. Counts show mentions in daily entries and weekly reviews. Sample tasks are excluded.')
 finish()
 return pages
}
function pdfBlob(images){
 const parts=[],offsets=[0]
 let n=0
 function put(s){parts.push(s);n+=s.length}
 function obj(s){offsets.push(n);put((offsets.length-1)+' 0 obj\n'+s+'\nendobj\n')}
 put('%PDF-1.4\n')
 obj('<< /Type /Catalog /Pages 2 0 R >>')
 obj('<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>')
 images.forEach((image,i)=>{
 const j=3+3*i
 obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im '+(j+2)+' 0 R >> >> /Contents '+(j+1)+' 0 R >>')
 const cmd='q 595 0 0 842 0 0 cm /Im Do Q'
 obj('<< /Length '+cmd.length+' >>\nstream\n'+cmd+'\nendstream')
 offsets.push(n);put((j+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.length+' >>\nstream\n')
 put(image);put('\nendstream\nendobj\n')
 })
 const start=n
 put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 offsets.slice(1).forEach(o=>put(String(o).padStart(10,'0')+' 00000 n \n'))
 put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF')
 return new Blob(parts,{type:'application/pdf'})
}

function series(c){
 const from=c.a
 const bins=c.kind===0?seq(7).map(i=>[add(from,i),weekdays[i]]):c.kind===1?seq(Math.ceil(D(c.b).getDate()/7)).map(i=>[add(from,i*7),String(1+i*7)+'–'+Math.min(7+i*7,D(c.b).getDate())]):seq(12).map(i=>[moveMonth(from,i),shortMonth(moveMonth(from,i))])
 return bins.map(([s,label],j)=>{
 const end=bins[j+1]?.[0]||add(c.b,1)
 const values=Object.keys(db.days).filter(x=>x>=s&&x<end&&x<=today()).map(x=>db.days[x].v?.[0]).filter(Boolean)
 return {label,value:values.length?mean(values):null}
 })
}
function energyChart(c){
 if(!c.energy.length)return ''
 const bars=series(c)
 return `<div class="dream chartBox"><h3>Daily energy log</h3><div class="chartBars">${arr(bars,b=>`<div><b>${b.value??'·'}</b><i style="height:${(b.value||0)*6}px"></i><small>${b.label}</small></div>`)}</div></div>`
}
function validateExtra(d){
 if(!validActivity(d)||!guide.valid(d))return false
 if(d.hidden!=null&&!Array.isArray(d.hidden)||d.order!=null&&!Array.isArray(d.order))return false
 for(const w of Object.values(d.weeks)){
 if(w.mode!=null&&!modes[w.mode])return false
 const r=w.review
 if(!r)continue
 if(!Number.isInteger(r.energy)||r.energy<1||r.energy>10)return false
 for(const k of ['actual','want','plus','minus'])if(r[k]!=null&&(!Array.isArray(r[k])||r[k].some(i=>!Number.isInteger(i)||!fields[k][i])))return false
 }
 return true
}


// Preserve native scrolling on the list. A press on a handle starts immediately.
function moveByKey(e,i){
 if(!['ArrowUp','ArrowDown'].includes(e.key))return
 e.preventDefault()
 const d=e.key==='ArrowUp'?-1:1
 if(!order()[i+d])return
 layoutChange(i,d)
 modal.querySelectorAll('.grip')[i+d].focus()
}
function bindSort(list){
 let pending,active,frame,timer
 function cancelPress(){clearTimeout(timer);pending=null}
 function begin(row,y,id){
 cancelPress()
 const box=row.getBoundingClientRect()
 const ghost=row.cloneNode(true)
 ghost.setAttribute('aria-hidden','true')
 ghost.inert=true
 ghost.classList.add('floatingRow')
 Object.assign(ghost.style,{width:box.width+'px',height:box.height+'px',left:box.left+'px',top:box.top+'px'})
 modal.appendChild(ghost)
 row.classList.add('sorting')
 list.classList.add('reordering')
 active={row,ghost,id,y,offset:y-box.top,initial:box.top}
 frame=requestAnimationFrame(track)
 }
 function track(){
 if(!active)return
 if(!modal.open||!list.isConnected){finish(false);return}
 const {row,ghost,y,offset,initial}=active
 const box=modal.getBoundingClientRect(),top=box.top+80,bottom=box.bottom-78
 const speed=y<top+40?-Math.min(14,(top+40-y)/4):y>bottom-40?Math.min(14,(y-bottom+40)/4):0
 if(speed)modal.scrollTop+=speed
 const targetY=Math.min(bottom,Math.max(top,y))
 ghost.style.transform='translateY('+(targetY-offset-initial)+'px) scale(1.015)'
 const prev=row.previousElementSibling,next=row.nextElementSibling
 const mid=el=>{const b=el.getBoundingClientRect();return b.top+b.height/2}
 if(prev&&targetY<mid(prev))list.insertBefore(row,prev)
 else if(next&&targetY>mid(next))list.insertBefore(next,row)
 frame=requestAnimationFrame(track)
 }
 function finish(keep){
 cancelPress()
 if(!active)return
 cancelAnimationFrame(frame)
 const {ghost,row}=active
 active=null;ghost.remove();row.classList.remove('sorting');list.classList.remove('reordering')
 if(keep){
 const keys=Array.from(list.children,r=>r.dataset.key)
 if(order().join()!==keys.join()){db.order=keys;save();render()}
 }
 if(list.isConnected&&modal.open)customize()
 }
 list.onpointerdown=e=>{
 if(active||!e.isPrimary||e.button!==0||e.target.closest('input'))return
 const row=e.target.closest('[data-key]')
 if(!row)return
 if(e.pointerType==='touch'&&!e.target.closest('.grip')){
 pending={row,y:e.clientY}
 timer=setTimeout(()=>{if(pending&&modal.open&&list.isConnected)begin(row,e.clientY,null)},260)
 return
 }
 e.preventDefault()
 list.setPointerCapture(e.pointerId)
 begin(row,e.clientY,e.pointerId)
 }
 list.onpointermove=e=>{if(active?.id===e.pointerId)active.y=e.clientY}
 list.onpointerup=e=>{if(active?.id===e.pointerId)finish(true)}
 list.onpointercancel=e=>{if(active?.id===e.pointerId)finish(false)}
 list.onlostpointercapture=list.onpointercancel
 list.addEventListener('touchmove',e=>{
 if(e.touches.length!==1){finish(false);return}
 const y=e.touches[0].clientY
 if(pending&&Math.abs(y-pending.y)>6)cancelPress()
 if(active){if(e.cancelable)e.preventDefault();active.y=y}
 },{passive:false})
 list.ontouchend=()=>{cancelPress();if(active?.id===null)finish(true)}
 list.ontouchcancel=()=>{cancelPress();if(active?.id===null)finish(false)}
 list.oncontextmenu=e=>e.preventDefault()
}
function previewReport(c){
 const pages=reportPages(c)
 const file=new File([pdfBlob(pages)],'Orbita-'+c.a+'_'+c.b+'.pdf',{type:'application/pdf'})
 const url=URL.createObjectURL(file)
 let share=false
 try{share=!!navigator.share&&navigator.canShare({files:[file]})}catch{}
 show('Report PDF',`<div class="pdfTop">${btn('Statistics','report(current.kind,current.s)','pill')}<small>${c.title}</small></div>
 <div class="pdfSheets">${arr(pages,(_,i)=>`<img alt="Page ${i+1}">`)}</div>
 <div class="pdfActions"><small id="pdfHint" role="status">${share?'To save on your phone, tap “Share” and choose “Save to Files”.':'If you cannot download, open the file in a browser or print to PDF.'}</small>
 <div class="pdfLine"><a download="${file.name}" href="${url}" class="primary">Download PDF</a>${share?btn('Share','', 'pill','id="sendFile"'):''}</div>
 <div class="pdfLine"><a class="plain" href="${url}" target="_blank" rel="noopener">Open file</a>${btn('Print','window.print()','plain')}</div></div>`)
 const pane=modal.querySelector('.pdfSheets'),urls=[url]
 pane.querySelectorAll('img').forEach((img,i)=>{
 const u=URL.createObjectURL(new Blob([pages[i]],{type:'image/jpeg'}))
 img.src=u;urls.push(u)
 img.onclick=()=>img.classList.toggle('zoomPage')
 })
 if(share)$('sendFile').onclick=async()=>{
 try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError'&&$('pdfHint'))$('pdfHint').textContent='Try opening the file in a browser or saving it from the print menu.'}
 }
 const observer=new MutationObserver(()=>{
 if(modal.open&&pane.isConnected)return
 observer.disconnect()
 setTimeout(()=>urls.forEach(u=>URL.revokeObjectURL(u)),60000)
 })
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']})
}

const stepNumber=n=>n.toLocaleString(english?'en-GB':'ru-RU')
const stepGoal=s=>db.stepGoals?.[Object.keys(db.stepGoals||{}).filter(d=>d<=s).sort().at(-1)]??10000
const stepsOn=s=>db.steps?.[s]?.count
const stepDay=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&iso(D(s))===s
const validSteps=n=>Number.isInteger(n)&&n>=0&&n<=999999
function validActivity(d){
 return Object.entries(d.steps??{}).every(([s,v])=>stepDay(s)&&validSteps(v?.count)&&['manual','csv','shortcut'].includes(v.source))&&
 Object.entries(d.stepGoals??{}).every(([s,v])=>stepDay(s)&&validSteps(v)&&v>0)
}
function stepInfo(s){
 const n=stepsOn(s),goal=stepGoal(s),ratio=(n??0)/goal
 return {n,goal,ratio,status:n==null?'No data':ratio>=1?'Goal reached':ratio>=.75?'Almost there':ratio>=.5?'At least halfway':'Under half the goal'}
}
function stepSummary(a,b){
 if(!Object.hasOwn(widgets,'activity')||!visible('activity'))return ''
 const days=Object.keys(db.steps||{}).filter(s=>s>=a&&s<=b&&s<=today())
 if(!days.length)return ''
 const avg=Math.round(sum(days.map(stepsOn))/days.length)
 const met=days.filter(s=>stepsOn(s)>=stepGoal(s)).length
 return `Daily step goal · ${stepNumber(avg)}. Days at goal · ${met} of ${days.length}.`
}
function stepRing(s,mini=false){
 const {n,ratio,goal}=stepInfo(s),pct=Math.min(ratio,1)*100
 return `<div class="stepRing ${mini?'stepMini':''}">
 <svg viewBox="0 0 300 300" aria-hidden="true">
 <defs>
 <linearGradient id="steel" x2="1" y2=".6"><stop stop-color="#484b61"/><stop offset=".18" stop-color="#fff"/><stop offset=".45" stop-color="#858aa6"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#545971"/></linearGradient>
 <radialGradient id="bead" cx=".32" cy=".24" r=".8"><stop stop-color="white"/><stop offset=".35" stop-color="#b2b6ce"/><stop offset=".7" stop-color="#28293d"/><stop offset="1" stop-color="#9096af"/></radialGradient>
 </defs>
 <circle cx="150" cy="150" r="115" fill="#ffffff85" stroke="url(#steel)" stroke-width="14"/>
 <circle cx="150" cy="150" r="115" fill="none" stroke="#edf0fa" stroke-width="11"/>
 ${pct?`<circle cx="150" cy="150" r="115" pathLength="100" fill="none" stroke="#222336" stroke-linecap="round" stroke-width="12" transform="rotate(-90 150 150)" stroke-dasharray="${pct} 100"/>`:''}
 <circle cx="150" cy="150" r="101" fill="none" stroke="#75798c" stroke-width="5" stroke-dasharray="1 6.05"/>
 <g class="stepSpin"><path d="M25 150a125 125 0 0 1 250 0" fill="none" stroke="url(#steel)"/><circle cx="25" cy="150" r="8" fill="url(#bead)"/><path d="M275 136Q275 150 287 150Q275 150 275 164Q275 150 263 150Q275 150 275 136" fill="url(#steel)" stroke="#68697e" stroke-width=".6"/></g>
 </svg>${mini?'':`<div><small>Steps</small><strong>${n==null?'—':stepNumber(n)}</strong><small>of ${stepNumber(goal)}</small></div>`}</div>`
}
function activityCard(){
 const {n,goal,status}=stepInfo(day)
 return `<section class="card activityCard">${linkTitle('Activity',6)}<div class="walkRow">${stepRing(day,true)}<div><small>${fmt(day)}</small><h3>${n==null?'Steps':stepNumber(n)} / ${stepNumber(goal)}</h3><small>${status}</small></div></div></section>`
}
function compassSteps(){
 const {n,status}=stepInfo(day),week=stepSummary(mon(day),add(mon(day),6))
 if(!week)return ''
 return btn(ic('walk')+`<span>${n==null?'Weekly activity':fmt(day)+' · '+'Steps'+' · '+stepNumber(n)}<small>${n==null?week:status}</small></span>`+ic('next'),'go(6)','stepLink')
}
function activity(){
 const {n,goal,status}=stepInfo(day),start=mon(day)
 const source={manual:'Manual',shortcut:'From phone',csv:'CSV'}[db.steps?.[day]?.source]
 return `<div class="grid"><section class="card activityCard center">
 <div class="row"><h2>${fmt(day)}</h2>${ib('gear','stepSettings()','Activity settings')}</div>
 ${stepRing(day)}<h3>${status}</h3>
 <p>${source?source+' · ':''}${n==null?'Daily goal · '+stepNumber(goal):n>=goal?'Above goal · '+stepNumber(n-goal):'Remaining · '+stepNumber(goal-n)}</p>
 ${day<=today()?btn(ic('edit',17)+(n==null?'Enter steps':'Edit steps'),'stepEdit()','primary'):'<small>This day is still ahead</small>'}
 </section><aside class="stack"><section class="card"><h2>Weekly steps</h2>
 <div class="walkWeek">${arr(weekdays,(label,i)=>{
 const s=add(start,i),v=stepInfo(s)
 return btn(`<i><em style="height:${Math.min(100,v.ratio*100)}%"></em></i>${label}<b>${D(s).getDate()}</b>${v.n!=null?'•':''}`,`setDay('${s}')`,s===day?'walkHere':'',`aria-label="${fmt(s)} · ${v.n??v.status}" aria-pressed="${s===day}"`)
 })}</div><p>${stepSummary(start,add(start,6))||'Your average for days with entries will appear here.'}</p></section>
 <section class="card">${btn(ic('gear')+'Activity settings','stepSettings()','choice')}${btn(ic('walk')+'Steps from phone','stepConnect()','choice')}${btn(ic('check')+'Paste steps','pasteWalkSteps()','choice')}</section></aside></div>`
}
function stepField(n,min){
 return `<input name="number" inputmode="numeric" type="number" min="${min}" max="999999" step="1" required value="${n??''}">`
}
function stepEdit(){
 if(day>today())return
 show('Steps · '+fmt(day),`<label>Daily total${stepField(stepsOn(day),0)}</label>${stepsOn(day)!=null?btn('Delete entry','removeSteps()','danger'):''}`,f=>storeSteps([[day,+f.get('number')]],'manual'))
}
function removeSteps(){
 show('Delete entry?',`<p>${fmt(day)} · ${stepNumber(stepsOn(day))}</p>`,()=>{delete db.steps[day];commit('Entry deleted')},'Delete')
}
function storeSteps(rows,source){
 if(!rows.length||rows.some(([s,n])=>!stepDay(s)||s>today()||!validSteps(n)))return toast('Check the date and step count')
 db.steps??={}
 for(const [s,count] of rows)db.steps[s]={count,source}
 day=rows.at(-1)[0]
 commit('Steps saved')
}
function stepSettings(){
 show('Activity settings',`<label>Daily step goal${stepField(stepGoal(today()),1)}</label><p>Your new goal applies from today.</p>${btn(ic('walk')+'Steps from phone','stepConnect()','choice')}`,f=>{
 const n=+f.get('number')
 if(validSteps(n)&&n>0){db.stepGoals??={};db.stepGoals[today()]=n;commit('Goal saved')}
 })
}
const walkURL=()=>location.origin+location.pathname+'#steps='
async function copyWalkURL(){
 try{await navigator.clipboard.writeText(walkURL());$('walkCopy').textContent='Copied'}
 catch{$('walkAddress').select();$('walkCopy').textContent='Copy the selected address'}
}
function decodeWalkSteps(text){
 try{
 const u=new URL(String(text).trim())
 if(u.origin!==location.origin||u.pathname!==location.pathname||u.search||!/^#steps=\d{1,6}$/.test(u.hash))return null
 const n=Number(u.hash.slice(7))
 return validSteps(n)?n:null
 }catch{return null}
}
function confirmWalkSteps(n){
 const s=today(),old=stepsOn(s)
 show('Steps from phone',`<p>${fmt(s)}</p><h2>Steps · ${stepNumber(n)}</h2>${old!=null?`<p>Replace current entry · ${stepNumber(old)}?</p>`:''}<small>Only save a fresh total for today.</small>`,()=>storeSteps([[s,n]],'shortcut'))
}
function pasteWalkForm(){
 show('Paste steps',`<p>Run the shortcut Orbita and return here. Paste the copied address.</p><label>Address<input name="stepLink" type="text" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://…/#steps=1234"></label><p role="alert" id="pasteWalkError"></p>`,f=>{
 const n=decodeWalkSteps(f.get('stepLink'))
 if(n==null){$('pasteWalkError').textContent='No step count found. Run the shortcut again.';return}
 confirmWalkSteps(n)
 },'Continue')
}
async function pasteWalkSteps(){
 try{
 if(!navigator.clipboard?.readText)return pasteWalkForm()
 const n=decodeWalkSteps(await navigator.clipboard.readText())
 if(n==null)return pasteWalkForm()
 confirmWalkSteps(n)
 }catch{pasteWalkForm()}
}
function stepConnect(){
 show('Steps from phone',`<p>For the home screen app, use the clipboard so steps are saved in your planner.</p>
 <details open><summary>iPhone · Apple Health</summary>
 <p><a class="choice" href="shortcuts://run-shortcut?name=Orbita">Run shortcut Orbita</a></p>
 ${btn(ic('check')+'Paste steps','pasteWalkSteps()','primary wide')}
 <small>After running, return to Orbita and tap “Paste steps”.</small>
 <details><summary>Set up shortcut</summary>
 <ol class="walkGuide">
 <li>In Shortcuts, create a shortcut named Orbita. Add “Find Health Samples”. Choose today's steps, group by day and allow read access. If you have a watch, choose a single source to avoid duplicates.</li>
 <li>Add “Get Details of Health Samples” and choose “Value”.</li>
 <li>Add a “Text” action. Paste the address below and insert the variable “Value”.</li>
 <li>The last action is “Copy to Clipboard”. If you already have “Open URL”, remove it. Run the shortcut, return to Orbita and tap “Paste steps”.</li>
 </ol>
 <input id="walkAddress" readonly aria-label="Address" value="${html(walkURL())}" onclick="this.select()">
 <button class="pill" type="button" id="walkCopy" onclick="copyWalkURL()">Copy address</button>
 <small>The previous open-link option remains available in a regular browser.</small>
 </details></details>
 <details><summary>Android · Health Connect</summary>
 <p>In an app with access to Health Connect, such as Health.md, export daily step totals to CSV. You can select multiple files.</p>
 <p>You can also use a table with two columns · Date,Steps<br>2026-01-01,7500</p>
 <label class="choice file">Choose CSV<input type="file" multiple accept=".csv,text/csv" onchange="readStepFiles(this.files)"></label>
 <p role="alert" id="stepError"></p>
 </details>
 <small>The site has no direct access to health data. Records stay in this planner.</small>`)
}
function receiveSteps(){
 if(!location.hash.startsWith('#steps='))return false
 const raw=location.hash.slice(7),s=today()
 history.replaceState({orbita:true},'',routeUrl(6))
 if(modal.open)modal.close()
 day=s;tab=6;render();rememberView()
 if(!/^\d{1,6}$/.test(raw)){show('Steps','<p>Check the date and step count.</p>');return true}
 const n=Number(raw),old=stepsOn(s)
 show('Steps from phone',`<p>${fmt(s)}</p><h2>Steps · ${stepNumber(n)}</h2>${old!=null?`<p>Replace current entry · ${stepNumber(old)}?</p>`:''}`,()=>storeSteps([[s,n]],'shortcut'))
 return true
}
function parseStepFiles(files){
 const result=new Map()
 for(const file of files){
 const lines=file.trim().split(/\r?\n/).filter(l=>l.trim())
 const sep=lines[0].includes(';')?';':','
 const cells=l=>l.split(sep).map(x=>x.trim().replace(/^"|"$/g,'').trim().toLowerCase())
 const header=cells(lines.shift()),idx=k=>header.indexOf(k)
 const start=result.size
 for(const line of lines){
 const data=cells(line)
 const s=data[idx('date')]
 let raw=data[idx('steps')]
 if(idx('metric')>=0){
 if(data[idx('metric')]!=='steps'||data[idx('category')]!=='activity'||data[idx('unit')]!=='count')continue
 raw=data[idx('value')]
 }
 if(!stepDay(s)||s>today()||!/^\d{1,6}(\.0+)?$/.test(raw)||result.has(s))throw Error()
 result.set(s,+raw)
 }
 if(result.size===start)throw Error()
 }
 return Array.from(result).sort(([a],[b])=>a.localeCompare(b))
}
async function readStepFiles(files){
 if(!files.length)return
 const err=$('stepError')
 try{
 if(sum([...files].map(f=>f.size))>5000000)throw Error()
 const rows=parseStepFiles(await Promise.all([...files].map(f=>f.text())))
 if(!modal.open||!err.isConnected)return
 show('Steps from phone',`<p>Entries · ${rows.length}. Replacements · ${rows.filter(([s])=>stepsOn(s)!=null).length}</p><div style="max-height:42vh;overflow:auto">${arr(rows,([s,n])=>`<div class="line">${s}<b>${stepsOn(s)!=null?stepNumber(stepsOn(s))+' → ':''}${stepNumber(n)}</b></div>`)}</div>`,()=>storeSteps(rows,'csv'))
 }catch{err.textContent='Check the format and dates. Use one total per day, up to 5 MB.'}
}

clearRetiredActivityRoute()
{
tab=pageIndex()
const initialView=history.state?.orbita&&history.state.view?.tab===tab?history.state.view:null
homeView=history.state?.home||null
if(history.state?.sheet)history.replaceState({...history.state,sheet:false},'')
if(initialView)openView(tab,initialView,false)
else {render();rememberView()}
if(firstVisit&&!tab)welcome()
}

window.orbitaAccountValidate=d=>{try{return Array.isArray(d.tasks)&&Array.isArray(d.projects)&&Array.isArray(d.habits)&&['weeks','days','wheel','goals','notes'].every(k=>d[k]&&typeof d[k]==='object')&&validateExtra(d)&&d.tasks.every(t=>OrbitaAccountCore.uid.test(t.id)&&typeof t.name==='string'&&areas[t.area]&&[0,1,2,3].includes(t.kind)&&iso(D(t.date))===t.date)&&d.projects.every(p=>OrbitaAccountCore.uid.test(p.id)&&areas[p.area]&&typeof p.name==='string')&&d.habits.every(h=>OrbitaAccountCore.uid.test(h.id)&&Object.hasOwn(icons,h.icon)&&h.marks&&typeof h.name==='string')&&Object.values(d.wheel).every(v=>Array.isArray(v)&&v.length===8)&&Object.values(d.goals).every(m=>m.g.length===7&&m.v.length===7&&m.scores.length===7)}catch{return false}};
window.orbitaAccountApply=data=>{db=data;identifySamples();render()};
window.OrbitaAccount?.start();
