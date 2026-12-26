import { defineConfig } from 'vite';

export default defineConfig({
  // The site's own folder, so the film shares its fonts, logo and map.
  root: `${import.meta.dirname}/..`,
  server: { port: 4310, strictPort: true, hmr: false },
});
