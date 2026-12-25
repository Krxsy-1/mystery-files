import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds to one self-contained index.html (fonts included), so it can be hosted anywhere.
export default defineConfig({
  base: './',
  plugins: [react(), tailwind(), viteSingleFile()],
  build: { assetsInlineLimit: 1e8, minify: false },
});
