(()=>{
const C=window.CONFIG,S=window.SITE,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* Страница всегда открывается сверху */
try{history.scrollRestoration='manual'}catch(e){}
if(!location.hash)window.scrollTo(0,0);
/* ---- Яндекс Метрика (только после согласия) ---- */
const consent=()=>localStorage.getItem('cookie-consent');
function loadYM(){ if(!C.ymId||window.ym)return;
 (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');
 ym(C.ymId,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false}); }
function goal(n,p){ try{ if(window.ym&&C.ymId) ym(C.ymId,'reachGoal',n,p);}catch(e){} }
const ck=$('#cookie'); if(!consent()) ck.hidden=false; else if(consent()==='all') loadYM();
$('#cookieOk').onclick=()=>{localStorage.setItem('cookie-consent','all');ck.hidden=true;loadYM()};
$('#cookieNo').onclick=()=>{localStorage.setItem('cookie-consent','necessary');ck.hidden=true};
document.addEventListener('click',e=>{const a=e.target.closest('[data-goal]'); if(a)goal(a.dataset.goal)});
/* ---- стихотворение целиком ---- */
const poem=$('#poem');
document.addEventListener('click',e=>{if(e.target.closest('[data-poem]')){poem.showModal?poem.showModal():poem.setAttribute('open','')}
 if(e.target.closest('[data-poem-close]')||e.target===poem)poem.close?poem.close():poem.removeAttribute('open')});
/* ---- меню ---- */
const nav=$('#nav'),bg=$('#burger');
bg.onclick=()=>{const o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o)};
nav.addEventListener('click',()=>nav.classList.remove('open'));
/* ---- слайдеры номеров ---- */
$$('.room').forEach(r=>{const s=r.querySelector('.slides');
 r.querySelector('.next').onclick=()=>s.scrollBy({left:s.clientWidth,behavior:'smooth'});
 r.querySelector('.prev').onclick=()=>s.scrollBy({left:-s.clientWidth,behavior:'smooth'});});
/* ---- лайтбокс-карусель ---- */
let g=[],gi=0; const lb=$('#lb'),li=$('#lbImg');
function show(){li.src='assets/img/'+g[gi]+'.webp';$('#lbCnt').textContent=(gi+1)+' / '+g.length}
document.addEventListener('click',e=>{const im=e.target.closest('[data-lb]'); if(!im)return; g=S.gal[im.dataset.lb]||[];if(!g.length)return;gi=+im.dataset.i||0;show();lb.hidden=false;goal('gallery_open',{room:im.dataset.lb})});
const step=d=>{gi=(gi+d+g.length)%g.length;show()};
$('.lb__p').onclick=()=>step(-1);$('.lb__f').onclick=()=>step(1);$('.lb__x').onclick=()=>lb.hidden=true;lb.onclick=e=>{if(e.target===lb)lb.hidden=true};
document.addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')lb.hidden=true;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});
let tx=0;lb.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)step(d<0?1:-1)});
/* ---- истории гостей ---- */
(()=>{const G=S.stories&&S.stories.length?S.stories:null,seen=new Set(JSON.parse(localStorage.getItem('stories-seen')||'[]'));
 const v=document.createElement('div');v.className='sv';v.hidden=true;v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label','Контент гостей');
 v.innerHTML='<div class="sv__f"><div class="sv__m"></div><div class="sv__b"></div><div class="sv__h"><b></b><button type="button" class="sv__s" aria-label="Звук">🔇</button><button type="button" class="sv__x" aria-label="Закрыть">×</button></div><button type="button" class="sv__p" aria-label="Назад"></button><button type="button" class="sv__n" aria-label="Вперёд"></button></div>';document.body.appendChild(v);
 const q=s=>v.querySelector(s),items=()=>G?G[g].items:[{type:'empty'}];let g=0,i=0,raf=0,t0=0,held=0,muted=true,vid=null,from=null;
 const mark=()=>$$('.st').forEach((b,k)=>b.classList.toggle('st--seen',!!G&&seen.has(G[k].title)));mark();
 function close(){cancelAnimationFrame(raf);v.hidden=true;q('.sv__m').innerHTML='';vid=null;document.documentElement.style.overflow='';if(from)from.focus()}
 function go(d){i+=d;if(i<0){if(G&&g>0){g--;i=G[g].items.length-1}else i=0}if(i>=items().length){if(G&&g<G.length-1){g++;i=0}else return close()}show()}
 function show(){cancelAnimationFrame(raf);const L=items(),x=L[i],m=q('.sv__m');q('.sv__h b').textContent=G?G[g].title:'Контент гостей';
  q('.sv__b').innerHTML=L.map((_,k)=>`<i><u style="width:${k<i?100:0}%"></u></i>`).join('');q('.sv__s').hidden=x.type!=='video';vid=null;m.innerHTML='';
  if(x.type==='video'){vid=document.createElement('video');vid.playsInline=true;vid.muted=muted;vid.src='assets/stories/'+x.src;{const el=vid;el.onended=el.onerror=()=>{if(vid===el)go(1)}}const el=vid;m.appendChild(el);el.play().catch(()=>{if(vid!==el)return;el.muted=muted=true;q('.sv__s').textContent='🔇';el.play().catch(()=>{})})}
  else if(x.type==='photo'){const p=new Image();p.alt='Фото гостя';p.src='assets/stories/'+x.src;m.appendChild(p)}
  else m.innerHTML='<div class="sv__e"><p>Скоро здесь появятся видео и фото наших гостей</p><span>Отдыхали у нас? Пришлите свои кадры, и мы с радостью их покажем.</span><a class="btn" href="https://t.me/+79289228444" target="_blank" rel="noopener" data-goal="tg_click">Поделиться в Telegram</a></div>';
  if(G&&i===L.length-1){seen.add(G[g].title);localStorage.setItem('stories-seen',JSON.stringify([...seen]));mark()}
  t0=performance.now();const bar=q('.sv__b').children[i].firstChild;(function tick(n){if(v.hidden)return;if(held){t0+=n-held;held=n}
   const p=vid?(vid.duration?vid.currentTime/vid.duration:0):x.type==='photo'?(n-t0)/6000:0;bar.style.width=Math.max(0,Math.min(1,p))*100+'%';if(!vid&&p>=1)return go(1);raf=requestAnimationFrame(tick)})(t0)}
 const hold=on=>{if(on&&!held){held=performance.now();if(vid)vid.pause()}else if(!on&&held){held=0;if(vid)vid.play().catch(()=>{})}};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;from=b;g=+b.dataset.st;i=0;v.hidden=false;document.documentElement.style.overflow='hidden';show();q('.sv__x').focus();goal('stories_open',{name:G?G[g].title:'пусто'})});
 q('.sv__x').onclick=close;q('.sv__s').onclick=()=>{muted=!muted;if(vid)vid.muted=muted;q('.sv__s').textContent=muted?'🔇':'🔊'};
 let dn=0,sy=0;const f=q('.sv__f');f.addEventListener('pointerdown',e=>{if(!e.target.closest('.sv__p,.sv__n'))return;dn=e.timeStamp;sy=e.clientY;hold(true)});
 window.addEventListener('pointerup',e=>{if(!dn)return;const long=e.timeStamp-dn>350,dy=e.clientY-sy;dn=0;hold(false);if(dy>90)return close();if(!long&&e.target.closest('.sv__p'))go(-1);else if(!long&&e.target.closest('.sv__n'))go(1)});
 window.addEventListener('pointercancel',()=>{dn=0;hold(false)});v.addEventListener('click',e=>{if(e.target===v)close()});f.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',e=>{if(v.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});
 document.addEventListener('visibilitychange',()=>{if(!v.hidden)hold(document.hidden)})})();
