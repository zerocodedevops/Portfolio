# Matriz Maestra de Trazabilidad QA — `apps/jbarranco-demo/`

| ID | Sector | Técnica / Modalidad | Archivo / Protocolo | Estado |
| :--- | :--- | :--- | :--- | :--- |
| QA-01-001 | 1. Static Analysis | Type checking (`tsc --noEmit`) | `package.json` (`test:static`) | Superado |
| QA-02-001 | 2. Unit Testing | Boundary, Equivalence, Combinatorial | `tests/unit/propertyAndCombinatorial.test.ts` | Superado |
| QA-02-002 | 2. Unit Testing | Auth, Engine, Store CRUD | `src/demo/__tests__/*.test.ts` | Superado |
| QA-03-001 | 3. Component Testing | Login 3D, DemoHeaderToolbar, SubHeaders | `tests/components/*.test.tsx` | Superado |
| QA-04-001 | 4. Integration Testing | Sync Empleado <-> Admin | `tests/integration/materialRequestSync.test.ts` | Superado |
| QA-05-001 | 5. Contract Testing | Firestore API & Sentinels | `tests/contracts/demoStoreContract.test.ts` | Superado |
| QA-06-001 | 6. Services Testing | In-Memory Services (No HTTP backend) | `tests/integration/materialRequestSync.test.ts` | Superado |
| QA-07-001 | 7. System Testing | Flujo completo multi-rol | `tests/system/fullSystemFlow.test.ts` | Superado |
| QA-08-001 | 8. E2E Testing | 26 módulos, Login 3D, Reset | `tests/e2e/jbarranco-demo.spec.ts` | Superado |
| QA-09-001 | 9. Acceptance Testing | Given/When/Then criterios demo | `tests/acceptance/acceptanceCriteria.test.ts` | Superado |
| QA-10-001 | 10. Performance | Seed <250ms, 200 inserts <500ms | `tests/performance/demoPerformance.test.ts` | Superado |
| QA-11-001 | 11. Security | SAST, Secrets, XSS, RBAC | `tests/security/*.test.ts` | Superado |
| QA-12-001 | 12. Accessibility | Automated RTL + Manual NVDA/Keyboard | `tests/accessibility/a11yChecks.test.tsx` + `MANUAL_A11Y_PROTOCOL.md` | Parcial (Auto Superado / Manual Pendiente) |
| QA-13-001 | 13. Compatibility | Desktop & Mobile Chromium | `playwright.config.ts` | Superado (Emulado; físicos pendientes) |
| QA-14-001 | 14. Visual Regression | Full-page screenshots Login & Client | `tests/e2e/visual-regression.spec.ts` | Superado |
| QA-15-001 | 15. Usability / UX | Protocolo de tareas humanas | `tests/ux/USABILITY_PROTOCOL.md` | Pendiente de evaluación humana |
| QA-16-001 | 16. Reliability | Transaction rollback & fault injection | `tests/reliability/resilience.test.ts` | Superado |
| QA-17-001 | 17. Data Testing | Timestamps, Auto-IDs, Batches, Snapshots | `tests/data/dataIntegrity.test.ts` | Superado |
| QA-18-001 | 18. Deployment/Config | Vite base, Tailwind v4 source | `tests/deployment/buildConfig.test.ts` | Superado |
| QA-19-001 | 19. Regression | Orquestador `test:regression` + `test:e2e` | `package.json` | Superado |
| QA-20-001 | 20. Exploratory | Checklist exploratorio por rol | `tests/exploratory/EXPLORATORY_CHECKLIST.md` | Pendiente de evaluación humana |
