# Corrección crítica — renderizado al iniciar una sesión geográfica

Fecha: 2026-11-25. Estado: **corregido y validado** en Mercado Barrio Petrolero, Ruta 9 y Centro de Yacuiba.

## Causa raíz

`GeographicDrivingView.setPlayerTrafficStatus()` guardaba el diagnóstico en `this.host.dataset.playerSignalState`. Como el host es `.urban-world`, esto creaba en el host el atributo `data-player-signal-state`. `UrbanPracticeController.updateHud()` usa `root.querySelector('[data-player-signal-state]')` para encontrar el `<strong>` del panel educativo. El host aparece antes en el árbol que ese `<strong>`, por lo que el selector devolvía el `div.urban-world` completo. La asignación de `stateLabel.textContent = '—'` reemplazaba todos sus hijos: canvas Three.js, minimapa, leyenda y atribución.

La secuencia se repetía en cada actualización del HUD. La escena y el contexto WebGL seguían vivos, pero el canvas quedaba retirado del DOM, dejando visible el color de fondo del host. No era una destrucción del renderer, fallo de cámara, carga tardía de OSM, pérdida de contexto ni detención del RAF.

La auditoría encontró además que la lectura anterior del framebuffer consultaba el back buffer predeterminado con `readPixels`; en Chromium/SwiftShader podía devolver un solo color aun cuando la página mostraba la escena. Se corrigió el diagnóstico para renderizar la misma escena/cámara a un `WebGLRenderTarget` temporal, leer ese buffer y restaurar el render visible. Esto permite comprobar geometría y color sin depender de la captura estándar del compositor.

## Solución

- `GeographicDrivingView.setPlayerTrafficStatus()` publica ahora su atributo como `data-view-player-signal-state`, separado del selector del HUD.
- `getRenderDiagnostics()` y `captureRenderFrameForEvidence()` usan una lectura offscreen de WebGL y vuelven a dibujar el canvas normal después de la lectura.
- Se reforzó la E2E geográfica para verificar el canvas y el contenido del framebuffer antes/después de iniciar, al pausar y al reanudar; guarda tanto PNG de la captura de página como PNG leído del framebuffer WebGL.
- No se modificaron `UrbanPracticeController.js`, la geometría o coordenadas OSM, controles, física, colisiones, educación, tráfico, peatones, audio ni el backend nativo.

## Validación visual

La E2E de transición probó las tres rutas. En cada una verificó que el canvas está conectado, tiene tamaño CSS y de buffer positivo, que WebGL no perdió el contexto, que hay draw calls/triángulos y que una cuadrícula de 64 muestras contiene más de tres colores distintos.

En las capturas posteriores al inicio:

- Mercado: canvas 1234×520, 47 colores distintos, 282 draw calls y 116.952 triángulos.
- Ruta 9: canvas 1234×520, 39 colores distintos, 134 draw calls y 47.742 triángulos.
- Centro: canvas 1234×520, 41 colores distintos, 507 draw calls y 63.820 triángulos.

Todos los contextos WebGL reportaron `contextLost: false`. También se comprobó conducción con aceleración, pausa/reanudación, primera/tercera persona, minimapa, tráfico, peatones y señales simuladas. Mercado se comprobó en preparación, después de iniciar, durante la conducción y en pausa/reanudación. La prueba anterior y posterior conserva `captureGeoOverview()` y las capturas de tráfico/señal/peatones.

Capturas nuevas, sin sobrescribir las anteriores:

La batería global generó capturas nuevas en `frontend/artifacts/playwright/render-session-transition-1795659160997/`. La corrida enfocada previa se conserva en `frontend/artifacts/playwright/render-session-transition-1795658109657/`.

- Por zona: `antes-iniciar-sesion.png`, `despues-iniciar-sesion.png`, `pausada.png`, `reanudar.png`, `primera-persona.png`, `tercera-persona.png`.
- Por zona: `antes-iniciar-framebuffer.png`, `despues-iniciar-framebuffer.png`, `pausa-framebuffer.png` y sus JSON con renderer, canvas, draw calls, triángulos y muestra de colores.
- Capturas de regresión geográfica más amplias: `frontend/artifacts/playwright/render-session-1795657935522/`.

## Pruebas

Validación enfocada posterior a la corrección:

- `npm run test:e2e -- e2e/phase3-geography.spec.js e2e/render-session-regression.spec.js`: **2/2 aprobadas**, cubriendo las tres rutas.

Validación completa posterior a la corrección (2026-11-25):

- `cd frontend && npm test`: **22/22 aprobadas**.
- `cd frontend && npm run build`: **aprobado**; mantiene el aviso de bundle principal superior a 500 kB.
- `cd frontend && npm run test:e2e`: **21/21 aprobadas en 14,8 min**.
- `git diff --check`: **aprobado**.

## Archivos y limitaciones

- Código: `frontend/src/components/GeographicDrivingView.js`.
- Regresión/evidencia: `frontend/e2e/phase3-geography.spec.js`, `frontend/e2e/render-session-regression.spec.js`.
- Seguimiento: `docs/ESTADO_EJECUCION.md`.

La inspección gráfica se ejecutó con Chromium/SwiftShader, no en una GPU Iris Plus física. La lectura offscreen valida el renderer y el contenido de la escena en esta plataforma; queda pendiente medir rendimiento real en la computadora del usuario. La pérdida del canvas al cambiar el estado tiene regresión automatizada global.
