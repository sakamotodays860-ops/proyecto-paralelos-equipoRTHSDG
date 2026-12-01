# Controles de conducción — prototipo Fase 1

| Acción | Teclado | Control visible |
| --- | --- | --- |
| Acelerar | W / ↑ | Acelerar (mantener) |
| Frenar | S / ↓ | Frenar (mantener) |
| Girar | A / ←, D / → | Izquierda / Derecha (mantener) |
| Seleccionar marcha atrás / volver a avance | R (solo detenido) / F | — |
| Freno de estacionamiento | Espacio | — |
| Direccional izquierda/derecha | Q / E | Botones visibles |
| Luces de emergencia | H | Botón visible |
| Bocina | B | Botón visible |
| Luces delanteras | L | Botón visible |
| Cambiar cámara | C | Botón visible |

Las flechas se cancelan solo dentro del modo activo. Los controles del teclado
no interceptan Escape ni teclas de navegación del navegador. La interfaz expone
los controles en un panel consultable. Los botones de pedales/dirección usan
entrada mantenida mientras el puntero permanece pulsado.

## Unidades y límites

La velocidad del estado está en m/s y el HUD convierte por 3,6 a km/h; distancia
en metros, tiempo en segundos, aceleración en m/s² y ángulos en radianes. La
velocidad máxima de 9,72 m/s (35 km/h) es un límite técnico del prototipo, no un
límite legal. Los parámetros son valores iniciales de ingeniería, no mediciones
ni validación de un vehículo real.
