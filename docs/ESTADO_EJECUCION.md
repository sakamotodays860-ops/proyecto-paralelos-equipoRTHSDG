# Actualización Sprint J.3.9 — señales con imágenes (2026-11-27)

**PARCIAL.** Se integraron cinco ilustraciones SVG propias en el capítulo 8 con significado, respuesta, ejemplo, atribución y aviso de que la aplicación local debe confirmarse. Las seis páginas de `senales_de_transito_2.pdf` se inspeccionaron visualmente; no se publican sus rasters porque no se identificaron autor/licencia/permisos. Aeropuerto y gestos de agentes quedan fuera con estado pendiente explícito. Menú, diez capítulos, progreso, examen pendiente, tres rutas y 13 prácticas se conservaron.

Validación de esta actualización: `npm test` 27/27; `npm run build` aprobado (877,49 kB chunk principal minificado / 232,58 kB gzip; aviso de Vite >500 kB); `npm run test:e2e` global 28/28 en 21,5 min; caso focal adicional 1/1; `git diff --check` aprobado. Puerto Vite permanece 5174, strictPort; HTTP 200 y listener único del proyecto. Capturas del capítulo 8 y cada ilustración: `frontend/artifacts/playwright/sprint_j3_9/run-1795813214558/`. Ver [informe J.3.9](SPRINT_J3_9_SENALIZACION_VISUAL.md) y [pendientes de imágenes](IMAGENES_SENALES_PENDIENTES.md).

No se declara J.3.9 completa: la autorización de uso de las imágenes raster, el diseño/aplicación local de aeropuerto y la lámina de gestos siguen sin comprobarse. No se inició otro sprint; B.5 permanece **POSPUESTA**.

# Actualización Sprint J.3.10 — 2026-11-27

**Examen teórico: COMPLETADO. Banco activo de 60 preguntas: COMPLETADO en alcance de estudio documental; nueve preguntas permanecen pendientes/excluidas.** Se conservó el historial original de las 27 preguntas y se habilitó el examen conectado al menú aprobado. Banco activo: 20 preguntas anteriores elegibles + 40 propuestas nuevas revisadas, únicas y asignadas a capítulos. Del nuevo JSON, 15 propuestas se excluyeron como duplicadas y cinco quedan pendientes; las cuatro preguntas antiguas pendientes se preservan en archivo. Se conservó el JSON propuesto sin promover su metadato de elegibilidad.

El flujo implementa 20 preguntas aleatorias, alternativas mezcladas, navegación editable, puntuación 5 por correcta y aprobación educativa en 80/100, resultados, revisión y enlace a los diez capítulos existentes. El historial se guarda en `neon-rush-driving-school` en `theoryExamHistory` junto al progreso vigente, con instantáneas de reactivos, ID idempotente y persistencia tras recarga. Las reglas son educativas, no oficiales. B.5 sigue **POSPUESTA**; no se inició B.8.

Pruebas: `npm test` 27/27 archivos aprobados; `npm run build` aprobado (879,49 kB chunk inicial / 233,10 kB gzip; advertencia de chunk >500 kB); `npm run test:e2e` global final 29/29 aprobadas en 24,1 min; E2E focal final 1/1, y el caso aparece aprobado también en la corrida global; `git diff --check` aprobado. La prueba real en Firefox 156 completó 20/20, persistió un intento único e identificable y lo recuperó tras recargar, conservando procedencia por pregunta. Capturas: Playwright en `frontend/artifacts/playwright/sprint_j3_10/run-1795820732713/`; Firefox en `frontend/artifacts/playwright/sprint_j3_10/firefox-historial-persistente.png`.

Informe: [docs/SPRINT_J3_10_EXAMEN_60_PREGUNTAS.md](SPRINT_J3_10_EXAMEN_60_PREGUNTAS.md). Sin cambios a OSM, controles, física, rutas, prácticas, backend, C++/OpenMP/MPI, puerto o commits; se conservaron cambios locales.

---

# Estado de ejecución — Megafase A.2

**Actualizado:** 2026-11-25
**Estado:** parcial. Se agregó la tarjeta de llegada y la distancia restante; Playwright comprueba carga y conducción breve, pero no recorre las rutas completas con entradas del navegador. No se declara completada la Megafase A.

## Rutas

| Ruta | Longitud | Geometría y estado | Pendiente verificable |
| --- | ---: | --- | --- |
| Ruta 9 y Rotonda Los Libertadores | 606,61 m | 22 vértices conectados de OSM; incluye la vía del anillo mapeado y continúa por el troncal norte disponible. Control cerrado llegó al destino sin salir de calzada ni invadir edificios. | Extracto no alcanza Campo Pajoso; restricciones de giro, entradas/salidas y condiciones de campo sin validar. |
| Mercado Barrio Petrolero | 1.088,57 m | 16 vértices por vías conectadas. El destino está en un nodo vial candidato a unos 74,7 m del pin. Control cerrado llegó a ese nodo. | No se confirmó acceso al mercado ni identidad del polígono OSM “Mercado Campesino”; no se representa como el mismo establecimiento. |
| Centro de Yacuiba | 373,40 m | 6 vértices vehiculares. La ruta evita el interior de Plaza 12 de Agosto. Control cerrado llegó al destino. | Accesos e intersecciones requieren validación local. |

## Clasificación

- **COMPLETADA Y PROBADA:** catálogo de tres mapas; carga geográfica con atribución OSM; corredor de colisión derivado del ancho y eje vial; rechazo de huellas de edificios; simulación cerrada del modelo `UrbanVehicleModel` desde inicio hasta radio de destino en los tres recorridos; acelera/frena/cambia de cámara en E2E; minimapa y retorno al selector tras salir.
- **IMPLEMENTADA PERO NO PROBADA:** direccionales/luces en cada ruta; finalización de sesión tras llegada mediante el botón de finalizar; perfiles gráficos bajo/medio/alto en cada perfil físico; instancing de árboles verificado visualmente en capturas headless; tarjeta de llegada y distancia restante implementadas, pero llegada real en navegador pendiente.
- **PARCIAL:** calidad semirrealista, fachadas, carretera e integración del Mercado; recorrido completo en simulación automatizada, pero no Playwright con entradas físicas de punta a punta; colisiones se detectan sobre edificios, límites y corredor vial aproximado.
- **PENDIENTE:** destino validado de Mercado; extender Ruta 9 con geometría verificada hacia Campo Pajoso; bordillos y señalización documentados; pasos peatonales/señales/alumbrado colocados según datos; prueba Playwright completa con dirección y llegada; rendimiento en GPU Iris Plus.
- **BLOQUEADA:** ninguna tarea técnica quedó bloqueada por herramientas; lo que requiere verificación externa es acceso/identidad del mercado, restricciones locales y observación de campo.

## Cambios principales de A.2

- `GeographicDrivingView.js`: textura de suelo y asfalto, guiones de orientación sobre el trazado (aproximación visual, no marcas OSM), árboles de ambientación instanciados desde el GLB existente, perfiles de calidad y sombras moderadas.
- `RoadSurface.js`: prueba de corredor vial a partir de ejes y anchos OSM; la conducción geográfica colisiona si el vehículo sale de la red permitida o entra en huellas de edificios.
- `RouteProgress.js`: el destino requiere proximidad final y al menos 98% del progreso lineal, evitando terminar al pasar cerca del destino al inicio de un trazado cerrado.
- Catálogo/UI: dificultad estimada, modo libre y estructura de modo escuela; exámenes y normativa permanecen deshabilitados.
- Pruebas: todas las rutas se simulan hasta el destino con controles cerrados, manteniendo el vehículo sobre calzada y fuera de edificios. Playwright sigue cubriendo sesión real breve y controles compartidos.

## Pruebas y rendimiento

