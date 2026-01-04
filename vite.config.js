import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import sitemap from 'vite-plugin-sitemap'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    sitemap({
      hostname: 'https://danga.site',
      dynamicRoutes: ['/'],
      changefreq: 'monthly',
      priority: 1.0,
      lastmod: new Date().toISOString(),
      exclude: ['/naver4a222ff3edd2e6e682b07fa72d815d2e'],
      generateRobotsTxt: false,
    }),
  ],
})
