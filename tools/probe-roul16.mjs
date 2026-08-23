/* Пункт 16: рулетка должна крутиться бесконечно — и сама (каждые 5 с), и
   свайпом, без упора в край. Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch(9270);
const p = await newPage(port);

await p.viewport(1440, 900, false, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1400);

await p.eval(`
  const секция = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.roulette'));
  секция.scrollIntoView({ block: 'start', behavior: 'instant' });
  return 1;`);
await p.wait(600);

const снимок = `
  const дорожка = document.querySelector('.roulette-track');
  const ячейки = [...document.querySelectorAll('.roulette-cell')];
  const i = ячейки.findIndex((c) => c.className.includes('is-active'));
  return {
    имя: (ячейки[i] ? ячейки[i].textContent : '').replace(/\\s+/g, ' ').trim().slice(0, 22),
    индекс: i,
    всего: ячейки.length,
    сдвиг: getComputedStyle(дорожка).transform
  };`;

console.log('== пункт 16: автопрокрутка (ждём 7 смен по 5 с)');
let прошлое = await p.eval(снимок);
console.log('   старт: ' + прошлое.имя + '  ячейка ' + прошлое.индекс + '/' + прошлое.всего);
const цепочка = [прошлое.имя];
for (let i = 0; i < 7; i++) {
  await p.wait(5200);
  const с = await p.eval(снимок);
  цепочка.push(с.имя);
  console.log(
    '   +' + ((i + 1) * 5) + 'с: ' + с.имя.padEnd(22) + ' ячейка ' + String(с.индекс).padEnd(3) +
      (с.имя === прошлое.имя ? '  СТОП (не сменилось)' : '')
  );
  прошлое = с;
}
console.log('   цепочка: ' + цепочка.join(' -> '));
console.log('   разных чехлов за прогон: ' + new Set(цепочка).size);

/* Свайпом: тянем дорожку в одну сторону много раз подряд и смотрим, не упёрлась
   ли она в край (для бесконечной дорожки шаг должен идти всегда). */
const тащить = async (откуда, куда, y) => {
  await p.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: откуда, y, button: 'left', clickCount: 1 });
  for (let x = откуда; x >= куда; x -= 40)
    await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 });
  await p.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: куда, y, button: 'left', clickCount: 1 });
};

const точка = await p.eval(`
  const v = document.querySelector('.roulette-viewport').getBoundingClientRect();
  return { x: Math.round(v.left + v.width * 0.75), x2: Math.round(v.left + v.width * 0.2), y: Math.round(v.top + v.height / 2) };`);

console.log('');
console.log('== пункт 16: восемь свайпов подряд в одну сторону');
for (let i = 0; i < 8; i++) {
  await тащить(точка.x, точка.x2, точка.y);
  await p.wait(700);
  const с = await p.eval(снимок);
  console.log('   свайп ' + (i + 1) + ': ' + с.имя.padEnd(22) + ' ячейка ' + с.индекс + '/' + с.всего);
}

await p.close();
process.exit(0);
