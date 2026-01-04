import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import sitemap from 'vite-plugin-sitemap'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    sitemap({
      hostname: 'https://freelance-rate-calc.vercel.app',
      dynamicRoutes: ['/'],
      changefreq: 'monthly',
      priority: 1.0,
      lastmod: new Date().toISOString(),
      robots: [
        {
          userAgent: '*',
          allow: '/',
        },
      ],
    }),
  ],
})