- `python3 geography/scripts/validate_geography.py`: válido, EPSG:32720, cero errores y referencias colgantes.
- `python3 -m unittest discover -s geography/tests -v`: 7/7 aprobadas.
- `cd frontend && npm test`: 66/66 pruebas aprobadas; la suite geográfica ahora contiene 7 pruebas, incluida conducción cerrada completa de las tres rutas.
- `cd frontend && npm run build`: aprobado; bundle principal 844,56 kB minificado (221,61 kB gzip), con advertencia de chunk grande.
- `cd frontend && npm run test:e2e`: 4/4 aprobadas; captura final conservada en `frontend/artifacts/playwright/megafase-a/final/routes-1795480799815/`.
- Capturas y mediciones headless: `frontend/artifacts/playwright/megafase-a/final/`. SwiftShader no es medición de la GPU física; la captura final muestreó 7–8 FPS (Ruta 9: 8, Mercado: 7, Centro: 8).

## Limitación visual y geográfica

La escena ahora tiene texturas, líneas de orientación y fachadas procedurales con ventanas/puertas; sigue siendo una representación esquemática con pocos edificios OSM y vegetación no georreferenciada. No se generaron GLB nuevos ni se afirmó que el Mercado Campesino sea el Mercado Barrio Petrolero. La distancia y etiquetas de dificultad son estimaciones del extracto, no validación de manejo real.

## Actualización Fase 1.1 (2026-11-23)

Se añadieron variaciones deterministas a fachadas OSM (colores de muro/techo, toldos, cornisas y balcones). Los GLB se inventariaron; se reutiliza el árbol instanciado. Los modelos de comercio/mobiliario/señales no se colocaron porque faltan coordenadas verificadas. Capturas: `frontend/artifacts/playwright/megafase-a/final/routes-1795482949041/`. Ver `docs/FASE1_1_CONSTRUCCION_VISUAL.md`. npm test 66/66; build aprobado; Playwright 4/4. Estado de Fase 1.1: parcial.

## Actualización Fase 1.2 (2026-11-23)

**Estado de Fase 1.2: PARCIAL.** Se integraron `street_light.glb` y `bench.glb` en trazas de acera OSM disponibles mediante `frontend/src/simulator/world/UrbanFurnitureLayer.js`. Perfil bajo produce 6 farolas y 2 bancos en Mercado, 2 farolas en Centro y ninguno en Ruta 9; el extracto de Ruta 9 no contiene aceras. Se añadieron pruebas unitarias para muestreo, densidad y falta de cobertura, además de espera de carga en Playwright y cancelación de carga asíncrona al destruir la vista.

- `cd frontend && npm test`: aprobado (10 archivos de pruebas; incluye las pruebas nuevas de mobiliario).
- `cd frontend && npm run build`: aprobado; bundle principal 844,57 kB con aviso de chunk grande.
- `cd frontend && npm run test:e2e`: 4/4 aprobadas; verifica las tres rutas, HUD/minimapa, colisión inicial, movimiento/frenado, cámaras y modelos; captura guardada en `frontend/artifacts/playwright/phase1_2/urban-detail-1795483583604/`.
- Medición headless SwiftShader: 6 FPS Ruta 9, 8 Mercado, 6 Centro; no representa el hardware físico y no valida el objetivo de 30 FPS.
- Las capturas reales todavía muestran vacíos importantes; la comparación con Fase 1.1 no prueba una mejora perceptible desde el encuadre inicial. Sin aceras en Ruta 9, huellas cercanas suficientes ni ubicaciones verificadas, no se añadieron edificios, puestos, señales o bordillos de forma arbitraria. Faltan rampas, esquinas y validación de despejes.
- Informe completo, catálogo GLB, capturas y pendientes: `docs/FASE1_2_DETALLADO_URBANO.md`.

## Actualización Fase 1.3 (2026-11-23)

**Estado de Fase 1.3: COMPLETADA en alcance visual; datos nuevos distinguidos de OSM.** Se añadió `UrbanCityGenerator.js`, que genera parcelas de ambientación reproducibles a lo largo de carreteras existentes, con despejes frente a calzadas, aceras y huellas OSM. Las parcelas se marcan como aproximaciones visuales no verificadas; las rutas, geometría OSM y colisiones no se modificaron. La capa utiliza casas y tiendas con fachadas, ventanas, puertas, techos variados, letreros ficticios, jardines, muros bajos, árboles, bancos, papeleras, puestos del Mercado, farolas y autos decorativos.

- Conteos en el perfil de Playwright: Ruta 9, 120 parcelas/22 tiendas; Mercado, 200/137; Centro, 87/37. Draw calls: 125/156/152. El detalle de fachadas usa LOD espacial de 320 m e instancing.
- `cd frontend && npm test`: 12/12 aprobadas, incluida prueba de distribución reproducible y despejes a ejes viales, aceras y huellas.
- `cd frontend && npm run build`: aprobado, con aviso persistente de bundle principal de 845,15 kB.
- `cd frontend && npm run test:e2e`: 4/4 aprobadas; comprueba rutas, movimiento, frenado, colisión antes/después, cámaras, minimapa, salida/cambio de ruta y genera vistas de conducción y panorámicas.
- Evidencia real y métricas: `frontend/artifacts/playwright/phase1_3/city-build-1795486154494/`. Comparación antes/después incluida en `docs/FASE1_3_AMBIENTACION_URBANA.md`.
- SwiftShader observó 3–5 FPS; no representa la Iris Plus y no certifica el objetivo de 30 FPS. La medición en hardware físico queda pendiente.
- Verificación de campo, identidad/acceso del Mercado y precisión de ocupación de parcelas siguen pendientes; los elementos procedurales se mantienen etiquetados y no se presentan como cartografía real. No se inicia la Fase 2.

## Actualización Fase 1.4 (2026-11-24)

**Estado de Fase 1.4: IMPLEMENTADA Y VALIDADA EN NAVEGADOR; realismo y rendimiento físico siguen pendientes.** La comparación visual sí muestra cambios perceptibles frente a Fase 1.3: desapareció el panel de biblioteca, se alineó el modelo del vehículo con el rumbo, se ajustaron cámara e inicio sobre la misma polilínea OSM, y se añadieron bordes y pasos peatonales aproximados. Ventanas laterales, escala más contenida y separación vial mejoran los lotes procedurales. La fuente OSM, la colisión y la física no se alteraron.

- `cd frontend && npm test`: 12/12 suites aprobadas.
- `cd frontend && npm run build`: aprobado; aviso persistente de chunk principal >500 kB.
- `cd frontend && npm run test:e2e`: 4/4 aprobadas, incluidas validaciones de las tres rutas, movimiento/frenado/cámara, GLB, panel retirado y orientación del modelo.
- Capturas reales de Chromium y métricas: `frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/`; las imágenes anteriores de Fase 1.3 no se sobrescribieron. Comparación y accesos directos en `docs/FASE1_4_RENOVACION_VISUAL.md`.
- Métricas headless: 128–145 draw calls, 38.438–99.174 triángulos y 4–6 FPS SwiftShader. No es una medición de Intel Iris Plus; el rendimiento físico queda sin validar.
- Siguen pendientes verificación local del Mercado, del tránsito/señalización y los vacíos donde el extracto OSM no proporciona calles o parcelas. Las franjas peatonales son visuales, no normativas. No se inició Fase 2.

## Actualización Megafase B.1 — tráfico inteligente (2026-11-24)

**Estado B.1: IMPLEMENTADA Y VALIDADA EN PLAYWRIGHT; rendimiento físico y condiciones locales pendientes.** Se integró tráfico autónomo limitado sobre ciclos de calles conectadas derivadas del grafo y geometría OSM; no se modificó el mapa, el vehículo controlado por el jugador ni el backend. Los límites configurables son Ruta 9: 3 autos/4,0–7,1 m/s; Mercado: 4/2,8–5,2 m/s; Centro: 5/2,4–4,6 m/s. Son parámetros visuales, no aforos reales.

