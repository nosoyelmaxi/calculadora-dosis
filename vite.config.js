import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['apple-touch-icon.png'],
      workbox: {
        // Incluye las dos bases completas para poder consultarlas sin conexión tras instalar la PWA.
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest,json,txt}'],
        maximumFileSizeToCacheInBytes: 7 * 1024 * 1024
      },
      manifest: {
        name: 'Calculadora de Dosis',
        short_name: 'Calcular Dosis',
        description: 'Herramienta rápida de apoyo para cálculos clínicos',
        theme_color: '#1e63d5',
        background_color: '#e3e7ed',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ]
})