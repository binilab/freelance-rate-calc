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
      robots: [
        {
          userAgent: '*',
          allow: '/',
        },
        {
          userAgent: 'Googlebot',
          allow: '/',
        },
        {
          userAgent: 'Bingbot',
          allow: '/',
        },
        {
          userAgent: 'Yeti',
          allow: '/',
        },
      ],
      robotsTxtOptions: {
        additionalSitemaps: [],
        additionalLines: [
          '#DaumWebMasterTool:875cbc30a1b8ff25351c97c5463b6193d0f6da8fa8733755baead3f927382783:NVBkTlJ/0DUwqT8tgbN5sQ=='
        ]
      }
    }),
  ],
})
