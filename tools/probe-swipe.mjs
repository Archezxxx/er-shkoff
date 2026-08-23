/* Пункт 4: свайп вправо возвращает на страницу назад.
   Порт 9270 — параллельно работают агенты на 9261/9262. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch(9270);
const p = await newPage(port);

await p.viewport(390, 844, true, 1);
await p.goto(BASE);
await p.wait(700);

console.log(
  'окно: ' +
    JSON.stringify(
      await p.eval(`return {
        innerWidth: window.innerWidth,
        clientWidth: document.documentElement.clientWidth,
        порогНачала: Math.round(window.innerWidth * 0.5),
        порогНачалаЧестный: Math.round(document.documentElement.clientWidth * 0.5),
        нужноПротащить: Math.min(190, Math.max(90, Math.round(window.innerWidth / 3))),
        нужноПротащитьЧестно: Math.min(190, Math.max(90, Math.round(document.documentElement.clientWidth / 3)))
      };`)
    )
);

/* Какая страница открыта: у каждой свой заголовок */
const where = () =>
  p.eval(`
    if (document.querySelector('.hero')) return 'главная';
    const h = document.querySelector('.h1-page');
    if (h) return (h.textContent || '').trim().slice(0, 24);
    return 'неизвестно';`);

const openByText = (text) =>
  p.eval(`
    const t = ${JSON.stringify(text)};
    const el = [...document.querySelectorAll('button, a')].find(
      (b) => (b.textContent || '').replace(/\\s+/g, ' ').trim() === t
    );
    if (!el) return 'нет кнопки ' + t;
    el.click();
    return 'клик ' + t;`);

/* Настоящий жест: touchStart → серия touchMove → touchEnd */
async function swipe(x0, y0, x1, y1, steps = 12, pause = 16) {
  const pt = (x, y) => [{ x, y, radiusX: 12, radiusY: 12, force: 1, id: 1 }];
  await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
  for (let i = 1; i <= steps; i += 1) {
    const x = Math.round(x0 + ((x1 - x0) * i) / steps);
    const y = Math.round(y0 + ((y1 - y0) * i) / steps);
    await p.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x, y) });
    await p.wait(pause);
  }
  await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.wait(450);
}

const progress = () =>
  p.eval(`return document.documentElement.style.getPropertyValue('--swipe-back') || 'нет';`);

console.log('');
console.log('=== жест из левой половины через полэкрана ===');
console.log('  ' + (await openByText('Каталог')));
await p.wait(600);
console.log('  где: ' + (await where()));
await swipe(120, 500, 340, 508);
console.log('  после свайпа: ' + (await where()) + ' | --swipe-back=' + (await progress()));

console.log('');
console.log('=== вглубь на два шага: каталог → чехол → свайп → каталог → свайп → главная ===');
if ((await where()) !== 'каталог') await openByText('Каталог');
await p.wait(600);
console.log('  ' + (await p.eval(`
  const card = document.querySelector('.card-grid .product-card, .card-grid button, .card-grid a');
  if (!card) return 'нет карточки чехла';
  card.click();
  return 'клик по карточке чехла';`)));
await p.wait(700);
console.log('  где: ' + (await where()));
await swipe(80, 620, 320, 630);
console.log('  свайп 1 → ' + (await where()));
await swipe(80, 620, 320, 630);
console.log('  свайп 2 → ' + (await where()));

console.log('');
console.log('=== жест не должен срабатывать ===');

/* Каждую проверку начинаем заново: предыдущая могла увести со страницы */
const negative = async (label, x0, y0, x1, y1) => {
  await p.goto(BASE);
  await p.wait(500);
  await openByText('Каталог');
  await p.wait(600);
  const from = await where();
  await swipe(x0, y0, x1, y1);
  const to = await where();
  console.log('  ' + label.padEnd(22) + from + ' -> ' + to + (to === from ? '  ок' : '  СРАБОТАЛ, а не должен'));
};

await negative('короткий 70px', 120, 500, 190, 505);
await negative('косой dy>dx', 120, 400, 300, 640);
await negative('почти вертикальный', 120, 300, 170, 640);
await negative('из правой половины', 340, 500, 380, 505);
await negative('влево', 300, 500, 60, 505);

/* Внутри горизонтальной ленты жест обязан молчать */
await p.goto(BASE);
await p.wait(800);
const rail = await p.eval(`
  const r = document.querySelector('.roulette, .roulette-viewport, .cfg-roulette');
  if (!r) return null;
  r.scrollIntoView({ block: 'center' });
  const b = r.getBoundingClientRect();
  return { x: Math.round(b.left + 40), y: Math.round(b.top + b.height / 2), cls: r.className };`);
if (rail) {
  await p.wait(500);
  console.log('  ' + (await openByText('Каталог')));
  await p.wait(600);
  const railInside = await p.eval(`
    const r = document.querySelector('.card-grid [class*="rail"], .pill-row.catalog-filters');
    if (!r) return null;
    const b = r.getBoundingClientRect();
    return { x: Math.round(b.left + 40), y: Math.round(b.top + b.height / 2), cls: r.className, sw: r.scrollWidth, cw: r.clientWidth };`);
  console.log('  лента в каталоге: ' + JSON.stringify(railInside));
  if (railInside && railInside.sw > railInside.cw + 2) {
    const from = await where();
    await swipe(railInside.x, railInside.y, railInside.x + 240, railInside.y + 4);
    console.log('  свайп внутри ленты: ' + from + ' → ' + (await where()) + ' (должно остаться)');
  }
}

console.log('');
console.log('=== главная: жест назад не нужен (enabled=false) ===');
await p.goto(BASE);
await p.wait(700);
const home = await where();
await swipe(100, 500, 340, 506);
console.log('  ' + home + ' → ' + (await where()));

await p.close();
process.exit(0);
