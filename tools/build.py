import html,json,os
OUT=__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)),"..")
H=html.escape
V=27
ROOMS=[
 dict(id="basement-double",name="(цоколь) Двухместный стандарт с двуспальной кроватью",area=24,tl=377009,imgs=["r7-6351","r7-6335","r7-6353","r7-6339","r7-6341"],
  desc="Уютный номер на цокольном этаже, с окном. Всё для отдыха под рукой, а цена приятнее, чем на верхних этажах.",feats=["Двуспальная кровать + диван","Чайник, холодильник, фен, телевизор","Ванная комната, халаты и тапочки"]),
 dict(id="basement-twin",name="(цоколь) Двухместный стандарт с раздельными кроватями",area=24,tl=377010,imgs=["r3-6303","r3-6308","r3-6305","r3-6314","r3-6323"],
  desc="Цокольный этаж, с окном. Две отдельные кровати: удобно друзьям, коллегам и компании лыжников.",feats=["Две раздельные кровати + диван","Чайник, холодильник, фен, телевизор","Ванная комната, халаты и тапочки"]),
 dict(id="floor1-double",name="(1 этаж) Двухместный номер с двуспальной кроватью",area=24,tl=377012,imgs=["r15-6277","r15-6273","r15-6281","r15-6287","r15-6293","r15-6295","e15-5"],
  desc="Номер на первом этаже: не нужно подниматься по лестнице с багажом и лыжами.",feats=["Двуспальная кровать + диван","Холодильник, чайник, чай и кофе","Ванная комната, халаты и тапочки"]),
 dict(id="floor1-twin",name="(1 этаж) Двухместный номер с раздельными кроватями",area=24,tl=377011,imgs=["r14-6242","r14-6245","r14-6256","r14-6266","e14-4","e14-5"],
  desc="Первый этаж и две отдельные кровати: подойдёт друзьям, коллегам или родителю с ребёнком.",feats=["Две раздельные кровати + диван","Холодильник, чайник, чай и кофе","Ванная комната, фен, гигиенические средства"]),
 dict(id="standard",name="Двухместный стандарт",area=24,tl=376921,beds=True,imgs=["s21-1","s23-1","s34-0","s34-2","s21-2","s21-5","s23-0","s23-3","s34-1","s21-4"],
  desc="Просторный светлый номер с диваном, ванной комнатой и всем, что нужно для отдыха в горах.",feats=["Диван для третьего гостя","Холодильник, чайник, чай и кофе","Ванная комната, фен, халаты и тапочки"]),
 dict(id="improved",name="Улучшенный двухместный номер",area="24–30",tl=377006,beds=True,view="Вид на горы и реку",imgs=["u37-0","u36-2","u37-3","u36-0","u37-2","u36-3","u29-0","u37-1","u29-1","u37-4","u37-5"],
  desc="Светлый номер для спокойного отдыха: за окном горы, заснеженный лес и река.",feats=["Диван для третьего гостя","Холодильник, чайник, чай и кофе","Ванная комната, фен, халаты и тапочки"]),
]
ALT={"u36-2":"вид из окна на горы и реку","u36-3":"вид из окна на горы","u37-3":"вид из окна на горы и лес","s34-2":"вид из окна на горы","s23-3":"вид из окна на горы","e15-5":"вид из окна","e14-5":"вид из окна на горы"}
def room_html(r):
    ims=r["imgs"]
    slides="".join(f'<img src="assets/img/{i}.webp" alt="{H(r["name"])}: {ALT.get(i,"фото "+str(n+1))}" loading="lazy" data-lb="{r["id"]}" data-i="{n}">' for n,i in enumerate(ims))
    feats="".join(f"<li>{H(f)}</li>" for f in r["feats"])
    view=f'<li class="ticks__hl">{H(r["view"])}</li>' if r.get("view") else ""
    tag=f'<span class="room__tag">{H(r["view"])}</span>' if r.get("view") else ""
    beds='<p class="room__beds"><b>Кровати на выбор:</b> одна общая или две раздельные. Укажите пожелание при бронировании.</p>' if r.get("beds") else ""
    return f'''<article class="room" id="room-{r["id"]}" data-room="{r["id"]}" data-tl="{r["tl"]}">
<div class="room__media"><div class="slides" tabindex="0" aria-label="Фотографии номера">{slides}</div>
<button class="nav prev" aria-label="Назад">‹</button><button class="nav next" aria-label="Вперёд">›</button>{tag}</div>
<div class="room__body"><h3>{H(r["name"])}</h3>
<p class="room__meta">{r["area"]} м² · 2 основных места + 1 дополнительное</p>{beds}<p>{H(r["desc"])}</p><ul class="ticks">{view}{feats}</ul>
<div class="room__fam"><p><b>Едете втроём?</b> Дополнительное место — за отдельную плату.</p><p><b>Дети до 6 лет — бесплатно,</b> если отдельное место не нужно.</p></div>
<div class="room__bk"><div class="field range"><label for="d-{r["id"]}">Даты проживания</label><input type="text" id="d-{r["id"]}" data-range readonly placeholder="Выберите даты" autocomplete="off" aria-haspopup="dialog"></div><div class="room__price" data-price="{r["tl"]}"></div></div><div class="offers" data-offers="{r["tl"]}" aria-live="polite"></div></div></article>'''
gal={r["id"]:r["imgs"] for r in ROOMS}
gal["pool"]=["fa-2","fa-1","pool-0","fa-11","fa-5","fa-0"]
gal["hotel"]=["fa-0","fa-3","fa-7","fa-6","fa-9","fa-8"]
gal["cafe"]=["food-0","food-1","food-2","food-3","food-4","hall-0","hall-1","hall-2","ba-6","ba-7","ba-8","ba-9","ba-10","ba-4","ba-5"]

