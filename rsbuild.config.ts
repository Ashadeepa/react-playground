import { defineConfig } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'
import { pluginTailwindcss } from '@rsbuild/plugin-tailwindcss'

export default defineConfig({
  plugins: [pluginReact(), pluginTailwindcss()],
  server: {
    port: 3000,
    compress: false,
    proxy: {
      '/threads': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        // Disable proxy response buffering for SSE streaming
        proxyTimeout: 0,
        timeout: 0,
        configure: (proxy) => {
          proxy.on('proxyRes', (proxyRes) => {
            // Ensure no compression/buffering on event-stream responses
            if (proxyRes.headers['content-type']?.includes('text/event-stream')) {
              proxyRes.headers['cache-control'] = 'no-cache'
              proxyRes.headers['x-accel-buffering'] = 'no'
            }
          })
        },
      },
      '/models': { target: 'http://localhost:3001', changeOrigin: true },
      '/health': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
  html: {
    template: './src/index.html',
    title: 'Chat',
  },
  source: {
    entry: { index: './src/index.tsx' },
  },
})
