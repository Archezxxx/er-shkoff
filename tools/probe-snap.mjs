/* Пункты 7 и 12: куда встаёт прокрутка, если листать по-человечески. */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch();
const p = await newPage(port);

const y = () => p.eval('return Math.round(window.scrollY);');
const snap = () => p.eval("return getComputedStyle(document.documentElement).scrollSnapType;");

/* Настоящий жест прокрутки, а не колесо: на мобильной эмуляции колесо
   игнорируется, и замер получался бессмысленным. */
const drag = async (px, mobile) => {
  await p.send('Input.synthesizeScrollGesture', {
    x: 150, y: 400, xDistance: 0, yDistance: -px, speed: 1400,
    gestureSourceType: mobile ? 'touch' : 'mouse'
  });
  await p.wait(1200);
};

for (const [w, h, mobile] of [[390, 844, true], [1440, 900, false]]) {
  await p.viewport(w, h, mobile, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(900);
  console.log('');
  console.log(w + 'x' + h + '  старт ' + (await y()) + '  snap ' + (await snap()));

  for (let step = 1; step <= 7; step++) {
    await drag(520, mobile);
    console.log('  шаг ' + step + ': y=' + String(await y()).padEnd(6) + ' snap ' + (await snap()));
  }
}

await p.close();
process.exit(0);
