import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['sentinel.svg'],
    manifest: {
      name: 'SENTINELLE — Journal de garde', short_name: 'Sentinelle',
      description: 'Suivi privé des gardes de résidence', lang: 'fr',
      theme_color: '#0c1c31', background_color: '#f5f7fa', display: 'standalone',
      start_url: '/', icons: [{ src: '/sentinel.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
    },
    workbox: { navigateFallback: '/index.html', globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] }
  })]
});
