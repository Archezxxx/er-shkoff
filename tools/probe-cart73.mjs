/* Почему корзина оказывается прокрученной на высоту шапки. Порт 9270. */
import { launch, newPage } from './cdp.mjs';
const { port } = await launch(9270);
const p = await newPage(port);
await p.viewport(1440, 900, false, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(700);
await p.eval(`document.querySelector('.header-cart').click(); return 1;`);
for (const t of [0, 60, 200, 500, 1000, 1600]) {
  await p.wait(t === 0 ? 30 : t);
  console.log(
    'через ~' + t + 'мс',
    JSON.stringify(
      await p.eval(`
        const цели = [...document.querySelectorAll('body *')]
          .filter((el) => getComputedStyle(el).scrollSnapAlign !== 'none')
          .map((el) => (el.className.toString() || el.tagName).slice(0, 24) + '@' + Math.round(el.getBoundingClientRect().top + window.scrollY));
        return {
          scrollY: Math.round(window.scrollY),
          снап: document.documentElement.getAttribute('data-snap') || 'вкл',
          типСнапа: getComputedStyle(document.documentElement).scrollSnapType,
          док: document.documentElement.scrollHeight,
          экран: document.documentElement.clientHeight,
          цели
        };`)
    )
  );
}
await p.close();
process.exit(0);
