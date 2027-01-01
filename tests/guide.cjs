// Run with node tests/guide.cjs. Set CHROME to a Chromium executable if needed.
const {spawn}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const root=path.resolve(__dirname,'..')
const chrome=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'orbita-guide-'))
const server=require('node:http').createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost')
 const file=url.pathname.slice(1)||'index.html'
 if(!/^[a-z0-9.-]+$/.test(file)||!fs.existsSync(path.join(root,file))||file.startsWith('.'))return res.writeHead(404).end()
 const ext=file.split('.').pop()
 res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',html:'text/html',webp:'image/webp',png:'image/png'})[ext]||'application/octet-stream')
 if(file!=='index.html')return res.end(fs.readFileSync(path.join(root,file)))
 const page=fs.readFileSync(path.join(root,file),'utf8')
 res.end(page.replace('<head>',`<head><script>localStorage.clear();localStorage.setItem('orbita.lang', '${url.search==='?en'?'en':'ru'}'); window.onerror=(m,s,l)=>document.title='ERROR '+m+' '+l</script>`)
  .replace('</body>',`<script>window.addEventListener('load',()=>{try{(${suite.toString()})();document.title="PASS"}catch(e){document.title="FAIL "+e.stack}})</script></body>`))
})
function suite(){
 const check=(v,m)=>{if(!v)throw Error(m)}
 const query=q=>modal.querySelector(q), all=q=>[...modal.querySelectorAll(q)]
 const click=q=>{const el=query(q);check(el,'Missing '+q);el.click()}
 const set=(el,v,ev='change')=>{el.value=v;el.dispatchEvent(new Event(ev,{bubbles:true}))}
 const fit=()=>check(modal.scrollWidth<=modal.clientWidth+1,'horizontal overflow')
 if(!location.hash){
 check(db.setupPending,'first launch')

 const setupRoot=document.getElementById('setupHost').shadowRoot
 const findSetup=q=>setupRoot.querySelector(q)
 const tap=(act,k='')=>findSetup('[data-act="'+act+'"]'+(k?'[data-k="'+k+'"]':'')).click()
 const fits=()=>check(findSetup('main').scrollWidth<=findSetup('main').clientWidth+1,'planner width')
 fits()
 check(findSetup('dialog').open,'onboarding opens')
 tap('simple')
 check(!db.setupPending&&order().filter(visible).join()==='plans','quick start')
 document.querySelector('.homeTools button').click()
 tap('preset','1')
 tap('up','plans')
 tap('remove','notes')
 tap('add','events')
 fits()
 tap('apply')
 check(!db.setupPending&&order().filter(visible).join()==='plans,projects,progress,events','planner order')
 const before=localStorage.getItem(key)
 orbitSetup.open()
 tap('preset','2')
 tap('cancel')
 check(localStorage.getItem(key)===before,'cancel layout')
 orbitSetup.open()
 tap('preset','0')
 tap('remove','plans')
 tap('remove','habits')
 check(findSetup('[data-act=apply]').disabled,'empty layout')
 tap('add','plans')
 tap('apply')
 check(order().filter(visible).join()==='plans','simple layout')
 return
 }
 const s=add(mon(today()),-7),n=add(s,7)
 db=initial();db.tasks=[]
 check(validateExtra(db),'old backup')
 const entry=i=>guide.weekEntry(add(s,i),add(s,i))
 check(!entry(3).includes('weekPrompt')&&entry(3).includes('reflection('),'early direct action')
 for(const i of [4,5,6])check(entry(i).includes('weekPrompt'),'Fri-Sun')
 check(entry(4).includes(english?'Review the week':'Подвести итоги недели'),'weekly reminder action')
 db.hiddenReviewDay=add(s,4)
 check(!entry(4).includes('weekPrompt')&&entry(5).includes('weekPrompt'),'hide today')
 delete db.hiddenReviewDay
 db.auto=false;check(!entry(5).includes('weekPrompt'),'off');delete db.auto
 check(!entry(7).includes('weekPrompt'),'empty previous week')
 db.days[s]={gain:'walk'}
 check(entry(7).includes("reflection('"+s+"')")&&!entry(8).includes('weekPrompt'),'Monday targets last week only')
 db.weeks[s]={review:{energy:7}}
 check(entry(4).includes('weekResult(')&&!entry(4).includes('weekPrompt')&&!entry(7).includes('weekPrompt'),'reviewed')
 delete db.weeks[s]
 const sample=document.createElement('div')
 document.body.appendChild(sample);sample.innerHTML=entry(4)
 check(sample.scrollWidth<=sample.clientWidth+1,'prompt width')
 sample.querySelector('.primary').click()
 check(modal.open&&reviewDay===s&&query('#nextReview'),'one click opens review')
 sample.remove()
 db.weeks[add(s,-56)]={review:{energy:1,plus:[1]}}
 db.weeks[add(s,-49)]={review:{energy:6,plus:[1],minus:[0]}}
 db.days[s]={gain:gains[0],loss:drains[1]}
 db.days[add(s,1)]={gain:gains[0],loss:drains[1]}
 db.goals[year(n)]={g:['Goal A','Goal B','','','','',''],v:['Value','','','','','',''],scores:seq(7).map((_,i)=>[i===1?2:1,null,null,null,null,null,null])}
 reflection(s)
 click('.numbers button:nth-child(8)');click('#nextReview')
 check(query('button[onclick*="pace"]').compareDocumentPosition(query('button[onclick*="plus"]'))&4,'pace before factors')
 click('button[onclick*="plus"]');all('button[onclick*="plus"]')[1].click()
 click('#main_plus button:nth-child(2)')
 click('button[onclick*="minus"]')
 set(all('textarea')[1],'Meetings <img src=x>','input')
 click('#main_minus button:nth-child(2)');fit()
 click('#nextReview');click('#nextReview');click('#nextReview')
 const r=db.weeks[s].review,h=guide.historyFor(s)
 check(r.main_plus===1&&r.main_minus==='Meetings <img src=x>','primary choices')
 check(h.count===2&&h.plus[0].n===2&&h.plus[0].main===1&&mean(h.plus[0].energy)===7,'weekly counts exclude diary & old weeks')
 check(!query('img')&&query('#guideCards').textContent.includes('Meetings'),'escaped custom reason')
 check(all('.guideItem').length===3&&query('#guideCards').textContent.includes('Goal B'),'ranked goal')
 query('.guideStats').open=true;fit()
 click('.guideItem button');click('.guideItem:nth-child(2) button')
 set(query('.guideItem textarea'),'Walk','input')
 set(query('.guideItem select'),'2')
 click('.flowBtns button');fit()
 check(query('.guideItem textarea').value==='Walk','edits retained')
 click('form > button.primary')
 check(db.tasks.length===2&&db.tasks[0].date===add(n,2)&&db.tasks[0].kind===0&&db.tasks[1].kind===1,'day + week')
 weekResult(s)
 check(all('.guideItem .pill').length===1,'no repeat')
 click('.guideActions button:last-child');click('.flowBtns button');click('form > button.primary')
 db=JSON.parse(localStorage.getItem(key));weekResult(s)
 check(!!query('.guideItem.row'),'skip persisted')
 click('.guideItem.row button');check(!!query('.guideItem .pill'),'restore suggestion')
 reflection(n)
 const selects=all('.guideStats select')
 check(selects.length===4,'feedback')
 set(selects[0],'0');set(selects[1],'0')
 set(selects[2],'1');set(selects[3],'2');set(selects[2],'2')
 click('.numbers button:nth-child(6)');click('#nextReview')
 all('button[onclick*="plus"]')[1].click()
 click('#nextReview');click('#nextReview');click('#nextReview')
 check(db.weeks[n].review.main_plus===1,'sole pick')
 check(query('#guideCards').textContent.includes('Walk'),'use feedback')
 check(guide.historyFor(n).results.filter(x=>x.effect!=null).length===1,'no effect for skipped action')
 check(validateExtra(JSON.parse(localStorage.getItem(key))),'round trip')
 db=JSON.parse(localStorage.getItem(key))
 reflection(n)
 check(query('.guideStats select').value==='0'&&all('.guideStats select')[1].value==='0','restored outcome')
 const invalid=structuredClone(db)
 Object.values(invalid.weeks[n].review.outcomes)[0].effect=20
 check(!validateExtra(invalid),'bad outcome rejected')
 reflection(s);click('#nextReview');all('button[onclick*="plus"]')[1].click()
 check(draft.main_plus==null,'stale primary removed')
 report(0,s);fit();report(1,s);fit()
 db.weeks[n].mode=2;weekResult(s);check(!query('.guideItem'),'rest mode')
 db.weeks[n].mode=0;delete db.weeks[n].skippedIdeas
 db.tasks.push(...[1,2].map(i=>({id:id(),date:n,area:0,kind:1,name:'task'+i})))
 weekResult(s);click('.guideItem button')
 check(query('.guideItem select').value!=='-1','full focus list')
 click('.flowBtns button');click('form > button.primary')
 check(modal.open&&db.tasks.length===4,'no silent assignment when full')
 set(query('.guideItem select'),'4')
 click('form > button.primary');check(db.tasks.length===5&&db.tasks[4].date===add(n,4),'scheduled instead of fourth focus')
 check(!document.title.startsWith('ERROR'),'uncaught browser error '+document.title)
}
server.listen(0,'127.0.0.1',async()=>{
 try{
  for(const [lang,width,hash] of [['ru',375,''],['en',1200,''],['ru',375,'#resource'],['en',1200,'#resource']]){
   const url='http://127.0.0.1:'+server.address().port+'/?'+lang+hash
   const p=spawn(chrome,['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--user-data-dir='+profile,'--window-size='+width+',850','--dump-dom',url],{windowsHide:true,timeout:30000})
   let out='',err=''
   p.stdout.setEncoding('utf8').on('data',d=>out+=d);p.stderr.on('data',d=>err+=d)
   await new Promise((resolve,reject)=>{p.once('close',resolve);p.once('error',reject)})
   const result=out.match(/<title>([\s\S]*?)<\/title>/)?.[1]
   console.log(lang,hash||'setup',result||err.slice(-600))
   if(result!=='PASS')process.exitCode=1
  }
 }finally{server.close();fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200})}
})
