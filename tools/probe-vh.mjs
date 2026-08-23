/* Какая величина под мобильной эмуляцией честно даёт высоту окна просмотра. */
import { launch, newPage } from './cdp.mjs';

const { port } = await launch();
const p = await newPage(port);
await p.viewport(390, 844, true, 1);
await p.goto('http://127.0.0.1:4173/');
await p.wait(600);

console.log(
  await p.eval(`
    return {
      innerHeight: window.innerHeight,
      clientHeight: document.documentElement.clientHeight,
      visual: Math.round(window.visualViewport ? window.visualViewport.height : -1),
      dvh: (() => {
        const probe = document.createElement('div');
        probe.style.cssText = 'position:fixed;top:0;height:100dvh;width:1px';
        document.body.appendChild(probe);
        const h = probe.getBoundingClientRect().height;
        probe.remove();
        return Math.round(h);
      })()
    };`)
);

await p.close();
process.exit(0);
