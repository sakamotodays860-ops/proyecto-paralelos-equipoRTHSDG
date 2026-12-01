# Sprint J.1 — jugabilidad de conducción urbana

**Fecha:** 2026-11-26
**Estado:** **PARCIAL**. Los bloques A y B principales están implementados y validados; quedan pendientes la revisión visual en Firefox, la escala en hardware objetivo y comprobaciones de mobiliario/señales que necesitan evidencia local.

## Auditoría y clasificación requisito por requisito

| Requisito | Clasificación previa | Hallazgo y resultado |
|---|---|---|
| Vehículo, controles y cámara | **YA IMPLEMENTADO Y FUNCIONAL** | `UrbanVehicleModel`, `DrivingControls` y el conmutador C ya mueven y orientan el coche en las tres rutas. Se conservaron. |
| Reversa D/R | **IMPLEMENTADO CON DEFECTOS** | La física ya admitía velocidad negativa y cambio seguro detenido, pero la pantalla geográfica no ofrecía selectores visibles ni aclaraba F/R. Se añadieron controles R/F y explicación. La prueba mide desplazamiento hacia atrás y giro con A, no solo la etiqueta del HUD, en Ruta 9, Mercado y Centro. Un intento de seleccionar R en movimiento mantiene D y muestra una advertencia. |
| Minimap | **IMPLEMENTADO PARCIALMENTE** | El canvas original dibujaba OSM y el marcador real del vehículo, pero la vista era pequeña, fija y sin opción de seguimiento. Ahora usa las mismas coordenadas métricas del simulador, ofrece modo seguir y vista general, expansión, rumbo del coche, ruta, inicio, final e intersecciones con semáforo educativo simulado. E2E comprueba el centro del modo seguir contra la posición real del vehículo. |
| Progreso y destino | **YA IMPLEMENTADO Y FUNCIONAL** | Se conservó `measurePolylineRouteProgress`: distancia restante y llegada exigen proximidad al final y al menos 98 % del trazado. El catálogo mantiene la naturaleza candidata de cada extremo; no se inventaron conexiones ni destino validado. |
| Próxima maniobra | **IMPLEMENTADO PARCIALMENTE** | Antes solo había una instrucción genérica. Se añadió `RouteGuidance.js`, que calcula la siguiente curva y distancia sobre la polilínea activa y muestra seguir/girar/prepararse para girar. Pruebas de giro izquierdo/derecho y ruta recta. |
| Instructor, prioridad y duración | **IMPLEMENTADO CON DEFECTOS** | Ya había mensajes por eventos, cooldown y desaparición temporal. Los eventos simultáneos podían pisar avisos urgentes con otros informativos. Se añadió prioridad: riesgo peatonal, luz roja, PARE omitido y salida bloqueada tienen precedencia; los mensajes conservan duración y ayudas opcionales siguen el interruptor existente. |
| Reglas e infracciones educativas | **YA IMPLEMENTADO Y FUNCIONAL**, con límites | Se conservaron `DrivingRuleEngine`, `PlayerTrafficRules` y eventos de giros, PARE/CEDA/estacionamiento y cruces simulados. Son observaciones educativas, sin multas ni sanciones legales inventadas. Añadí un evento no punitivo cuando el límite del corredor rechaza movimiento repetidamente. La invasión de carril solo puede evaluarse donde la dirección y el corredor sean suficientes; no se infiere una infracción por cruzar una línea central. |
| Salida de calzada y recuperación | **IMPLEMENTADO CON DEFECTOS** | La colisión geográfica revertía pasos inválidos sin informar; el coche podía quedarse empujando el borde. Tras 72 pasos rechazados mientras se acelera, se ofrece asistencia. El planificador busca hacia atrás sobre la ruta activa y vuelve a validar calzada/huellas y separación respecto a tráfico/peatones. Solo teletransporta tras petición explícita, detiene el coche, registra asistencia sin penalización y conserva la sesión como parcial. E2E lo reproduce y comprueba la recuperación real. |
| Postes y mobiliario | **IMPLEMENTADO PARCIALMENTE** | Farolas/bancos se reutilizan solo sobre las aceras OSM disponibles. Los postes de semáforos simulados estaban a 0,55 m del borde estimado; se desplazó su posición visual a 1,25 m del borde estimado para dejar espacio al ancho del coche. No se movieron nodos, líneas de detención ni geometría OSM. Ruta 9 no tiene aceras mapeadas en este extracto. El poste concreto de la captura mencionada no pudo compararse: el adjunto incluye la descripción, pero no el archivo de imagen. |
| Escala coche/carretera | **IMPLEMENTADO PARCIALMENTE** | El vehículo base mide 1,9 m de ancho. Los anchos de calzada de estos tres extractos tienen `widthSource: estimated-from-osm-lanes`; el corredor de colisión usa esos anchos aproximados. No se alteró escala ni ancho sin medición física. Hace falta validar encuadres y conducción en Firefox/GPU real antes de afirmar proporcionalidad visual. |
| Señalización vial | **IMPLEMENTADO PARCIALMENTE** | Se conservó la señalización de entrenamiento existente y su etiqueta simulada. No añadí PARE, CEDA o límites a calles reales sin evidencia ni fuentes normativas verificadas; falta auditoría visual de legibilidad en primera/tercera persona. |
| Semáforos/ciclos | **YA IMPLEMENTADO Y FUNCIONAL** en simulación | No existía un controlador duplicado: `GeographicTrafficLayer` comparte `SignalController` para cabezales visuales, `TrafficSystem`, peatones y `PlayerTrafficRules`. Se conservaron ciclos rojo→verde→amarillo→rojo con separación de movimientos incompatibles. Se añadieron pruebas de estado visual frente al controlador durante los ciclos y de posición del poste fuera del borde estimado. No son semáforos verificados de Yacuiba ni tiempos oficiales. |
| Ayudas, menú y sistemas existentes | **YA IMPLEMENTADO Y FUNCIONAL** | Se conservó el interruptor de ayudas; desactivarlo oculta consejos opcionales pero mantiene la observación de eventos. Se conservaron HUD, audio, diagnóstico, Escuela y menú UI.1/UI.2. No se modificó backend, OSM, C++17, OpenMP, MPI, Docker ni benchmarks. |

