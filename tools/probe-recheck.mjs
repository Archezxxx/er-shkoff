/* Перепроверка пунктов 11, 13, 16, 21, 24 на текущей сборке. Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch(9270);
const p = await newPage(port);
const mouse = (x, y) =>
  p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, buttons: 0 });

const клик = (text) => `
  const hit = [...document.querySelectorAll('button, a')]
    .find((n) => n.textContent.trim().toLowerCase().includes(${JSON.stringify('')} + arguments0));
  return 1;`;

/* ---------- пункт 11: карусель отзывов на пк ---------- */
await p.viewport(1440, 900, false, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1400);

const п11 = await p.eval(`
  const секция = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.reviews-rail'));
  секция.scrollIntoView({ block: 'start', behavior: 'instant' });
  const rail = секция.querySelector('.reviews-rail');
  const стрелки = [...секция.querySelectorAll('.reviews-nav .arrow-btn')];
  const точки = [...секция.querySelectorAll('.reviews-dot')];
  const было = rail.scrollLeft;
  return {
    стрелок: стрелки.length,
    видимы: стрелки.map((b) => {
      const s = getComputedStyle(b);
      const r = b.getBoundingClientRect();
      return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0;
    }),
    точек: точки.length,
    активнаяТочка: точки.findIndex((d) => d.className.includes('is-active')),
    было
  };`);

await p.eval(`
  const секция = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.reviews-rail'));
  const стрелки = [...секция.querySelectorAll('.reviews-nav .arrow-btn')];
  стрелки[стрелки.length - 1].click();
  return 1;`);
await p.wait(900);
const п11б = await p.eval(`
  const секция = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.reviews-rail'));
  const точки = [...секция.querySelectorAll('.reviews-dot')];
  return {
    стало: секция.querySelector('.reviews-rail').scrollLeft,
    активнаяТочка: точки.findIndex((d) => d.className.includes('is-active'))
  };`);

console.log('== пункт 11: карусель отзывов на пк 1440x900');
console.log(
  '   стрелок ' + п11.стрелок + ' (видимы: ' + п11.видимы.join(', ') + '), точек ' + п11.точек +
    ', точка ' + п11.активнаяТочка + ' -> ' + п11б.активнаяТочка +
    ', прокрутка ' + Math.round(п11.было) + ' -> ' + Math.round(п11б.стало)
);

/* ---------- пункт 21: подзаголовок рядом с «Отзывы» ---------- */
await p.eval(`
  const hit = [...document.querySelectorAll('button, a')]
    .find((n) => n.textContent.trim().toLowerCase().includes('посмотреть все отзывы'));
  if (!hit) throw new Error('нет кнопки «посмотреть все отзывы»');
  hit.click();
  return 1;`);
await p.wait(900);
const п21 = await p.eval(`
  const h1 = document.querySelector('.page-head-inline .h1-page');
  const lead = document.querySelector('.page-head-inline .page-head-lead');
  if (!h1 || !lead) return { нет: true };
  const a = h1.getBoundingClientRect();
  const b = lead.getBoundingClientRect();
  return {
    заголовок: h1.textContent.trim(),
    подпись: lead.textContent.trim().slice(0, 30),
    вОднойСтроке: b.left > a.right - 2,
    зазор: Math.round(b.left - a.right),
    сдвигПоВертикали: Math.round(b.bottom - a.bottom)
  };`);
console.log('== пункт 21: подзаголовок отзывов на пк');
console.log(
  '   «' + п21.заголовок + '» + «' + п21.подпись + '…» правее: ' + п21.вОднойСтроке +
    ', зазор ' + п21.зазор + 'px, база текста разъезд ' + п21.сдвигПоВертикали + 'px'
);

/* ---------- пункт 13: кружок-курсор в каталоге ---------- */
await p.goto('http://127.0.0.1:4173/');
await p.wait(1200);
await p.eval(`
  const hit = [...document.querySelectorAll('button, a')]
    .find((n) => n.textContent.trim().toLowerCase().includes('каталог'));
  hit.click();
  return 1;`);
