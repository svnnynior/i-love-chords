import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [react(), cloudflare()],
  server: {
    host: true,
    port: 5180,
    // If 5180 is taken, vite will try 5181, 5182, etc.
    strictPort: false,
  },
})