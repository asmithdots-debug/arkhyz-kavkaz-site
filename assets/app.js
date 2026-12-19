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
/* ---- единый календарь: заезд и выезд в одном окне ---- */
const MON=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const fmt=d=>d.toLocaleDateString('ru-RU',{day:'numeric',month:'short'}).replace('.','');
const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),maxD=addD(today,540);
const inp=$('#range'),cal=$('#cal'),ad=$('#adults'),back=document.createElement('div');back.className='cal-back';document.body.appendChild(back);
let st={a:null,b:null},view=new Date(today.getFullYear(),today.getMonth(),1);
function nights(){return st.a&&st.b?Math.round((st.b-st.a)/864e5):0}
const plural=(n,a,b,c)=>{n=Math.abs(n)%100;const m=n%10;return n>10&&n<20?c:m>1&&m<5?b:m===1?a:c};
function monthHTML(first){const y=first.getFullYear(),m=first.getMonth(),dim=new Date(y,m+1,0).getDate(),off=(first.getDay()+6)%7;
 let h=`<div class="cal__m"><div class="cal__h"><span>${MON[m]} ${y}</span></div><div class="cal__g">`+['пн','вт','ср','чт','пт','сб','вс'].map(x=>`<div class="cal__w">${x}</div>`).join('')+'<div></div>'.repeat(off);
 for(let d=1;d<=dim;d++){const x=new Date(y,m,d),dis=x<today||x>maxD;let c='cal__d';
  if(st.a&&+x===+st.a)c+=' s';if(st.b&&+x===+st.b)c+=' e';if(st.a&&st.b&&x>st.a&&x<st.b)c+=' in';
  h+=`<button type="button" class="${c}" data-d="${iso(x)}"${dis?' disabled':''}>${d}</button>`}
 return h+'</div></div>'}
function render(){const two=window.innerWidth>760,n2=new Date(view.getFullYear(),view.getMonth()+1,1);
 const prevDis=view<=new Date(today.getFullYear(),today.getMonth(),1);
 cal.innerHTML=`<div class="cal__h" style="justify-content:space-between"><button type="button" data-nav="-1" ${prevDis?'disabled':''} aria-label="Предыдущий месяц">‹</button><span style="font-weight:600;font-size:13px;color:var(--mut)">${!st.a?'Выберите дату заезда':!st.b?'Выберите дату выезда':'Выбрано'}</span><button type="button" data-nav="1" aria-label="Следующий месяц">›</button></div><div class="cal__months">${monthHTML(view)}${two?monthHTML(n2):''}</div><div class="cal__f"><span>${st.a&&st.b?fmt(st.a)+' — '+fmt(st.b)+' · '+nights()+' '+plural(nights(),'ночь','ночи','ночей'):'Минимум 1 ночь'}</span><span><button type="button" data-clear>Сбросить</button><button type="button" class="cal-x" data-close>Закрыть</button></span></div>`}
function openCal(){render();cal.hidden=false;inp.setAttribute('aria-expanded','true');back.classList.add('on')}
function closeCal(){cal.hidden=true;inp.setAttribute('aria-expanded','false');back.classList.remove('on')}
inp.addEventListener('click',()=>cal.hidden?openCal():closeCal());
back.addEventListener('click',closeCal);
document.addEventListener('click',e=>{if(!cal.hidden&&!e.target.closest('.range'))closeCal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!cal.hidden)closeCal()});
cal.addEventListener('click',e=>{const t=e.target;
 if(t.dataset.nav){view=new Date(view.getFullYear(),view.getMonth()+ +t.dataset.nav,1);render();return}
 if('clear' in t.dataset){st={a:null,b:null};inp.value='';render();hideWeather();return}
 if('close' in t.dataset){closeCal();return}
 const ds=t.dataset.d;if(!ds)return;const d=D(ds);
 if(!st.a||st.b||d<=st.a){st={a:d,b:null};render()}
 else{st.b=d;inp.value=fmt(st.a)+' — '+fmt(st.b)+' · '+nights()+' '+plural(nights(),'ночь','ночи','ночей');render();setTimeout(closeCal,180);goal('dates_selected');weather();hint()}});
