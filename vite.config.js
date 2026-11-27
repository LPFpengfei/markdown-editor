import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // 目标站所有静态资源使用相对路径，保证部署在任意子路径下都能加载。
  base: './',
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      // index.html 已按目标站手动挂载 registerSW.js，插件不得重复注入。
      injectRegister: false,
      // manifest 由 public/manifest.webmanifest 原样提供，禁止插件覆盖。
      manifest: false,
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        navigateFallback: null,
        // 目标站不预缓存 index.html，也没有导航回退。
        globPatterns: ['**/*.{js,css,woff,woff2,png,webmanifest}'],
        globIgnores: ['**/index.html']
      }
    })
  ],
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
