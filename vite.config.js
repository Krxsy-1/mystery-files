import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

// The interface loads first. Three.js, the office and later the scenes arrive in their own files.
export default defineConfig({ base: './', plugins: [react(), tailwind()], build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 900 } });
