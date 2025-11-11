import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // plugin the way you requested

export default defineConfig({
  plugins: [react(), tailwindcss()]
})
