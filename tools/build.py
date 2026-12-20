import html,json,os
OUT=__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)),"..")
H=html.escape
ROOMS=[
 dict(id="standard",name="Двухместный стандарт",tag="Стандарт",area=24,tl=376921,imgs=[f"s21-{i}" for i in range(6)]+[f"s34-{i}" for i in range(4)],
  desc="Просторный номер с двуспальной кроватью и диваном для третьего гостя. Ванная комната, халаты, тапочки, чайник, чай и кофе.",feats=["Двуспальная кровать + диван","Ванная, фен, халаты, тапочки","Мини-холодильник, чайник, ТВ"]),
 dict(id="floor1-double",name="Двухместный номер с двуспальной кроватью",tag="1 этаж",area=24,tl=377012,imgs=[f"e15-{i}" for i in range(6)],
  desc="Номер на 1 этаже: удобно с багажом и лыжами. Двуспальная кровать, диван, ванная комната, холодильник.",feats=["Двуспальная кровать + диван","Халаты, тапочки, чай и кофе","Холодильник, ТВ, Wi-Fi"]),
 dict(id="floor1-twin",name="Двухместный номер с раздельными кроватями",tag="1 этаж",area=24,tl=377011,imgs=[f"e14-{i}" for i in range(6)],
  desc="Две раздельные кровати и диван: подойдёт друзьям, коллегам или семье с ребёнком. Вид на горы из окна.",feats=["Две раздельные кровати + диван","Ванная, фен, гигиенические средства","Холодильник, чайник, чай и кофе"]),
 dict(id="improved",name="Улучшенный двухместный номер",tag="30 м²",area=30,tl=377006,imgs=[f"u37-{i}" for i in range(6)]+["u36-0","u36-1"],
  desc="Самый просторный номер отеля: двуспальная кровать, диван, большие окна с видом на горы и лес.",feats=["Двуспальная кровать + диван","Панорамные окна, вид на горы","Халаты, тапочки, чай и кофе"]),
 dict(id="basement-double",name="Двухместный стандарт с двуспальной кроватью",tag="Цокольный этаж",area=24,tl=377009,imgs=[f"ts7-{i}" for i in range(6)],
  desc="Тёплый номер на цокольном этаже, с окном. Всё для отдыха: чайник, холодильник, фен, телевизор.",feats=["Двуспальная кровать","Окно, чайник, холодильник","Завтрак и бассейн включены"]),
 dict(id="basement-twin",name="Двухместный стандарт с раздельными кроватями",tag="Цокольный этаж",area=24,tl=377010,imgs=[f"ts3-{i}" for i in range(6)],
  desc="Цокольный этаж, с окном. Две раздельные кровати и диван, рассчитан на 2–3 человека.",feats=["Две раздельные кровати + диван","Окно, чайник, холодильник","Завтрак и бассейн включены"]),
]
def room_html(r):
    ims=r["imgs"]
    slides="".join(f'<img src="assets/img/{i}.webp" alt="{H(r["name"])}, фото {n+1}" loading="lazy" data-lb="{r["id"]}" data-i="{n}">' for n,i in enumerate(ims))
    feats="".join(f"<li>{H(f)}</li>" for f in r["feats"])
    return f'''<article class="room" id="room-{r["id"]}" data-room="{r["id"]}" data-tl="{r["tl"]}">
<div class="room__media"><div class="slides" tabindex="0" aria-label="Фотографии номера">{slides}</div>
<button class="nav prev" aria-label="Назад">‹</button><button class="nav next" aria-label="Вперёд">›</button><span class="room__tag">{H(r["tag"])}</span></div>
<div class="room__body"><h3>{H(r["name"])}</h3>
<p class="room__meta">{r["area"]} м² · 1 комната · до 3 мест</p><p>{H(r["desc"])}</p><ul class="ticks">{feats}</ul>
<div class="room__cta"><a class="btn" href="#booking" data-book="{r["tl"]}" data-goal="room_book">Узнать цену</a><span class="small">Завтрак и бассейн включены</span></div></div></article>'''
gal={r["id"]:r["imgs"] for r in ROOMS}
gal["pool"]=["fa-2","fa-1","fa-11","fa-5","fa-0"]
gal["hotel"]=["fa-0","fa-3","fa-7","fa-6","fa-9","fa-8"]
gal["cafe"]=["ba-6","ba-7","ba-8","ba-9","ba-10","ba-4","ba-5"]

