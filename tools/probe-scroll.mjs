import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(900);

console.log(await p.eval(`
  const heads = [...document.querySelectorAll('.h2-section')];
  const hit = heads.find((n) => n.textContent.includes('Собери'));
  const box = hit.closest('.section-screen');
  const target = box.getBoundingClientRect().top + window.scrollY;
  document.documentElement.style.scrollBehavior = 'auto';
  window.scrollTo(0, target);
  document.documentElement.style.scrollBehavior = '';
  return { target, after: window.scrollY, docH: document.documentElement.scrollHeight, cs: getComputedStyle(document.documentElement).scrollSnapType };`));

for (const ms of [100, 300, 600, 1200, 2000]) {
  await p.wait(ms === 100 ? 100 : 200);
  console.log(ms, await p.eval('return Math.round(window.scrollY) + " snap=" + getComputedStyle(document.documentElement).scrollSnapType + " attr=" + document.documentElement.getAttribute("data-snap");'));
}
await p.close();
process.exit(0);
