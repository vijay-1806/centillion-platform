import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 550,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules\/(react|react-dom|scheduler)/ },
            { name: 'vendor-motion', test: /node_modules\/(framer-motion|motion-dom|motion-utils)/ },
            { name: 'vendor-gsap', test: /node_modules\/(gsap|lenis)/ },
            { name: 'vendor-three', test: /node_modules\/three/ },
          ],
        },
      },
    },
  },
});
