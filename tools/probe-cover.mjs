/* Проверяем правило «область прилипания накрывает окно»: если высокий раздел
   остаётся точкой прилипания (align: start), уводит ли браузер с него. */
import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(900);

/* Возвращаем высокому разделу выравнивание и снимаем наш выключатель */
await p.eval(`
  const st = document.createElement('style');
  st.textContent = '.section-screen[data-fits="0"]{scroll-snap-align:start;scroll-margin-top:calc(-1 * var(--header-h))}' + '.section-screen[data-fits="0"]::after{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;scroll-snap-align:end;pointer-events:none}' + 'html[data-snap="off"]{scroll-snap-type:y proximity}';
  document.head.appendChild(st);
  return 1;`);
await p.wait(300);

const go = async (target) => {
  await p.eval(`
    document.documentElement.style.scrollBehavior='auto';
    window.scrollTo(0, ${target});
    document.documentElement.style.scrollBehavior='';
    return 1;`);
  await p.wait(1200);
  return p.eval('return Math.round(window.scrollY);');
};

for (const t of [909, 1100, 1400, 1700, 1900, 2066]) {
  console.log('цель ' + String(t).padEnd(5) + ' встал на ' + (await go(t)));
}
await p.close();
process.exit(0);
