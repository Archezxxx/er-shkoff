/* Дым по живому сайту на GitHub Pages: доводчик, нахлёст шапки, картинки, 404. */
import { launch, newPage } from './cdp.mjs';

const БАЗА = 'https://archezxxx.github.io/er-shkoff/';
const { port } = await launch(9270);
const p = await newPage(port);

for (const [w, h, mobile] of [[1440, 900, false], [390, 844, true]]) {
  await p.viewport(w, h, mobile, 1);
  await p.goto(БАЗА);
  await p.wait(2600);

  const r = await p.eval(`
    const шапка = document.querySelector('.header');
    const итог = [];
    for (const sec of document.querySelectorAll('.section-screen')) {
      sec.scrollIntoView({ block: 'start', behavior: 'instant' });
      const к = sec.querySelector('.container') || sec;
      const первый = [...к.children].find((el) => {
        const b = el.getBoundingClientRect();
        return b.height > 0 && !el.className.toString().includes('pattern');
      }) || к;
      итог.push({
        имя: ((sec.querySelector('h2, .h1-hero') || {}).textContent || sec.className).replace(/\\s+/g, ' ').trim().slice(0, 20),
        высота: Math.round(sec.getBoundingClientRect().height),
        влезает: sec.getAttribute('data-fits') !== '0',
        нахлёст: Math.round(шапка.getBoundingClientRect().bottom - первый.getBoundingClientRect().top)
      });
    }
    const битые = [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc.slice(-40));
    return {
      экран: document.documentElement.clientHeight,
      доводчик: document.documentElement.getAttribute('data-snap') || 'вкл',
      разделы: итог,
      битыеКартинки: битые
    };`);

  const беда = r.разделы.filter((s) => !s.влезает || s.нахлёст > 0);
  console.log(
    (w + 'x' + h).padEnd(9) + ' экран ' + String(r.экран).padEnd(5) +
      ' доводчик ' + String(r.доводчик).padEnd(4) +
      ' разделов ' + r.разделы.length +
      (беда.length === 0 ? ' — всё чисто' : ' — ' + беда.map((s) => s.имя).join('; ')) +
      (r.битыеКартинки.length ? '  БИТЫХ КАРТИНОК ' + r.битыеКартинки.length + ': ' + r.битыеКартинки.join(', ') : '  картинки все на месте')
  );
}

/* 404 отдельной страницей */
await p.viewport(1440, 900, false, 1);
await p.goto(БАЗА + 'error/');
await p.wait(2200);
const п15 = await p.eval(`
  const h = document.querySelector('.h1-page, h1');
  const паттерн = document.querySelector('.pattern');
  const состояние = document.querySelector('.center-state');
  return {
    заголовок: (h ? h.textContent : '').replace(/\\s+/g, ' ').trim(),
    паттернЕсть: !!паттерн,
    высотаБлока: состояние ? Math.round(состояние.getBoundingClientRect().height) : 0,
    экран: document.documentElement.clientHeight
  };`);
console.log(
  'error/  «' + п15.заголовок + '», паттерн ' + (п15.паттернЕсть ? 'есть' : 'НЕТ') +
    ', блок ' + п15.высотаБлока + ' из ' + п15.экран
);

await p.close();
process.exit(0);