- Arquitectura y auditoría GLB, comportamiento, pruebas, métricas, comparativa y límites: `docs/MEGAFASE_B1_TRAFICO_INTELIGENTE.md`.
- `cd frontend && npm test`: 13/13 suites aprobadas, incluidas las nuevas de tráfico.
- `cd frontend && npm run build`: aprobado. Chunk geográfico 94,93 kB minificado/30,75 kB gzip. Persiste la advertencia del bundle principal de 845,33 kB/221,82 kB gzip.
- `cd frontend && npm run test:e2e`: 4/4 aprobadas, en 3,0 min con Chromium headless. Se amplió el timeout UI a 60 s (capturas ~28 s) y el test geográfico a 300 s por la lentitud de SwiftShader.
- Capturas nuevas reales (vistas de conducción, primera persona, panorámica y encuadre de tráfico): `frontend/artifacts/playwright/phase_b_1/traffic-1795558064832/`. Métricas por zona en `*/performance-headless.json`; comparación con la captura Fase 1.4 `frontend/artifacts/playwright/phase1_4/urban-renewal-1795552461011/`.
- Renderer headless reportó 2–6 FPS, 128–459 draw calls y 45.534–110.826 triángulos; las vistas de encuadre de agentes no equivalen al encuadre de conducción. SwiftShader no representa la Intel Iris Plus G1, así que el rendimiento en el equipo objetivo continúa sin medir.
- El mapa no contiene semáforos OSM en estas zonas. Se prueba la detención con señales rojas explícitas sintéticas; no se presenta como señalización local. Se reutiliza el constructor de autos de `Car.js`; la biblioteca no contiene GLB de tráfico. Los estilos taxi/comercial son genéricos. Solo las vías que forman ciclos conectados reciben circulación.
- Permanecen pendientes verificación de campo del Mercado, giros/normativa, rendimiento físico y validación visual prolongada. **No se inició B.2.**

## Actualización Megafase B.2 — semáforos e intersecciones (2026-11-24)

**Estado B.2: IMPLEMENTADA Y VALIDADA EN PRUEBAS AUTOMATIZADAS; presencia real y reglas locales no verificadas.** Se enlazó el tráfico B.1 a un controlador cíclico de semáforos ilustrativos en cada zona. Los agentes frenan progresivamente y esperan ante rojo; el HUD presenta aviso y distancia al jugador y registra cruce en rojo sin aplicar frenado automático. El GLB existente `traffic_signal.glb` se reutiliza con transformación del clon visual; no se alteró el asset ni la cartografía.

- Nodos ancla de simulación: Ruta 9 `13592069518`; Mercado `1682159228`; Centro `3403145754`. No son semáforos confirmados por OSM ni campo. No se colocan luces dentro de rotondas.
- `cd frontend && npm test`: 14/14 pruebas aprobadas; cobertura nueva de ciclos, fases, avisos, cruce y parada de agentes.
- `cd frontend && npm run build`: aprobado; permanece aviso de chunk principal de ~846 kB.
- `cd frontend && npm run test:e2e`: 4/4 aprobadas. Capturas reales en `frontend/artifacts/playwright/phase_b_2/signals-1795560716776/`, con vistas de conducción, panorámicas y cruces semaforizados para las tres zonas. Capturas B.1 preservadas para comparación.
- SwiftShader: se midieron 128 draw calls/45.534 triángulos en Ruta 9, 356/112.466 en Mercado y 475/59.534 en Centro, a 2–6 FPS; no mide Intel Iris Plus G1. Rendimiento físico, ubicación de semáforos y regulación vial quedan por validar. Informe técnico: `docs/MEGAFASE_B2_SEMAFOROS_INTERSECCIONES.md`.
- No se modificó backend, física, trazados ni etiquetas OSM. No se avanzó a B.3.

## Actualización Megafase B.3 — peatones y movilidad urbana (2026-11-24)

**Estado B.3: IMPLEMENTADA Y VALIDADA EN PRUEBAS AUTOMATIZADAS; rendimiento físico y condiciones locales pendientes.** Se añadieron personajes procedurales instanciados, rutas de acera OSM y recorridos simulados, animación de caminar/espera, evasión de obstáculos, separación, cruces educativos ligados a la ventana peatonal de B.2, cesión de tráfico B.1 y aviso de riesgo para el jugador. Los datos OSM, backend y física del automóvil no se modificaron.

- `cd frontend && npm test`: 15/15 archivos de pruebas aprobados (8 casos de peatones). `npm run build`: aprobado con advertencia de bundle principal de 847,33 kB. `npm run test:e2e`: 4/4 aprobadas en 3,6 min, incluyendo carga de las tres zonas, movimiento peatonal, cruces y generación de capturas.
- Evidencia nueva: `frontend/artifacts/playwright/phase_b_3/pedestrians-1795563897218/`. Se preservaron capturas previas; las nuevas incluyen cada cruce, vista panorámica, primera/tercera persona y tráfico.
- Conteos en la ejecución: Ruta 9 5 peatones/14 recorridos simulados y 0 aceras OSM; Mercado 10/16 (2 OSM); Centro 9/20 (2 OSM). Cada zona muestra un cruce didáctico simulado. Mercado registró 14 cesiones del tráfico a peatones.
- SwiftShader reportó 2–4 FPS, 130–483 draw calls y 47.694–122.216 triángulos. No representa la Intel Iris Plus G1; rendimiento físico sin validar. Verificación de campo, ubicación de cruces/reglas y abundancia de aceras siguen pendientes. Informe completo: `docs/MEGAFASE_B3_PEATONES.md`. No se inició B.4.

## Actualización Megafase B.4 — normativa vial educativa (2026-11-24)

**Estado B.4: PARCIAL.** Se leyó la guía local de tres páginas y se contrastó con la compilación alojada por el Ministerio de Gobierno (D.L. 10135 elevado por Ley 3988, R.S. 187444) y el PDF Ley 165 alojado por ABC. Se registró discrepancia de ficha en Gaceta (encabezado 10735 vs portada ministerial 10135), generalizaciones de velocidad y prioridad en la guía, y falta de manual completo de señalización. No se atribuyen señales ni límites a calles reales de Yacuiba sin verificación.

- Código nuevo: `frontend/src/simulator/education/TrafficRuleRegistry.js`, `DrivingRuleEngine.js`; `frontend/src/components/TrainingRoadSignLayer.js`; integración HUD/sesión en `UrbanPracticeController.js`, `UrbanDrivingView.js` y `screens.js`. PARE y CEDA solo existen en ejercicios de vía sintética; son reglas educativas, no infracciones reales.
- Semáforos B.2 y peatones B.3 se reutilizan. Eventos rojos/riesgos actuales siguen marcados simulados. `SpeedLimitResolver` deja desconocido si no hay origen aplicable y verificado; no se derivan límites de velocidad del tope técnico ni de la clase OSM.
- `cd frontend && npm test`: 16/16 archivos; `npm run build`: aprobado con advertencia del bundle principal 848,31 kB (>500 kB); `npm run test:e2e`: 5/5 aprobadas en 3,9 min. E2E verificó detención PARE correcta, continuación, reinicio, omisión y score interno 92/100; también cargó las tres rutas.
- Capturas reales nuevas: `frontend/artifacts/playwright/phase_b_4/education-1795567722135/` y `frontend/artifacts/playwright/phase_b_4/routes-1795567570023/`. SwiftShader 2–5 FPS y 130–483 draw calls (no equivalen a Intel Iris Plus).
- Sprint B.4.1: COMPLETADO en su alcance de ejercicio sintético; CEDA y las señales didácticas se mantienen fuera de OSM. El catálogo oficial completo, CEDA geográfico, límites reales, prioridad local, colisión peatón-jugador, giros evaluables, rotonda de práctica, estacionamiento, modos de aprendizaje/examen y persistencia siguen pendientes. Addenda y evidencia B.4.1: `docs/MEGAFASE_B4_1_CEDA.md`.
- No se inició B.5 ni B.6.

