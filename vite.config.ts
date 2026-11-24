/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { svelteTesting } from '@testing-library/svelte/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Al servidor de La màquina de pensar, nginx serveix els estàtics (.js, .css, imatges, lletres) sense passar pel
// WordPress: van a una carpeta pública a part (ESTATICS, camí absolut acabat en «/»). La pàgina, el contingut i l'àudio
// passen per la porta del WordPress (BASE). Sense ESTATICS, tot va a BASE, com sempre.
const BASE = process.env.BASE ?? '/'
const ESTATICS = process.env.ESTATICS ?? ''
const ES_ESTATIC = /\.(js|css|png|svg|ttf|otf|woff2?|ico)$/
const est = (f: string) => (ESTATICS ? ESTATICS + f : f)

export default defineConfig({
  base: BASE,
  define: { 'import.meta.env.VITE_ESTATICS': JSON.stringify(ESTATICS) },
  experimental: ESTATICS
    ? { renderBuiltUrl: (nom: string) => (ES_ESTATIC.test(nom) ? ESTATICS + nom : { relative: false }) }
    : undefined,
  // Que funcioni també en mòbils amb un navegador de fa uns anys (iPhone amb iOS 14).
  build: { target: ['es2019', 'safari14', 'chrome87'] },
  plugins: [
    svelte(),
    // Proves: Svelte en mode navegador i neteja automàtica del DOM entre proves
    process.env.VITEST ? svelteTesting() : null,
    // Els enllaços estàtics d'index.html (icones, lletres, pantalles d'arrencada), a la carpeta dels estàtics.
    ESTATICS
      ? {
          name: 'estatics-a-part',
          transformIndexHtml: {
            order: 'post' as const,
            handler: (html: string) =>
              html.replace(new RegExp(`(href|src)="${BASE}((?:icona|apple-touch-icon|fonts/|arrencada/)[^"]*)"`, 'g'), (_m, a, f) => `${a}="${ESTATICS}${f}"`),
          },
        }
      : null,
    VitePWA({
      registerType: 'autoUpdate',
      // Amb ESTATICS, el registre del service worker va dins la pàgina (un registerSW.js no passaria per la porta).
      injectRegister: ESTATICS ? 'inline' : 'auto',
      // L'àudio (milers de fitxers petits) no es precarrega: es desa a mesura que es fa servir.
      includeAssets: ['contingut/*.json', 'fonts/*', 'imatges/*', 'icona.svg', 'apple-touch-icon.png'],
      workbox: {
        // El JSON del pòdcast (capítols i transcripció, uns 30 kB) va precarregat: sense connexió també cal.
        globPatterns: ['**/*.{js,css,html}', 'contingut/*.json', 'fonts/*', 'imatges/*', 'imatges/fluent/*.svg', 'podcasts/*.json'],
        globIgnores: ['audio/**', 'podcasts/*.m4a'],
        // Amb ESTATICS, el runtime de Workbox va dins el service worker (un .js a part no passaria per la porta).
        inlineWorkboxRuntime: !!ESTATICS,
        modifyURLPrefix: ESTATICS ? { 'assets/': `${ESTATICS}assets/`, 'fonts/': `${ESTATICS}fonts/`, 'imatges/': `${ESTATICS}imatges/` } : {},
        runtimeCaching: [
          {
            // L'àudio per línies: es desa a mesura que sona. El pòdcast té la seva regla, a sota.
            urlPattern: ({ url }) => url.pathname.endsWith('.m4a') && !url.pathname.includes('/podcasts/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'ulpan-audio',
              expiration: { maxEntries: 3000 },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            // El pòdcast: l'<audio> el demana a trossos (Range). Si l'episodi és baixat (src/escolta/baixada.ts),
            // la resposta sencera de la memòria cau es talla en un 206 amb el tros demanat (també a l'iPhone);
            // si no, va a la xarxa. Les respostes 206 de la xarxa no es desen (només les 200).
            urlPattern: ({ url }) => url.pathname.endsWith('.m4a') && url.pathname.includes('/podcasts/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'ulpan-podcast',
              rangeRequests: true,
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
          { src: est('icona-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: est('icona-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: est('icona-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: false,
  },
})
