/* Пункт 6: есть ли в разделе конфигуратора запас высоты, чтобы чехол сделать
   крупнее, не ломая «раздел = один экран» (пункт 7). Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch(9270);
const p = await newPage(port);

for (const [w, h, mobile] of [
  [1440, 900, false],
  [1600, 1000, false],
  [1280, 720, false],
  [390, 844, true]
]) {
  await p.viewport(w, h, mobile, 1);
  await p.goto(BASE);
  await p.wait(1500);

  const r = await p.eval(`
    const экран = document.documentElement.clientHeight;
    const разделы = [...document.querySelectorAll('.section-screen')];
    const cfgSection = разделы.find((s) => s.querySelector('.cfg'));
    const cfg = document.querySelector('.cfg');
    const photo = document.querySelector('.cfg-photo');
    const card = document.querySelector('.cfg-card');
    const head = cfgSection?.querySelector('.section-head');
    const box = (el) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { h: Math.round(b.height), w: Math.round(b.width), верх: Math.round(b.top), низ: Math.round(b.bottom) };
    };
    const стиль = photo ? getComputedStyle(photo).maxHeight : null;
    return {
      экран,
      раздел: box(cfgSection),
      влезает: cfgSection?.getAttribute('data-fits') === '0' ? 'НЕТ' : 'да',
      заголовок: box(head),
      cfg: box(cfg),
      чехол: box(photo),
      карточка: box(card),
      capЧехла: стиль,
      сцена: box(document.querySelector('.cfg-stage')),
      рулетка: box(document.querySelector('.roulette')),
      превьюКолонка: box(document.querySelector('.cfg-preview')),
      строкиСцены: document.querySelector('.cfg-stage') ? getComputedStyle(document.querySelector('.cfg-stage')).gridTemplateRows : null,
      колонкиСцены: document.querySelector('.cfg-stage') ? getComputedStyle(document.querySelector('.cfg-stage')).gridTemplateColumns : null,
      /* Запас: сколько пустого места между низом содержимого и низом раздела */
      запасСнизу: cfgSection && cfg
        ? Math.round(cfgSection.getBoundingClientRect().bottom - Math.max(
            cfg.getBoundingClientRect().bottom,
            card ? card.getBoundingClientRect().bottom : 0
          ))
        : null
    };`);

  console.log(
    (w + 'x' + h).padEnd(10) +
      ' экран ' + String(r.экран).padEnd(5) +
      ' раздел h=' + String(r.раздел?.h).padEnd(5) +
      ' влезает ' + r.влезает.padEnd(4) +
      ' cfg h=' + String(r.cfg?.h).padEnd(5) +
      ' чехол ' + (r.чехол ? r.чехол.w + 'x' + r.чехол.h : '—').padEnd(9) +
      ' cap=' + String(r.capЧехла).padEnd(9) +
      ' карточка h=' + String(r.карточка?.h).padEnd(5) +
      ' запас снизу=' + r.запасСнизу
  );
  console.log(
    '           сцена h=' + r.сцена?.h +
      ' | превью-колонка h=' + r.превьюКолонка?.h +
      ' + рулетка h=' + r.рулетка?.h +
      ' | карточка h=' + r.карточка?.h +
      ' | строки ' + r.строкиСцены +
      ' | колонки ' + r.колонкиСцены
  );
}

await p.close();
process.exit(0);
