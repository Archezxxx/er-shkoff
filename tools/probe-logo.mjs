/* Пункт 18, чистый замер: сначала запускаем съёмку кадров, потом трогаем
   прокрутку — иначе первый кадр приходит уже в середине анимации. Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch(9270);
const p = await newPage(port);

for (const [w, h, mobile] of [
  [1440, 900, false],
  [390, 844, true]
]) {
  await p.viewport(w, h, mobile, 1);
  await p.goto(BASE);
  await p.wait(1400);
  await p.eval(`document.documentElement.setAttribute('data-snap', 'off'); return 1;`);
  /* Браузер восстанавливает прокрутку после перезагрузки, и логотип успевает
     уехать к центру до начала замера. Возвращаемся наверх и ждём, пока он
     доедет обратно (2.4s задержки + 1s хода). */
  await p.eval(`window.scrollTo({ top: 0, behavior: 'instant' }); return 1;`);
  await p.wait(4200);
  console.log(
    '  покой перед замером: x=' +
      (await p.eval(`return Math.round(document.querySelector('.header-logo').getBoundingClientRect().left);`)) +
      ', класс центра: ' +
      (await p.eval(`return document.querySelector('.header').className.includes('is-logo-centered');`))
  );

  const туда = await p.eval(`
    const logo = document.querySelector('.header-logo');
    const header = document.querySelector('.header');
    const покой = Math.round(logo.getBoundingClientRect().left);
    const кадры = [];
    const t0 = performance.now();
    let пущено = false;
    return new Promise((res) => {
      const tick = () => {
        const t = performance.now() - t0;
        if (!пущено && t > 120) {
          пущено = true;
          window.scrollTo({ top: 420, behavior: 'instant' });
        }
        кадры.push({
          мс: Math.round(t),
          x: Math.round(logo.getBoundingClientRect().left),
          центр: header.className.includes('is-logo-centered') ? 1 : 0
        });
        if (t < 1500) requestAnimationFrame(tick);
        else res({ покой, кадры });
      };
      requestAnimationFrame(tick);
    });`);

  const классОн = туда.кадры.find((k) => k.центр === 1);
  const цель = туда.кадры[туда.кадры.length - 1].x;
  const путь = цель - туда.покой;
  const доля = (k) => (путь ? Math.round(((k.x - туда.покой) / путь) * 100) : 0);
  const этап = (процент) => {
    const k = туда.кадры.find((f) => f.центр === 1 && доля(f) >= процент);
    return k && классОн ? k.мс - классОн.мс + ' мс' : '—';
  };

  console.log(
    (w + 'x' + h) + ' к центру: покой x=' + туда.покой + ' -> центр x=' + цель +
      ' (путь ' + путь + 'px), класс включился на ' + (классОн ? классОн.мс : '—') + ' мс'
  );
  console.log(
    '   пройдено 25% за ' + этап(25) + ', 50% за ' + этап(50) +
      ', 75% за ' + этап(75) + ', 95% за ' + этап(95) + ', 100% за ' + этап(100)
  );
  const первые = туда.кадры
    .filter((k) => классОн && k.мс >= классОн.мс && k.мс <= классОн.мс + 900)
    .filter((_, i) => i % 4 === 0)
    .map((k) => (k.мс - классОн.мс) + 'мс:' + доля(k) + '%');
  console.log('   ход: ' + первые.join('  '));

  /* Обратный путь: должно постоять в центре 2-3 секунды */
  const обратно = await p.eval(`
    const logo = document.querySelector('.header-logo');
    const header = document.querySelector('.header');
    const центр = Math.round(logo.getBoundingClientRect().left);
    const t0 = performance.now();
    let классСнятНа = null;
    let поехалНа = null;
    let приехалНа = null;
    window.scrollTo({ top: 150, behavior: 'instant' });
    return new Promise((res) => {
      const tick = () => {
        const t = performance.now() - t0;
        const x = Math.round(logo.getBoundingClientRect().left);
        const центрирован = header.className.includes('is-logo-centered');
        if (классСнятНа === null && !центрирован) классСнятНа = Math.round(t);
        if (поехалНа === null && Math.abs(x - центр) > 3) поехалНа = Math.round(t);
        if (поехалНа !== null && приехалНа === null && Math.abs(x - центр) > Math.abs(центр) * 0.5)
          приехалНа = Math.round(t);
        if (t < 4500) requestAnimationFrame(tick);
        else
          res({
            центр,
            классСнятНа,
            поехалНа,
            приехалНа,
            xВКонце: Math.round(logo.getBoundingClientRect().left)
          });
      };
      requestAnimationFrame(tick);
    });`);

  console.log(
    '   обратно: класс снят на ' + обратно.классСнятНа + ' мс, поехал на ' +
      обратно.поехалНа + ' мс (задержка ' + (обратно.поехалНа - обратно.классСнятНа) +
      ' мс), x ' + обратно.центр + ' -> ' + обратно.xВКонце
  );
  console.log('');
}

await p.close();
process.exit(0);
