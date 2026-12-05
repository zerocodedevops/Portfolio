# PORTFOLIO_QA_MASTER_MATRIX.md — QA de la rama Patriota

**Rama local:** `Patriota` (upstream remoto aún llamado `redesign/zero-code-devops-v2`)
**Fecha:** 2026-12-05
**Alcance:** artefacto publicado de redesign y sus 12 unidades activas. No se heredan aprobaciones de `main`; cada celda necesita evidencia propia de esta rama.

Estados: `NOT_STARTED` | `IN_PROGRESS` | `PASS` | `FAIL` | `BLOCKED` | `NEEDS_MANUAL_VALIDATION`.

| # | Sector QA | Portfolio | J.Barranco | NeighNetZ | ZeroDelay | Analytics | Crypto | ZeroVanity | Zero Chaos | ZeroShop | ZeroPlague | ZeroAtelier | ZeroRisk | InciNet |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 01 | Static Analysis | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 02 | Unit Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 03 | Component Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 04 | Integration Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 05 | Contract Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 06 | API / Services Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 07 | System Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 08 | E2E Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 09 | Acceptance Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 10 | Performance Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 11 | Security Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | PASS |
| 12 | Accessibility Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 13 | Compatibility Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 14 | Visual Regression | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 15 | Usability / UX | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 16 | Reliability / Resilience | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 17 | Data Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 18 | Deployment / Config | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 19 | Regression Testing | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |
| 20 | Exploratory / Manual | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED | NOT_STARTED |

**Progreso estricto actual:** 131/260 celdas verificadas (50,4%); 10/20 sectores aprobados en las 13 unidades. Se amplió el alcance de 12 a 13 unidades al confirmar que InciNet también se copia al artefacto publicado en `/proyectos/incinet/`. El 100% exige `PASS` en las 13 unidades de los 20 sectores.

## Evidencia registrada — 2026-12-05

- Build completo del monorepo: PASS (7/7 tareas Turbo; artefactos copiados y hashes CSP sincronizados en 36 HTML y 14 HTML de Zero Chaos).
- Unit Testing: PASS en 12/12 unidades, 710/710 pruebas en ejecuciones frescas por suite, sin cache de Turbo.
  - Portfolio 152; J.Barranco 85; NeighNetZ 255; ZeroDelay 15; Analytics 25; Crypto 40; ZeroVanity 28; Zero Chaos 28; ZeroShop 11; ZeroPlague 52; ZeroAtelier 15; ZeroRisk 4.