## Cambios implementados

- Transmisión geográfica explícita R/D, documentación visible de W/↑ en marcha seleccionada, F para D y R para reversa. D/→ sigue siendo giro a la derecha; no se solapan funciones.
- Minimap de 440×320 píxeles internos, modo seguir (norte arriba, coche centrado), vista general de la ruta y expansión en pantalla. Sigue trazado OSM, vehículo/rumbo, inicio, extremo y nodos con semáforos educativos.
- Guía contextual geométrica en `RouteGuidance.js` a partir de la misma polilínea que usa progreso y vehículo.
- Recuperación opcional implementada en `RecoveryPlanner.js`; comprueba nuevamente los puntos al confirmar la petición.
- Prioridad de mensajes del instructor y recolocación visual lateral del semáforo.

Archivos principales: `frontend/src/app/UrbanPracticeController.js`, `frontend/src/components/GeographicDrivingView.js`, `frontend/src/components/TrafficLight.js`, `frontend/src/components/screens.js`, `frontend/src/main.js`, `frontend/src/simulator/education/DrivingRuleEngine.js`, `frontend/src/simulator/navigation/RouteGuidance.js`, `frontend/src/simulator/navigation/RecoveryPlanner.js`, `frontend/src/style.css`.

## Validación

- `npm test`: **24/24**.
- `npm run build`: aprobado; chunk inicial 829,88 kB minificado / 217,38 kB gzip. Permanece el aviso de Vite (>500 kB).
- `npm run test:e2e`: **23/23** en 20,6 minutos. Incluye las tres rutas, reversa y giro, rechazo de marcha en movimiento, movimiento GPS y ambos modos de minimapa, cámara, render WebGL, ciclo de señales, ayudas, recuperación solicitada, CEDA/PARE, Escuela, estacionamiento, audio y menú.
- `git diff --check`: aprobado al cierre.
- `http://localhost:5174`: HTTP 200; Vite continuó en el puerto fijo y Firefox se abrió en esa URL. La suite Playwright de este entorno usa Chromium/SwiftShader, no Firefox.

## Evidencias nuevas

Capturas de la corrida global `frontend/artifacts/playwright/render-session-1795709132133/`:

- Ruta 9: [seguimiento GPS](../frontend/artifacts/playwright/render-session-1795709132133/ruta9/minimapa-siguiendo-vehiculo.png), [mapa expandido](../frontend/artifacts/playwright/render-session-1795709132133/ruta9/minimapa-expandido.png), [vista general](../frontend/artifacts/playwright/render-session-1795709132133/ruta9/minimapa-vista-general.png), [próxima maniobra](../frontend/artifacts/playwright/render-session-1795709132133/ruta9/proxima-maniobra.png), [primera persona](../frontend/artifacts/playwright/render-session-1795709132133/ruta9/primera-persona.png), [tercera persona](../frontend/artifacts/playwright/render-session-1795709132133/ruta9/tercera-persona-conduccion.png), [señal educativa](../frontend/artifacts/playwright/render-session-1795709132133/ruta9/interseccion-semaforizada-simulada.png).
- Mercado: mismas capturas bajo `mercado-petrolero/`.
- Centro: mismas capturas bajo `centro-yacuiba/`.
- Recuperación antes/después: [`frontend/artifacts/playwright/sprint_j_1/run-1795710110713/`](../frontend/artifacts/playwright/sprint_j_1/run-1795710110713/).

Las capturas son reales de Playwright/Three.js. El estado de color de las señales se comprueba contra el controlador en pruebas; el conjunto no incluye una serie de capturas de cada color ni una medición de legibilidad en hardware Intel.

## Limitaciones que mantienen J.1 parcial

1. Firefox quedó abierto en `localhost:5174`, pero la batería automatizada solo está configurada para Chromium; no hay Firefox Playwright instalado en este entorno. Por ello no afirmo haber reproducido el defecto exclusivamente en Firefox ni validar allí el HUD/cámaras/semáforos con inspección automatizada.
2. No se adjuntó el PNG/JPG de referencia citado en el texto, así que no existe comparación visual pixel a pixel del poste observado.
3. La medición de escala/rendimiento en la Iris Plus física y la validación del trazado en Yacuiba siguen pendientes.
4. No hay anchuras OSM verificadas en estos tres extractos; se mantienen las aproximaciones y no se evalúan invasiones de carril o sentido prohibido donde la topología/dirección no lo demuestra.
5. La recuperación detecta pasos rechazados por el corredor OSM/huellas al acelerar. No es un sistema universal para cualquier atasco físico ni suplanta colisiones que el escenario aún no modela.
6. La señalización y las luces añadidas/representadas en las rutas siguen siendo educativas y simuladas; identidad, ubicación y normativa local requieren verificación de campo.

B.5 continúa **POSPUESTA**. No se inició B.8 ni la Megafase C. No se crearon commits y se conservaron todos los cambios locales.
