import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';   // plugin de Tailwind v4 para Vite

// Todo lo que React pida a /api/... lo reenvía al backend Spring Boot.
// Se usa tanto en `npm run dev` como en `npm run preview`.
const apiProxy = {
  '/api': {
    // 127.0.0.1 y no "localhost": en Windows "localhost" a veces apunta a IPv6 (::1)
    target: 'http://127.0.0.1:8081',
    changeOrigin: true,
    // El backend ya expone las rutas con /api, así que no se reescribe nada
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),         // soporte para React (JSX, recarga en caliente)
    tailwindcss(),   // procesa las clases de Tailwind
  ],
  server: {
    port: 5173,          // puerto de la app
    strictPort: true,    // si el puerto está ocupado, avisa en vez de cambiarlo solo
    proxy: apiProxy,
  },
  // Permite probar el build de producción sin backend publicado:
  //   npm run build && npm run preview
  preview: {
    port: 4173,
    strictPort: true,
    proxy: apiProxy,
  },
});
