/* Пункт 14: остаётся ли под паттерном непокрытая полоса экрана — в корзине и на
   404, чтобы сравнить их один в один. Порт 9270. */
import { launch, newPage } from './cdp.mjs';
const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch(9270);
const p = await newPage(port);

const мера = `
  const h = document.querySelector('.header');
  const st = document.querySelector('.center-state');
  const pt = document.querySelector('.pattern');
  const hb = h.getBoundingClientRect();
  const sb = st.getBoundingClientRect();
  const pb = pt.getBoundingClientRect();
  const экран = document.documentElement.clientHeight;
  return {
    шапка: getComputedStyle(h).position + ' низ ' + Math.round(hb.bottom),
    состояние: Math.round(sb.top) + '..' + Math.round(sb.bottom),
    паттерн: Math.round(pb.top) + '..' + Math.round(pb.bottom),
    экран,
    полосаСверху: Math.max(0, Math.round(pb.top - hb.bottom)),
    полосаСнизу: Math.max(0, Math.round(экран - pb.bottom)),
    скролл: Math.round(window.scrollY)
  };`;

for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
  await p.viewport(w, h, mob, 1);
  await p.goto(BASE);
  await p.wait(700);
  await p.eval(`document.querySelector('.header-cart').click(); return 1;`);
  await p.wait(900);
  console.log('корзина ' + w + 'x' + h, JSON.stringify(await p.eval(мера)));
  await p.goto(BASE + 'error/');
  await p.wait(800);
  console.log('404     ' + w + 'x' + h, JSON.stringify(await p.eval(мера)));
}
await p.close();
process.exit(0);
