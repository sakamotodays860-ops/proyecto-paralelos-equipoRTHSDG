# Megafase B.4.4 — Escuela de conducción

Estado: **PARCIAL** (integración y persistencia implementadas; la secuencia integral no se validó completa en navegador).

## Arquitectura

- Se reutiliza `UrbanPracticeController`, `DrivingSession` y `DrivingRuleEngine`; no se duplican físicas ni detectores.
- `frontend/src/storage/DrivingSchoolProgress.js` contiene catálogo educativo, validación, migración v0, guardado versionado, historial acotado y agregación de módulos/secuencia.
- La progresión educativa queda separada del perfil y recompensas arcade. Clave local: `neon-rush-driving-school`, esquema v1, criterio `b4.4-1`. No almacena datos personales. Si encuentra corrupción o versión desconocida, conserva una copia de recuperación al guardar.
- La escuela enlaza los escenarios técnicos existentes: PARE, CEDA con tráfico de práctica, giros, intersección, rotonda y tres estacionamientos.
- Las seis etapas integrales se realizan en escenas técnicas separadas. El cambio solo ocurre al finalizar una sesión y pulsar “Guardar y continuar”; cada etapa nueva requiere conducirla.

## Flujo y evaluación

- Fundamentos disponibles al inicio. Circulación urbana se desbloquea al completar una lección de fundamentos; estacionamiento al completar una urbana. Umbral ajustable en código: 70/100. Las lecciones previas se pueden repetir y el modo libre no se bloquea.
- Cada cierre registra ejercicio, fecha, duración, puntuación, estado, versión de criterio, tipos de evento, errores puntuables, acciones correctas, intentos y mejor resultado.
- Cerrar una sesión no acredita automáticamente la lección: se comprueba el evento objetivo (detención observada, cruce, giro completado, salida de rotonda o estacionamiento). Una sesión sin esa evidencia queda como “Requiere práctica”; no aumenta la mejor nota válida ni desbloquea el siguiente módulo.
- Se distinguen eventos verificados de observaciones simuladas. La señalización técnica de estos escenarios no certifica normativa local.
- El umbral, las puntuaciones y el resultado integral son criterios del videojuego, no un examen ni habilitación oficial.

## Validación

- Pruebas unitarias: validar acumulación, repetición, abandonos, recuperación, límites, progreso y promedio integral.
- E2E: escuela, intento de conducción controlada, guardado, recarga, repetición e inicio/continuación PARE→CEDA. Ese intento quedó marcado como “requiere práctica”, no como PARE completado. La prueba previa \`phase4-education\` sí condujo físicamente el ejercicio PARE en el modo técnico general. El E2E integral conduce en su primera etapa y confirma transición, pero no recorre ni valida las seis etapas.
- Se guardan capturas nuevas bajo `frontend/artifacts/playwright/phase_b_4_4/run-<timestamp>/`; nunca se reutilizan nombres de ejecuciones previas.
- La evaluación automatizada de la secuencia completa de seis escenarios todavía no está cubierta; los ejercicios ya tenían sus pruebas individuales en sprints anteriores.

## Limitaciones

- Modo “PARE” y controles/frenado comparten el escenario técnico existente; no se creó otro controlador.
- La práctica integral conserva resultados parciales al abandonar, pero la experiencia del usuario debe continuar desde el mismo ejercicio.
- Sin servidor de sincronización: progreso solo en el almacenamiento local de este navegador.
- Las reglas y señales geográficas que siguen pendientes mantienen a la Megafase B.4 general en estado parcial.

## Resultado de validación — 25-11-2026

- \`npm test\`: 19/19 archivos aprobados.
- \`npm run build\`: aprobado; Vite advierte que el bundle principal supera 500 kB (≈866 kB minificado).
- E2E específico de B.4.4: 3/3 aprobados en la última corrida; cubre intento conducido con frenado, resultado “requiere práctica”, guardado/recarga/repetición, transición a CEDA y capturas de pantallas de los ejercicios.
- E2E completo: la ejecución solicitada terminó 8/15 aprobadas y 7 fallidas. Luego se corrigió el test de menú obsoleto (confirmado aislado) y se reejecutaron los tres E2E de este sprint (3/3); no se volvió a ejecutar toda la batería. Persisten fallos ajenos a este sprint: timeout al capturar una vista OSM en \`phase3-geography\`, direccional derecha en \`phase4_2-maneuvers\` y detención del paralelo en \`phase4_3b-parking-modalities\`.
- \`git diff --check\`: aprobado.
- Capturas nuevas de menú, módulos, PARE, CEDA, giro, rotonda, estacionamiento, resultado educativo, historial y recarga: \`frontend/artifacts/playwright/phase_b_4_4/run-1795601262074/\`. Capturas previas se conservaron.
- No se completó en E2E el recorrido integral de seis etapas ni se capturó su resultado global final; por ese motivo B.4.4 permanece **PARCIAL**.

## Addenda B.4.4A — recorrido integral conducido (2026-11-25)

La integración E2E condujo en orden PARE, CEDA, giro a izquierda, intersección con giro a derecha, rotonda y estacionamiento. Cada etapa generó resultado; el informe global se mostró y seis resultados persistieron tras recargar. La prueba integral aprobó aislada y dentro de la suite global (3,3 min). La suite global final aprobó 16/16 en 11,9 min. Las capturas están en `frontend/artifacts/playwright/phase_b_4_4a/run-1795607521433/`. Esto valida maniobras en escenas sintéticas, no reglas geográficas verificadas. B.4 continúa **PARCIAL**.
