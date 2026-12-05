import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'ANTARANG_');

  // Sample content must never ship by accident.
  if (command === 'build' && env.ANTARANG_DEMO_CONTENT === 'true' && process.env.ANTARANG_ALLOW_DEMO_BUILD !== 'true') {
    throw new Error('ANTARANG_DEMO_CONTENT=true in a production build. Remove it, or set ANTARANG_ALLOW_DEMO_BUILD=true for a labelled demo build.');
  }

  return {
    plugins: [react()],
    // Only variables starting with ANTARANG_ are exposed to browser code.
    envPrefix: 'ANTARANG_',
    server: {
      port: 5173,
      proxy: { '/api': 'http://localhost:4000' },
    },
    preview: { port: 4173, proxy: { '/api': 'http://localhost:4000' } },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/gsap') || id.includes('node_modules/@gsap')) return 'gsap';
            if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
            return undefined;
          },
        },
      },
    },
    test: { environment: 'node', include: ['src/**/*.test.ts'] },
  };
});
