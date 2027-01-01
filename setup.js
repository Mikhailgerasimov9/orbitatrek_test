'use strict'
// Keep a draft until the user explicitly applies the layout.
const orbitSetup=(()=>{
 const text=(ru,en)=>english?en:ru
 const layouts=[['plans','habits'],['projects','plans','progress','notes'],['mood','habits','balance','compass']]
 const symbols={plans:'plan',mood:'heart',progress:'goals',notes:'edit',report:'walk'}
 const icon=k=>ic(symbols[k]||k,21)
 let panel,root,personal,choice,oldFocus
 function setup(){
  const host=document.createElement('div')
  host.id='setupHost'
  document.body.append(host)
  root=host.attachShadow({mode:'open'})
  root.innerHTML='<style>'+styles+'</style><dialog aria-labelledby="setupTitle"></dialog>'
  panel=root.querySelector('dialog')
  panel.addEventListener('cancel',e=>{e.preventDefault();personal?close():finish(['plans'])})
  panel.addEventListener('click',click)
  window.addEventListener('popstate',()=>{if(panel.open)close()})
  window.addEventListener('storage',e=>{if(panel.open&&e.key===key&&e.newValue&&!personal&&!db.setupPending)close()})
 }
 function open(rebuild=true){
  if(!panel)setup()
  if(panel.open)return
  oldFocus=document.activeElement
  personal=rebuild
  choice=rebuild?order().filter(visible):[...layouts[0]]
  document.documentElement.classList.add('inSetup')
  panel.innerHTML=`
   <header><div class="brand">${document.querySelector('.logo').innerHTML}</div>
   ${personal?button('cancel',text('Отмена','Cancel')):button('language',english?'Русский':'English')}</header>
   <main>
    <h1 id="setupTitle" tabindex="-1">${personal?text('Настроить планер','Customize planner'):text('Твой планер','Your planner')}</h1>
    <p>${personal?text('Можно менять порядок и скрывать блоки. Все записи сохранятся.','Reorder or hide blocks. Your entries stay saved.'):text('Выбери готовый вариант или оставь только нужные блоки. Всё можно изменить позже.','Pick a starting layout or keep just what you need. You can change it later.')}</p>
    <div class="presets">${text(['На каждый день','Для работы','Для себя'],['Everyday','Work','Self-care']).map((name,i)=>button('preset',icon(layouts[i][0])+'<span>'+name+'</span>'+ic('check',15),i)).join('')}</div>
    <h2>${text('На главной','On your home screen')}</h2>
    <div class="selected" aria-live="polite"></div>
    <h2 class="more">${text('Добавить блок','Add a block')}</h2>
    <div class="available"></div>
   </main>
   <footer><button data-act="apply">${personal?text('Сохранить изменения','Save changes'):text('Открыть планер','Open planner')}</button>
   ${personal?'':button('simple',text('Оставить только планы','Start with plans only'))}</footer>`
  draw()
  panel.showModal()
  root.querySelector('h1').focus({preventScroll:true})
 }
 function close(){
  panel.close()
  panel.innerHTML=''
  document.documentElement.classList.remove('inSetup')
  if(oldFocus?.isConnected)oldFocus.focus({preventScroll:true})
 }
 function button(action,content,k='',label='',disabled=false){
  return `<button data-act="${action}" data-k="${k}" ${label?'aria-label="'+label+'" title="'+label+'"':''} ${disabled?'disabled':''}>${content}</button>`
 }
 function draw(){
  root.querySelectorAll('.presets button').forEach((el,i)=>el.setAttribute('aria-pressed',layouts[i].join()===choice.join()))
  root.querySelector('.selected').innerHTML=choice.map((k,i)=>{
   const name=widgets[k]
   return `<div class="row">${icon(k)}<span>${name}</span>
    ${button('up',ic('prev',16),k,text('Выше · ','Move up · ')+name,!i)}
    ${button('down',ic('next',16),k,text('Ниже · ','Move down · ')+name,i===choice.length-1)}
    ${button('remove',ic('close',17),k,text('Скрыть · ','Hide · ')+name)}</div>`
  }).join('')||'<p>'+text('Добавь хотя бы один блок','Add at least one block')+'</p>'
  const available=Object.keys(widgets).filter(k=>!choice.includes(k))
  root.querySelector('.more').hidden=!available.length
  root.querySelector('.available').innerHTML=available.map(k=>button('add',ic('plus',16)+widgets[k],k)).join('')
  root.querySelector('[data-act=apply]').disabled=!choice.length
 }
 function click(e){
  const el=e.target.closest('button')
  if(!el||el.disabled)return
  const {act,k}=el.dataset
  const i=choice.indexOf(k)
  let focus=act
  switch(act){
   case 'language':return language(!english)
   case 'cancel':return close()
   case 'simple':return finish(['plans'])
   case 'apply':return finish(choice)
   case 'preset':choice=[...layouts[k]];break
   case 'add':choice.push(k);focus='remove';break
   case 'remove':choice.splice(i,1);focus='add';break
   case 'up':case 'down':
    choice.splice(i,1)
    choice.splice(i+(act==='up'?-1:1),0,k)
    if(choice[0]===k)focus='down'
    if(choice.at(-1)===k)focus='up'
    break
  }
  draw()
  const target=root.querySelector(`[data-act="${focus}"][data-k="${k}"]`)
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'nearest'})
 }
 function finish(chosen){
  if(!chosen.length)return
  // Re-read before a layout change so another tab's saved entries survive.
  let current=db
  try{
   const raw=localStorage.getItem(key)
   if(raw)current=JSON.parse(raw)
  }catch{}
  if(!personal&&!current.setupPending){db=current;close();render();return}
  const next={...current}
  const remaining=order().filter(k=>!chosen.includes(k))
  next.order=[...chosen,...remaining]
  next.hidden=remaining
  delete next.setupPending
  try{localStorage.setItem(key,JSON.stringify(next))}
  catch{
   if(personal){alert(text('Не удалось сохранить настройки. Проверь доступ к хранилищу.','Storage unavailable. Settings have not been saved.'));return}
   alert(text('Браузер блокирует сохранение. Записи доступны до перезагрузки.','Storage unavailable. Changes last until reload.'))
  }
  db=next
  close()
  if(!personal){day=today();period=0;filter=-1}
  if(tab!==0){
   if(homeView)homeView={...homeView,y:0,anchor:null}
   go(0)
  }else{
   if(modal.open)submitSheet()
   render();window.scrollTo(0,0);rememberView()
  }
  if(personal)toast(text('Настройки сохранены','Layout saved'))
 }
 const styles=`
 *{box-sizing:border-box}
 dialog{--ink:#191923;--pad:clamp(16px,5vw,26px);color:var(--ink);border:0;padding:0;width:min(100%,470px);max-width:100%;height:min(820px,100dvh);max-height:none;overflow:hidden;
 font:16px/1.3 "Helvetica Neue",Arial,sans-serif;letter-spacing:-.025em;
 background:radial-gradient(ellipse 75% 37% at 98% 8%,#bcc8ff,transparent),radial-gradient(ellipse 76% 32% at 26% 20%,#ffdbeb,transparent),linear-gradient(#e9ebff,#f7f7fa 62%)}
 dialog[open]{display:flex;flex-direction:column}
 dialog::backdrop{background:#e8e9f4ed;backdrop-filter:blur(16px)}
 @media(min-width:520px) and (min-height:630px){dialog{height:min(820px,calc(100dvh - 40px));border-radius:34px;box-shadow:0 12px 64px #46436821,0 0 0 5px white}}
 button{background:none;border:none;padding:0;color:inherit;font:inherit;letter-spacing:inherit;cursor:pointer;touch-action:manipulation;display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px}
 button:focus-visible{outline:3px solid #7361cd;outline-offset:-3px}
 button:disabled{opacity:.22;cursor:default}
 button:active:enabled{transform:scale(.97)}
 header,.brand,.row{display:flex;align-items:center}
 header{justify-content:space-between;padding:max(10px,env(safe-area-inset-top)) var(--pad) 4px;font-size:14px}
 .brand{font-size:23px;font-weight:600;letter-spacing:-.065em;gap:4px}.brand svg{width:37px;height:35px}
 main{overflow:auto;overscroll-behavior:contain;flex:1;padding:12px var(--pad) 20px;scroll-padding:8px}
 h1{font-size:clamp(28px,8vw,36px);letter-spacing:-.06em;line-height:1.04;font-weight:500;outline:none;margin:0}
 p{color:#494958;margin:9px 0 18px;font-size:15px;line-height:1.35}
 h2{font-size:18px;font-weight:500;margin:21px 0 10px;letter-spacing:-.04em}
 .presets{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
 .presets button{border-radius:18px;background:#ffffffaf;position:relative;flex-direction:column;align-items:start;justify-content:space-between;padding:12px 10px;min-height:88px;text-align:left;font-size:15px;line-height:1.12}
 .presets button[aria-pressed=true],footer [data-act=apply]{background:var(--ink);color:white}
 .presets button svg:last-child{position:absolute;right:10px;top:12px}
 [aria-pressed=false] svg:last-child{display:none}
 .selected{background:#ffffffde;border-radius:20px;padding:0 7px 0 15px}
 .selected p{padding:16px 0}
 .row{min-height:54px}.row+.row{border-top:1px solid #ebebf2}
 .row>svg{flex:none}.row span{flex:1;margin-left:10px}
 .row button{width:clamp(34px,10vw,44px);border-radius:12px}
 .row button:not(:last-child) svg{transform:rotate(90deg)}
 .row button:last-child{color:#636375}
 .available{display:flex;gap:7px;flex-wrap:wrap}
 .available button{font-size:14px;border:1px solid #dddde9;background:#ffffffbc;padding:0 12px;border-radius:24px;min-height:41px}
 footer{padding:12px var(--pad) max(8px,env(safe-area-inset-bottom));box-shadow:0 -6px 18px #37335708}
 footer button{width:100%;font-size:14px;color:#505060}
 footer [data-act=apply]{border-radius:32px;min-height:52px;font-size:16px}
 @media(max-width:360px){.row,.presets button{font-size:14px}.presets button{padding-inline:8px}.available button{font-size:13px;padding:0 9px}}
 @media(max-height:650px){header,footer{padding-block:3px}main{padding-top:5px}.presets button{min-height:72px;padding-block:8px}h2{margin-top:14px}.row{min-height:46px}}
 `
 return {open}
})()
