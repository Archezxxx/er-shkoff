/* Пункт 4: свайп вправо возвращает на предыдущий раздел. Проверка жестом,
   а не на глаз: шлём настоящие touch-события через CDP. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch();
const p = await newPage(port);

const where = () =>
  p.eval(`
    const h = document.querySelector('.h1-page, .h1-hero');
    return (h ? h.textContent : document.title).replace(/\s+/g, ' ').trim().slice(0, 40);`);

const touch = (type, x, y) =>
  p.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x, y, radiusX: 12, radiusY: 12, force: 1 }]
  });

const swipe = async (fromX, toX, y) => {
  await touch('touchStart', fromX, y);
  const steps = 8;
  for (let i = 1; i <= steps; i++) {
    await touch('touchMove', Math.round(fromX + ((toX - fromX) * i) / steps), y + i);
    await p.wait(18);
  }
  await touch('touchEnd', toX, y);
  await p.wait(700);
};

await p.viewport(390, 844, true, 1);
await p.goto(BASE);
await p.wait(900);
console.log('старт:            ', await where());

await p.eval(`document.querySelector('.header-burger').click(); return 1;`);
await p.wait(500);
await p.eval(`
  const hit = [...document.querySelectorAll('button, a')].find((n) => /каталог/i.test(n.textContent));
  hit.click();
  return 1;`);
await p.wait(900);
console.log('после перехода:   ', await where());

/* Из середины экрана — там, куда реально ложится палец */
await swipe(190, 330, 480);
console.log('после свайпа:     ', await where());

/* Короткое движение сработать не должно */
await p.eval(`
  const hit = [...document.querySelectorAll('button, a')].find((n) => /каталог/i.test(n.textContent));
  if (hit) hit.click();
  return 1;`);
await p.wait(900);
await swipe(190, 235, 480);
console.log('короткий свайп:   ', await where(), '(должен остаться каталог)');

/* Внутри рулетки жест обязан молчать: возвращаемся на главную и пробуем там */
await swipe(190, 330, 480);
await p.wait(400);
const cell = await p.eval(`
  const h = [...document.querySelectorAll('.h2-section')].find((n) => n.textContent.includes('Собери'));
  h.closest('.section').scrollIntoView();
  const c = document.querySelector('.roulette-cell');
  const r = c.getBoundingClientRect();
  return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };`);
await p.wait(600);
await swipe(cell.x, cell.x + 150, cell.y);
console.log('свайп по рулетке: ', await where(), '(должна остаться главная)');

await p.close();
process.exit(0);
