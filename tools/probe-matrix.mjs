/* Полная матрица: влезает ли каждый раздел в экран и не уходит ли его верх под
   шапку. Порт 9270. Запуск: node tools/probe-matrix.mjs [моб|пк|всё] */
import { launch, newPage } from './cdp.mjs';

const режим = process.argv[2] || 'всё';

const ПК = [
  [1024, 700],
  [1280, 720],
  [1366, 768],
  [1440, 800],
  [1440, 900],
  [1680, 1050],
  [1920, 1080]
];
const МОБ = [
  [390, 844],
  [393, 852],
  [412, 915],
  [430, 932],
  [375, 667],
  [360, 780],
  [320, 568]
];

const размеры = [
  ...(режим === 'пк' || режим === 'всё' ? ПК.map((r) => [...r, false]) : []),
  ...(режим === 'моб' || режим === 'всё' ? МОБ.map((r) => [...r, true]) : [])
];

const { port } = await launch(9270);
const p = await newPage(port);

for (const [w, h, mobile] of размеры) {
  await p.viewport(w, h, mobile, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(1400);

  const r = await p.eval(`
    const шапка = document.querySelector('.header');
    const итог = [];
    for (const sec of document.querySelectorAll('.section-screen')) {
      sec.scrollIntoView({ block: 'start', behavior: 'instant' });
      const контейнер = sec.querySelector('.container') || sec;
      const первый = [...контейнер.children].find((el) => {
        const b = el.getBoundingClientRect();
        return b.height > 0 && !el.className.toString().includes('pattern');
      }) || контейнер;
      итог.push({
        имя: ((sec.querySelector('h2, .h1-hero') || {}).textContent || sec.className)
          .replace(/\\s+/g, ' ')
          .trim()
          .slice(0, 20),
        высота: Math.round(sec.getBoundingClientRect().height),
        влезает: sec.getAttribute('data-fits') !== '0',
        нахлёст: Math.round(шапка.getBoundingClientRect().bottom - первый.getBoundingClientRect().top)
      });
    }
    return {
      экран: document.documentElement.clientHeight,
      доводчик: document.documentElement.getAttribute('data-snap') || 'вкл',
      разделы: итог
    };`);

  const беда = r.разделы.filter((s) => !s.влезает || s.нахлёст > 0);
  console.log(
    (w + 'x' + h).padEnd(10) +
      ' экран ' + String(r.экран).padEnd(5) +
      ' доводчик ' + String(r.доводчик).padEnd(4) +
      (беда.length === 0
        ? ' — всё чисто'
        : ' — ' +
          беда
            .map(
              (s) =>
                s.имя +
                (s.влезает ? '' : ' [не влезает ' + s.высота + ', +' + (s.высота - r.экран) + ']') +
                (s.нахлёст > 0 ? ' [под шапкой ' + s.нахлёст + ']' : '')
            )
            .join('; '))
  );
}

await p.close();
process.exit(0);
