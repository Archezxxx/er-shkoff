/* Замер высот экранных разделов: пункт 7 требует ровно один экран на раздел.
   Запуск: node tools/measure.mjs   (сайт должен быть на :4173)

   Печатает высоту каждого .section-screen и, если раздел выше экрана, — высоты
   его внутренностей, чтобы сразу видеть, что именно не влезло. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const SIZES = [
  ['телефон 390x844', 390, 844, true],
  ['телефон 360x740', 360, 740, true],
  ['ноутбук 1440x900', 1440, 900, false],
  ['ноутбук 1280x720', 1280, 720, false]
];

const { port } = await launch();
const p = await newPage(port);

for (const [title, w, h, mobile] of SIZES) {
  await p.viewport(w, h, mobile, 1);
  await p.goto(BASE);
  await p.wait(700);

  const data = await p.eval(`
    /* Высоту берём заданную, а не window.innerHeight: под мобильной эмуляцией
       он возвращает размер окна, а не окна просмотра. */
    const screen = ${h};
    return {
      screen,
      rows: [...document.querySelectorAll('.section-screen')].map((s) => {
        const box = Math.round(s.getBoundingClientRect().height);
        const inner = [...s.children]
          .filter((n) => !n.classList.contains('pattern'))
          .map((n) => n.getBoundingClientRect().height)
          .reduce((a, b) => a + b, 0);
        return {
          title: (s.querySelector('.h2-section, .h1-hero')?.textContent || 'герой')
            .replace(/\\s+/g, ' ')
            .slice(0, 24),
          box,
          over: box - screen,
          inner: Math.round(inner)
        };
      })
    };`);

  console.log('\n' + title + '  (экран ' + data.screen + ')');
  for (const row of data.rows) {
    const mark = row.over > 4 ? '  ВЫШЕ ЭКРАНА на ' + row.over : '';
    console.log(
      '  ' + String(row.box).padStart(5) +
      '  содержимое ' + String(row.inner).padStart(4) +
      '  ' + row.title + mark
    );
  }
}

await p.close();
process.exit(0);
