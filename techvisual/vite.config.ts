/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { isProductionBuild, siteUrl } from './scripts/site-url.mjs';

export default defineConfig({
  plugins: [react()],
  // Match Pages even for requests started before the HTML meta tag, such
  // as Vite's dev client and resource preloads on a shared search link.
  server: { headers: { 'Referrer-Policy': 'strict-origin' } },
  preview: { headers: { 'Referrer-Policy': 'strict-origin' } },
  define: {
    __SITE_URL__: JSON.stringify(siteUrl()),
    __PRODUCTION_BUILD__: isProductionBuild(),
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    manifest: true,
    // The lab page provides reset feedback for its lazy simulations. Keep
    // that shared context out of the route chunk so the page retains its
    // own manifest entry for prerendering and module preloads.
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks: {
          'lab-reset': ['src/sims/shared/LabResetControls.tsx'],
          // The optional interpreter also renders traces. Keep that dependency
          // out of the course entry so the page retains its own preload.
          'code-playback': ['src/programming/Playback.tsx', 'src/programming/TraceView.tsx'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
