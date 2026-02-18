import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': resolve(__dirname, './src') } },
  server: { port: 3002, host: true }, // host:true for local network access (POS tablets)
  build: { outDir: 'dist', sourcemap: false },
});
