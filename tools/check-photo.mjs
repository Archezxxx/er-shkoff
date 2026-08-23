/* Быстрый осмотр новых фотографий чехлов на самих страницах. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const OUT = 'tools/photo-check';
const { port } = await launch();
const p = await newPage(port);

const shot = async (name) => {
  await p.wait(500);
  await p.shot(OUT + '/' + name + '.png');
  console.log('  ' + name);
};

const theme = async (t) => {
  await p.goto(BASE);
  await p.eval(`localStorage.setItem('er_shkoff_theme', ${JSON.stringify(t)}); return 1;`);
  await p.goto(BASE);
  await p.wait(900);
};

await p.viewport(1440, 900, false, 1);
await theme('light');
await p.eval(`
  const h = [...document.querySelectorAll('.h2-section')].find((n) => n.textContent.includes('Собери'));
  if (h) h.closest('.section').scrollIntoView();
  return 1;`);
await shot('cfg-light');

await p.eval(`
  const cells = [...document.querySelectorAll('.roulette-cell')];
  const hit = cells.find((c) => c.textContent.includes('Кожан'));
  if (hit) hit.click();
  return 1;`);
await shot('cfg-leather');

await p.eval(`
  const cells = [...document.querySelectorAll('.roulette-cell')];
  const hit = cells.find((c) => c.textContent.includes('Прозрач'));
  if (hit) hit.click();
  return 1;`);
await shot('cfg-clear');

await theme('dark');
await p.eval(`
  const h = [...document.querySelectorAll('.h2-section')].find((n) => n.textContent.includes('Собери'));
  if (h) h.closest('.section').scrollIntoView();
  return 1;`);
await shot('cfg-dark');

await theme('light');
await p.eval(`
  const a = [...document.querySelectorAll('a,button')].find((n) => /каталог/i.test(n.textContent));
  if (a) a.click();
  return 1;`);
await p.wait(900);
await shot('catalog-light');
await p.eval('window.scrollTo(0, 900); return 1;');
await shot('catalog-light2');

await p.close();
console.log('готово');
process.exit(0);
