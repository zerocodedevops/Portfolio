import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/proyectos/incinet/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'leaflet-svg-trusted-types',
      transform(code, id) {
        if (!/[/\\]leaflet[/\\]dist[/\\]leaflet-src(?:\.esm)?\.js$/.test(id)) return;
        // Leaflet only uses this probe for its attribution logo. Use the SVG DOM API
        // so initializing the module does not require assigning untrusted HTML.
        return code.replace("div.innerHTML = '<svg/>';", "div.appendChild(svgCreate('svg'));");
      },
    },
  ],
  resolve: { dedupe: ['react', 'react-dom'] },
});
