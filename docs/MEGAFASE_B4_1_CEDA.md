# Sprint B.4.1 — CEDA y prioridad de paso

**Alcance:** ejercicio educativo en una vía técnica sintética. No representa Yacuiba, una intersección real, normativa local validada ni un examen oficial.

**Estado B.4.1: COMPLETADO para este alcance sintético; la Megafase B.4 en conjunto permanece PARCIAL.**

## Implementación

- Se extendió `TrainingRoadSignLayer` con un letrero triangular CEDA y línea de decisión reutilizable junto con el PARE existente. Los metadatos se marcan `simulated-educational` y `verified: false`.
- El inventario visual técnico también presenta límite de práctica “20”, “NO GIRO”, “PEATÓN” y advertencia “CRUCE”. Son rótulos educativos genéricos, no señales geolocalizadas ni confirmación del diseño reglamentario; su visualización no impone una regla legal. Todos los postes quedan fuera del borde de la calzada sintética.
- Se añadió un detector al `DrivingEventDetector` existente. Lee estado del vehículo, distancias al área de conflicto y posición del actor de tráfico observado. Distingue `yield-waiting`, `yield-failure`, `yield-completed` y paso libre `yield-clear`; la primera espera no penaliza. Eventos deduplicados reutilizan `DriverEvaluation` y `DrivingInstructor`.
- El ejercicio técnico permite seleccionar cruce vacío o un vehículo sintético visible desde el comienzo, que recorre la vía transversal con movimiento reproducible. La geometría y el actor pertenecen solo a la práctica; no cambia OSM ni el flujo B.1/B.2/B.3 de las zonas geográficas.
- Reinicio limpia el estado del detector y de la sesión. PARE continúa usando el mismo detector de B.4.

## Inventario visual de señales

CEDA se presenta como señal triangular didáctica con texto legible; su diseño es provisional y no reclama conformidad con un manual gráfico boliviano. PARE conserva su placa octogonal. Ambas aparecen exclusivamente en la vía técnica. No se añade señal geográfica ni se presume que una señal exista en las tres zonas.

## Validación y evidencias

Pruebas unitarias específicas: casos de cruce sin tráfico, conflicto al entrar, espera y continuación segura, deduplicación, reset, inventario de señales y compatibilidad PARE. E2E: ejercicio mediante teclado real, incluyendo espera al vehículo visible, continuación tras despejarse y capturas del estado.

- `cd frontend && npm test`: 16/16 archivos aprobados en la última ejecución.
- `cd frontend && npm run build`: aprobado. El bundle principal quedó en 848,72 kB (222,75 kB gzip); Vite conserva la advertencia de chunk >500 kB.
- `cd frontend && npm run test:e2e`: 6/6 aprobadas en Chromium/SwiftShader (incluye las tres rutas, CEDA, PARE, smoke y práctica urbana). Después se repitió CEDA con los chequeos de aproximación y reinicio: 1/1 aprobada.
- Capturas reales de navegador: `frontend/artifacts/playwright/phase_b_4_1/1795570258185/` (`senalizacion-en-aproximacion.png`, `ceda-espera-ante-conflicto.png`, `ceda-cruce-despues-de-espera.png`, `ceda-y-vehiculo-visible-antes-de-iniciar.png`, `evaluacion-ceda.png`, `reinicio-restaura-vehiculo-de-practica.png`). Se preservaron las ejecuciones previas y capturas B.4.
- No se midió el hardware Iris Plus; Chromium usa renderizado software SwiftShader en esta prueba. La escena educativa es liviana, pero no hay una medición de rendimiento físico.

## Limitaciones

El vehículo transversal y la distancia de seguridad son parámetros pedagógicos deterministas, no un modelo legal de prioridad ni una predicción de tráfico. No se integra CEDA en las zonas OSM; sus señales no se han verificado en campo. La velocidad del actor es fija y solo sirve para probar la observación y la espera. Pendiente cualquier validación con autoridades/fuentes competentes del catálogo gráfico oficial. No se inició B.5.
