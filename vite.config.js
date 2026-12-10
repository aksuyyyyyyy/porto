import { defineConfig } from 'vite'
import { resolve } from 'node:path'

// Two pages: both must be listed, or `npm run build` leaves karya.html out of dist/.
export default defineConfig({
  build: {
    chunkSizeWarningLimit: 700, // three.js sits in its own lazily loaded chunk
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        karya: resolve(import.meta.dirname, 'karya.html')
      }
    }
  }
})
