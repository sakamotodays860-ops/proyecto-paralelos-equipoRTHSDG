# Sprint J.1A — distribución del HUD geográfico

**Fecha:** 2026-11-26
**Estado:** **COMPLETADO según los criterios funcionales automatizados**. La comprobación visual interactiva en Firefox queda como limitación del entorno.

## Auditoría y clasificación

| Elemento | Clasificación previa | Acción |
|---|---|---|
| Minimapa OSM único con seguir, vista general y expansión | **IMPLEMENTADO CON DEFECTOS** | Se conservaron el canvas y sus controles. La leyenda peatonal dejó de estar anclada con `top` fijo y ahora fluye debajo del canvas en el mismo widget. |
| Mensaje de peatones/cruces junto al minimapa | **IMPLEMENTADO CON DEFECTOS** | Conserva texto y semántica; su posición se deriva del tamaño real del mapa, de modo que acompaña la transición de expandir/reducir. |
| Muestreador/panel de rendimiento y exportación JSON | **IMPLEMENTADO CON DEFECTOS** | Se conservó `PerformanceDiagnostics`, todos sus campos, el botón y el interruptor. El panel ahora forma parte de la columna visual de asistencia y se oculta con `hidden` sin reservar espacio. |
| Instructor virtual y mensajes educativos | **YA IMPLEMENTADO Y FUNCIONAL** | Se conserva el mismo nodo, contenido, prioridad y eventos. Solo cambia su contenedor visual para alinearlo debajo del diagnóstico. |
| Responsividad | **IMPLEMENTADO PARCIALMENTE** | Se ajustan anchura, límites de alto y desplazamiento interno del panel en pantallas pequeñas. Se añadieron verificaciones a 1280×900, 900×760 y 640×700. |
| Renderer Three.js y sesión | **YA IMPLEMENTADO Y FUNCIONAL** | Sin cambios en renderer, cámara, canvas, ciclo de render, física, tráfico, señales, peatones ni audio. La prueba conserva canvas y draw calls al conducir y cambiar cámara. |

## Cambios

- `screens.js`: agrupé canvas, controles, leyenda y paneles existentes dentro de contenedores de presentación; no se duplicaron componentes.
- `style.css`: la anchura del minimapa anima su transición, y la leyenda vuelve a distribuirse en flujo normal. El panel y el instructor comparten una columna; un panel oculto no genera hueco. En pantallas estrechas el diagnóstico puede desplazarse dentro de su límite de alto.
- `sprint-j1a-hud-layout.spec.js`: comprueba cajas DOM y colisiones geométricas, restauración de posición al reducir, visibilidad/orden del panel, exportación JSON, reflow en tres tamaños, movimiento y seguimiento del GPS, cambio de cámara y canvas vivo. Produce capturas nuevas bajo `frontend/artifacts/playwright/sprint_j_1a/`.

Las únicas áreas de código funcional tocadas son los componentes de presentación y sus estilos. No se modificó `GeographicDrivingView.js`, el muestreador ni los datos geográficos.

## Evidencias

Capturas de la corrida E2E global aprobada: `frontend/artifacts/playwright/sprint_j_1a/run-1795720680830/`. La corrida enfocada previa también se conserva en `frontend/artifacts/playwright/sprint_j_1a/run-1795719058576/`.

Para cada ruta hay capturas de minimapa reducido, ampliado con la leyenda desplazada, leyenda restaurada, diagnóstico sobre instructor, diagnóstico activo, diagnóstico oculto sin espacio vacío, y conducción con cámara/render activos. También se guardó el JSON descargado por el botón existente.

## Validación

- E2E enfocada J.1A: **1/1 aprobada** (recorre las tres zonas y los tres tamaños de ventana, 2,5 min). La prueba espera `transitionend` antes de medir la geometría final del mapa.
- `phase3-geography.spec.js`: **1/1 aprobada** aislada en 4,6 min y también aprobada en suite global. Se amplió solo el límite de tiempo de esa inspección lenta de cinco a siete minutos; sus acciones y aserciones permanecen iguales.
- `npm test`: **24/24 aprobado**.
- `npm run build`: aprobado; queda el aviso conocido por chunk principal >500 kB.
- `npm run test:e2e`: **24/24 aprobado en 24,2 min**.
- `git diff --check`: aprobado.
- Vite existente en el puerto obligatorio `5174`: HTTP 200.

## Límites

La E2E usa Chromium/SwiftShader. Intenté comprobar Firefox del sistema, pero su paquete Snap no inicia en este entorno porque `snap-confine` rechaza continuar sin AppArmor activo; por ello no afirmo una verificación gráfica directa en Firefox. Tampoco hay medición en la GPU física. No se alteraron el menú, OSM, renderer, controles, reglas educativas o sistemas nativos. Sin commits.
