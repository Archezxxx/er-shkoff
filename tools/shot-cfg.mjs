import { launch, newPage } from './cdp.mjs';
const { port } = await launch(9270);
const p = await newPage(port);
for (const [w, h, имя] of [[390, 844, 'cfg-390'], [375, 667, 'cfg-375'], [360, 780, 'cfg-360']]) {
  await p.viewport(w, h, true, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(1400);
  await p.eval(`
    const sec = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.cfg'));
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, sec.getBoundingClientRect().top + window.scrollY);
    return 1;`);
  await p.wait(700);
  await p.shot('C:/Users/ariet/OneDrive/Desktop/ershkovv/tools/photo-check/' + имя + '.png');
  console.log('  + ' + имя + '.png');
}
await p.close();
process.exit(0);
