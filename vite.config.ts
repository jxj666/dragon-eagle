import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages 项目页路径：https://jxj666.github.io/dragon-eagle/
  base: '/dragon-eagle/',
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    target: 'es2022',
  },
});
