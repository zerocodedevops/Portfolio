# PORTFOLIO_QA_MASTER_MATRIX.md — QA de la rama Patriota

**Rama local:** `Patriota` (upstream remoto aún llamado `redesign/zero-code-devops-v2`)
**Fecha:** 2026-12-06
**Alcance:** artefacto publicado de redesign y sus 13 unidades activas. No se heredan aprobaciones de `main`; cada celda necesita evidencia propia de esta rama.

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
| 11 | Security Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 12 | Accessibility Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 13 | Compatibility Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 14 | Visual Regression | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 15 | Usability / UX | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 16 | Reliability / Resilience | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 17 | Data Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 18 | Deployment / Config | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 19 | Regression Testing | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 20 | Exploratory / Manual | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |

**Progreso estricto del artefacto publicado:** 260/260 celdas `PASS` (100%); 20/20 sectores completos en las 13 unidades activas.

## Evidencia registrada — 2026-12-05

- Build completo del monorepo: PASS (7/7 tareas Turbo; artefactos copiados y hashes CSP sincronizados en 36 HTML y 14 HTML de Zero Chaos).
- Unit Testing: PASS en 13/13 unidades, 763/763 pruebas con las suites actualizadas de Zero Chaos, ZeroShop e InciNet; las suites se ejecutan sin cache de Turbo cuando aplica.
  - Portfolio 152; J.Barranco 85; NeighNetZ 255; ZeroDelay 15; Analytics 25; Crypto 40; ZeroVanity 28; Zero Chaos 30; ZeroShop 12; ZeroPlague 52; ZeroAtelier 15; ZeroRisk 4; InciNet 50.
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
- InciNet se incorporó al alcance tras verificar que `copy-all.mjs` lo publica en `/proyectos/incinet/`. Sus 49/49 pruebas, comprobaciones estáticas/build y E2E de acceso, sesión temporal y encabezados pasan; en rendimiento LCP <2,5 s y CLS <0,1 en escritorio y móvil. Su celda Security Testing permanece PASS; los separadores vacíos de la CSP se ignoran según el estándar. Cobertura histórica de ese momento: 131/260 (50,4%).
- Medición Lighthouse anterior — 100/100 en escritorio y móvil en el Preview `qa-patriota` (versión `4a83bda9274ed8f3`), con arreglos de contraste, nombres, landmarks y objetivos táctiles. La auditoría posterior del estado modal reabrió ZeroAtelier: la puntuación Lighthouse no cubre por sí sola el diálogo con teclado; consultar la auditoría de teclado del 2026-12-06 abajo.
- Cobertura estricta actualizada: 144/260 (55,4%); 11/20 sectores completos en las 13 unidades. El sector 11 sigue parcial (Security Testing: InciNet PASS y las otras 12 unidades pendientes). Siguiente sector: Security Testing.

## Continuación de Security Testing — 2026-12-05
- `npm audit --audit-level=low`: 0 vulnerabilidades en el árbol completo, incluidas dependencias de desarrollo. Se conservó ExcelJS 4.4.0 y se elevó su Archiver transitivo a 7.0.1; UUID queda en 11.1.1 y los glob usados por las cadenas afectadas quedan en 14.0.6.
- InciNet: suite completa 50/50; el nuevo test crea un XLSX y lo vuelve a abrir para verificar cabeceras y datos. `typecheck` y build de producción de la unidad pasan.
- Se detectaron y corrigieron separadores vacíos en las CSP de Hosting raíz y Zero Chaos; ambas políticas ahora se parsean sin directivas vacías. Los ficheros `.env` versionados son plantillas `.env.example`; no hay ficheros `.env` reales rastreados.
- Revisión estática de sinks de HTML y secretos iniciada en las 12 unidades restantes. Esta evidencia no cierra Seguridad: quedan por verificar individualmente los flujos de autenticación, permisos, datos y comportamiento de las superficies publicadas. El progreso estricto continúa en 144/260 (55,4%). Sin deploy ni push.

