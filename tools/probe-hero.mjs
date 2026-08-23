/* Пункты 2, 17, 18: размер айфона в герое, его сдвиг на прокрутке, тайминги
   логотипа и видимость кнопок шапки на телефоне. Порт 9270. */
import { launch, newPage } from './cdp.mjs';

const BASE = 'http://127.0.0.1:4173/';
const { port } = await launch(9270);
const p = await newPage(port);

/* ------------------------------------------- пункт 2: размер айфона в герое */
console.log('=== пункт 2: айфон на первом экране ===');
for (const [w, h, mobile] of [
  [1440, 900, false],
  [1280, 720, false],
  [390, 844, true],
  [320, 568, true]
]) {
  await p.viewport(w, h, mobile, 1);
  await p.goto(BASE);
  await p.wait(1400);

  const r = await p.eval(`
    const экран = document.documentElement.clientHeight;
    const box = document.querySelector('.hero-photo');
    const img = box?.querySelector('img');
    const hero = document.querySelector('.hero');
    const b = img?.getBoundingClientRect();
    const заголовок = document.querySelector('.h1-hero')?.getBoundingClientRect();
    return {
      экран,
      картинка: b ? { w: Math.round(b.width), h: Math.round(b.height), верх: Math.round(b.top), низ: Math.round(b.bottom) } : null,
      доля: b ? Math.round((b.height / экран) * 100) : null,
      файл: img ? img.currentSrc.split('/').pop() + ' ' + img.naturalWidth + 'x' + img.naturalHeight : null,
      cap: img ? getComputedStyle(img).maxHeight + ' / h=' + getComputedStyle(img).height : null,
      геройВлезает: hero?.getAttribute('data-fits') === '0' ? 'НЕТ' : 'да',
      заголовокНиз: заголовок ? Math.round(заголовок.bottom) : null
    };`);

  console.log(
    '  ' + (w + 'x' + h).padEnd(9) +
      ' экран ' + String(r.экран).padEnd(5) +
      ' айфон ' + (r.картинка ? r.картинка.w + 'x' + r.картинка.h : '—').padEnd(9) +
      ' = ' + String(r.доля).padEnd(3) + '% высоты экрана' +
      ' | верх ' + r.картинка?.верх + ' низ ' + r.картинка?.низ +
      ' | герой влезает ' + r.геройВлезает
  );
  console.log('            ' + r.файл + ' | css ' + r.cap);
}

/* ------------------------- пункт 17: сдвиг айфона и левая колонка в конфиге */
console.log('');
console.log('=== пункт 17: айфон едет вниз на прокрутке ===');
for (const [w, h, mobile] of [
  [1440, 900, false],
  [390, 844, true]
]) {
  await p.viewport(w, h, mobile, 1);
  await p.goto(BASE);
  await p.wait(1300);
  /* Доводчик держит страницу на началах разделов, а нам нужны произвольные
     позиции — снимаем его только на время замера */
  await p.eval(`document.documentElement.setAttribute('data-snap', 'off'); return 1;`);

  const строки = [];
  for (const y of [0, 100, 200, 300, 500]) {
    await p.eval(`window.scrollTo({ top: ${y}, behavior: 'instant' }); return 1;`);
    await p.wait(260);
    строки.push(
      await p.eval(`
        const box = document.querySelector('.hero-photo');
        const img = box.querySelector('img');
        const b = img.getBoundingClientRect();
        return {
          scrollY: Math.round(window.scrollY),
          shift: box.style.getPropertyValue('--shift'),
          прогресс: box.style.getPropertyValue('--shift-progress'),
          transform: getComputedStyle(box).transform,
          верхКартинки: Math.round(b.top + window.scrollY),
          ширинаДокумента: document.documentElement.scrollWidth,
          экранШирина: document.documentElement.clientWidth
        };`)
    );
  }
  console.log('  ' + w + 'x' + h + ':');
  for (const s of строки) {
    console.log(
      '    scrollY ' + String(s.scrollY).padEnd(4) +
        ' --shift ' + String(s.shift || '0px').padEnd(8) +
        ' прогресс ' + String(s.прогресс || '0').padEnd(6) +
        ' transform ' + s.transform.padEnd(34) +
        ' верх картинки в документе ' + s.верхКартинки +
        (s.ширинаДокумента > s.экранШирина ? '  ГОРИЗОНТАЛЬНАЯ ПРОКРУТКА!' : '')
    );
  }
}

