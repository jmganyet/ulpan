/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { svelteTesting } from '@testing-library/svelte/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: process.env.BASE ?? '/',
  // Que funcioni també en mòbils amb un navegador de fa uns anys (iPhone amb iOS 14).
  build: { target: ['es2019', 'safari14', 'chrome87'] },
  plugins: [
    svelte(),
    // Proves: Svelte en mode navegador i neteja automàtica del DOM entre proves
    process.env.VITEST ? svelteTesting() : null,
    VitePWA({
      registerType: 'autoUpdate',
      // L'àudio (milers de fitxers petits) no es precarrega: es desa a mesura que es fa servir.
      includeAssets: ['contingut/*.json', 'fonts/*', 'imatges/*', 'icona.svg', 'apple-touch-icon.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html}', 'contingut/*.json', 'fonts/*', 'imatges/*'],
        globIgnores: ['audio/**', 'podcasts/**'],
        runtimeCaching: [
          {
            // El pòdcast (un fitxer gran que l'<audio> demana a trossos, amb Range) va directe a la xarxa.
            urlPattern: ({ url }) => url.pathname.endsWith('.m4a') && !url.pathname.includes('/podcasts/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'ulpan-audio',
              expiration: { maxEntries: 3000 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
      manifest: {
        name: 'Bereixit',
        short_name: 'Bereixit',
        lang: 'ca',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#f2f2f7',
        background_color: '#f2f2f7',
        icons: [
          { src: 'icona-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icona-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icona-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: false,
  },
})
