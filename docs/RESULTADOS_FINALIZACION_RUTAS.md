# Resultados — Finalización de rutas, Megafase A.2

## Estado general

**Megafase A: PARCIAL.** Los tres trazados usan el mismo motor y tienen geometría OSM propia. Una prueba de lazo cerrado aplica dirección, aceleración y frenado al modelo vehicular a 60 pasos por segundo, sigue la polilínea completa, comprueba corredor vial/edificios y llega al radio terminal. Playwright verifica carga y conducción breve, pero no conduce punta a punta en navegador ni prueba la llegada y finalización desde el navegador. Se añadió una tarjeta de llegada con destino/distancia y acción de retorno al selector.

| Ruta | Distancia | Resultado de conducción | Dificultad estimada |
| --- | ---: | --- | --- |
| Ruta 9 y Rotonda Los Libertadores | 606,61 m | La simulación cerrada llega al destino sobre geometría conectada. | Fácil |
| Mercado Barrio Petrolero | 1.088,57 m | Llega al nodo de calle candidato próximo al pin; no acredita entrada al mercado. | Intermedia |
| Centro de Yacuiba | 373,40 m | Llega al destino por calles vehiculares y mantiene la ruta fuera de Plaza 12 de Agosto. | Intermedia-avanzada |

## Implementado

- Carga selectiva de un solo mapa por sesión en `RouteCatalog.js` y `GeographicWorldLoader.js`.
- Motor común para aceleración, freno, dirección, marcha atrás, cámara, luces/direccionales, velocímetro, HUD, minimapa y sesión.
- Colisión aproximada fuera de las vías representadas por centro y ancho OSM, además de huellas de edificios y límites del escenario.
- Llegada geográfica con radio terminal y requisito de progreso lineal mínimo del 98%, con tarjeta de resultado, destino y distancia recorrida.
- Atribución OpenStreetMap, texturas de asfalto y suelo, marcas discontinuas de orientación, aceras donde hay geometría etiquetada, edificios extruidos con ventanas y puertas procedurales.
- Vegetación de ambientación instanciada desde `tree.glb` existente. Su ubicación es decorativa y no representa árboles medidos.
- Perfiles bajo/medio/alto conectados a la vista geográfica; la densidad de vegetación y las sombras responden al perfil.
- Modo libre para los tres escenarios candidatos y estructura visible del modo escuela, sin exámenes ni reglas de tránsito no verificadas.

## Evidencia de pruebas

- Validador geográfico: válido, EPSG:32720; cero polígonos, vías o referencias inválidas en los tres recortes.
- Pruebas Python: 7/7.
- `npm test`: 9/9 suites; prueba geográfica incluye carga de las tres rutas y conducción controlada a destino con chequeo vial y de edificios.
- `npm run build`: aprobado; bundle principal de 844,56 kB (221,61 kB gzip), aviso de tamaño pendiente de división.
- `npm run test:e2e`: 4/4. Incluye catálogo, carga separada de los tres mapas, render, minimapa, movimiento breve, frenado y alternancia de cámaras. No simula llegada completa en el navegador.
- Capturas nuevas en `frontend/artifacts/playwright/megafase-a/final/routes-1795480799815/`; los directorios anteriores se conservaron. Las métricas WebGL de Playwright usan Chromium/SwiftShader: 8 FPS (Ruta 9), 7 FPS (Mercado), 8 FPS (Centro); no describen rendimiento Intel Iris Plus.

## Calidad visual y recursos

La escena usa la textura de asfalto existente y una textura procedural de suelo, marcas discontinuas aproximadas sobre la trayectoria, huellas OSM extruidas con fachadas sencillas, y árboles instanciados con el recurso GLB existente. El vehículo sigue siendo el modelo procedural existente de NEON RUSH. No se descargaron recursos ni se generaron modelos con Blender en esta operación.

La mejora es parcial: las capturas muestran carreteras y terreno más legibles, pero no una ciudad semirrealista de alta densidad. Faltan fachadas comerciales detalladas, representación 3D específica del mercado, bordillos verificados, alumbrado, semáforos, señalización y pasos peatonales georreferenciados. Los modelos GLB de mobiliario/edificios que no están respaldados por ubicaciones no se colocaron arbitrariamente.

## Pendientes por ruta

- **Ruta 9:** el extracto conecta 606,61 m y no permite llegar a Campo Pajoso; no se prolongó con una carretera inventada. El anillo usa geometría vial OSM, pero sentidos de acceso y giros siguen sin verificación local.
- **Mercado:** el pin está próximo a una vía, pero el extremo vial seleccionado está a ~74,7 m. El objeto OSM `Mercado Campesino` no se identificó como Mercado Barrio Petrolero; falta encontrar/verificar un acceso y situar la representación provisional según datos confirmados.
- **Centro:** la plaza y calles vecinas se representan desde OSM; falta validar accesos e intersecciones en sitio y enriquecer mobiliario urbano con ubicaciones documentadas.

## Rendimiento y riesgos

El perfil gráfico inicial es bajo; comparte materiales cuando corresponde, instancia árboles y libera geometrías/materiales/texturas al cerrar la sesión. La selección de geometría visible usa límites de escenario; no hay streaming por sectores ni LOD real. La muestra final de SwiftShader fue 7–8 FPS, insuficiente para inferir los 30 FPS objetivo y no comparable con la GPU física. El bundle principal conserva advertencia sobre 500 kB.

No se marca ninguna ruta como completada para manejo real. La prueba cerrada comprueba viabilidad del modelo y corredor con entradas automáticas; aún falta validar recorrido manual completo, colisiones observadas durante conducción, llegada en Playwright, acceso del Mercado Petrolero, geometría real de Campo Pajoso, sentidos/restricciones y condiciones actuales.


## Archivos de implementación y validación

- `frontend/src/components/GeographicDrivingView.js`, `frontend/src/main.js`, `frontend/src/app/UrbanPracticeController.js`.
- `frontend/src/simulator/driving/RoadSurface.js`, `frontend/src/simulator/navigation/RouteProgress.js`.
- `frontend/src/data/routes/RouteCatalog.js`, `frontend/src/components/screens.js`.
- `frontend/tests/geography.test.js`, `frontend/e2e/phase3-geography.spec.js`.
- `docs/ESTADO_EJECUCION.md` y este informe.
