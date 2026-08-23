/* Пункты 8, 9, 10: цвет — это цвет телефона, он слева, набор цветов зависит от
   модели, а характеристики совпадают с каталогом. Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch(9270);
const p = await newPage(port);

await p.viewport(1440, 900, false, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1400);
await p.eval(`
  const секция = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.cfg'));
  секция.scrollIntoView({ block: 'start', behavior: 'instant' });
  return 1;`);
await p.wait(600);

/* Пункт 8: где стоит блок цвета относительно превью телефона */
const п8 = await p.eval(`
  const карточка = document.querySelector('.cfg-card');
  const цвет = document.querySelector('.cfg-colors');
  const превью = document.querySelector('.cfg-preview');
  const подпись = document.querySelector('.cfg-colors .label');
  const хинт = document.querySelector('.cfg-color-hint');
  const a = цвет.getBoundingClientRect();
  const b = превью.getBoundingClientRect();
  return {
    подпись: (подпись.textContent || '').trim(),
    хинт: (хинт ? хинт.textContent : '').trim(),
    цветЛевее: a.right <= b.left + 2,
    вКарточке: карточка.contains(цвет),
    x: Math.round(a.left) + '..' + Math.round(a.right),
    превьюX: Math.round(b.left) + '..' + Math.round(b.right)
  };`);
console.log('== пункт 8: блок цвета');
console.log('   подпись «' + п8.подпись + '», пояснение «' + п8.хинт + '»');
console.log('   в левой карточке: ' + п8.вКарточке + ', левее превью: ' + п8.цветЛевее +
  ' (цвет ' + п8.x + ', превью ' + п8.превьюX + ')');

/* Пункт 9: у каждой модели свои цвета */
const модели = await p.eval(`
  return [...document.querySelectorAll('.cfg-model')].map((b) => b.textContent.replace(/\\s+/g, ' ').trim());`);
console.log('');
console.log('== пункт 9: цвета под модель');
for (let i = 0; i < модели.length; i++) {
  await p.eval(`
    const b = [...document.querySelectorAll('.cfg-model')][${i}];
    b.click();
    return 1;`);
  await p.wait(500);
  const цвета = await p.eval(`
    return {
      имена: [...document.querySelectorAll('.cfg-swatch')].map((s) => s.getAttribute('aria-label') || s.title || ''),
      выбран: (document.querySelector('.cfg-color-name') || {}).textContent?.trim() || ''
    };`);
  console.log('   ' + модели[i].padEnd(16) + ' ' + цвета.имена.length + ' цвета: ' + цвета.имена.join(', '));
}

/* Пункт 10: характеристики конфигуратора = характеристики каталога */
await p.eval(`
  const b = [...document.querySelectorAll('.cfg-model')][0];
  b.click();
  return 1;`);
await p.wait(400);
const вКонфиге = await p.eval(`
  const пары = [...document.querySelectorAll('.cfg-spec')].map((s) => ({
    к: (s.querySelector('.label') || s.children[0]).textContent.replace(/\\s+/g, ' ').trim(),
    з: (s.querySelector('.cfg-spec-value') || s.children[1]).textContent.replace(/\\s+/g, ' ').trim()
  }));
  const имя = (document.querySelector('.cfg-card-head') || {}).textContent?.replace(/\\s+/g, ' ').trim();
  return { имя, пары };`);

await p.eval(`
  const hit = [...document.querySelectorAll('button, a')].find((n) => n.textContent.trim().toLowerCase() === 'подробнее');
  (hit || [...document.querySelectorAll('.cfg-card-actions .btn')][0]).click();
  return 1;`);
await p.wait(1100);
const вКаталоге = await p.eval(`
  const строки = [...document.querySelectorAll('.spec-grid .spec-cell')];
  const пары = [];
  for (const s of строки) {
    const k = s.querySelector('.label');
    const v = s.querySelector('.spec-value');
    if (k && v) пары.push({ к: k.textContent.replace(/\\s+/g, ' ').trim(), з: v.textContent.replace(/\\s+/g, ' ').trim() });
  }
  return { заголовок: (document.querySelector('.h1-page, h1') || {}).textContent?.trim(), пары };`);

console.log('');
console.log('== пункт 10: характеристики');
console.log('   конфигуратор: ' + вКонфиге.пары.map((x) => x.к + '=' + x.з).join(' | '));
console.log('   карточка «' + вКаталоге.заголовок + '»: ' + вКаталоге.пары.map((x) => x.к + '=' + x.з).join(' | '));
const одно =
  JSON.stringify(вКонфиге.пары.map((x) => [x.к.toLowerCase(), x.з])) ===
  JSON.stringify(вКаталоге.пары.map((x) => [x.к.toLowerCase(), x.з]));
console.log('   совпадают: ' + одно);

await p.close();
process.exit(0);
