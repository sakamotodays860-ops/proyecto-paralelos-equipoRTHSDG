# Sprint UI.3 — controles, reversa, cámara e interfaz

**Fecha:** 2026-11-26
**Estado:** completado y validado en la batería automatizada.

## Cambios

- La conducción geográfica acepta simultáneamente las flechas y WASD para acelerar, frenar y girar. Se quitó la lógica que anulaba un grupo de teclas según la preferencia del menú, ya que las preferencias describen el esquema mostrado pero la solicitud exige que ambos grupos funcionen.
- Se conserva la reversa mediante el selector de marcha existente (R) y sus límites/controles físicos. La prueba mide el desplazamiento real del vehículo mientras está en R, frena hasta detenerlo y vuelve a D; no coloca el vehículo artificialmente.
- C cambia entre primera y tercera persona en las tres rutas. La prueba contrasta la posición efectiva de la cámara y confirma que el estado del vehículo no cambia al alternar la vista. El render se solicita inmediatamente tras el cambio.
- Las teclas no se procesan como controles al editar campos. Se liberan controles mantenidos si la ventana pierde foco o queda oculta.
- Se retiraron de la interfaz únicamente los dos mensajes de producto señalados en el sprint. Se conservan las ayudas educativas, las señales y el panel de diagnóstico de rendimiento, incluida la exportación JSON.
- Playwright reutiliza la instancia Vite de `http://localhost:5174`; la configuración exige `strictPort` y no inicia un segundo servidor si ya está disponible.

No se modificaron geometría OSM, física, colisiones, reglas educativas, backend ni componentes C++/OpenMP/MPI.

## Validación

- `npm test`: **22/22**.
- `npm run build`: aprobado. Vite mantiene el aviso de chunk principal por encima de 500 kB (828,49 kB minificado; 216,94 kB gzip); no impide el build.
- `npm run test:e2e`: **22/22**, una corrida completa en 19,8 minutos. Incluye la cobertura geográfica de controles, reversa, alternancia de cámara, ayudas y diagnóstico; menú y práctica urbana también pasaron.
- `git diff --check`: aprobado.
- `http://localhost:5174`: HTTP 200. Vite permanece ejecutándose en ese puerto. El proxy muestra errores de conexión a `127.0.0.1:4174` si se solicita el backend, que no estaba activo durante esta validación; la navegación y el simulador frontend se probaron sin requerirlo.

## Evidencia

Capturas nuevas de la corrida global:

- [Ruta 9 — primera persona](../frontend/artifacts/playwright/render-session-1795702431946/ruta9/primera-persona.png)
- [Ruta 9 — tercera persona](../frontend/artifacts/playwright/render-session-1795702431946/ruta9/tercera-persona-conduccion.png)
- [Mercado — primera persona](../frontend/artifacts/playwright/render-session-1795702431946/mercado-petrolero/primera-persona.png)
- [Mercado — tercera persona](../frontend/artifacts/playwright/render-session-1795702431946/mercado-petrolero/tercera-persona-conduccion.png)
- [Centro — primera persona](../frontend/artifacts/playwright/render-session-1795702431946/centro-yacuiba/primera-persona.png)
- [Centro — tercera persona](../frontend/artifacts/playwright/render-session-1795702431946/centro-yacuiba/tercera-persona-conduccion.png)
- [Evidencia previa/posterior al inicio, pausa y reanudación](../frontend/artifacts/playwright/render-session-1795702431946/)
- [Regresión de render en transición de sesión](../frontend/artifacts/playwright/render-session-transition-1795703232433/)

Las capturas son salidas reales de Playwright/Chromium con Three.js y SwiftShader. La alternancia entre cámara cercana de primera persona y seguimiento trasero en tercera persona también se verifica con las coordenadas de cámara registradas por la vista; no se infiere solamente por el nombre de los archivos.

## Limitaciones

- Playwright usa Chromium con SwiftShader; esta corrida no mide rendimiento en Intel Iris Plus ni constituye validación manual en Firefox.
- El proxy al servicio local `127.0.0.1:4174` no respondió porque el backend no estaba levantado. No se cambió el backend.
- El aviso de tamaño del chunk permanece para una optimización futura independiente.
