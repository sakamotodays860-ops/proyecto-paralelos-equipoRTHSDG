# Sesiones de conducción

`DrivingSession` implementa `preparing → driving ↔ paused → completed` y
`abandoned`. Cada sesión y evento tiene ID único. `record()` permite deduplicar
un ID entregado por el emisor; la colección y el historial se conservan en
memoria durante la vida del objeto y `reset()` inicia otro ID/estado vacío.

El controlador registra inicio, pausa, reanudación, controles usados, señales,
cambios de dirección, detención, colisión con límite sintético, llegada,
finalización manual y abandono. Los tiempos de evento son hora local del
runtime (`Date.now()`), sin firma de servidor. No son prueba antifraude ni
evaluación normativa. No se persisten y se pierden al desmontar el prototipo.

La navegación es abierta: `RouteProgress` calcula avance al destino sin vueltas.
Llegar a la zona destino completa la sesión. Actualmente la práctica emplea un
destino sintético; no se permiten sesiones de ruta real porque no hay geometría
verificada.

Contratos futuros para infracciones, prioridad, peatones, límites, examen y
multijugador quedan pendientes hasta incorporar datos y reglas validadas. La
sesión educativa tiene autoridad JS local; no comparte estado con el API C++ ni
WebSocket arcade.
