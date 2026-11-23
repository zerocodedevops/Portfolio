# PORTFOLIO_QA_INVENTORY.md — Inventario Global QA (Zero Code DevOps)

**Fecha:** 2026-11-23 18:38  
**Raíz autorizada del portfolio:** `c:\Users\dgper\Proyectos\ZeroCode`  
**Alcance:** Página principal del portfolio + todas las demos + todos sus módulos y funcionalidades (sin exclusiones).

## 1. Inventario Completo de Unidades

| Proyecto | Ruta | Naturaleza | Tecnología | Herramientas de testing | Estado QA | Cobertura / Evidencia verificada | Brechas / Próxima tarea |
|---|---|---|---|---|---|---|---|
| **Portfolio App** | `apps/portfolio/` | Portfolio principal | React + Vite + TS | Vitest + Playwright + ESLint + Biome + `tsc` | **En auditoría** | Ejecutando auditoría inicial (`type-check`, `lint`, `test`) | Medir cobertura V8 y revisar 20 sectores |
| **J.Barranco Demo** | `apps/jbarranco-demo/` | Demo (`/proyectos/jbarranco`) | React + Vite + TS + Tailwind + In-Memory Store | Vitest 4.1.11 + V8 + RTL + Playwright (4 motores) + Stryker | **En curso** | V8: 81.80% Stmts / 59.24% Branch / 82.38% Funcs / 82.84% Lines; Stryker: 91.23%; Playwright: 76/76 | Cerrar `demoAuth.ts`, `demoStore.ts`, `AuthContext.tsx` branches y 2 timeouts Stryker |
| **NeighNetZ Demo** | `apps/NeghNetZ/` | Demo (`/proyectos/neighnet`) | React + Vite + TS | Vitest v1.6.1 + ESLint + `tsc` | **En curso** | `tsc`: 0 err; ESLint: FAIL (19 err); Vitest: 3/3 archivos, 134/134 tests | Corregir/auditar lint, medir cobertura V8 y ampliar tests |
| **ZeroDelay** | `apps/zerodelay/` | Demo (`/zerodelay`) | React + Vite + TS | Vitest + V8 + Playwright + ESLint + `tsc` | **En auditoría** | Ejecutando auditoría inicial (`type-check`, `lint`, `test`) | Medir cobertura V8 y revisar 20 sectores |
| **Zero Chaos (Reformas)** | `apps/zero-chaos/` | Demo (`/reformas`) | React Router / SSR + TS | `typecheck`, `lint` | **En auditoría** | Ejecutando auditoría inicial (`typecheck`, `lint`) | Configurar suite de tests si aplica y revisar 20 sectores |
| **ZeroShop** | `apps/zeroshop/` | Demo | React + Vite + TS | Vitest + ESLint | **En auditoría** | Ejecutando auditoría inicial (`lint`, `test`) | Medir cobertura V8 y revisar 20 sectores |
| **ZeroPlague Demo** | `apps/zeroplague/` | Demo (`/proyectos/zeroplague`) | HTML + Tailwind (`index.html`, `servicios.html`, `empresas-y-comunidades.html`, `contacto.html`) | Ninguna configurada (`scripts: [dev, build]`) | **Pendiente** | 4 páginas HTML inspeccionadas | Auditar HTML/a11y/links/CSP |
| **ZeroAtelier Demo** | `apps/zeroatelier/` | Demo (`/proyectos/zeroatelier`) | Web estática (`index.html`) | Ninguna | **Pendiente** | `index.html` (116 KB) inspeccionado | Auditar HTML/a11y/links/CSP |
| **ZeroRisk Demo** | `apps/zerorisk/` | Demo (`/proyectos/zerorisk`) | Web estática (`index.html`) | Ninguna | **Pendiente** | `index.html` (65 KB) inspeccionado | Auditar HTML/a11y/links/CSP |
| **Zero Analytics** | `apps/analytics/` | Recurso / Demo (`zero-analytics`) | Pendiente de inspección de archivos | Ninguna en `package.json` | **Pendiente** | `scripts: [none]` | Inspeccionar contenido de `apps/analytics/` |
| **Zero Crypto** | `apps/crypto/` | Recurso / Demo (`zero-crypto`) | Pendiente de inspección de archivos | Ninguna en `package.json` | **Pendiente** | `scripts: [none]` | Inspeccionar contenido de `apps/crypto/` |
| **ZeroVanity** | `apps/zerovanity/` | Recurso / Demo | Sin `package.json` | Ninguna | **Pendiente** | Pendiente de inspección | Inspeccionar contenido de `apps/zerovanity/` |
| **ZeroPlague Backup** | `apps/zeroplagu-backup-original/` | Backup histórico de `zeroplague` | Estático | N/A (backup histórico) | **Referencia histórica** | No sustituye la auditoría de `apps/zeroplague/` | Mantener documentado como backup |

## 2. Restricciones Permanentes
- `C:\Users\dgper\Proyectos\J-Barranco` y `https://jbarrancolimpieza.com` son intocables (solo `apps/jbarranco-demo/`).
- No desplegar ni ejecutar `git push`.
- No conectar demos a servicios reales.
- No modificar lógica de negocio para maquillar métricas.
