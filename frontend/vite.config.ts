import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Pin to IPv4 loopback and an uncontested port: Docker/WSL port relays on
    // dev machines can hold 5173/8000 wildcard sockets and silently answer for
    // a different app while ours is still booting. strictPort makes a taken
    // port a loud failure instead of a silent bump to the next port.
    host: '127.0.0.1',
    port: 5175,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/demo-audio': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
})
