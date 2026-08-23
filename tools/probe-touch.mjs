import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(900);

const y = () => p.eval('return Math.round(window.scrollY);');
const touch = (type, x, yy) =>
  p.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x, y: yy, radiusX: 12, radiusY: 12, force: 1 }]
  });

console.log('старт', await y());

/* программно */
await p.eval('window.scrollBy(0, 500); return 1;');
await p.wait(1200);
console.log('scrollBy(500):', await y());

/* пальцем: тянем снизу вверх */
await p.eval('window.scrollTo(0, 0); return 1;');
await p.wait(1000);
console.log('обнулили:', await y());

await touch('touchStart', 200, 700);
for (let i = 1; i <= 20; i++) {
  await touch('touchMove', 200, 700 - i * 30);
  await p.wait(16);
}
await touch('touchEnd', 200, 100);
await p.wait(1500);
console.log('после пальца:', await y());

console.log(await p.eval(`
  return {
    snap: getComputedStyle(document.documentElement).scrollSnapType,
    dataSnap: document.documentElement.getAttribute('data-snap'),
    fits: [...document.querySelectorAll('.section-screen')].map((s) => s.getAttribute('data-fits') || '1')
  };`));
await p.close();
process.exit(0);
