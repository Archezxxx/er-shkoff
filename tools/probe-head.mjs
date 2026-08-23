/* Не прячется ли заголовок раздела под шапкой после доводки. */
import { launch, newPage } from './cdp.mjs';
const { port } = await launch(9241);
const p = await newPage(port);
for (const [w, h, mob] of [[1440, 900, false], [1280, 720, false], [390, 844, true]]) {
  await p.viewport(w, h, mob, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(1200);
  const out = await p.eval(`
    const hdr = document.querySelector('header, .header');
    const hb = hdr ? Math.round(hdr.getBoundingClientRect().bottom) : -1;
    const secs = [...document.querySelectorAll('.section-screen')];
    const res = ['шапка низ=' + hb + ' snapType=' + getComputedStyle(document.documentElement).scrollSnapType + ' data-snap=' + document.documentElement.getAttribute('data-snap')];
    for (let i = 1; i < secs.length; i++) {
      const top = Math.round(secs[i].getBoundingClientRect().top + window.scrollY);
      window.scrollTo(0, top);
      await new Promise(r => setTimeout(r, 500));
      const s = secs[i];
      const r0 = s.getBoundingClientRect();
      const head = s.querySelector('.h2-section');
      const eb = s.querySelector('.section-eyebrow');
      res.push('раздел' + i + ' цель=' + top + ' встали=' + Math.round(window.scrollY) +
        ' верх=' + Math.round(r0.top) + ' низ=' + Math.round(r0.bottom) +
        ' eyebrow.top=' + (eb ? Math.round(eb.getBoundingClientRect().top) : '-') +
        ' h2.top=' + (head ? Math.round(head.getBoundingClientRect().top) : '-') +
        ' под шапкой=' + (head && head.getBoundingClientRect().top < hb ? 'ДА' : 'нет'));
    }
    return res;`);
  console.log('');
  console.log(w + 'x' + h);
  console.log(out.join(String.fromCharCode(10)));
}
await p.close();
process.exit(0);
