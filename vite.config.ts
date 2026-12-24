import { defineConfig } from 'vite';
import path from 'node:path';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/',
  define: {
    __PLUS_SANDBOX__: JSON.stringify(process.env.EYOKLAMA_PLUS_TEST_PORT !== undefined)
  },
  resolve: {
    alias: {
      '@app': path.resolve(__dirname, './src/app'),
      '@features': path.resolve(__dirname, './src/features'),
      '@data': path.resolve(__dirname, './src/data'),
      '@shared': path.resolve(__dirname, './src/shared'),
      '@styles': path.resolve(__dirname, './src/styles')
    }
  },
  server: {
    port: 5173,
    host: process.env.EYOKLAMA_PLUS_TEST_PORT ? '127.0.0.1' : true,
    proxy: {
      ...(process.env.EYOKLAMA_PLUS_TEST_PORT ? {
        '^/_plus-test/(access|question|notice|notice-status)$': {
          target: `http://127.0.0.1:${Number(process.env.EYOKLAMA_PLUS_TEST_PORT)}`,
          rewrite: (p: string) => p.replace('/_plus-test/', '/plus/'),
          headers: { Authorization: 'Bearer eyoklama-sandbox' }
        }
      } : {}),
      '/_local-ai': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
        rewrite: (p: string) => p.replace(/^\/_local-ai/, ''),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.removeHeader('origin');
          });
        }
      }
    }
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html')
      },
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]'
      }
    }
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.svg', 'icon-512.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'eYoklama',
        short_name: 'eYoklama',
        description: 'Yoklama Operatör ve Raporlama Aracı',
        lang: 'tr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#000000',
        theme_color: '#000000',
        orientation: 'portrait-primary',
        icons: [
          {
            src: '/apple-touch-icon.png',
            sizes: '180x180',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icon-192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          },
          {
            src: '/icon-512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,svg,ico,png,json}'],
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            // Do NOT cache live Google API calls in service worker cache
            urlPattern: /^https:\/\/.*\.googleapis\.com\/.*/i,
            handler: 'NetworkOnly'
          }
        ]
      }
    })
  ]
});