_sp=__import__("os").path.join(OUT,"assets","stories","stories.json")
STORIES=json.load(open(_sp,encoding="utf-8")) if __import__("os").path.exists(_sp) else []
_ico='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M10.5 9v6l4.5-3z" fill="currentColor"/></svg>'
STORIES_HTML='<div class="st-row" aria-label="Контент гостей">'+("".join(f'<button type="button" class="st" data-st="{i}"><span class="st__r"><img src="assets/stories/{g["cover"]}" alt="" loading="lazy"></span>{H(g["title"])}</button>' for i,g in enumerate(STORIES)) or f'<button type="button" class="st" data-st="0"><span class="st__r"><span class="st__i">{_ico}</span></span>Контент гостей</button>')+'</div>'
SCROLLJS="<script>try{history.scrollRestoration='manual'}catch(e){}(function(){var h=!!location.hash,t=false,s=Date.now();function top(){if(!h&&!t&&Date.now()-s<2500&&window.scrollY>0)window.scrollTo({top:0,behavior:'instant'})}['wheel','touchstart','keydown','mousedown','pointerdown'].forEach(function(e){addEventListener(e,function(){t=true},{passive:true,once:true})});addEventListener('scroll',top,{passive:true});addEventListener('pageshow',top);addEventListener('load',function(){top();setTimeout(top,300);setTimeout(top,1200)})})()</script>"
import os as _os
_IMG=_os.path.join(OUT,"assets","img")
def _have(prefix):
    out=[];n=0
    while _os.path.exists(f"{_IMG}/{prefix}-{n}.webp"): out.append(f"{prefix}-{n}");n+=1
    return out
