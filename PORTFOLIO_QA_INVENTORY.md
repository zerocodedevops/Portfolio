# PORTFOLIO_QA_INVENTORY.md — Inventario QA de Patriota

**Fecha de inicio:** 2026-12-05  
**Checkout:** `C:\Users\dgper\Proyectos\ZeroCode-redesign-v2`  
**Rama local:** `Patriota`  
**Criterio:** cobertura del artefacto de redesign publicado. La matriz parte de 0%; no se reutiliza evidencia aprobatoria de `main`.

## Unidades dentro del alcance

| Unidad | Directorio | Entrada conocida | Suite unitaria fresca |
|---|---|---|---:|
| Portfolio | `apps/portfolio` | `/` | 152/152 |
| J.Barranco Demo | `apps/jbarranco-demo` | `/proyectos/jbarranco` | 85/85 |
| NeighNetZ Demo | `apps/NeghNetZ` | `/proyectos/neighnet` | 255/255 |
| ZeroDelay | `apps/zerodelay` | `/zerodelay` | 15/15 |
| Analytics | `apps/analytics` | `/proyectos/analytics/dashboard` | 25/25 |
| Crypto | `apps/crypto` | `/proyectos/crypto` | 40/40 |
| ZeroVanity | `apps/zerovanity` | `/proyectos/zerovanity` | 28/28 |
| Zero Chaos | `apps/zero-chaos` | `/reformas` | 30/30 |
| ZeroShop | `apps/zeroshop` | `/proyectos/zeroshop/` | 12/12 |
| ZeroPlague | `apps/zeroplague` | `/proyectos/zeroplague` | 52/52 |
| ZeroAtelier | `apps/zeroatelier` | `/proyectos/zeroatelier` | 15/15 |
| ZeroRisk | `apps/zerorisk` | `/proyectos/zerorisk` | 4/4 |
| InciNet | `apps/incinet-demo` | `/proyectos/incinet/` | 50/50 |

## Límites operativos

- No tocar el proyecto de cliente `C:\Users\dgper\Proyectos\J-Barranco` ni su sitio público. Solo se audita la demo incluida en este checkout.
- Las demos y formularios se prueban en modo simulado o con interceptación; no enviar datos comerciales ni crear reservas reales.
- Preservar todos los cambios preexistentes del checkout y documentar por separado cualquier cambio hecho durante QA.
- La promoción pública se hará solo con el artefacto exacto que haya pasado build y preview; confirmar dominio y alcance de Hosting antes de promover.

## Progreso

