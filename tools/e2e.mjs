// node tools/e2e.mjs URL — прогон сайта в отдельном headless Chrome настоящими кликами
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const URL0=process.argv[2],OUT=process.argv[3]||'shots';const prof=fs.mkdtempSync(path.join(os.tmpdir(),'kvk-'));
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','about:blank'],{stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));let port;for(let i=0;i<450&&!port;i++){try{port=fs.readFileSync(prof+'/DevToolsActivePort','utf8').split('\n')[0]}catch{await wait(100)}}
const tab=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page');
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const P={},R={},errs=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&P[d.id]){P[d.id](d.result||d);delete P[d.id]}if(d.method==='Network.requestWillBeSent')R[d.params.requestId]=d.params.request.url.split('?')[0];if(d.method==='Network.loadingFailed')console.log('сеть:',d.params.errorText,R[d.params.requestId]);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text)};
const S=(method,params={})=>new Promise(r=>{P[++id]=r;ws.send(JSON.stringify({id,method,params}))});
const J=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value};
const until=async(e,ms=20000)=>{const t=Date.now();while(Date.now()-t<ms){if(await J(e))return true;await wait(100)}throw Error('таймаут: '+e)};
const click=async sel=>{await J(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'center',behavior:'instant'})`);await wait(150);const p=await J(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);for(const type of['mousePressed','mouseReleased'])await S('Input.dispatchMouseEvent',{type,x:p[0],y:p[1],button:'left',clickCount:1})};
const shot=async(n,sel)=>{if(sel)await J(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'start',behavior:'instant'})`);await J(`Promise.all([...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&i.src}).map(i=>i.decode().catch(()=>0)))`);await wait(250);const r=await S('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(`${OUT}/${n}.jpg`,Buffer.from(r.data,'base64'))};
const size=(w,h,m)=>S('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:m});
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'OK  ':'FAIL',n,x)};
const av=async(a,b,n)=>{const u=new URL('https://ru-ibe.tlintegration.ru/ApiWebDistribution/BookingForm/hotel_availability');for(const[k,v]of Object.entries({'criterions[0].hotels[0].code':'61714','criterions[0].dates':a+';'+b,'criterions[0].adults':n,include_rates:'true',language:'ru-RU',currency:'RUB'}))u.searchParams.set(k,v);const o={};for(const s of(await(await fetch(u)).json()).room_stays){const c=s.room_types[0].code;o[c]=Math.min(o[c]??1e9,s.total.price_after_tax)}return o};
const cards=()=>J(`Object.fromEntries([...document.querySelectorAll('[data-price]')].map(e=>[e.dataset.price,e.innerText.replace(/\\s+/g,' ')]))`);
const pick=async(a,b)=>{await click('#range');await until(`!document.querySelector('#cal').hidden`);for(let i=0;i<14&&!await J(`!!document.querySelector('[data-d="${a}"]')`);i++)await click('[data-nav="1"]');await until(`!document.querySelector('[data-d="${a}"]').disabled`);await click(`[data-d="${a}"]`);ok('календарь открыт после первой даты',await J(`!document.querySelector('#cal').hidden`));await click(`[data-d="${b}"]`);await until(`!document.querySelector('.pr-load')&&!!document.querySelector('#prices article,#prices .pr-msg')`)};
try{
 await S('Network.enable');await S('Runtime.enable');await S('Page.enable');await size(1440,1000,false);await S('Page.navigate',{url:URL0});
 const T0=Date.now(),sec=()=>((Date.now()-T0)/1000).toFixed(1)+'с';
 await until(`/обновлены/.test(document.querySelector('#priceStamp')?.textContent||'')`,90000);console.log('цены появились за',sec());
 await until(`document.readyState==='complete'`,90000);console.log('страница загружена за',sec());
 ok('страница сверху',await J('scrollY')===0);await J(`document.querySelector('#cookieNo').click()`);
 ok('порядок категорий',true,(await J(`[...document.querySelectorAll('.room h3')].map(e=>e.innerText)`)).join(' | '));
 const c0=await cards();ok('цены «от» у всех 6',Object.values(c0).every(x=>/^от [\d ]+ ₽/.test(x)),JSON.stringify(c0));
 await J(`document.querySelectorAll('.room img,.shot img').forEach(i=>i.loading='eager')`);await until(`[...document.querySelectorAll('.room img')].every(i=>i.complete)`,60000);
 ok('битых фото нет',await J(`[...document.querySelectorAll('.room img')].filter(i=>!i.naturalWidth).length`)===0);
 ok('битых фото в карточках нет',await J(`(async()=>{const a=[...document.querySelectorAll('.shot img,#food img')];a.forEach(i=>i.loading='eager');await Promise.all(a.map(i=>i.decode().catch(()=>0)));return a.filter(i=>!i.naturalWidth).length})()`)===0);
 const hh=await J(`[...document.querySelectorAll('.card--ph')].map(e=>Math.round(e.offsetHeight))`);ok('карточки не растянуты',Math.max(...hh)<360,hh.join(','));
 const mz=await J(`[...document.querySelectorAll('.mosaic')].map(e=>+(e.scrollHeight/e.offsetWidth).toFixed(2))`);ok('блоки фото не растянуты',Math.max(...mz)<=1.05,mz.join(','));
 await shot('why','#why .grid2');
 {const n=await J(`document.querySelectorAll('.shot').length`);let good=0;for(let i=1;i<=n;i++){const s=`#why .card--ph:nth-child(${i}) .shot`;await click(s);await wait(200);const x=await J(`document.querySelector('#lbCnt').textContent`),total=+x.split('/')[1];await click('.lb__f');await wait(100);const y=await J(`document.querySelector('#lbCnt').textContent`);if(x.startsWith('1 /')&&total>1&&y.startsWith('2 /'))good++;else console.log(s,x,y);await click('.lb__x')}
 ok('карусель открывается с каждой карточки',n===6&&good===6,good+' из '+n);}
 {const q=await J(`(()=>{const e=document.querySelector('#why .card--ph .shot');e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return [r.x+r.width*.7,r.y+r.height/2]})()`);await S('Input.dispatchMouseEvent',{type:'mouseMoved',x:q[0],y:q[1]});await until(`getComputedStyle(document.querySelector('#why .card--ph .shot__n')).opacity==='1'`);ok('при наведении фото проясняется',await J(`getComputedStyle(document.querySelector('#why .card--ph .shot__blur')).opacity`)<.1);await shot('hover');await S('Input.dispatchMouseEvent',{type:'mouseMoved',x:5,y:500})}
await shot('incl','.incl');await shot('food','#food');await shot('pool','#pool');await click('#food img');await wait(400);await shot('lb');ok('карусель завтраков открыта',/^1 \/ /.test(await J(`document.querySelector('#lbCnt').textContent`)));await click('.lb__x');
 await shot('r1','#rooms .rooms');await shot('r3','#room-standard');
 await click('#range');await until(`!!document.querySelector('[data-d="2026-12-31"]')`);await wait(300);
 ok('31 дек закрыто для заезда',await J(`document.querySelector('[data-d="2026-12-31"]').disabled`));await shot('cal');await click('#range');
 await pick('2027-01-14','2027-01-17');
 let api=await av('2027-01-14','2027-01-17','2'),c=await cards();const num=x=>+((x.match(/^([\d ]+) ₽/)||[])[1]||'0').replace(/ /g,'');
 ok('цены карточек = TravelLine (2 гостя)',Object.keys(c).every(k=>num(c[k])===(api[k]||0)),JSON.stringify(c));
 await J(`{const s=document.querySelector('#adults');s.value='3';s.dispatchEvent(new Event('change'))}`);await until(`/доп\\. место/.test(document.querySelector('#prices').innerText)`);
 api=await av('2027-01-14','2027-01-17','3');c=await cards();ok('цены карточек = TravelLine (3 гостя)',Object.keys(c).every(k=>num(c[k])===(api[k]||0)),await J(`document.querySelector('.of__p').innerText.replace(/\\n/g,' ')`));
 await shot('r4','#room-standard');await shot('p1','#booking');
 const none=Object.keys(c).find(k=>!api[k]);if(none){await click(`[data-book="${none}"]`);await until(`!document.querySelector('#cal').hidden`);ok('«Другие даты» открывает календарь',true,none);await click('#range')}
 const yes=Object.keys(api)[0];await click(`[data-book="${yes}"]`);await until(`document.querySelector('#pr-${yes}').classList.contains('pr--hl')`);await until(`(async()=>{const e=document.querySelector('#pr-${yes}'),a=e.getBoundingClientRect();await new Promise(r=>setTimeout(r,250));const b=e.getBoundingClientRect();return a.top===b.top&&b.top>=0&&b.bottom<=innerHeight})()`);ok('«Забронировать» ведёт к номеру',true,yes);
 await click('#range');await click('[data-clear]');await until(`[...document.querySelectorAll('[data-price]')].every(e=>/^от/.test(e.innerText.trim()))`,15000).catch(async e=>{console.log(JSON.stringify(await cards()),await J(`document.querySelector('#range').value+'|'+document.querySelector('#cal').hidden`));throw e});ok('сброс возвращает «от»',true);
 await J(`document.querySelector('#cal').hidden||document.querySelector('#range').click()`);
 await size(390,844,true);await wait(400);ok('нет горизонтальной прокрутки на 390px',await J('document.documentElement.scrollWidth')<=390);await shot('m1','#room-improved');const hm=await J(`[...document.querySelectorAll('.card--ph')].map(e=>Math.round(e.offsetHeight))`);ok('карточки на телефоне не растянуты',Math.max(...hm)<420,hm.join(','));await shot('m2','#why .grid2');await shot('m3','#food');
 await S('Network.setBlockedURLs',{urls:['*room_type_availability_2*']});await S('Page.navigate',{url:URL0+'?retry'});await until(`location.search==='?retry'&&document.readyState!=='loading'&&performance.getEntriesByType('resource').some(r=>r.name.includes('room_type_availability_2'))`,60000);await S('Network.setBlockedURLs',{urls:[]});await until(`/обновлены/.test(document.querySelector('#priceStamp').textContent)`,60000);ok('после сбоя TravelLine цены догружаются сами',true);
 ok('ошибок JS нет',!errs.length,errs.join('; '));
}catch(e){bad++;console.log(await J(`JSON.stringify({rs:document.readyState,stamp:document.querySelector('#priceStamp')?.textContent,slow:performance.getEntriesByType('resource').filter(r=>r.duration>3000).map(r=>r.name.split('?')[0].slice(-60)+' '+Math.round(r.duration))})`).catch(()=>''));console.log('FAIL',e.message,errs.join('; '))}
ws.close();ch.kill();console.log(bad?`ПРОБЛЕМ: ${bad}`:'ВСЁ ПРОШЛО');process.exit(bad?1:0);
