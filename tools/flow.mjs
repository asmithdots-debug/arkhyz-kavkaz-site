// node tools/e2e.mjs URL — прогон сайта в отдельном headless Chrome настоящими кликами
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const URL0=process.argv[2],OUT=process.argv[3]||'shots';const prof=path.join(os.tmpdir(),'kvk-flow-'+(process.argv[4]?Buffer.from(process.argv[4]).toString('hex').slice(0,12):'all'));fs.mkdirSync(prof,{recursive:true});fs.rmSync(prof+'/DevToolsActivePort',{force:true});
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','--mute-audio','about:blank'],{stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));let port;for(let i=0;i<450&&!port;i++){try{port=fs.readFileSync(prof+'/DevToolsActivePort','utf8').split('\n')[0]}catch{await wait(100)}}
const tab=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page');
const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;setTimeout(()=>{console.log('FAIL лимит времени');console.log('ПРОБЛЕМ: 1');ch.kill();process.exit(1)},280000);ws.onclose=()=>{console.log('FAIL браузер закрылся');process.exit(1)};const P={},R={},errs=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&P[d.id]){P[d.id](d.result||d);delete P[d.id]}if(d.method==='Network.requestWillBeSent')R[d.params.requestId]=d.params.request.url.split('?')[0];if(d.method==='Network.loadingFailed')console.log('сеть:',d.params.errorText,R[d.params.requestId]);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text)};
const S=(method,params={})=>new Promise(r=>{P[++id]=r;ws.send(JSON.stringify({id,method,params}))});
const J=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value};
const until=async(e,ms=20000)=>{const t=Date.now();while(Date.now()-t<ms){if(await J(e))return true;await wait(100)}throw Error('таймаут: '+e)};
const click=async sel=>{await J(`dispatchEvent(new Event('pointerdown'))`);await J(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'center',behavior:'instant'})`);await wait(150);const p=await J(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);for(const type of['mousePressed','mouseReleased'])await S('Input.dispatchMouseEvent',{type,x:p[0],y:p[1],button:'left',clickCount:1})};
const shot=async(n,sel)=>{if(sel)await J(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'start',behavior:'instant'})`);await J(`Promise.race([new Promise(r=>setTimeout(r,4000)),Promise.all([...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&i.src}).map(i=>i.decode().catch(()=>0)))])`);await wait(250);const r=await S('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(`${OUT}/${n}.jpg`,Buffer.from(r.data,'base64'))};
const top=async sel=>J(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}),r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return h===e||e.contains(h)?'доступно':'перекрыто: '+(h?h.tagName+'.'+h.className:'вне экрана')})()`);
const size=(w,h,m)=>S('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:m});
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'OK  ':'FAIL',n,x)};
const av=async(a,b,n)=>{const u=new URL('https://ru-ibe.tlintegration.ru/ApiWebDistribution/BookingForm/hotel_availability');for(const[k,v]of Object.entries({'criterions[0].hotels[0].code':'61714','criterions[0].dates':a+';'+b,'criterions[0].adults':n,include_rates:'true',language:'ru-RU',currency:'RUB'}))u.searchParams.set(k,v);const o={};for(const s of(await(await fetch(u)).json()).room_stays){const c=s.room_types[0].code;o[c]=Math.min(o[c]??1e9,s.total.price_after_tax)}return o};
const cards=()=>J(`Object.fromEntries([...document.querySelectorAll('[data-price]')].map(e=>[e.dataset.price,e.innerText.replace(/\\s+/g,' ')]))`);
const pick=async(a,b)=>{await click('#range');await until(`!document.querySelector('#cal').hidden`);for(let i=0;i<14&&!await J(`!!document.querySelector('[data-d="${a}"]')`);i++)await click('[data-nav="1"]');await until(`!document.querySelector('[data-d="${a}"]').disabled`);await click(`[data-d="${a}"]`);ok('календарь открыт после первой даты',await J(`!document.querySelector('#cal').hidden`));await click(`[data-d="${b}"]`);await until(`!document.querySelector('.pr-load')&&!!document.querySelector('#prices article,#prices .pr-msg')`)};
const m=process.argv[4]==='телефон',W=m?390:process.argv[4]==='ноутбук'?1280:1440,H=m?844:W===1280?680:900;
const tap=async sel=>{const p=await J(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
 if(m)await Promise.all([S('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p[0],y:p[1]}]}),S('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})]);
 else await Promise.all(['mousePressed','mouseReleased'].map(type=>S('Input.dispatchMouseEvent',{type,x:p[0],y:p[1],button:'left',clickCount:1})));await wait(120)};
const still=()=>until(`(async()=>{const a=scrollY;await new Promise(r=>setTimeout(r,250));return a===scrollY})()`);
const go=async sel=>{await J(`dispatchEvent(new Event('pointerdown'));document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'center',behavior:'instant'})`);await wait(150)};
const vals=()=>J(`[...document.querySelectorAll('[data-range]')].map(e=>e.value)`);
const open_=()=>J(`!document.querySelector('#cal').hidden`);
try{
 await S('Network.enable');await S('Network.setBlockedURLs',{urls:['*hero.mp4*','*map-widget*']});await S('Runtime.enable');await S('Page.enable');await size(W,H,m);await S('Page.navigate',{url:URL0});
 await until(`!!document.documentElement?.dataset?.prices`,80000);await J(`(()=>{const c=document.querySelector('#cookie');if(!c.hidden)document.querySelector('#cookieNo').click()})()`);await wait(300);
 await shot('f-hero-'+W);
 const N=(await vals()).length;ok('полей дат на странице 9',N===9,N);
 await go('#search .btn');await tap('#search .btn');await wait(300);ok('«Найти номер» без дат открывает календарь',await open_());await still();await shot('f-cal-'+W);
 const days=await J(`[...document.querySelectorAll('.cal__d:not(:disabled)')].filter(e=>e.offsetWidth).map(e=>e.dataset.d)`),seen={};
 for(const d of days){const r=await top(`[data-d="${d}"]`);seen[r]=(seen[r]||0)+1}ok('все даты нажимаются',days.length>5&&Object.keys(seen).join()==='доступно',JSON.stringify(seen));
 await tap('[data-close]');ok('календарь закрывается',!await open_());
 const pick=async(sel,a,b)=>{await go(sel);await tap(sel);if(!await open_())throw Error('календарь не открылся: '+sel);await still();
  for(let i=0;i<14&&!await J(`(e=>!!e&&e.offsetWidth>0)(document.querySelector('[data-d="${a}"]'))`);i++)await tap('[data-nav="1"]');await until(`!document.querySelector('[data-d="${a}"]').disabled`);
  await tap(`[data-d="${a}"]`);if(!await open_())throw Error('закрылся после первой даты: '+sel);await tap(`[data-d="${b}"]`);await wait(400);await until(`!/Проверяем/.test(document.querySelector('#status').textContent)`)};
 const plan=[['#range','2027-01-14','2027-01-17','14 янв'],['#rangeRooms','2027-01-18','2027-01-20','18 янв'],['#d-standard','2027-01-21','2027-01-23','21 янв'],['#rangeWeather','2027-01-14','2027-01-17','14 янв']];
 for(const [sel,a,b,x] of plan){await pick(sel,a,b);const v=await vals();ok(`даты из ${sel} подставились во все поля`,v.every(y=>y.startsWith(x)),v[0])}
 ok('погода видна в обоих местах',await J(`[...document.querySelectorAll('[data-weather]')].every(e=>!e.hidden)`));
 const num=x=>+((x.match(/([\d ]+) ₽/)||[])[1]||'0').replace(/ /g,''),cards=()=>J(`Object.fromEntries([...document.querySelectorAll('[data-price]')].map(e=>[e.dataset.price,e.innerText.replace(/\s+/g,' ').trim()]))`);
 let api=await av('2027-01-14','2027-01-17','2'),c=await cards();ok('цены в карточках = TravelLine, 2 гостя',Object.keys(c).length===6&&Object.keys(c).every(k=>num(c[k])===(api[k]||0)),JSON.stringify(c));
 const link=await J(`document.querySelector('[data-offers="377006"] .btn')?.href||''`),u=new URL(link||'x:');ok('ссылка бронирования',u.searchParams.get('date')==='2027-01-14'&&u.searchParams.get('nights')==='3'&&u.searchParams.get('room-type')==='377006'&&!!u.searchParams.get('special-offer'),[...u.searchParams].join(' '));
 ok('у занятых категорий сообщение',await J(`[...document.querySelectorAll('.room--no')].every(e=>/занята/.test(e.innerText))`),await J(`document.querySelectorAll('.room--no').length`));
 await J(`{const s=document.querySelectorAll('[data-adults]')[1];s.value='3';s.dispatchEvent(new Event('change',{bubbles:true}))}`);await until(`/доп\\. место/.test(document.querySelector('.offers').innerText+[...document.querySelectorAll('.offers')].map(e=>e.innerText).join())`);
 api=await av('2027-01-14','2027-01-17','3');c=await cards();ok('цены = TravelLine, 3 гостя',Object.keys(c).every(k=>num(c[k])===(api[k]||0)));ok('гости одинаковы везде',await J(`[...document.querySelectorAll('[data-adults]')].every(s=>s.value==='3')`));
 await go('#search .btn');await tap('#search .btn');await until(`(()=>{const r=document.querySelector('#booking').getBoundingClientRect();return r.top>=0&&r.top<innerHeight*.4})()`,8000).then(()=>ok('«Найти номер» ведёт к номерам',true),()=>ok('«Найти номер» ведёт к номерам',false));await still();await shot('f-rooms-'+W);
 await go('#room-improved .room__bk');await shot('f-card-'+W);await go('#rangeWeather');await shot('f-weather-'+W);
 await tap('#rangeWeather');await wait(200);await tap('[data-clear]');ok('сброс очищает все поля',(await vals()).every(v=>!v)&&Object.values(await cards()).every(x=>/^от/.test(x)));await tap('[data-close]');
 ok('нет горизонтальной прокрутки',await J('document.documentElement.scrollWidth')<=W);ok('ошибок JS нет',!errs.length,errs.join('; '));
}catch(e){bad++;console.log('FAIL',e.message,errs.join('; '))}
ws.onclose=null;ws.close();ch.kill();console.log(bad?`ПРОБЛЕМ: ${bad}`:'ВСЁ ПРОШЛО');process.exit(bad?1:0);
