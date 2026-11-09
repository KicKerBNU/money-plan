/// <reference types="vitest/config" />
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { htmlWithCanonical, PUBLIC_CANONICALS } from './src/seo/public-canonical'

const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url))
const localPreviewHosts = [
  'localhost',
  '127.0.0.1',
  '192.168.1.161',
  '192.168.2.1',
  'macbook-pro-2',
  'MacBook-Pro-2',
  'macbook-pro-2.local',
  'MacBook-Pro-2.local',
  '.local',
  '192.168.1.161.sslip.io',
  '192.168.2.1.sslip.io',
  '.sslip.io',
]

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [
    vue(),
    publicCanonicalPages(dirname),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: 'auto',
      devOptions: { enabled: false },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) =>
              url.hostname.endsWith('.googleapis.com') ||
              url.hostname.endsWith('.firebaseio.com') ||
              url.hostname.endsWith('.firebasestorage.app'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'firebase-cache',
              networkTimeoutSeconds: 10,
              expiration: { maxEntries: 200, maxAgeSeconds: 86400 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      manifest: {
        name: 'Money Plan',
        short_name: 'MoneyPlan',
        description: 'Personal finance management',
        theme_color: '#10b981',
        background_color: '#0f172a',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    allowedHosts: localPreviewHosts,
  },
  preview: {
    host: '0.0.0.0',
    allowedHosts: localPreviewHosts,
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.{test,spec}.ts'],
        },
      },
      {
        extends: true,
        plugins: [
          storybookTest({
            configDir: path.join(dirname, '.storybook'),
          }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [
              {
                browser: 'chromium',
              },
            ],
          },
        },
      },
    ],
  },
})

/** Writes /login, /faq, and /privacy HTML so each URL's canonical is itself. */
function publicCanonicalPages(root: string): Plugin {
  return {
    name: 'public-canonical-pages',
    apply: 'build',
    closeBundle() {
      const dist = path.join(root, 'dist')
      const html = readFileSync(path.join(dist, 'index.html'), 'utf8')
      for (const page of PUBLIC_CANONICALS) {
        const dir = path.join(dist, page.path.slice(1))
        mkdirSync(dir, { recursive: true })
        writeFileSync(path.join(dir, 'index.html'), htmlWithCanonical(html, page.url))
      }
    },
  }
}