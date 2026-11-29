# Sistema de observaciones e infracciones

## Flujo actual

`UrbanPracticeController` toma muestras a 60 Hz y consume transiciones del vehículo, `PlayerTrafficRules` (B.2) y riesgos de peatones (B.3). `DrivingRuleEngine` las clasifica, mantiene la evaluación educativa y genera mensajes del instructor. `DrivingSession.record(type, data, eventId)` conserva el historial de la sesión en memoria y rechaza IDs ya vistos; `DriverEvaluation` también mantiene un conjunto por sesión para evitar aplicar puntuación más de una vez.

No hay un `ViolationManager` paralelo: la deduplicación de vida de sesión reutiliza el contrato existente de `DrivingSession` y el conjunto de eventos de evaluación. Los IDs de señal incluyen approach/intersección; PARE usa tipo + ID estable de señal; las sesiones nuevas reciben ID nuevo y el reinicio limpia estado, señales y evaluación.

## Eventos cubiertos

| Evento | Evidencia actual | Tratamiento |
|---|---|---|
| Exceso de velocidad | Velocidad del vehículo y un límite cuya fuente/condiciones estén marcadas verificadas o un límite etiquetado de ejercicio | `SpeedLimitResolver` devuelve desconocido si falta límite. Confirmación por más de 1 s y margen técnico de 2 km/h; ese margen es de juego, no legal. Hoy no hay límites geográficos verificados. |
| PARE correcto/omitido | Cruce de línea antes/después de alto completo, en `TECHNICAL_SCENARIO` únicamente | Prueba sintética funcional; jamás infracción local. Alto técnico `<0.08 m/s` durante `0.6 s`, dentro de ventana de 4 m antes de la línea. |
| Luz roja | Evento ya emitido por `PlayerTrafficRules` para una fase roja de B.2 | Se etiqueta como evento simulado: ninguna luz de la escena está verificada en campo. |
| Riesgo peatonal | Evento existente de peatón cerca de trayectoria del jugador | Observación educativa, no infracción legal ni colisión de peatón. El riesgo tiene throttle de B.3. |
| Colisión | Estado de colisión del vehículo con límite/huella del mundo | Observación de seguridad de simulación. No identifica daño ni determina responsabilidad jurídica. |
| CEDA, estacionamiento, giro, dirección, rotonda | No hay estado/geometría/señal verificada suficiente | PENDIENTE; no se inventa evento. |
| Llegada | Progreso de ruta existente | Observación positiva, no aprobación de examen. |

Cada evento se marca `verified` solo si sus datos lo indican expresamente. Eventos de señales y cruces B.2/B.3 conservan `source: simulated-educational` y `osmVerified:false`. No se crean sanciones económicas ni reportes policiales.

## Límites

- No hay un motor de detección de maniobras completo ni intersecciones de prioridad validadas. No registrar ceda, giro incorrecto o conducción contra sentido por ausencia de datos.
- El riesgo peatonal no es una colisión real con peatón. El modelo de colisión existente no integra malla/volumen del peatón como colisión física.
- El historial/evaluación vive en la `DrivingSession` en memoria. No hay persistencia educativa entre sesiones implementada; no se altera la progresión arcade (`PlayerProgression`).
- Un resultado educativo no sustituye formación, práctica presencial ni examen oficial.
