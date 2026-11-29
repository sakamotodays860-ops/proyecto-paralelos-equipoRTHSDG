# Sprint B.4.5 — integración educativa en rutas geográficas

Fecha: 2026-11-25. Estado: **PARCIAL**: las pruebas específicas de B.4.5 y capturas pasan; la batería E2E global cerró 17/18 por un fallo intermitente preexistente en estacionamiento paralelo (aprobó en repetición aislada).

## Implementación

- El modo geográfico reutiliza `DrivingRuleEngine`, el registro existente de reglas, `PlayerTrafficRules`, el estado de semáforos B.2, los avisos de riesgo B.3 y la sesión común. No se crea otra escuela.
- El selector **Ayudas educativas** activa/desactiva consejos, panel de aviso de semáforo y alerta peatonal. La conducción y el registro de eventos siguen funcionando cuando se ocultan las ayudas.
- Un observador de trayectoria registra giros detectados y su estabilización como observaciones no verificadas. No determina si un giro estaba permitido o era prioritario.
- Las observaciones geográficas incluyen ID de ruta candidata y progreso medido sobre el trayecto; señales simuladas añaden coordenada local X/Z, estado y distancia a la línea.
- El resumen informa ruta, distancia realmente conducida, duración, observaciones, maniobras observadas, riesgos, eventos simulados y llegada. Solo marca llegada cuando el simulador emite `destination-reached`; finalizar manualmente produce un resumen parcial.
- Los límites legales siguen como desconocidos si falta una fuente aplicable verificada. La puntuación permanece identificada como educativa/no oficial; ninguna observación se presenta como infracción legal.

## Matriz de cobertura geográfica disponible

| Ruta | Elementos confirmados en el extracto OSM local | Aproximaciones / datos ausentes | Reglas que el prototipo observa | No evaluable como regla real |
|---|---|---|---|---|
| Ruta 9 | 73 vías, 5 huellas de edificios; trazado candidato y tags de sentido preservados; la red contiene una vía etiquetada `junction=roundabout`. | 0 aceras OSM en el payload; 0 cruces peatonales/señales de tránsito etiquetados; 0 relaciones de restricción de giro; ubicación y acceso requieren campo. Un semáforo B.2 se simula en nodo `13592069518`. | Desplazamiento, colisiones del modelo, uso de indicador, trayectoria de giro y acercamiento/cruce del semáforo educativo. | Límite aplicable, obligatoriedad/permiso del giro, prioridad, señalización y cruce real. Un tag `maxspeed` aislado no valida aplicación al trayecto.
| Mercado Barrio Petrolero | 87 vías, 9 huellas; un segmento con acera OSM a ambos lados (ancho visual aproximado); tags de sentido preservados. | 0 cruces/señales OSM; 0 relaciones de restricción de giro; ubicación/identidad del mercado y accesos no verificados en campo. Semáforo B.2 simulado en nodo `1682159228`. | Las mismas observaciones de vehículo y eventos del control simulado, con referencia a distancia de ruta y posición local del nodo simulado. | Límite legal, prioridad, cruces auténticos y comportamiento normativo local.
| Centro de Yacuiba | 72 vías, 13 huellas; 9 vías `footway` y 1 `pedestrian`; dos aceras aproximadas en el extracto. | Sin cruces/señales OSM etiquetados ni relaciones de restricción de giro. Semáforo B.2 simulado en nodo `3403145754`. | Movimiento, colisiones, trayectoria e interacción con controles educativos simulados. | No se infiere prioridad, semáforos, paso peatonal ni reglas de giro desde intersecciones o plazas.

Los conteos describen únicamente los payloads locales revisados, no un levantamiento actualizado. Los tres semáforos son configuraciones educativas conectadas a nodos/calles del grafo OSM; no son dispositivos identificados en OSM ni confirmados en campo. Las capas de tráfico, peatones y cruces B.1–B.3 siguen siendo simulaciones.

## Pruebas y evidencia

- Unitarias: `GeographicEducationObserver` comprueba el evento de giro no verificado, reset y cleanup. `PlayerTrafficRules` verifica aviso y cruce rojo simulado, coordenada local y fuente simulada.
- E2E: `phase4_5-geographic-education.spec.js` cubre las tres rutas, toggle, límite desconocido, resumen parcial, reinicio y aviso/señal cuando el vehículo alcanza la aproximación configurada. Ambos casos pasaron en la suite global.
- Capturas nuevas de esta ejecución: `frontend/artifacts/playwright/phase_b_4_5/run-1795613058357/` (tres rutas, resumen parcial, aviso semafórico y resumen de evento). No se sobrescribieron capturas anteriores.
- `npm test`: 20/20 suites aprobadas. `npm run build`: aprobado; bundle principal 866,39 kB minificado (227,67 kB gzip), advertencia existente de chunk >500 kB. `git diff --check`: aprobado.
- `npm run test:e2e`: 17/18 en 14,4 min. Falló una E2E antigua de estacionamiento paralelo por no llegar al ángulo esperado en 15 s (recibió 0,533 rad, umbral 0,18); repetida aislada aprobó 1/1. La Escuela integral y las dos nuevas E2E geográficas pasaron en la suite global. La ejecución global queda registrada como parcial, no como aprobada.
- Chromium usa SwiftShader; sus capturas y FPS no equivalen a rendimiento medido en Intel Iris Plus. No se midió en la GPU objetivo.

## Limitaciones

No se dispone de verificación de campo, capa fiable de señales/límites/cruces ni datos suficientes para calificar la legalidad de maniobras. El detector de giro observa orientación del vehículo, no una maniobra legal. Las pruebas E2E recorren solo una parte del trayecto; las capturas de resumen parcial no acreditan llegada ni finalización de una ruta. B.4 general continúa **PARCIAL**.
