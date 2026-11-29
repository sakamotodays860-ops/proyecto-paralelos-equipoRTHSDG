import { defineConfig } from 'vite';

const backendTarget = process.env.NEON_RUSH_PROXY_TARGET || 'http://127.0.0.1:4174';

const multiplayerProxy = {
  target: backendTarget,
  changeOrigin: true,
  ws: true,
  configure(proxy) {
    // A browser may close while a proxied frame is being written. Treat that
    // as a dropped client connection; http-proxy otherwise reports EPIPE.
    proxy.on('error', (error) => {
      if (error.code !== 'EPIPE' && error.code !== 'ECONNRESET') {
        console.error('WebSocket proxy error:', error);
      }
    });
  }
};

const apiProxy = {
  target: backendTarget,
  changeOrigin: true,
  secure: false
};

export default defineConfig({
  server: {
    host: 'localhost',
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': {
        ...apiProxy
      },
      '/multiplayer': {
        ...multiplayerProxy
      }
    }
  },
  preview: {
    host: 'localhost',
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': {
        ...apiProxy
      },
      '/multiplayer': {
        ...multiplayerProxy
      }
    }
  }
});
