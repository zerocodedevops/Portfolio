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

- Sectores aprobados: 11/20 (55% por sectores completos): Static Analysis, Unit Testing, Component Testing, Integration Testing, Contract Testing, API / Services Testing, System Testing, E2E Testing, Acceptance Testing, Performance Testing y Accessibility Testing. La cobertura estricta ponderada actual es 55,4% por el sector Security Testing parcial.
- E2E en Hosting Preview: suite raíz 144/144, ZeroDelay 4/4 y NeighNetZ 2/2 aprobadas; Analytics y Crypto redirigen por HTTP 301 al portfolio (HTTP 200). El recorrido publicado de NeighNetZ cubre carga sin errores/overflow y acceso de propietario y administración con salida.
- Acceptance Testing: 13/13 unidades pasan con sus recorridos publicados. Criterios Given/When/Then explícitos de J.Barranco 2/2.
- Rendimiento en Hosting Preview: PASS 13/13 en trazos de Chrome DevTools desktop/móvil. LCP (desktop/móvil): Portfolio 684/825 ms; J.Barranco 717/840; NeighNetZ 632/120 en el iframe; ZeroDelay 440/419; Analytics 647/660; Crypto 653/683; ZeroVanity 550/717; Zero Chaos 964/922; ZeroShop 199/1339; ZeroPlague 369/176; ZeroAtelier 388/373; ZeroRisk 511/427. InciNet también cumple LCP <2,5 s y CLS <0,1 en ambos tamaños. CLS en desktop 0,00 en todas; móvil 0,00 en todas salvo NeighNetZ 0,023. Umbrales de laboratorio: LCP <2,5 s y CLS <0,1. No hay datos CrUX disponibles.
- Se detectó y corrigió la falta de Tailwind CSS en la entrada independiente publicada de ZeroDelay, que la dejaba sin estilos y disparaba CLS 0,429. Tras corregirla, la vista visual está verificada y la prueba E2E publicada pasa 4/4.
- El build y `scripts/copy-all.mjs` confirman que InciNet se publica en `/proyectos/incinet/`; se añadió al alcance. Su suite fresca pasa 49/49, la E2E publicada valida control de acceso, sesión sin persistencia y ausencia de llamadas API externas, y el rendimiento cumple LCP <2,5 s y CLS <0,1 en desktop y móvil.
- Accessibility Testing: Lighthouse = 100/100 en escritorio y móvil para las 13 unidades del Preview `qa-patriota` (versión `4a83bda9274ed8f3`). Se corrigieron los hallazgos de NeighNetZ, Zero Chaos, ZeroShop, ZeroPlague, ZeroAtelier, ZeroRisk e InciNet y se repitieron las mediciones publicadas.
- Cobertura estricta actual: 144/260 celdas verificadas (55,4%); sectores 01–10 y 12 completos en las 13 unidades. Security Testing queda aprobado solo para InciNet dentro del sector 11. Siguiente sector: Security Testing.
- Security Testing — continuación local: auditoría completa de dependencias en 0 vulnerabilidades; InciNet pasa 50/50 pruebas, typecheck y build, incluido el round-trip XLSX tras actualizar Archiver transitivo. Las CSP de Hosting raíz y Zero Chaos pasan la comprobación sintáctica. Revisión individual de autenticación, permisos, datos y superficies publicadas aún pendiente para las otras 12 unidades. Sin deploy ni push.