## Sprint B.4.2 — giros, direccionales e intersecciones (2026-11-24)

**Estado: IMPLEMENTADA Y VALIDADA EN ALCANCE EDUCATIVO SINTÉTICO; B.4 general continúa PARCIAL.** Se agregó evaluación de trayectoria de giros, indicadores evaluados por lado/anticipación ajustable, luces ámbar intermitentes en el auto y escenarios técnicos de cruce y rotonda sintéticos. Se conservan Q/E, HUD, física del vehículo, B.1–B.3 y geometría OSM; los umbrales son didácticos y las escenas no describen geografía real.

- `cd frontend && npm test`: 17/17 archivos aprobados, incluidas 10 subpruebas B.4.2.
- `cd frontend && npm run build`: aprobado; bundle principal 850,42 kB (223,30 kB gzip), con advertencia >500 kB.
- Playwright específico de B.4.2: 3/3 aprobadas. `npm run test:e2e` global: 9/9 aprobadas en 6,8 min (Chromium headless).
- Capturas reales de la validación global: `frontend/artifacts/playwright/phase_b_4_2/1795574253388/`. Se conservaron los artefactos de las fases anteriores.
- Detalle: `docs/MEGAFASE_B4_2_GIROS_INTERSECCIONES.md`.
- No se evalúan salidas de la rotonda OSM de Ruta 9 porque el recorrido candidato no contiene maniobras/restricciones validadas suficientes. Sigue pendiente validar maniobras geográficas y medir FPS en Intel Iris Plus real.

**No se avanzó a B.5.**

## Sprint B.4.3 — estacionamiento y reversa (2026-11-24)

**Estado: PARCIAL; el ejercicio de batería fue conducido y validado en Playwright en zona sintética.** Se continúa sobre el motor educativo con validación de huella orientada, marcha R/D, freno de estacionamiento ya soportado por la física, contactos tipados y deduplicados e instructor contextual. No se alteraron OSM, B.1–B.3, PARE, CEDA, giros ni backend.

- `cd frontend && npm test`: 18/18 suites aprobadas.
- `cd frontend && npm run build`: aprobado; chunk principal ~851 kB, advertencia >500 kB.
- `cd frontend && npm run test:e2e`: 10/10 aprobadas en 7,6 min; maniobra física, evaluación completa y reinicio pasaron.
- `git diff --check`: aprobado.
- Capturas nuevas en `frontend/artifacts/playwright/phase_b_4_3/`, preservando las fases anteriores.
- B.4.3B completó paralelo y entrada en reversa en escenarios sintéticos; siguen pendientes validación de campo y medición física en Intel Iris Plus. No se inició B.4.4 ni B.5.

## Sprint B.4.3B — paralelo y entrada en reversa (2026-11-25)

**Estado B.4.3B: COMPLETADO; B.4 continúa PARCIAL.** Se añadieron dos modalidades seleccionables sin sustituir batería: paralela entre vehículos y batería que exige entrar en reversa. El detector existente evalúa cruce de límite en R, posición longitudinal, eje de orientación, distancia al bordillo, direccional y freno. Los autos estacionados y el bordillo son obstáculos geométricos que detienen el vehículo y penalizan contactos.

- `cd frontend && npm test`: 18/18 suites aprobadas; se añadieron casos de entrada frontal rechazada, reversa real, distancia lateral y longitudinal y colisiones de vehículos/bordillo.
- `cd frontend && npm run build`: aprobado; chunk principal 851,16 kB con aviso >500 kB.
- Playwright específico `phase4_3b-parking-modalities.spec.js`: 2/2 aprobadas; ambos ejercicios se conducen y reinician.
- `cd frontend && npm run test:e2e`: 12/12 aprobadas en 8,2 min; `git diff --check`: aprobado.
- Capturas: `frontend/artifacts/playwright/phase_b_4_3b/`. Informe: `docs/MEGAFASE_B4_3B_ESTACIONAMIENTO_COMPLETO.md`.
- No se modificó OSM ni la normativa. Rendimiento en Iris Plus, validación de campo, ignition/apagado de motor y física continua de colisiones siguen pendientes. No se inició B.4.4 ni B.5.

## B.4.4 — Escuela de conducción
Estado: PARCIAL. Se integraron módulos educativos, progresión local versionada e inicio de secuencia de seis prácticas separadas. La validación de navegador de toda la secuencia integral queda pendiente. Ver docs/MEGAFASE_B4_4_ESCUELA_CONDUCCION.md.
Validación B.4.4 (25-11-2026): `npm test` 19/19, `npm run build` aprobado con aviso del bundle principal, E2E específico del sprint 3/3 y `git diff --check` aprobado. La batería E2E completa tuvo 8/15 aprobadas en su corrida; se corrigió y aisló el test de menú y se repitió B.4.4, pero no se repitió la batería completa. Persisten fallos E2E en fase geográfica, direccional derecha y estacionamiento paralelo. B.4.4 permanece PARCIAL porque la secuencia integral completa no se automatizó.

## Sprint B.4.4A — estabilización de la escuela (2026-11-25)

**B.4.4A: COMPLETADO en alcance educativo sintético.** `npm test`: 19/19; build aprobado (bundle principal 866 kB, advertencia >500 kB); `git diff --check` aprobado; `npm run test:e2e`: **16/16 aprobadas en 11,9 min** después de los últimos cambios. La secuencia de seis etapas condujo y guardó cada resultado y restauró historial/progreso tras recarga. OSM, giro derecho, estacionamiento paralelo y PARE aprobaron globalmente sin tocar geometría ni los criterios físicos. Evidencias: `frontend/artifacts/playwright/phase_b_4_4a/run-1795607521433/`. B.4 general sigue **PARCIAL** por normativa y maniobras geográficas no verificadas. Informe: `docs/MEGAFASE_B4_4A_ESTABILIZACION.md`. No se inició B.5.

## Sprint B.4.5 — integración educativa geográfica (2026-11-25)

Se conectó `UrbanPracticeController` con métodos de la instancia `GeographicDrivingView` para que las señales simuladas y riesgos peatonales B.2/B.3 alcancen al motor educativo en modo geográfico. Antes, esos métodos estaban expuestos solo en el nodo DOM, aunque el controlador los invocaba sobre la instancia; corregido. Se añadió toggle de ayudas, observador de trayectoria no legal, posición local y progreso para eventos simulados, resumen parcial/realmente completado y limpieza al reiniciar/desmontar. No se modificó OSM. Matriz y limitaciones: `docs/MEGAFASE_B4_5_INTEGRACION_GEOGRAFICA.md`; alcance normativo actualizado en `docs/NORMATIVA_TRANSITO_BOLIVIA.md`.

`npm test`: 20/20 suites aprobadas. `npm run build`: aprobado; bundle principal 866,39 kB minificado / 227,67 kB gzip con aviso >500 kB. `git diff --check`: aprobado. `npm run test:e2e`: 17/18 en 14,4 min; las E2E nuevas de B.4.5 pasaron. Falló el test preexistente de paralelo por orientación (0,533 rad ante umbral 0,18 en 15 s); repetido aislado pasó 1/1. La E2E geográfica de tres rutas también aprobó globalmente (2,4 min) tras corregir el montaje persistente del canvas y minimapa. Evidencia nueva: `frontend/artifacts/playwright/phase_b_4_5/run-1795613058357/`. B.4.5 queda **PARCIAL** hasta que la batería global sea estable; B.4 general continúa **PARCIAL** por verificaciones de campo/normativas pendientes. Informe: `docs/MEGAFASE_B4_5_INTEGRACION_GEOGRAFICA.md`. No se inició B.5/B.6.

## Sprint B.4.5A — estabilización y rendimiento (2026-11-25)

