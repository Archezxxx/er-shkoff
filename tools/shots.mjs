/* Съёмка results/: по одному кадру на пункт правок, до и после.
   Запуск: node tools/shots.mjs before|after   (сайт должен быть на :4173)

   Кадры снимаются в масштабе 1:1 (device-scale 1), поэтому на картинках ровно
   то, что видит браузер, без ретинного увеличения и без лишнего веса. */
import { launch, newPage } from './cdp.mjs';

const PHASE = process.argv[2];
if (!['before', 'after'].includes(PHASE)) {
  console.error('нужен аргумент: before | after');
  process.exit(1);
}

const OUT = 'C:/Users/ariet/OneDrive/Desktop/ershkovv/results';
const BASE = 'http://127.0.0.1:4173/';
const DESK = [1440, 900];
const PHONE = [390, 844];

const clickText = (text) => `
  const all = [...document.querySelectorAll('button, a')];
  const low = ${JSON.stringify(text.toLowerCase())};
  const hit = all.find((n) => n.textContent.trim().toLowerCase().includes(low));
  if (!hit) throw new Error('не нашёл кнопку: ' + low);
  hit.click();
  return true;`;

const clickSel = (sel) => `
  const hit = document.querySelector(${JSON.stringify(sel)});
  if (!hit) throw new Error('не нашёл: ' + ${JSON.stringify(sel)});
  hit.click();
  return true;`;

const { port } = await launch();
const p = await newPage(port);

/* Мышь ставим через CDP, иначе кастомный курсор не знает, где он */
const mouse = (x, y) =>
  p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, buttons: 0 });

const shot = async (name) => {
  await p.wait(450);
  await p.shot(OUT + '/' + name + '-' + PHASE + '.png');
  console.log('  +', name + '-' + PHASE + '.png');
};

const fresh = async (size, mobile, theme) => {
  await p.viewport(size[0], size[1], mobile, 1);
  await p.goto(BASE);
  await p.eval('localStorage.setItem("er_shkoff_theme", ' + JSON.stringify(theme || 'light') + '); return 1');
  await p.goto(BASE);
  await p.wait(500);
};

const scrollTo = async (y) => {
  await p.eval(
    'document.documentElement.style.scrollBehavior = "auto";' +
    'window.scrollTo(0, ' + y + ');' +
    'document.documentElement.style.scrollBehavior = "";' +
    'return window.scrollY;'
  );
  await p.wait(650);
};

/* Докручиваем до раздела по тексту его заголовка */
const scrollToSection = async (title) => {
  await p.eval(`
    const heads = [...document.querySelectorAll('.h2-section, .h1-page, .h1-hero')];
    const hit = heads.find((n) => n.textContent.includes(${JSON.stringify(title)}));
    if (!hit) throw new Error('нет раздела ' + ${JSON.stringify(title)});
    const box = hit.closest('.section-screen') || hit.closest('section') || hit;
    const top = box.getBoundingClientRect().top + window.scrollY;
    /* Встаём туда же, куда встаёт живая навигация, иначе кадр врёт.
       Раздел ровно в экран: доводчик ставит его верх в нуль, содержимое внутри
       отцентровано и под шапку не попадает. Раздел выше экрана: доводчика нет, и
       браузер (и стрелка с первого экрана) отсчитывает scroll-padding-top, то
       есть опускает верх раздела под шапку — иначе на кадре заголовок оказывался
       наполовину за шапкой, чего в живой навигации не бывает. */
    const fits = box.getAttribute('data-fits') !== '0';
    const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, fits ? top : Math.max(0, top - header));
    document.documentElement.style.scrollBehavior = '';
    return 1;`);
  /* Картинки чехлов ленивые: после мгновенного прыжка им нужно время, иначе на
     кадре пустое место вместо чехла и рулетки */
  await p.wait(1300);
};

const type = (text) => `
  const input = document.querySelector('.chat-input input') || document.querySelector('.chat-input textarea');
  const proto = input.tagName === 'INPUT' ? HTMLInputElement : HTMLTextAreaElement;
  const set = Object.getOwnPropertyDescriptor(proto.prototype, 'value').set;
  set.call(input, ${JSON.stringify(text)});
  input.dispatchEvent(new Event('input', { bubbles: true }));
  return 1;`;

console.log('\n=== съёмка ' + PHASE + ' ===');

/* 1, 2, 17, 20 — герой */
await fresh(DESK, false);
await shot('option1');   /* яркость паттерна */
await shot('option2');   /* размер айфона */
await shot('option17');  /* герой: телефон и раскладка */

await fresh(DESK, false, 'dark');
await shot('option20');  /* паттерн в тёмной теме */