await p.wait(1000);
await mouse(700, 400);
await p.wait(400);
const наФоне = await p.eval(`
  const d = document.querySelector('.dot-cursor');
  const r = d.getBoundingClientRect();
  return { w: Math.round(r.width), h: Math.round(r.height), классы: d.className, transform: getComputedStyle(d).transform };`);

const цель = await p.eval(`
  const карточки = [...document.querySelectorAll('.card, .product-card, .catalog-card, a[class*=card]')];
  const силикон = карточки.find((c) => c.textContent.toLowerCase().includes('силикон'));
  if (!силикон) return { нет: true, сколько: карточки.length };
  const r = силикон.getBoundingClientRect();
  силикон.scrollIntoView({ block: 'center', behavior: 'instant' });
  const r2 = силикон.getBoundingClientRect();
  return {
    класс: силикон.className,
    x: Math.round(r2.left + r2.width / 2),
    y: Math.round(r2.top + r2.height / 2)
  };`);

let наСиликоне = null;
if (!цель.нет) {
  await mouse(цель.x, цель.y);
  await p.wait(500);
  наСиликоне = await p.eval(`
    const d = document.querySelector('.dot-cursor');
    const r = d.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), классы: d.className, transform: getComputedStyle(d).transform };`);
}
console.log('== пункт 13: кружок за курсором в каталоге');
console.log('   на фоне:     ' + наФоне.w + 'x' + наФоне.h + ' [' + наФоне.классы + ']');
if (наСиликоне)
  console.log(
    '   на силиконе: ' + наСиликоне.w + 'x' + наСиликоне.h + ' [' + наСиликоне.классы + ']' +
      ' (карточка ' + цель.класс.slice(0, 30) + ')'
  );
else console.log('   карточку с силиконом не нашёл, карточек всего ' + цель.сколько);

/* ---------- пункт 16: бесконечная рулетка ---------- */
await p.goto('http://127.0.0.1:4173/');
await p.wait(1400);
const п16 = await p.eval(`
  const секция = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.roulette'));
  секция.scrollIntoView({ block: 'start', behavior: 'instant' });
  const ячейки = () => [...секция.querySelectorAll('.roulette-cell')];
  const активная = () => ячейки().findIndex((c) => c.className.includes('is-active'));
  const имя = () => (ячейки()[активная()] || {}).textContent?.replace(/\\s+/g, ' ').trim().slice(0, 20);
  const шагов = [];
  const всего = ячейки().length;
  for (let i = 0; i < 14; i++) {
    const было = имя();
    const дальше = ячейки()[активная() + 1] || ячейки()[0];
    дальше.click();
    шагов.push(имя());
  }
  return { всего, шагов, уникальных: new Set(шагов).size };`);
console.log('== пункт 16: бесконечная рулетка');
console.log('   ячеек в дорожке ' + п16.всего + ', 14 шагов вперёд: ' + п16.шагов.join(' -> '));

/* ---------- пункт 24: названия айфонов на телефоне ---------- */
for (const [w, h] of [[390, 844], [375, 667], [360, 780], [320, 568]]) {
  await p.viewport(w, h, true, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(1300);
  const п24 = await p.eval(`
    const кнопки = [...document.querySelectorAll('.cfg-model')];
    return кнопки.map((b) => ({
      текст: b.textContent.replace(/\\s+/g, ' ').trim(),
      обрез: b.scrollWidth - b.clientWidth,
      перенос: getComputedStyle(b).whiteSpace,
      многоточие: getComputedStyle(b).textOverflow
    }));`);
  const плохие = п24.filter((b) => b.обрез > 1);
  console.log(
    '== пункт 24: ' + w + 'x' + h + ' моделей ' + п24.length +
      (плохие.length === 0
        ? ' — все названия целиком'
        : ' — обрезаны: ' + плохие.map((b) => b.текст + ' (+' + b.обрез + ')').join(', '))
  );
}

await p.close();
process.exit(0);
