import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1200);

const y = () => p.eval('return Math.round(window.scrollY);');
console.log('старт', await y(), 'snap', await p.eval("return document.documentElement.getAttribute('data-snap');"));

await p.eval("document.querySelector('.hero-hint').click(); return 1;");
for (const t of [100, 300, 700, 1200, 2000, 3000]) {
  await p.wait(t === 100 ? 100 : 300);
  console.log('  t~' + t, await y());
}

console.log('прямой scrollIntoView:');
await p.eval(`
  const sec = [...document.querySelectorAll('.h2-section')]
    .find((n) => n.textContent.includes('Собери')).closest('.section-screen');
  sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return 1;`);
for (const t of [300, 700, 1200, 2000]) {
  await p.wait(400);
  console.log('  t~' + t, await y());
}

console.log('мгновенный scrollTo:');
await p.eval('window.scrollTo(0, 909); return 1;');
await p.wait(1500);
console.log('  ', await y());
await p.close();
process.exit(0);
