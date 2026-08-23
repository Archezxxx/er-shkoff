/* Что именно занимает высоту в разделе конфигуратора на телефоне. Порт 9270 */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch(9270);
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1400);

const r = await p.eval(`
  const sec = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.cfg'));
  const b = sec.getBoundingClientRect();
  const дети = (el) => [...el.children].map((c) => {
    const r = c.getBoundingClientRect();
    const s = getComputedStyle(c);
    return {
      что: (c.className.toString() || c.tagName).slice(0, 30),
      h: Math.round(r.height),
      верх: Math.round(r.top),
      низ: Math.round(r.bottom),
      m: s.marginTop + '/' + s.marginBottom
    };
  });
  const специфики = [...sec.querySelectorAll('.cfg-spec')].map((c) => {
    const l = c.querySelector('.label');
    const v = c.querySelector('.cfg-spec-value');
    const rc = c.getBoundingClientRect();
    return {
      подпись: (l.textContent || '').trim(),
      значение: (v.textContent || '').trim(),
      ячейка: Math.round(rc.width) + 'x' + Math.round(rc.height),
      шПодписи: Math.round(l.getBoundingClientRect().width),
      вПодписи: Math.round(l.getBoundingClientRect().height),
      вЗначения: Math.round(v.getBoundingClientRect().height)
    };
  });
  return {
    раздел: Math.round(b.top) + '..' + Math.round(b.bottom) + ' h=' + Math.round(b.height),
    падд: getComputedStyle(sec).paddingTop + '/' + getComputedStyle(sec).paddingBottom,
    детиРаздела: дети(sec),
    детиCfg: дети(sec.querySelector('.cfg')),
    ширинаКарточкиВнутри: Math.round(sec.querySelector('.cfg-specs').getBoundingClientRect().width),
    характеристики: специфики
  };`);

console.log('раздел ' + r.раздел + ', падд ' + r.падд);
console.log('дети раздела:');
for (const c of r.детиРаздела)
  console.log('   ' + c.что.padEnd(30) + ' h=' + String(c.h).padEnd(5) + ' ' + c.верх + '..' + c.низ + ' m ' + c.m);
console.log('дети .cfg:');
for (const c of r.детиCfg)
  console.log('   ' + c.что.padEnd(30) + ' h=' + String(c.h).padEnd(5) + ' ' + c.верх + '..' + c.низ + ' m ' + c.m);
console.log('характеристики (ширина блока ' + r.ширинаКарточкиВнутри + '):');
for (const c of r.характеристики)
  console.log(
    '   ' + c.подпись.padEnd(15) + ' = ' + c.значение.padEnd(22) +
      ' ячейка ' + c.ячейка.padEnd(9) +
      ' подпись ' + c.шПодписи + 'x' + c.вПодписи +
      ' значение h=' + c.вЗначения
  );

await p.close();
process.exit(0);
