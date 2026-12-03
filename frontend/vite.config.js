import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // The backend only allows this port in its CORS policy (backend/Program.cs).
  server: { port: 5173, strictPort: true },
})
