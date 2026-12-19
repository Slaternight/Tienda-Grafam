import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vue from '@astrojs/vue';

// React: vitrina del inicio, carrito y caja de compra.
// Vue: catálogo con filtros, buscador, guía de formatos y contacto.
export default defineConfig({
  integrations: [react(), vue()],
  server: { port: 5190 },
  // Es una maqueta para presentar: sin la barra de herramientas de Astro encima de la página.
  devToolbar: { enabled: false },
});
