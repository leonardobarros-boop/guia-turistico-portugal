import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O proxy permite ao frontend chamar /api/... e enviar o pedido
// para a API Express que corre na porta 3001.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
});
