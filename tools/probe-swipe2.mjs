/* Что вообще на странице после свайпа: пункт 4, разбор. Порт 9271. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch(9271);
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto(BASE);
await p.wait(700);

const snapshot = () =>
  p.eval(`
    const root = document.getElementById('root');
    const kids = [...(root ? root.children : [])].map((n) => n.tagName + '.' + n.className);
    return {
      герой: !!document.querySelector('.hero'),
      h1page: document.querySelector('.h1-page')?.textContent?.trim().slice(0, 24) || null,
      h1hero: document.querySelector('.h1-hero')?.textContent?.trim().slice(0, 24) || null,
      детиRoot: kids,
      длинаТела: (root ? root.innerHTML.length : -1),
      scrollY: Math.round(window.scrollY),
      адрес: location.href,
      историяДлина: history.length,
      overscrollX: getComputedStyle(document.documentElement).overscrollBehaviorX,
      overscrollBody: getComputedStyle(document.body).overscrollBehaviorX
    };`);

async function swipe(x0, y0, x1, y1, steps = 12, pause = 16) {
  const pt = (x, y) => [{ x, y, radiusX: 12, radiusY: 12, force: 1, id: 1 }];
  await p.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
  for (let i = 1; i <= steps; i += 1) {
    await p.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: pt(
        Math.round(x0 + ((x1 - x0) * i) / steps),
        Math.round(y0 + ((y1 - y0) * i) / steps)
      )
    });
    await p.wait(pause);
  }
  await p.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.wait(500);
}

console.log('главная до жеста: ' + JSON.stringify(await snapshot()));
await swipe(100, 500, 340, 506);
console.log('главная после жеста: ' + JSON.stringify(await snapshot()));

await p.close();
process.exit(0);
