import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://nivedhjiby-cell.github.io',
  base: '/ib-student-hub',
  vite: {
    plugins: [tailwindcss()],
  },
});
