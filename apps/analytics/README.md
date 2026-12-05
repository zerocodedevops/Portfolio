# Analytics Dashboard

Dashboard analítico integrado en el portfolio de ZeroCode. Este directorio es un módulo React, no una aplicación Vite independiente: sus rutas se montan desde el router del portfolio y `apps/analytics` no declara un `index.html`, un `main.tsx` ni un script `dev`/`build` propios.

## Desarrollo

Desde la raíz del monorepo, inicia el portfolio:

```bash
npm run dev:portfolio
```

La ruta pública `/proyectos/analytics/**` está configurada actualmente para redirigir a `/`; por ello, el dashboard se puede montar mediante el harness de pruebas, pero no se presenta como ruta pública activa.

## Comprobaciones de este módulo

Desde la raíz del monorepo:

```bash
npm exec -- tsc --noEmit -p apps/analytics/tsconfig.json
npm exec -- vitest run --config apps/analytics/vitest.config.ts
```

El proyecto consume las dependencias del workspace raíz. No ofrece actualmente scripts propios de lint, build o dev.