WHYCARDS=[
 ("♨","Бассейн с подогревом","Открытый, круглогодичный, 13×7 м. Зимой вода 36 °C: после лыж или прогулки — прямо в горы под небо.","why-pool",["fa-1","pool-0","fa-2","fa-11","fa-5","fa-0","fa-3"]),
 ("☕","Завтраки каждое утро","Комплексные завтраки с 07:30 до 10:00 в панорамном кафе на верхнем этаже с видом на хребет.","why-food",["food-1","food-0","food-2","food-3","food-4","hall-0","hall-1","hall-2","ba-6","ba-9"]),
 ("⌂","В центре Архыза","Магазины, рынок, кафе, тропы к озёрам и река рядом. До канатных дорог Романтика — около 15 минут на машине.","why-center",["view-0","fa-7","ba-0","fa-10","ba-1","ba-3","fa-4"]),
 ("⛷","Для лыжников","Сушилка для ботинок и отдельная стойка для лыж: утром всё сухое и тёплое.","why-ski",_have("dryer")),
 ("🍳","Кухня самообслуживания","Готовьте сами, когда захочется: плита, холодильники, микроволновка, посуда и большие столы для компании.","why-kitchen",_have("kitchen")),
 ("🔥","Мангальная зона","Мангалы под навесом и столики на свежем воздухе: шашлык после лыж или прогулки в горах.","why-grill",["mangal-0","mangal-1"]),
]
_POS={"why-pool":"46% 60%","why-food":"50% 47%","why-center":"42% 50%","why-ski":"60% 45%","why-kitchen":"60% 45%","why-grill":"70% 58%"}
def _card(ic,title,text,key,imgs):
    n=len(imgs)
    shot=f'''<button type="button" class="shot" data-lb="{key}" data-i="0" style="--pos:{_POS[key]}" aria-label="{H(title)}: открыть галерею, {n} фото"><img src="assets/img/{imgs[0]}.webp" alt="" loading="lazy"><img class="shot__blur" src="assets/img/{imgs[0]}.webp" alt="" loading="lazy"><span class="shot__n">{n} фото ›</span></button>'''
    return f'<div class="card card--ph">{shot}<div class="card__txt"><i class="ic">{ic}</i><h3>{H(title)}</h3><p>{H(text)}</p></div></div>'
for _c in WHYCARDS:
    gal[_c[3]]=_c[4]
_inc=["Завтрак с 07:30 до 10:00","Подогреваемый бассейн","Сушилка для лыжного снаряжения","Кухня самообслуживания","Мангальная зона","Парковка с видеонаблюдением"]
WHY_HTML="".join(_card(*c) for c in WHYCARDS)+'<div class="card card--wide incl"><h3>В стоимость проживания входит:</h3><ul class="incl__list">'+"".join(f"<li>{H(x)}</li>" for x in _inc)+"</ul></div>"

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
<link rel="stylesheet" href="assets/fonts/fonts.css"><link rel="stylesheet" href="assets/style.css?v={V}">
<script type="application/ld+json">{json.dumps({"@context":"https://schema.org","@type":"Hotel","name":"Отель «Кавказ»","image":"assets/img/hero-poster.jpg","telephone":"+7 928-922-84-44","email":"89289228444@mail.ru","address":{"@type":"PostalAddress","streetAddress":"улица Хубиева, 3А","addressLocality":"село Архыз","addressRegion":"Карачаево-Черкесская Республика","addressCountry":"RU"},"geo":{"@type":"GeoCoordinates","latitude":43.3344784,"longitude":41.1653976},"checkinTime":"14:00","checkoutTime":"12:00","numberOfRooms":32,"amenityFeature":[{"@type":"LocationFeatureSpecification","name":"Открытый бассейн с подогревом","value":True},{"@type":"LocationFeatureSpecification","name":"Завтрак включён","value":True},{"@type":"LocationFeatureSpecification","name":"Бесплатная парковка","value":True},{"@type":"LocationFeatureSpecification","name":"Wi-Fi","value":True}]},ensure_ascii=False)}</script>
</head><body>
<header class="top" id="top"><div class="wrap top__in">
<a class="logo" href="#top" aria-label="Отель Кавказ"><svg width="30" height="22" viewBox="0 0 30 22" aria-hidden="true"><path d="M0 22 11 3l6 10 4-6 9 15z" fill="currentColor"/></svg><span>Кавказ<small>отель · Архыз</small></span></a>
<nav class="nav-main" id="nav"><a href="#rooms">Номера</a><a href="#pool">Бассейн</a><a href="#resort">Курорт</a><a href="#reviews">Отзывы</a><a href="#contacts">Контакты</a></nav>
<a class="top__phone" href="tel:+79289228444" data-goal="phone_click">+7 928 922-84-44</a>
<a class="btn btn--sm" href="#booking" data-goal="book_click">Забронировать</a>
<button class="burger" id="burger" aria-label="Меню" aria-expanded="false"><span></span><span></span></button></div></header>