window.addEventListener('resize',()=>{if(!cal.hidden)render()});
/* ---- погода ---- */
const WMO={0:['☀️','ясно'],1:['🌤','малооблачно'],2:['⛅','облачно с прояснениями'],3:['☁️','пасмурно'],45:['🌫','туман'],48:['🌫','туман'],51:['🌨','морось'],53:['🌨','морось'],55:['🌨','морось'],56:['🌨','ледяная морось'],57:['🌨','ледяная морось'],61:['🌧','дождь'],63:['🌧','дождь'],65:['🌧','сильный дождь'],66:['🌧','ледяной дождь'],67:['🌧','ледяной дождь'],71:['🌨','небольшой снег'],73:['❄️','снег'],75:['❄️','сильный снег'],77:['❄️','снежные зёрна'],80:['🌦','ливни'],81:['🌦','ливни'],82:['🌧','сильные ливни'],85:['🌨','снегопад'],86:['❄️','сильный снегопад'],95:['⛈','гроза'],96:['⛈','гроза'],99:['⛈','гроза']};
const YA={'clear':0,'partly-cloudy':2,'cloudy':2,'overcast':3,'light-rain':61,'rain':63,'heavy-rain':65,'showers':80,'wet-snow':71,'light-snow':71,'snow':73,'snow-showers':85,'hail':96,'thunderstorm':95,'thunderstorm-with-rain':95,'thunderstorm-with-hail':96,'drizzle':51};
const sg=n=>(n>0?'+':n<0?'−':'')+Math.abs(Math.round(n))+'°';
const W=$('#weather'); let wTok=0;
function hideWeather(){W.hidden=true;W.innerHTML='';wTok++}
const YLINK=`https://yandex.ru/pogoda/?lat=${S.hotelLat}&lon=${S.hotelLon}`;
async function weather(){ if(!st.a||!st.b)return; const tok=++wTok;
 const a=st.a,days=Math.min(8,nights()+1),end=addD(a,days-1),horizon=addD(today,15);
 W.hidden=false; W.innerHTML='<h4>Погода в Архызе…</h4>';
 try{ let rows=[],note='',src='Open-Meteo';
  if(C.yandexWeatherProxy&&end<=addD(today,9)){ // прогноз Яндекс Погоды через ваш прокси
   const r=await (await fetch(`${C.yandexWeatherProxy}?lat=${S.hotelLat}&lon=${S.hotelLon}`)).json();
   rows=(r.forecasts||[]).filter(f=>f.date>=iso(a)&&f.date<=iso(end)).map(f=>{const d=f.parts&&f.parts.day||{},n=f.parts&&f.parts.night||{};return {t:f.date,c:YA[d.condition]??3,hi:d.temp_max??d.temp_avg,lo:n.temp_min??n.temp_avg,sn:0}});
   if(rows.length){src='Яндекс Погода';note='Прогноз на ваши даты.'}
  }
  if(!rows.length){
   const q=`latitude=${S.hotelLat}&longitude=${S.hotelLon}&elevation=1300&timezone=Europe%2FMoscow&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum`;
   if(end<=horizon){ const r=await (await fetch(`https://api.open-meteo.com/v1/forecast?${q}&start_date=${iso(a)}&end_date=${iso(end)}`)).json();
    rows=r.daily.time.map((t,i)=>({t,c:r.daily.weather_code[i],hi:r.daily.temperature_2m_max[i],lo:r.daily.temperature_2m_min[i],sn:r.daily.snowfall_sum[i]}));
    note='Прогноз на ваши даты.';
   } else { const ys=[1,2,3,4,5].map(k=>now.getFullYear()-k),acc={};
    await Promise.all(ys.map(async y=>{const s=new Date(a);s.setFullYear(y);const e=new Date(end);e.setFullYear(y);
     const r=await (await fetch(`https://archive-api.open-meteo.com/v1/archive?${q}&start_date=${iso(s)}&end_date=${iso(e)}`)).json();
     r.daily.time.forEach((t,i)=>{(acc[i]=acc[i]||[]).push({c:r.daily.weather_code[i],hi:r.daily.temperature_2m_max[i],lo:r.daily.temperature_2m_min[i],sn:r.daily.snowfall_sum[i]})})}));
    rows=Object.keys(acc).map(i=>{const x=acc[i],m=k=>x.reduce((s,v)=>s+(v[k]||0),0)/x.length;
     const cs=x.map(v=>v.c).sort((p,q)=>x.filter(z=>z.c===p).length-x.filter(z=>z.c===q).length).pop();return {t:iso(addD(a,+i)),c:cs,hi:m('hi'),lo:m('lo'),sn:m('sn')}});
    note='Точный прогноз доступен за 16 дней до даты. Пока показываем типичную погоду на эти даты по данным последних 5 лет.';}
  }
  if(tok!==wTok)return;
  const label=src==='Яндекс Погода'?'<b>Яндекс Погода</b> Данные взяты с сайта Яндекс Погоды':`<b>Источник</b> ${src}`;
  W.innerHTML=`<h4>Погода в Архызе: ${fmt(a)} — ${fmt(st.b)}</h4><div class="days">${rows.map(x=>{const w=WMO[x.c]||['·',''];return `<div class="d"><b>${fmt(D(x.t))}</b><i title="${w[1]}">${w[0]}</i><span>${sg(x.hi)} / ${sg(x.lo)}</span>${x.sn>0.4?`<span><br>снег ${Math.round(x.sn)} см</span>`:''}</div>`}).join('')}</div><p>${note}</p><div class="src">${label}${src==='Яндекс Погода'?'':` · <a href="${YLINK}" target="_blank" rel="noopener">Смотреть в Яндекс Погоде</a>`}</div>`;
  goal('weather_shown');
 }catch(e){ if(tok===wTok) W.innerHTML=`<h4>Погода в Архызе</h4><div class="src"><b>Яндекс Погода</b> <a href="${YLINK}" target="_blank" rel="noopener">Открыть прогноз на сайте Яндекс Погоды</a></div>`; } }