/* ---- единый календарь: заезд и выезд в одном окне ---- */
const MON=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const fmt=d=>d.toLocaleDateString('ru-RU',{day:'numeric',month:'short'}).replace('.','');
const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),maxD=addD(today,540);
const inp=$('#range'),cal=$('#cal'),ad=$('#adults'),back=document.createElement('div');back.className='cal-back';document.body.appendChild(back);
document.body.appendChild(cal);
let st={a:null,b:null},view=new Date(today.getFullYear(),today.getMonth(),1);
function nights(){return st.a&&st.b?Math.round((st.b-st.a)/864e5):0}
const plural=(n,a,b,c)=>{n=Math.abs(n)%100;const m=n%10;return n>10&&n<20?c:m>1&&m<5?b:m===1?a:c};
function monthHTML(first){const y=first.getFullYear(),m=first.getMonth(),dim=new Date(y,m+1,0).getDate(),off=(first.getDay()+6)%7;
 let h=`<div class="cal__m"><div class="cal__h"><span>${MON[m]} ${y}</span></div><div class="cal__g">`+['пн','вт','ср','чт','пт','сб','вс'].map(x=>`<div class="cal__w">${x}</div>`).join('')+'<div></div>'.repeat(off);
 for(let d=1;d<=dim;d++){const x=new Date(y,m,d),dis=x<today||x>maxD;let c='cal__d';const full=isFull(x),noIn=full&&(!st.a||st.b||x<=st.a);if(full)c+=' full';
  if(st.a&&+x===+st.a)c+=' s';if(st.b&&+x===+st.b)c+=' e';if(st.a&&st.b&&x>st.a&&x<st.b)c+=' in';
  h+=`<button type="button" class="${c}" data-d="${iso(x)}"${full?' title="Нет свободных номеров на эту ночь"':''}${dis||noIn?' disabled':''}>${d}</button>`}
 return h+'</div></div>'}
