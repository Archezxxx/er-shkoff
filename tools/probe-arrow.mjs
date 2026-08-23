/* Путь пользователя: стрелка «вниз» с первого экрана ведёт в конфигуратор. */
import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);

for (const [w, h, mobile] of [[390, 844, true], [1440, 900, false]]) {
  await p.viewport(w, h, mobile, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(900);
  const before = await p.eval('return Math.round(window.scrollY);');
  await p.eval(`
    const btn = document.querySelector('.hero-hint') ||
      [...document.querySelectorAll('button')].find((b) => /вниз|Собери/i.test(b.getAttribute('aria-label') || b.textContent));
    if (!btn) throw new Error('нет стрелки');
    btn.click();
    return btn.className;`);
  await p.wait(2200);
  console.log(w + 'x' + h + ': ' + before + ' -> ' + (await p.eval(`
    return Math.round(window.scrollY) + '  snap=' + (document.documentElement.getAttribute('data-snap') || 'on') +
      '  верх раздела=' + Math.round([...document.querySelectorAll('.h2-section')]
        .find((n) => n.textContent.includes('Собери')).closest('.section-screen').getBoundingClientRect().top);`)));
}
await p.close();
process.exit(0);
