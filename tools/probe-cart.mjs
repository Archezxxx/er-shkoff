/* Пункты 14, 15: паттерн в корзине на весь экран, как на 404; страница /error/. */
import { launch, newPage } from './cdp.mjs';
const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch(9244);
const p = await newPage(port);

const patt = `
  const list = [...document.querySelectorAll('.pattern')];
  return list.map((el) => {
    const b = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    const ink = el.querySelector('.pattern-ink');
    const is = ink ? getComputedStyle(ink) : null;
    return {
      кл: el.className,
      бокс: Math.round(b.x) + ',' + Math.round(b.y) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height),
      pos: s.position, z: s.zIndex, op: s.opacity,
      весьЭкран: (Math.round(b.width) >= window.innerWidth - 1 || Math.round(b.width) >= document.documentElement.clientWidth - 1) &&
                 Math.round(b.height) >= document.documentElement.clientHeight - 1 ? 'да' : 'нет',
      маска: is ? (is.maskImage || is.webkitMaskImage || '-').slice(0, 42) : '-',
      размер: is ? (is.maskSize || is.webkitMaskSize) : '-',
      цвет: is ? is.backgroundColor : '-',
      непроз: is ? is.opacity : '-'
    };
  });`;

for (const theme of ['light', 'dark']) {
  for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
    await p.viewport(w, h, mob, 1);
    await p.goto(BASE);
    await p.eval('localStorage.setItem("er_shkoff_theme", ' + JSON.stringify(theme) + '); return 1');
    await p.goto(BASE);
    await p.wait(700);
    /* корзина пустая: паттерн просили именно на пустом экране корзины */
    await p.eval(`document.querySelector('.header-cart').click(); return 1;`);
    await p.wait(900);
    console.log('');
    console.log('КОРЗИНА ' + theme + ' ' + w + 'x' + h, JSON.stringify(await p.eval(patt)));
    await p.goto(BASE + 'error/');
    await p.wait(800);
    console.log('404     ' + theme + ' ' + w + 'x' + h, JSON.stringify(await p.eval(patt)));
    console.log('  404 заголовок:', await p.eval(`
      const h = document.querySelector('.h1-page, .h1-hero, h1');
      return (h ? h.textContent.trim() : 'НЕТ') + ' | кнопка: ' +
        ([...document.querySelectorAll('a,button')].map(b => b.textContent.trim()).filter(Boolean).slice(0, 4).join(' / '));`));
  }
}
await p.close();
process.exit(0);
