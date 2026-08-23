/* Минимальный CDP-клиент без зависимостей: Node 24 даёт глобальный WebSocket,
   так что для скриншотов не нужен ни puppeteer, ни playwright.
   Используется только для съёмки results/ — в сборку сайта не попадает. */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

export async function launch(port = 9222) {
  const profile = join(tmpdir(), 'shots-profile-' + port);
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
  mkdirSync(profile, { recursive: true });
  const proc = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--font-render-hinting=none',
    'about:blank'
  ], { stdio: 'ignore', detached: false });

  // ждём, пока поднимется отладочный порт
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (r.ok) return { proc, port };
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('chrome не поднялся');
}

export async function newPage(port) {
  const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
  const target = await r.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
    } else if (msg.method && listeners.has(msg.method)) {
      listeners.get(msg.method).forEach((fn) => fn(msg.params));
    }
  };

  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const myId = ++id;
      pending.set(myId, { res, rej });
      ws.send(JSON.stringify({ id: myId, method, params }));
    });

  const on = (method, fn) => {
    if (!listeners.has(method)) listeners.set(method, []);
    listeners.get(method).push(fn);
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');

  const page = {
    send, on, targetId: target.id,

    async viewport(width, height, mobile = false, dsr = 2) {
      await send('Emulation.setDeviceMetricsOverride', {
        width, height, deviceScaleFactor: dsr, mobile,
        screenWidth: width, screenHeight: height
      });
      if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    },

    async goto(url) {
      const done = new Promise((res) => on('Page.loadEventFired', res));
      await send('Page.navigate', { url });
      await done;
      await page.wait(700);
    },

    async eval(expr) {
      const r = await send('Runtime.evaluate', {
        expression: `(async()=>{${expr}})()`,
        awaitPromise: true, returnByValue: true
      });
      if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
      return r.result.value;
    },

    wait: (ms) => new Promise((r) => setTimeout(r, ms)),

    async shot(file) {
      const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      mkdirSync(join(file, '..'), { recursive: true });
      writeFileSync(file, Buffer.from(r.data, 'base64'));
      return file;
    },

    async close() { try { ws.close(); } catch {} }
  };
  return page;
}