<section class="hero"><video class="hero__video" autoplay muted loop playsinline preload="metadata" poster="assets/img/hero-poster.jpg"><source src="assets/video/hero.mp4" type="video/mp4"></video><div class="hero__shade"></div>
<svg class="hero__ridge" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true"><path d="M0 250 180 120 300 200 470 60 640 210 800 110 960 220 1130 90 1290 200 1440 130V320H0z" fill="#efe6d6" opacity=".45"/><path d="M0 300 220 190 390 270 600 160 780 280 990 180 1190 280 1440 200V320H0z" fill="#f3ecdf" opacity=".8"/></svg>
<div class="wrap hero__in"><div class="hero__panel"><svg class="hero__mnt" viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 500V380L150 270 250 345 420 215 500 290 650 120 800 270V500z" fill="#dccdb2" opacity=".42"/><path d="M0 500V410L170 290 300 390 470 250 620 380 720 310 800 370V500z" fill="#d3c2a3" opacity=".38"/></svg>
<h1>Отель Кавказ</h1>
<figure class="verse"><blockquote><p>Хотя я судьбой на заре моих дней,<br>О южные горы, отторгнут от вас,<br>Чтоб вечно их помнить, там надо быть раз.<br>Как сладкую песню отчизны моей,<br><span class="verse__last">Люблю я Кавказ.</span></p></blockquote>
<figcaption>— М. Ю. Лермонтов, «Кавказ», 1830 · <button type="button" class="verse__more" data-poem data-goal="poem_open">Читать полностью</button></figcaption></figure>
<p class="motto">Вы отдыхаете — мы работаем</p>
<div class="lead"><p>Мы рады приветствовать вас в высокогорном посёлке Архыз, в нашем семейном отеле.</p><p>В самом центре окружённого горами посёлка расположился наш отель. Мы предлагаем вам провести отдых в комфортабельных номерах с завтраками и тёплым бассейном.</p><p>Спланируйте ваш отдых с нами.</p></div>
<form class="search" id="search" autocomplete="off"><div class="field range"><label for="range">Заезд — выезд</label><input type="text" id="range" data-range readonly placeholder="Выберите даты" autocomplete="off" aria-haspopup="dialog"></div><div class="field"><label>Гостей</label><select data-adults><option value="1">1</option><option value="2" selected>2</option><option value="3">3 (с доп. местом)</option></select></div><button class="btn btn--lg" type="submit" data-goal="search_submit">Найти номер</button></form>
<div class="weather" data-weather hidden aria-live="polite"></div>
<ul class="facts"><li><b>32</b> номера</li><li><b>36 °C</b> бассейн зимой</li><li><b>07:30–10:00</b> завтрак</li><li><b>Бесплатная</b> парковка</li></ul></div></div></section>

<section class="sec" id="why"><div class="wrap"><h2>Почему гости возвращаются</h2>
<div class="grid2">{WHY_HTML}</div></div></section>

