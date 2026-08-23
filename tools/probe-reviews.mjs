/* Пункт 11: карусель отзывов на пк — стрелки, точки, доступность всех отзывов. */
import { launch, newPage } from './cdp.mjs';
const { port } = await launch(9245);
const p = await newPage(port);
for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
  await p.viewport(w, h, mob, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(900);
  const out = await p.eval(`
    const sec = [...document.querySelectorAll('.section-screen')].find(s => s.querySelector('.reviews'));
    window.scrollTo(0, sec.getBoundingClientRect().top + window.scrollY);
    await new Promise(r => setTimeout(r, 700));
    const rail = document.querySelector('.reviews-rail');
    const dots = () => [...document.querySelectorAll('.reviews-dot')];
    const arrows = [...document.querySelectorAll('.reviews-nav .arrow-btn')];
    const vis = (el) => getComputedStyle(el).display !== 'none';
    const state = () => Math.round(rail.scrollLeft) + '/' + dots().findIndex(d => d.classList.contains('is-active'));
    const log = [state()];
    const next = arrows[1];
    for (let i = 0; i < 6; i++) {
      if (vis(next)) next.click();
      await new Promise(r => setTimeout(r, 750));
      log.push(state());
    }
    const back = arrows[0];
    const log2 = [];
    for (let i = 0; i < 3; i++) {
      if (vis(back)) back.click();
      await new Promise(r => setTimeout(r, 750));
      log2.push(state());
    }
    return {
      карточки: document.querySelectorAll('.reviews-rail .review-card').length,
      ширинаЛенты: rail.clientWidth + '/' + rail.scrollWidth,
      максПрокрутка: rail.scrollWidth - rail.clientWidth,
      точек: dots().length,
      стрелкиВидны: arrows.map(vis).join(','),
      вперёд: log.join(' -> '),
      назад: log2.join(' -> ')
    };`);
  console.log(w + 'x' + h, JSON.stringify(out, null, 0));
}
await p.close();
process.exit(0);
