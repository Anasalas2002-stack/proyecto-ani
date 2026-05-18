import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/proyecto-ani/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Proyecto Ani',
        short_name: 'Proyecto Ani',
        description: 'Tu app de productividad personal',
        theme_color: '#4A90D9',
        background_color: '#F8F9FA',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/proyecto-ani/',
        scope: '/proyecto-ani/',
        icons: [
          { src: '/proyecto-ani/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/proyecto-ani/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
})
