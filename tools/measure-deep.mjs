/* Разбор двух разделов, которые не влезают в экран (пункт 7): что именно внутри
   занимает высоту. Запуск: node tools/measure-deep.mjs [ширина] [высота] [mobile] */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const W = Number(process.argv[2] || 1440);
const H = Number(process.argv[3] || 900);
const MOBILE = process.argv[4] === '1';

const { port } = await launch();
const p = await newPage(port);
await p.viewport(W, H, MOBILE, 1);
await p.goto(BASE);
await p.wait(800);

const data = await p.eval(`
  const label = (n) => {
    const cls = [...n.classList].filter((c) => c !== 'pattern').join('.');
    const tag = n.tagName.toLowerCase();
    return (cls ? tag + '.' + cls : tag).slice(0, 46);
  };
  const walk = (node, depth) => {
    const out = [];
    for (const child of node.children) {
      if (child.classList.contains('pattern')) continue;
      const box = child.getBoundingClientRect();
      const cs = getComputedStyle(child);
      out.push({
        depth,
        name: label(child),
        h: Math.round(box.height),
        pad: cs.paddingTop + '/' + cs.paddingBottom,
        gap: cs.rowGap
      });
      if (depth < 4 && box.height > 30) out.push(...walk(child, depth + 1));
    }
    return out;
  };

  const pick = (title) =>
    [...document.querySelectorAll('.section-screen')].find((s) =>
      (s.querySelector('.h2-section, .h1-hero')?.textContent || '').includes(title));

  return {
    screen: window.innerHeight,
    cfg: walk(pick('Собери'), 0),
    why: walk(pick('Почему'), 0)
  };`);

const show = (title, rows) => {
  console.log('\n--- ' + title + ' (экран ' + data.screen + ') ---');
  for (const r of rows) {
    console.log(
      String(r.h).padStart(5) + '  ' + '  '.repeat(r.depth) + r.name +
      '   пад ' + r.pad + (r.gap !== 'normal' && r.gap !== '0px' ? '  gap ' + r.gap : '')
    );
  }
};

show('Собери свой чехол', data.cfg);
show('Почему ер.шкофф', data.why);

await p.close();
process.exit(0);
