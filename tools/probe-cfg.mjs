import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(900);
console.log((await p.eval(`
  const box = [...document.querySelectorAll('.h2-section')]
    .find((n) => n.textContent.includes('Собери')).closest('.section-screen');
  const rows = [];
  const walk = (el, depth) => {
    for (const c of el.children) {
      const r = c.getBoundingClientRect();
      const cs = getComputedStyle(c);
      rows.push('  '.repeat(depth) + (c.className || c.tagName) + ' h=' + Math.round(r.height) +
        ' mt=' + cs.marginTop + ' mb=' + cs.marginBottom + ' pt=' + cs.paddingTop + ' pb=' + cs.paddingBottom + ' gap=' + cs.rowGap);
      if (depth < 4) walk(c, depth + 1);
    }
  };
  rows.push('SECTION h=' + Math.round(box.getBoundingClientRect().height) +
    ' pt=' + getComputedStyle(box).paddingTop + ' pb=' + getComputedStyle(box).paddingBottom);
  walk(box, 1);
  return rows;`)).join(String.fromCharCode(10)));
await p.close();
process.exit(0);
