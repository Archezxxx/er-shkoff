import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, false, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1400);
await p.eval('window.scrollTo(0, 909); return 1;');
await p.wait(1600);
console.log((await p.eval(`
  const out = [];
  const at = (label, sel) => {
    const el = document.querySelector(sel);
    const r = el.getBoundingClientRect();
    const cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2);
    const top = document.elementFromPoint(cx, cy);
    out.push(label + ' box=' + Math.round(r.left) + ',' + Math.round(r.top) + ' ' +
      Math.round(r.width) + 'x' + Math.round(r.height) +
      ' сверху=' + (top ? top.tagName + '.' + top.className : 'ничего'));
    let node = el, chain = [];
    while (node && node !== document.body) {
      const cs = getComputedStyle(node);
      chain.push(node.tagName + '.' + (typeof node.className === 'string' ? node.className : '') +
        '[z=' + cs.zIndex + ' pos=' + cs.position + ' ov=' + cs.overflow + ' cv=' + cs.contentVisibility + ']');
      node = node.parentElement;
    }
    out.push('   ' + chain.join(' < '));
  };
  at('фото', '.cfg-photo');
  at('цена', '.cfg-card-price');
  at('ячейка', '.roulette-cell.is-active');
  return out;`)).join(String.fromCharCode(10)));
await p.close();
process.exit(0);
