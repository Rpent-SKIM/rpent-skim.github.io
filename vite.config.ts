import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [{
    name: 'skim-content-dev',
    apply: 'serve',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html
          .replace(/<link rel="stylesheet" href="\.\/site-content\/content\.css(?:\?[^"]*)?">/, '')
          // Keep the production cache key off Vite's live source modules.
          .replace(/\.\/site-content\/content\.js(?:\?[^"]*)?/, '/src/main.ts');
      },
    },
  }],
  build: {
    // The repository is served as static files, including the original intro and its prototypes.
    outDir: 'site-content',
    lib: {
      entry: 'src/main.ts',
      formats: ['es'],
      fileName: 'content',
      cssFileName: 'content',
    },
  },
});
