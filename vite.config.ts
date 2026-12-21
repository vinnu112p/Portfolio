import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { portraitSizes, portraitSrcSet } from './src/lib/portraits'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'preload-portrait',
      transformIndexHtml() {
        return [{
          tag: 'link',
          attrs: {
            rel: 'preload', as: 'image', fetchpriority: 'high',
            imagesrcset: portraitSrcSet.dark, imagesizes: portraitSizes,
          },
          injectTo: 'head',
        }]
      },
    },
  ],
})
