/* Проверка пункта 7: у каких разделов снято прилипание. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch();
const p = await newPage(port);

for (const [w, h, mobile] of [[390, 844, true], [1440, 900, false]]) {
  await p.viewport(w, h, mobile, 1);
  await p.goto(BASE);
  await p.wait(900);

  const rows = await p.eval(`
    return [...document.querySelectorAll('.section-screen')].map((s) => ({
      title: (s.querySelector('.h2-section, .h1-hero')?.textContent || 'герой')
        .replace(/\\s+/g, ' ')
        .slice(0, 22),
      fits: s.getAttribute('data-fits') === '0' ? 'нет' : 'да',
      snap: getComputedStyle(s).scrollSnapAlign,
      margin: getComputedStyle(s).scrollMarginTop
    }));`);

  console.log('');
  console.log(w + 'x' + h);
  for (const r of rows) {
    console.log(
      '  влезает ' + r.fits.padEnd(4) +
      ' snap ' + String(r.snap).padEnd(7) +
      ' margin ' + String(r.margin).padEnd(8) +
      r.title
    );
  }
}

await p.close();
process.exit(0);
