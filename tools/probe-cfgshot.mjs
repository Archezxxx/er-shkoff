import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1400);
console.log(await p.eval(`
  const s = [...document.querySelectorAll('.section-screen')][1];
  const r = s.getBoundingClientRect();
  window.scrollTo(0, Math.round(r.top + window.scrollY));
  return 'верх раздела ' + Math.round(r.top + window.scrollY) + ' высота ' + Math.round(r.height) + ' экран ' + document.documentElement.clientHeight;`));
await p.wait(1300);
console.log(await p.eval(`
  const q = (s) => { const e = document.querySelector(s); if (!e) return s + ' НЕТ'; const b = e.getBoundingClientRect(); return s + ' ' + Math.round(b.x) + ',' + Math.round(b.y) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height); };
  const cells = [...document.querySelectorAll('.roulette-cell')].map(c => Math.round(c.getBoundingClientRect().x)).filter(x => x > -140 && x < 390);
  return [q('.cfg-photo'), q('.cfg-card-price'), q('.cfg-models'), 'видимые ячейки x=' + cells.join(' '), 'scrollY=' + Math.round(window.scrollY)].join(String.fromCharCode(10));`));
await p.shot('tools/photo-check/mob-cfg.png');
await p.close();
process.exit(0);
