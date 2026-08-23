/* Что занимает высоту в разделе «Почему ер.шкофф» на низком экране. Порт 9270 */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch(9270);
const p = await newPage(port);

for (const [w, h] of [
  [375, 667],
  [390, 844]
]) {
  await p.viewport(w, h, true, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(1500);

  const r = await p.eval(`
    const sec = [...document.querySelectorAll('.section-screen')].find((s) =>
      ((s.querySelector('h2') || {}).textContent || '').includes('ер.шкофф')
    );
    const опиши = (el) => ({
      что: (el.className.toString() || el.tagName).slice(0, 30),
      h: Math.round(el.getBoundingClientRect().height),
      w: Math.round(el.getBoundingClientRect().width),
      m: getComputedStyle(el).marginTop + '/' + getComputedStyle(el).marginBottom,
      p: getComputedStyle(el).padding,
      шрифт: getComputedStyle(el).fontSize + '/' + getComputedStyle(el).lineHeight
    });
    const контейнер = sec.querySelector('.container') || sec;
    return {
      экран: document.documentElement.clientHeight,
      раздел: Math.round(sec.getBoundingClientRect().height),
      паддингРаздела: getComputedStyle(sec).paddingTop + '/' + getComputedStyle(sec).paddingBottom,
      контейнер: опиши(контейнер),
      дети: [...контейнер.children].map(опиши),
      сетка: [...(контейнер.querySelector('[class*=grid]') || контейнер).children].map(опиши)
    };`);

  console.log('== ' + w + 'x' + h + ' экран ' + r.экран + ' раздел ' + r.раздел + ' падд ' + r.паддингРаздела);
  console.log('   контейнер h=' + r.контейнер.h + ' p=' + r.контейнер.p);
  for (const c of r.дети)
    console.log('   дитя  ' + c.что.padEnd(30) + ' h=' + String(c.h).padEnd(5) + ' m ' + c.m + ' шрифт ' + c.шрифт);
  for (const c of r.сетка)
    console.log('   ячейка ' + c.что.padEnd(30) + ' h=' + String(c.h).padEnd(5) + ' p ' + c.p + ' шрифт ' + c.шрифт);
  console.log('');
}

await p.close();
process.exit(0);
