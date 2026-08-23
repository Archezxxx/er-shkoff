import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = dirname(fileURLToPath(import.meta.url));

/* base берётся из окружения: workflow GitHub Pages выставляет
   BASE_PATH=/er-shkoff/ (подкаталог https://<логин>.github.io/er-shkoff/).
   По умолчанию '/' — чтобы локальная сборка и свой домен работали как есть. */
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [react()],
  /* Пункт 15: вторая точка входа, чтобы адрес /error/ был настоящей страницей, а
     не редиректом. Vite соберёт dist/error/index.html с теми же хешированными
     ассетами, а App по пути в адресной строке сразу покажет экран 404. */
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        error: resolve(__dirname, 'error/index.html')
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: false
  }
});