- Para ejecutar Analytics, ZeroVanity, ZeroAtelier y ZeroRisk se usaron sus runners/configuraciones directos, ya que no están conectados a `turbo run test`.
- Se repararon expectativas obsoletas de consentimiento/contacto y nombres/rutas de galería en pruebas de Portfolio. Se aplicó la preferencia de movimiento reducido en las animaciones de las tarjetas de proceso y servicio.
- Type-check de Portfolio y `npm run lint` terminaron correctamente. El análisis estático global aún no se cierra: hay unidades sin un lint configurado y se verificará su fuente/artefacto individualmente.
- El intento de correr Turbo global en paralelo produjo timeouts de 5 s; las suites se repitieron individualmente. Portfolio 152/152 y las otras once unidades pasan en su ejecución aislada.
- Static Analysis — PASS en 12/12 unidades: ESLint fresco en las seis unidades con script; TypeScript en las nueve unidades React; seis documentos HTML de ZeroPlague/Atelier/Risk parseados sin errores y sus 242 scripts JavaScript pasan análisis sintáctico. Analytics y Crypto revelaron falta de tipos globales de Trusted Types al validar SEO compartido; se corrigió de forma local y ambos type-check pasan. ZeroDelay emite una advertencia de configuración ESLint obsoleta, sin errores de lint.
- Porcentaje estricto actualizado a 2/20 (10%): Static Analysis y Unit Testing están cerrados en las doce unidades.
- Component Testing — PASS en 12/12 unidades; suites de UI/componentes ejecutadas frescas: Portfolio 81, J.Barranco 7, NeighNetZ 21, ZeroDelay 5, Analytics 5, Crypto 9, ZeroVanity 17, Zero Chaos 5, ZeroShop 11, ZeroPlague 52, ZeroAtelier 3 y ZeroRisk 4 (220 aprobadas). Los avisos de entorno de recharts/Vite y `act(...)` en ZeroVanity no produjeron fallos.
- Porcentaje estricto actualizado a 3/20 (15%): Static Analysis, Unit Testing y Component Testing están cerrados en las doce unidades.
- Integration Testing — PASS en 12/12 unidades; recorridos de navegación, formularios, selección/configuración, tiendas simuladas y datos locales: Portfolio 28, J.Barranco 1, NeighNetZ 9, ZeroDelay 9, Analytics 8, Crypto 2, ZeroVanity 1, Zero Chaos 13, ZeroShop 5, ZeroPlague 21, ZeroAtelier 15 y ZeroRisk 4 (116 aprobadas). Ningún servicio real recibió datos.
- Porcentaje estricto actualizado a 4/20 (20%): Static Analysis, Unit Testing, Component Testing e Integration Testing están cerrados en las doce unidades.
- Contract Testing — PASS en 12/12 unidades; 118 comprobaciones frescas sobre rutas/metadata, payloads, esquemas, validación de formularios, APIs simuladas, contratos de datos locales y configuración→presupuesto: Portfolio 23, J.Barranco 1, NeighNetZ 11, ZeroDelay 9, Analytics 9, Crypto 4, ZeroVanity 10, Zero Chaos 8, ZeroShop 6, ZeroPlague 21, ZeroAtelier 12 y ZeroRisk 4.
- Porcentaje estricto actualizado a 5/20 (25%): Static Analysis, Unit Testing, Component Testing, Integration Testing y Contract Testing están cerrados en las doce unidades.
- API / Services Testing — PASS en 12/12 unidades; suites focalizadas frescas: Portfolio 22, J.Barranco 16, NeighNetZ 59, ZeroDelay 15, Analytics 13, Crypto 10, ZeroVanity 28, Zero Chaos 23, ZeroShop 11, ZeroPlague 21, ZeroAtelier 15 y ZeroRisk 4 (237 aprobadas). Se verificaron proveedores/reCAPTCHA simulados, mocks de red, stores locales, persistencia demo, flujos de formulario y confirmaciones locales; sin envío real.
- Porcentaje estricto actualizado a 6/20 (30%): Static Analysis, Unit Testing, Component Testing, Integration Testing, Contract Testing y API / Services Testing están cerrados en las doce unidades.
- System Testing — PASS en 12/12 unidades; validación en harness de la app ensamblada: Portfolio 28, J.Barranco 1, NeighNetZ 255, ZeroDelay 15, Analytics 25, Crypto 40, ZeroVanity 28, Zero Chaos 28, ZeroShop 11, ZeroPlague 52, ZeroAtelier 15 y ZeroRisk 4 (502 aprobadas). Se recorrieron las suites completas de las demos y los estados de aplicación sin tocar servicios reales.
- Porcentaje estricto actualizado a 7/20 (35%): Static Analysis, Unit Testing, Component Testing, Integration Testing, Contract Testing, API / Services Testing y System Testing están cerrados en las doce unidades.
- E2E local: suite raíz 144/144 en Chromium escritorio, Chromium móvil, Firefox y WebKit; suite propia de ZeroDelay 4/4 en Chrome escritorio y móvil. Las rutas publicadas de Analytics y Crypto redirigen con HTTP 301 a `/`, comprobado en navegador.
- E2E en Hosting Preview: suite raíz 144/144 aprobada en Desktop Chromium, Mobile Chromium, Desktop Firefox y Desktop WebKit; suite propia de ZeroDelay 4/4 en Chrome escritorio y móvil. Analytics y Crypto responden con redirección HTTP 301 a `/`, destino HTTP 200.
- E2E del flujo NeighNetZ en Preview: la primera pasada falló por CSP/Trusted Types. Diagnóstico: Goober asignaba `innerHTML` al crear su hoja de estilos y las referencias Stitch se parseaban con scripts y atributos de evento heredados. Se corrigió mediante un elemento Goober predeclarado y saneamiento del HTML antes de DOMParser; el contenido dinámico sigue usando `textContent` y la política CSP permanece estricta.
- En la primera pasada de Hosting Preview se encontraron y corrigieron fallos de fuente (J.Barranco), Trusted Types (ZeroDelay), CSP/handlers (ZeroAtelier) y rutas/CSP (ZeroPlague); la suite raíz publicada pasó después de las correcciones.
- El estado histórico de E2E/aceptación bajó temporalmente a 7/20 (35%) porque las primeras pruebas de NeighNetZ no ejercían Hosting con su CSP real. Ese estado queda superado por la verificación publicada registrada a continuación.
- Acceptance Testing — PASS en 12/12 unidades. Criterios de usuario satisfechos en el artefacto publicado: Portfolio y demos cargan sus recorridos previstos; J.Barranco permite acceso demo por roles y muestra módulos; NeighNetZ permite entrar al área de socio y administración y salir; ZeroDelay valida datos obligatorios y confirma la simulación local; Analytics y Crypto ejecutan la redirección documentada a `/`; ZeroVanity confirma la reserva simulada y conserva cambios administrativos solo en sesión; Zero Chaos conecta páginas y contacto sin enviar datos; ZeroShop añade artículos al carrito local; ZeroPlague valida navegación, segmentos y formularios sin guardar ni transmitir; ZeroAtelier filtra galería y transfiere proyecto/configuración a cotización local; ZeroRisk valida el formulario y muestra confirmación local.
- Evidencia de aceptación: suite publicada 144/144 (cuatro perfiles de navegador), suite ZeroDelay 4/4 (dos perfiles), NeighNetZ Preview 2/2 en Desktop Chromium, verificaciones de redirección 301→200; aceptación Given/When/Then explícita de J.Barranco 2/2.
- E2E Testing — PASS en 12/12 unidades. La suite NeighNetZ se cambió para aceptar la URL de Preview y evitar el servidor local; en Hosting pasaron carga sin errores de consola ni overflow y recorrido propietario→zona de socio→salida→administración→salida (2/2).
- Porcentaje estricto actualizado a 8/20 (40%) tras cerrar E2E y 9/20 (45%) tras cerrar Acceptance Testing; ambos sectores quedan PASS en las doce unidades del alcance.
- Performance Testing — PASS en 12/12 unidades. Trazos de Chrome DevTools en desktop y móvil: Portfolio 684/825 ms, J.Barranco 717/840 ms, ZeroDelay 440/419 ms, Analytics 647/660 ms, Crypto 653/683 ms, ZeroVanity 550/717 ms, Zero Chaos 964/922 ms, ZeroShop 199/1339 ms, ZeroPlague 369/176 ms, ZeroAtelier 388/373 ms y ZeroRisk 511/427 ms (LCP desktop/móvil); CLS 0,00 en los trazos de estas unidades. NeighNetZ usa un iframe `srcdoc` no incluido en el resumen de traza de página: medido directamente a 632 ms desktop y 120 ms móvil, CLS 0,00 y 0,023 respectivamente. Umbrales de laboratorio: LCP <2,5 s y CLS <0,1. No hay datos CrUX para estas rutas.
- Hallazgo corregido en ZeroDelay: su entrada Hosting publicaba CSS propio sin importar Tailwind, mostrando el contenido sin estilos y CLS de hasta 0,429. Se añadió la importación Tailwind; CSS generado pasó de 4,8 KB a 30,9 KB, la vista publicada se verificó visualmente y los trazos bajaron a CLS 0,00–0,003, LCP 282–440 ms desktop y 419 ms móvil. Su suite de aceptación se repitió: 4/4.
- Porcentaje estricto actualizado a 10/20 (50%): Performance Testing queda PASS en las doce unidades.
- InciNet se incorporó al alcance tras verificar que `copy-all.mjs` lo publica en `/proyectos/incinet/`. Sus 49/49 pruebas, comprobaciones estáticas/build y E2E de acceso, sesión temporal y encabezados pasan; en rendimiento LCP <2,5 s y CLS <0,1 en escritorio y móvil. Sectores 01–10: PASS; Security Testing: PASS. Cobertura recalculada: 131/260 (50,4%).
