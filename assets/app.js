(()=>{
const C=window.CONFIG,S=window.SITE,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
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
/* ---- меню ---- */
const nav=$('#nav'),bg=$('#burger');
bg.onclick=()=>{const o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o)};
nav.addEventListener('click',()=>nav.classList.remove('open'));
/* ---- слайдеры номеров ---- */
$$('.room').forEach(r=>{const s=r.querySelector('.slides');
 r.querySelector('.next').onclick=()=>s.scrollBy({left:s.clientWidth,behavior:'smooth'});
 r.querySelector('.prev').onclick=()=>s.scrollBy({left:-s.clientWidth,behavior:'smooth'});});
/* ---- лайтбокс ---- */
let g=[],gi=0; const lb=$('#lb'),li=$('#lbImg');
function show(){li.src='assets/img/'+g[gi]+'.webp';$('#lbCnt').textContent=(gi+1)+' / '+g.length}
document.addEventListener('click',e=>{const im=e.target.closest('[data-lb]'); if(!im)return; g=S.gal[im.dataset.lb]||[];gi=+im.dataset.i||0;show();lb.hidden=false;goal('gallery_open',{room:im.dataset.lb})});
const step=d=>{gi=(gi+d+g.length)%g.length;show()};
$('.lb__p').onclick=()=>step(-1);$('.lb__f').onclick=()=>step(1);$('.lb__x').onclick=()=>lb.hidden=true;lb.onclick=e=>{if(e.target===lb)lb.hidden=true};
document.addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')lb.hidden=true;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});
/* ---- даты ---- */
const dIn=$('#dIn'),dOut=$('#dOut'),ad=$('#adults');
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const today=new Date(); dIn.min=iso(today); dOut.min=iso(new Date(+today+864e5));
function onDates(){ if(!dIn.value)return; const a=new Date(dIn.value);
 const mn=new Date(+a+864e5); dOut.min=iso(mn); if(!dOut.value||new Date(dOut.value)<=a) dOut.value=iso(new Date(+a+2*864e5));
 weather(); }
dIn.onchange=onDates; dOut.onchange=weather;
/* ---- погода ---- */
const WMO={0:['☀️','ясно'],1:['🌤','малооблачно'],2:['⛅','переменная облачность'],3:['☁️','пасмурно'],45:['🌫','туман'],48:['🌫','туман'],51:['🌨','морось'],53:['🌨','морось'],55:['🌨','морось'],56:['🌨','ледяная морось'],57:['🌨','ледяная морось'],61:['🌧','дождь'],63:['🌧','дождь'],65:['🌧','сильный дождь'],66:['🌧','ледяной дождь'],67:['🌧','ледяной дождь'],71:['🌨','небольшой снег'],73:['❄️','снег'],75:['❄️','сильный снег'],77:['❄️','снежные зёрна'],80:['🌦','ливни'],81:['🌦','ливни'],82:['🌧','сильные ливни'],85:['🌨','снегопад'],86:['❄️','сильный снегопад'],95:['⛈','гроза'],96:['⛈','гроза'],99:['⛈','гроза']};
const fmtD=s=>new Date(s+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
const sg=n=>(n>0?'+':n<0?'−':'')+Math.abs(Math.round(n))+'°';
const W=$('#weather'); let wTok=0;
async function weather(){ if(!dIn.value||!dOut.value)return; const tok=++wTok;
 const a=new Date(dIn.value),b=new Date(dOut.value); const days=Math.min(8,Math.max(1,Math.round((b-a)/864e5)+1));
 const end=new Date(+a+(days-1)*864e5); const horizon=new Date(+today+15*864e5);
 W.hidden=false; W.innerHTML='<h4>Погода в Архызе…</h4>';
 const q=`latitude=${S.hotelLat}&longitude=${S.hotelLon}&elevation=1300&timezone=Europe%2FMoscow&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,wind_speed_10m_max`;
 try{ let rows=[],note='';
  if(end<=horizon){ const r=await (await fetch(`https://api.open-meteo.com/v1/forecast?${q}&start_date=${iso(a)}&end_date=${iso(end)}`)).json();
   rows=r.daily.time.map((t,i)=>({t,c:r.daily.weather_code[i],hi:r.daily.temperature_2m_max[i],lo:r.daily.temperature_2m_min[i],sn:r.daily.snowfall_sum[i],w:r.daily.wind_speed_10m_max[i]}));
   note='Прогноз на ваши даты.';
  } else { // климат: среднее за прошлые 5 лет на те же даты
   const ys=[1,2,3,4,5].map(k=>new Date().getFullYear()-k); const acc={};
   await Promise.all(ys.map(async y=>{const s=new Date(a);s.setFullYear(y);const e=new Date(end);e.setFullYear(y);
    const r=await (await fetch(`https://archive-api.open-meteo.com/v1/archive?${q}&start_date=${iso(s)}&end_date=${iso(e)}`)).json();
    r.daily.time.forEach((t,i)=>{(acc[i]=acc[i]||[]).push({c:r.daily.weather_code[i],hi:r.daily.temperature_2m_max[i],lo:r.daily.temperature_2m_min[i],sn:r.daily.snowfall_sum[i]})})}));
   rows=Object.keys(acc).map(i=>{const x=acc[i],m=k=>x.reduce((s,v)=>s+(v[k]||0),0)/x.length;const d=new Date(+a+i*864e5);
    const cs=x.map(v=>v.c).sort((p,q)=>x.filter(z=>z.c===p).length-x.filter(z=>z.c===q).length).pop(); return {t:iso(d),c:cs,hi:m('hi'),lo:m('lo'),sn:m('sn')}});
   note='Точный прогноз доступен за 16 дней. Показываем типичную погоду на эти даты по данным последних 5 лет.';}
  if(tok!==wTok)return;
  W.innerHTML=`<h4>Погода в Архызе на ${fmtD(iso(a))}${days>1?' — '+fmtD(iso(end)):''}</h4><div class="days">${rows.map(x=>{const w=WMO[x.c]||['·','']; return `<div class="d"><b>${fmtD(x.t)}</b><i title="${w[1]}">${w[0]}</i><span>${sg(x.hi)} / ${sg(x.lo)}</span>${x.sn>0.4?`<span><br>снег ${Math.round(x.sn)} см</span>`:''}</div>`}).join('')}</div><p>${note} Данные Open-Meteo для высоты посёлка. <a href="https://yandex.ru/pogoda/?lat=${S.hotelLat}&lon=${S.hotelLon}" target="_blank" rel="noopener">Открыть в Яндекс Погоде</a></p>`;
  goal('weather_shown');
 }catch(e){ if(tok===wTok) W.innerHTML=`<h4>Погода в Архызе</h4><p><a href="https://yandex.ru/pogoda/?lat=${S.hotelLat}&lon=${S.hotelLon}" target="_blank" rel="noopener">Посмотреть прогноз в Яндекс Погоде</a></p>`; } }
/* ---- TravelLine ---- */
let tlRoom='';
(function(w){const q=[['setContext',C.tlContext,'ru'],['embed','booking-form',{provider:C.tlProvider,container:'tl-booking-form',adults:'2',language:'ru',currency:'RUB',accommodationMode:'auto',source:'landing',defaultCitizenship:'RUS',onBookingSuccess:()=>goal('booking_success')}]];
 const h=['ru-ibe.tlintegration.ru','ibe.tlintegration.ru','ibe.tlintegration.com'];const t=w.travelline=w.travelline||{},ti=t.integration=t.integration||{};ti.__cq=ti.__cq?ti.__cq.concat(q):q;
 if(!ti.__loader&&!/notl/.test(location.search)){ti.__loader=true;const d=w.document,c=d.head;(function l(h){if(!h.length)return;const s=d.createElement('script');s.async=true;s.src='https://'+h[0]+'/integration/loader.js';s.onerror=()=>{c.removeChild(s);l(h.slice(1))};c.appendChild(s)})(h)}})(window);
function fb(){const p=new URLSearchParams();if(dIn.value)p.set('dateIn',dIn.value);if(dOut.value)p.set('dateOut',dOut.value);p.set('adults',ad.value);
 if(tlRoom)p.set('room-type',tlRoom);$('#bookFallback').href=C.bookingFallback+'?'+p}
$('#search').addEventListener('submit',e=>{e.preventDefault();fb();goal('search_dates',{adults:ad.value});weather();$('#booking').scrollIntoView({behavior:'smooth'})});
$$('[data-book]').forEach(a=>a.addEventListener('click',()=>{tlRoom=a.dataset.book;fb()}));
})();
