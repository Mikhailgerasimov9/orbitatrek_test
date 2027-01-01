'use strict'
// Live planner data stays untouched until Apply or the last onboarding step.
const orbitSetup=(()=>{
 const core=['goals','habits','plans','balance','projects']
 const names=['goals','habits','plan','balance','projects']
 const text=(ru,en)=>english?en:ru
 let panel,root,step,personal,choice,mood,value,area,score,entryKey,oldFocus
 const label=k=>k==='goals'?nav[4]:k==='balance'?nav[3]:widgets[k]
 const description=()=>text(['Цель года и ближайший шаг','Отметки и прогресс за месяц','Календарь и дела на сегодня','Колесо жизненных сфер','Проекты и задачи'],['Annual goal and next step','Monthly progress and check-ins','Calendar and daily tasks','Your life balance wheel','Projects and tasks'])
 const questions=()=>text(['Чего хочется достичь в этом году?','Какую привычку добавим?','Что важно сделать сегодня?','Какой сфере уделим внимание?','Как назовём проект?'],['What’s your goal this year?','Which habit will you start?','What matters today?','Which area needs attention?','Name your project'])
 const samples=()=>text([['Пробежать 5 км','Прочитать 12 книг','Освоить новый навык'],['Читать 10 минут','Делать разминку','Гулять после обеда'],['Позвонить близким','Выйти на прогулку','Разобрать почту'],[],['Поездка в горы','Личный сайт','Ремонт дома']],[['Run a 5K','Read 12 books','Learn a new skill'],['Read for 10 minutes','Stretch','Walk after lunch'],['Call family','Go for a walk','Clear my inbox'],[],['Mountain trip','Personal website','Home renovation']])
 function setup(){
  const host=document.createElement('div')
  host.id='setupHost'
  document.body.append(host)
  root=host.attachShadow({mode:'open'})
  root.innerHTML='<style>'+styles+'</style><dialog aria-labelledby="setupTitle"></dialog>'
  panel=root.querySelector('dialog')
  panel.addEventListener('cancel',e=>{e.preventDefault();back()})
  panel.addEventListener('click',click)
  panel.addEventListener('input',e=>{
   if(e.target.id==='entry'){value=e.target.value;root.querySelector('.next').disabled=!value.trim()}
   if(e.target.id==='area')area=+e.target.value
  })
  panel.addEventListener('submit',e=>{e.preventDefault();if(!root.querySelector('.next').disabled)finish(true)})
  panel.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true})
  window.addEventListener('popstate',()=>{if(panel.open)close()})
  window.addEventListener('storage',e=>{if(panel.open&&e.key===key&&e.newValue&&!personal&&!db.setupPending)close()})
  window.addEventListener('resize',fit)
  window.visualViewport?.addEventListener('resize',fit)
  window.visualViewport?.addEventListener('scroll',fit)
 }
 function fit(){
  if(!panel?.open)return
  const vp=window.visualViewport
  const h=Math.round(vp?.height||innerHeight)
  panel.style.setProperty('--vh',h+'px')
  panel.style.setProperty('--offset',(vp?.offsetTop||0)+'px')
  const height=panel.clientHeight
  panel.classList.toggle('micro',height<320)
  panel.dataset.size=height<430?'tiny':height<625?'short':height<725?'medium':'full'
  compact()
 }
 function compact(){
  delete panel.dataset.tight
  for(const mode of ['trim','condensed','mini']){
   if(panel.scrollHeight<=panel.clientHeight+1)break
   panel.dataset.tight=mode
  }
 }
 function open(rebuild=true){
  if(!panel)setup()
  if(panel.open)return
  oldFocus=document.activeElement
  personal=rebuild
  choice=rebuild?order().filter(k=>core.includes(k)&&visible(k)):[]
  mood=null;score=0;area=0;value='';entryKey=null
  document.documentElement.classList.add('inSetup')
  panel.showModal()
  fit()
  draw(rebuild?1:0)
 }
 function close(){
  panel.close()
  panel.innerHTML=''
  document.documentElement.classList.remove('inSetup')
  if(oldFocus?.isConnected)oldFocus.focus({preventScroll:true})
 }
 function back(){
  if(personal){close();return}
  if(step)draw(step-1)
  else finish(false)
 }
 function click(e){
  const button=e.target.closest('button')
  if(!button||button.disabled)return
  const {act,k}=button.dataset
  if(!act)return
  switch(act){
   case 'back':back();break
   case 'cancel':personal?close():finish(false);break
   case 'later':finish(false);break
   case 'start':draw(1);break
   case 'continue':personal?finish(false):draw(2);break
   case 'toggle':
    choice=choice.includes(k)?choice.filter(x=>x!==k):[...choice,k]
    draw(1,act,k);break
   case 'pin':choice=[k,...choice.filter(x=>x!==k)];draw(1,act,k);break
   case 'mood':mood=mood===+k?null:+k;draw(2,act,k);break
   case 'nomood':mood=null;draw(3);break
   case 'entry':draw(3);break
   case 'sample':
    value=samples()[core.indexOf(choice[0])][+k]
    area=[[2,3,3],[3,2,2],[1,2,0],[],[5,3,0]][core.indexOf(choice[0])][+k]
    draw(3,act,k);break
   case 'score':score=+k;draw(3,act,k);break
   case 'language':language(!english);break
  }
 }
 function finish(writeEntry){
  const chosen=(!personal&&step<=1)?['plans']:choice
  if(!chosen.length)return
  // Re-read before a layout change so another tab's saved entries survive.
  let current=db
  try{
   const raw=localStorage.getItem(key)
   if(raw)current=JSON.parse(raw)
  }catch{}
  if(!personal&&!current.setupPending){db=current;close();render();return}
  const next={...current}
  const prior=[...new Set([...(next.order||[]),...Object.keys(widgets)])].filter(k=>Object.hasOwn(widgets,k))
  next.order=[...chosen,...prior.filter(k=>!chosen.includes(k))]
  next.hidden=prior.filter(k=>core.includes(k)?!chosen.includes(k):(next.hidden||[]).includes(k))
  delete next.setupPending
  const now=today()
  if(!personal&&step===3&&mood!==null){
   next.days={...next.days,[now]:{...next.days[now],mood}}
  }
  if(writeEntry){
   const name=value.trim(),first=chosen[0]
   if(first!=='balance'&&!name)return
   if(first==='plans')next.tasks=[...next.tasks,{id:id(),date:now,name,area,kind:0,done:false,proj:''}]
   if(first==='projects')next.projects=[...next.projects,{id:id(),name,area,note:''}]
   if(first==='habits')next.habits=[{id:id(),name,area,personal:true,stock:null,icon:areaIcons[area],started:now,marks:{}},...next.habits]
   if(first==='balance'){
    const a=[...(next.wheel[month(now)]||Array(8).fill(null))]
    if(!score)return
    a[area]=score;selectedArea=area
    next.wheel={...next.wheel,[month(now)]:a}
   }
   if(first==='goals'){
    const matrix=next.goals[year(now)]||{g:Array(7).fill(''),v:Array(7).fill(''),scores:seq(7).map(()=>Array(7).fill(null))}
    const g=matrix.g.slice(),slot=g.indexOf('')
    if(slot<0)return
    g[slot]=name
    next.goals={...next.goals,[year(now)]:{...matrix,g}}
   }
  }
  try{localStorage.setItem(key,JSON.stringify(next))}
  catch{
   if(personal){alert(text('Не удалось сохранить настройки. Проверь доступ к хранилищу.','Storage unavailable. Settings have not been saved.'));return}
   alert(text('Браузер блокирует сохранение. Записи доступны до перезагрузки.','Storage unavailable. Changes last until reload.'))
  }
  db=next
  close()
  if(!personal){day=now;period=0;filter=-1}
  if(tab!==0){
   // go() replaces the open settings sheet in history and closes its dialog.
   if(homeView)homeView={...homeView,y:0,anchor:null}
   go(0)
  }else{
   if(modal.open)submitSheet()
   render();window.scrollTo(0,0);rememberView()
  }
  if(personal)toast(text('Орбита обновлена · Все записи сохранены','Layout updated · All entries kept'))
 }
 const button=(act,content,cl='',attrs='')=>`<button type="button" class="${cl}" data-act="${act}" ${attrs}>${content}</button>`
 const next=(act,title,off=false)=>button(act,title+ic('next',20),'next',off?'disabled':'')
 const brand=()=>`<div class="brand">${document.querySelector('.logo').innerHTML}</div>`
 function draw(n,action,k){
  step=n
  const ru=!english
  let body='',footer='',intro='',title=''
  const top=(personal||!n?brand():button('back',ic('prev'),'back','aria-label="'+text('Назад','Back')+'"'))+
   (n&& !personal?`<div class="steps" aria-label="${n} / 3">${[1,2,3].map(x=>'<i class="'+(x<=n?'filled':'')+'"></i>').join('')}</div>`:'')+
   button('cancel',personal?text('Отмена','Cancel'):text('Пропустить','Skip'),'link')
  if(!n){
   title=text('Планируй жизнь<br>в своём ритме','Plan life at<br>your own pace')
   body=`<img class="star" src="star.webp" alt=""><h1 id="setupTitle">${title}</h1><p>${text('Выбери, что важно сейчас. Орбита соберёт твой планер за три шага.','Choose what matters now. Set up your planner in three steps.')}</p>`
   footer=next('start',text('Начать','Get started'))+button('language',ru?'English':'Русский','link')
  }
  if(n===1){
   title=personal?text('Пересобрать Орбиту','Customize Orbita'):text('Что важно сейчас?','What matters now?')
   intro=personal?text('Меняется только вид главной. Все планы и события останутся.','Only the layout changes. All plans and events stay saved.'):text('Выбери один или несколько блоков. Первый будет наверху.','Choose one or more blocks. Your first pick goes on top.')
   body='<div class="choices">'+core.map((x,i)=>{
    const idx=choice.indexOf(x)
    return button('toggle',ic(names[i],24)+'<span>'+label(x)+'<small>'+description()[i]+'</small></span><b>'+(idx<0?'＋':idx+1)+'</b>','choice',`data-k="${x}" aria-pressed="${idx>=0}"`)
   }).join('')+'</div>'
   body+=`<div class="priority" aria-live="polite"><small>${choice.length>1?text('Нажми на блок, чтобы поднять его наверх','Tap a block to move it to the top'):choice.length?text('На первом месте','First on your home page'):text('Выбери хотя бы один блок','Choose at least one block')}</small><div>${choice.map(x=>button('pin',label(x),'chip','data-k="'+x+'"')).join('')}</div></div>`
   footer=next('continue',personal?text('Применить','Apply'):text('Дальше','Continue'),!choice.length)
  }
  if(n===2){
   title=text('Как ты сегодня?','How do you feel?')
   intro=text('Выбери планету под настроение.','Pick the planet that matches your mood.')
   body=`<div class="planet">${face(mood??2)}</div><div class="moods">${moods.map((v,i)=>button('mood',face(i)+v,'mood',`data-k="${i}" aria-pressed="${mood===i}"`)).join('')}</div>
   <p class="hint" aria-live="polite">${mood==null?text('Оценку можно изменить в планере.','You can change this in your planner.'):mood<2?text('Не спеши. Достаточно одного маленького шага.','Take your time. One small step is enough.'):mood===2?text('Сохраним этот темп.','Let’s keep this pace.'):text('На что хочется направить энергию?','Where would you like to put your energy?')}</p>`
   footer=next('entry',text('Дальше','Continue'),mood===null)+button('nomood',text('Продолжить без оценки','Continue without rating'),'link')
  }
  if(n===3){
   const x=choice[0],i=core.indexOf(x)
   if(entryKey!==x){entryKey=x;value='';area=[3,2,0,2,0][i];score=0}
   const balance=x==='balance'
   title=questions()[i]
   intro=x==='goals'?text('Цель появится в разделе «Цели» на ','Your goal will appear in Goals for ')+year(today()):balance?text('Оцени, насколько тебе нравится эта сфера сейчас.','Rate how satisfied you are with this area.'):text('Введи свой вариант или выбери пример.','Write your own or choose an example.')
   const field=x==='goals'?'':`<label class="area">${text('Сфера','Area')}<select id="area">${options(areas,area)}</select></label>`
   body=`<form id="first">${balance?field+`<div class="scores">${seq(10).map(j=>button('score',j+1,'',`data-k="${j+1}" aria-pressed="${score===j+1}"`)).join('')}</div><div class="ends"><small>${text('Совсем не нравится','Not satisfied')}</small><small>${text('Всё устраивает','Very satisfied')}</small></div>`:
   `<label class="entry">${label(x)}<input autocomplete="off" enterkeyhint="done" id="entry" maxlength="90" value="${html(value)}" placeholder="${text('Свой вариант','Your own idea')}"></label>${field}<div class="samples">${samples()[i].map((s,j)=>button('sample',s,'chip',`data-k="${j}" aria-pressed="${value===s}"`)).join('')}</div>`}</form>`
   footer=`<button class="next" type="submit" form="first" ${(balance?!score:!value.trim())?'disabled':''}>${text('Сохранить и открыть планер','Save and open planner')}${ic('next')}</button>`
  }
  panel.dataset.step=n
  panel.innerHTML=`<div class="inner"><div class="top">${top}</div><div class="body">${n?'<h1 id="setupTitle">'+title+'</h1><p class="intro">'+intro+'</p>':''}${body}</div><div class="actions">${footer}</div></div>`
  compact()
  const focus=action?root.querySelector('[data-act="'+action+'"][data-k="'+k+'"]'):root.querySelector('h1')
  if(focus){if(!action)focus.tabIndex=-1;focus.focus({preventScroll:true})}
 }
 const styles=`
 *{box-sizing:border-box}
 dialog{--ink:#141419;--muted:#59596a;--gap:14px;--pad:24px;
 position:fixed;inset:var(--offset,0px) 0 auto;margin:0 auto;border:0;padding:0;width:min(100%,460px);max-width:100%;
 height:min(100dvh,var(--vh,100vh),805px);max-height:none;overflow:auto;overscroll-behavior:contain;
 color:var(--ink);font:16px/1.3 "Helvetica Neue",Arial,sans-serif;letter-spacing:-.025em;
 background:radial-gradient(ellipse 75% 35% at 92% 18%,#bcc8ff,transparent),radial-gradient(ellipse 70% 31% at 33% 33%,#ffdbeb,transparent),linear-gradient(#e9ebff,#f7f7fa 65%)}
 dialog::backdrop{background:#e8e9f4ed;backdrop-filter:blur(16px)}
 .inner{min-height:100%;display:flex;flex-direction:column;padding:max(14px,env(safe-area-inset-top)) var(--pad) max(16px,env(safe-area-inset-bottom));gap:var(--gap)}
 @media(min-width:520px) and (min-height:630px){dialog{height:min(calc(var(--vh,100vh) - 36px),805px);top:calc(var(--offset,0px) + max(18px,(var(--vh,100vh) - 805px)/2));border-radius:34px;box-shadow:0 12px 64px #46436821,0 0 0 5px white}}
 @media(max-width:519px){dialog{height:var(--vh,100dvh);--pad:clamp(14px,5vw,24px)}}
 button,input,select{font:inherit;letter-spacing:inherit;color:inherit;min-width:0}button{background:none;border:none;padding:0;cursor:pointer;touch-action:manipulation;transition:background .16s,transform .15s}
 button:active{transform:scale(.975)}button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #7361cd;outline-offset:1px}button:disabled{opacity:.33;cursor:default}
 .top,.brand,.next,.choice,.area,.ends{display:flex;align-items:center;justify-content:space-between}
 .brand{font-size:23px;font-weight:600;letter-spacing:-.065em;gap:4px}.brand svg{width:37px;height:35px}
 .back{border-radius:50%;border:1px solid #1919213b;display:grid;place-items:center;width:40px;height:40px}
 .top{min-height:44px;position:relative}.link{min-height:44px;color:#494956;font-size:14px}
 .steps{position:absolute;left:46%;transform:translateX(-50%);display:flex;gap:4px}.steps i{width:21px;height:4px;border-radius:4px;background:#fff}.steps .filled{background:var(--ink)}
 .body{flex:1;display:flex;flex-direction:column;justify-content:center;gap:var(--gap);min-width:0}
 h1{font-size:clamp(29px,8.5vw,38px);letter-spacing:-.06em;line-height:1.04;font-weight:500;outline:none;margin:0;text-wrap:balance}
 p{color:#484854;margin:0;font-size:16px;line-height:1.35}small{font-size:13px;color:var(--muted)}
 .actions{text-align:center}.next{width:100%;min-height:54px;background:var(--ink);border-radius:48px;color:white;font-size:16px;justify-content:center;position:relative;padding:0 38px}.next svg{position:absolute;right:17px}
 [data-step="0"] .body{text-align:center;align-items:center;overflow:clip;gap:22px;margin-inline:calc(-1 * var(--pad))}
 .star{width:132%;max-height:34vh;object-fit:contain;flex-shrink:0}
 [data-step="0"] h1{font-size:clamp(36px,10.5vw,49px)}
 [data-step="0"] p{width:80%;max-width:310px}
 .choices{display:grid;gap:8px}.choice{padding:10px 15px;border-radius:21px;gap:15px;text-align:left;background:#ffffffd9;border:1px solid #fff;min-height:62px}
 .choice span{flex:1;font-size:17px;font-weight:500}.choice small{display:block;font-weight:400;margin-top:1px}.choice b{border-radius:50%;display:grid;place-items:center;font-size:15px;font-weight:400;width:26px;height:26px;border:1px solid #c6c6d0}
 [aria-pressed=true]{background:#e5e0ff!important;box-shadow:inset 0 0 0 1.5px #292734}.choice[aria-pressed=true] b,.priority button:first-child{color:white;background:var(--ink)}
 .priority{min-height:59px}.priority>div,.samples{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
 .chip{padding:9px 13px;border-radius:26px;border:1px solid #dfdfea;background:#ffffffd9;font-size:14px}
 .priority .chip{font-size:clamp(11px,3.15vw,13px);padding:9px clamp(4px,1.55vw,8px);letter-spacing:-.04em}
 .planet{width:min(52%,24vh);align-self:center;margin:14px 0}.planetFace{width:100%;display:block}
 .moods{display:flex;gap:2px}.mood{flex:1;font-size:clamp(10px,2.85vw,12px);padding:9px 2px;border-radius:16px}.mood svg{margin-bottom:6px}.hint{text-align:center;min-height:46px}
 form{display:grid;gap:14px;min-width:0}.area,.entry{background:#ffffffda;padding:15px 17px;border-radius:20px;display:block;font-size:14px;color:var(--muted)}
 .area{display:flex}.area select{background:transparent;border:0;max-width:72%;font-size:16px;color:var(--ink);text-align:right}
 input{width:100%;display:block;font-size:18px;border:0;border-bottom:1px solid #cbcad4;padding:10px 0;background:none;color:var(--ink);border-radius:0}
 .scores{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}.scores button{border-radius:16px;background:white;height:48px;font-size:17px}
 [data-size="medium"]{--gap:10px}
 [data-size="medium"] .choice{min-height:54px;padding:7px 13px}.choices .choice[aria-pressed=true]{border-color:transparent}
 [data-size="medium"] .choices{gap:6px}
 [data-size="short"],[data-size="tiny"]{--gap:7px;--pad:14px}
 :is([data-size="short"],[data-size="tiny"]) .inner{padding-block:max(6px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-bottom))}
 :is([data-size="short"],[data-size="tiny"]) h1{font-size:27px}
 :is([data-size="short"],[data-size="tiny"]) p{font-size:14px}
 :is([data-size="short"],[data-size="tiny"]) .choice{min-height:44px;padding:5px 12px;gap:11px;border-radius:16px}
 :is([data-size="short"],[data-size="tiny"]) .choice span{font-size:15px}
 :is([data-size="short"],[data-size="tiny"]) .choice small{font-size:12px}
 :is([data-size="short"],[data-size="tiny"]) .choices{gap:4px}
 :is([data-size="short"],[data-size="tiny"]) .next{min-height:46px}
 :is([data-size="short"],[data-size="tiny"]) .planet{margin:0;width:95px}
 :is([data-size="short"],[data-size="tiny"]) .body{gap:7px}
 :is([data-size="short"],[data-size="tiny"]) form{gap:8px}
 :is([data-size="short"],[data-size="tiny"]) .area,:is([data-size="short"],[data-size="tiny"]) .entry{padding:11px 15px}
 [data-size="tiny"] .intro,[data-size="tiny"] .planet,[data-size="tiny"] .samples,[data-size="tiny"] .choice small{display:none}
 [data-size="tiny"] .choices{grid-template-columns:1fr 1fr}
 [data-size="tiny"] .choice{padding:5px 8px;gap:5px}
 [data-size="tiny"] .choice svg{width:18px}
 [data-size="tiny"] .choice b{width:21px;height:21px}
 [data-size="tiny"] .star{max-height:24vh}
 [data-size="tiny"] .entry{font-size:0;padding:5px 12px}
 [data-size="tiny"] .area{padding:6px 12px}
 [data-size="tiny"] .scores button{height:36px}
 [data-size="tiny"] .body h1{font-size:23px}
 @media(max-width:359px){.priority .chip{padding-inline:4px;font-size:11px}.chip{padding:8px 10px}.choice small{font-size:12px}}
 @media(max-height:500px){.choice small{display:none}.priority{min-height:40px}.priority small{font-size:12px}.intro{font-size:13px}}
 @media(max-height:370px){.priority small,.hint{display:none}.star{max-height:70px}}
 dialog[data-tight] .inner{gap:6px;padding-block:max(6px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-bottom))}
 dialog[data-tight] .body{gap:7px}
 dialog[data-tight] .choice{padding-block:5px;min-height:44px}
 dialog[data-tight] .planet{width:min(35%,19vh);margin:0}
 dialog[data-tight] .choices{gap:5px}
 dialog[data-tight] .intro,dialog[data-tight] .hint{font-size:14px}
 dialog[data-tight] h1{font-size:27px}
 dialog[data-tight] .next{min-height:44px}
 dialog[data-tight] .priority{min-height:0}
 dialog[data-tight] .priority button{font-size:11px;padding:8px 4px}
 dialog:is([data-tight="condensed"],[data-tight="mini"]) .intro,dialog[data-tight] form:has(input:focus) .samples{display:none}
 dialog:is([data-tight="condensed"],[data-tight="mini"]) .choice small{display:none}
 dialog[data-tight="mini"] .choices{grid-template-columns:repeat(2,1fr)}
 dialog[data-tight="mini"] .choice{padding:4px;gap:4px}
 dialog[data-tight="mini"] .choice svg{width:16px}
 dialog[data-tight="mini"] .choice span{font-size:14px}
 dialog[data-tight="mini"] .hint,dialog[data-tight="mini"] .priority small,dialog[data-tight="mini"] .samples{display:none}
 dialog[data-tight="mini"] h1{font-size:20px}
 dialog[data-tight="mini"] .top,dialog[data-tight="mini"] .link{min-height:34px}
 dialog[data-tight="mini"] .entry,dialog[data-tight="mini"] .area{padding:4px 10px}
 dialog[data-tight="mini"] .star{max-height:58px}
 dialog[data-size="tiny"][data-tight] .priority>div{margin:0}
 dialog[data-size="tiny"][data-tight] .priority small{display:none}
 dialog[data-size="tiny"][data-tight] .top,dialog[data-size="tiny"][data-tight] .link{min-height:32px}
 dialog[data-size="tiny"][data-tight] .back{height:32px;width:32px}
 dialog[data-size="tiny"][data-tight] .body h1{font-size:21px}
 dialog[data-size="tiny"][data-tight] .star{max-height:58px}
 dialog.micro .star{display:none}
 dialog.micro[data-step="1"] .priority{display:none}
 dialog.micro[data-step="1"] .choice{min-height:36px;padding:2px 6px}
 dialog.micro[data-step="3"] .body h1{font-size:18px}
 @media(prefers-reduced-motion:no-preference){.body{animation:appear .24s ease-out}@keyframes appear{from{opacity:.55;transform:translateY(4px)}}}
 `
 return {open}
})()
