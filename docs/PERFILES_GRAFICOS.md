# Perfiles gráficos

El render geográfico existente limita la tasa práctica de dibujo a 30 Hz, usa `powerPreference: low-power` y limita pixel ratio. No se encontraron perfiles funcionales seleccionables (bajo/medio/alto) para calidad de sombras, LOD o distancia de dibujado asociados a las tres rutas.

La medición reportada de Fase 3 corresponde a Chromium headless/SwiftShader y no a GPU Intel física. Ver `frontend/artifacts/playwright/phase3/performance-headless.json`. No afirmar 30 FPS en el hardware objetivo sin una medición física reproducible.