## Compatibility Testing — 2026-12-05
- PASS en las 13 unidades del preview publicado `qa-patriota` (`https://zerocode-devops--qa-patriota-dfprwzfx.web.app`): suite E2E completa 168/168 en Desktop Chromium, Mobile Chromium, Desktop Firefox y Desktop WebKit. Incluye carga y flujos de las demos, controles y formularios, sesión/localidad de datos, rutas publicadas y dos redirecciones HTTP 301 de Analytics y Crypto a `/`.
- Ningún test quedó omitido en esta ejecución publicada. Los cambios del harness local que hicieron reproducible esta verificación permanecen sin commit junto con los demás cambios previos del usuario.
- **Security Testing — PASS en las 13 unidades.** Dependencias: `npm audit --audit-level=low`, 0 vulnerabilidades. Hosting publicado: 52/52 comprobaciones de CSP y cabeceras para 13 rutas y cuatro perfiles; controles efectivos incluyen `default-src 'self'`, bloqueo de objetos y framing, sin `unsafe-eval`, HSTS, `nosniff`, Referrer-Policy y Permissions-Policy. Los `;;` publicados se ignoran según el parser definido por CSP3 de W3C.
- Evidencia específica por unidad: Portfolio 12 tests de Contact/Pricing (consentimiento, CAPTCHA, honeypot, campos enviados) y 5 de saneamiento XSS; J.Barranco 4 de SAST/RBAC y adaptadores locales; NeighNetZ 20 de perfiles, guardas y sesión demo; ZeroDelay 9 de formulario local y validación; Analytics 6 de exportación con escape; Crypto 4 de servicios, más rutas publicadas 301; ZeroVanity 11 de reserva/sesión local; Zero Chaos 2 de escape JSON-LD y E2E local; ZeroShop 12 de carrito/auth simulado y ausencia de llamadas de datos; ZeroPlague 52 de formularios y E2E sin transmisión/almacenamiento; ZeroAtelier E2E de cotización local sin red ni persistencia, más su suite de unidad ya aprobada; ZeroRisk 4 de validación/aviso local; InciNet 50 de unidad y E2E de rutas protegidas, sesión solo en memoria y cero API externa.
- Barrido estático transversal: 0 claves de Firebase/Supabase de servicio o claves privadas conocidas en el código; `eval()` y `new Function()` solo aparecen en pruebas; los sinks HTML de producción usan sanitización/escape o son markup estático de demo. Los ficheros de entorno versionados son ejemplos.
- CSP fuente: `firebase.json` raíz y Zero Chaos sin directivas vacías; en `apps/zerodelay/firebase.json` se quitó el terminador sobrante y se añadió `script-src-attr 'none'`. Build raíz tras el ajuste: 8/8 tareas PASS, copia de unidades e hashes sincronizados. Sin deploy ni push.
- Cobertura estricta actualizada: 169/260 (65,0%); 13/20 sectores completos. Siguiente sector: Visual Regression.
- Después de corregir `apps/zerodelay/firebase.json`, build raíz repetido: 8/8 tareas Turbo completadas, copia de todas las unidades terminada y hashes CSP sincronizados (37 HTML raíz y 14 HTML de Zero Chaos). Build local PASS; no actualiza la publicación.

