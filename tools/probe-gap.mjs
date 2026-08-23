import { launch, newPage } from './cdp.mjs';
const { port } = await launch(9270);
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1300);
console.log(await p.eval(`
  const sec = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.cfg'));
  const cont = sec.querySelector('.container');
  const head = sec.querySelector('.section-head');
  const h2 = sec.querySelector('.h2-section');
  const cs = getComputedStyle(cont);
  const hs = getComputedStyle(head);
  const h2s = getComputedStyle(h2);
  return {
    контейнерКлассы: cont.className,
    контейнерПадд: cs.paddingTop + '/' + cs.paddingBottom,
    контейнерВыравн: cs.display + ' ' + cs.justifyContent + ' gap ' + cs.rowGap,
    контейнерВерх: Math.round(cont.getBoundingClientRect().top),
    головаКлассы: head.className,
    головаМаржа: hs.marginTop + '/' + hs.marginBottom,
    головаВерх: Math.round(head.getBoundingClientRect().top),
    h2Маржа: h2s.marginTop + '/' + h2s.marginBottom,
    h2Размер: h2s.fontSize + ' / ' + h2s.lineHeight,
    h2Верх: Math.round(h2.getBoundingClientRect().top),
    рулеткаПадд: getComputedStyle(sec.querySelector('.roulette')).padding,
    ячейкаПадд: getComputedStyle(sec.querySelector('.roulette-cell')).padding,
    подписьЯчейки: (() => { const l = sec.querySelector('.roulette-cell .roulette-name, .roulette-cell .label, .roulette-cell span'); return l ? Math.round(l.getBoundingClientRect().height) + 'px ' + l.className : 'нет'; })(),
    модель: getComputedStyle(sec.querySelector('.cfg-model')).padding
  };`));
await p.close();
process.exit(0);
