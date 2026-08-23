/* Почему активная ячейка рулетки на телефоне уезжает за левый край. */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1200);
await p.eval(`window.scrollTo(0, 909); return 1;`);

for (const label of ['сразу', 'через 1.5с']) {
  const r = await p.eval(`
    const track = document.querySelector('.roulette-track');
    const active = document.querySelector('.roulette-cell.is-active');
    const cells = [...document.querySelectorAll('.roulette-cell')];
    const b = (el) => { const q = el.getBoundingClientRect(); return Math.round(q.x) + ',' + Math.round(q.width); };
    return {
      track: b(track),
      scrollLeft: Math.round(track.scrollLeft),
      scrollWidth: track.scrollWidth,
      clientWidth: track.clientWidth,
      cells: cells.length,
      cellW: Math.round(cells[0].getBoundingClientRect().width),
      activeIdx: cells.indexOf(active),
      activeOffsetLeft: active.offsetLeft,
      activeBox: b(active),
      firstBox: b(cells[0])
    };`);
  console.log(label, JSON.stringify(r));
  await p.wait(1500);
}
await p.close();
process.exit(0);
