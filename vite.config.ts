import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const root = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // The browser sees one address (this dev server), so the session cookie's
    // SameSite=Lax is honoured. Without this, the browser treats `localhost`
    // and the API's `127.0.0.1` as different sites and drops the cookie.
    proxy: {
      '/api': { target: 'http://127.0.0.1:4000', changeOrigin: true },
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        "brighttwig": resolve(root, 'pages/brighttwig/index.html'),
        "dashboard": resolve(root, 'pages/dashboard/index.html'),
        "landing-page": resolve(root, 'pages/landing-page/index.html'),
        "log-in": resolve(root, 'pages/log-in/index.html'),
        "sign-up": resolve(root, 'pages/sign-up/index.html'),
        "privacy": resolve(root, 'pages/privacy/index.html'),
        "ops": resolve(root, 'pages/ops/index.html'),
      },
    },
  },
})
