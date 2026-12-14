import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Keep API traffic on the website's origin, including through Cloudflare Tunnel.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const allowedHosts = (env.VITAGUARD_TUNNEL_HOSTS || '')
    .split(',')
    .map((host) => host.trim())
    .filter(Boolean);
  const proxy = {
    '/api': {
      target: env.VITAGUARD_API_TARGET || 'http://127.0.0.1:8000',
      changeOrigin: true,
    },
  };

  return {
    plugins: [react()],
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      allowedHosts,
      proxy,
    },
    preview: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      allowedHosts,
      proxy,
    },
  };
});
