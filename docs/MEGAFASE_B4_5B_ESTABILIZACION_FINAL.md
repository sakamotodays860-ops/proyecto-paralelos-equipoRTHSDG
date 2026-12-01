# Sprint B.4.5B — estabilización de pruebas y renderizado

Fecha: 25-11-2026
Estado: **COMPLETADO en el alcance de estabilización automatizada**. La megafase B.4 sigue parcial por límites de verificación externa descritos abajo.

## Cambios

- Se aisló un modo de pasos fijos exclusivamente para Playwright (`?testSimulation=fixed`, solo en build DEV). Los escenarios aún se conducen con los controles reales; el modo evita que el retraso de Chromium/SwiftShader adelante la simulación respecto de la secuencia de entrada. El modo normal continúa con RAF en tiempo real.
- Se añadieron trazas y métricas de test para maniobras, estacionamiento y velocidad, expuestas solo durante el modo de prueba.
- Se ajustaron los recorridos de los E2E de giro izquierdo, rotonda y paralelo para seguir condiciones/eventos físicos observados, sin cambiar puntajes, márgenes de evaluación ni posiciones de la física.
- Se corrigió el waypoint del E2E de estacionamiento inverso para que compruebe el vehículo dentro de la plaza antes de evaluar el ingreso frontal.
- Se añadió diagnóstico del renderer y lectura RGBA del framebuffer vivo para evidencia. En Chromium headless con SwiftShader, el screenshot normal deja el viewport uniforme aunque Three.js reporta contexto activo, cientos de objetos visibles, draw calls y triángulos; leer el framebuffer WebGL sí obtiene la escena renderizada. El artefacto compuesto conserva la interfaz real capturada y reemplaza solo el área de viewport con esos píxeles del mismo proceso/sesión; no es una imagen conceptual.
- En pausa, el diagnóstico se marca inmediatamente como detenido aun cuando ya no hay RAF que actualice el panel.

## Validaciones

- `npm test`: **21/21 suites aprobadas**.
- `npm run build`: **aprobado**; bundle principal 807,39 kB (211,38 kB gzip), con aviso de Vite por superar 500 kB.
- `git diff --check`: **aprobado** al cierre.
- Pruebas E2E focalizadas de giro izquierdo, rotonda, paralelo y diagnóstico de render: **4/4 aprobadas**. El caso de ingreso en reversa actualizado: **1/1 aprobado**.
- Suite E2E global tras el ajuste del recorrido de batería: **19/19 aprobadas en 11,0 min**. La corrida global inmediatamente anterior fue 18/19; se corrigió el guion del ejercicio de batería para iniciar el giro antes y dejar espacio al arco de trayectoria. El evaluador y su plaza permanecieron intactos.

## Evidencia

Directorio del sprint: `frontend/artifacts/playwright/phase_b_4_5b/`. Se conservaron los artefactos anteriores. La corrida final dejó `run-1795623703959/` con viewport, screenshot diagnóstico, framebuffer WebGL, métricas y JSON. La evidencia compuesta `run-1795621309417/diagnostico-ruta9-panel-y-framebuffer.png` combina la UI realmente capturada y los píxeles de framebuffer del mismo navegador; se identifica como compuesto, no como screenshot directo del compositor.

La lectura de framebuffer muestra Ruta 9 y la rotonda en la escena cargada. Las rutas geográficas ya cuentan con cobertura E2E de las tres zonas de los sprints previos; este sprint se centró en estabilización y diagnóstico, no en recrear la matriz de capturas anterior.

## Rendimiento y límites

El renderer E2E fue ANGLE/Google Vulkan SwiftShader, no la Intel Iris Plus física. La lectura de framebuffer y capturas headless alteran fuertemente el tiempo de frame; lecturas de aproximadamente 3 FPS durante captura no son una medición representativa del equipo objetivo. En una medición previa sin captura, SwiftShader registró 23 FPS y p10 19, igualmente no extrapolables a Iris Plus. La validación de hardware real requiere navegador con aceleración física habilitada.

No se modificaron OSM, los criterios de evaluación, la física de juego ni el backend. No se hicieron commits ni se inició B.5/B.6. La megafase B.4 permanece **PARCIAL** por falta de verificación en campo de normativa, trazado y rendimiento en hardware físico.