/* 3, 6, 8, 16 — конфигуратор */
await fresh(DESK, false);
await scrollToSection('Собери свой чехол');
await shot('option3');   /* паттерны наложены друг на друга */
await shot('option6');   /* размер моделек в рулетке */
await shot('option8');   /* где стоит параметр «Цвет» */
await shot('option16');  /* рулетка не бесконечная */

/* 5 — кевлар, двухстрочное «Арамидное волокно» */
await p.eval(`
  const cells = [...document.querySelectorAll('.roulette-cell')];
  const hit = cells.find((c) => c.textContent.includes('Кевлар'));
  if (hit) hit.click();
  return 1;`);
await p.wait(900);
await scrollToSection('Собери свой чехол');
await shot('option5');

/* 9 — цвета должны зависеть от модели */
await p.eval(`
  const models = [...document.querySelectorAll('.cfg-model')];
  const hit = models.find((m) => m.textContent.includes('17'));
  if (hit) hit.click();
  return 1;`);
await p.wait(700);
await shot('option9');

/* 10 — характеристики: каталог против конфигуратора */
await fresh(DESK, false);
await p.eval(clickText('каталог'));
await p.wait(800);
await shot('option10a');
await p.eval(clickSel('.product-card'));
await p.wait(900);
await shot('option10');

/* 11 — отзывы на пк */
await fresh(DESK, false);
await scrollToSection('Что говорят владельцы');
await shot('option11');

/* 12 — доводчик скролла: замираем между разделами */
await fresh(DESK, false);
await scrollTo(1250);
await shot('option12');

/* 13 — курсор-точка над силиконовым чехлом */
await fresh(DESK, false);
await p.eval(clickText('каталог'));
await p.wait(900);
await p.eval(`
  const cards = [...document.querySelectorAll('.product-card')];
  const hit = cards.find((c) => c.textContent.includes('Силикон'));
  if (hit) hit.scrollIntoView({ block: 'center' });
  return 1;`);
await p.wait(700);
const box = await p.eval(`
  const cards = [...document.querySelectorAll('.product-card')];
  const hit = cards.find((c) => c.textContent.includes('Силикон')) || cards[0];
  const r = hit.getBoundingClientRect();
  return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`);
await mouse(box.x, box.y);
await p.wait(500);
await shot('option13');

/* 14 — корзина без паттерна */
await fresh(DESK, false);
await p.eval(clickSel('.header-cart'));
await p.wait(800);
await shot('option14');

/* 15 — страница /error/ */
await p.viewport(DESK[0], DESK[1], false, 1);
await p.goto(BASE + 'error/');
await p.wait(600);
await shot('option15');

/* 18 — логотип уезжает в центр */
await fresh(PHONE, true);
await scrollTo(600);
await shot('option18');

/* 19, 23 — поддержка */
await fresh(DESK, false);
await p.eval(clickSel('.support-fab'));
await p.wait(900);
await p.eval(type('Здравствуйте, нужен чехол на 17 Про'));
await p.wait(300);
await shot('option19');

for (let i = 0; i < 4; i++) {
  await p.eval(type('Сообщение ' + (i + 1) + ' для проверки прокрутки чата'));
  await p.eval(clickSel('.chat-input button.chat-circle'));
  await p.wait(1200);
}
await shot('option23');

/* 21, 22 — страница отзывов */
await fresh(DESK, false);
await scrollToSection('Что говорят владельцы');
await p.eval(clickText('посмотреть все отзывы'));
await p.wait(900);
await shot('option21');
/* Низ страницы отзывов: именно там стояла форма «Написать отзыв» (пункт 22).
   Скроллом до конца, а не поиском заголовка: после удаления формы
   искать там нечего. */
await p.eval(`
  document.documentElement.style.scrollBehavior = 'auto';
  window.scrollTo(0, document.body.scrollHeight);
  document.documentElement.style.scrollBehavior = '';
  return 1;`);
await p.wait(700);
await shot('option22');

/* 4, 7, 24 — телефон */
await fresh(PHONE, true);
await p.eval(clickSel('.header-burger'));
await p.wait(600);
await p.eval(clickText('каталог'));
await p.wait(900);
await shot('option4');

await fresh(PHONE, true);
await scrollToSection('Собери свой чехол');
await shot('option7');
await shot('option24');

/* цифры для пункта 7 — в отчёт, а не на глаз */
const heights = await p.eval(`
  return {
    screen: window.innerHeight,
    sections: [...document.querySelectorAll('.section-screen')].map((s) => ({
      title: (s.querySelector('.h2-section, .h1-hero')?.textContent || 'герой').slice(0, 26),
      h: Math.round(s.getBoundingClientRect().height)
    }))
  };`);
console.log('\nвысоты разделов на 390x844:', JSON.stringify(heights, null, 1));

await p.close();
console.log('\nготово\n');
process.exit(0);