**Estado B.4.5A: PARCIAL.** Se añadió diagnóstico activable en sesión geográfica, descarga JSON con identificación del renderer y carga diferida de `Race`. La práctica de estacionamiento paralelo mantiene un fallo intermitente dentro de la suite global. La herramienta ha sido probada en Chromium headless/SwiftShader; el equipo Intel Iris Plus queda pendiente de medición manual.

- `npm test`: 21/21; `npm run build`: aprobado, 807,39 kB minificados / 211,38 kB gzip para chunk inicial. `Race` se separa en chunk de 60,31 kB; sigue la advertencia de Vite >500 kB.
- E2E global más reciente: 16/19 en 13,4 min. Fallaron giro izquierdo por score 95/100, rotonda y paralelo por `curb-distance`. La E2E del diagnóstico/JSON pasó aislada; paralelo también pasó aislado tras cambiar la comprobación de ángulo a evaluación RAF en navegador.
- Captura/muestra: `frontend/artifacts/playwright/phase_b_4_5a/run-1795617977600/`. SwiftShader: 27 FPS medio, p10 18, frame 37 ms, 134 draw calls, 47.742 triángulos, 3 vehículos y 5 peatones. No extrapolar a GPU Intel.
- Informe y procedimiento de medición física: `docs/MEGAFASE_B4_5A_ESTABILIDAD_RENDIMIENTO.md`.
- Sin cambios de OSM, backend o umbrales de puntuación. No se crearon commits ni se inició B.5/B.6. B.4.5 y B.4 siguen **PARCIALES**.

## Sprint B.4.5B — estabilización de pruebas/render (2026-11-25)

Se estabilizaron los E2E de giro izquierdo, rotonda y estacionamiento con una modalidad de pasos fijos disponible solo en DEV y mediante parámetro de test. El vehículo sigue conduciéndose con controles reales; no se alteraron físicas ni umbrales. Se corrigió el waypoint de ingreso en reversa. Se añadió lectura diagnóstica del framebuffer WebGL porque el screenshot del compositor headless/SwiftShader deja el canvas uniforme aunque Three.js sí dibuja la escena. Informe: `docs/MEGAFASE_B4_5B_ESTABILIZACION_FINAL.md`.

`npm test`: 21/21; build aprobado (bundle inicial 807,39 kB / 211,38 kB gzip, aviso >500 kB); `git diff --check` aprobado al cierre. E2E focalizados: 4/4, reversa 1/1 y batería 1/1. Suite E2E global: **19/19 aprobadas en 11,0 min** tras ajustar el punto de inicio del giro en el test de batería. Evidencias: `frontend/artifacts/playwright/phase_b_4_5b/`, corrida final `run-1795623703959/`. SwiftShader no representa la Iris Plus; medición física pendiente. No se inició B.5/B.6.

## Megafase B.6 — audio urbano y del vehículo (2026-11-25)

Implementado sobre el AudioManager Web Audio compartido y adaptadores de motor, tráfico y ambiente; agrega ajustes persistentes y controles durante conducción, sonidos sintetizados (motor, bocina, freno, direccionales, colisión, tráfico cercano) y fondos diferenciados por perfil Ruta 9/Mercado/Centro. No se modificaron física, geografía OSM ni backend. `npm test` 22/22; `npm run build` aprobado (817,30 kB minificados / 213,56 kB gzip; aviso de chunk grande); E2E B.6 enfocado 1/1. Suite global Playwright: **18/20 aprobadas en 12,0 min**. El E2E B.6 y la carga de tres rutas pasaron; fallaron dos pruebas de batería educativa por posición final fuera del margen (`z=-8,46` y `z=-8,296`). El test de batería pasó aislado; la secuencia integral también quedó sin validar en la corrida global. Capturas de UI/escena, que no demuestran sonido audible: `frontend/artifacts/playwright/phase_b_6/run-1795627307661/`. La escucha en dispositivo físico, calidad sonora y medición Iris Plus siguen pendientes; por eso B.6 queda **PARCIAL**. Informe: `docs/MEGAFASE_B6_AUDIO_URBANO.md`; B.5 continúa pospuesta.

## Sprint B.6.1 — estabilización E2E (2026-11-25)

Se rastrearon las dos fallas de batería de la suite global a sincronización por sleeps del reloj real con RAF variable; ambas habían terminado cerca de la plaza pero fuera de su margen (`z=-8,46` y `z=-8,296`). Se reutilizó el modo DEV de pasos fijos con controles reales y estados observables en ambos recorridos, incluyendo avance hasta velocidad física estacionaria al frenar. Sin cambios de física, evaluación, OSM o audio. `npm test` 22/22; build aprobado; dos E2E enfocadas aprobadas. `npm run test:e2e`: **20/20 aprobadas en 10,9 min**; `git diff --check`: aprobado. La geográfica pasó 1/1 aislada y en suite. Capturas de regresión: `frontend/artifacts/playwright/phase_b_4_3/revalidation-1795633016175/` y `frontend/artifacts/playwright/phase_b_4_4a/run-1795633091852/`. Estabilización B.6.1 completa en alcance automatizado; la escucha real sigue pendiente. B.5 continúa **POSPUESTA**. Informe: `docs/MEGAFASE_B6_1_ESTABILIZACION.md`.

## Megafase B.7 — computación paralela (2026-11-25)

Auditoría y validación completadas sobre el motor nativo C++17/OpenMP/MPI ya integrado; no se duplicó ni modificó la simulación, física, OSM, audio o escuela. Antes y después de documentar: `npm test` 22/22, build aprobado, E2E 20/20 (12,6 y 13,3 min) y backend service 8/8; CTest host 1/1. El clúster Docker compila OpenMP/MPI y pasa CTest 4/4, verificación DNS/SSH, 5/5 pruebas distribuidas y barrido de rendimiento secuencial/OpenMP/MPI; `git diff --check` limpio. Con 2.000 vehículos × 100 pasos: OpenMP 4 hilos 1,67×; MPI 2 y 3 procesos 1,26× y 1,55× en tres contenedores del mismo host. Son mediciones sintéticas cortas, no FPS ni escalabilidad de nodos físicos. MPI se mantiene fuera del bucle de navegador; JavaScript conserva la conducción y el render. Informe: `docs/MEGAFASE_B7_COMPUTACION_PARALELA.md`. B.5 sigue **POSPUESTA**; no se inició B.8.

## Corrección crítica — escenario al iniciar sesión geográfica (2026-11-25)

**Estado: corregida y validada automatizadamente en Mercado Barrio Petrolero, Ruta 9 y Centro de Yacuiba.** `GeographicDrivingView` escribía `data-player-signal-state` en el contenedor `.urban-world`. El selector del HUD `root.querySelector('[data-player-signal-state]')` encontraba primero ese contenedor en lugar del `<strong>` y su actualización de `textContent` retiraba del DOM el canvas Three.js y el minimapa. La escena/render loop no se destruían; el canvas perdía montaje.

La vista ahora usa `data-view-player-signal-state`, evitando la colisión del selector. El test E2E verifica el canvas conectado, contexto WebGL válido, dimensiones, draw calls, triángulos y diversidad de color leída desde un `WebGLRenderTarget` temporal antes/después de iniciar y en pausa/reanudación. La lectura offscreen evita el falso negativo del back buffer predeterminado bajo Chromium/SwiftShader.

- `npm test`: 22/22 aprobadas; `npm run build`: aprobado (permanece aviso de bundle principal >500 kB).
- `npm run test:e2e`: 21/21 aprobadas en 14,8 min; incluye las tres rutas, conducción, pausa/reanudación y cambios de cámara.
- `git diff --check`: aprobado.
- Capturas previas/post inicio y PNG/JSON de framebuffer: `frontend/artifacts/playwright/render-session-transition-1795659160997/`.
- Informe: `docs/CORRECCION_RENDERIZADO_SESION.md`. No se tocaron OSM, física, reglas educativas, tráfico, peatones, audio ni sistemas C++/OpenMP/MPI. Rendimiento en GPU Iris Plus física pendiente. No se inició B.8.

