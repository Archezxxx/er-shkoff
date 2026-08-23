/* Пункты 19, 23: анимация отправки и прокрутка ленты, а не окна. */
import { launch, newPage } from './cdp.mjs';
const { port } = await launch(9246);
const p = await newPage(port);

const typeText = (t) => `
  const input = document.querySelector('.chat-input input') || document.querySelector('.chat-input textarea');
  const proto = input.tagName === 'INPUT' ? HTMLInputElement : HTMLTextAreaElement;
  const set = Object.getOwnPropertyDescriptor(proto.prototype, 'value').set;
  set.call(input, ${JSON.stringify(t)});
  input.dispatchEvent(new Event('input', { bubbles: true }));
  return 1;`;

for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
  await p.viewport(w, h, mob, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(700);
  await p.eval(`document.querySelector('.support-fab').click(); return 1;`);
  await p.wait(900);

  console.log('');
  console.log('=== ' + w + 'x' + h);
  console.log('до отправки:', await p.eval(`
    const win = document.querySelector('.chat') || document.querySelector('.chat-window');
    const log = document.querySelector('.chat-log');
    const b = win.getBoundingClientRect();
    return 'окно ' + Math.round(b.x) + ',' + Math.round(b.y) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height) +
      ' | лента scrollTop=' + Math.round(log.scrollTop) + ' scrollHeight=' + log.scrollHeight + ' clientHeight=' + log.clientHeight +
      ' | страница scrollY=' + Math.round(window.scrollY) + ' высотаДокумента=' + document.body.scrollHeight;`));

  /* пять сообщений подряд, следим за кадрами анимации */
  for (let i = 1; i <= 5; i++) {
    await p.eval(typeText('Сообщение ' + i + ' для проверки прокрутки чата'));
    const frames = await p.eval(`
      const win = document.querySelector('.chat') || document.querySelector('.chat-window');
      const log = document.querySelector('.chat-log');
      const send = document.querySelector('.chat-send');
      send.click();
      const out = [];
      for (let k = 0; k < 12; k++) {
        await new Promise(r => setTimeout(r, 160));
        const last = log.lastElementChild;
        const ls = last ? getComputedStyle(last) : null;
        out.push(k * 160 + 'мс кнопка=' + send.className.replace('chat-circle ', '') +
          ' последний=' + (last ? last.className : '-') +
          ' анимация=' + (ls ? (ls.animationName + ' ' + ls.animationDuration) : '-') +
          ' печатает=' + (document.querySelector('.chat-typing, .is-typing, .chat-dots') ? 'да' : 'нет'));
      }
      const b = win.getBoundingClientRect();
      return { кадры: out, окно: Math.round(b.x) + ',' + Math.round(b.y) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height),
        лента: 'scrollTop=' + Math.round(log.scrollTop) + ' scrollHeight=' + log.scrollHeight + ' clientHeight=' + log.clientHeight +
          ' доНиза=' + Math.round(log.scrollHeight - log.clientHeight - log.scrollTop),
        страница: 'scrollY=' + Math.round(window.scrollY) + ' высотаДокумента=' + document.body.scrollHeight };`);
    if (i === 1) console.log(frames.кадры.slice(0, 8).join(String.fromCharCode(10)));
    console.log('после #' + i + ': ' + frames.окно + ' | ' + frames.лента + ' | ' + frames.страница);
  }
}
await p.close();
process.exit(0);
