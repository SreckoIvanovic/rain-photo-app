import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // the API accepts requests only from http://localhost:3000 by default (CORS_ORIGINS)
  server: { port: 3000, strictPort: true }
});
