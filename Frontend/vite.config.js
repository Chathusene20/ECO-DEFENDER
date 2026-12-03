
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/fish-images': {
        target: 'https://www.sanfoh.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) =>
          path.replace(/^\/fish-images/, '')
      }
    }
  }
});
