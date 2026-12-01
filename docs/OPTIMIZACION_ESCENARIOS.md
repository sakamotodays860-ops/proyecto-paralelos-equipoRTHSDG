# Optimización de escenarios — línea base

El equipo objetivo reportado es i5-1035G1 con gráfica integrada Ice Lake y 10 GiB RAM; no se ha medido en ese equipo durante esta fase. WebGL usa antialiasing, pixel ratio máximo 1.25 y render limitado a 30 Hz. Los materiales viales se comparten; se dibujan 16 de las 73 calles y 2 de los 5 edificios del JSON en la ventana del prototipo.

La vista expone calls, triangles, geometries, textures, longitud del JSON y muestra FPS vía `renderer.info`/bucle de render. Playwright en Chromium headless con SwiftShader sirve para validar carga, no FPS de GPU real. El reporte medido se genera en `frontend/artifacts/playwright/phase3/performance-headless.json`.

La muestra Chromium headless / SwiftShader registró 92 draw calls, 4,140 triángulos, 48 geometrías, una textura y 13 FPS; no usarlo para afirmar rendimiento de GPU física. Bundle global: 840.70 kB minificado (220.68 kB gzip); chunk geográfico diferido: 54.14 kB. La pantalla quedó lista en 7.1 s, con fetch local de mapa y GLB de 3.4 ms y 2.6 ms. Próximas oportunidades: metadatos del bundle para separar dependencias arcade, instanciar fachadas/props y perfilar sombras en GPU física. No reducir calidad sin pruebas en hardware.
