/* Из чего складываются 1077px конфигуратора на телефоне. */
import { launch, newPage } from './cdp.mjs';
const { port } = await launch(9240);
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(1400);
const rows = await p.eval(`
  const sec = [...document.querySelectorAll('.section-screen')][1];
  const cs = (el) => getComputedStyle(el);
  const out = [];
  const push = (name, el) => {
    if (!el) { out.push(name + ' НЕТ'); return; }
    const b = el.getBoundingClientRect();
    const s = cs(el);
    out.push(name + ' h=' + Math.round(b.height) +
      ' pad=' + s.paddingTop + '/' + s.paddingBottom +
      ' mar=' + s.marginTop + '/' + s.marginBottom +
      ' gap=' + s.rowGap);
  };
  push('РАЗДЕЛ', sec);
  push('  container', sec.querySelector('.container'));
  push('    section-head', sec.querySelector('.section-head'));
  push('      eyebrow', sec.querySelector('.section-eyebrow'));
  push('      h2', sec.querySelector('.h2-section'));
  push('    rule', sec.querySelector('.rule'));
  push('    cfg', sec.querySelector('.cfg'));
  push('      cfg-models', sec.querySelector('.cfg-models'));
  push('      cfg-stage', sec.querySelector('.cfg-stage'));
  push('        cfg-preview', sec.querySelector('.cfg-preview'));
  push('          photo', sec.querySelector('.cfg-photo'));
  push('          hint', sec.querySelector('.cfg-hint'));
  push('        roulette', sec.querySelector('.roulette'));
  push('        cfg-card', sec.querySelector('.cfg-card'));
  push('          head', sec.querySelector('.cfg-card-head'));
  push('          colors', sec.querySelector('.cfg-colors'));
  push('          actions', sec.querySelector('.cfg-card-actions'));
  push('          specs', sec.querySelector('.cfg-specs'));
  const specs = [...sec.querySelectorAll('.cfg-specs > *')];
  out.push('          specs детей=' + specs.length + ' высоты=' + specs.map(s => Math.round(s.getBoundingClientRect().height)).join(','));
  out.push('ЭКРАН ' + document.documentElement.clientHeight + ' ЛИШНЕЕ ' + Math.round(sec.getBoundingClientRect().height - document.documentElement.clientHeight));
  return out;`);
console.log(rows.join(String.fromCharCode(10)));
await p.close();
process.exit(0);
