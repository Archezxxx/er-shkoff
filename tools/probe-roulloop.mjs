/* Пункт 16: дорожка не должна упираться в край — после жеста она тихо
   возвращается в центральный прогон. Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch(9270);
const p = await newPage(port);

await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1400);

await p.eval(`
  const секция = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.roulette'));
  секция.scrollIntoView({ block: 'start', behavior: 'instant' });
  return 1;`);
await p.wait(700);

const состояние = `
  const t = document.querySelector('.roulette-track');
  const ячейки = [...document.querySelectorAll('.roulette-cell')];
  const i = ячейки.findIndex((c) => c.className.includes('is-active'));
  return {
    имя: (ячейки[i] ? ячейки[i].textContent : '').replace(/\\s+/g, ' ').trim().slice(0, 14),
    индекс: i,
    x: Math.round(t.scrollLeft),
    максX: Math.round(t.scrollWidth - t.clientWidth),
    шаг: Math.round(ячейки[0].getBoundingClientRect().width + 12)
  };`;

const старт = await p.eval(состояние);
console.log(
  '== старт: ' + старт.имя + ' ячейка ' + старт.индекс + ', скролл ' + старт.x + '/' + старт.максX +
    ', шаг ячейки ~' + старт.шаг + 'px'
);
console.log('   двенадцать шагов вперёд руками (как палец), после каждого ждём доводки:');

const имена = [];
for (let i = 0; i < 12; i++) {
  await p.eval(`
    const t = document.querySelector('.roulette-track');
    t.scrollBy({ left: ${старт.шаг}, behavior: 'auto' });
    return 1;`);
  await p.wait(700);
  const с = await p.eval(состояние);
  имена.push(с.имя);
  console.log(
    '   шаг ' + String(i + 1).padStart(2) + ': ' + с.имя.padEnd(14) + ' ячейка ' + String(с.индекс).padEnd(3) +
      ' скролл ' + String(с.x).padEnd(5) + '/' + с.максX +
      (с.x >= с.максX - 2 ? '  УПОР В КРАЙ' : '')
  );
}
console.log('   разных чехлов за 12 шагов: ' + new Set(имена).size + ' из 6');

await p.close();
process.exit(0);