<section class="sec sec--tint" id="rooms"><div class="wrap"><div class="head"><h2>Номера и цены</h2><p>Шесть категорий для 2–3 гостей. Завтрак и бассейн включены.</p></div>
<div class="bar" id="booking"><div class="bar__f"><div class="field range"><label for="rangeRooms">Заезд — выезд</label><input type="text" id="rangeRooms" data-range readonly placeholder="Выберите даты" autocomplete="off" aria-haspopup="dialog"></div><div class="field"><label>Гостей</label><select data-adults><option value="1">1</option><option value="2" selected>2</option><option value="3">3 (с доп. местом)</option></select></div></div><div class="bar__s" id="status" aria-live="polite"></div>
<p class="small">Едете с ребёнком до 6 лет и отдельное место не нужно? Не включайте его в число гостей: проживание бесплатное.</p></div>
<div class="rooms">{"".join(room_html(r) for r in ROOMS)}</div>
<p class="note">В оснащении номеров: Wi-Fi, телевизор, электронные замки, фен, ортопедический матрас, отопление, туалетные принадлежности, вид на горы или во двор (зависит от номера).</p>
<div class="bk-fb"><span>Бронирование и оплата оформляются на официальной странице отеля (TravelLine).</span><a class="btn btn--sm btn--ghost js-bookfb" href="https://arkhyz-kavkaz.ru/booking/" target="_blank" rel="noopener" data-goal="book_fallback">Открыть страницу бронирования</a><a class="btn btn--sm btn--ghost" href="tel:+79289228444" data-goal="phone_click">Позвонить</a></div></div></section>

<section class="sec" id="pool"><div class="wrap split"><div class="split__txt"><h2>Бассейн под открытым небом</h2>
<p>Подогреваемый бассейн работает круглый год: зимой <b>36 °C</b>, в остальное время <b>34 °C</b>. Длина 13 м, ширина 7 м, глубина 1,4 м. Вечером с подсветкой — самое запоминающееся место отеля.</p>
<ul class="ticks"><li>Входит в стоимость проживания</li><li>Вид на горы и заснеженный лес</li><li>Горячая вода, когда на улице минус</li></ul>
<a class="btn" href="#booking" data-goal="book_click">Забронировать</a></div>
<div class="mosaic" data-gal="pool"><img src="assets/img/fa-2.webp" alt="Бассейн отеля Кавказ вечером" loading="lazy" data-lb="pool" data-i="0"><img src="assets/img/fa-1.webp" alt="Отель Кавказ вечером" loading="lazy" data-lb="pool" data-i="1"><img src="assets/img/pool-0.webp" alt="Бассейн с голубой подсветкой у отеля ночью" loading="lazy" data-lb="pool" data-i="2"></div></div></section>

<section class="sec sec--tint" id="food"><div class="wrap split split--rev"><div class="mosaic" data-gal="cafe"><img src="assets/img/food-0.webp" alt="Завтрак в отеле: сырники со сметаной, омлет, фрукты" loading="lazy" data-lb="cafe" data-i="0"><img src="assets/img/food-1.webp" alt="Завтрак у панорамного окна с видом на заснеженную гору" loading="lazy" data-lb="cafe" data-i="1"><img src="assets/img/hall-0.webp" alt="Зал столовой с панорамными окнами, живыми растениями и видом на горы" loading="lazy" data-lb="cafe" data-i="5"><img src="assets/img/hall-1.webp" alt="Просторный зал для завтраков с мягкими диванами и растениями" loading="lazy" data-lb="cafe" data-i="6"></div>
<div class="split__txt"><h2>Завтраки с видом на горы</h2><p>Комплексные завтраки каждое утро с 07:30 до 10:00 — каши, омлет или яичница, сосиски, овощи и фрукты, сырники, блинчики или запеканка, кофе и чай. Гости отдельно хвалят их в отзывах.</p>
<p>Зал на верхнем этаже с панорамными окнами. Для самостоятельной готовки есть кухня общего пользования и мангальная зона.</p></div></div></section>



