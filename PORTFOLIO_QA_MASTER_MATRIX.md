# PORTFOLIO_QA_MASTER_MATRIX.md — QA de la rama Patriota

**Rama local:** `Patriota` (upstream remoto aún llamado `redesign/zero-code-devops-v2`)
**Fecha:** 2026-12-05
**Alcance:** artefacto publicado de redesign y sus 12 unidades activas. No se heredan aprobaciones de `main`; cada celda necesita evidencia propia de esta rama.

Estados: `NOT_STARTED` | `IN_PROGRESS` | `PASS` | `FAIL` | `BLOCKED` | `NEEDS_MANUAL_VALIDATION`.

| # | Sector QA | Portfolio | J.Barranco | NeighNetZ | ZeroDelay | Analytics | Crypto | ZeroVanity | Zero Chaos | ZeroShop | ZeroPlague | ZeroAtelier | ZeroRisk |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 01 | Static Analysis | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 02 | Unit Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 03 | Component Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 04 | Integration Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 05 | Contract Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 06 | API / Services Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 07 | System Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 08 | E2E Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 09 | Acceptance Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 10 | Performance Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 11 | Security Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 12 | Accessibility Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 13 | Compatibility Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 14 | Visual Regression | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 15 | Usability / UX | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 16 | Reliability / Resilience | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 17 | Data Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 18 | Deployment / Config | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 19 | Regression Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 20 | Exploratory / Manual | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |

**Progreso estricto:** 1/20 sectores aprobados (5%). El 100% requiere las 12 celdas `PASS` en los 20 sectores. Un build o una prueba aislada no aprueba un sector.

## Evidencia registrada — 2026-12-05

- Build completo del monorepo: PASS (7/7 tareas Turbo; artefactos copiados y hashes CSP sincronizados en 36 HTML y 14 HTML de Zero Chaos).
- Unit Testing: PASS en 12/12 unidades, 710/710 pruebas en ejecuciones frescas por suite, sin cache de Turbo.
  - Portfolio 152; J.Barranco 85; NeighNetZ 255; ZeroDelay 15; Analytics 25; Crypto 40; ZeroVanity 28; Zero Chaos 28; ZeroShop 11; ZeroPlague 52; ZeroAtelier 15; ZeroRisk 4.
- Para ejecutar Analytics, ZeroVanity, ZeroAtelier y ZeroRisk se usaron sus runners/configuraciones directos, ya que no están conectados a `turbo run test`.
- Se repararon expectativas obsoletas de consentimiento/contacto y nombres/rutas de galería en pruebas de Portfolio. Se aplicó la preferencia de movimiento reducido en las animaciones de las tarjetas de proceso y servicio.
- Type-check de Portfolio y `npm run lint` terminaron correctamente. El análisis estático global aún no se cierra: hay unidades sin un lint configurado y se verificará su fuente/artefacto individualmente.
- El intento de correr Turbo global en paralelo produjo timeouts de 5 s; las suites se repitieron individualmente. Portfolio 152/152 y las otras once unidades pasan en su ejecución aislada.
