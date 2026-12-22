import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Адрес, по которому лежит приложение: `/` — корень домена, `/calc/` — подпапка. */
const base = `/${process.env.BASE_PATH ?? ''}/`.replace(/\/{2,}/g, '/');

/** Кладёт копию страницы в `dist/buy/`, чтобы версия покупателя открывалась на любом статическом хостинге. */
const buyerPage = (): Plugin => {
  let outDir = '';
  return {
    name: 'buyer-page',
    apply: 'build',
    configResolved: (config) => {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle: () => {
      mkdirSync(resolve(outDir, 'buy'), { recursive: true });
      copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, 'buy/index.html'));
    },
  };
};

export default defineConfig({
  base,
  plugins: [react(), buyerPage()],
});
