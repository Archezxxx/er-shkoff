/* Пункт 7 на мелких телефонах: где именно не хватает высоты в конфигураторе
   на 375x667 (SE), 360x780 и 320x568. Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch(9270);
const p = await newPage(port);

for (const [w, h] of [
  [375, 667],
  [360, 780],
  [320, 568]
]) {
  await p.viewport(w, h, true, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(1500);

  const r = await p.eval(`
    const sec = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.cfg'));
    const дети = (el) => [...el.children].map((c) => ({
      что: (c.className.toString() || c.tagName).slice(0, 26),
      h: Math.round(c.getBoundingClientRect().height),
      w: Math.round(c.getBoundingClientRect().width)
    }));
    const карточка = sec.querySelector('.cfg-card');
    const swatches = sec.querySelector('.cfg-swatches');
    const btn = sec.querySelector('.cfg-card-actions .btn');
    return {
      экран: document.documentElement.clientHeight,
      раздел: Math.round(sec.getBoundingClientRect().height),
      влезает: sec.getAttribute('data-fits') === '0' ? 'НЕТ' : 'да',
      доводчик: document.documentElement.getAttribute('data-snap') || 'вкл',
      детиРаздела: дети(sec),
      детиCfg: дети(sec.querySelector('.cfg')),
      детиStage: дети(sec.querySelector('.cfg-stage')),
      детиКарточки: дети(карточка),
      кружки: {
        h: Math.round(swatches.getBoundingClientRect().height),
        w: Math.round(swatches.getBoundingClientRect().width),
        размер: Math.round(swatches.querySelector('.cfg-swatch').getBoundingClientRect().width)
      },
      кнопка: {
        w: Math.round(btn.getBoundingClientRect().width),
        текстШире: btn.scrollWidth - btn.clientWidth
      }
    };`);

  console.log(
    '== ' + w + 'x' + h + ' экран ' + r.экран + ', раздел ' + r.раздел +
      ' (влезает ' + r.влезает + ', доводчик ' + r.доводчик + '), перебор ' +
      (r.раздел - r.экран) + 'px'
  );
  const строка = (список) => список.map((c) => c.что + ' ' + c.w + 'x' + c.h).join(' | ');
  console.log('   раздел:   ' + строка(r.детиРаздела));
  console.log('   .cfg:     ' + строка(r.детиCfg));
  console.log('   .cfg-stage: ' + строка(r.детиStage));
  console.log('   карточка: ' + строка(r.детиКарточки));
  console.log(
    '   кружки ' + r.кружки.w + 'x' + r.кружки.h + ' по ' + r.кружки.размер +
      'px, кнопка ' + r.кнопка.w + 'px, текст вылезает на ' + r.кнопка.текстШире + 'px'
  );
  console.log('');
}

await p.close();
process.exit(0);
