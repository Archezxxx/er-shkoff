import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1500);
await p.eval('window.scrollTo(0, 909); return 1;');
await p.wait(1800);
console.log((await p.eval(`
  const out = [];
  const look = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return out.push(sel + ' — НЕТ');
    const cs = getComputedStyle(el);
    out.push(sel + ' opacity=' + cs.opacity + ' visibility=' + cs.visibility +
      ' transform=' + cs.transform + ' anim=' + cs.animationName + ' fill=' + cs.animationFillMode +
      ' class="' + el.className + '"');
  };
  ['.cfg-photo', '.cfg-preview', '.roulette', '.roulette-cell', '.cfg-card', '.cfg-card-price', '.cfg-card-head', '.cfg'].forEach(look);
  const par = document.querySelector('.cfg-card-price').parentElement;
  out.push('родитель цены: ' + par.className + ' h=' + Math.round(par.getBoundingClientRect().height) + ' display=' + getComputedStyle(par).display);
  return out;`)).join(String.fromCharCode(10)));
await p.shot('tools/photo-check/mobile-cfg.png');
await p.close();
process.exit(0);