- Sectores aprobados en el artefacto publicado: 20/20 (100%); cobertura estricta final 260/260 celdas `PASS` en las 13 unidades.
- E2E en Hosting Preview: suite completa 168/168 aprobada en Desktop Chromium, Mobile Chromium, Desktop Firefox y Desktop WebKit; incluye ZeroDelay, NeighNetZ y las redirecciones HTTP 301 de Analytics y Crypto al portfolio (HTTP 200). El recorrido publicado de NeighNetZ cubre carga sin errores/overflow y acceso de propietario y administración con salida.
- Acceptance Testing: 13/13 unidades pasan con sus recorridos publicados. Criterios Given/When/Then explícitos de J.Barranco 2/2.
- Rendimiento en Hosting Preview: PASS 13/13 en trazos de Chrome DevTools desktop/móvil. LCP (desktop/móvil): Portfolio 684/825 ms; J.Barranco 717/840; NeighNetZ 632/120 en el iframe; ZeroDelay 440/419; Analytics 647/660; Crypto 653/683; ZeroVanity 550/717; Zero Chaos 964/922; ZeroShop 199/1339; ZeroPlague 369/176; ZeroAtelier 388/373; ZeroRisk 511/427. InciNet también cumple LCP <2,5 s y CLS <0,1 en ambos tamaños. CLS en desktop 0,00 en todas; móvil 0,00 en todas salvo NeighNetZ 0,023. Umbrales de laboratorio: LCP <2,5 s y CLS <0,1. No hay datos CrUX disponibles.
- Se detectó y corrigió la falta de Tailwind CSS en la entrada independiente publicada de ZeroDelay, que la dejaba sin estilos y disparaba CLS 0,429. Tras corregirla, la vista visual está verificada y la prueba E2E publicada pasa 4/4.
- El build y `scripts/copy-all.mjs` confirman que InciNet se publica en `/proyectos/incinet/`; se añadió al alcance. Su suite fresca pasa 49/49, la E2E publicada valida control de acceso, sesión sin persistencia y ausencia de llamadas API externas, y el rendimiento cumple LCP <2,5 s y CLS <0,1 en desktop y móvil.
- Accessibility Testing: Lighthouse = 100/100 en escritorio y móvil para las 13 unidades del Preview `qa-patriota` (versión `4a83bda9274ed8f3`). Una auditoría posterior de teclado abrió ZeroAtelier: su modal publicado carece de semántica y gestión de foco; se conserva FAIL hasta que la versión corregida pase en Preview.
- Cobertura estricta del artefacto publicado: 260/260 celdas (100%); 20/20 sectores completos tras el cierre del 2026-12-06.
- Visual Regression — 2026-12-06: al repetir la comparación con el chequeo correcto de ancho (`documentElement.clientWidth`), 25/26 baselines del Hosting Preview pasan. ZeroAtelier queda FAIL: 738 px de ancho de documento en móvil de 390 px. El arreglo pasa localmente en 320/360/390/768/1440 px; no se ha publicado.
- Exploratory / Manual — 2026-12-06: PASS 12/13; tres exploraciones de J.Barranco y una comprobación adicional por Portfolio, NeighNetZ, ZeroDelay, Analytics, Crypto, ZeroVanity, Zero Chaos, ZeroShop, ZeroPlague, ZeroRisk e InciNet. ZeroAtelier FAIL porque el diálogo de proyecto no devuelve el foco al control que lo abrió.
- Security Testing — PASS 13/13: audit de dependencias 0; cabeceras/CSP publicadas 52/52 en cuatro perfiles; pruebas específicas de acceso, sesión temporal, saneamiento de contenido, CAPTCHA, validación y ausencia de transmisión/persistencia en demos; revisión estática sin claves de servicio ni ejecución dinámica en producción.
- Build raíz tras los ajustes: 8/8 tareas Turbo PASS; copia de todas las unidades y sincronización CSP sobre 37 HTML raíz y 14 HTML de Zero Chaos. No se publicó este build.
- Captura y medición responsiva de 13 rutas × 3 tamaños completada. El chequeo correcto de ancho encontró overflow móvil de ZeroAtelier en la publicación y se corrigió en el build local; verificación local PASS y publicación pendiente.
- Resilience: pruebas publicadas de inicio sin terceros 11/13 PASS; ZeroAtelier y ZeroRisk presentan errores por Tailwind CDN en la publicación. Build local corregido y verificado sin terceros en ambos; los dos fallos no cuentan como PASS hasta actualizar el artefacto público.
- Verificación local reciente: 691 tests unitarios PASS en 9 paquetes; E2E completo en Chromium, Firefox y WebKit, 164 PASS y 180 omisiones porque requieren el Hosting Preview; build raíz 8/8, lint (6 paquetes con script) y type-check PASS. Las pruebas nuevas de ZeroAtelier cubren foco del diálogo en teclado y overflow en 320/360/390/768/1440 px; pasan en los cuatro perfiles de navegador.
- Revalidación de Hosting Preview: 47/52 PASS. Los cinco fallos son el diálogo ZeroAtelier sin semántica accesible (2 perfiles), su overflow visual móvil y los estilos/CDN de ZeroAtelier y ZeroRisk cuando se bloquean terceros (2 perfiles). Los arreglos locales no cuentan como cobertura del artefacto publicado.
- Data Testing: PASS 13/13; 186 ejecuciones focalizadas PASS (Portfolio 10, J.Barranco 3, NeighNetZ 8, ZeroDelay 1, Analytics 10, Crypto 11, ZeroVanity 1, Zero Chaos 12, ZeroShop 12, ZeroPlague 52, ZeroAtelier 12, ZeroRisk 4 e InciNet 50).
- Usability / UX: revisión heurística y recorridos de aceptación publicados PASS 12/13; ZeroAtelier FAIL por overflow al configurador, arreglo local pendiente de publicación. No se hizo un panel formal de usuarios.
- Deployment / Config: PASS 13/13 por build local 8/8, empaquetado de rutas, cabeceras/CSP publicadas 52/52 y redirecciones 301→200 de Analytics/Crypto. Sin deploy ni push.
- Regression Testing: PASS 13/13. Suite Hosting Preview 220/220 en Chromium escritorio/móvil, Firefox y WebKit; prueba de resiliencia local añadida para ZeroAtelier/ZeroRisk PASS.
- Revalidación local 2026-12-06: 4/4 Playwright Chromium de teclado/foco del modal y resiliencia visual de ZeroAtelier/ZeroRisk en escritorio/móvil, con recursos externos bloqueados y anchos 320/390/768/1440 px. La matriz publicada sigue en 254/260 (97,7%) hasta publicar y verificar el candidato.