function render(){const two=window.innerWidth>760,n2=new Date(view.getFullYear(),view.getMonth()+1,1);
 const prevDis=view<=new Date(today.getFullYear(),today.getMonth(),1);
 cal.innerHTML=`<div class="cal__h" style="justify-content:space-between"><button type="button" data-nav="-1" ${prevDis?'disabled':''} aria-label="Предыдущий месяц">‹</button><span style="font-weight:600;font-size:13px;color:var(--mut)">${!st.a?'Выберите дату заезда':!st.b?'Выберите дату выезда':'Выбрано'}</span><button type="button" data-nav="1" aria-label="Следующий месяц">›</button></div><div class="cal__months">${monthHTML(view)}${two?monthHTML(n2):''}</div><div class="cal__f"><span>${st.a&&st.b?fmt(st.a)+' — '+fmt(st.b)+' · '+nights()+' '+plural(nights(),'ночь','ночи','ночей'):'Зачёркнутые даты недоступны'}</span><span><button type="button" data-clear>Сбросить</button><button type="button" class="cal-x" data-close>Закрыть</button></span></div>`}
/* календарь лежит поверх всей страницы: на телефоне — нижняя шторка, на компьютере — под полем дат */
function place(){if(window.innerWidth<=620){cal.style.left=cal.style.top='';return}const r=inp.getBoundingClientRect();cal.style.left=Math.max(16,Math.min(r.left,document.documentElement.clientWidth-cal.offsetWidth-16))+'px';cal.style.top=r.bottom+window.scrollY+10+'px'}
function openCal(){loadCal();render();cal.hidden=false;place();if(window.innerWidth>620){const d=cal.getBoundingClientRect().bottom+16-window.innerHeight;if(d>0)window.scrollBy({top:d,behavior:'smooth'})}inp.setAttribute('aria-expanded','true');back.classList.add('on')}
function closeCal(){cal.hidden=true;inp.setAttribute('aria-expanded','false');back.classList.remove('on')}
inp.addEventListener('click',()=>cal.hidden?openCal():closeCal());
back.addEventListener('click',closeCal);
document.addEventListener('click',e=>{if(!cal.hidden&&e.target.isConnected&&!e.target.closest('.range'))closeCal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!cal.hidden)closeCal()});
cal.addEventListener('click',e=>{e.stopPropagation();const t=e.target;
 if(t.dataset.nav){view=new Date(view.getFullYear(),view.getMonth()+ +t.dataset.nav,1);render();loadCal();return}
 if('clear' in t.dataset){st={a:null,b:null};inp.value='';render();hideWeather();pTok++;stayPrices=null;roomPrices();PR.innerHTML=prEmpty;return}
 if('close' in t.dataset){closeCal();return}
 const ds=t.dataset.d;if(!ds)return;const d=D(ds);
 if(!st.a||st.b||d<=st.a){st={a:d,b:null};render()}
 else{st.b=d;inp.value=fmt(st.a)+' — '+fmt(st.b)+' · '+nights()+' '+plural(nights(),'ночь','ночи','ночей');render();setTimeout(closeCal,180);goal('dates_selected');weather();hint();prices()}});