SCROLLJS="<script>try{history.scrollRestoration='manual'}catch(e){}(function(){var h=!!location.hash,t=false,s=Date.now();function top(){if(!h&&!t&&Date.now()-s<6000&&window.scrollY>0)window.scrollTo({top:0,behavior:'instant'})}['wheel','touchstart','keydown','mousedown'].forEach(function(e){addEventListener(e,function(){t=true},{passive:true,once:true})});addEventListener('scroll',top,{passive:true});addEventListener('pageshow',top);addEventListener('load',function(){top();setTimeout(top,300);setTimeout(top,1200)})})()</script>"
import os as _os
_IMG=_os.path.join(OUT,"assets","img")
def _have(prefix):
    out=[];n=0
    while _os.path.exists(f"{_IMG}/{prefix}-{n}.webp"): out.append(f"{prefix}-{n}");n+=1
    return out
WHYCARDS=[
 ("♨","Бассейн с подогревом","Открытый, круглогодичный, 13×7 м. Зимой вода 36 °C: после лыж или прогулки — прямо в горы под небо.","why-pool",["fa-2","fa-1","fa-11","fa-5","fa-0","fa-3"]),
 ("☕","Завтраки каждое утро","Комплексные завтраки с 07:30 до 10:00 в панорамном кафе на верхнем этаже с видом на хребет.","why-food",["ba-6","ba-4","ba-9","ba-7","ba-8","ba-10"]),
 ("⌂","В центре Архыза","Магазины, рынок, кафе, тропы к озёрам и река рядом. До канатных дорог Романтика — около 15 минут на машине.","why-center",["fa-7","ba-0","fa-10","ba-1","ba-3","fa-4"]),
 ("⛷","Для лыжников","Сушилка для горнолыжного снаряжения и обуви: утром всё сухое и тёплое.","why-ski",_have("dryer")),
 ("🍳","Кухня самообслуживания","Кухня для гостей, оборудована для самостоятельного приготовления еды: холодильник, микроволновка, столы.","why-kitchen",_have("kitchen")),
 ("P","Парковка бесплатно","На территории отеля, под видеонаблюдением. Бронировать место заранее не нужно.","why-park",["fa-9","fa-6","fa-0"]),
]
def _card(ic,title,text,key,imgs):
    strip=""
    if imgs:
        strip='<div class="strip">'+"".join(f'<img src="assets/img/{i}.webp" alt="{H(title)}, фото {n+1}" loading="lazy" data-lb="{key}" data-i="{n}">' for n,i in enumerate(imgs[:3]))+"</div>"
    cls="card card--ph"+("" if imgs else " card--nophoto")
    return f'<div class="{cls}"><div class="card__txt"><i class="ic">{ic}</i><h3>{H(title)}</h3><p>{H(text)}</p></div>{strip}</div>'
for _c in WHYCARDS:
    gal[_c[3]]=_c[4]
_inc=["Завтрак с 07:30 до 10:00","Подогреваемый бассейн","Сушилка для лыжного снаряжения","Кухня самообслуживания","Мангальная зона","Парковка с видеонаблюдением","Wi-Fi"]
WHY_HTML="".join(_card(*c) for c in WHYCARDS)+'<div class="card card--wide incl"><h3>Всё включено в стоимость проживания</h3><p>Завтрак, бассейн, сушилка и кухня входят в стоимость проживания.</p><ul class="incl__list">'+"".join(f"<li>{H(x)}</li>" for x in _inc)+"</ul></div>"

