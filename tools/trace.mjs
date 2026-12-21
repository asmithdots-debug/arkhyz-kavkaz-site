import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
for(let k=1;k<=3;k++){ // три холодных старта, как в сбоях
 const prof=fs.mkdtempSync(path.join(os.tmpdir(),'kvs-')),ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','about:blank'],{stdio:'ignore'});
 let port;for(let i=0;i<900&&!port;i++){try{port=fs.readFileSync(prof+'/DevToolsActivePort','utf8').split('\n')[0]}catch{await sleep(50)}}
 const t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page'),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0,T0=Date.now();const P={},R={},L=[];const log=s=>L.push(((Date.now()-T0)/1000).toFixed(1)+'с '+s);
 ws.onmessage=m=>{const d=JSON.parse(m.data),p=d.params;if(P[d.id]){P[d.id](d.result);delete P[d.id];return}
  if(d.method==='Network.requestWillBeSent'&&/tlintegration|met\.no|app\.js/.test(p.request.url)){R[p.requestId]=p.request.url.replace(/^.*\//,'').slice(0,90);log('→ '+R[p.requestId])}
  if(d.method==='Network.responseReceived'&&R[p.requestId])log('← '+p.response.status+' '+R[p.requestId].slice(0,28));
  if(d.method==='Network.loadingFinished'&&R[p.requestId])log('✓ '+p.encodedDataLength+'б '+R[p.requestId].slice(0,28));
  if(d.method==='Network.loadingFailed'&&R[p.requestId])log('✗ '+p.errorText+' '+(p.canceled?'(отменён) ':'')+R[p.requestId].slice(0,28));
  if(d.method==='Runtime.exceptionThrown')log('ОШИБКА JS '+(p.exceptionDetails.exception?.description||'').slice(0,200));
  if(d.method==='Page.frameNavigated'&&!p.frame.parentId)log('навигация '+p.frame.url)};
 const S=(method,params={})=>new Promise(r=>{P[++id]=r;ws.send(JSON.stringify({id,method,params}))});
 await S('Network.enable');await S('Runtime.enable');await S('Page.enable');T0=Date.now();await S('Page.navigate',{url:process.argv[2]});let ok;
 while(!ok&&Date.now()-T0<60000){ok=(await S('Runtime.evaluate',{returnByValue:true,expression:"/обновлены/.test(document.querySelector('#priceStamp')?.textContent||'')"})).result.value;await sleep(100)}
 log(ok?'ЦЕНЫ ЕСТЬ':'ЦЕН НЕТ '+JSON.stringify((await S('Runtime.evaluate',{returnByValue:true,expression:"({vis:document.visibilityState,online:navigator.onLine,rs:document.readyState,stamp:document.querySelector('#priceStamp')?.textContent,scripts:[...document.scripts].map(s=>s.src).filter(Boolean),config:typeof CONFIG,cookie:document.querySelector('#cookie')?.hidden})"})).result.value));
 console.log('--- старт '+k+'\n'+L.join('\n'));ws.close();ch.kill()}
process.exit(0)
