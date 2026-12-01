# Fase 1.2 — Detallado urbano y ambientación 3D

**Fecha:** 2026-11-23
**Estado:** PARCIAL. La integración de mobiliario y la validación automatizada están hechas, pero las capturas reales todavía muestran sectores vacíos y no se añadieron bordillos, rampas ni fachadas nuevas suficientes para considerar completa la fase.

## Cambios implementados

- Nuevo módulo `frontend/src/simulator/world/UrbanFurnitureLayer.js`: carga progresiva de `street_light.glb` y `bench.glb`, ubicados a lo largo de las líneas de acera OSM. La posición lateral es determinista y la separación sigue el perfil gráfico. Las copias conservan la geometría y los materiales del GLB; no se crean geometrías de mueble por instancia.
- La vista geográfica entrega la densidad del perfil gráfico, publica el conteo de muebles para inspección y cancela la incorporación de modelos si se destruye la escena mientras están cargando.
- La vegetación instanciada y los edificios procedurales existentes se conservan. Se siguen usando las huellas OSM existentes y la variación determinista de fachadas de la Fase 1.1; esta fase no inventa establecimientos ni huellas nuevas.
- Playwright ahora espera a que el mobiliario termine de cargarse antes de tomar las capturas. Las mediciones guardan `urbanFurnitureCount` junto al resto de métricas.

## Biblioteca GLB

| Categoría | Modelos | Resultado en esta fase |
| --- | --- | --- |
| Vivienda | `residential_1f`, `residence_2f` | No colocados como edificios independientes: no hay correspondencia validada con huellas/escala y se conservan los volúmenes procedurales sobre huellas OSM. |
| Comercio | `commercial_store` | No colocado: los datos actuales no identifican qué huellas son tiendas ni su orientación/escala. |
| Vegetación | `tree` | Se mantiene en el sistema existente; además se conservan árboles instanciados de ambientación. |
| Mobiliario | `street_light`, `bench` | Integrados de forma procedural en las líneas OSM de acera disponibles. |
| Señalización | `traffic_signal`, `pedestrian_signal` | No colocados: no hay posiciones verificadas de señales. |
| Otros | `curb`, `barrier` | No colocados. El trazado de acera no aporta suficiente detalle de bordes para ubicar el bordillo GLB sin riesgo de superposición u obstrucción. |

El número de colocaciones de referencia en perfil bajo es: Ruta 9, 0 farolas y 0 bancos; Mercado, 6 farolas y 2 bancos; Centro, 2 farolas y 0 bancos. Los datos de entrada contienen 0 líneas de acera para Ruta 9, 2 para Mercado y 2 para Centro. Esta colocación describe mobiliario procedural sobre trazas OSM, no objetos que OSM haya cartografiado individualmente.

## Capturas reales y comparación

Playwright abrió la aplicación con Chromium/SwiftShader y guardó una carpeta nueva, sin sobrescribir capturas anteriores:

`frontend/artifacts/playwright/phase1_2/urban-detail-1795483583604/`

Vistas generales de cada escenario (cámara tercera persona, minimapa y vehículo):

- Ruta 9: [captura](../frontend/artifacts/playwright/phase1_2/urban-detail-1795483583604/ruta9/tercera-persona-minimapa.png)
- Mercado: [captura](../frontend/artifacts/playwright/phase1_2/urban-detail-1795483583604/mercado-petrolero/tercera-persona-minimapa.png)
- Centro: [captura](../frontend/artifacts/playwright/phase1_2/urban-detail-1795483583604/centro-yacuiba/tercera-persona-minimapa.png)

Capturas de cámara solicitadas:

- Ruta 9, primera persona: [captura](../frontend/artifacts/playwright/phase1_2/urban-detail-1795483583604/ruta9/primera-persona.png)
- Ruta 9, tercera persona conduciendo: [captura](../frontend/artifacts/playwright/phase1_2/urban-detail-1795483583604/ruta9/tercera-persona-conduccion.png)
- Mercado, tercera persona conduciendo: [captura](../frontend/artifacts/playwright/phase1_2/urban-detail-1795483583604/mercado-petrolero/tercera-persona-conduccion.png)
- Centro, tercera persona conduciendo: [captura](../frontend/artifacts/playwright/phase1_2/urban-detail-1795483583604/centro-yacuiba/tercera-persona-conduccion.png)

La captura anterior del Mercado está en [Fase 1.1](../frontend/artifacts/playwright/megafase-a/final/routes-1795482949041/mercado-petrolero/tercera-persona-minimapa.png). La comparación muestra que la vista inicial seleccionada sigue siendo visualmente casi igual: los muebles quedan fuera del encuadre inmediato y el escenario conserva grandes áreas vacías. Las métricas de la escena sí verifican que se cargan 14 elementos en Mercado, 2 en Centro y 0 en Ruta 9; eso no sustituye una toma donde se aprecien ni valida su separación física en campo.

## Validación

- `cd frontend && npm test`: aprobado, 10 archivos de pruebas. Incluye dos pruebas nuevas de muestreo de aceras, separación por perfil y caso sin cobertura OSM.
- `cd frontend && npm run build`: aprobado. El bundle principal queda en 844,57 kB minificado y Vite mantiene el aviso de chunk mayor a 500 kB.
- `cd frontend && npm run test:e2e`: 4/4 aprobadas; se comprobaron selector y carga de las tres rutas, colisión inicial, minimapa, movimiento, frenado, cambio de cámara, muestra GLB y ausencia de errores críticos de consola.
- Resultados y mediciones: `frontend/artifacts/playwright/phase1_2/urban-detail-1795483583604/`.
- En Chromium headless/SwiftShader la muestra fue de 6 FPS en Ruta 9, 8 en Mercado y 6 en Centro. No es una medida de la Iris Plus ni permite afirmar el objetivo de 30 FPS; sí muestra que el modo headless no sirve para certificar rendimiento de hardware.

## Pendiente para completar

- Ruta 9 necesita geometría de acera mapeada o comprobada antes de distribuir mobiliario allí.
- La escena todavía carece de suficientes edificios/huellas visibles en el corredor y las capturas no muestran densidad urbana comparable al objetivo artístico. No se añadieron edificios libres porque no hay huellas que justifiquen su ubicación.
- No se implementaron bordillos continuos, rampas, esquinas, pavimento segmentado, puestos de mercado, paradas, papeleras ni señales colocadas. Tampoco hay validación de despejes peatonales en campo.
- Revisar y mejorar el encuadre de captura solo después de disponer de ubicaciones urbanas verificadas; no se debe presentar un encuadre fabricado como mejora del escenario.
- Medir FPS, temperatura y memoria en el i5/Iris Plus físico y ajustar perfiles con esos datos.

Por estos pendientes, la condición de finalización de Fase 1.2 no se cumple y la fase queda **PARCIAL**.
