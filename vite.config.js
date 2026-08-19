import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* base берётся из окружения: workflow GitHub Pages выставляет
   BASE_PATH=/er-shkoff/ (подкаталог https://<логин>.github.io/er-shkoff/).
   По умолчанию '/' — чтобы локальная сборка и свой домен работали как есть. */
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: false
  }
});