window.addEventListener('resize',()=>{if(!cal.hidden){render();place()}});
/* прокрутить к форме и открыть календарь, когда страница остановится */
function gotoCal(){$('#search').scrollIntoView({behavior:'smooth',block:'center'});let y=-1,n=0;const t=setInterval(()=>{n++;if((n>2&&window.scrollY===y)||n>25){clearInterval(t);openCal()}y=window.scrollY},120)}
/* ---- живой календарь TravelLine: цена и наличие каждой категории по дням ---- */
const TLCAL='https://ru-ibe.tlintegration.ru/ApiWebDistribution/AvailabilityCalendar/room_type_availability_2',TTL=5*6e4;
const calData={},calSeen={},calBusy={};
/* запрос к TravelLine: не дольше 12 секунд, до трёх попыток */
async function tl(u){for(let n=1;;n++){const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
 try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}catch(e){if(n>=3)throw e;await new Promise(r=>setTimeout(r,n*700))}finally{clearTimeout(t)}}}
/* берём два месяца, начиная с показанного; данные старше 5 минут запрашиваем заново */
function loadCal(from){const m=from||view,a=m<today?today:m,b=new Date(m.getFullYear(),m.getMonth()+2,0),k=iso(m);
 if(calBusy[k])return calBusy[k];if(calSeen[k]&&Date.now()-calSeen[k]<TTL)return Promise.resolve();
 const u=new URL(TLCAL);u.searchParams.set('hotel',C.tlProvider);u.searchParams.set('start_date',iso(a));u.searchParams.set('end_date',iso(b));u.searchParams.set('currency','RUB');
 return calBusy[k]=tl(u).then(j=>{if(!Array.isArray(j.room_type_availability)||!j.room_type_availability.length)return;
  for(let d=new Date(a);d<=b;d=addD(d,1))calData[iso(d)]={};
  j.room_type_availability.forEach(r=>r.availability_date.forEach(x=>{const d=x.period.start_date.slice(0,10);if(x.is_available&&x.price&&calData[d]){const p=x.price.price_after_tax,o=calData[d][r.id_room_type];calData[d][r.id_room_type]=o?Math.min(o,p):p}}));
  calSeen[k]=Date.now();if(!cal.hidden)render()}).catch(()=>{}).finally(()=>{delete calBusy[k]})}
