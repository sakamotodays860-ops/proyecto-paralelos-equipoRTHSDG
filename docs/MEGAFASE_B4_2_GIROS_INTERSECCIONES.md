# Megafase B.4.2 — giros, direccionales e intersecciones

**Estado: IMPLEMENTADA Y VALIDADA EN ALCANCE EDUCATIVO SINTÉTICO.** La suite B.4.2 pasó 3/3 en Chromium. B.4 general sigue PARCIAL; esta ampliación no acredita cumplimiento vial ni ubicación real.

## Alcance implementado

- `ManeuverDetector.js` evalúa giros a partir de poses consecutivas, cambio real de rumbo, distancia recorrida y escenarios de intersección configurados. Diferencia aproximación, giro iniciado/completado, circulación recta, cancelación, sentido incorrecto y direccional correcta, ausente, contraria o tardía.
- La anticipación exigida por el juego es un umbral configurable de distancia; no se atribuye un valor métrico a la normativa boliviana.
- Las intersecciones y la rotonda disponibles para conducir son escenarios sintéticos, rotulados como educativos, con vehículo transversal, decisión CEDA, salida y prioridad evaluada solo como criterio de simulación. No se añade geometría a OSM.
- El escenario de rotonda usa circulación con el obstáculo a la izquierda y evalúa entrada segura, dirección angular, permanencia en la calzada y direccional de salida. La configuración del ejercicio se mantiene independiente de Ruta 9.
- Se reutilizaron Q/E y los indicadores del HUD existentes. `Car.js` agrega luces ámbar delanteras/traseras con geometría compartida y parpadeo visual; no cambia el control ni la física del jugador.
- Los eventos se integran con `DrivingRuleEngine`, evaluación interna e instructor; el reinicio limpia el detector y conserva la sesión de conducción existente.

## Pruebas

- `frontend/tests/maneuver-detector.test.js`: controles Q/E, parpadeo, giros medidos, direccional ausente/incorrecta/tardía, falsos positivos, cancelación, conflicto, rotonda y reinicio.
- `frontend/e2e/phase4_2-maneuvers.spec.js`: conducción con entradas reales de teclado en giros izquierdo/derecho y rotonda, HUD, conflicto, reinicio, evaluación y capturas.
- `npm test`: **17/17 archivos aprobados**, incluidas 10 subpruebas B.4.2.
- `npm run build`: **aprobado**; chunk principal 850,42 kB minificado/223,30 kB gzip (advertencia >500 kB).
- `npm run test:e2e` específico: **3/3 aprobadas** (giros izquierdo/derecho y rotonda); global: **9/9 aprobadas** en 6,8 min.
- `git diff --check`: aprobado.

## Evidencia visual

Capturas reales nuevas de Chromium: [`frontend/artifacts/playwright/phase_b_4_2/1795574253388/`](../frontend/artifacts/playwright/phase_b_4_2/1795574253388/). Contiene direccionales, aproximación, giros completos con y sin señal, evaluación, rotonda sintética, salida y evaluación final. Las capturas incompletas de intentos anteriores se conservaron; no se presentan como evidencia final.

## Límites

- Son maniobras en un entorno técnico sintético; todavía no se califican giros de las rutas OSM de Ruta 9, Mercado o Centro, ni se alteran sus trazados, turn restrictions o intersecciones.
- La OSM consultada identifica tres ways de rotonda en Ruta 9, pero el recorrido candidato disponible no representa entradas/salidas y restricciones suficientes para validar la maniobra. No se infiere prioridad real.
- Colisiones/prioridad se detectan con snapshots y radios de ejercicio; no constituyen predicción certificada de seguridad ni reconstrucción completa del tráfico.
- La puntuación es interna al juego. Los metros de anticipación, la separación y la oportunidad de salida son ajustables, no exigencias legales.
- SwiftShader headless no permite afirmar FPS en Intel Iris Plus G1; se necesita medición en el equipo objetivo.
- El build mantiene el aviso del chunk principal de 850,42 kB; esta fase no aborda el code-splitting general.
- B.4 permanece PARCIAL. No se inicia B.5 ni otra fase.
