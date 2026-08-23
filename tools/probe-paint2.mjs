import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);
for (const mobile of [false, true]) {
  await p.viewport(390, 844, mobile, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(1400);
  await p.eval('window.scrollTo(0, 909); return 1;');
  await p.wait(1600);
  await p.shot('tools/photo-check/paint-' + (mobile ? 'mobile' : 'desktop') + '.png');
  console.log(mobile ? 'мобильная эмуляция' : 'без эмуляции', await p.eval('return Math.round(window.scrollY) + " innerH=" + window.innerHeight;'));
}
await p.close();
process.exit(0);
