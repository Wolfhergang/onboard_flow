/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // 8081 is an origin the platform API's CORS allows (the OT360 app's dev port).
  server: { port: 8081, strictPort: true },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
