import { defineConfig } from 'vite';

export default defineConfig({
  // Required for the project site URL: /game-viper/
  base: '/game-viper/',
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
