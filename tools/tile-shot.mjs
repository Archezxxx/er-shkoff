/* Предпросмотр паттерна в двух геометриях сразу: экран пк и экран телефона,
   каждая со своим mask-size. Так видно и плотность, и толщину штрихов.
   node tools/tile-shot.mjs "<size-пк>" "<size-моб>" <alpha-light> <alpha-dark> */
import { readFileSync, writeFileSync } from 'node:fs';
import { launch, newPage } from './cdp.mjs';

const svg = readFileSync('src/assets/brand/pattern.svg', 'utf8');
const uri = 'data:image/svg+xml;base64,' + Buffer.from(svg, 'utf8').toString('base64');
const deskSize = process.argv[2] || '1150px 749px';
const mobSize = process.argv[3] || '620px 404px';
const aLight = process.argv[4] || '0.15';
const aDark = process.argv[5] || '0.2';

const panel = (w, h, ink, bg, alpha, size, label) => `
<div style="width:${w}px;height:${h}px;background:${bg};position:relative;overflow:hidden;flex:0 0 auto">
 <div style="position:absolute;inset:0;background:${ink};
  -webkit-mask-image:url('${uri}');mask-image:url('${uri}');
  -webkit-mask-size:${size};mask-size:${size};
  -webkit-mask-repeat:repeat;mask-repeat:repeat;opacity:${alpha}"></div>
 <div style="position:absolute;left:10px;top:8px;font:11px system-ui;color:${ink};opacity:.55">${label}</div>
</div>`;

writeFileSync('C:/tmp/tile-test.html', `<!doctype html><meta charset="utf-8">
<body style="margin:0;background:#8a8a8a;display:flex;gap:10px;padding:10px;align-items:flex-start">
${panel(1440, 900, '#ffffff', '#0a0a0a', aDark, deskSize, 'пк · тёмная · ' + deskSize)}
${panel(390, 844, '#181818', '#ffffff', aLight, mobSize, 'моб · светлая · ' + mobSize)}
</body>`);

const { port } = await launch(9338);
const p = await newPage(port);
await p.viewport(1870, 924, false, 1);
await p.goto('file:///C:/tmp/tile-test.html');
await p.wait(900);
await p.shot('C:/tmp/tile-check.png');
await p.close();
console.log('ok');
process.exit(0);
