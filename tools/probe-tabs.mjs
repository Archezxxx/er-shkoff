/* Пункт 24: не обрезана ли подпись выбранной модели. */
import { launch, newPage } from './cdp.mjs';
const { port } = await launch(9243);
const p = await newPage(port);
for (const [w, h] of [[390, 844], [360, 740], [320, 568], [1440, 900]]) {
  await p.viewport(w, h, w < 900, 1);
  await p.goto('http://127.0.0.1:4173/');
  await p.wait(1400);
  const out = await p.eval(`
    const track = document.querySelector('.cfg-models-track');
    const tabs = [...track.querySelectorAll('.cfg-model')];
    const tr = track.getBoundingClientRect();
    const cut = tabs.filter(t => t.scrollWidth > t.clientWidth + 1).map(t => t.textContent);
    const active = track.querySelector('.cfg-model.is-active');
    const ab = active.getBoundingClientRect();
    const visible = tabs.filter(t => { const b = t.getBoundingClientRect(); return b.left >= tr.left - 0.5 && b.right <= tr.right + 0.5; }).map(t => t.textContent);
    /* и после переключения на последнюю модель */
    tabs[tabs.length - 1].click();
    await new Promise(r => setTimeout(r, 900));
    const last = track.querySelector('.cfg-model.is-active').getBoundingClientRect();
    return {
      трек: Math.round(tr.left) + '..' + Math.round(tr.right),
      выбрана: active.textContent,
      бокс: Math.round(ab.left) + '..' + Math.round(ab.right),
      целиком: ab.left >= tr.left - 0.5 && ab.right <= tr.right + 0.5 ? 'да' : 'НЕТ',
      обрезаныТекстом: cut.length ? cut : 'нет',
      видныЦеликом: visible,
      послеКликаПоПоследней: Math.round(last.left) + '..' + Math.round(last.right) +
        (last.left >= tr.left - 0.5 && last.right <= tr.right + 0.5 ? ' целиком' : ' НЕ ЦЕЛИКОМ')
    };`);
  console.log(w + 'x' + h, JSON.stringify(out, null, 0));
}
await p.close();
process.exit(0);
