import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'ThreeCardCarousel',
      fileName: 'three-card-carousel',
    },
    rollupOptions: {
      external: ['three', 'gsap'],
      output: {
        globals: {
          three: 'THREE',
          gsap: 'gsap',
        },
      },
    },
  },
});