## Exploratory QA adicional — 2026-12-06
- En Hosting Preview pasan recorridos exploratorios de Portfolio, NeighNetZ, ZeroDelay, Analytics, Crypto, ZeroVanity, Zero Chaos, ZeroShop, ZeroPlague, ZeroRisk e InciNet. J.Barranco suma tres comprobaciones publicadas aprobadas.
- ZeroAtelier permanece FAIL en la publicación porque el cierre del diálogo no devuelve el foco. En el build local se corrigió el comportamiento y pasa la comprobación específica; la matriz no cuenta esta corrección hasta que la publicación pueda verificarse.
- El build local actualizado termina 8/8 tareas. La prueba local de resiliencia, con recursos externos bloqueados, pasa en ZeroAtelier y ZeroRisk. No hubo deploy ni push.
- Audit de teclado del modal publicado: FAIL para ZeroAtelier porque `#project-modal` no expone rol `dialog`, no mueve ni contiene el foco, no cierra con Escape ni devuelve el foco. La prueba extendida pasa contra el build local corregido; no se cuenta como PASS publicado.

## Revalidación actual — 2026-12-06
- En producción, ZeroAtelier pasa las pruebas de diálogo/teclado, responsive, presupuesto y recursos externos bloqueados. Se consideran resueltas las cinco celdas que constaban FAIL en la auditoría anterior.
- ZeroRisk aún muestra dos imágenes rotas del logo Vanguard en producción. Su héroe sí carga; al bloquear recursos externos, el contenido y estilos siguen operativos, pero faltan los dos logos.
- Cobertura publicada revalidada: 258/260 celdas (99,2%); 18/20 sectores completos. Los dos FAIL son Visual Regression móvil y Reliability / Resilience de ZeroRisk.
- Candidato local `Patriota`: los logos se sustituyeron por SVG locales; build `build:portfolio` PASS, suite directa ZeroRisk 5/5, suite monorepo 691/691, lint 6/6 tareas, type-check PASS, E2E portfolio 29/29, resiliencia focalizada 1/1 y baselines Chromium 26/26. Cobertura local 260/260 (100%).
- No se hizo push ni deploy; las mejoras locales de ZeroRisk no se cuentan en el publicado.

## Cierre final publicado — 2026-12-06
- `Patriota` (`67a92de`) está desplegada en Hosting. Las 26 capturas visuales públicas pasan en Chromium escritorio y móvil; se comprobó la carga de imágenes y el movimiento de la barra y el cubo de desplazamiento.
- El recorrido publicado muestra InciNet en la galería y enlaza a `/proyectos/incinet/`. ZeroRisk no depende de hosts externos para su héroe ni sus escudos; su vista pasa con todas las solicitudes externas bloqueadas.
- ZeroShop ya sirve las imágenes de sus productos desde recursos locales; 12/12 tests y las dos referencias visuales publicadas pasan.
- Resultado final de la matriz publicada: 20 sectores completos y 260/260 celdas aprobadas (100%).
