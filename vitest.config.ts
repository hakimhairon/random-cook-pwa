import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

const alias = {
  '@app': fileURLToPath(new URL('./src/app', import.meta.url)),
  '@domain': fileURLToPath(new URL('./src/domain', import.meta.url)),
  '@data': fileURLToPath(new URL('./src/data', import.meta.url)),
  '@features': fileURLToPath(new URL('./src/features', import.meta.url)),
  '@services': fileURLToPath(new URL('./src/services', import.meta.url)),
  '@components': fileURLToPath(new URL('./src/components', import.meta.url)),
  '@config': fileURLToPath(new URL('./src/config', import.meta.url)),
  '@pwa': fileURLToPath(new URL('./src/pwa', import.meta.url)),
  '@test': fileURLToPath(new URL('./src/test', import.meta.url)),
};

export default defineConfig({
  resolve: { alias },
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
  },
});
