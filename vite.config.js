import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { readFile } from 'node:fs/promises'

// `lesson.json?title` → a module exporting only the lesson title, so the map
// can show titles without bundling the (lazy-loaded) lessons.
function lessonTitles() {
  return {
    name: 'lesson-titles',
    enforce: 'pre',
    async load(id) {
      if (!id.endsWith('.json?title')) return null
      const { title } = JSON.parse(await readFile(id.slice(0, -'?title'.length), 'utf8'))
      return `export const title = ${JSON.stringify(title)}`
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [
    lessonTitles(),
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: { globPatterns: ['**/*.{js,css,html,svg,json,woff2}'] },
      manifest: {
        name: 'Lernwelten',
        short_name: 'Lernwelten',
        lang: 'de',
        description: 'Spielerisch lernen in vielen Welten',
        theme_color: '#22397a',
        background_color: '#e4dfe9',
        display: 'standalone',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
    }),
  ],
})
