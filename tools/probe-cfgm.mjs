/* Пункт 7 на телефоне: из чего складывается высота раздела конфигуратора. 9270 */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch(9270);
const p = await newPage(port);

for (const [w, h] of [[390, 844], [360, 780], [430, 932]]) {
  await p.viewport(w, h, true, 1);
  await p.goto(BASE);
  await p.wait(1400);

  const r = await p.eval(`
    const экран = document.documentElement.clientHeight;
    const sec = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.cfg'));
    const cs = getComputedStyle(sec);
    const узел = (el, имя) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        имя,
        h: Math.round(b.height),
        верх: Math.round(b.top),
        низ: Math.round(b.bottom),
        отступВерх: s.marginTop,
        отступНиз: s.marginBottom,
        внутрь: s.paddingTop + ' ' + s.paddingBottom
      };
    };
    const части = [];
    части.push(узел(sec.querySelector('.section-head'), 'заголовок'));
    части.push(узел(sec.querySelector('.cfg'), 'cfg'));
    части.push(узел(sec.querySelector('.cfg-stage'), 'сцена'));
    части.push(узел(sec.querySelector('.cfg-preview'), 'превью-колонка'));
    части.push(узел(sec.querySelector('.cfg-photo'), 'фото чехла'));
    части.push(узел(sec.querySelector('.roulette'), 'рулетка'));
    части.push(узел(sec.querySelector('.roulette-cell img'), 'моделька'));
    части.push(узел(sec.querySelector('.cfg-card'), 'карточка'));
    части.push(узел(sec.querySelector('.cfg-colors'), 'цвета'));
    части.push(узел(sec.querySelector('.cfg-specs'), 'характеристики'));
    части.push(узел(sec.querySelector('.cfg-card-price'), 'цена'));
    части.push(узел(sec.querySelector('.cfg-tabs') || sec.querySelector('.pill-row'), 'модели айфонов'));
    const кнопки = [...sec.querySelectorAll('.cfg-card button, .cfg-card a')].map((b) => узел(b, 'кнопка ' + (b.textContent || '').trim().slice(0, 14)));
    return {
      экран,
      разделH: Math.round(sec.getBoundingClientRect().height),
      падд: cs.paddingTop + ' / ' + cs.paddingBottom,
      minH: cs.minHeight,
      части: части.filter(Boolean).concat(кнопки),
      сеткаСцены: getComputedStyle(sec.querySelector('.cfg-stage')).gridTemplateRows,
      зазорСцены: getComputedStyle(sec.querySelector('.cfg-stage')).gap
    };`);

  console.log('== ' + w + 'x' + h + ' экран ' + r.экран + ', раздел ' + r.разделH +
    ' (перебор ' + (r.разделH - r.экран) + '), падд ' + r.падд + ', minH ' + r.minH);
  console.log('   сцена: строки ' + r.сеткаСцены + ', зазор ' + r.зазорСцены);
  for (const c of r.части) {
    console.log('   ' + c.имя.padEnd(22) + ' h=' + String(c.h).padEnd(5) +
      ' верх ' + String(c.верх).padEnd(6) + ' низ ' + String(c.низ).padEnd(6) +
      ' m ' + c.отступВерх + '/' + c.отступНиз + ' p ' + c.внутрь);
  }
  console.log('');
}
await p.close();
process.exit(0);
