import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/graveyard-habits/',
  plugins: [react()],
  test: {
    environment: 'node',
  },
})