function isFull(d){const x=calData[iso(d)];return !!x&&!Object.keys(x).length}
/* ---- погода: MET Norway (прогноз до ~9 дней) + климатическая норма (NASA POWER) ---- */
const EM=s=>{s=s.replace(/_(day|night|polartwilight)$/,'');if(/thunder/.test(s))return['⛈','гроза'];if(/snow/.test(s))return['❄️','снег'];if(/sleet/.test(s))return['🌨','мокрый снег'];if(/rain/.test(s))return[/heavy/.test(s)?'🌧':'🌦','дождь'];if(/fog/.test(s))return['🌫','туман'];if(s==='clearsky')return['☀️','ясно'];if(s==='fair')return['🌤','малооблачно'];if(s==='partlycloudy')return['⛅','переменная облачность'];if(s==='cloudy')return['☁️','пасмурно'];return['·','']};
const sg=n=>(n>0?'+':n<0?'−':'')+Math.abs(Math.round(n))+'°';
const W=$('#weather'); let wTok=0,climate=null,met=null;
function hideWeather(){W.hidden=true;W.innerHTML='';wTok++}
const YLINK=`https://yandex.ru/pogoda/?lat=${S.hotelLat}&lon=${S.hotelLon}`;
async function getMet(){ if(met)return met;
 const r=await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${S.hotelLat}&lon=${S.hotelLon}&altitude=1300`);
 const j=await r.json(),days={};
 j.properties.timeseries.forEach(t=>{const d=new Date(new Date(t.time).getTime()+3*36e5);const k=d.toISOString().slice(0,10),h=d.getUTCHours();
  const blk=t.data.next_1_hours||t.data.next_6_hours;const o=days[k]=days[k]||{t:[],sym:[],sn:0};o.t.push(t.data.instant.details.air_temperature);
  if(blk){const s=blk.summary.symbol_code;if(h>=8&&h<=19)o.sym.push(s);if(/snow/.test(s))o.sn+=blk.details.precipitation_amount||0}});
 met={};Object.keys(days).forEach(k=>{const o=days[k];if(o.t.length<4)return;const f={};o.sym.forEach(s=>{s=s.replace(/_(day|night|polartwilight)$/,'');f[s]=(f[s]||0)+1});
  const top=Object.keys(f).sort((a,b)=>f[b]-f[a])[0]||'cloudy';met[k]={hi:Math.max(...o.t),lo:Math.min(...o.t),sym:top,sn:o.sn}});
 return met }
async function getClimate(){ if(!climate)climate=await (await fetch('assets/climate.json')).json();return climate }
async function weather(){ if(!st.a||!st.b)return; const tok=++wTok;
 const a=st.a,days=Math.min(8,nights()+1);
 W.hidden=false; W.innerHTML='<h4>Погода в Архызе…</h4>';
 try{ const [m,cl]=await Promise.all([getMet().catch(()=>({})),getClimate()]);
  const rows=[];let est=false;
  for(let i=0;i<days;i++){const d=addD(a,i),k=iso(d);
   if(m[k]) rows.push({t:k,hi:m[k].hi,lo:m[k].lo,e:EM(m[k].sym),sn:m[k].sn,est:false});
   else{const c=cl[k.slice(5)];est=true;rows.push({t:k,hi:c[0],lo:c[1],e:['🌡','обычно'],sn:0,est:true})}}
  if(tok!==wTok)return;
  const note=est?'Дни со знаком ≈ — обычная температура для этих дат по многолетним данным; точный прогноз появляется за 9 дней.':'Прогноз на ваши даты.';
  W.innerHTML=`<h4>Погода в Архызе: ${fmt(a)} — ${fmt(st.b)}</h4><div class="days">${rows.map(x=>`<div class="d"><b>${fmt(D(x.t))}</b><i title="${x.e[1]}">${x.e[0]}</i><span>${x.est?'≈ ':''}${sg(x.hi)} / ${sg(x.lo)}</span>${x.sn>0.4?`<span><br>снег ${Math.round(x.sn)} см</span>`:''}</div>`).join('')}</div><p>${note}</p><div class="src"><b>Источник</b> Норвежский метеоинститут MET Norway, NASA POWER · <a href="${YLINK}" target="_blank" rel="noopener">Смотреть в Яндекс Погоде</a></div>`;
  goal('weather_shown');
 }catch(e){ if(tok===wTok) W.innerHTML=`<h4>Погода в Архызе</h4><div class="src"><b>Яндекс Погода</b> <a href="${YLINK}" target="_blank" rel="noopener">Открыть прогноз на сайте Яндекс Погоды</a></div>`; } }
/* ---- TravelLine: грузим при подходе к блоку, без автопрокрутки ---- */

/* ---- цены и наличие из API TravelLine (тот же источник, что у виджета отеля) ---- */
const TLAPI='https://ru-ibe.tlintegration.ru/ApiWebDistribution/BookingForm/';
const money=n=>Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g,' ')+' ₽';
let hotelInfo=null,pTok=0,stayPrices=null,wantRoom='';
async function getInfo(){ if(hotelInfo)return hotelInfo;
 const u=new URL(TLAPI+'hotel_info');u.searchParams.set('hotels[0].code',C.tlProvider);u.searchParams.set('language','ru-RU');
 const j=await tl(u);const h=j.hotels[0];hotelInfo={rooms:{},plans:{}};
 h.room_types.forEach(r=>hotelInfo.rooms[r.code]=r);(h.rate_plans||[]).forEach(r=>hotelInfo.plans[r.code]=r);return hotelInfo }
function bookUrl(room,plan){const p=new URLSearchParams();if(st.a&&st.b){p.set('date',iso(st.a));p.set('nights',nights())}p.set('adults',ad.value);if(room)p.set('room-type',room);if(plan)p.set('special-offer',plan);return C.bookingFallback+'?'+p}
const PR=$('#prices'),prEmpty=PR.innerHTML;
function prMsg(h){PR.innerHTML=`<div class="pr-msg">${h}</div>`}
async function prices(quiet){ if(!st.a||!st.b)return; const tok=++pTok;
 if(!quiet){stayPrices=null;roomPrices()}
 if(!quiet)PR.innerHTML='<div class="pr-load"></div><div class="pr-load"></div>';
 try{ const info=await getInfo();
  const u=new URL(TLAPI+'hotel_availability');const q=u.searchParams;
  q.set('criterions[0].hotels[0].code',C.tlProvider);q.set('criterions[0].dates',iso(st.a)+';'+iso(st.b));q.set('criterions[0].adults',ad.value);q.set('criterions[0].min_room_type_availability','1');
  q.set('include_rates','true');q.set('language','ru-RU');q.set('currency','RUB');
  const r=await tl(u); if(tok!==pTok)return;
  const stays=r.room_stays||[];if(!r.room_stays)throw 0;stayPrices={};stays.forEach(s=>{const c=s.room_types[0].code,v=s.total.price_after_tax;stayPrices[c]=Math.min(stayPrices[c]||Infinity,v)});roomPrices();
  const closed=[];for(let d=new Date(st.a);d<st.b;d=addD(d,1))if(isFull(d))closed.push(fmt(d));
  if(!stays.length){ const e=(r.errors||[])[0];
   prMsg(e&&/date/i.test(e.message||'')?'Эти даты недоступны для бронирования онлайн. Выберите другие или <a href="tel:+79289228444">позвоните нам</a>.':`На ${fmt(st.a)} — ${fmt(st.b)} (${nights()} ${plural(nights(),'ночь','ночи','ночей')}) нет свободных номеров для ${ad.value} гост${ad.value==='1'?'я':'ей'}. ${closed.length?'Заняты или закрыты ночи: '+closed.join(', ')+'. ':''}Попробуйте другие даты или <a href="tel:+79289228444">позвоните нам</a>: подскажем варианты.`);
   goal('prices_none');return }
  const by={};stays.forEach(s=>{const code=s.room_types[0].code;(by[code]=by[code]||{code,left:s.room_types[0].limited_inventory_count,offers:[]});
   const rp=s.rate_plans[0]||{},cg=rp.cancel_penalty_group||{};
   by[code].offers.push({plan:rp.code,extra:s.room_types[0].placements.filter(p=>/^extra/.test(p.kind)).reduce((n,p)=>n+p.price_after_tax,0),price:s.total.price_after_tax,free:!!cg.free_cancellation,deadline:cg.free_cancellation_deadline_date,desc:cg.description||''})});
  const list=Object.values(by).map(x=>{x.offers.sort((a,b)=>a.price-b.price);x.min=x.offers[0].price;return x}).sort((a,b)=>a.min-b.min);
  const N=nights(),dm=s=>{const d=new Date(s.replace(' ','T'));d.setHours(d.getHours()+3);return d.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})};
  PR.innerHTML=`<div class="pr-head"><span>Свободно на <b>${fmt(st.a)} — ${fmt(st.b)}</b> · ${N} ${plural(N,'ночь','ночи','ночей')} · ${ad.value} гост${ad.value==='1'?'ь':'я'}</span><span>Заезд с 14:00, выезд до 12:00. Завтрак и бассейн входят в стоимость.</span></div>`+
  list.map(x=>{const rm=info.rooms[x.code]||{},site=S.rooms[x.code]||[],img=site[0],area=rm.size&&rm.size.value;
   return `<article class="pr" id="pr-${x.code}"><div>${img?`<img src="assets/img/${img}.webp" alt="${(rm.name||'').replace(/"/g,'')}" loading="lazy" data-lb="${site[1]}" data-i="0">`:''}</div><div class="pr__b"><h3>${rm.name||'Номер'}</h3><p class="pr__m">${area&&x.code!=='377006'?area+' м² · ':''}до 3 мест${x.left&&x.left<=3?`<span class="pr__left">Осталось: ${x.left}</span>`:''}</p>`+
   x.offers.map(o=>{const pl=info.plans[o.plan]||{};return `<div class="of"><div class="of__t"><b>${pl.name||'Тариф'}</b><span class="${o.free?'of__ok':''}">${o.free&&o.deadline?'Бесплатная отмена до '+dm(o.deadline):(o.desc||'').slice(0,110)}</span></div><div class="of__p"><b>${money(o.price)}</b><span>за ${N} ${plural(N,'ночь','ночи','ночей')} · ${money(o.price/N)} за ночь${o.extra?'<br>включая доп. место '+money(o.extra):''}</span></div><a class="btn btn--sm" href="${bookUrl(x.code,o.plan)}" target="_blank" rel="noopener" data-goal="book_offer">Забронировать</a></div>`}).join('')+`</div></article>`}).join('');
  goal('prices_shown',{rooms:list.length});
  if(wantRoom){const el=$('#pr-'+wantRoom);if(el){el.classList.add('pr--hl');setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'center'}),150)}wantRoom=''}
 }catch(e){ if(tok===pTok&&!quiet) prMsg(`Не удалось загрузить цены. <a href="${bookUrl()}" target="_blank" rel="noopener">Посмотреть цены на сайте отеля</a> или <a href="tel:+79289228444">позвоните нам</a>.`) } }
/* ---- цена на карточках категорий ---- */
function roomPrices(){const N=nights();$$('[data-price]').forEach(el=>{const id=el.dataset.price,btn=el.parentNode.querySelector('[data-book]');
 if(st.a&&st.b){if(!stayPrices){el.innerHTML='Проверяем наличие…';return}
  const v=stayPrices[id];el.innerHTML=v?`<b>${money(v)}</b>за ${N} ${plural(N,'ночь','ночи','ночей')}, ${fmt(st.a)} — ${fmt(st.b)}`:`На ${fmt(st.a)} — ${fmt(st.b)}<br>мест нет`;btn.textContent=v?'Забронировать':'Другие даты';btn.dataset.none=v?'':'1';return}
 btn.textContent='Выбрать даты';btn.dataset.none='';let min=Infinity,first='';
 for(let i=0;i<30;i++){const d=iso(addD(today,i)),x=calData[d]&&calData[d][id];if(x){min=Math.min(min,x);first=first||d}}
 el.innerHTML=first?`<b>от ${money(min)}</b>за ночь, ${first===iso(today)?'есть места на сегодня':'свободно с '+fmt(D(first))}`:''})}
let lastSync=0,resync=0;
async function syncPrices(){lastSync=Date.now();Object.keys(calSeen).forEach(k=>delete calSeen[k]);const m=new Date(today.getFullYear(),today.getMonth(),1);
 await Promise.all([loadCal(m),st.a&&st.b?prices(true):0]);roomPrices();
 if(calSeen[iso(m)])document.documentElement.dataset.prices=Date.now();
 else{clearTimeout(resync);resync=setTimeout(syncPrices,20000)}}
setInterval(()=>{if(!document.hidden)syncPrices()},TTL);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastSync>TTL)syncPrices()});
let tlLoaded=false,tlRoom='';
let embKey='';
function tlKey(){const o=tlOpts();return [o.date||'',o.nights||'',o.roomType||'',ad.value].join('|')}
function tlOpts(){const o={};if(st.a&&st.b){o.date=iso(st.a);o.nights=nights()}if(tlRoom)o.roomType=tlRoom;return o}
function loadTL(){ if(!C.useTLWidget||tlLoaded||/notl/.test(location.search))return; tlLoaded=true;embKey=tlKey();
 (function(w){const q=[['setContext',C.tlContext,'ru'],['embed','booking-form',{provider:C.tlProvider,container:'tl-booking-form',adults:ad.value||'2',language:'ru',currency:'RUB',accommodationMode:'auto',autoScroll:'none',source:'landing',defaultCitizenship:'RUS',...tlOpts(),onBookingSuccess:()=>goal('booking_success')}]];
  const h=['ru-ibe.tlintegration.ru','ibe.tlintegration.ru','ibe.tlintegration.com'];const t=w.travelline=w.travelline||{},ti=t.integration=t.integration||{};ti.__cq=ti.__cq?ti.__cq.concat(q):q;
  if(!ti.__loader){ti.__loader=true;const d=w.document,c=d.head;(function l(h){if(!h.length)return;const s=d.createElement('script');s.async=true;s.src='https://'+h[0]+'/integration/loader.js';s.onerror=()=>{c.removeChild(s);l(h.slice(1))};c.appendChild(s)})(h)}})(window);
 // виджет иногда сам прокручивает страницу к себе: возвращаем позицию, пока пользователь сам не двигал страницу
 let touched=false,y0=window.scrollY;['wheel','touchstart','keydown','mousedown'].forEach(ev=>window.addEventListener(ev,()=>touched=true,{once:true,passive:true}));
 const guard=setInterval(()=>{if(!touched&&Math.abs(window.scrollY-y0)>300&&!location.hash&&!sessionStorage.getItem('tl-go')){window.scrollTo(0,y0)}},150);setTimeout(()=>clearInterval(guard),12000);}

/* Если форма уже загружена с другими параметрами — безопасно пересоздаём её перезагрузкой страницы с параметрами в адресе */
function syncTL(force){ if(!C.useTLWidget)return; if(!tlLoaded){loadTL();return}
 if(tlKey()===embKey&&!force)return;
 const p=new URLSearchParams(),o=tlOpts();if(o.date){p.set('date',o.date);p.set('nights',o.nights)}p.set('adults',ad.value);if(tlRoom)p.set('room-type',tlRoom);
 location.href=location.pathname+'?'+p+'#booking'}
(function restore(){const q=new URLSearchParams(location.search),d=q.get('date'),n=+q.get('nights');
 if(q.get('adults')&&['1','2','3'].includes(q.get('adults')))ad.value=q.get('adults');
 if(q.get('room-type'))tlRoom=q.get('room-type');
 if(d&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&n>0){st={a:D(d),b:addD(D(d),n)};view=new Date(st.a.getFullYear(),st.a.getMonth(),1);inp.value=fmt(st.a)+' — '+fmt(st.b)+' · '+nights()+' '+plural(nights(),'ночь','ночи','ночей');weather();hint();prices()}})();
new IntersectionObserver((en,ob)=>{if(en.some(x=>x.isIntersecting)){loadTL();ob.disconnect()}},{rootMargin:'700px 0px'}).observe($('#booking'));
function fb(){const p=new URLSearchParams();if(st.a&&st.b){p.set('date',iso(st.a));p.set('nights',nights())}p.set('adults',ad.value);if(tlRoom)p.set('room-type',tlRoom);const u=C.bookingFallback+'?'+p;$$('.js-bookfb').forEach(a=>a.href=u)}
function hint(){const h=$('#bkHint');h.hidden=true;fb()}
function goBook(){sessionStorage.setItem('tl-go','1');syncTL(false);$('#booking').scrollIntoView({behavior:'smooth'});setTimeout(()=>sessionStorage.removeItem('tl-go'),4000)}
ad.addEventListener('change',()=>{hint();prices()});
document.addEventListener('click',e=>{if(e.target.closest('[data-allrooms]')){e.preventDefault();tlRoom='';hint();syncTL(true)}});
$('#search').addEventListener('submit',e=>{e.preventDefault();if(!st.a||!st.b){openCal();return}goal('search_dates',{adults:ad.value});hint();goBook()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#booking"]');if(!a)return;
 if(a.dataset.book){tlRoom=a.dataset.book;wantRoom=a.dataset.book;
  if(!(st.a&&st.b)||a.dataset.none){e.preventDefault();gotoCal();return}
  const el=$('#pr-'+wantRoom);if(el){el.classList.add('pr--hl');setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'center'}),400);wantRoom=''}}});
document.addEventListener('click',e=>{if(e.target.closest('[data-opencal]')){gotoCal()}});
syncPrices();
})();