## Sprint UI.1 — replicación del menú HTML original (2026-11-25)

**Estado: COMPLETADO Y VALIDADO AUTOMATIZADAMENTE.** Se replicó la composición del HTML interactivo con paisaje Canvas 2D decorativo, automóvil SVG, título extruido/inclinado, tarjetas de modos, botones, modal oscuro, responsive escritorio/móvil y adaptación cromática del HUD real. Se conectaron modos a Escuela, rutas y evaluación integral; volumen, calidad y esquema de teclado actualizan preferencias reales. El arranque guiado conserva el panel educativo como punto de entrada previo a la Escuela para no quitar los accesos ya usados por la aplicación. Los círculos 30/60/40 se identifican como referencias visuales, no límites legales.

- `npm test`: 22/22; `npm run build`: aprobado (aviso de bundle inicial 826,74 kB, >500 kB); `npm run test:e2e`: 22/22 en 19,9 min; `git diff --check`: limpio.
- La E2E UI.1 comprueba escritorio y móvil, cancelación/guardado de preferencias, modos, configuración, esquema flechas/WASD, inicio/cámara en las tres rutas, lectura real de framebuffer y pausa/reanudación en Mercado.
- Evidencia comparativa y sesiones: `frontend/artifacts/playwright/ui1-menu-1795663588768/`, incluida captura del HTML original en `menu/referencia-html-original.png`.
- Informe: `docs/SPRINT_UI_1_REPLICACION_DISENO.md`. No se alteraron OSM, físicas, colisiones, tráfico, peatones, reglas, backend ni computación paralela. El mando educativo continúa sin soporte y las fuentes Barlow remotas necesitan conectividad; ambos límites se describen en el informe.
- No se avanzó a B.8, no se crearon commits ni se descartaron cambios locales.

## Sprint UI.2 — conexión del menú interactivo (2026-11-26)

**UI.2: COMPLETADO en navegación funcional automatizada.** Se conectaron las tarjetas de modo con la Escuela existente, la práctica integral existente y el selector real de tres rutas; se persistió el modo y se reutilizaron AudioManager, preferencias de teclado, perfil y calidad Three.js en el diálogo del menú. La Escuela no inicia una lección sola y Evaluación muestra primero las instrucciones de la secuencia integral. Se mantuvo el diseño del menú; el único ajuste CSS hace desplazable el diálogo en ventanas pequeñas. Se añadió el retorno Menú principal desde el tablero educativo y se conservaron las rutas de salida/abandono existentes.

Validación final: `npm test` **22/22**; `npm run build` aprobado (advertencia Vite por chunk inicial 828,90 kB > 500 kB); `npm run test:e2e` **22/22 en 19,2 min**; `git diff --check` aprobado. Los E2E de UI.2 comprobaron cambios de modo, persistencia, selección manual de lección, inicio real de secuencia integral, configuración de audio/calidad/teclas y conducción/framebuffer Three.js en Ruta 9, Mercado y Centro. Capturas: `frontend/artifacts/playwright/ui1-menu-1795696246490/`. Informe: `docs/SPRINT_UI_2_CONEXION_NAVEGACION.md`. No se modificaron OSM, física, backend, tráfico/peatones, ni módulos C++/OpenMP/MPI. B.5 permanece **POSPUESTA**; no se inició B.8.

## Sprint UI.3 — controles, reversa, cámara e interfaz (2026-11-26)

**UI.3: COMPLETADO Y VALIDADO AUTOMATIZADAMENTE.** Se habilitó el uso concurrente de WASD y flechas, manteniendo reversa a través de la marcha real R y el selector existente; C cambia de forma verificable la cámara entre primera y tercera persona en Ruta 9, Mercado y Centro sin cambiar estado/posición/velocidad del vehículo. Se retiraron los dos mensajes de interfaz especificados y se conservaron ayudas educativas y diagnóstico de rendimiento. La entrada no captura teclas mientras se editan controles y libera acciones mantenidas al perder foco/visibilidad. Playwright se configuró para reutilizar Vite en `localhost:5174` con puerto estricto.

Validación: `npm test` **22/22**; `npm run build` aprobado (chunk inicial 828,49 kB minificado / 216,94 kB gzip, aviso >500 kB); `npm run test:e2e` **22/22 en 19,8 min**; `git diff --check` aprobado. La E2E geográfica ejercitó ambos esquemas de movimiento, frenado, maniobra real en reversa, ayudas, diagnóstico/descarga y cambio real de cámara en las tres rutas. El servidor `http://localhost:5174` respondió HTTP 200 y quedó activo. Evidencia de esta corrida: `frontend/artifacts/playwright/render-session-1795702431946/`; prueba de inicio/pausa/reanudación: `frontend/artifacts/playwright/render-session-transition-1795703232433/`. Informe: `docs/SPRINT_UI_3_CONTROLES_CAMARAS_INTERFAZ.md`. Chromium/SwiftShader no sustituye una medición en Iris Plus o una comprobación manual de Firefox; el proxy al backend `127.0.0.1:4174` no estaba disponible. Se conservaron todos los cambios locales; no se creó commit ni se inició B.8.

## Sprint J.1 — mejora integral de conducción urbana (2026-11-26)

**J.1: PARCIAL.** La auditoría por requisito y su clasificación están en `docs/SPRINT_J1_JUGABILIDAD_CONDUCCION.md`. Se conservaron el motor de conducción/transmisión, controles base, progreso por polilínea, reglas educativas, TrafficAI, `SignalController`, capas de peatones/tráfico, HUD, audio, ayudas y menú. Se corrigieron la exposición/explicación de R/D, la falta de seguimiento GPS y vista expandida, instrucciones de próxima maniobra, prioridad de avisos, rechazo silencioso de movimiento fuera del corredor y proximidad lateral de los postes de semáforo educativos. Se añadieron pruebas de reversa con giro, modos del minimapa, guía geométrica, planificador seguro de recuperación y sincronía entre color visible/controlador.

Validación: `npm test` **24/24**; `npm run build` aprobado (chunk inicial 829,88 kB minificado / 217,38 kB gzip, aviso >500 kB); `npm run test:e2e` **23/23 en 21,0 min**; `git diff --check` aprobado. Vite se mantuvo en `http://localhost:5174`, HTTP 200, y Firefox se abrió en esa URL. E2E usa Chromium/SwiftShader. Evidencia de las tres zonas, GPS, guía, reversa/cámaras: `frontend/artifacts/playwright/render-session-1795709132133/`; bloqueo/recuperación real: `frontend/artifacts/playwright/sprint_j_1/run-1795710110713/`.

Quedan pendientes de verificación visual en Firefox la referencia concreta (no se adjuntó el archivo de imagen mencionado), señalización legible en todos los encuadres, escala/ancho de carril en GPU física, objetos fuera de la trayectoria en la escena exacta y comprobación normativa/de campo. Los anchos viales son estimaciones OSM; no se modificó geografía. Por esas limitaciones J.1 permanece PARCIAL. B.5 sigue **POSPUESTA**; no se inició B.8 ni la Megafase C. Sin commits; se conservaron los cambios locales.

## Sprint J.1A — distribución del HUD (2026-11-26)

**COMPLETADO según los criterios funcionales automatizados.** El minimapa conserva su canvas, modos seguir/vista general y control de tamaño. El mensaje de peatones ahora fluye debajo del mapa y se desplaza junto con su cambio de tamaño. Diagnóstico e instructor existentes comparten columna inferior izquierda: el diagnóstico aparece encima al activarse y no reserva hueco al ocultarse. No se modificaron muestreador, origen de datos, renderer, cámara, controles, física, OSM ni reglas educativas. La E2E nueva prueba geometría real de los elementos, descarga JSON, expansión/reducción, seguimiento del coche, cambio de cámara y continuidad de render en las tres rutas y tres tamaños de pantalla. Capturas: `frontend/artifacts/playwright/sprint_j_1a/run-1795720680830/`. Informe: `docs/SPRINT_J1A_DISTRIBUCION_HUD.md`.

