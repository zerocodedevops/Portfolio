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
| Zero Chaos | `apps/zero-chaos` | `/reformas` | 28/28 |
| ZeroShop | `apps/zeroshop` | Entrada de demo; verificar en el Hosting generado | 11/11 |
| ZeroPlague | `apps/zeroplague` | `/proyectos/zeroplague` | 52/52 |
| ZeroAtelier | `apps/zeroatelier` | `/proyectos/zeroatelier` | 15/15 |
| ZeroRisk | `apps/zerorisk` | `/proyectos/zerorisk` | 4/4 |

## Límites operativos

- No tocar el proyecto de cliente `C:\Users\dgper\Proyectos\J-Barranco` ni su sitio público. Solo se audita la demo incluida en este checkout.
- Las demos y formularios se prueban en modo simulado o con interceptación; no enviar datos comerciales ni crear reservas reales.
- Preservar todos los cambios preexistentes del checkout y documentar por separado cualquier cambio hecho durante QA.
- La promoción pública se hará solo con el artefacto exacto que haya pasado build y preview; confirmar dominio y alcance de Hosting antes de promover.

## Progreso

- Sectores aprobados: 1/20 (5%): Unit Testing.
- Siguiente: Static Analysis en las 12 unidades; después, avanzar en orden por los 20 sectores de la matriz.
