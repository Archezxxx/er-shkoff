/* Из чего складывается высота конфигуратора на низком окне пк. Порт 9270 */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch(9270);
const p = await newPage(port);

for (const [w, h] of [
  [1024, 700],
  [1280, 720]
]) {
  await p.viewport(w, h, false, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(1400);

  const r = await p.eval(`
    const sec = [...document.querySelectorAll('.section-screen')].find((s) => s.querySelector('.cfg'));
    const о = (el) => ({
      что: (el.className.toString() || el.tagName).slice(0, 26),
      h: Math.round(el.getBoundingClientRect().height),
      w: Math.round(el.getBoundingClientRect().width),
      m: getComputedStyle(el).marginTop + '/' + getComputedStyle(el).marginBottom,
      p: getComputedStyle(el).padding
    });
    const контейнер = sec.querySelector('.container');
    return {
      экран: document.documentElement.clientHeight,
      раздел: Math.round(sec.getBoundingClientRect().height),
      падд: getComputedStyle(sec).paddingTop + '/' + getComputedStyle(sec).paddingBottom,
      содержимое: Math.round(контейнер.getBoundingClientRect().height),
      дети: [...контейнер.children].map(о),
      cfg: [...sec.querySelector('.cfg').children].map(о),
      stage: [...sec.querySelector('.cfg-stage').children].map(о),
      карточка: [...sec.querySelector('.cfg-card').children].map(о)
    };`);

  console.log(
    '== ' + w + 'x' + h + ' экран ' + r.экран + ' раздел ' + r.раздел +
      ' падд ' + r.падд + ' содержимое ' + r.содержимое
  );
  const строка = (a) => a.map((c) => c.что + ' ' + c.w + 'x' + c.h + ' m' + c.m).join(' | ');
  console.log('   контейнер: ' + строка(r.дети));
  console.log('   .cfg:      ' + строка(r.cfg));
  console.log('   stage:     ' + строка(r.stage));
  console.log('   карточка:  ' + строка(r.карточка));
  console.log('');
}

await p.close();
process.exit(0);
