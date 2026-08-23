/* Прокрутка колесом на узком окне (390x844, но не тач-эмуляция) — так виден
   именно доводчик, а не особенности синтетических жестов. */
import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, false, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(900);

const state = () => p.eval(`
  return Math.round(window.scrollY) + '  snap=' +
    (document.documentElement.getAttribute('data-snap') || 'on');`);

console.log('старт  ' + (await state()));
for (let step = 1; step <= 14; step++) {
  for (let i = 0; i < 4; i++) {
    await p.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 195, y: 500, deltaX: 0, deltaY: 100 });
    await p.wait(35);
  }
  await p.wait(1100);
  console.log('шаг ' + String(step).padEnd(3) + (await state()));
}
await p.close();
process.exit(0);
