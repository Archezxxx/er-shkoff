/* Не прячется ли верх раздела под шапкой, когда доводчик поставил раздел
   ровно в экран. Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch(9270);
const p = await newPage(port);

for (const [w, h, mobile] of [
  [390, 844, true],
  [375, 667, true],
  [360, 780, true],
  [1440, 900, false],
  [1280, 720, false]
]) {
  await p.viewport(w, h, mobile, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(1500);

  const r = await p.eval(`
    const шапка = document.querySelector('.header');
    const разделы = [...document.querySelectorAll('.section-screen')];
    const итог = [];
    for (const sec of разделы) {
      sec.scrollIntoView({ block: 'start', behavior: 'instant' });
      const низШапки = Math.round(шапка.getBoundingClientRect().bottom);
      /* Первое ВИДИМОЕ содержимое раздела, а не .section-head: над ним обычно
         стоит надзаголовок, и именно он первым уходит под шапку. Слой паттерна
         пропускаем — он растянут на весь раздел. */
      const контейнер = sec.querySelector('.container') || sec;
      const первый = [...контейнер.children].find((el) => {
        const r = el.getBoundingClientRect();
        return r.height > 0 && !el.className.toString().includes('pattern');
      }) || контейнер;
      const b = первый.getBoundingClientRect();
      итог.push({
        высота: Math.round(sec.getBoundingClientRect().height),
        влезает: sec.getAttribute('data-fits') === '0' ? 'НЕТ' : 'да',
        экран: document.documentElement.clientHeight,
        раздел: (sec.querySelector('h2, .h1-hero, .h2') || {}).textContent?.trim().slice(0, 22) || sec.className.slice(0, 22),
        верхРаздела: Math.round(sec.getBoundingClientRect().top),
        низШапки,
        верхСодержимого: Math.round(b.top),
        чтоСверху: (первый.className.toString() || первый.tagName).slice(0, 22) +
          ' «' + (первый.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 18) + '»',
        нахлёст: Math.round(низШапки - b.top),
        шапкаФон: getComputedStyle(шапка).backgroundColor
      });
    }
    return итог;`);

  console.log('== ' + w + 'x' + h);
  for (const s of r)
    console.log(
      '   ' + s.раздел.padEnd(24) +
        ' h ' + String(s.высота).padEnd(5) + '/' + String(s.экран).padEnd(5) +
        ' влезает ' + s.влезает.padEnd(4) +
        ' низ шапки ' + String(s.низШапки).padEnd(4) +
        ' верх содержимого ' + String(s.верхСодержимого).padEnd(5) +
        (s.нахлёст > 0 ? ' НАХЛЁСТ ' + s.нахлёст + 'px' : ' ок') +
        '  [' + s.чтоСверху + ']'
    );
  console.log('   фон шапки: ' + r[0].шапкаФон);
  console.log('');
}

await p.close();
process.exit(0);
