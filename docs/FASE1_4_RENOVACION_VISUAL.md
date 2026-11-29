# Fase 1.4 — Renovación visual y realismo urbano

**Fecha:** 2026-11-24
**Estado:** implementada y validada en navegador para las tres rutas. La lectura visual mejora de forma perceptible respecto de Fase 1.3: desaparece el panel de biblioteca, el auto queda orientado con el rumbo de marcha, se encuadra mejor la conducción y ahora hay marcas de borde, pasos peatonales aproximados y fachadas más legibles. La apariencia sigue siendo estilizada y no constituye una reconstrucción urbana de nivel comercial ni una validación de campo.

## Cambios realizados

- `GeographicDrivingView.js`: se quitó el segundo `WebGLRenderer` y su panel de muestra de árbol. El GLB sigue cargándose una vez para los árboles de la escena; el conteo de carga ahora queda en atributos del mundo. Se evita crear y destruir un contexto WebGL separado.
- Se corrigió el signo de yaw del modelo del auto: el modelo apunta en su eje local `-Z`, mientras que el rumbo físico usa `+X/-Z`. La escala `0.5` que reducía el vehículo también se retiró; el auto ahora usa la escala de su modelo en metros.
- Se ajustó el encuadre de tercera persona y se inicia la práctica 16 m dentro de la polilínea candidata OSM, sobre el propio trazado. Se recalculan tangente y distancia restante. No cambian los datos fuente, la ruta, las colisiones ni la física.
- Se agregó una malla de detalles viales de renderizado: líneas discontinuas claras en los bordes de vías y franjas peatonales en nodos compartidos por tres o más vías OSM. La capa se identifica como aproximación visual, no como señalización verificada. La textura de asfalto preexistente se conserva.
- `UrbanCityGenerator.js`: fachadas laterales con ventanas, alturas y huellas de casas/comercios visuales más contenidas, y mayor separación de los lotes generados respecto del eje vial. Se mantiene el instancing, el LOD por celdas, materiales/geometrías compartidos y frustum culling.
- `screens.js` y `style.css`: retiro del panel de biblioteca de la interfaz de conducción. `phase3-geography.spec.js` ahora valida que el panel no existe, que el GLB cargó en la escena y que el rumbo del modelo coincide con el rumbo físico.
- No se modificaron el backend, MPI/OpenMP, las geometrías OSM de entrada, la red de colisión ni los respaldos. No se creó ningún commit.

## Resultado por zona

- **Ruta 9 y Rotonda Los Libertadores:** continúa visible la rotonda OSM; se añadieron bordes y franjas en cruces de nodos OSM. El inicio se coloca después de la boca del cruce, todavía en el eje de la ruta.
- **Mercado Barrio Petrolero:** permanece como vista previa candidata; hay fachadas y puestos con letreros ficticios generados, no establecimientos auténticos.
- **Centro de Yacuiba:** se conserva la plaza y la geometría candidata existente; aparecen tiendas, casas, aceras donde el extracto las contiene y alumbrado/mobiliario disponible.

Las parcelas, nombres de tiendas, puestos, árboles, vehículos y marcas viales añadidas son ambientación. No se inventaron conexiones, monumentos ni comercios reales.

## Evidencia visual

Capturas nuevas de Chromium; las panorámicas se tomaron del canvas Three.js en vivo. Directorio de esta ejecución: `frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/`. Las capturas previas de Fase 1.3 se conservaron.

| Zona | Primera persona | Tercera persona | Panorámica | Comparación Fase 1.3 → 1.4 |
| --- | --- | --- | --- | --- |
| Ruta 9 | [cabina](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/ruta9/primera-persona.png) | [con minimapa](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/ruta9/tercera-persona-minimapa.png) · [durante la marcha](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/ruta9/tercera-persona-conduccion.png) | [escena completa](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/ruta9/vista-panoramica.png) | [antes](../frontend/artifacts/playwright/phase1_3/city-build-1795486154494/ruta9/tercera-persona-minimapa.png) → [después](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/ruta9/tercera-persona-minimapa.png) |
| Mercado | [cabina](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/mercado-petrolero/primera-persona.png) | [con minimapa](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/mercado-petrolero/tercera-persona-minimapa.png) · [durante la marcha](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/mercado-petrolero/tercera-persona-conduccion.png) | [escena completa](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/mercado-petrolero/vista-panoramica.png) | [antes](../frontend/artifacts/playwright/phase1_3/city-build-1795486154494/mercado-petrolero/tercera-persona-minimapa.png) → [después](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/mercado-petrolero/tercera-persona-minimapa.png) |
| Centro | [cabina](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/centro-yacuiba/primera-persona.png) | [con minimapa](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/centro-yacuiba/tercera-persona-minimapa.png) · [durante la marcha](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/centro-yacuiba/tercera-persona-conduccion.png) | [escena completa](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/centro-yacuiba/vista-panoramica.png) | [antes](../frontend/artifacts/playwright/phase1_3/city-build-1795486154494/centro-yacuiba/tercera-persona-minimapa.png) → [después](../frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/centro-yacuiba/tercera-persona-minimapa.png) |

La diferencia más directa se ve en Ruta 9: el vehículo antes aparecía atravesado respecto de la calzada y había un panel opaco con el árbol; ahora el auto está alineado, el panel ya no tapa el mundo y se leen las marcas de vía. En las tres rutas hay diferencias visibles de cámara y marcas; el tamaño de las zonas vacías sigue dependiendo de la escasez de datos cartográficos.

## Pruebas y rendimiento medido

Ejecutadas en `frontend/` después de los cambios finales:

- `npm test`: aprobado, 12/12 suites.
- `npm run build`: aprobado. Vite conserva su aviso del bundle principal (>500 kB; 845,33 kB minificado, 221,83 kB gzip).
- `npm run test:e2e`: aprobado, 4/4 pruebas. El recorrido geográfico validó las tres rutas, colisión inicial y tras conducir, avance/freno, ambas cámaras, carga GLB, ausencia del panel, relación rumbo/yaw y capturas.

Métricas de renderer en Chromium headless/SwiftShader: Ruta 9 128 draw calls, 45.534 triángulos; Mercado 145 y 99.174; Centro 131 y 38.438. La muestra de FPS fue 4–6; SwiftShader no mide la Intel Iris Plus física y esas cifras no sirven como FPS objetivo del equipo. Las métricas completas por zona están en `performance-headless.json` en cada carpeta de captura.

## Límites pendientes

- No se midió FPS, memoria ni temperatura en el equipo Intel Iris Plus G1 real. El rendimiento físico queda pendiente.
- Aún se ven superficies vacías en sectores con pocos datos OSM; no se rellenaron con calles, parcelas ni conexiones inventadas.
- La nueva marca de paso peatonal solo usa nodos OSM compartidos y es decorativa; no implica que exista un cruce reglamentado. No se añadieron semáforos ni señales normativas sin fuente.
- Las casas y el mobiliario siguen siendo estilizados. La identidad y el acceso real al Mercado, los despejes peatonales y las condiciones de giro requieren revisión local.
- El aviso de tamaño de chunk del build permanece sin cambios.

No se inició la Fase 2.
