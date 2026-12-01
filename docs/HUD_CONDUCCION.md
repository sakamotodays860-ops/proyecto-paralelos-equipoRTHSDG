# HUD de práctica técnica

La práctica está rotulada “entorno técnico/sintético” y “No representa
Yacuiba”. Mantiene la vista Three.js arriba y un panel de control estable
debajo. Es una ayuda para familiarizarse con el prototipo, no evaluación ni
enseñanza de reglamento.

| Elemento | Fuente/estado | Límite presentado |
| --- | --- | --- |
| Velocidad km/h | estado SI del vehículo | cap técnico 35 km/h explícitamente no legal |
| Marcha | estado del modelo | D/R |
| Direccionales/emergencia | estado del vehículo | texto y marca visual; sin normativa |
| Luces/freno/cámara | estado o control | únicamente feedback de prototipo |
| Progreso/destino | escenario técnico abierto | distancia aproximada, sin vueltas ni GPS real |
| Límite vial | no disponible | no se infiere ni se sustituye por el cap técnico |
| Sesión | preparación, conduciendo, pausada, finalizada/abandonada | no se conserva en perfil |

Entrada de teclado W/↑, S/↓, A/←, D/→; R/F selección de marcha cuando está
detenido; Espacio freno de estacionamiento; Q/E indicadores; H emergencia;
B bocina; L luces; C cámara. Botones táctiles corresponden a las acciones.
La sesión se puede pausar o reiniciar; finalizar/abandonar sale de la vista.
La práctica no escribe en la progresión arcade ni en el multijugador.

Pendiente para fases posteriores: minimapa basado en geometría verificada,
señalización revisada, controles configurables y persistencia de sesiones
educativas bajo consentimiento. No presentar el velocímetro como asesor legal.
