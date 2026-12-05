# Crypto Live Tracker

Dashboard de cotizaciones y análisis cripto integrado en el portfolio ZeroCode. `apps/crypto` aporta rutas y componentes React; no contiene una entrada Vite independiente (`index.html`/`main.tsx`), configuración de producto ni scripts propios de `dev` o `build`.

## Desarrollo

Desde la raíz del monorepo se inicia la aplicación anfitriona:

```bash
npm run dev:portfolio
```

La ruta pública `/proyectos/crypto/**` se redirige actualmente a `/`; el módulo no se ofrece como destino público activo. El harness E2E monta el dashboard de forma aislada para validar sus interacciones sin cambiar el router de producción.

## Comprobaciones del módulo

Desde la raíz del monorepo:

```bash
npm exec -- tsc --noEmit -p apps/crypto/tsconfig.json
npm exec -- vitest run --config apps/crypto/vitest.config.ts
```

Las solicitudes a CoinGecko/WebSocket deben permanecer simuladas durante las pruebas; el módulo no requiere servicios externos para la validación local.
