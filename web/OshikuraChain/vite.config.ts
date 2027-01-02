import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
const webRoot = fileURLToPath(new URL('.', import.meta.url))
const projectRoot = resolve(webRoot, '../../..')
export default defineConfig({
  root: webRoot,
  base: './',
  plugins: [vue()],
  resolve: { alias: { '@': resolve(projectRoot, 'src'), '@product': resolve(projectRoot, 'products/src') } },
  publicDir: false,
  build: { outDir: resolve(projectRoot, 'dist/web-oshikura-chain'), emptyOutDir: true },
})
