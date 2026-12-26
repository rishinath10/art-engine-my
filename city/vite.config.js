import { fileURLToPath } from 'node:url';
// The page is opened at /city/index.html so that it can share the site's fonts.
const three = fileURLToPath(new URL('../video/node_modules/three/', import.meta.url));
export default {
  root: fileURLToPath(new URL('..', import.meta.url)),
  optimizeDeps: { noDiscovery: true, include: [] },
  resolve: { alias: [{ find: /^three\/addons\/(.*)$/, replacement: `${three}examples/jsm/$1` }, { find: /^three$/, replacement: `${three}build/three.module.js` }] },
  server: { port: 4320, strictPort: true, hmr: false },
};
