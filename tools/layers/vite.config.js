// Runs the page that photographs the everyday suspects in layers. See tools/layers/shoot.py.
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
const here = import.meta.dirname;
export default defineConfig({ root: here, publicDir: process.env.EXTRAS, server: { port: 4180, host: '127.0.0.1', fs: { allow: [resolve(here, '../..')] } } });
