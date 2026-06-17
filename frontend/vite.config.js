import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuracion de Vite.
// El "proxy" redirige las llamadas que empiezan con /api hacia el
// backend (que corre en el puerto 3001), para que el frontend y el
// backend se comuniquen sin problemas de CORS durante el desarrollo.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
});