<section class="sec" id="resort"><div class="wrap"><div class="head"><h2>Архыз зимой 2026/27</h2><p>Коротко о курорте на 19 декабря 2026. Цены и расписание меняются — проверяйте на сайте курорта.</p></div>
<div class="grid3">
<div class="card"><h3>Катание</h3><p>9 канатных дорог, до 27 км трасс, пологие трассы для новичков и красные склоны для опытных. Сезон открылся 14 ноября, трассы запускают поэтапно. Вечернее катание — до 21:30.</p></div>
<div class="card"><h3>Ски-пасс</h3><table class="tbl"><tr><td>День, 4–24 дек.</td><td>2 800 ₽</td></tr><tr><td>Ребёнок 6–13 лет</td><td>1 700 ₽</td></tr><tr><td>3 дня подряд</td><td>7 950 ₽</td></tr><tr><td>Сезонный взрослый</td><td>55 000 ₽</td></tr></table><p class="small">С 25 декабря — новогодние цены. Дети до 5 лет — 1 ₽. <a href="https://tickets.resort-a.com/" target="_blank" rel="noopener">Купить на сайте курорта</a></p></div>
<div class="card"><h3>Погода</h3><p>Зимой в Архызе мягко: днём обычно −5…−8 °C, ночью в посёлке −7…−12 °C. В феврале больше всего снега. Выберите даты, и покажем прогноз для вашей поездки.</p><div class="field range"><label for="rangeWeather">Заезд — выезд</label><input type="text" id="rangeWeather" data-range readonly placeholder="Выберите даты" autocomplete="off" aria-haspopup="dialog"></div><div class="weather weather--card" data-weather hidden></div></div>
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
<p class="small">Цены ориентировочные, по данным прошлого сезона; организаторы могут менять расписание.</p>
<h3 class="sub">Как добраться</h3>
<p>От аэропорта Минеральных Вод — 210–220 км, около 3,5 часа на такси или 4,5 часа на автобусе. Из Москвы ходит поезд №169/170 «Архыз» до Минвод, а пассажирам поезда с 7 декабря 2026 по 28 марта 2027 доступна скидка 7% на ски-пасс. На машине — через Черкесск и Зеленчукскую, нужна зимняя резина. Поможем заказать трансфер — напишите нам.</p>
<p class="small">Источники: <a href="https://experience.tripster.ru/experience/131917/" target="_blank" rel="noopener">Tripster</a>, <a href="https://www.onetwotrip.com/ru/blog/guides/russian-federation/otdyh-ne-za-gorami-chem-zanyatsya-zimoj-v-arhyze/" target="_blank" rel="noopener">OneTwoTrip</a>, <a href="https://tickets.resort-a.com/" target="_blank" rel="noopener">tickets.resort-a.com</a>, <a href="https://kurortmax.ru/news/arkhyz-2026-2027-gid-po-kurortu-ski-passy-oteli-i-tseny/" target="_blank" rel="noopener">Kurortmax</a> (обновлено 09.12.2026).</p></div></section>
<section class="sec sec--tint" id="reviews"><div class="wrap"><div class="head"><h2>Что пишут гости</h2><p>Отзывы с открытых площадок. Оригиналы можно прочитать по ссылкам.</p></div>
{STORIES_HTML}
<div class="grid3 rev">
<blockquote><p>«Понравилось всё! Вежливый персонал, вкусные завтраки, отличный бассейн. В комнате есть всё необходимое для проживания: полотенце, халаты, фен, гель, шампунь, щётки. Всем советую, и сама ещё приеду!»</p><cite>Виктория, октябрь 2026 · <a href="https://101hotels.com/opinions/hotel/arkhyz/hotel_kavkaz.html" target="_blank" rel="noopener">101hotels</a></cite></blockquote>
<blockquote><p>«Прекрасный отель с отличным обслуживанием. Номер нам достался светлым, чистым и комфортабельным. Персонал приветливый и отзывчивый. Локация — супер!»</p><cite>Мария, январь 2026 · <a href="https://101hotels.com/opinions/hotel/arkhyz/hotel_kavkaz.html" target="_blank" rel="noopener">101hotels</a></cite></blockquote>
<blockquote><p>«Очень доброжелательный персонал. Вкусные завтраки. Всегда чистый и тёплый бассейн. Рядом рынок, магазины, кафе. Очень хочется вернуться снова.»</p><cite>Гость · <a href="https://ostrovok.ru/hotel/russia/arhiz/mid10213906/kavkaz_hotel_2/" target="_blank" rel="noopener">Островок</a></cite></blockquote>
<blockquote><p>«Чисто, хорошее бельё и удобный матрас, вкусный и разнообразный завтрак.»</p><cite>Гость · <a href="https://ostrovok.ru/hotel/russia/arhiz/mid10213906/kavkaz_hotel_2/" target="_blank" rel="noopener">Островок</a></cite></blockquote>
<blockquote><p>«Сам отель очень понравился, чисто, вкусные комплексные завтраки включены в стоимость. Хочется сюда вернуться.»</p><cite>Elena, август 2023 · <a href="https://ostrovok.ru/hotel/russia/arhiz/mid10213906/kavkaz_hotel_2/" target="_blank" rel="noopener">Островок</a></cite></blockquote>
<div class="score"><b>9,0</b><span>«Превосходно» на Островке</span><b>649</b><span>отзывов на 101hotels</span></div></div></div></section>

