import { launch, newPage } from './cdp.mjs';
const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1500);
await p.eval('window.scrollTo(0, 909); return 1;');
await p.wait(1500);
console.log((await p.eval(`
  const out = [];
  const stage = document.querySelector('.cfg-stage');
  [...stage.children].forEach((c) => {
    const r = c.getBoundingClientRect();
    out.push(c.className + '  order=' + getComputedStyle(c).order +
      '  top=' + Math.round(r.top) + ' h=' + Math.round(r.height));
  });
  const img = document.querySelector('.cfg-photo');
  out.push('cfg-photo complete=' + img.complete + ' natural=' + img.naturalWidth + ' h=' + Math.round(img.getBoundingClientRect().height) + ' src=' + img.getAttribute('src'));
  const cells = [...document.querySelectorAll('.roulette-cell img')];
  out.push('ячеек ' + cells.length + ', загружено ' + cells.filter((i) => i.complete && i.naturalWidth).length);
  const price = document.querySelector('.cfg-card-price');
  out.push('цена: ' + (price ? JSON.stringify(price.textContent) + ' h=' + Math.round(price.getBoundingClientRect().height) : 'НЕТ'));
  return out;`)).join(String.fromCharCode(10)));
await p.close();
process.exit(0);
