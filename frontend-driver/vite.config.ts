import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { resolve } from 'path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'BudHound Driver',
        short_name: 'BH Driver',
        description: 'BudHound delivery driver navigation app',
        theme_color: '#2a7356',
        background_color: '#1a3c2f',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        // Cache API responses for offline support
        runtimeCaching: [
          {
            urlPattern: /\/api\/v1\/driver\/deliveries/,
            handler: 'NetworkFirst',
            options: { cacheName: 'driver-deliveries', expiration: { maxAgeSeconds: 300 } },
          },
        ],
      },
    }),
  ],
  resolve: { alias: { '@': resolve(__dirname, './src') } },
  server: { port: 3004, host: true },
  build: { outDir: 'dist' },
});