<section class="sec" id="faq"><div class="wrap narrow"><h2>Условия и вопросы</h2>
<details open><summary>Заезд и выезд</summary><p>Заезд с 14:00, выезд до 12:00. При заселении нужны документы, удостоверяющие личность.</p></details>
<details><summary>Дети и дополнительные места</summary><p>Дети до 6 лет живут бесплатно, если отдельное место не нужно: при онлайн-бронировании не включайте их в число гостей и напишите возраст в комментарии. В каждом номере можно добавить одно дополнительное место за отдельную плату, её сумма видна при выборе трёх гостей.</p></details>
<details><summary>Можно с животными и курить?</summary><p>Нет: заселение с животными не предусмотрено, курение в помещениях запрещено. Тишина в номерах после 23:00.</p></details>
<details><summary>Сколько до подъёмников?</summary><p>Отель в посёлке Архыз, до канатных дорог Романтика около 7,5 км (примерно 15 минут на машине). Мы подскажем, как добраться на такси.</p></details>
<details><summary>Есть ли парковка и Wi-Fi?</summary><p>Парковка на территории бесплатная, с видеонаблюдением, бронировать не нужно. Wi-Fi в номерах есть.</p></details></div></section>

<section class="sec sec--tint" id="contacts"><div class="wrap split"><div class="split__txt"><h2>Контакты</h2>
<p><b>Адрес</b><br>Карачаево-Черкесская Республика, Зеленчукский район, село Архыз, улица Хубиева, 3А</p>
<p><b>Отдел бронирования</b><br><a href="tel:+79289228444" data-goal="phone_click">+7 928 922-84-44</a></p>
<p class="msgs"><a class="btn btn--ghost" href="https://wa.me/79289228444" target="_blank" rel="noopener" data-goal="wa_click">WhatsApp</a> <a class="btn btn--ghost" href="https://t.me/+79289228444" target="_blank" rel="noopener" data-goal="tg_click">Telegram</a> <a class="btn btn--ghost" href="mailto:89289228444@mail.ru" data-goal="mail_click">Email</a></p></div>
<div class="map"><iframe title="Карта: отель Кавказ, Архыз" loading="lazy" src="https://yandex.ru/map-widget/v1/?ll=41.1653976%2C43.3344784&z=15&pt=41.1653976%2C43.3344784%2Cpm2rdm"></iframe></div></div></section>

