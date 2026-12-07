import preact from '@preact/preset-vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Publicado em <usuario>.github.io/mercado-itens-comparativo/, não na raiz do domínio.
  base: '/mercado-itens-comparativo/',
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      // Fontes entram no cache: o app precisa abrir sem sinal dentro do mercado.
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png}', '**/*-latin-wght-*.woff2'] },
      includeAssets: ['icon.svg', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Confere Preço',
        short_name: 'Confere',
        description: 'Anote o preço da gôndola e confira no caixa.',
        lang: 'pt-BR',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#111311',
        theme_color: '#111311',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
    }),
  ],
});
