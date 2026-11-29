# Megafase B.3 — peatones y movilidad urbana

**Estado: IMPLEMENTADA Y VALIDADA EN PRUEBAS AUTOMATIZADAS.** Los tres escenarios muestran peatones animados y un cruce educativo simulado. La verificación de campo, las reglas locales y el rendimiento en la Intel Iris Plus G1 siguen pendientes; por ello, esta validación no certifica fidelidad urbana ni un objetivo de FPS físico.

## Auditoría y decisiones

- El tráfico de B.1 vive en `frontend/src/simulator/traffic/TrafficSystem.js`; los semáforos e intersecciones de B.2, en `IntersectionController.js` y `SignalController.js`. Se conectó el sistema peatonal a esas interfaces existentes.
- El extracto OSM aporta 0 aceras en Ruta 9, 2 vías/18 coordenadas en Mercado Barrio Petrolero y 2 vías/6 coordenadas en Centro. Las rutas laterales adicionales son recorridos de simulación derivados de vías; no se agregaron geometrías a OSM.
- La biblioteca GLB no contiene personajes. Se reutiliza `pedestrian_signal.glb` en el mobiliario de cruces y se generan peatones mediante geometrías orgánicas reutilizadas e `InstancedMesh`; no son cubos ni modelos humanos independientes.
- Los cruces, sus franjas y sus ventanas de paso son didácticos y simulados, no cruces ni semáforos verificados en campo. La densidad es un parámetro configurable, no una medición de peatones locales.

## Implementación

- `frontend/src/simulator/pedestrians/PedestrianSystem.js` crea límites por zona y perfil, rutas peatonales, variación de proporciones/ropa, estados de caminar/esperar/cruzar, cambios de dirección, evasión de edificios/obstáculos y separación entre peatones.
- `frontend/src/components/GeographicPedestrianLayer.js` representa las figuras con mallas instanciadas, balanceo procedural de brazos y piernas, LOD y señales/franjas de cruce. Se libera la capa junto a sus recursos al cerrar la escena.
- `IntersectionController.js` incorpora una ventana peatonal de 8 segundos con todos los movimientos vehiculares en rojo; `SignalController.js` la expone a los peatones. La entrada al cruce exige la ventana abierta y ausencia de tráfico cercano.
- `TrafficSystem.js` frena los agentes antes de una intersección si el paso está ocupado por un peatón. `GeographicTrafficLayer.js` une la IA, las señales, el jugador y la capa de render.
- `GeographicDrivingView.js` suministra obstáculos de edificios, árboles, mobiliario y vehículos decorativos. Los peatones del cruce generan eventos de riesgo para el jugador; la interfaz educativa muestra el aviso sin cambiar la física del automóvil.
- Recuentos bajos predeterminados: Ruta 9 3, Mercado 7 y Centro 6. Los perfiles medio/alto están configurados en el sistema y el perfil observado en Playwright produce 5, 10 y 9 respectivamente. Se simula un cruce en cada zona según la intersección ancla B.2 disponible.

## Evidencia y validación

Capturas nuevas de Chromium headless: `frontend/artifacts/playwright/phase_b_3/pedestrians-1795563897218/`. Cada carpeta de zona contiene `peatones-y-cruce-educativo.png`, vistas panorámicas y de conducción, primera persona, tráfico y semáforo. La carpeta `catalog/` contiene la selección de rutas.

| Zona | Peatones visibles | Rutas caminables (OSM / simuladas) | Cruces | Obstáculos | Movimiento en sesión | FPS headless |
|---|---:|---:|---:|---:|---:|---:|
| Ruta 9 | 5 | 0 / 14 | 1 | 303 | 73,90 m | 3 |
| Mercado | 10 | 2 / 14 | 1 | 638 | 161,24 m | 2 |
| Centro | 9 | 2 / 18 | 1 | 181 | 173,42 m | 4 |

Las mediciones completas por zona están en `*/performance-headless.json`. En la ejecución automatizada, Mercado registró 14 cesiones de vehículos al cruce; las pruebas unitarias cubren cesión vehicular, espera ante autos, temporización peatonal y eventos de riesgo del jugador. Los FPS son de Chromium headless con SwiftShader y **no** son una medición de la Iris Plus G1. Las escenas usan entre 130 y 483 draw calls y 47.694–122.216 triángulos en esta captura; hace falta medir en el equipo objetivo antes de dar el rendimiento por validado.

- `cd frontend && npm test`: 15/15 archivos de prueba aprobados; incluye 8 casos B.3.
- `cd frontend && npm run build`: aprobado. Vite advierte que el bundle principal minificado es de 847,33 kB (>500 kB); chunk geográfico 137,91 kB.
- `cd frontend && npm run test:e2e`: 4/4 aprobadas en 3,6 min; el flujo verifica las tres zonas, movimiento de peatones, señal GLB, cruce, métricas y capturas. El render lento se ejecutó con Chromium headless/SwiftShader.

## Limitaciones

- Ruta 9 no tiene aceras OSM en este extracto: sus recorridos se simulan junto a las vías disponibles. En Mercado y Centro hay pocas aceras OSM y la mayoría de recorridos también son aproximaciones derivadas de calles.
- Se muestra un cruce por zona a partir de un ancla de intersección simulada; no hay verificación de esquinas, rampas, franjas ni semáforos reales. La fase peatonal es una regla didáctica de esta simulación, no normativa boliviana.
- El modelo de personaje es procedural, no un GLB animado. La prueba confirma movimiento y balanceo procedural, no calidad de animación de captura de movimiento.
- Los FPS medidos bajo SwiftShader son bajos, pero no describen el hardware Intel objetivo. Se necesita una ejecución con GPU física y un perfil gráfico representativo para aceptar rendimiento.
- Se preservaron los cambios locales anteriores; no se modificaron datos OSM, backend ni física del jugador. No se inició B.4.