console.log('');
console.log('=== пункт 17: цена и детали слева (пк) ===');
await p.viewport(1440, 900, false, 1);
await p.goto(BASE);
await p.wait(1400);
console.log(
  '  ' +
    JSON.stringify(
      await p.eval(`
        const r = (sel) => {
          const el = document.querySelector(sel);
          if (!el) return null;
          const b = el.getBoundingClientRect();
          return { лево: Math.round(b.left), право: Math.round(b.right) };
        };
        return {
          серединаЭкрана: Math.round(document.documentElement.clientWidth / 2),
          карточкаСЦеной: r('.cfg-card'),
          цена: r('.cfg-card-price'),
          характеристики: r('.cfg-specs'),
          чехол: r('.cfg-preview'),
          рулетка: r('.roulette')
        };`),
      null,
      1
    )
);

/* -------------------------------------------------- пункт 18: тайминг лого */
console.log('');
console.log('=== пункт 18: логотип к центру и обратно ===');
for (const [w, h, mobile] of [
  [1440, 900, false],
  [390, 844, true]
]) {
  await p.viewport(w, h, mobile, 1);
  await p.goto(BASE);
  await p.wait(1300);
  await p.eval(`document.documentElement.setAttribute('data-snap', 'off'); return 1;`);

  const стиль = await p.eval(`
    const logo = document.querySelector('.header-logo');
    const s = getComputedStyle(logo);
    return {
      длительность: s.transitionDuration,
      задержка: s.transitionDelay,
      плавность: s.transitionTimingFunction,
      свойства: s.transitionProperty
    };`);
  console.log('  ' + w + 'x' + h + ' css: ' + JSON.stringify(стиль));

  /* Едем вниз и снимаем x логотипа кадр за кадром */
  const вниз = await p.eval(`
    const logo = document.querySelector('.header-logo');
    const header = document.querySelector('.header');
    const t0 = performance.now();
    window.scrollTo({ top: 400, behavior: 'instant' });
    const кадры = [];
    return new Promise((res) => {
      const tick = () => {
        const b = logo.getBoundingClientRect();
        кадры.push({
          мс: Math.round(performance.now() - t0),
          x: Math.round(b.left),
          центр: header.className.includes('is-logo-centered') ? 1 : 0
        });
        if (performance.now() - t0 < 1600) requestAnimationFrame(tick);
        else res(кадры);
      };
      requestAnimationFrame(tick);
    });`);

  const первыйЦентр = вниз.find((k) => k.центр === 1);
  const последний = вниз[вниз.length - 1];
  const цель = последний.x;
  const доехал = вниз.find((k) => k.центр === 1 && Math.abs(k.x - цель) <= 2);
  console.log(
    '    вниз: класс включился на ' + (первыйЦентр ? первыйЦентр.мс : '—') + ' мс, ' +
      'x ' + вниз[0].x + ' -> ' + цель + ', доехал за ' +
      (доехал && первыйЦентр ? доехал.мс - первыйЦентр.мс : '—') + ' мс'
  );

  /* Кнопки шапки на телефоне при центрированном логотипе */
  if (mobile) {
    console.log(
      '    кнопки шапки при логотипе в центре: ' +
        JSON.stringify(
          await p.eval(`
            const header = document.querySelector('.header');
            const кнопки = [...header.querySelectorAll('button')].map((b) => {
              const r = b.getBoundingClientRect();
              const s = getComputedStyle(b);
              return {
                что: (b.getAttribute('aria-label') || b.className || '?').slice(0, 22),
                w: Math.round(r.width),
                h: Math.round(r.height),
                x: Math.round(r.left),
                прозрачность: s.opacity,
                видимость: s.visibility
              };
            });
            return { центр: header.className.includes('is-logo-centered'), кнопки };`)
        )
    );
  }

  /* Теперь вверх: логотип должен постоять в центре 2-3 секунды */
  const вверх = await p.eval(`
    const logo = document.querySelector('.header-logo');
    const header = document.querySelector('.header');
    const цель = logo.getBoundingClientRect().left;
    const t0 = performance.now();
    window.scrollTo({ top: 180, behavior: 'instant' });
    return new Promise((res) => {
      let сдвинулся = null;
      let вернулся = null;
      const tick = () => {
        const x = logo.getBoundingClientRect().left;
        const t = performance.now() - t0;
        if (сдвинулся === null && Math.abs(x - цель) > 3) сдвинулся = Math.round(t);
        if (сдвинулся !== null && вернулся === null && x < 60) вернулся = Math.round(t);
        if (t < 4200) requestAnimationFrame(tick);
        else res({
          классСнят: !header.className.includes('is-logo-centered'),
          началДвигаться: сдвинулся,
          дошёлНалево: вернулся,
          xВКонце: Math.round(logo.getBoundingClientRect().left)
        });
      };
      requestAnimationFrame(tick);
    });`);
  console.log(
    '    вверх: класс снят ' + вверх.классСнят +
      ', поехал обратно на ' + вверх.началДвигаться + ' мс' +
      ', слева на ' + вверх.дошёлНалево + ' мс, x в конце ' + вверх.xВКонце
  );
}

await p.close();
process.exit(0);
