/* Пункты 5 и 7: не меняется ли высота раздела при перелистывании чехлов —
   от этого зависит и прыжок страницы, и работа доводчика. Порт 9270 */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch(9270);
const p = await newPage(port);

for (const [w, h] of [
  [390, 844],
  [430, 932],
  [412, 915],
  [375, 667],
  [360, 780],
  [320, 568]
]) {
  await p.viewport(w, h, true, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(1500);

  const строки = [];
  for (let i = 0; i < 6; i += 1) {
    const r = await p.eval(`
      const sec = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.cfg'));
      const карточка = sec.querySelector('.cfg-card');
      const specs = sec.querySelector('.cfg-specs');
      const значения = [...sec.querySelectorAll('.cfg-spec')].map((c) => {
        const v = c.querySelector('.cfg-spec-value');
        return (v.textContent || '').trim() + ' [' + Math.round(v.getBoundingClientRect().height) + ']';
      });
      return {
        чехол: (sec.querySelector('.cfg-card-name') || {}).textContent || '?',
        экран: document.documentElement.clientHeight,
        раздел: Math.round(sec.getBoundingClientRect().height),
        влезает: sec.getAttribute('data-fits') === '0' ? 'НЕТ' : 'да',
        доводчик: document.documentElement.getAttribute('data-snap') || 'вкл',
        карточка: Math.round(карточка.getBoundingClientRect().height),
        specs: Math.round(specs.getBoundingClientRect().height),
        значения
      };`);
    строки.push(r);

    /* Листаем рулетку на следующий чехол */
    await p.eval(`
      const cells = [...document.querySelectorAll('.roulette-cell')];
      const track = document.querySelector('.roulette-track');
      const активная = document.querySelector('.roulette-cell.is-active');
      const i = cells.indexOf(активная);
      const next = cells[i + 1] || cells[0];
      next.querySelector('button, img')?.click() || next.click();
      return 1;`);
    await p.wait(900);
  }

  console.log('== ' + w + 'x' + h + ' экран ' + строки[0].экран);
  for (const r of строки)
    console.log(
      '   ' + (r.чехол || '?').padEnd(20) +
        ' раздел ' + String(r.раздел).padEnd(5) +
        ' влезает ' + r.влезает.padEnd(4) +
        ' доводчик ' + String(r.доводчик).padEnd(4) +
        ' карточка ' + String(r.карточка).padEnd(5) +
        ' specs ' + String(r.specs).padEnd(5) +
        ' | ' + r.значения.join(', ')
    );
  console.log('');
}

await p.close();
process.exit(0);