Validación: `npm test` **24/24**; `npm run build` aprobado (aviso Vite por chunk >500 kB); `npm run test:e2e` **24/24 en 24,2 min**; `git diff --check` aprobado. La prueba geográfica tarda 4,5–4,6 min y su timeout se ajustó a siete minutos sin cambiar acciones ni aserciones. `http://localhost:5174` responde HTTP 200. La automatización usa Chromium/SwiftShader. Firefox no pudo iniciarse: el paquete Snap informa que `snap-confine` rehúsa continuar sin AppArmor activo; por ello queda pendiente la inspección gráfica directa en ese navegador, no cubierta por las comprobaciones funcionales. Sin medición en GPU física. Sin cambios al menú, OSM o sistemas nativos; sin commits.

### Sprint J.2 — controles y pruebas prácticas con conos (2026-11-26)

**Estado: PARCIAL.** Se separó el freno de servicio Espacio del comportamiento S/↓ (frenado hacia delante y reversa tras sostenerlo ya detenido); P queda como freno de estacionamiento. Se hizo gradual la dirección y se comprobó el seguimiento cerrado de las tres rutas después de ajustar sensibilidad y respuesta para no perder el corredor OSM.

Se añadieron tres variantes escolares de estacionamiento con conos, slalom de cinco puertas y precisión con cuatro puertas y zona lenta; se reutilizan la huella de colisión, evaluación de estacionamiento, sesiones y progresión local. Los conos son instancias compuestas con base/cuerpo/banda y colisión SAT contra el rectángulo orientado del vehículo. Primera colisión pausa el ejercicio, conserva el intento y ofrece un reintento; el siguiente contacto reprueba. Historial versión 2 migra desde versión 1 y guarda contactos, tiempos y modalidad.

Validación final: `npm test` **24/24**; `npm run build` aprobado (chunk principal 834,16 kB, aviso >500 kB); `npm run test:e2e` **25/25 en 29,0 min**; `git diff --check` limpio. Vite respondió HTTP 200 en `localhost:5174` y se reutilizó sin crear otra instancia. La prueba global cubrió render/framebuffer en las tres rutas y el J.2 E2E de primer contacto, bloqueo, reintento, segundo contacto, reprobación e historial. Capturas J.2: `frontend/artifacts/playwright/sprint_j_2/run-1795730884553/`. J.2 continúa **PARCIAL** porque no hay E2E que aprueben con conducción real los tres estacionamientos con conos, slalom ni precisión; falta probar aprobación al primer y segundo intento/recarga y validar Firefox/Iris Plus física. El test de render se ajustó por timeout acumulado de capturas redundantes; se conservaron lecturas de framebuffer y capturas pre/post sesión y aprobó en la repetición.

### Sprint J.3.1 — reorganización educativa (2026-11-26)

**Estado: COMPLETADO en el alcance J.3.1.** El menú UI.1 conserva su estilo, el modo arcade, la conducción libre y los ajustes, y ahora ofrece acceso directo a Estudiar, Examen teórico y Examen práctico. Se reutilizan Escuela/lecciones, progreso e historial, evaluación integral J.2, `RouteCatalog`, miniaturas locales y la sesión geográfica existente. La pantalla teórica comunica que las 60 preguntas y sus criterios están pendientes y mantiene desactivado el inicio, sin preguntas ficticias. Se corrigió el selector de salida geográfica (tomaba el enlace de marca en vez del botón) y se conservó el acceso a la práctica técnica sintética desde Inicio.

Validación final: `npm test` **24/24**; `npm run build` aprobado (chunk inicial 839,05 kB minificado / 219,47 kB gzip; aviso de chunk >500 kB); `npm run test:e2e` **26/26 en 22,4 min**; `git diff --check` limpio; `http://localhost:5174` HTTP 200. La E2E global cubrió J.3.1, menú UI.1, audio, tres zonas, renderizado, controles y maniobras previas. Capturas: `frontend/artifacts/playwright/sprint_j3_1/run-1795735670824/`. Informe: `docs/SPRINT_J3_1_ORGANIZACION_EDUCATIVA.md`.

El examen teórico definitivo queda pendiente de J.3.3. Las rutas son vistas previas OSM no validadas en campo. No se inició J.3.2 ni B.8; B.5 permanece **POSPUESTA**. Se conservaron cambios locales anteriores.
### Sprint J.3.2 — guía de estudio de Archivoguia.pdf (2026-11-26)

**COMPLETADO según los criterios funcionales automatizados de J.3.2.** Se revisaron las 57 páginas escaneadas visualmente (láminas de contacto y revisión ampliada de las páginas 42–57). La Escuela existente ahora incorpora cinco módulos y nueve lecciones con objetivos, explicaciones, esquemas originales identificados como educativos, procedencia por página, navegación y contraste normativo. El progreso usa el almacenamiento local existente, separa consulta de marca explícita como estudiada y migra versiones anteriores sin perder lecciones/historial. Se conservaron el menú aprobado, los ejercicios y la evaluación práctica; el examen teórico permanece desactivado y sin preguntas ficticias. Discrepancias jurídicas y contenido ilegible se etiquetan como pendientes; no se publicaron los datos personales visibles en una diapositiva ni se redistribuyeron imágenes de licencia desconocida.

Validación final: `npm test` **25/25**; `npm run build` aprobado (bundle inicial 862,28 kB minificado / 228,00 kB gzip; aviso de Vite por superar 500 kB); `npm run test:e2e` **27/27 en 23,2 min**; E2E focal de la guía **1/1 en 40,4 s**; `git diff --check` limpio. La primera corrida global reveló una aserción antigua de J.3.1 que esperaba seis tarjetas estáticas; se actualizó a los cinco módulos nuevos y la suite global completa volvió a pasar. `http://localhost:5174` responde HTTP 200 y el listener se verificó como Vite de este proyecto con `--strictPort`. Capturas (11): `frontend/artifacts/playwright/sprint_j3_2/run-1795746876635/`. Informe: `docs/SPRINT_J3_2_MATERIAL_ESTUDIO.md`.

Limitaciones: la guía tiene páginas borrosas, sin bibliografía/fecha/licencia legibles; quedan pendientes de fuente oficial legible varias marcas viales, sanciones, velocidades actuales, distancias de maniobra y prioridad en rotondas. El contraste consultó textos normativos históricos y no certifica su vigencia actual. Playwright utiliza Chromium/SwiftShader y no reemplaza Firefox/GPU física. El banco de preguntas y examen teórico siguen pendientes de J.3.3. No se inicia J.3.3, B.8 ni B.5; B.5 permanece **POSPUESTA**. Se conservaron los demás cambios locales; sin commits.

### Sprint J.3.3 — banco de preguntas teóricas (2026-11-27)

**Estado: PARCIAL.** Se confirmó el PDF de 57 páginas y se revisó visualmente el contenido relacionado. Se implementaron 23 preguntas trazables con cuatro alternativas, clave, explicación, página, procedencia A/B/C, estado de verificación y enlace a una lección existente. Veinte están verificadas/elegibles; tres quedan pendientes/excluidas por distancia o formulación jurídica no resuelta. La guía no sustenta 60 preguntas distintas, legibles y verificables sin rellenar o parafrasear hechos repetidos. La interfaz del examen sigue desactivada.

