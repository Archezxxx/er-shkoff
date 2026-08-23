import { launch, newPage } from './cdp.mjs';
const { port } = await launch(9242);
const p = await newPage(port);
await p.viewport(1280, 720, false, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1200);
console.log(await p.eval(`
  const s = [...document.querySelectorAll('.section-screen')][1];
  window.scrollTo(0, Math.round(s.getBoundingClientRect().top + window.scrollY));
  await new Promise(r => setTimeout(r, 700));
  const hdr = document.querySelector('header, .header');
  const hs = getComputedStyle(hdr);
  const hb = hdr.getBoundingClientRect();
  return 'шапка ' + Math.round(hb.x) + ',' + Math.round(hb.y) + ' ' + Math.round(hb.width) + 'x' + Math.round(hb.height) +
    ' bg=' + hs.backgroundColor + ' backdrop=' + (hs.backdropFilter || '-') + ' pos=' + hs.position;`));
await p.shot('tools/photo-check/desk720-cfg.png');
/* и то же место, как в него попадает настоящая навигация (стрелка с первого экрана) */
await p.goto('http://127.0.0.1:4173/');
await p.wait(1200);
console.log(await p.eval(`
  document.querySelector('.hero-hint').click();
  await new Promise(r => setTimeout(r, 1400));
  const s = [...document.querySelectorAll('.section-screen')][1];
  const h2 = s.querySelector('.h2-section');
  return 'после стрелки scrollY=' + Math.round(window.scrollY) + ' верх раздела=' + Math.round(s.getBoundingClientRect().top) + ' h2.top=' + Math.round(h2.getBoundingClientRect().top);`));
await p.shot('tools/photo-check/desk720-arrow.png');
await p.close();
process.exit(0);
