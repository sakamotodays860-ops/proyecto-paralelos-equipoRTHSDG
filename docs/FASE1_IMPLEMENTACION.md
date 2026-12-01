# Fase 1 — implementación

Se creó un punto de entrada urbano independiente dentro de NEON RUSH. El modo
arcade, sus circuitos, seis vehículos, progresión, economía, garaje, laboratorio
paralelo y multijugador siguen disponibles.

## Alcance ejecutable

- Pantalla urbana provisional con tres rutas oficiales sin geometría, sin
  distancia ni coordenadas inventadas.
- Un solo entorno técnico conducible, recto y acotado, identificado como
  sintético y sin relación geográfica con Yacuiba.
- Modelo cinemático en SI, control de velocidad, freno, dirección, marcha atrás,
  freno de estacionamiento y cámara de seguimiento/posición frontal provisional.
- Señales, emergencia, bocina sintetizada y luces como estados observables.
- Sesión local con estados, telemetría/eventos de sesión y finalización abierta
  por llegada; no persiste ni certifica datos.
- Renderer Three.js separado del modelo y desmontado al volver al menú.

## Clasificación

| Capacidad | Estado |
| --- | --- |
| Menú y carreras arcade previas | COMPLETADA Y PROBADA por regresión existente |
| Catálogo de tres rutas sin geometría | COMPLETADA Y PROBADA con tests de contrato |
| Escenario sintético, conducción, freno, reversa, giro | COMPLETADA Y PROBADA con Node y Playwright |
| Indicadores, pausa/reanudar, abandono, salida y teardown | COMPLETADA Y PROBADA con Playwright |
| Cámara primera persona | PARCIAL: punto frontal de cámara; el modelo no tiene cabina |
| Física realista o validada, adherencia, suspensión y neumáticos | PENDIENTE |
| Tráfico, peatones, normas, semáforos o calificación educativa | PENDIENTE |
| Persistencia de sesiones, aprendizaje, examen y multijugador educativo | PENDIENTE |
| Geometría real de las tres rutas | PENDIENTE de fuentes, licencia y verificación |
| Integración de movimiento educativo con C++/OpenMP/MPI | PENDIENTE; el prototipo JS es autoridad local |

El prototipo no cambia `Race.js` ni usa los checkpoints arcade para navegar.
`createCar('neon-starter')` solo se reutiliza como malla provisional; sus
dimensiones y parámetros originales no son homologación de un vehículo real.
