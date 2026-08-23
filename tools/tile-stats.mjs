/* Численная проверка равномерности плитки: считаем плотность чернил по
   столбцам и строкам большого замощённого поля. Ровный паттерн даёт узкий
   разброс; шов или сгущение сразу видны как выброс на границе плитки. */
import { readFileSync, writeFileSync } from 'node:fs';
import { launch, newPage } from './cdp.mjs';

const svg = readFileSync('src/assets/brand/pattern.svg', 'utf8');
const uri = 'data:image/svg+xml;base64,' + Buffer.from(svg, 'utf8').toString('base64');
const html = `<!doctype html><meta charset="utf-8"><body style="margin:0">
<canvas id="c" width="2598" height="1692"></canvas>
<script>
 const img = new Image();
 window.done = new Promise((res) => { img.onload = res; });
 img.src = "${uri}";
 window.run = async () => {
   await window.done;
   const c = document.getElementById('c');
   const g = c.getContext('2d');
   for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) g.drawImage(img, x*866, y*564, 866, 564);
   const d = g.getImageData(0, 0, c.width, c.height).data;
   const cols = new Float64Array(c.width), rows = new Float64Array(c.height);
   for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
     const a = d[(y*c.width + x)*4 + 3] / 255;
     cols[x] += a; rows[y] += a;
   }
   const stat = (arr, n) => {
     const v = Array.from(arr, (s) => s / n);
     const mean = v.reduce((a,b)=>a+b,0)/v.length;
     const sd = Math.sqrt(v.reduce((a,b)=>a+(b-mean)**2,0)/v.length);
     return { mean: +mean.toFixed(4), sd: +sd.toFixed(4), min: +Math.min(...v).toFixed(4), max: +Math.max(...v).toFixed(4) };
   };
   /* Отдельно смотрим окно вокруг стыка плиток: если там density скачет,
      значит стык видно. */
   const seamWin = (arr, at, n) => {
     const v = [];
     for (let i = at - 6; i <= at + 6; i++) v.push(+(arr[i]/n).toFixed(4));
     return v;
   };
   const coarse = [];
   for (let y = 0; y < c.height; y += 141) coarse.push(+(rows[y]/c.width).toFixed(4));
   return {
     imgSize: [img.naturalWidth, img.naturalHeight],
     complete: img.complete,
     cols: stat(cols, c.height), rows: stat(rows, c.width),
     nonZeroRows: Array.from(rows).filter((v) => v > 0).length,
     coarseRows: coarse,
     seamX: seamWin(cols, 866, c.height), seamY: seamWin(rows, 564, c.width)
   };
 };
</script>`;
writeFileSync('C:/tmp/tile-stats.html', html);
const { port } = await launch(9336);
const p = await newPage(port);
await p.viewport(400, 300, false, 1);
await p.goto('file:///C:/tmp/tile-stats.html');
await p.wait(600);
console.log(JSON.stringify(await p.eval('return await window.run()'), null, 1));
await p.close();
process.exit(0);
