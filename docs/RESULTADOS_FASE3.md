# Resultados Fase 3

## Estados

- **COMPLETADA Y PROBADA:** extracción OSM con caché, transformación UTM 20S, JSON/GeoJSON, GeoPackage con 11 capas, proyecto QGIS 3.40.15, diez GLB con materiales, GLTFLoader, prototipo conducible de 300 m, minimapa, cámaras, aceleración, giro, frenado, pausa, retorno y atribución visible. Node: 9/9 archivos de prueba; Playwright: 4/4; Python: 4/4; compilación Vite exitosa.
- **PARCIAL:** Ruta 9, sin campo ni leyes; extrusión no resuelve huecos/multipolígonos complejos; colisión por punto y huella; terreno plano; circuito de 300 m no es recorrido a Campo Pajoso.
- **PENDIENTE:** pin para el Mercado Petrolero actual, rutas completas 2–3 km, centro conducible, señalización local verificada, elevación y hardware físico.

Datos extraídos: 668,133 bytes OSM; 573/786/906 nodos; 100/140/148 ways y 2/2/9 relaciones por zona. Procesados: Ruta 9 73 calles/5 edificios, Mercado candidato 87/9, Centro 72/13. Sin referencias node colgantes, huellas inválidas ni vías colapsadas en los recortes. El JSON Ruta 9 mide 195,536 bytes.

Capturas y métricas verificables: `frontend/artifacts/playwright/phase3/`. Chromium headless / SwiftShader registró 92 draw calls, 4,140 triángulos, 48 geometrías, una textura, 16 de las 73 vías y 2 de las 5 huellas en el sector visible, y una muestra de 13 FPS. La pantalla quedó lista 7.1 s tras navegar desde las rutas; las solicitudes locales de mapa y GLB midieron 3.4 ms y 2.6 ms. `tree.glb` transfirió 15,272 bytes. No son mediciones de la GPU física. Los diez GLB suman 93,368 bytes. Bundle Vite: 840.70 kB minificado (220.68 kB gzip), con aviso de chunk principal >500 kB; chunk geográfico separado 54.14 kB.

Limitaciones de fuentes: Overpass devolvió 504/timeout; fallback a API OSM limitada. Mercado Campesino way 628810849 no se considera Mercado Petrolero actual. Ningún `maxspeed` se ofrece como normativa. No se ha realizado Fase 4 ni se ha comprometido código.
