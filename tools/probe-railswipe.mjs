/* Пункт 4, отрицательный случай: палец на горизонтальной ленте (отзывы,
   рулетка чехлов) не должен уводить со страницы. Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch(9270);
const p = await newPage(port);
await p.viewport(390, 844, true, 1);

const where = () =>
  p.eval(`
    if (document.querySelector('.hero')) return 'главная';
    const h = document.querySelector('.h1-page');
    if (h) return (h.textContent || '').trim().slice(0, 20);
    return document.querySelector('.crumbs') ? 'чехол' : 'неизвестно';`);

const clickText = (part) =>
  p.eval(`
    const part = ${JSON.stringify(part)};
    const el = [...document.querySelectorAll('button, a')].find((b) =>
      (b.textContent || '').replace(/\\s+/g, ' ').trim().includes(part)
    );
    if (!el) return 'нет кнопки: ' + part;
    el.click();
    return 'клик: ' + part;`);

async function swipe(x0, y0, dx) {
  const pt = (x, y) => [{ x, y, radiusX: 12, radiusY: 12, force: 1, id: 1 }];
  await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
  for (let i = 1; i <= 12; i += 1) {
    await p.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: pt(Math.round(x0 + (dx * i) / 12), y0 + 1)
    });
    await p.wait(16);
  }
  await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.wait(500);
}

/* Лента отзывов на своей странице */
await p.goto(BASE);
await p.wait(900);
console.log('  ' + (await clickText('Посмотреть все отзывы')));
await p.wait(900);
console.log('  открыто: ' + (await where()));

const rail = await p.eval(`
  const r = [...document.querySelectorAll('*')].find((el) => {
    if (el.scrollWidth <= el.clientWidth + 2) return false;
    const o = getComputedStyle(el).overflowX;
    return o === 'auto' || o === 'scroll';
  });
  if (!r) return null;
  r.scrollIntoView({ block: 'center' });
  return new Promise((res) => setTimeout(() => {
    const b = r.getBoundingClientRect();
    res({
      cls: r.className.toString().slice(0, 34),
      x: Math.round(b.left + 60),
      y: Math.round(b.top + b.height / 2),
      scrollLeft: Math.round(r.scrollLeft),
      sw: r.scrollWidth,
      cw: r.clientWidth
    });
  }, 700));`);

console.log('  лента: ' + JSON.stringify(rail));
if (rail) {
  const from = await where();
  await swipe(rail.x, rail.y, 240);
  const to = await where();
  const after = await p.eval(`
    const r = [...document.querySelectorAll('*')].find((el) => {
      if (el.scrollWidth <= el.clientWidth + 2) return false;
      const o = getComputedStyle(el).overflowX;
      return o === 'auto' || o === 'scroll';
    });
    return r ? Math.round(r.scrollLeft) : null;`);
  console.log(
    '  свайп вправо на ленте: ' + from + ' -> ' + to +
      (from === to ? '  ок, со страницы не ушли' : '  УШЁЛ СО СТРАНИЦЫ') +
      ' | scrollLeft ' + rail.scrollLeft + ' -> ' + after
  );
}

/* Рулетка чехлов: она на главной, где жест «назад» и так выключен, поэтому
   проверяем сам предохранитель — что hook видит в ней горизонтальный скроллер */
await p.goto(BASE);
await p.wait(1200);
console.log(
  '  рулетка распознаётся как горизонтальный скроллер: ' +
    JSON.stringify(
      await p.eval(`
        const track = document.querySelector('.roulette-track');
        if (!track) return 'нет рулетки';
        const o = getComputedStyle(track).overflowX;
        return {
          класс: track.className,
          overflowX: o,
          прокручиваемая: track.scrollWidth > track.clientWidth + 2,
          сработаетПредохранитель: (o === 'auto' || o === 'scroll') && track.scrollWidth > track.clientWidth + 2
        };`)
    )
);

await p.close();
process.exit(0);
