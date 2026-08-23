/* Пункт 6: размеры моделек чехлов в конфигураторе и картинки чехлов.
   Плюс пункт 4: внутри горизонтальной ленты жест «назад» обязан молчать.
   Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch(9270);
const p = await newPage(port);

const sizes = () =>
  p.eval(`
    const экран = document.documentElement.clientHeight;
    const cells = [...document.querySelectorAll('.roulette-cell')];
    const active = cells.find((c) => c.className.includes('is-active')) || cells[0];
    const img = active?.querySelector('img');
    const cardImg = document.querySelector('.cfg-photo');
    const r = (el) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return {
        w: Math.round(b.width),
        h: Math.round(b.height),
        доляЭкрана: Math.round((b.height / экран) * 100) + '%'
      };
    };
    return {
      экран,
      ячейка: r(active),
      картинкаВЯчейке: r(img),
      файл: img ? img.currentSrc.split('/').pop() : null,
      естьЛиФайл: img ? (img.naturalWidth > 0 ? img.naturalWidth + 'x' + img.naturalHeight : 'НЕ ЗАГРУЗИЛАСЬ') : null,
      картинкаЧехлаКрупно: r(cardImg),
      превью: r(document.querySelector('.cfg-preview')),
      файлКрупно: cardImg ? cardImg.currentSrc.split('/').pop() : null,
      естьЛиФайлКрупно: cardImg ? (cardImg.naturalWidth > 0 ? cardImg.naturalWidth + 'x' + cardImg.naturalHeight : 'НЕ ЗАГРУЗИЛАСЬ') : null
    };`);

console.log('=== пункт 6: размеры моделек чехлов ===');
for (const [w, h, mobile] of [
  [1440, 900, false],
  [1280, 720, false],
  [390, 844, true],
  [320, 568, true]
]) {
  await p.viewport(w, h, mobile, 1);
  await p.goto(BASE);
  await p.wait(1400);
  const s = await sizes();
  console.log(
    '  ' + (w + 'x' + h).padEnd(9) +
      ' экран ' + String(s.экран).padEnd(5) +
      ' лента: ячейка ' + (s.ячейка ? s.ячейка.w + 'x' + s.ячейка.h : '—') +
      ', картинка ' + (s.картинкаВЯчейке ? s.картинкаВЯчейке.w + 'x' + s.картинкаВЯчейке.h : '—') +
      ' | .cfg-photo ' + (s.картинкаЧехлаКрупно
        ? s.картинкаЧехлаКрупно.w + 'x' + s.картинкаЧехлаКрупно.h + ' (' + s.картинкаЧехлаКрупно.доляЭкрана + ' экрана)'
        : '—')
  );
  console.log(
    '            файлы: лента ' + s.файл + ' [' + s.естьЛиФайл + '], крупно ' + s.файлКрупно + ' [' + s.естьЛиФайлКрупно + ']'
  );
}

console.log('');
console.log('=== все шесть картинок чехлов загружаются ===');
await p.viewport(1440, 900, false, 1);
await p.goto(BASE);
await p.wait(1600);
console.log(
  '  ' +
    JSON.stringify(
      await p.eval(`
        const out = {};
        for (const img of document.querySelectorAll('.roulette-cell img')) {
          const name = img.currentSrc.split('/').pop();
          out[name] = img.naturalWidth ? img.naturalWidth + 'x' + img.naturalHeight : 'НЕ ЗАГРУЗИЛАСЬ';
        }
        return out;`),
      null,
      1
    )
);

console.log('');
console.log('=== пункт 4: внутри горизонтальной ленты жест молчит ===');
await p.viewport(390, 844, true, 1);
await p.goto(BASE);
await p.wait(900);

/* Уходим со страницы «главная», иначе жест и так выключен */
await p.eval(`
  const el = [...document.querySelectorAll('button, a')].find(
    (b) => (b.textContent || '').replace(/\\s+/g, ' ').trim() === 'Каталог'
  );
  el?.click();`);
await p.wait(700);
await p.eval(`
  const el = [...document.querySelectorAll('button, a')].find((b) =>
    (b.textContent || '').replace(/\s+/g, ' ').trim().includes('Посмотреть все отзывы')
  );
  el?.click();`);
await p.wait(900);
console.log('  открыто: ' + (await p.eval(`return document.querySelector('.h1-page')?.textContent?.trim() || '?';`)));

const scrollers = await p.eval(`
  return [...document.querySelectorAll('*')]
    .filter((el) => {
      if (el.scrollWidth <= el.clientWidth + 2) return false;
      const o = getComputedStyle(el).overflowX;
      return o === 'auto' || o === 'scroll';
    })
    .slice(0, 4)
    .map((el) => {
      const b = el.getBoundingClientRect();
      return {
        cls: el.className.toString().slice(0, 40),
        x: Math.round(b.left + 40),
        y: Math.round(b.top + b.height / 2),
        видно: b.top > 0 && b.bottom < document.documentElement.clientHeight
      };
    });`);
console.log('  горизонтальные ленты: ' + JSON.stringify(scrollers));

const where = () =>
  p.eval(`
    if (document.querySelector('.hero')) return 'главная';
    const h = document.querySelector('.h1-page');
    if (h) return (h.textContent || '').trim().slice(0, 20);
    return document.querySelector('.crumbs') ? 'чехол' : 'неизвестно';`);

for (const sc of scrollers) {
  if (!sc.видно) continue;
  const from = await where();
  const pt = (x, y) => [{ x, y, radiusX: 12, radiusY: 12, force: 1, id: 1 }];
  await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(sc.x, sc.y) });
  for (let i = 1; i <= 12; i += 1) {
    await p.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: pt(sc.x + i * 20, sc.y + 1)
    });
    await p.wait(16);
  }
  await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.wait(500);
  const to = await where();
  console.log(
    '  свайп внутри ' + sc.cls.padEnd(26) + from + ' -> ' + to + (from === to ? '  ок' : '  УШЁЛ СО СТРАНИЦЫ')
  );
}

await p.close();
process.exit(0);
