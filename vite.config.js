import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { createHash } from 'crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'fs'
import { join, relative, sep } from 'path'

/**
 * 目标站用 vite-plugin-pwa + Workbox 产出 sw.js：安装时预缓存全部构建产物、
 * 跳过等待、立即接管页面、清理旧缓存，且没有导航回退。这里不引入新依赖，
 * 在构建结束时按同样行为生成等价的 sw.js。
 */
function moxieServiceWorker({ outDir }) {
  return {
    name: 'moxie-service-worker',
    apply: 'build',
    closeBundle() {
      const root = resolve(__dirname, outDir)
      const files = []

      const walk = (dir) => {
        for (const entry of readdirSync(dir)) {
          const absolute = join(dir, entry)
          if (statSync(absolute).isDirectory()) {
            walk(absolute)
            continue
          }
          const name = relative(root, absolute).split(sep).join('/')
          // 与目标站一致：HTML 入口、sw.js 自身、workbox 运行时不进预缓存清单
          if (name.endsWith('.html') || name === 'sw.js' || name.startsWith('workbox-')) continue
          files.push({ url: name, revision: createHash('md5').update(readFileSync(absolute)).digest('hex') })
        }
      }
      walk(root)

      files.sort((a, b) => a.url.localeCompare(b.url))
      const manifest = JSON.stringify(files.map(({ url, revision }) => ({ url, revision })))
      const source = `const PRECACHE = 'workbox-precache-v2-' + self.registration.scope
const MANIFEST = ${manifest}
const URLS = MANIFEST.map((entry) => new URL(entry.url, self.registration.scope).href)

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PRECACHE)
      .then((cache) => cache.addAll(URLS))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('workbox-precache-v2-') && key !== PRECACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || !URLS.includes(url.href)) return
  event.respondWith(
    caches
      .open(PRECACHE)
      .then((cache) => cache.match(request))
      .then((cached) => cached || fetch(request))
  )
})
`
      writeFileSync(join(root, 'sw.js'), source)
    }
  }
}

export default defineConfig({
  plugins: [vue(), moxieServiceWorker({ outDir: 'dist' })],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 3000,
    open: false
  }
})