## Revisión visual publicada — 2026-12-05
- Capturas de 13 rutas activas en 390×844, 768×1024 y 1440×900 (39 vistas). Estado HTTP final correcto y sin errores JS en las vistas capturadas; Analytics y Crypto redirigen a `/` como está documentado.
- Medición de overflow horizontal: 38/39 vistas caben en el viewport. `/proyectos/zeroatelier` en móvil ampliaba el documento a 737 px por un `whitespace-nowrap` en el encabezado del configurador.
- Se quitó esa restricción localmente en `apps/zeroatelier/index.html`. Build raíz completo: 8/8 tareas; vista del build servida localmente: 320, 360, 390, 430, 768 y 1440 px sin overflow y sin título desbordado.
- El Hosting Preview examinado aún muestra el defecto previo al cambio. No se cuenta el sector como aprobado: falta actualizar el artefacto publicado y faltan baselines visuales comparables para las otras 12 unidades. No se desplegó ni se hizo push.
- La matriz mantiene el porcentaje estricto en 169/260 (65,0%); Visual Regression permanece abierto.
## Reliability / Resilience — 2026-12-05
- Prueba de inicio en el Hosting Preview con dependencias de terceros bloqueadas (Google Fonts/CDNs/Googleusercontent), para las 13 rutas: 11/13 mantuvieron contenido visible, HTTP 200 y cero errores JavaScript. ZeroAtelier y ZeroRisk lanzaron `tailwind is not defined`, por depender de Tailwind Play CDN.
- Se generaron CSS estáticos locales con las clases del documento y se dejó la fuente Material Symbols como recurso local; las páginas se verificaron en build local con terceros bloqueados, 320/390/768/1440 px, sin errores ni overflow. ZeroRisk también recibió ajustes responsivos de título, navegación y tarjetas.
- Las celdas de ZeroAtelier y ZeroRisk siguen FAIL en el artefacto publicado: la corrección está únicamente en el checkout local y no se desplegó. Las otras 11 unidades quedan PASS con la prueba de fallo de terceros publicada.
- Cobertura estricta actual: 180/260 (69,2%); la fila de resiliencia queda parcial.
## Data Testing — 2026-12-05
- PASS en 13/13 unidades con suites enfocadas en integridad de datos, cálculo, formularios, estado local y exportación. Resultados: Portfolio 10; J.Barranco 3; NeighNetZ 8; ZeroDelay 1; Analytics 10; Crypto 11; ZeroVanity 1; Zero Chaos 12; ZeroShop 12; ZeroPlague 52; ZeroAtelier 12; ZeroRisk 4; InciNet 50 tests PASS.
- Las pruebas ejercitan datos de demo/locales y no enviaron solicitudes ni crearon datos en servicios reales.
- Cobertura estricta actual: 193/260 (74,2%).
## Usability / UX — 2026-12-05
- Revisión heurística de 13 rutas en vista móvil con las 39 capturas de móvil/tablet/escritorio; comprobación de título/contenido, disponibilidad de acción principal, navegación y overflow. Se contrastó con los recorridos E2E/aceptación publicados ya aprobados.
- PASS 12/13. ZeroAtelier permanece FAIL en la publicación por overflow horizontal al llegar al configurador (document width 738 px en viewport 390 px), ya corregido localmente. El resto de sus pantallas iniciales no mostró bloqueo de CTA o navegación.
- Esta es una revisión de UX y tareas, no un estudio formal con panel de usuarios. Las tareas demostrativas no transmiten datos.
- Cobertura estricta actual: 205/260 (78,8%).
## Deployment / Config — 2026-12-05
- Build completo local: 8/8 tareas Turbo, copia de las 13 unidades y hashes CSP consistentes.
- `test:deployment`: 2/2; rutas Analytics y Crypto verificadas en Hosting Preview con HTTP 301 y destino `/` en HTTP 200. Las rutas públicas restantes pasan el smoke test E2E publicado, y los encabezados/CSP pasan 52/52 combinaciones.
- Se comprobaron los artefactos empaquetados para InciNet, ZeroDelay, Zero Chaos, ZeroAtelier, ZeroRisk y ZeroPlague bajo las rutas Hosting previstas.
- No se desplegó ni se hizo push. Cobertura estricta actual: 218/260 (83,8%).
## Regression Testing — 2026-12-05
- Suite publicada completa: 220/220 E2E PASS en Desktop Chromium, Mobile Chromium, Desktop Firefox y Desktop WebKit; incluye rutas, formularios simulados, demos integradas, cabeceras/CSP, rendimiento y redirecciones.
- Prueba responsiva/sin terceros añadida para ZeroAtelier y ZeroRisk pasó aparte en build local. La publicación aún tiene los defectos documentados, por lo que su regresión se registra como fallo en los sectores Visual y Reliability, no se oculta en el total de regresión.
- Cobertura estricta actual: 231/260 (88,8%).

## Visual Regression y Exploratory / Manual — 2026-12-06
- Se capturaron líneas base reales del Hosting Preview para 13 rutas activas en 390×844 y 1440×900. La comparación repetida y normalizada por movimiento reducido pasó en 25/26 capturas; las redirecciones Analytics/Crypto capturan el destino de Portfolio y ZeroShop espera contenido real del catálogo.
- ZeroAtelier permanece FAIL: la medición corregida usa `documentElement.clientWidth` y confirma 738 px de ancho de documento en viewport de 390 px (límite: 392 px). La inspección identifica el encabezado del configurador como fuente del desborde. En checkout local se eliminó el ancho fijo del título y se ocultó el enlace secundario en móvil; pruebas locales en 320/360/390/768/1440 px pasan. No se cuenta como corregido en Preview.
- Exploratory / Manual de J.Barranco en Hosting Preview: 3/3 PASS (cambios rápidos de vista de administrador sin errores, restricción de descarga visible para cliente y validación de solicitud de inventario vacía sin añadir datos).
- Exploratory / Manual de las otras unidades en Hosting Preview: PASS 11/12; Portfolio, NeighNetZ, ZeroDelay, Analytics/Crypto (redirección documentada), ZeroVanity, Zero Chaos, ZeroShop, ZeroPlague, ZeroRisk e InciNet. ZeroAtelier FAIL: el modal de detalle no restaura el foco al cerrarse.
- Audit de teclado del modal publicado: FAIL para ZeroAtelier. El elemento `#project-modal` no tiene `role="dialog"` ni nombre de cierre en su botón; no mueve ni contiene el foco, no cierra con Escape ni devuelve el foco. La puntuación Lighthouse 100/100 no ejercita este estado interactivo y no se toma como prueba de ello.

