/* Пункт 6 + 7: есть ли на разных высотах экрана свободное место под чехлом,
   и не срывается ли «раздел = один экран». Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch(9270);
const p = await newPage(port);

const МАТРИЦА = [
  [1920, 1080], [1600, 1000], [1536, 950], [1440, 900], [1440, 880], [1440, 850],
  [1366, 870], [1280, 860], [1280, 821], [1024, 890], [960, 840], [1440, 820],
  [1280, 800], [1366, 768], [1280, 720], [1024, 700]
];
for (const [w, h] of МАТРИЦА) {
  await p.viewport(w, h, false, 1);
  await p.goto(BASE);
  await p.wait(1300);

  const r = await p.eval(`
    const экран = document.documentElement.clientHeight;
    const разделы = [...document.querySelectorAll('.section-screen')];
    const cfg = разделы.find((s) => s.querySelector('.cfg'));
    const блок = document.querySelector('.cfg');
    const card = document.querySelector('.cfg-card');
    const photo = document.querySelector('.cfg-photo');
    const низСодержимого = Math.max(
      блок ? блок.getBoundingClientRect().bottom : 0,
      card ? card.getBoundingClientRect().bottom : 0
    );
    return {
      экран,
      влезает: cfg?.getAttribute('data-fits') === '0' ? 'НЕТ' : 'да',
      высотаРаздела: cfg ? Math.round(cfg.getBoundingClientRect().height) : null,
      перебор: cfg ? Math.round(cfg.getBoundingClientRect().height - экран) : null,
      запас: cfg ? Math.round(cfg.getBoundingClientRect().bottom - низСодержимого) : null,
      чехол: photo ? Math.round(photo.getBoundingClientRect().height) : null,
      cap: photo ? getComputedStyle(photo).maxHeight : null,
      всеВлезают: разделы.map((s) => (s.getAttribute('data-fits') === '0' ? '0' : '1')).join(''),
      доводчик: document.documentElement.getAttribute('data-snap') || 'вкл'
    };`);

  console.log(
    (w + 'x' + h).padEnd(11) +
      ' влезает ' + r.влезает.padEnd(4) +
      ' раздел ' + String(r.высотаРаздела).padEnd(5) +
      ' перебор ' + String(r.перебор).padEnd(5) +
      ' запас ' + String(r.запас).padEnd(5) +
      ' чехол ' + String(r.чехол).padEnd(5) +
      ' cap ' + String(r.cap).padEnd(10) +
      ' разделы ' + r.всеВлезают +
      ' доводчик ' + r.доводчик
  );
}

await p.close();
process.exit(0);
