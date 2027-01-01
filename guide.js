'use strict'
// Shared weekly review, rolling history and next-week plan for both languages.
const guide=(()=>{
 const tr=(ru,en)=>english?en:ru
 const sides=['plus','minus']
 const norm=s=>s.trim().replace(/\s+/g,' ').toLowerCase()
 const short=s=>s.length>75?s.slice(0,72)+'…':s
 const labels=()=>[tr('Что добавить','Add'),tr('Что сократить','Reduce'),tr('Шаг к цели','Goal step')]
 const effects=()=>english?['Much better','A little better','No change','Worse']:['Заметно лучше','Немного лучше','Без изменений','Хуже']
 const attempts=()=>english?['Yes','Partly','No']:['Да','Частично','Нет']
 function choices(r,k){
  const list=fields[k].flatMap((v,i)=>r[k]?.includes(i)?[{v,id:i}]:[])
  const custom=String(r[k==='plus'?'extraPlus':'extraMinus']||'').trim()
  if(custom&&!list.some(x=>norm(x.v)===norm(custom)))list.push({v:custom,id:custom})
  return list
 }
 function highlight(k){
  const list=choices(draft,k),key='main_'+k
  if(!list.some(x=>x.id===draft[key]))delete draft[key]
  if(list.length<2)return ''
  return `<div class="guideMain"><h3>${k==='plus'?tr('Что дало больше всего сил?','What helped most?'):tr('Что сильнее всего отняло силы?','What drained you most?')}</h3>
   <div class="pick">${arr(list,({id,v},i)=>btn(html(short(v)),`guide.pick('${k}',${i})`,draft[key]===id?'selected':'',`aria-pressed="${draft[key]===id}"`))}</div></div>`
 }
 function refresh(k){$('main_'+k).innerHTML=highlight(k)}
 function pick(k,i){
  const id=choices(draft,k)[i].id,key='main_'+k
  draft[key]=draft[key]===id?null:id
  refresh(k)
 }
 function extra(k){
  const name=k==='plus'?'extraPlus':'extraMinus'
  return `<details ${draft[name]?'open':''}><summary>${tr('Свой ответ','My own answer')}</summary><textarea maxlength="1500" aria-label="${tr('Свой ответ','My answer')}" oninput="draft.${name}=this.value;guide.refresh('${k}')">${html(draft[name])}</textarea></details><div id="main_${k}">${highlight(k)}</div>`
 }
 function finalize(){
  for(const k of sides){
   const list=choices(draft,k),key='main_'+k
   if(list.length===1)draft[key]=list[0].id
   else if(!list.some(x=>x.id===draft[key]))delete draft[key]
  }
 }
 // One observation per weekly review. Never interpret a missing review as zero.
 function historyFor(end){
  const weeks=seq(8).map(i=>db.weeks[add(mon(end),-7*i)]?.review).filter(Boolean)
  const data={count:weeks.length}
  for(const k of sides){
   const map=new Map()
   for(const r of weeks)for(const {v,id} of choices(r,k)){
    const key=norm(v),item=map.get(key)||{v,id,n:0,main:0,energy:[]}
    item.n++
    if(r['main_'+k]===id)item.main++
    if(r.energy)item.energy.push(r.energy)
    map.set(key,item)
   }
   data[k]=[...map.values()].sort((a,b)=>b.main-a.main||b.n-a.n||a.v.localeCompare(b.v))
  }
  data.results=weeks.flatMap(r=>Object.values(r.outcomes||{}))
  return data
 }
 function stats(end){
  const h=historyFor(end)
  if(!h.count)return ''
  const rows=sides.map((k,i)=>!h[k].length?'':`<h3>${i?tr('Забирало силы','Drains'):tr('Давало силы','Sources')}</h3>
   <table><thead><tr>${arr(english?['Factor','Weeks','Top','Energy']:['Фактор','Недель','Главный','Энергия'],v=>`<th>${v}</th>`)}</tr></thead>
   <tbody>${arr(h[k],x=>`<tr><th scope="row">${html(x.v)}</th><td>${x.n}/${h.count}</td><td>${x.main}</td><td>${mean(x.energy)}</td></tr>`)}</tbody></table>`).join('')
  const rated=h.results.filter(o=>o.effect!=null)
  if(!rows&&!rated.length)return ''
  return `<details class="guideStats"><summary>${tr('Мой ресурс за 8 недель','My last 8 weeks')}</summary>
  <small>${fmt(add(mon(end),-49))} — ${fmt(add(mon(end),6))} · ${tr('Опросов','Reviews')} ${h.count}/8</small>
  ${rows}${rows?`<p>${tr('«Главный» — сколько раз фактор был главным. Энергия — средняя оценка из 10 в опросах с этим фактором. Пропуски и дневник не учитываются.','Top counts primary picks. Energy is the average out of 10 in reviews mentioning the factor. Missing reviews and daily entries are excluded.')}</p>`:''}
  ${rated.length?`<h3>${tr('После рекомендаций стало лучше','Felt better after trying a suggestion')} · ${rated.filter(o=>o.effect<2).length}/${rated.length}</h3>${arr(rated,o=>`<p>${html(o.name)} · ${effects()[o.effect]}</p>`)}`:''}</details>`
 }
 function feedback(){
  const tasks=db.tasks.filter(t=>t.guide&&mon(t.date)===reviewDay&&t.guide.from===add(reviewDay,-7))
  if(!tasks.length)return ''
  const outcomes=draft.outcomes??={}
  return `<details class="guideStats" open><summary>${tr('Что получилось из рекомендаций?','How did the suggestions go?')}</summary>${arr(tasks,t=>{
   const o=outcomes[t.id]
   return `<h3>${html(t.name)}</h3><label>${tr('Удалось попробовать?','Did you try it?')}<select onchange="guide.rate('${t.id}',this)">${option('','—',o?.tried??'')+options(attempts(),o?.tried??-1)}</select></label>
   <label ${o?.tried<2?'':'hidden'}>${tr('Как изменилось состояние?','How did you feel afterwards?')}<select onchange="draft.outcomes['${t.id}'].effect=this.value===''?null:+this.value">${option('','—',o?.effect??'')+options(effects(),o?.effect??-1)}</select></label>`
  })}</details>`
 }
 function rate(id,el){
  const t=findTask(id),o=draft.outcomes[id],val=el.value
  if(val==='')delete draft.outcomes[id]
  else draft.outcomes[id]={...t.guide,name:t.name,tried:+val,effect:+val===2?null:o?.effect??null}
  const label=el.closest('label').nextElementSibling
  label.hidden=val===''||val==='2'
  if(label.hidden)label.querySelector('select').value=''
 }

 function recommend(c,mode){
  const r=c.reviews[0],h=historyFor(c.a),low=r.energy<=5||mode===3
  const suggestions=sides.map((k,i)=>{
   const current=choices(r,k),main=current.find(x=>x.id===r['main_'+k])
   const match=h[k].find(x=>current.some(y=>norm(y.v)===norm(x.v)))
   const daily=c[k][0]?.v
   const x=main||match||(daily?{v:daily,id:fields[k].includes(daily)?fields[k].indexOf(daily):daily}:h[k][0])
   const wish=r.want?.[0]
   if(!x){
    const support=[0,7,5,6,2,6][wish]??(low?0:7)
    return {text:i?ease[low?1:2]:refuel[support],area:i?0:[5,2,1,6,0,3,7,5][support],
     why:!i&&wish!=null?tr('Сейчас хочется','You want')+' · '+wishes[wish]:tr('Энергия сейчас','Current energy')+` ${r.energy}/10 · ${modes[mode]}`}
   }
   const v=short(x.v),item=h[k].find(y=>norm(y.v)===norm(x.v))
   const why=[main?tr('Главный фактор','Top factor'):match?tr('В этом опросе','In this review'):daily?tr('В дневнике','In the diary'):tr('В прошлых опросах','Past reviews'),v]
   if(item)why.push(tr('В опросах','Reviews')+` ${item.n}/${h.count}`)
   const index=fields[k].indexOf(x.v)
   let text=(i?ease:refuel)[index]||(i?tr(`Снизить нагрузку, связанную с «${v}»`,`Reduce the strain of “${v}”`):tr(`Выделить время на «${v}»`,`Make time for “${v}”`))
   const last=h.results.find(o=>o.slot===i&&o.factor===x.id&&o.effect!=null)
   if(last){
    why.push(tr('В прошлый раз','Last time')+' · '+effects()[last.effect])
    text=last.effect<2?last.name:i?tr(`Попросить о помощи с «${v}»`,`Ask for help with “${v}”`):tr(`Попробовать «${v}» в другом формате`,`Try “${v}” in a different way`)
   }
   return {text,why:why.join(' · '),factor:x.id,area:(i?[2,0,3,0,5,6,1,5]:[5,2,1,6,0,3,7,5])[index]??(i?0:5)}
  })
  const matrix=db.goals[year(add(c.a,7))]
  const goal=matrix?.g.map((v,i)=>({v,score:sum(matrix.scores[i])})).filter(x=>x.v).sort((a,b)=>b.score-a.score)[0]?.v
  const change=r.change?.trim(),minutes=low?10:25
  const text=change|| (goal?tr(`Выделить ${minutes} минут на следующий шаг к цели «${short(goal)}»`,`Spend ${minutes} minutes on “${short(goal)}”`):
   r.want?.includes(2)?tr('Завершить одно начатое дело','Finish one open task'):tr('Выбрать одно важное дело и начать с первого шага','Pick one priority and take the first step'))
  const why=change?tr('Из твоего ответа о следующей неделе','From your plan for next week'):
   (goal?tr('Цель из раздела «Цели»','From your goals'):r.want?.length?r.want.map(i=>wishes[i]).join(', '):modes[mode])+` · ${tr('Энергия','Energy')} ${r.energy}/10`
  suggestions.push({text,why,area:3})
  if(change&&goal)suggestions[2].other={text:tr(`Выделить ${minutes} минут на следующий шаг к цели «${short(goal)}»`,`Spend ${minutes} minutes on “${short(goal)}”`),why:tr('Из раздела «Цели»','From your goals'),area:3}
  const want=r.want?.[0]
  if(want!=null){
   const actions=[ease[0],refuel[7],tr('Начать одно незавершённое дело с десяти минут','Spend ten minutes on an unfinished task'),refuel[6],refuel[2],refuel[6]]
   const target=want===0?1:want===2?2:0
   if(!suggestions[target].other&&actions[want]!==suggestions[target].text){
    suggestions[target].other={text:actions[want],why:tr('Сейчас хочется','You want')+' · '+wishes[want],area:[2,5,3,7,1,7][want]}
   }
  }
  return suggestions.map((x,slot)=>({...x,slot,text:x.text.slice(0,150)}))
 }
 let source,next,mode,items
 function start(s){
  source=mon(s);next=add(source,7)
  const c=collect(0,source),tip=c.reviews.length?direction(c):null
  mode=db.weeks[next]?.mode??tip?.mode??0
  items=(tip?.ideas||[]).map(x=>({...x,when:-1,original:x.text,skipped:db.weeks[next]?.skippedIdeas?.[x.slot]===x.text}))
  return {c,tip,next}
 }
 function existing(){return db.tasks.filter(t=>!t.demo&&mon(t.date)===next)}
 function count(){return existing().filter(t=>t.kind===1).length+items.filter(t=>t.selected&&t.when===-1).length}
 function cards(){
  if(mode===2)return `<p>${descs[2]}</p>`
  const saved=existing()
  return items.map((x,i)=>{
   const previous=saved.find(t=>t.guide?.from===source&&t.guide.slot===x.slot)
   const title=x.manual?tr('Свой фокус','My focus'):labels()[x.slot]
   if(previous)return `<section class="guideItem"><small>${title} · ${tr('В плане','In plan')}</small><p>${html(previous.name)}</p></section>`
   if(x.skipped)return `<section class="guideItem row"><small>${title} · ${tr('Пропущено','Skipped')}</small>${btn(tr('Вернуть','Restore'),`guide.skip(${i})`,'plain')}</section>`
   const actions=!x.selected&&!x.manual?`<div class="guideActions">${x.other?btn(tr('Другой вариант','Another idea'),`guide.swap(${i})`,'plain'):''}${btn(tr('Пропустить','Skip'),`guide.skip(${i})`,'plain')}</div>`:''
   return `<section class="guideItem"><div class="row"><strong>${title}</strong>
    ${x.manual?ib('close',`guide.remove(${i})`,tr('Удалить','Delete')):btn(x.selected?tr('Убрать','Remove'):tr('В план','Add to plan'),`guide.toggle(${i})`,x.selected?'plain':'pill',`aria-pressed="${!!x.selected}"`)}</div>
    ${x.selected?`<textarea required rows="2" maxlength="150" aria-label="${title}" oninput="guide.edit(${i},'text',this.value)">${html(x.text)}</textarea>
    <div class="guideSelect"><label>${tr('Когда','When')}<select onchange="guide.edit(${i},'when',+this.value)">${(x.when===-2?option(-2,tr('Выбери день','Choose day'),-2):'')+option(-1,tr('Фокус недели','Week focus'),x.when)+arr(seq(7),j=>option(j,fmt(add(next,j),{weekday:'short',day:'numeric',month:'short'}),x.when))}</select></label>
    <label>${tr('Сфера','Area')}<select onchange="guide.edit(${i},'area',+this.value)">${options(areas,x.area)}</select></label></div>`:`<p>${html(x.text)}</p>`}
    ${x.why?`<small>${html(x.why)}</small>`:''}${actions}</section>`
  }).join('')
 }
 function refreshPlan(){
  const y=modal.scrollTop
  $('guideCards').innerHTML=cards()
  $('guideCount').textContent=mode===2?'':tr('Фокусы недели','Week focus')+` · ${count()}/3`
  modal.scrollTop=y
 }
 function edit(i,k,value){
  items[i][k]=value
  if(k==='when')refreshPlan()
 }
 function toggle(i){
  const x=items[i]
  if(!x.selected&&count()>=3&&x.when===-1)x.when=-2
  x.selected=!x.selected
  refreshPlan()
 }
 function swap(i){
  const x=items[i],{text,why,area,factor}=x
  Object.assign(x,{factor:undefined},x.other,{other:{text,why,area,factor}})
  refreshPlan()
 }
 function skip(i){items[i].skipped=!items[i].skipped;refreshPlan()}
 function remove(i){items.splice(i,1);refreshPlan()}
 function manual(){
  items.push({manual:true,selected:true,text:'',area:0,when:count()>=3?-2:-1})
  refreshPlan()
  modal.querySelector('.guideItem:last-child textarea')?.focus()
 }
 function plan(s){
  if(s)start(s)
  const focuses=existing().filter(t=>t.kind===1&&(!t.guide||!items.some(x=>x.slot===t.guide.slot&&t.guide.from===source)))
  show(tr('План на ','Plan for ')+range(next),`<h3>${tr('Режим недели','Weekly mode')}</h3>
   <div class="pick">${arr(modes,(m,i)=>btn(m,`guide.setMode(${i})`,mode===i?'selected':''))}</div>
   ${mode===2?'':`<p>${descs[mode]}</p>${arr(focuses,t=>`<p>· ${html(t.name)}</p>`)}`}
   ${panel()}${mode===2?'':btn(ic('plus')+tr('Свой план','Custom plan'),'guide.manual()','choice')}`,savePlan,tr('Сохранить неделю','Save week'))
 }
 function panel(){
  return `<div id="guideCards">${cards()}</div><p id="guideCount">${mode===2?'':tr('Фокусы недели','Week focus')+` · ${count()}/3`}</p>`
 }
 function setMode(i){mode=i;plan()}
 function savePlan(){
  const selected=mode===2?[]:items.filter(x=>x.selected)
  if(selected.some(x=>x.when===-1)&&count()>3)return toast(tr('До трёх фокусов. Выбери день для одного из дел.','Up to three focuses. Pick a day for one task.'))
  if(selected.some(x=>x.when===-2))return toast(tr('Выбери день для нового дела','Pick a day for the new task'))
  const pending=[]
  for(const x of selected){
   const name=x.text.trim(),kind=x.when===-1?1:0,date=kind?next:add(next,x.when)
   if(!name)return toast(tr('Введи название','Enter a title'))
   if([...existing(),...pending].some(t=>(t.kind===kind&&(kind||t.date===date)&&norm(t.name)===norm(name))||(!x.manual&&t.guide?.from===source&&t.guide.slot===x.slot)))
    return toast(tr('Уже в плане','Already planned'))
   const task={id:id(),date,kind,name,area:x.area,done:false}
   if(!x.manual)task.guide={from:source,slot:x.slot,factor:x.factor}
   pending.push(task)
  }
  const w=db.weeks[next]??={}
  w.mode=mode
  if(mode!==2&&items.some(x=>!x.manual))w.skippedIdeas=Object.fromEntries(items.filter(x=>x.skipped).map(x=>[x.slot,x.original]))
  db.tasks.push(...pending)
  commit(tr('Неделя сохранена','Week saved'))
 }
 function valid(d){
  const link=g=>g&&Number.isInteger(g.slot)&&g.slot>=0&&g.slot<=2&&typeof g.from==='string'&&iso(D(g.from))===g.from&&(g.factor==null||typeof g.factor==='string'||Number.isInteger(g.factor))
  if(!d.tasks.every(t=>!t.guide||link(t.guide)))return false
  for(const w of Object.values(d.weeks)){
   if(w.skippedIdeas!=null&&(typeof w.skippedIdeas!=='object'||!Object.values(w.skippedIdeas).every(v=>typeof v==='string')))return false
   const r=w.review
   if(!r)continue
   for(const k of sides){
    const id=r['main_'+k]
    if(id!=null&&typeof id!=='string'&&!(Number.isInteger(id)&&fields[k][id]))return false
   }
   if(r.outcomes!=null){
    if(typeof r.outcomes!=='object'||Array.isArray(r.outcomes))return false
    for(const o of Object.values(r.outcomes)){
     if(!link(o)||typeof o.name!=='string'||![0,1,2].includes(o.tried))return false
     if(o.effect!=null&&![0,1,2,3].includes(o.effect))return false
    }
   }
  }
  return true
 }
 function weekEntry(now=today(),selected=day){
  const current=mon(now),week=mon(selected),prev=add(current,-7)
  if(week>current)return ''
  const here=week===current
  const remind=here&&db.auto!==false&&db.hiddenReviewDay!==now
  const missed=remind&&now===current&&!db.weeks[prev]?.review&&collect(0,prev).any
  const target=missed?prev:week
  const done=!!db.weeks[target]?.review
  const due=!done&&remind&&(missed||now>=add(current,4))
  const title=tr('Итоги недели','Weekly review')
  const action=done?`weekResult('${target}')`:`reflection('${target}')`
  if(!due)return `<div class="weekLink">${btn(ic(done?'check':'compass',18)+title,action,'pill')}<small>${range(target)}</small></div>`
  return `<section class="weekPrompt">
   <div><small>${missed?tr('Прошлая неделя · ','Last week · '):''}${range(target)}</small><p>${tr('Опрос ещё не пройден. Что давало силы, а что их забирало?','Review pending. What gave you energy?')}</p></div>
   ${btn(tr('Подвести итоги недели','Review the week'),action,'primary')}
   ${ib('close','guide.hideReminder()',tr('Скрыть до завтра','Hide until tomorrow'))}
  </section>`
 }
 function hideReminder(){db.hiddenReviewDay=today();save();render()}
 return {weekEntry,hideReminder,refresh,pick,extra,finalize,historyFor,stats,feedback,rate,recommend,start,plan,panel,manual,remove,setMode,edit,toggle,skip,swap,valid}
})()
