/* Съёмка новых 11 правок: до и после. По кадру (или паре) на правку.
   Запуск: node tools/shots-new.mjs before|after [baseUrl]
   Базовый сайт по умолчанию http://127.0.0.1:4173/ — «после».
   Для «до» поднимаем сборку HEAD на другом порту и передаём его сюда.

   Кадры 1:1 (device-scale 1), как видит браузер. */
import { launch, newPage } from './cdp.mjs';

const PHASE = process.argv[2];
const BASE = process.argv[3] || 'http://127.0.0.1:4173/';
if (!['before', 'after'].includes(PHASE)) {
  console.error('нужен аргумент: before | after [baseUrl]');
  process.exit(1);
}

const OUT = 'C:/Users/ariet/OneDrive/Desktop/ershkovv/results';
const DESK = [1440, 900];
const PHONE = [390, 844];

const { port } = await launch();
const p = await newPage(port);

const shot = async (name) => {
  await p.wait(400);
  await p.shot(OUT + '/' + name + '-' + PHASE + '.png');
  console.log('  +', name + '-' + PHASE + '.png');
};

const fresh = async (size, mobile, theme) => {
  await p.viewport(size[0], size[1], mobile, 1);
  await p.goto(BASE);
  await p.eval('try{localStorage.setItem("er_shkoff_theme",' + JSON.stringify(theme || 'light') + ')}catch(e){} return 1');
  await p.goto(BASE);
  await p.wait(500);
};

const headerH = () =>
  p.eval('return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h"))||64;');

/* Прокрутка без плавности — ставим ровно куда просят */
const scrollTo = async (y) => {
  await p.eval(
    'document.documentElement.style.scrollBehavior="auto";' +
    'window.scrollTo(0,' + y + ');' +
    'document.documentElement.style.scrollBehavior="";' +
    'return window.scrollY;'
  );
  await p.wait(700);
};

/* Заголовок раздела встаёт чуть ниже шапки — одинаково на обеих сборках */
const atSection = async (title, extra = 0) => {
  const h = await headerH();
  await p.eval(`
    const heads=[...document.querySelectorAll('.h2-section,.h1-hero')];
    const hit=heads.find(n=>n.textContent.includes(${JSON.stringify(title)}));
    if(!hit) throw new Error('нет раздела '+${JSON.stringify(title)});
    const box=hit.closest('.section-screen')||hit.closest('section')||hit;
    const top=box.getBoundingClientRect().top+window.scrollY;
    document.documentElement.style.scrollBehavior='auto';
    window.scrollTo(0, Math.max(0, top-${h + 8}+${extra}));
    document.documentElement.style.scrollBehavior='';
    return 1;`);
  await p.wait(1200); /* ленивым картинкам чехлов нужно догрузиться */
};

const clickText = (text) => p.eval(`
  const all=[...document.querySelectorAll('button,a')];
  const low=${JSON.stringify(text.toLowerCase())};
  const hit=all.find(n=>n.textContent.trim().toLowerCase().includes(low));
  if(!hit) throw new Error('нет кнопки '+low);
  hit.click(); return true;`);

const clickModel = (frag) => p.eval(`
  const ms=[...document.querySelectorAll('.cfg-model')];
  const hit=ms.find(m=>m.textContent.includes(${JSON.stringify(frag)}));
  if(hit) hit.click();
  return !!hit;`);

console.log('\n=== новые правки, съёмка ' + PHASE + ' (' + BASE + ') ===');

/* 1 — телефон в герое опускается ниже при прокрутке (десктоп, середина пути) */
await fresh(DESK, false);
await scrollTo(0);
await shot('edit1a');           /* верх — телефон на месте */
await scrollTo(460);
await shot('edit1');            /* проехали — где теперь телефон */

/* 4 — с поддержки убрана красная единица (десктоп, FAB виден внизу справа) */
await fresh(DESK, false);
await shot('edit4');

/* 5 — на пк долистываем до самого футера (не отбрасывает к FAQ) */
await fresh(DESK, false);
await p.eval(`
  document.documentElement.style.scrollBehavior='auto';
  window.scrollTo(0, document.body.scrollHeight);
  document.documentElement.style.scrollBehavior='';
  return 1;`);
await p.wait(900);
await shot('edit5');

/* 6 — в конфигураторе больше нет блока «Материал/…» (десктоп) */
await fresh(DESK, false);
await atSection('Собери свой чехол');
await shot('edit6');

/* 8 — мягкая доводка: замерли между разделами, раздел подъехал (десктоп) */
await fresh(DESK, false);
await scrollTo(1150);
await p.wait(900);             /* даём доводчику сработать (пауза 160мс + доезд) */
await shot('edit8');

/* 9 — каталог: фото чехлов стали спокойнее (десктоп) */
await fresh(DESK, false);
await clickText('каталог');
await p.wait(900);
await shot('edit9');

/* 2, 3, 10 — конфигуратор на телефоне: старая одноколоночная раскладка,
   ценник не выпирает, у айфона 13 — четыре цвета, без прыжка */
await fresh(PHONE, true);
await atSection('Собери свой чехол');
await shot('edit10');           /* фото + карточка (цена, цвета) */
await scrollTo(await p.eval('return window.scrollY + 360;'));
await p.wait(600);
await shot('edit10b');          /* карточка + рулетка видов */

/* 3 — отдельно айфон 13: выбираем модель, показываем набор цветов */
await fresh(PHONE, true);
await atSection('Собери свой чехол');
await clickModel('13');
await p.wait(600);
await shot('edit3');

/* 2 — ценник крупным планом (телефон, верх карточки) */
await fresh(PHONE, true);
await atSection('Собери свой чехол');
await shot('edit2');

/* 7 — телефон, логотип слева (в покое): видны корзина и тёмная тема */
await fresh(PHONE, true);
await scrollTo(0);
await shot('edit7');

/* 11 — плавность анимации: кадр героя на телефоне в середине прокрутки
   (сам эффект в движении, тут — что телефон едет ниже и не рвётся) */
await fresh(PHONE, true);
await scrollTo(300);
await shot('edit11');

await p.close();
console.log('готово (' + PHASE + ')\n');
process.exit(0);
