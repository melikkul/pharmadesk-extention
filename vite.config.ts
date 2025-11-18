import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // <-- 1. Bu satırı ekleyin
import { crx } from '@crxjs/vite-plugin'
// import manifest from './manifest.json' (Manifest importunuz varsa kalsın)

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // <-- 2. Bu satırı plugins dizisine ekleyin
    // crx({ manifest }),
  ],
})