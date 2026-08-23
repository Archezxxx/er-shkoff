/* Куда встаёт прокрутка после перехода на каждую страницу. Порт 9270. */
import { launch, newPage } from './cdp.mjs';
const { port } = await launch(9270);
const p = await newPage(port);
const переходы = [
  ['корзина', `document.querySelector('.header-cart').click()`],
  ['каталог', `[...document.querySelectorAll('.header a, .header button')].find((b) => /Каталог/i.test(b.textContent)).click()`],
  ['о бренде', `[...document.querySelectorAll('.header a, .header button')].find((b) => /бренд/i.test(b.textContent)).click()`],
  ['поддержка', `document.querySelector('.support-fab').click()`]
];
for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
  for (const [имя, клик] of переходы) {
    await p.viewport(w, h, mob, 1);
    await p.goto('http://127.0.0.1:4173/');
    await p.wait(800);
    const до = await p.eval(`return Math.round(window.scrollY)`);
    try {
      await p.eval(клик + '; return 1;');
    } catch {
      console.log('  ' + имя + ' — кнопка не найдена (' + w + ')');
      continue;
    }
    await p.wait(1600);
    const r = await p.eval(`return Math.round(window.scrollY) + '/' + document.documentElement.scrollHeight + '/' + document.documentElement.clientHeight`);
    console.log((w + 'x' + h).padEnd(9) + ' ' + имя.padEnd(10) + ' до ' + до + ' после ' + r);
  }
}
await p.close();
process.exit(0);
