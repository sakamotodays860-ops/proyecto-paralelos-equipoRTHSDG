# Evaluación educativa del conductor

La práctica inicia con **100 puntos de videojuego**, nunca una calificación oficial. `DriverEvaluation` usa penalizaciones/recompensas configurables en `frontend/src/simulator/education/DrivingRuleEngine.js`:

| Observación | Parámetro base |
|---|---:|
| Exceso de velocidad verificado o simulado | −5 |
| Semáforo rojo simulado | −6 |
| PARE de entrenamiento omitido | −8 |
| No ceder paso | −6 (catálogo reservado; aún no detectado) |
| Riesgo peatonal simulado | −7 |
| Colisión de simulación | −12 |
| PARE completado | +3 |
| Llegada segura | +5 |

El puntaje se acota a 0–100 y se deduplica por ID de evento. La interfaz distingue puntuación e indicador de límite desconocido; al finalizar muestra conteos por eventos verificados/simulados y acciones positivas. El PARE de entrenamiento y los semáforos de B.2 son simulados; no pueden contarse como violaciones normativas reales.

## Estado y límites

- **Implementado y probado:** reinicio limpio, puntuación base, omisión de PARE simulada, evento positivo de detención, deduplicación, reset por sesión, marcador de desconocido y panel final.
- **Parcial:** eventos de llegada y observaciones de seguridad no llegan aún a un informe completo con tiempo total, distancia total, detalle por evento y recomendaciones agrupadas. El HUD existente muestra velocidad/progreso mientras se conduce.
- **Pendiente:** guardar informe en persistencia educativa. El evento de sesión está en memoria; no se contamina ni cambia la progresión de NEON RUSH arcade.
- **No oficial:** 100 y todos los puntos son parámetros ajustables del juego. No hay multas, certificación ni aprobado/reprobado policial.
- **Ayudas:** instructor con mensajes breves y cooldown de 7 s en cada categoría; interruptor para desactivarlo aún no implementado.