/* ---- TravelLine: грузим при подходе к блоку, без автопрокрутки ---- */
let tlLoaded=false,tlRoom='';
function loadTL(){ if(tlLoaded||/notl/.test(location.search))return; tlLoaded=true;
 (function(w){const q=[['setContext',C.tlContext,'ru'],['embed','booking-form',{provider:C.tlProvider,container:'tl-booking-form',adults:ad.value||'2',language:'ru',currency:'RUB',accommodationMode:'auto',autoScroll:'none',source:'landing',defaultCitizenship:'RUS',onBookingSuccess:()=>goal('booking_success')}]];
  const h=['ru-ibe.tlintegration.ru','ibe.tlintegration.ru','ibe.tlintegration.com'];const t=w.travelline=w.travelline||{},ti=t.integration=t.integration||{};ti.__cq=ti.__cq?ti.__cq.concat(q):q;
  if(!ti.__loader){ti.__loader=true;const d=w.document,c=d.head;(function l(h){if(!h.length)return;const s=d.createElement('script');s.async=true;s.src='https://'+h[0]+'/integration/loader.js';s.onerror=()=>{c.removeChild(s);l(h.slice(1))};c.appendChild(s)})(h)}})(window);
 // виджет иногда сам прокручивает страницу к себе: возвращаем позицию, пока пользователь сам не двигал страницу
 let touched=false,y0=window.scrollY;['wheel','touchstart','keydown','mousedown'].forEach(ev=>window.addEventListener(ev,()=>touched=true,{once:true,passive:true}));
 const guard=setInterval(()=>{if(!touched&&Math.abs(window.scrollY-y0)>300&&!location.hash&&!sessionStorage.getItem('tl-go')){window.scrollTo(0,y0)}},150);setTimeout(()=>clearInterval(guard),12000);}
new IntersectionObserver((en,ob)=>{if(en.some(x=>x.isIntersecting)){loadTL();ob.disconnect()}},{rootMargin:'700px 0px'}).observe($('#booking'));
function fb(){const p=new URLSearchParams();if(st.a)p.set('dateIn',iso(st.a));if(st.b)p.set('dateOut',iso(st.b));p.set('adults',ad.value);if(tlRoom)p.set('room-type',tlRoom);$('#bookFallback').href=C.bookingFallback+'?'+p}
function hint(){const h=$('#bkHint');if(!st.a||!st.b){h.hidden=true;return}
 h.hidden=false;h.innerHTML=`<span>📅 Ваши даты: <b>${fmt(st.a)} — ${fmt(st.b)}</b> (${nights()} ${plural(nights(),'ночь','ночи','ночей')}), гостей: <b>${ad.value}</b>. Выберите эти даты в форме ниже, чтобы увидеть цены.</span>`;fb()}
function goBook(){sessionStorage.setItem('tl-go','1');loadTL();$('#booking').scrollIntoView({behavior:'smooth'});setTimeout(()=>sessionStorage.removeItem('tl-go'),4000)}
ad.addEventListener('change',hint);
$('#search').addEventListener('submit',e=>{e.preventDefault();if(!st.a||!st.b){openCal();return}goal('search_dates',{adults:ad.value});hint();goBook()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#booking"]');if(a){sessionStorage.setItem('tl-go','1');loadTL();if(a.dataset.book){tlRoom=a.dataset.book;fb()}setTimeout(()=>sessionStorage.removeItem('tl-go'),4000)}});
})();