HTML=f'''<!DOCTYPE html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
{SCROLLJS}
<title>Отель «Кавказ» в Архызе — номера с завтраком и подогреваемым бассейном</title>
<meta name="description" content="Отель «Кавказ» в центре посёлка Архыз: 32 номера, завтрак и открытый бассейн с подогревом 36 °C включены в стоимость. Онлайн-бронирование, погода на ваши даты, всё о курорте зимой 2026/27.">
<meta name="robots" content="noindex,nofollow"><!-- PREVIEW: удалить эту строку при запуске на боевом домене -->
<meta name="theme-color" content="#2f4a42">
<meta property="og:type" content="website"><meta property="og:title" content="Отель «Кавказ» — Архыз"><meta property="og:description" content="Бассейн с подогревом, завтраки и вид на горы. Номера от 24 м².">
<meta property="og:image" content="assets/img/hero-poster.jpg"><meta property="og:locale" content="ru_RU">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/Manrope-400-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/fonts/fonts.css"><link rel="stylesheet" href="assets/style.css?v=9">
<script type="application/ld+json">{json.dumps({"@context":"https://schema.org","@type":"Hotel","name":"Отель «Кавказ»","image":"assets/img/hero-poster.jpg","telephone":"+7 928-922-84-44","email":"89289228444@mail.ru","address":{"@type":"PostalAddress","streetAddress":"улица Хубиева, 3А","addressLocality":"село Архыз","addressRegion":"Карачаево-Черкесская Республика","addressCountry":"RU"},"geo":{"@type":"GeoCoordinates","latitude":43.3344784,"longitude":41.1653976},"checkinTime":"14:00","checkoutTime":"12:00","numberOfRooms":32,"amenityFeature":[{"@type":"LocationFeatureSpecification","name":"Открытый бассейн с подогревом","value":True},{"@type":"LocationFeatureSpecification","name":"Завтрак включён","value":True},{"@type":"LocationFeatureSpecification","name":"Бесплатная парковка","value":True},{"@type":"LocationFeatureSpecification","name":"Wi-Fi","value":True}]},ensure_ascii=False)}</script>
</head><body>
<header class="top" id="top"><div class="wrap top__in">
<a class="logo" href="#top" aria-label="Отель Кавказ"><svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true"><path d="M0 22 11 3l6 10 4-6 9 15z" fill="currentColor"/></svg><span>Кавказ<small>отель · Архыз</small></span></a>
<nav class="nav-main" id="nav"><a href="#rooms">Номера</a><a href="#pool">Бассейн</a><a href="#resort">Курорт</a><a href="#reviews">Отзывы</a><a href="#contacts">Контакты</a></nav>
<a class="top__phone" href="tel:+79289228444" data-goal="phone_click">+7 928 922-84-44</a>
<a class="btn btn--sm" href="#booking" data-goal="book_click">Забронировать</a>
<button class="burger" id="burger" aria-label="Меню" aria-expanded="false"><span></span><span></span></button></div></header>

<section class="hero"><video class="hero__video" autoplay muted loop playsinline preload="metadata" poster="assets/img/hero-poster.jpg"><source src="assets/video/hero.mp4" type="video/mp4"></video><div class="hero__shade"></div>
<div class="wrap hero__in"><p class="eyebrow">Архыз · Карачаево-Черкесия</p>
<h1>Тёплый отель в центре Архыза</h1>
<p class="lead">Бассейн с подогревом под открытым небом, завтрак и вид на горы — всё включено в стоимость номера.</p>
<form class="search" id="search" autocomplete="off"><div class="field range"><label for="range">Заезд — выезд</label><input type="text" id="range" readonly placeholder="Выберите даты" autocomplete="off" aria-haspopup="dialog" aria-expanded="false"><div class="cal" id="cal" role="dialog" aria-label="Выбор дат" hidden></div></div>
<div class="field"><label for="adults">Гостей</label><select id="adults"><option>1</option><option selected>2</option><option>3</option></select></div>
<button class="btn btn--lg" type="submit" data-goal="search_submit">Найти номер</button></form>
<div class="weather" id="weather" hidden aria-live="polite"></div>
<ul class="facts"><li><b>32</b> номера</li><li><b>36 °C</b> бассейн зимой</li><li><b>07:30–10:00</b> завтрак</li><li><b>Бесплатная</b> парковка</li></ul></div></section>

<section class="sec" id="why"><div class="wrap"><h2>Почему гости возвращаются</h2>
<div class="grid2">{WHY_HTML}</div></div></section>

<section class="sec sec--tint" id="rooms"><div class="wrap"><div class="head"><h2>Номера</h2><p>Все номера — для 2–3 гостей. Цены на выбранные даты показывает онлайн-бронирование, без звонков и ожидания.</p></div>
<div class="rooms">{"".join(room_html(r) for r in ROOMS)}</div>
<p class="note">В оснащении номеров: Wi-Fi, телевизор, электронные замки, фен, ортопедический матрас, отопление, туалетные принадлежности, вид на горы или во двор (зависит от номера).</p></div></section>

<section class="sec" id="pool"><div class="wrap split"><div class="split__txt"><h2>Бассейн под открытым небом</h2>
<p>Подогреваемый бассейн работает круглый год: зимой <b>36 °C</b>, в остальное время <b>34 °C</b>. Длина 13 м, ширина 7 м, глубина 1,4 м. Вечером с подсветкой — самое запоминающееся место отеля.</p>
<ul class="ticks"><li>Входит в стоимость проживания</li><li>Вид на горы и заснеженный лес</li><li>Горячая вода, когда на улице минус</li></ul>
<a class="btn" href="#booking" data-goal="book_click">Забронировать</a></div>
<div class="mosaic" data-gal="pool"><img src="assets/img/fa-2.webp" alt="Бассейн отеля Кавказ вечером" loading="lazy" data-lb="pool" data-i="0"><img src="assets/img/fa-1.webp" alt="Отель Кавказ вечером" loading="lazy" data-lb="pool" data-i="1"><img src="assets/img/fa-11.webp" alt="Бассейн сверху" loading="lazy" data-lb="pool" data-i="2"></div></div></section>

<section class="sec sec--tint" id="food"><div class="wrap split split--rev"><div class="mosaic mosaic--2" data-gal="cafe"><img src="assets/img/ba-6.webp" alt="Панорамное кафе отеля" loading="lazy" data-lb="cafe" data-i="0"><img src="assets/img/ba-9.webp" alt="Зал завтраков" loading="lazy" data-lb="cafe" data-i="3"></div>
<div class="split__txt"><h2>Завтраки с видом на горы</h2><p>Комплексные завтраки каждое утро с 07:30 до 10:00 — каши, омлет или яичница, сосиски, свежие овощи, сырники или запеканка, кофе и чай. Гости отдельно хвалят их в отзывах.</p>
<p>Зал на верхнем этаже с панорамными окнами. Для самостоятельной готовки есть кухня общего пользования и мангальная зона.</p></div></div></section>



<section class="sec" id="booking"><div class="wrap"><div class="head"><h2>Цены и бронирование</h2><p>Выберите даты — покажем свободные номера и цены напрямую от отеля, без комиссий агрегаторов.</p></div>
<div class="bk-hint" id="bkHint" hidden></div>
<div id="prices" class="prices" aria-live="polite"><div class="pr-empty"><p>Выберите даты заезда и выезда, чтобы увидеть свободные номера и цены.</p><button class="btn" type="button" data-opencal data-goal="open_calendar">Выбрать даты</button></div></div>
<div id="tl-booking-form" hidden></div>
<div class="bk-fb"><span>Бронирование и оплата оформляются на официальной странице отеля (TravelLine).</span><a class="btn btn--sm btn--ghost js-bookfb" href="https://arkhyz-kavkaz.ru/booking/" target="_blank" rel="noopener" data-goal="book_fallback">Открыть страницу бронирования</a><a class="btn btn--sm btn--ghost" href="tel:+79289228444" data-goal="phone_click">Позвонить</a></div></div></section>
<section class="sec sec--tint" id="resort"><div class="wrap"><div class="head"><h2>Архыз зимой 2026/27</h2><p>Коротко о курорте на 19 декабря 2026. Цены и расписание меняются — проверяйте на сайте курорта.</p></div>
<div class="grid3">
<div class="card"><h3>Катание</h3><p>9 канатных дорог, до 27 км трасс, пологие трассы для новичков и красные склоны для опытных. Сезон открылся 14 ноября, трассы запускают поэтапно. Вечернее катание — до 21:30.</p></div>
<div class="card"><h3>Ски-пасс</h3><table class="tbl"><tr><td>День, 4–24 дек.</td><td>2 800 ₽</td></tr><tr><td>Ребёнок 6–13 лет</td><td>1 700 ₽</td></tr><tr><td>3 дня подряд</td><td>7 950 ₽</td></tr><tr><td>Сезонный взрослый</td><td>55 000 ₽</td></tr></table><p class="small">С 25 декабря — новогодние цены. Дети до 5 лет — 1 ₽. <a href="https://tickets.resort-a.com/" target="_blank" rel="noopener">Купить на сайте курорта</a></p></div>
<div class="card"><h3>Погода</h3><p>Зимой в Архызе мягко: днём обычно −5…−8 °C, ночью в посёлке −7…−12 °C. В феврале больше всего снега. Введите даты — покажем прогноз для вашей поездки.</p><a class="btn btn--ghost" href="#top" data-goal="weather_link">Выбрать даты</a></div>
</div>
<h3 class="sub">Развлечения зимой, кроме лыж</h3>
<div class="grid4 ent">
<div class="mini"><i>🏔</i><b>Снегоходы</b><span>Маршруты с инструктором к панорамам хребта и Софийским водопадам. Прошлой зимой — от 5 000 ₽, к водопадам около 10 000 ₽.</span></div>
<div class="mini"><i>🛞</i><b>Квадроциклы и багги</b><span>Экскурсии по долине Большого Зеленчука и к озёрам. Зимой зависят от снега, график и цены уточняйте у организаторов.</span></div>
<div class="mini"><i>🚙</i><b>Джиппинг</b><span>Поездки на внедорожниках к Софийским озёрам и водопадам, примерно 15 км от посёлка.</span></div>
<div class="mini"><i>🐎</i><b>Верховые прогулки</b><span>Лошади и конные маршруты рядом с посёлком, подходят и для детей.</span></div>
<div class="mini"><i>🚠</i><b>Гондола и качели</b><span>Высокогорные качели на верхних станциях «Млечного пути» и «Лунного экспресса»; зимой на гондолах продают прогулочные билеты без лыж.</span></div>
<div class="mini"><i>🦙</i><b>Парк альпак «Альпачино»</b><span>Возле верхней станции канатной дороги «Спутник». Прошлой зимой билет 2 350 ₽ взрослым, 1 750 ₽ детям.</span></div>
<div class="mini"><i>🛷</i><b>Тюбинг и каток</b><span>Тюбинг около 500 ₽ за спуск, открытый каток в Романтике.</span></div>
<div class="mini"><i>🗺</i><b>Экскурсии</b><span>Лик Христа (526 ступеней), Нижне-Архызское городище X века, обсерватория РАН на высоте 2 100 м.</span></div>
</div>
<p class="small">Цены ориентировочные, по данным прошлого сезона; организаторы могут менять расписание. Администратор отеля подскажет по телефону +7 928 922-84-44.</p>
<h3 class="sub">Как добраться</h3>
<p>От аэропорта Минеральных Вод — 210–220 км, около 3,5 часа на такси или 4,5 часа на автобусе. Из Москвы ходит поезд №169/170 «Архыз» до Минвод, а пассажирам поезда с 7 декабря 2026 по 28 марта 2027 доступна скидка 7% на ски-пасс. На машине — через Черкесск и Зеленчукскую, нужна зимняя резина. Поможем заказать трансфер — напишите нам.</p>
<p class="small">Источники: <a href="https://experience.tripster.ru/experience/131917/" target="_blank" rel="noopener">Tripster</a>, <a href="https://www.onetwotrip.com/ru/blog/guides/russian-federation/otdyh-ne-za-gorami-chem-zanyatsya-zimoj-v-arhyze/" target="_blank" rel="noopener">OneTwoTrip</a>, <a href="https://tickets.resort-a.com/" target="_blank" rel="noopener">tickets.resort-a.com</a>, <a href="https://kurortmax.ru/news/arkhyz-2026-2027-gid-po-kurortu-ski-passy-oteli-i-tseny/" target="_blank" rel="noopener">Kurortmax</a> (обновлено 09.12.2026).</p></div></section>
<section class="sec" id="reviews"><div class="wrap"><div class="head"><h2>Что пишут гости</h2><p>Отзывы с открытых площадок. Оригиналы можно прочитать по ссылкам.</p></div>
<div class="grid3 rev">
<blockquote><p>«Понравилось всё! Вежливый персонал, вкусные завтраки, отличный бассейн. В комнате есть всё необходимое для проживания: полотенце, халаты, фен, гель, шампунь, щётки. Всем советую, и сама ещё приеду!»</p><cite>Виктория, октябрь 2026 · <a href="https://101hotels.com/opinions/hotel/arkhyz/hotel_kavkaz.html" target="_blank" rel="noopener">101hotels</a></cite></blockquote>
<blockquote><p>«Прекрасный отель с отличным обслуживанием. Номер нам достался светлым, чистым и комфортабельным. Персонал приветливый и отзывчивый. Локация — супер!»</p><cite>Мария, январь 2026 · <a href="https://101hotels.com/opinions/hotel/arkhyz/hotel_kavkaz.html" target="_blank" rel="noopener">101hotels</a></cite></blockquote>
<blockquote><p>«Очень доброжелательный персонал. Вкусные завтраки. Всегда чистый и тёплый бассейн. Рядом рынок, магазины, кафе. Очень хочется вернуться снова.»</p><cite>Гость · <a href="https://ostrovok.ru/hotel/russia/arhiz/mid10213906/kavkaz_hotel_2/" target="_blank" rel="noopener">Островок</a></cite></blockquote>
<blockquote><p>«Чисто, хорошее бельё и удобный матрас, вкусный и разнообразный завтрак.»</p><cite>Гость · <a href="https://ostrovok.ru/hotel/russia/arhiz/mid10213906/kavkaz_hotel_2/" target="_blank" rel="noopener">Островок</a></cite></blockquote>
<blockquote><p>«Сам отель очень понравился, чисто, вкусные комплексные завтраки включены в стоимость. Хочется сюда вернуться.»</p><cite>Elena, август 2023 · <a href="https://ostrovok.ru/hotel/russia/arhiz/mid10213906/kavkaz_hotel_2/" target="_blank" rel="noopener">Островок</a></cite></blockquote>
<div class="score"><b>9,0</b><span>«Превосходно» на Островке</span><b>649</b><span>отзывов на 101hotels</span></div></div></div></section>

<section class="sec sec--tint" id="faq"><div class="wrap narrow"><h2>Условия и вопросы</h2>
<details open><summary>Заезд и выезд</summary><p>Заезд с 14:00, выезд до 12:00. При заселении нужны документы, удостоверяющие личность.</p></details>
<details><summary>Отмена бронирования</summary><p>Бесплатная отмена за 14 дней до заезда. При отмене позже удерживается стоимость первой ночи. В праздничные дни предоплата невозвратна. Бронь подтверждается после получения предоплаты.</p></details>
<details><summary>Дети и дополнительные места</summary><p>Дети до 5 лет размещаются бесплатно без дополнительного места. Номера рассчитаны на 2–3 человека, в каждом есть диван.</p></details>
<details><summary>Можно с животными и курить?</summary><p>Нет: заселение с животными не предусмотрено, курение в помещениях запрещено. Тишина в номерах после 23:00.</p></details>
<details><summary>Сколько до подъёмников?</summary><p>Отель в посёлке Архыз, до канатных дорог Романтика около 7,5 км (примерно 15 минут на машине). Мы подскажем, как добраться на такси.</p></details>
<details><summary>Есть ли парковка и Wi-Fi?</summary><p>Парковка на территории бесплатная, с видеонаблюдением, бронировать не нужно. Wi-Fi в номерах есть.</p></details></div></section>

<section class="sec" id="contacts"><div class="wrap split"><div class="split__txt"><h2>Контакты</h2>
<p><b>Адрес</b><br>Карачаево-Черкесская Республика, Зеленчукский район, село Архыз, улица Хубиева, 3А</p>
<p><b>Отдел бронирования</b><br><a href="tel:+79289228444" data-goal="phone_click">+7 928 922-84-44</a></p>
<p class="msgs"><a class="btn btn--ghost" href="https://wa.me/79289228444" target="_blank" rel="noopener" data-goal="wa_click">WhatsApp</a> <a class="btn btn--ghost" href="https://t.me/9289228444" target="_blank" rel="noopener" data-goal="tg_click">Telegram</a> <a class="btn btn--ghost" href="mailto:89289228444@mail.ru" data-goal="mail_click">Email</a></p></div>
<div class="map"><iframe title="Карта: отель Кавказ, Архыз" loading="lazy" src="https://yandex.ru/map-widget/v1/?ll=41.1653976%2C43.3344784&z=15&pt=41.1653976%2C43.3344784%2Cpm2rdm"></iframe></div></div></section>

<footer class="foot"><div class="wrap"><div class="foot__in"><span>© 2026 Отель «Кавказ», Архыз</span><span><a href="privacy.html">Политика обработки персональных данных</a> · <a href="https://arkhyz-kavkaz.ru/" target="_blank" rel="noopener">Официальный сайт отеля</a></span></div>
<p class="small foot__legal">[Реквизиты: наименование юр. лица/ИП, ИНН, ОГРН/ОГРНИП, адрес — заполнить]. Фотографии: Кристина Байрамкулова. WhatsApp принадлежит компании Meta, признанной в РФ экстремистской организацией и запрещённой. Не является публичной офертой; актуальные цены и условия — в модуле бронирования.</p></div></footer>

<div class="mbar"><a href="tel:+79289228444" data-goal="phone_click">Позвонить</a><a href="https://wa.me/79289228444" data-goal="wa_click" target="_blank" rel="noopener">WhatsApp</a><a class="mbar__book" href="#booking" data-goal="book_click">Забронировать</a></div>
<div class="cookie" id="cookie" hidden><p>Мы используем файлы cookie и сервис Яндекс Метрика, чтобы сайт работал лучше. Продолжая пользоваться сайтом, вы соглашаетесь с <a href="privacy.html">политикой обработки данных</a>.</p><div><button class="btn btn--sm" id="cookieOk">Принять</button> <button class="btn btn--sm btn--ghost" id="cookieNo">Только необходимые</button></div></div>
<div class="lb" id="lb" hidden><button class="lb__x" aria-label="Закрыть">×</button><button class="lb__n lb__p" aria-label="Назад">‹</button><img id="lbImg" alt=""><button class="lb__n lb__f" aria-label="Вперёд">›</button><span id="lbCnt"></span></div>
<script>window.SITE={json.dumps(dict(gal=gal,rooms={str(r['tl']):[r['imgs'][0],r['id']] for r in ROOMS},hotelLat=43.3344784,hotelLon=41.1653976),ensure_ascii=False)};</script>
<script src="assets/config.js?v=9"></script><script src="assets/app.js?v=9"></script>
</body></html>'''
open(f"{OUT}/index.html","w",encoding="utf-8").write(HTML)
print(len(HTML))