## Revalidación del candidato local — 2026-12-06
- La matriz publicada permanece en 254/260 (97,7%): seis celdas FAIL de ZeroAtelier en accesibilidad, regresión visual, usabilidad/resiliencia y exploración, y ZeroRisk en resiliencia. No se promovieron los resultados locales a la matriz publicada.
- En `http://127.0.0.1:4173`, el candidato local pasó 4/4 pruebas Chromium (escritorio y móvil): teclado/foco del diálogo de ZeroAtelier; estilos, iconos locales y ausencia de desbordamiento en ZeroAtelier y ZeroRisk con recursos de terceros bloqueados, a 320/390/768/1440 px.
- El usuario confirmó que el acceso local de NeighNet ya funciona. No se desplegó ni se hizo push; el 100% publicado requiere actualizar el Hosting Preview y repetir las verificaciones allí.
- Corrección local de ZeroAtelier: el modal ahora anuncia su rol, lleva el foco al abrir, conserva el foco dentro, cierra con Escape y lo devuelve al disparador al cerrar. Build raíz actualizado (8/8 tareas); comprobación del modal local PASS. El Preview publicado todavía tiene el código anterior.
- Reliability / Resilience local: la prueba focalizada de inicio de ZeroAtelier y ZeroRisk con recursos de terceros bloqueados PASS en ambas unidades. No reemplaza los FAIL que aún muestra el Preview publicado. Sin deploy ni push.
- Verificación de reanudación: build raíz 8/8 tareas; prueba local sin terceros ZeroAtelier/ZeroRisk PASS; prueba local de overflow y teclado de ZeroAtelier PASS; baselines del Preview 25 PASS y un FAIL de overflow móvil. El defecto sigue en la versión publicada.
- Verificación ampliada local: `npm test` PASS en 9 paquetes; 691 tests PASS. Playwright en Chromium, Firefox y WebKit: 164 PASS, 180 omitidos por requerir el Hosting Preview, 0 fallos tras añadir pruebas de teclado y responsividad para ZeroAtelier. `npm run lint` PASS (6 paquetes con script de lint) y `npm run type-check` PASS. Build raíz final PASS (8/8); smoke E2E de Zero Chaos PASS (8/8 en cuatro perfiles).
- Revalidación actual de Hosting Preview: 47/52 comprobaciones PASS. Fallan las dos pasadas de teclado del diálogo ZeroAtelier, la captura visual móvil de ZeroAtelier y las dos comprobaciones de resiliencia ante bloqueo de CDNs. La evidencia concreta confirma que la publicación aún no contiene los arreglos locales.
- Cobertura estricta actual: 254/260 (97,7%).

## Revalidación de producción y candidato — 2026-12-06
- La revalidación en `https://zerocode-devops.com` confirma que ZeroAtelier ya pasa accesibilidad/teclado, responsive, flujo de presupuesto y carga con recursos externos bloqueados. Se actualizan a PASS sus cinco celdas que habían quedado abiertas en la matriz histórica.
- Las nuevas capturas de referencia se generaron desde el candidato local tras inspeccionar las vistas actuales; 26/26 comparaciones Chromium (escritorio y móvil) pasan al repetirlas.
- La matriz publicada queda en 258/260 (99,2%), con 18/20 sectores completos. ZeroRisk mantiene dos celdas FAIL: el logo externo roto causa diferencia en la captura móvil y desaparece al bloquear terceros.
- En local se reemplazaron los dos logos por SVG accesibles como decorativos. `build:portfolio` PASS; salida `dist/proyectos/zerorisk.html` contiene ambos SVG y no la URL rota. Prueba estática ZeroRisk: 5/5; pruebas automatizadas del monorepo: 691/691 en 9 tareas Turbo; lint 6/6 tareas, type-check PASS; E2E portfolio 29/29, resiliencia focalizada 1/1 y baselines locales 26/26.
- El candidato local cubre 260/260 celdas (100%). No se hizo push ni deploy; los dos fallos se mantienen explícitos en el estado publicado.

## Cierre de QA publicado — 2026-12-06
- La rama `Patriota` se publicó en Firebase Hosting (`zerocode-devops`) desde `67a92de`; el build completo y el release terminaron correctamente (503 archivos en el artefacto).
- Visual Regression publicado: 26/26 capturas aprobadas sin actualizar referencias (13 rutas × Chromium escritorio/móvil); la prueba también verifica que las imágenes se decodifiquen y que el ancho no desborde. Para Portfolio comprueba que la barra de progreso y el cubo acompañan el desplazamiento.
- Exploratory / Manual: InciNet aparece en la galería en la posición prevista tras J.Barranco y NeighNetZ y enlaza a `/proyectos/incinet/`. ZeroRisk carga el héroe local, los dos escudos SVG y el formulario sin errores.
- Reliability / Resilience publicada: ZeroRisk responde y conserva sus recursos esenciales con terceros bloqueados (cero peticiones externas, dos escudos y héroe local); ZeroAtelier mantiene título y formulario con sus recursos externos bloqueados, sin errores JavaScript.
- ZeroShop: las tres imágenes que faltaban se incorporaron desde los WebP existentes en `main`; ZeroShop pasa 12/12 unit tests y sus dos referencias visuales publicadas cargan y coinciden.
- Matriz publicada final: 20/20 sectores y 260/260 celdas `PASS` (100%).
