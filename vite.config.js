import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5180,
    // If 5180 is taken, vite will try 5181, 5182, etc.
    strictPort: false,
  },
})