`TheoryQuestionBank.js` aporta el banco independiente de UI, filtro de elegibilidad, selección aleatoria de 20 sin repetición, mezcla de opciones conservando la clave, cálculo de 5 puntos y umbral educativo interno de 16/20. No se presenta ese umbral como requisito oficial. Pruebas del banco cubren estructura, trazabilidad, estados, selección, mezcla, puntuación y duplicados. Informe: `docs/SPRINT_J3_3_BANCO_60_PREGUNTAS.md`; catálogo completo: `docs/BANCO_PREGUNTAS_EXAMEN_TEORICO.md`.

Validación final: `npm test` **26/26**; `npm run build` aprobado (862,28 kB minificado / 228,00 kB gzip; persiste el aviso de chunk Vite >500 kB); `npm run test:e2e` **27/27 en 23,6 min**; `git diff --check` aprobado. Dos fallos de timeout intermitentes en corridas globales anteriores (geografía/audio) pasaron por separado; la repetición global final aprobó. Vite persistente responde HTTP 200 en `http://localhost:5174`, `strictPort: true`, sin instancia adicional. B.5 continúa **POSPUESTA**; no se inician J.3.4 ni B.8. Se conservaron los cambios locales anteriores.

### Sprint J.3.3A — ampliación del banco teórico (2026-11-27)

**PARCIAL:** se conservaron los 23 registros previos y se añadieron TEO-024–TEO-026. TEO-024 y TEO-025 son preguntas documentales legibles de Archivoguia.pdf (págs. 8 y 13), verificadas y elegibles. TEO-026 proviene de la Ley N.º 165, art. 190.I(g), en fuente ABC; se etiqueta **COMPLEMENTARIA — FUENTE OFICIAL**, registra organismo/fecha/artículo y usa `page: null`, pero queda pendiente y excluida porque no se certificaron vigencia consolidada ni modificaciones posteriores. El esquema y validador ahora aceptan referencias oficiales sin inventar páginas, manteniendo compatibilidad A/B/C.

Balance: 26 registros, **22 elegibles y 4 pendientes**; se suman 2 elegibles, por debajo del objetivo de J.3.3A de 40. No se alteraron la selección de 20, puntuación, umbral, menú o examen desactivado. TEO-021–023 siguen pendientes sin cambiar respuestas. Validación: `npm test` **26/26**; `npm run build` aprobado (862,28 kB minificado / 228,00 kB gzip; aviso de chunk >500 kB); `npm run test:e2e` **27/27 en 23,8 min**; `git diff --check` aprobado. Vite existente de este proyecto respondió HTTP 200 en `localhost:5174` con `strictPort`; Playwright la reutilizó. El informe `docs/SPRINT_J3_3A_AMPLIACION_BANCO.md` y catálogo `docs/BANCO_PREGUNTAS_EXAMEN_TEORICO.md` registran fuentes, alcance y discrepancias. B.5 sigue **POSPUESTA**; no se inicia J.3.3B, J.3.4 ni B.8.

### Sprint J.3.3B — investigación de fuentes adicionales (2026-11-27)

**PARCIAL:** banco conservado y ampliado a 27 registros, **23 elegibles y 4 pendientes/excluidos**. Se consultó el resumen del Dossier Estadístico de Seguridad Vial Vol. 3 del OBSCD (publicado el 19-12-2025; datos 2019–2024), una fuente estadística oficial no normativa. Se añadió TEO-027 sobre el recuento histórico de personas fallecidas en atropellos y una explicación contextual en la lección `paso-peatonal`; no se extrapola a Yacuiba ni se presenta como norma. TEO-026 permanece pendiente: el texto de Ley 165 se cotejó con la copia ATT actualizada a noviembre de 2019, pero su estado consolidado posterior no se confirmó. La URL institucional localizada para el manual ABC de dispositivos devuelve 404 y no se usaron copias de terceros para validar señales. Informe de fuentes: `docs/SPRINT_J3_3B_FUENTES_ADICIONALES.md`; matriz y catálogo actualizados. Validación final: `npm test` **26/26**; `npm run build` aprobado (863,04 kB minificado / 228,31 kB gzip; persiste el aviso de Vite por bundle >500 kB); `npm run test:e2e` **27/27 en 24,3 min**; `git diff --check` aprobado. Vite persistente de este proyecto continúa en `http://localhost:5174` con `strictPort: true` y Playwright reutilizó la instancia. La batería no certifica vigencia legal. B.5 sigue **POSPUESTA**; no se inicia J.3.4 ni B.8.

### Sprint J.3.7 — limpieza de interfaces y navegación (2026-11-27)

**COMPLETADO.** `welcome` queda como único menú de inicio. “Formación vial en un solo lugar”, Escuela de Conducción y el selector antiguo de actividades ya no son destinos renderizables; se preservan progreso, historial, módulos y evaluación. ESTUDIAR llega directamente a una página propia “Guía de estudio · En preparación”; el examen teórico continúa desactivado sin alterar el banco. EXAMEN PRÁCTICO mantiene sus tres rutas, y el botón secundario ahora abre directamente la práctica técnica existente con sus 13 modalidades. Configuración, arcade, controles y salida confirmada permanecen funcionales. Una sesión en preparación ya no genera falsamente un intento abandonado al volver a INICIO.

Validación: `npm test` **26/26**; `npm run build` aprobado (849,97 kB minificado / 223,93 kB gzip; aviso de bundle mayor a 500 kB); `npm run test:e2e` **27/27 en 24,5 min**; E2E enfocados de navegación/historial **2/2**; `git diff --check` limpio. Vite del proyecto respondió HTTP 200 en `http://localhost:5174`, con `port: 5174` y `strictPort: true`; se verificó un solo listener y Playwright reutilizó la instancia. Capturas: `frontend/artifacts/playwright/sprint_j3_7/run-1795803023765/` (menú, guía preparada, examen, selector de rutas, práctica técnica lista y conducción activa); Firefox: `frontend/artifacts/playwright/sprint_j3_7/firefox-menu-final.png`. Informe: `docs/SPRINT_J3_7_LIMPIEZA_NAVEGACION.md`.

B.5 permanece **POSPUESTA**. No se inició J.3.8 ni B.8. Se conservaron los cambios locales anteriores; no se crearon commits.

### Sprint J.3.8 — nueva guía de estudio (2026-11-27)

**COMPLETADO.** ESTUDIAR abre directamente un manual lector con diez capítulos textuales basados en las 14 páginas revisadas de `Manual_Educacion_Vial_Archivoguia_Yacuiba.pdf`. El índice identifica no iniciado/consultado/estudiado; abrir marca consultado y solo una acción explícita marca estudiado. Se reutilizaron el menú, la navegación y el almacenamiento existente, conservando los registros antiguos de estudio, sesiones e historial. No se incorporaron la Escuela antigua, el selector de ejercicios, prácticas ni señales ilustradas. Los datos jurídicos, distancias, límites y sanciones inciertos se tratan como históricos/no verificados; las imágenes pendientes están inventariadas en `docs/IMAGENES_SENALES_PENDIENTES.md`.

Validación final: `npm test` **27/27**; `npm run build` aprobado (871,89 kB inicial minificado / 230,98 kB gzip; persiste aviso de Vite por chunk >500 kB); `npm run test:e2e` **28/28 en 24,5 min**; `git diff --check` limpio. El E2E nuevo comprobó lectura, navegación, persistencia tras recarga, regreso al menú, tres rutas prácticas y 13 modalidades técnicas, sin cambio del almacenamiento del banco teórico. Vite existente de este proyecto (PID 33353) responde HTTP 200 en `localhost:5174` con `strictPort: true`; no se lanzó una segunda instancia.

Capturas: `frontend/artifacts/playwright/sprint_j3_8/run-1795807079061/` (ocho estados). Informe: `docs/SPRINT_J3_8_GUIA_ESTUDIO.md`. El PDF tiene páginas/fotografías parcialmente ilegibles; las ilustraciones oficiales de señales quedan pendientes de validación y aporte. J.3.9 no se inicia; B.5 permanece **POSPUESTA**; no se inicia B.8. Se conservaron cambios locales y no se creó commit.
