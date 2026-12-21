// node tools/e2e.mjs URL — прогон сайта в отдельном headless Chrome настоящими кликами
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const URL0=process.argv[2],OUT=process.argv[3]||'shots';const prof=path.join(os.tmpdir(),'kvk-stories-'+(process.argv[4]?Buffer.from(process.argv[4]).toString('hex').slice(0,12):'all'));fs.mkdirSync(prof,{recursive:true});fs.rmSync(prof+'/DevToolsActivePort',{force:true});
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','--mute-audio','about:blank'],{stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));let port;for(let i=0;i<450&&!port;i++){try{port=fs.readFileSync(prof+'/DevToolsActivePort','utf8').split('\n')[0]}catch{await wait(100)}}
const tab=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page');
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;setTimeout(()=>{console.log('FAIL лимит времени');console.log('ПРОБЛЕМ: 1');ch.kill();process.exit(1)},170000);ws.onclose=()=>{console.log('FAIL браузер закрылся');process.exit(1)};const P={},R={},errs=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&P[d.id]){P[d.id](d.result||d);delete P[d.id]}if(d.method==='Network.requestWillBeSent')R[d.params.requestId]=d.params.request.url.split('?')[0];if(d.method==='Network.loadingFailed')console.log('сеть:',d.params.errorText,R[d.params.requestId]);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text)};
const S=(method,params={})=>new Promise(r=>{P[++id]=r;ws.send(JSON.stringify({id,method,params}))});
const J=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value};
const until=async(e,ms=20000)=>{const t=Date.now();while(Date.now()-t<ms){if(await J(e))return true;await wait(100)}throw Error('таймаут: '+e)};
const click=async sel=>{await J(`dispatchEvent(new Event('pointerdown'))`);await J(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'center',behavior:'instant'})`);await wait(150);const p=await J(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);await Promise.all(['mousePressed','mouseReleased'].map(type=>S('Input.dispatchMouseEvent',{type,x:p[0],y:p[1],button:'left',clickCount:1})))};
const shot=async(n,sel)=>{if(sel)await J(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'start',behavior:'instant'})`);await J(`Promise.race([new Promise(r=>setTimeout(r,4000)),Promise.all([...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&i.src}).map(i=>i.decode().catch(()=>0)))])`);await wait(250);const r=await S('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(`${OUT}/${n}.jpg`,Buffer.from(r.data,'base64'))};
const top=async sel=>J(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}),r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return h===e||e.contains(h)?'доступно':'перекрыто: '+(h?h.tagName+'.'+h.className:'вне экрана')})()`);
const size=(w,h,m)=>S('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:m});
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'OK  ':'FAIL',n,x)};
const av=async(a,b,n)=>{const u=new URL('https://ru-ibe.tlintegration.ru/ApiWebDistribution/BookingForm/hotel_availability');for(const[k,v]of Object.entries({'criterions[0].hotels[0].code':'61714','criterions[0].dates':a+';'+b,'criterions[0].adults':n,include_rates:'true',language:'ru-RU',currency:'RUB'}))u.searchParams.set(k,v);const o={};for(const s of(await(await fetch(u)).json()).room_stays){const c=s.room_types[0].code;o[c]=Math.min(o[c]??1e9,s.total.price_after_tax)}return o};
const cards=()=>J(`Object.fromEntries([...document.querySelectorAll('[data-price]')].map(e=>[e.dataset.price,e.innerText.replace(/\\s+/g,' ')]))`);
const pick=async(a,b)=>{await click('#range');await until(`!document.querySelector('#cal').hidden`);for(let i=0;i<14&&!await J(`!!document.querySelector('[data-d="${a}"]')`);i++)await click('[data-nav="1"]');await until(`!document.querySelector('[data-d="${a}"]').disabled`);await click(`[data-d="${a}"]`);ok('календарь открыт после первой даты',await J(`!document.querySelector('#cal').hidden`));await click(`[data-d="${b}"]`);await until(`!document.querySelector('.pr-load')&&!!document.querySelector('#prices article,#prices .pr-msg')`)};
const full=process.argv[4]==='full';
try{
 await S('Network.enable');await S('Network.setBlockedURLs',{urls:['*hero.mp4*','*yandex*']});await S('Runtime.enable');await S('Page.enable');await size(full?390:1280,full?844:900,full);await S('Page.navigate',{url:URL0});
 await until(`!!document.querySelector('.sv')`,60000);await J(`(()=>{const c=document.querySelector('#cookie');if(!c.hidden)document.querySelector('#cookieNo').click()})()`);
 await shot('st-row-'+(full?'full':'empty'),'#reviews');
 const n=await J(`document.querySelectorAll('.st').length`),lab=()=>J(`(()=>{const u=[...document.querySelectorAll('.sv__b u')];return document.querySelector('.sv__h b').textContent+'|'+(document.querySelector('.sv__m video')?'video':document.querySelector('.sv__m img')?'photo':'empty')+'|'+u.map(x=>Math.round(parseFloat(x.style.width))).join(',')})()`);
 await click('.st');ok('история открывается',await J(`!document.querySelector('.sv').hidden`),await lab());
 if(!full){ok('пустая история показывает приглашение',/empty/.test(await lab()));ok('ссылка нажимается',await top('.sv__e a')==='доступно',await top('.sv__e a'));await shot('st-empty')}
 else{
  ok('кружков два',n===2);await until(`document.querySelector('.sv__m video')?.currentTime>0.3`);ok('видео играет',true,await lab());await shot('st-video');
  const key=async k=>{await S('Input.dispatchKeyEvent',{type:'keyDown',key:k});await S('Input.dispatchKeyEvent',{type:'keyUp',key:k});await wait(200)};
  await J(`(()=>{let d=0;window.__tap=[];addEventListener('pointerdown',e=>d=e.timeStamp,true);addEventListener('pointerup',e=>__tap.push(Math.round(e.timeStamp-d)),true)})()`);
  await click('.sv__n');await wait(250);ok('касание справа — следующее',/photo\|100,/.test(await lab()),await lab());console.log('длительность касания, мс:',await J('__tap.join()'));await shot('st-photo');
  await click('.sv__p');await wait(250);ok('касание слева — предыдущее',/video/.test(await lab()),await lab());await click('.sv__n');await wait(300);
  await S('Input.dispatchMouseEvent',{type:'mousePressed',x:300,y:400,button:'left',clickCount:1});await wait(500);const a=await J(`document.querySelectorAll('.sv__b u')[1].style.width`);await wait(900);const b=await J(`document.querySelectorAll('.sv__b u')[1].style.width`);await S('Input.dispatchMouseEvent',{type:'mouseReleased',x:300,y:400,button:'left',clickCount:1});await wait(200);
  ok('удержание ставит на паузу',a===b,a+' '+b);ok('после паузы та же история',/photo/.test(await lab()),await lab());
  await until(`document.querySelector('.sv__h b').textContent==='Горы'`,20000);ok('фото само переходит к следующей истории',true,await lab());
  await key('ArrowRight');ok('после последней закрывается',await J(`document.querySelector('.sv').hidden`));ok('просмотренные отмечены',await J(`document.querySelectorAll('.st--seen').length`)===2);await click('.st')}
 await click('.sv__x');ok('крестик закрывает',await J(`document.querySelector('.sv').hidden`));ok('ошибок JS нет',!errs.length,errs.join('; '));
}catch(e){bad++;console.log('FAIL',e.message,errs.join('; '))}
ws.onclose=null;ws.close();ch.kill();console.log(bad?`ПРОБЛЕМ: ${bad}`:'ВСЁ ПРОШЛО');process.exit(bad?1:0);
