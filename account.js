'use strict';
(function(){
 const C=window.OrbitaAccountCore, cfg=String(window.ORBITA_API_URL||'').replace(/\/$/,'');
 const enabled=/^https:\/\/[a-z0-9.-]+$/.test(cfg);
 const authKey='orbita.account.session.v1',guestKey='orbita.v1';
 let session=null;
 try{const x=JSON.parse(sessionStorage.getItem(authKey)||localStorage.getItem(authKey));if(enabled&&C.uid.test(x?.userId)&&typeof x.sessionToken==='string'){const cache=JSON.parse(localStorage.getItem(guestKey+'.account.'+x.userId));if(cache&&Array.isArray(cache.tasks)&&Array.isArray(cache.habits)&&Array.isArray(cache.projects))session=x;else{sessionStorage.removeItem(authKey);localStorage.removeItem(authKey)}}}catch{}
 const storageKey=session?guestKey+'.account.'+session.userId:guestKey;
 const baseKey=storageKey+'.sync-base',statusKey=storageKey+'.sync-status';
 let timer, inFlight=false, queued=false, lastPull=0, status='', conflictRows=[], cooldownUntil=0;
 const t=(ru,en)=>document.documentElement.lang==='en'?en:ru;
 const read=(k,fallback)=>{const raw=localStorage.getItem(k);return raw===null?fallback:JSON.parse(raw)};
 const write=(k,x)=>localStorage.setItem(k,JSON.stringify(x));
 const api=async(path,body,token=session?.sessionToken)=>{
  if(!enabled)throw Error('not_configured');
  const headers={'Accept':'application/json'};
  if(body!==undefined)headers['Content-Type']='application/json';
  if(token)headers.Authorization='Bearer '+token;
  const r=await fetch(cfg+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});
  const data=await r.json().catch(()=>({}));
  if(!r.ok&&r.status!==409){const e=Error(data.error||'request_failed');e.status=r.status;throw e}
  if(r.status===409&&data.status!=='conflict')throw Error('bad_conflict');
  return data;
 };
 async function pull(token){
  const records={};
  let after='',pages=0;
  do{
   const r=await api('/sync/all?limit=50&after='+encodeURIComponent(after),undefined,token);
   if(!Array.isArray(r.records)||++pages>100)throw Error('invalid_page');
   for(const row of r.records){if(!C.sections.includes(row.section)||!Number.isSafeInteger(row.revision)||row.revision<1)throw Error('invalid_record');records[C.key(row.section,row.itemKey)]=row}
   if(r.next&&r.next<=after)throw Error('invalid_cursor');
   after=r.next;
  }while(after);
  return records;
 }
 function banner(text){
  status=text;
  document.querySelectorAll('[data-orbita-account-status]').forEach(x=>x.textContent=text);
 }
 function local(){const db=read(storageKey,null);if(!db||!Array.isArray(db.tasks)||!Array.isArray(db.habits)||!Array.isArray(db.projects))throw Error('missing_local_cache');return C.flatten(db)}
 function activeEditor(){return document.getElementById('setupHost')?.shadowRoot?.querySelector('dialog')?.open||document.getElementById('dialog')?.open||document.getElementById('accountDialog')?.open||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)}
 function saveRemote(records){
  const prev=read(storageKey,C.empty()), data=C.reconstruct(records,prev);
  // Check planner data through the same structural validator as restore.
  if(typeof window.orbitaAccountValidate==='function'&&!window.orbitaAccountValidate(data))throw Error('invalid_cloud_data');
  write(storageKey,data);
  if(typeof window.orbitaAccountApply==='function')window.orbitaAccountApply(data);
 }
 async function sync(doPull=true){
  if(!session||!enabled)return;
  if(Date.now()<cooldownUntil){banner(t('Лимит облака. Записи остались на устройстве.','Cloud limit reached. Entries stay on device.'));return}
  if(inFlight){queued=true;return}
  if(activeEditor()){schedule(3000);return}
  inFlight=true;banner(t('Синхронизация…','Syncing…'));
  try{
   let base=read(baseKey,{}),remote=doPull?await pull():base;
   // Re-read local state after network fetch. Preserve changes made while waiting.
   if(activeEditor()){queued=true;return}
   let p=C.plan(base,local(),remote);
   if(p.conflicts.length){conflictRows=p.conflicts;banner(t('Есть конфликт правок','Edits need review'));return}
   // Persist merge before acknowledging the new base. Crash between them is conservative.
   saveRemote(p.merged);write(baseKey,p.known);
   for(let i=0;i<p.changes.length;i+=10){
    const changes=p.changes.slice(i,i+10),batch=await api('/sync/batch',{changes});
    if(!Array.isArray(batch.results)||batch.results.length<1||batch.results.length>changes.length)throw Error('invalid_batch');
    for(let j=0;j<batch.results.length;j++){
     const change=changes[j],res=batch.results[j],k=C.key(change.section,change.itemKey);
     if(res.section!==change.section||res.itemKey!==change.itemKey)throw Error('invalid_batch');
     if(res.status==='conflict'){conflictRows=[{key:k,local:change,remote:res.record}];banner(t('Есть конфликт правок','Edits need review'));return}
     if(!res.record||!Number.isSafeInteger(res.record.revision)||res.record.section!==change.section||res.record.itemKey!==change.itemKey)throw Error('invalid_record');
     const b=read(baseKey,{});b[k]=res.record;write(baseKey,b);
    }
    if(batch.results.length!==changes.length)throw Error('incomplete_batch');
   }
   conflictRows=[];if(doPull)lastPull=Date.now();const remaining=C.plan(read(baseKey,{}),local(),read(baseKey,{})).changes.length;write(statusKey,{last:Date.now()});if(remaining){queued=true;banner(t('Ожидают отправки новые правки','New edits waiting to sync'))}else banner(t('Сохранено в облаке','Saved to cloud'));
  }catch(e){if(e.status===429){cooldownUntil=Date.now()+10*60000;schedule(10*60000)}banner(e.status===429?t('Лимит облака. Записи остались на устройстве.','Cloud limit reached. Entries stay on device.'):e.status===401?t('Нужно войти снова. Записи остались здесь.','Sign in again. Entries stay here.'):t('Сохранено на устройстве. Облако недоступно.','Saved on device. Cloud unavailable.'))}
  finally{inFlight=false;if(queued){queued=false;schedule(2500)}}
 }
 function schedule(delay=1800){if(!session)return;clearTimeout(timer);timer=setTimeout(()=>{if(!document.hidden)sync(Date.now()-lastPull>300000)},Math.max(delay,cooldownUntil-Date.now()))}
 function logoutLocal(){sessionStorage.removeItem(authKey);localStorage.removeItem(authKey);location.reload()}
 async function enter(result,db,base,remember=false){
  if(!C.uid.test(result.userId)||typeof result.sessionToken!=='string')throw Error('invalid_session');
  const k=guestKey+'.account.'+result.userId;
  // Do not conceal or overwrite the previous local account cache.
  if(db!==null){write(k,db);write(k+'.sync-base',base)}
  const identity=JSON.stringify({userId:result.userId,sessionToken:result.sessionToken});
  sessionStorage.setItem(authKey,identity);
  if(remember)localStorage.setItem(authKey,identity);else localStorage.removeItem(authKey);
  location.reload();
 }
 function display(){
  if(!enabled)return '';
  return '<button type="button" class="choice" onclick="OrbitaAccount.open()">'+(session?t('Аккаунт и синхронизация','Account and sync'):t('Войти / создать аккаунт','Sign in / create account'))+'</button><small data-orbita-account-status></small>';
 }
 function open(){
  if(!enabled)return;
  if(document.getElementById('dialog')?.open)window.submitSheet?.();
  const d=document.getElementById('accountDialog');d.replaceChildren();
  const heading=document.createElement('h2');heading.textContent=t('Аккаунт Орбиты','Orbita account');d.append(heading);
  const close=document.createElement('button');close.type='button';close.textContent=t('Закрыть','Close');close.className='plain';close.onclick=()=>d.close();d.append(close);
  const note=document.createElement('p');note.setAttribute('role','status');d.append(note);
  const action=(ru,en,fn)=>{const b=document.createElement('button');b.type='button';b.className='choice';b.textContent=t(ru,en);b.onclick=async()=>{if(inFlight)return;b.disabled=true;try{await fn()}catch(e){note.textContent=e.status===429?t('Лимит облака. Попробуй позже; локальные записи сохранены.','Cloud limit reached. Try later; local entries are safe.'):e.status===401?t('Неверный код или сессия истекла','Invalid code or expired session'):t('Не удалось выполнить. Локальные данные сохранены.','Could not complete. Local entries are safe.')}finally{b.disabled=false}};d.append(b);return b};
  if(session){
   note.textContent=status||t('Личные записи хранятся в отдельном профиле этого браузера. Выход не удаляет локальные копии.','Entries are stored in a separate browser profile. Signing out keeps local copies.');
   action('Синхронизировать сейчас','Sync now',async()=>{d.close();await sync(true)});
   if(conflictRows.length){
    const p=document.createElement('p');p.textContent=t('Одни и те же записи изменены на двух устройствах. Синхронизация остановлена. Скачай резервную копию перед разрешением конфликтов.','Same entries changed on two devices. Sync paused. Download a backup before resolving.');d.append(p);
    action('Скачать копию','Download backup',async()=>window.backup());
    for(const c of conflictRows){
     const box=document.createElement('section');box.className='accountConflict';
     const title=document.createElement('strong');title.textContent=c.key;box.append(title);
     for(const [label,row] of [[t('На устройстве','On device'),local()[c.key]],[t('В облаке','In cloud'),c.remote]]){
      const p=document.createElement('p');p.textContent=label;box.append(p);
      const pre=document.createElement('pre');pre.textContent=row&&!row.deleted?JSON.stringify(row.payload,null,2):t('Удалено','Deleted');box.append(pre);
     }
     d.append(box);
     const resolve=async useRemote=>{
      if(!confirm(t('Применить выбранную версию этой записи?','Apply selected version of this record?')))return;
      const records=local(),base=read(baseKey,{});
      if(useRemote){if(c.remote&&!c.remote.deleted)records[c.key]=c.remote;else delete records[c.key]}
      if(c.remote)base[c.key]=c.remote;else delete base[c.key];
      // The unselected version is retained in an explicit local recovery log.
      const recovery=read(storageKey+'.conflicts',[]);
      recovery.push({at:new Date().toISOString(),key:c.key,local:local()[c.key]||null,remote:c.remote});
      write(storageKey+'.conflicts',recovery);
      saveRemote(records);write(baseKey,base);
      conflictRows=conflictRows.filter(x=>x.key!==c.key);d.close();schedule(500);
     };
     action('Оставить данные устройства','Keep device version',()=>resolve(false));
     action('Оставить данные облака','Keep cloud version',()=>resolve(true));
    }
   }
   action('Выйти на этом устройстве','Sign out on this device',async()=>{await api('/auth/logout',{});logoutLocal()});
   action('Вернуться к локальному режиму (без удаления данных)','Return to local mode (keep entries)',async()=>logoutLocal());
  }else{
   note.textContent=t('Без почты и телефона. Для входа на другом устройстве сохрани секретный код. Гостевой планер останется на этом устройстве.','No email or phone. Save the secret code to sign in on another device. Guest entries stay here.');
   const input=document.createElement('input');input.type='password';input.autocomplete='off';input.placeholder=t('Секретный код','Secret code');d.append(input);
   const rememberLabel=document.createElement('label'),remember=document.createElement('input');remember.type='checkbox';remember.style.width='auto';rememberLabel.append(remember,document.createTextNode(t(' Запомнить вход на личном устройстве',' Remember sign-in on this personal device')));d.append(rememberLabel);
   action('Войти','Sign in',async()=>{
    const result=await api('/auth/login',{recoveryCode:input.value.trim()},null);input.value='';
    // A cached account may have offline edits. Never replace it on login.
    const k=guestKey+'.account.'+result.userId;
    if(localStorage.getItem(k)){const cached=read(k,null);if(!cached||!Array.isArray(cached.tasks)||!Array.isArray(cached.habits)||!Array.isArray(cached.projects))throw Error('invalid_cache');await enter(result,null,undefined,remember.checked);return}
    const records=await pull(result.sessionToken);
    const data=C.reconstruct(records,C.empty());
    if(typeof window.orbitaAccountValidate==='function'&&!window.orbitaAccountValidate(data))throw Error('bad_cloud');
    await enter(result,data,records,remember.checked);
   });
   action('Создать аккаунт из текущего планера','Create account from this planner',async()=>{
    if(!confirm(t('Скопировать текущие записи в облако? Локальная копия останется.','Copy current entries to the cloud? Your local copy remains.')))return;
    const data=read(guestKey,C.empty()),result=await api('/auth/register',{},null);
    d.replaceChildren();
    d.addEventListener('cancel',e=>e.preventDefault(),{once:true});
    const p=document.createElement('p');p.textContent=t('Сохрани этот секретный код в менеджере паролей. Он показывается один раз. Никому не передавай.','Save this secret code in a password manager. Shown once. Do not share it.');d.append(p);
    const code=document.createElement('textarea');code.readOnly=true;code.value=result.recoveryCode;d.append(code);
    const b=document.createElement('button');b.textContent=t('Код сохранён — продолжить','Code saved — continue');b.onclick=async()=>{try{await enter(result,data,{},remember.checked)}catch{p.textContent=t('Не удалось сохранить вход. Секретный код позволяет восстановить доступ.','Could not save sign-in. Your secret code can recover access.')}};d.append(b);
   });
  }
  if(!d.open)d.showModal();
 }
 window.OrbitaAccount={enabled,storageKey,display,open,schedule,start(){if(enabled){const footer=document.querySelector('footer button');if(footer){footer.textContent=session?t('Аккаунт · синхронизация','Account · sync'):t('Войти / данные','Sign in / data');footer.onclick=open}}if(session){schedule(800);window.addEventListener('focus',()=>schedule(500));window.addEventListener('online',()=>schedule(500));document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(500)})}}};
})();
