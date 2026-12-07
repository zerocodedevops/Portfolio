import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import sirv from 'sirv';
import { defineConfig, type Plugin, type ViteDevServer } from 'vite';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const requireFromPortfolio = createRequire(import.meta.url);
const requireFromRouterDom = createRequire(requireFromPortfolio.resolve('react-router-dom'));
const portfolioRouter = requireFromRouterDom.resolve('react-router');

function serveIncinetDemo(): Plugin {
  const prefix = '/proyectos/incinet';
  const serve = sirv(path.resolve(dirname, '../incinet-demo/dist'), { dev: true });

  const configure = ({ middlewares }: Pick<ViteDevServer, 'middlewares'>) => {
    middlewares.use((req, res, next) => {
      const url = new URL(req.url ?? '/', 'http://localhost');
      if (url.pathname !== prefix && !url.pathname.startsWith(prefix + '/')) {
        return next();
      }

      if (url.pathname === prefix) {
        res.writeHead(308, { Location: prefix + '/' + url.search });
        return res.end();
      }

      const asset = url.pathname.slice(prefix.length);
      req.url = (asset === '/' ? '/index.html' : asset) + url.search;
      return serve(req, res, () => {
        res.writeHead(asset === '/' ? 503 : 404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(asset === '/' ? 'La demo de InciNet requiere una compilación local.' : 'Archivo de InciNet no encontrado.');
      });
    });
  };

  return {
    name: 'serve-incinet-demo',
    configureServer: configure,
    configurePreviewServer: configure,
  };
}

function serveStaticAppsPlugin(): Plugin {
  return {
    name: 'serve-static-apps',
    configureServer(server) {
      const appsDir = path.resolve(dirname, '..');
      const servePlague = sirv(path.join(appsDir, 'zeroplague'), { dev: true, single: false });
      const serveAtelier = sirv(path.join(appsDir, 'zeroatelier'), { dev: true, single: false });
      const serveRisk = sirv(path.join(appsDir, 'zerorisk'), { dev: true, single: false });
      const serveNeighnet = sirv(path.join(appsDir, 'NeghNetZ/dist'), { dev: true, single: true });
      const serveJBarrancoDemo = sirv(path.join(appsDir, 'jbarranco-demo/dist'), { dev: true, single: true });
      const standalonePages = [
        { prefix: '/proyectos/zeroatelier', serve: serveAtelier },
        { prefix: '/proyectos/zerorisk', serve: serveRisk },
      ];

      server.middlewares.use((req, res, next) => {
        const url = req.url || '';
        if (url.startsWith('/proyectos/jbarranco')) {
          req.url = url.replace(/^\/proyectos\/jbarranco/, '') || '/';
          return serveJBarrancoDemo(req, res, next);
        }
        if (url.startsWith('/proyectos/neighnet')) {
          req.url = url.replace(/^\/proyectos\/neighnet/, '') || '/';
          return serveNeighnet(req, res, next);
        }
        if (url.startsWith('/proyectos/zeroplague')) {
          req.url = url.replace(/^\/proyectos\/zeroplague/, '') || '/';
          return servePlague(req, res, next);
        }
        const { pathname, search } = new URL(url, 'http://localhost');
        for (const { prefix, serve } of standalonePages) {
          if (pathname === prefix || pathname === `${prefix}.html` || pathname.startsWith(`${prefix}/`)) {
            const file = pathname === `${prefix}.html` ? '/index.html' : pathname.slice(prefix.length) || '/';
            req.url = file + search;
            return serve(req, res, () => {
              res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
              res.end('Archivo no encontrado.');
            });
          }
        }
        next();
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  // The shared EmailJS configuration is kept in the monorepo root .env.
  envDir: path.resolve(dirname, '../..'),
  plugins: [react(), tailwindcss(), serveIncinetDemo(), serveStaticAppsPlugin()],
  optimizeDeps: {
    include: ['react-router', 'react-router-dom'],
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/zerodelay': {
        target: 'http://localhost:5174',
        changeOrigin: true,
      },
      '/reformas': {
        target: 'http://localhost:5176',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    dedupe: ['react-router-dom'],
    alias: [
      { find: /^react-router$/, replacement: portfolioRouter },
      { find: '@', replacement: path.resolve(dirname, './src') },
      { find: '@zerovanity', replacement: path.resolve(dirname, '../zerovanity/src') },
      { find: '@zeroshop', replacement: path.resolve(dirname, '../zeroshop/src') },
      { find: '@crypto', replacement: path.resolve(dirname, '../crypto') },
      { find: '@analytics', replacement: path.resolve(dirname, '../analytics') },
      { find: '@zerodelay', replacement: path.resolve(dirname, '../zerodelay/src') },
      { find: '@zero-chaos', replacement: path.resolve(dirname, '../zero-chaos') },
      { find: '@salon', replacement: path.resolve(dirname, '../zerovanity/src') },
    ],
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('react-router-dom')) {
              return 'vendor-react';
            }
            if (id.includes('framer-motion')) {
              return 'vendor-motion';
            }
            if (id.includes('lucide-react') || id.includes('react-helmet-async')) {
              return 'vendor-ui';
            }
            if (id.includes('i18next')) {
              return 'vendor-i18n';
            }
          }
        },
      },
    },
  },
});
