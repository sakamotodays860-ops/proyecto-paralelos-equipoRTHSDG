# Megafase B.1 — Tráfico inteligente

**Estado:** implementada y validada en las tres escenas OSM. La densidad y las velocidades son parámetros de ambientación configurables; no representan aforos ni condiciones de tránsito observadas en Yacuiba.

## Auditoría y decisiones

- Se reutiliza el mundo geográfico existente, su grafo vial OSM, `GeographicDrivingView.js`, `UrbanPracticeController.js` y el generador de vehículos `Car.js`. La conducción y el backend no se modificaron.
- La biblioteca GLB contiene recursos urbanos (viviendas/tiendas, árboles, bordillos, luces, bancos, papeleras, barreras y señales), pero no contiene modelos GLB de automóviles utilizables para tráfico. Los agentes usan el constructor procedural de autos existente; los roles taxi y comercial son estilos genéricos, no identificaciones de flotas reales.
- No hay nodos `highway=traffic_signals` en los tres extractos cargados. Por ello no se inventaron semáforos. El controlador sí acepta una fase roja explícita cuando los datos la proporcionen.
- Se mantienen las geometrías y etiquetas de las vías OSM. El sistema descarta vías demasiado estrechas o segmentos que intersectan huellas de edificios y respeta `oneway` disponible.

## Implementación

- `frontend/src/simulator/traffic/TrafficSystem.js` crea sentidos de circulación a partir de las vías OSM y divide las geometrías en nodos viales conectados. Busca ciclos dirigidos por calles conectadas (sin giros en U artificiales), y distribuye agentes sobre carriles despejados. El inicio deja libre un margen alrededor del vehículo del jugador y mantiene vehículos separados.
- La IA aplica aceleración y frenado progresivos, seguimiento de distancia, frenado ante el vehículo del jugador, cesión/prioridad en intersecciones, predicción de conflicto con cajas orientadas y espera ante señales rojas explícitas. La recuperación de bloqueo baja gradualmente la velocidad objetivo sin teletransportar el auto ni sacarlo de la vía.
- `frontend/src/components/GeographicTrafficLayer.js` representa pocos autos de la biblioteca procedural existente, con variación de modelos, colores y marcas estilizadas. Reutiliza recursos compartidos de `Car.js`, conserva frustum culling y elimina meshes/materiales/geometrías al destruir la sesión.
- `frontend/src/components/GeographicDrivingView.js` monta y actualiza el sistema junto con la escena y libera el ciclo RAF en salida. Se añadió un encuadre de cámara de la escena viva centrado en los agentes para obtener capturas legibles sin insertar imágenes ni alterar posiciones.
- `frontend/e2e/phase3-geography.spec.js` comprueba conteo/cupo, movimiento de tráfico, conducción del jugador, frenado y cambio de cámara; genera capturas de la vista normal, primera persona, tercera persona, panorámica y tráfico.

## Parámetros por zona

| Zona | Máximo | Velocidad de crucero IA | Enfoque visual |
| --- | ---: | ---: | --- |
| Ruta 9 y Rotonda Los Libertadores | 3 | 4,0–7,1 m/s | Circulación más fluida |
| Mercado Barrio Petrolero | 4 | 2,8–5,2 m/s | Circulación comercial moderada |
| Centro de Yacuiba | 5 | 2,4–4,6 m/s | Densidad mayor y cruces conectados |

Los topes pueden sustituirse al crear `TrafficSystem`; no son mediciones reales. El Mercado continúa como zona candidata/provisional.

## Pruebas

- `cd frontend && npm test`: 13/13 archivos/suites aprobados; incluye seguimiento de corredor OSM, exclusión de huellas, movimiento, separación orientada, aceleración/frenado, obstáculo jugador, señal roja/verde explícita y liberación de recursos.
- `cd frontend && npm run build`: aprobado. Vite conserva la advertencia existente de chunk principal >500 kB (aprox. 845 kB minificado; 222 kB gzip). El chunk de conducción geográfica es ~94 kB minificado (~30 kB gzip).
- `cd frontend && npm run test:e2e`: 4/4 aprobadas; el test geográfico cubrió las tres zonas en una sesión. La suite completa cerró en 3,6 min con Chromium headless.
- La prueba Playwright/UI eleva su timeout a 60 s porque Chromium headless tardó aproximadamente 32 s en guardar las capturas de regresión de interfaz.

## Capturas y mediciones

Conjunto de capturas reales de Playwright Chromium/Three.js (no imágenes conceptuales):

`frontend/artifacts/playwright/phase_b_1/traffic-1795558064832/`

- Ruta 9: `ruta9/primera-persona.png`, `ruta9/tercera-persona-conduccion.png`, `ruta9/vista-panoramica.png`, `ruta9/trafico-autonomo.png`.
- Mercado: `mercado-petrolero/primera-persona.png`, `mercado-petrolero/tercera-persona-conduccion.png`, `mercado-petrolero/vista-panoramica.png`, `mercado-petrolero/trafico-autonomo.png`.
- Centro: `centro-yacuiba/primera-persona.png`, `centro-yacuiba/tercera-persona-conduccion.png`, `centro-yacuiba/vista-panoramica.png`, `centro-yacuiba/trafico-autonomo.png`.
- Los JSON `*/performance-headless.json` contienen llamadas de dibujo, triángulos, geometrías/texturas, conteo de agentes, ciclos OSM, movimiento y FPS muestreado.

La comparación con Fase 1.4 muestra la misma cartografía/escena y un nuevo render de tráfico vivo limitado a 3/4/5 agentes. La vista de tráfico cambia el encuadre de cámara para mostrar los autos generados en las calles; no es un render editorial ni se presentan como vehículos OSM.

SwiftShader en Chromium headless informó 2–6 FPS, 128–459 draw calls y 45.534–110.826 triángulos, según zona/encuadre. Movimiento durante la prueba: Ruta 9 162 m, Mercado 149 m y Centro 180 m; conteos 3/4/5, ciclos candidatos 2/28/1, rendimientos de cesión observados 0/5/0 y semáforos de datos OSM 0/0/0. Las capturas de tráfico reencuadran la cámara hacia agentes y por eso no representan exactamente el encuadre normal de conducción. Es una medición del renderer de software, no de la Iris Plus G1. No se han medido FPS en el equipo físico; la prueba en GPU objetivo sigue pendiente.

## Límites pendientes

- Solo se ejecutan ciclos cerrados que pueden derivarse del extracto vial disponible. Las vías sin ciclo conectado quedan sin tráfico autónomo; Ruta 9 tiene menos ciclos candidatos que Mercado/Centro.
- La red no incluye estados de semáforos ni normativa local verificada. La lógica de señales se prueba con fases sintéticas explícitas, no con señales presentes en los mapas.
- Los autos y estilos de taxi/comercial son visuales genéricos. No expresan marcas, placas, flotas ni datos locales.
- Mercado y restricciones de giro/accesos requieren verificación de campo; OSM y la conducción mantienen las limitaciones ya documentadas.
- Rendimiento físico en Intel Iris Plus, reproducción prolongada y calidad visual de cada modelo a escala real quedan por validar.

No se avanzó a B.2.
