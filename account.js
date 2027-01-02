'use strict';
(function(){
 const C=window.OrbitaAccountCore, cfg=String(window.ORBITA_API_URL||'').replace(/\/$/,'');
 const enabled=/^https:\/\/[a-z0-9.-]+$/.test(cfg);
 const authKey='orbita.account.session.v1',guestKey='orbita.v1';
 let session=null;
 try{const x=JSON.parse(sessionStorage.getItem(authKey)||localStorage.getItem(authKey));if(enabled&&C.uid.test(x?.userId)&&typeof x.sessionToken==='string'){const cache=JSON.parse(localStorage.getItem(guestKey+'.account.'+x.userId));if(cache&&Array.isArray(cache.tasks)&&Array.isArray(cache.habits)&&Array.isArray(cache.projects))session=x;else{sessionStorage.removeItem(authKey);localStorage.removeItem(authKey)}}}catch{}
 const storageKey=session?guestKey+'.account.'+session.userId:guestKey;
 const baseKey=storageKey+'.sync-base',statusKey=storageKey+'.sync-status';
 const legalVersion='2027-01-02-v1',legalItem='legal-consent-2027-01-02-v1',legalRecord='settings/'+legalItem;
 const legalKeyFor=k=>k+'.legal-acceptance.'+legalVersion;
 const nicknameItem='account-nickname-v1',nicknameRecord='settings/'+nicknameItem,nicknameKeyFor=k=>k+'.nickname';
 // Nicknames are optional display labels, never part of authentication or a public identity.
 function normalizeNickname(raw){
  if(typeof raw!=='string')return null;
  const n=raw.normalize('NFKC').trim().replace(/ +/g,' ');
  if(n==='')return '';
  return n.length<=32&&/^[\p{L}\p{M}\p{N}_. -]+$/u.test(n)&&/\p{L}/u.test(n)?n:null;
 }
 function profileFromRow(row){return row&&!row.deleted?normalizeNickname(row.payload?.nickname)||'':''}
 function profileFor(k){try{return normalizeNickname(read(nicknameKeyFor(k),''))||''}catch{return ''}}
 function storeProfile(k,name){if(name)write(nicknameKeyFor(k),name);else localStorage.removeItem(nicknameKeyFor(k))}
 function nicknameInput(container,value=''){
  const group=document.createElement('div');group.className='accountProfile';
  const label=document.createElement('label'),input=document.createElement('input'),hint=document.createElement('small');
  label.textContent=t('Имя или ник (необязательно)','Name or nickname (optional)');
  input.type='text';input.maxLength=32;input.autocomplete='off';input.value=value;input.placeholder=t('Например, Космонавт','E.g. Stargazer');input.id='orbitaNickname';label.htmlFor=input.id;
  hint.textContent=t('Только для твоего профиля. Хранится в облаке, не используется для входа. Не указывай телефон, почту или полное имя.','Only for your profile. Stored in the cloud, not used to sign in. Avoid phone, email or full name.');
  group.append(label,input,hint);container.append(group);return input;
 }
 function checkNickname(input,note){
  const n=normalizeNickname(input.value);
  if(n!==null)return n;
  note.textContent=t('Имя: до 32 символов, хотя бы одна буква. Можно использовать цифры, пробел, точку, дефис и _.','Name: up to 32 characters, at least one letter. Numbers, spaces, periods, hyphens and _ are allowed.');
  input.focus();return null;
 }
 let needsLegal=false;
 const validAcceptance=x=>!!x&&x.version===legalVersion&&x.terms===true&&x.consent===true&&typeof x.acceptedAt==='string'&&Number.isFinite(Date.parse(x.acceptedAt));
 const legalPayload=()=>({version:legalVersion,terms:true,consent:true,acceptedAt:new Date().toISOString()});
 const validLegalRow=r=>r&&!r.deleted&&r.section==='settings'&&r.itemKey===legalItem&&Number.isSafeInteger(r.revision)&&r.revision>=1&&validAcceptance(r.payload);
 let timer, inFlight=false, queued=false, lastPull=0, status='', conflictRows=[], cooldownUntil=0;
 const t=(ru,en)=>document.documentElement.lang==='en'?en:ru;
 const read=(k,fallback)=>{const raw=localStorage.getItem(k);return raw===null?fallback:JSON.parse(raw)};
 const write=(k,x)=>localStorage.setItem(k,JSON.stringify(x));
 // Legal receipt belongs to the account, not to planner data, exports, or guest copies.
 function takeLegal(records){const row=records[legalRecord];delete records[legalRecord];return row}
 function cachedLegal(){try{return read(legalKeyFor(storageKey),null)}catch{return null}}
 function persistLegal(k,row,pending=null){
  if(validLegalRow(row))write(legalKeyFor(k),{payload:row.payload,revision:row.revision});
  else if(validAcceptance(pending))write(legalKeyFor(k),{payload:pending,pending:true});
  else localStorage.removeItem(legalKeyFor(k));
 }
 async function ensureLegal(row,cached){
  if(validLegalRow(row)){persistLegal(storageKey,row);needsLegal=false;return true}
  if(!cached?.pending||!validAcceptance(cached.payload)){
   localStorage.removeItem(legalKeyFor(storageKey));needsLegal=true;
   banner(t('Для облака подтвердите условия в аккаунте. Записи остались на устройстве.','Confirm the cloud terms in Account. Entries stay on device.'));
   return false;
  }
  // Store affirmative actions before syncing any planner records. Server records receipt time.
  const result=await api('/sync/batch',{changes:[{section:'settings',itemKey:legalItem,expectedRevision:row?.revision??0,deleted:false,payload:cached.payload}]});
  const saved=result.results?.[0]?.record;
  if(!validLegalRow(saved))throw Error('legal_receipt_not_stored');
  persistLegal(storageKey,saved);needsLegal=false;return true;
 }
 function legalLink(path,ru,en){
  const a=document.createElement('a');a.href=path+(document.documentElement.lang==='en'?'#en':'');a.target='_blank';a.rel='noopener noreferrer';a.textContent=t(ru,en);return a;
 }
 function legalControls(container){
  const box=document.createElement('div');box.className='accountLegal';container.append(box);
  const p=document.createElement('p');p.append(t('Облако необязательно. Не отправляйте медицинские и другие чувствительные данные. ','Cloud is optional. Do not upload health or other sensitive data. '),legalLink('privacy.html','Политика обработки данных','Privacy policy'));box.append(p);
  function check(ru,en,path,linkRu,linkEn){
   const label=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span');
   input.type='checkbox';input.required=true;
   span.append(t(ru,en),' ',legalLink(path,linkRu,linkEn));label.append(input,span);box.append(label);return input;
  }
  const terms=check('Принимаю','I accept the','terms.html','пользовательское соглашение','terms of use');
  const consent=check('Даю отдельное','I give separate','consent.html','согласие на обработку персональных данных','consent to personal data processing');
  return {terms,consent,accepted:()=>terms.checked&&consent.checked};
 }
 function legalLinks(container){
  const box=document.createElement('div');box.className='accountLegal';
  const p=document.createElement('p');p.append(legalLink('privacy.html','Политика обработки данных','Privacy policy'),' · ',legalLink('terms.html','Условия использования','Terms of use'),' · ',legalLink('consent.html','Согласие','Consent'));box.append(p);container.append(box);
 }
 function requireLegal(controls,note){
  if(controls.accepted())return true;
  note.textContent=t('Для облака отдельно подтверди условия и согласие. Локальный планер доступен без аккаунта.','Confirm both the terms and data consent for cloud sync. Local planning remains available without an account.');
  (controls.terms.checked?controls.consent:controls.terms).focus();return false;
 }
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
  const footer=document.querySelector('footer button');
  if(footer&&session)footer.textContent=needsLegal?t('Аккаунт · подтвердить условия','Account · confirm terms'):t('Аккаунт · синхронизация','Account · sync');
 }
 function local(){const db=read(storageKey,null);if(!db||!Array.isArray(db.tasks)||!Array.isArray(db.habits)||!Array.isArray(db.projects))throw Error('missing_local_cache');const records=C.flatten(db),nickname=profileFor(storageKey);if(nickname)records[nicknameRecord]={section:'settings',itemKey:nicknameItem,payload:{nickname},deleted:false};return records}
 function activeEditor(){return document.getElementById('setupHost')?.shadowRoot?.querySelector('dialog')?.open||document.getElementById('dialog')?.open||document.getElementById('accountDialog')?.open||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)}
 function saveRemote(records){
  const prev=read(storageKey,C.empty()), data=C.reconstruct(records,prev);
  // Check planner data through the same structural validator as restore.
  if(typeof window.orbitaAccountValidate==='function'&&!window.orbitaAccountValidate(data))throw Error('invalid_cloud_data');
  write(storageKey,data);storeProfile(storageKey,profileFromRow(records[nicknameRecord]));
  if(typeof window.orbitaAccountApply==='function')window.orbitaAccountApply(data);
 }
 async function sync(doPull=true){
  if(!session||!enabled||needsLegal&&!cachedLegal()?.pending)return;
  if(Date.now()<cooldownUntil){banner(t('Лимит облака. Записи остались на устройстве.','Cloud limit reached. Entries stay on device.'));return}
  if(inFlight){queued=true;return}
  if(activeEditor()){schedule(3000);return}
  inFlight=true;banner(t('Синхронизация…','Syncing…'));
  try{
   let base=read(baseKey,{});takeLegal(base);
   const cached=cachedLegal(),checking=doPull||!validAcceptance(cached?.payload)||cached?.pending;
   const remote=checking?await pull():base;
   if(checking&&!await ensureLegal(takeLegal(remote),cached))return;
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
 function schedule(delay=1800){if(!session||needsLegal&&!cachedLegal()?.pending)return;clearTimeout(timer);timer=setTimeout(()=>{if(!document.hidden)sync(Date.now()-lastPull>300000)},Math.max(delay,cooldownUntil-Date.now()))}
 function logoutLocal(){sessionStorage.removeItem(authKey);localStorage.removeItem(authKey);location.reload()}
 async function enter(result,db,base,remember=false,legalRow=null,pending=null,newNickname=undefined){
  if(!C.uid.test(result.userId)||typeof result.sessionToken!=='string')throw Error('invalid_session');
  const k=guestKey+'.account.'+result.userId;
  // Do not conceal or overwrite the previous local account cache.
  if(db!==null){write(k,db);write(k+'.sync-base',base);storeProfile(k,profileFromRow(base?.[nicknameRecord]))}
  if(newNickname!==undefined)storeProfile(k,newNickname);
  persistLegal(k,legalRow,pending);
  const identity=JSON.stringify({userId:result.userId,sessionToken:result.sessionToken});
  sessionStorage.setItem(authKey,identity);
  if(remember)localStorage.setItem(authKey,identity);else localStorage.removeItem(authKey);
  location.reload();
 }
 function display(){
  if(!enabled)return '';
  return '<button type="button" class="choice" onclick="OrbitaAccount.open()">'+(session?t('Аккаунт и синхронизация','Account and sync'):t('Войти / создать аккаунт','Sign in / create account'))+'</button><small data-orbita-account-status></small>';
 }
 let actionBusy=false;
 function open(create=false){
  if(!enabled||actionBusy)return;
  if(document.getElementById('dialog')?.open)window.submitSheet?.();
  const d=document.getElementById('accountDialog');d.replaceChildren();
  d.classList.toggle('accountPreview',!session);
  d.oncancel=e=>{if(actionBusy)e.preventDefault()};
  const currentNickname=session?profileFor(storageKey):'';
  const heading=document.createElement('h2');heading.textContent=currentNickname?t('Аккаунт · ','Account · ')+currentNickname:t('Аккаунт Орбиты','Orbita account');const head=document.createElement('div');head.className='row accountHead';head.append(heading);d.append(head);
  const close=document.createElement('button');close.type='button';close.textContent=t('Закрыть','Close');close.className='plain';close.onclick=()=>{if(!actionBusy)d.close()};head.append(close);
  const note=document.createElement('p');note.setAttribute('role','status');d.append(note);
  const action=(ru,en,fn,primary=false)=>{const b=document.createElement('button');b.type='button';b.className=primary?'primary':'choice';b.textContent=t(ru,en);b.onclick=async()=>{if(inFlight||actionBusy)return;actionBusy=true;b.disabled=true;try{await fn()}catch(e){note.textContent=e.status===429?t('Лимит облака. Попробуй позже; локальные записи сохранены.','Cloud limit reached. Try later; local entries are safe.'):e.status===401?t('Неверный код или сессия истекла','Invalid code or expired session'):t('Не удалось выполнить. Локальные данные сохранены.','Could not complete. Local entries are safe.')}finally{actionBusy=false;b.disabled=false}};d.append(b);return b};
  if(session){
   note.textContent=status||t('Личные записи хранятся в отдельном профиле этого браузера. Выход не удаляет локальные копии.','Entries are stored in a separate browser profile. Signing out keeps local copies.');
   const nickname=nicknameInput(d,currentNickname);
   action('Сохранить имя / ник','Save name / nickname',async()=>{
    const n=checkNickname(nickname,note);if(n===null)return;
    storeProfile(storageKey,n);d.close();schedule(100);
   });
   if(needsLegal||!validAcceptance(cachedLegal()?.payload)){
    const controls=legalControls(d);
    action('Подключить облачную синхронизацию','Enable cloud sync',async()=>{
     if(!requireLegal(controls,note))return;
     persistLegal(storageKey,null,legalPayload());needsLegal=false;d.close();await sync(true);
    });
   }else action('Синхронизировать сейчас','Sync now',async()=>{d.close();await sync(true)});
   legalLinks(d);
   const request=document.createElement('a');request.href='mailto:msgerasimov1@yandex.ru?subject='+encodeURIComponent(t('Орбита: запрос по персональным данным','Orbita: personal data request'))+'&body='+encodeURIComponent(t('Хочу запросить удаление аккаунта, отзыв согласия или сведения о данных. Идентификатор аккаунта: ','I would like to request account deletion, withdraw consent or access my data. Account ID: ')+session.userId+t('. Пожалуйста, предложите безопасную проверку владения аккаунтом. Секретный код не отправляю.','. Please suggest a secure way to verify ownership. I am not sending my access code.'));request.textContent=t('Запросить удаление или отзыв согласия','Request deletion or withdraw consent');request.className='quiet';d.append(request);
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
   const mode=document.createElement('div');mode.className='segments accountModes';
   for(const [isCreate,ru,en] of [[false,'Войти','Sign in'],[true,'Создать аккаунт','Create account']]){
    const button=document.createElement('button');button.type='button';button.textContent=t(ru,en);
    button.className=isCreate===create?'active':'';button.setAttribute('aria-pressed',String(isCreate===create));button.onclick=()=>open(isCreate);mode.append(button);
   }
   d.insertBefore(mode,note);
   const intro=document.createElement('div');intro.className='accountIntro';
   const symbol=document.createElement('div');symbol.className='accountSymbol';symbol.textContent=create?'✦':'◈';symbol.setAttribute('aria-hidden','true');intro.append(symbol);
   const title=document.createElement('h3');title.textContent=create?t('Одна Орбита для всех устройств','One Orbita for all your devices'):t('Вернуться в свою Орбиту','Return to your Orbita');intro.append(title);
   const desc=document.createElement('p');desc.textContent=create?t('После создания аккаунта ты получишь персональный код. Сохрани его, чтобы открывать свой планер на телефоне и компьютере.','Create an account to receive a personal code. Save it to open your planner on your phone and computer.'):t('Для входа понадобится персональный код. С ним ты сможешь продолжить планирование с другого устройства.','Use your personal code to continue planning on another device.');intro.append(desc);
   d.insertBefore(intro,note);
   note.textContent=t('Без почты и телефона. Гостевой планер останется на этом устройстве.','No email or phone. Guest entries stay here.');
   if(!create){
   const input=document.createElement('input');input.type='password';input.autocomplete='off';input.placeholder=t('Персональный код','Personal code');const codeLabel=document.createElement('label');codeLabel.textContent=t('Персональный код','Personal code');codeLabel.append(input);d.append(codeLabel);
   const rememberLabel=document.createElement('label'),remember=document.createElement('input');remember.type='checkbox';remember.style.width='auto';rememberLabel.append(remember,document.createTextNode(t(' Запомнить вход на личном устройстве',' Remember sign-in on this personal device')));d.append(rememberLabel);
   action('Войти','Sign in',async()=>{
    const result=await api('/auth/login',{recoveryCode:input.value.trim()},null);input.value='';
    // A cached account may have offline edits. Never replace it on login.
    const k=guestKey+'.account.'+result.userId;
    const records=await pull(result.sessionToken),legalRow=takeLegal(records);
    let data=null;
    if(localStorage.getItem(k)){const cached=read(k,null);if(!cached||!Array.isArray(cached.tasks)||!Array.isArray(cached.habits)||!Array.isArray(cached.projects))throw Error('invalid_cache')}
    else{data=C.reconstruct(records,C.empty());if(typeof window.orbitaAccountValidate==='function'&&!window.orbitaAccountValidate(data))throw Error('bad_cloud')}
    if(validLegalRow(legalRow)){await enter(result,data,records,remember.checked,legalRow);return}
    const keep=remember.checked;
    d.replaceChildren();
    const message=document.createElement('p');message.textContent=t('Подключи облако: требуется однократное подтверждение.','Enable cloud sync: one-time confirmation is required.');d.append(message);
    const controls=legalControls(d);
    const proceed=document.createElement('button');proceed.type='button';proceed.className='choice';proceed.textContent=t('Подтвердить и войти','Confirm and sign in');d.append(proceed);
    proceed.onclick=async()=>{if(!requireLegal(controls,message))return;proceed.disabled=true;try{await enter(result,data,records,keep,null,legalPayload())}catch{message.textContent=t('Не удалось сохранить вход. Попробуй снова.','Could not save sign-in. Try again.')}finally{proceed.disabled=false}};
    const cancel=document.createElement('button');cancel.type='button';cancel.className='plain';cancel.textContent=t('Остаться в локальном режиме','Stay in local mode');cancel.onclick=()=>d.close();d.append(cancel);
   },true);
   }else{
   const nickname=nicknameInput(d);
   const rememberLabel=document.createElement('label'),remember=document.createElement('input');remember.type='checkbox';remember.style.width='auto';rememberLabel.append(remember,document.createTextNode(t(' Запомнить вход на личном устройстве',' Remember sign-in on this personal device')));d.append(rememberLabel);
   const controls=legalControls(d);
   action('Получить персональный код','Get personal code',async()=>{
    const n=checkNickname(nickname,note);if(n===null)return;
    if(!requireLegal(controls,note))return;
    if(!confirm(t('Скопировать текущие записи в облако? Локальная копия останется.','Copy current entries to the cloud? Your local copy remains.')))return;
    const accepted=legalPayload(),data=read(guestKey,C.empty()),result=await api('/auth/register',{},null);
    d.replaceChildren();d.classList.remove('accountPreview');
    d.addEventListener('cancel',e=>e.preventDefault(),{once:true});
    const p=document.createElement('p');p.textContent=t('Сохрани этот секретный код в менеджере паролей. Он показывается один раз. Никому не передавай.','Save this secret code in a password manager. Shown once. Do not share it.');d.append(p);
    const code=document.createElement('textarea');code.readOnly=true;code.value=result.recoveryCode;d.append(code);
    const b=document.createElement('button');b.textContent=t('Код сохранён — продолжить','Code saved — continue');b.onclick=async()=>{try{await enter(result,data,{},remember.checked,null,accepted,n)}catch{p.textContent=t('Не удалось сохранить вход. Секретный код позволяет восстановить доступ.','Could not save sign-in. Your secret code can recover access.')}};d.append(b);
   },true);
   }
  }
  if(!d.open)d.showModal();
 }
 window.OrbitaAccount={enabled,storageKey,display,open,schedule,start(){if(enabled){const footer=document.querySelector('footer button');if(footer){footer.textContent=session?t('Аккаунт · синхронизация','Account · sync'):t('Войти / данные','Sign in / data');footer.onclick=open}}if(session){schedule(800);window.addEventListener('focus',()=>schedule(500));window.addEventListener('online',()=>schedule(500));document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(500)})}}};
})();