<footer class="foot"><div class="wrap"><div class="foot__in"><span>© 2026 Отель «Кавказ», Архыз</span><span><a href="privacy.html">Политика обработки персональных данных</a> · <a href="https://arkhyz-kavkaz.ru/" target="_blank" rel="noopener">Официальный сайт отеля</a></span></div>
<p class="small foot__legal">[Реквизиты: наименование юр. лица/ИП, ИНН, ОГРН/ОГРНИП, адрес — заполнить]. Фотографии: Кристина Байрамкулова. WhatsApp принадлежит компании Meta, признанной в РФ экстремистской организацией и запрещённой. Отель включён в реестр классифицированных средств размещения, запись <a href="https://tourism.fsa.gov.ru/ru/resorts/hotels/01a2645e-2e3a-73aa-b70e-b613304d2bf2/about-resort" target="_blank" rel="noopener">№ С092026031110</a>. Не является публичной офертой; актуальные цены и условия — в модуле бронирования.</p></div></footer>

<div class="mbar"><a href="tel:+79289228444" data-goal="phone_click">Позвонить</a><a href="https://wa.me/79289228444" data-goal="wa_click" target="_blank" rel="noopener">WhatsApp</a><a class="mbar__book" href="#booking" data-goal="book_click">Забронировать</a></div>
<div class="cookie" id="cookie" hidden><p>Мы используем файлы cookie и сервис Яндекс Метрика, чтобы сайт работал лучше. Продолжая пользоваться сайтом, вы соглашаетесь с <a href="privacy.html">политикой обработки данных</a>.</p><div><button class="btn btn--sm" id="cookieOk">Принять</button> <button class="btn btn--sm btn--ghost" id="cookieNo">Только необходимые</button></div></div>
<dialog class="poem" id="poem" aria-labelledby="poemT"><button type="button" class="poem__x" data-poem-close aria-label="Закрыть">×</button>
<h2 id="poemT">Кавказ</h2><p class="poem__by">Михаил Юрьевич Лермонтов, 1830</p>
<div class="poem__text"><p>Хотя я судьбой на заре моих дней,<br>О южные горы, отторгнут от вас,<br>Чтоб вечно их помнить, там надо быть раз.<br>Как сладкую песню отчизны моей,<br><span class="verse__last">Люблю я Кавказ.</span></p><p>В младенческих летах я мать потерял.<br>Но мнилось, что в розовый вечера час<br>Та степь повторяла мне памятный глас.<br>За это люблю я вершины тех скал,<br><span class="verse__last">Люблю я Кавказ.</span></p><p>Я счастлив был с вами, ущелия гор;<br>Пять лет пронеслось: всё тоскую по вас.<br>Там видел я пару божественных глаз;<br>И сердце лепечет, воспомня тот взор:<br><span class="verse__last">Люблю я Кавказ!..</span></p></div>
<p class="small">Текст по изданию: М. Ю. Лермонтов. Полное собрание сочинений, 1941 (по автографу).</p></dialog>
<div class="cal" id="cal" role="dialog" aria-label="Выбор дат" hidden></div>
<div class="lb" id="lb" hidden><button class="lb__x" aria-label="Закрыть">×</button><button class="lb__n lb__p" aria-label="Назад">‹</button><img id="lbImg" alt=""><button class="lb__n lb__f" aria-label="Вперёд">›</button><span id="lbCnt"></span></div>
<script>window.SITE={json.dumps(dict(v=V,gal=gal,stories=STORIES,rooms={str(r['tl']):[r['imgs'][0],r['id']] for r in ROOMS},hotelLat=43.3344784,hotelLon=41.1653976),ensure_ascii=False)};</script>
<script src="assets/config.js?v={V}"></script><script src="assets/app.js?v={V}"></script>
</body></html>'''
open(f"{OUT}/index.html","w",encoding="utf-8").write(HTML)
print(len(HTML))
open(f"{OUT}/assets/version.txt","w").write(str(V))
