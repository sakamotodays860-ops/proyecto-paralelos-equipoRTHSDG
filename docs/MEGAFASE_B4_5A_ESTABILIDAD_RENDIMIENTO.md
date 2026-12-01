# Megafase B.4.5A — estabilización y rendimiento

**Estado: PARCIAL.** La herramienta de diagnóstico y la división segura de carga inicial están implementadas. Las pruebas unitarias y el build pasan. La suite E2E completa continúa inestable (16/19 en la última ejecución); por ello no se declara completada B.4.5A. B.4 general sigue PARCIAL y no se inició B.5/B.6.

## Auditoría y cambios

- `UrbanPracticeController` conserva pasos físicos fijos de 1/60 s y admite recuperación acotada de 100 ms entre frames para evitar acumulación ilimitada de trabajo. No se alteraron la física base ni los controles.
- El análisis de la E2E paralela encontró dos problemas distintos: la comprobación de heading desde el proceso Playwright podía perder la ventana de alineación y dejar las teclas presionadas; además, el proxy simplificado del bordillo detenía el auto al rozar su huella durante el barrido. La prueba ahora observa el mismo umbral de 0,18 rad dentro del navegador en cada frame. Se afinó el punto de inicio y el espacio del ejercicio sintético, y el contacto de bordillo usa un margen geométrico de 4 cm; no cambiaron umbrales de puntuación ni se asignan posiciones desde el test.
- Aislada, la E2E paralela aprobó después del cambio de observación. En la suite global todavía falla ocasionalmente por `curb-distance`; no está estabilizada completamente.
- `Race` se carga mediante `import()` al iniciar una carrera. El build separa el módulo en un chunk de 60,31 kB minificados (18,05 kB gzip); el chunk inicial bajó de 866,39 a 807,39 kB (211,38 kB gzip). El aviso de Vite de 500 kB permanece. No se cambió el umbral ni se reestructuró el frontend.

## Diagnóstico en navegador

En las rutas geográficas, el checkbox **Diagnóstico de rendimiento (mientras conduces)** abre/cierra el panel. La muestra solo se actualiza con sesión activa e incluye FPS medio, FPS bajo aproximado (p10), tiempo medio de frame, draw calls, triángulos, vehículos, peatones, perfil y renderer WebGL. **Descargar medición JSON** guarda hora, ruta, user agent, renderer y último muestreo.

Captura y archivo Playwright: `frontend/artifacts/playwright/phase_b_4_5a/run-1795617977600/` (`diagnostico-activo.png`, `mediciones.json`). Muestra de esa ejecución:

| Medida | Chromium headless / SwiftShader |
|---|---:|
| FPS medio / p10 | 27 / 18 |
| Tiempo medio de frame | 37 ms |
| Draw calls / triángulos | 134 / 47.742 |
| Vehículos / peatones | 3 / 5 |
| Perfil | Medio |

Son datos de **SwiftShader**, no representan el rendimiento de Intel Iris Plus G1. El panel identifica el renderer para evitar confundir ambas mediciones.

La captura de pantalla degrada temporalmente el muestreo (la imagen muestra 5 FPS/p10 1 durante esa operación), mientras que el JSON se guardó justo antes de la captura (27/18 FPS). Para una lectura más limpia, descargar primero el JSON y conducir sin capturar pantalla durante la ventana de medición. La captura headless registra el panel; su viewport 3D aparece uniforme en este renderer y no sirve para validar fidelidad visual.

### Medición manual en el equipo objetivo

1. Abrir el juego en Chromium/Chrome normal, no headless; activar la aceleración por hardware en el navegador y reiniciarlo si lo solicita.
2. Entrar a Ruta 9, Mercado o Centro, iniciar sesión y activar el diagnóstico.
3. Conducir al menos 30 segundos con tráfico visible; guardar una captura y descargar el JSON.
4. Confirmar que el renderer mencione Intel/ANGLE y no SwiftShader, llvmpipe o softpipe. Adjuntar el JSON para registrar el dato como medición física.

La validación con la Iris Plus permanece **PENDIENTE DE MEDICIÓN MANUAL**; no se extrapolan FPS desde SwiftShader.

## Pruebas

- `cd frontend && npm test`: **21/21 suites aprobadas**.
- `cd frontend && npm run build`: **aprobado**; chunk inicial 807,39 kB / 211,38 kB gzip, aviso >500 kB aún presente.
- E2E del diagnóstico y descarga JSON: **1/1 aprobado** tras el ajuste final del texto renderer.
- E2E de paralelo aislada: **aprobada** con espera RAF; la batería paralela completa de modalidades pasó en ejecuciones anteriores, pero en la última suite completa reapareció el estado `curb-distance`.
- Último `npm run test:e2e` global: **16/19 aprobados, 13,4 min**. Fallaron el giro izquierdo (score 95 vs. 100), la rotonda sintética y el estacionamiento paralelo (`curb-distance`). Las otras pruebas —incluidas tres geografías, Escuela integral, PARE, semáforo educativo y diagnóstico— pasaron en esa ejecución. Ejecuciones globales anteriores también mostraron fallos variables bajo SwiftShader; no se deshabilitaron pruebas.
- `git diff --check`: aprobado.

Los E2E fallidos dependen de secuencias de teclado y tiempos de browser/simulador en SwiftShader. La observación por frame estabilizó una parte del paralelo, pero los fallos globales restantes requieren otra ronda de investigación; no se compensaron cambiando puntuaciones o tolerancias.

## Alcance y límites

Se conservan geografía OSM, modo geográfico, B.1–B.4.4, backend y sistemas de carrera. El único ajuste de layout es al espacio educativo paralelo sintético; no representa una plaza real. Se conservaron archivos y capturas previas. No se hicieron commits ni se avanzó a B.5/B.6.

## Seguimiento B.4.5B — estabilización

Los fallos intermitentes de giro izquierdo, rotonda y paralelo se analizaron con trazas. Las secuencias E2E ahora usan avance fijo aislado a DEV y se sincronizan con estados/eventos físicos, sin cambiar el evaluador. Los tres casos pasaron focalizados; se ajustó la espera del test de reversa, que aprobó aislado. El diagnóstico confirma que Chromium headless/SwiftShader deja el viewport uniforme en screenshots de compositor pese a que el framebuffer Three.js contiene la escena. Informe y explicación de evidencia: `docs/MEGAFASE_B4_5B_ESTABILIZACION_FINAL.md`.

La suite E2E global repetida tras la última corrección aprobó **19/19 en 11,0 min**. El guion de batería se corrigió en su punto de inicio del giro, sin modificar la plaza ni las tolerancias. La GPU Intel física sigue sin medición. Informe: `docs/MEGAFASE_B4_5B_ESTABILIZACION_FINAL.md`.
