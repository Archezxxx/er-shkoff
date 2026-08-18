import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* base — подкаталог GitHub Pages (https://<логин>.github.io/er-shkoff/).
   Для своего домена или локальной сборки: BASE_PATH=/ npm run build */
const base = process.env.BASE_PATH ?? '/er-shkoff/';

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: false
  }
});
