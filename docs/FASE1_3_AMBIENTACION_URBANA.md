# Fase 1.3 — Ambientación urbana procedural

**Fecha:** 2026-11-23
**Estado:** COMPLETADA en el alcance visual y automatizado de esta fase. La ciudad de las tres rutas ahora tiene vivienda, comercio y mobiliario procedural visible desde la cámara de conducción y en panorámicas. La ocupación urbana es una aproximación artística; no representa parcelas ni negocios verificados.

## Implementación

- `frontend/src/simulator/world/UrbanCityGenerator.js` crea parcelas de presentación deterministas usando el identificador de ruta y los identificadores OSM de las calles como semilla. Distribuye ambos lados de los ejes residenciales y urbanos que intersectan el encuadre.
- Antes de aceptar una parcela comprueba sus límites, distancia al eje vial, distancia a otras calles, separación de otras parcelas y distancia a las huellas OSM existentes. Cuando la calle tiene una acera OSM asociada, usa esa traza para dejar el lote al exterior y comprobar su despeje.
- La separación base deja margen entre el borde vial y el edificio; los autos quedan paralelos a la calle dentro de la parcela. La prueba de conducción conserva el corredor OSM de colisión. Las carreteras que se dibujan se recortan a los límites visuales; los datos OSM originales usados para navegación y colisiones no se modifican.
- Las casas tienen fachadas coloreadas, ventanas con marcos, puertas, techos a dos aguas y detalles. Los comercios tienen techos planos, toldos, letreros con nombres generados ficticios y, en Mercado, puestos con cubierta. Los lotes incluyen jardines, muros bajos de tres lados, árboles, bancos, papeleras y algunos autos estacionados. Hay farolas instanciadas a los lados de los ejes viales.
- Se usan `InstancedMesh`, geometrías y materiales compartidos, culling por frustum y LOD de fachada en celdas de 320 m. Las decoraciones repetidas no crean un objeto independiente por cada pieza.
- `GeographicDrivingView.js` incorpora el módulo, presenta una captura panorámica de la escena viva para Playwright y publica conteos de parcelas, tiendas, luces, autos y celdas LOD.

## Qué es OSM y qué es aproximación

| Elementos derivados de datos OSM | Ambientación procedural; no es cartografía verificada |
| --- | --- |
| Ejes y anchos viales, trazado de cada ruta, huellas de edificios existentes, las dos líneas de acera disponibles en Mercado/Centro, rotonda/islas y plaza cartografiadas, cuatro puntos de árbol presentes en Centro. | Parcelas nuevas, casas y comercios generados, nombre y color de tiendas, puestos, jardines, árboles añadidos, farolas añadidas, bancos/papeleras de parcela, autos estacionados y muros bajos. |

Cada lote nuevo lleva `geographySource: procedural approximation; not OSM parcel/building data`, y la capa `userData.geographyVerified` es `false`. No se crean calles, conexiones ni monumentos. Mercado sigue identificado en la interfaz como vista previa sin validación de campo. Los modelos `tree`, `street_light` y `bench` de la biblioteca siguen reutilizándose donde ya tienen una ubicación OSM apropiada; los GLB de vivienda/comercio no se deformaron para encajar en huellas distintas.

## Volumen por ruta

Conteos de la sesión Playwright con el perfil guardado por el usuario:

| Ruta | Parcelas | Tiendas | Autos decorativos | Farolas procedurales | Draw calls | Triángulos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ruta 9 | 120 | 22 | 17 | 44 | 125 | 43.556 |
| Mercado Barrio Petrolero | 200 | 137 | 28 | 133 | 156 | 103.092 |
| Centro de Yacuiba | 87 | 37 | 12 | 20 | 152 | 36.034 |

Además de esos elementos, la vista conserva los edificios OSM (3, 2 y 2 en los encuadres respectivos), árboles instanciados y mobiliario GLB sobre aceras OSM. Los límites de parcelas hacen que el contenido se mantenga junto al corredor urbano disponible y no llene de edificios todo el exterior del escenario.

## Evidencia visual real

Playwright generó las imágenes desde Chromium/SwiftShader y desde el canvas que renderiza Three.js. Cada carpeta es nueva; no se sobrescribieron capturas anteriores:

`frontend/artifacts/playwright/phase1_3/city-build-1795486154494/`

Vistas de conducción en tercera persona:

- [Ruta 9](../frontend/artifacts/playwright/phase1_3/city-build-1795486154494/ruta9/tercera-persona-minimapa.png)
- [Mercado](../frontend/artifacts/playwright/phase1_3/city-build-1795486154494/mercado-petrolero/tercera-persona-minimapa.png)
- [Centro](../frontend/artifacts/playwright/phase1_3/city-build-1795486154494/centro-yacuiba/tercera-persona-minimapa.png)

Vistas panorámicas de la escena 3D:

- [Ruta 9](../frontend/artifacts/playwright/phase1_3/city-build-1795486154494/ruta9/vista-panoramica.png)
- [Mercado](../frontend/artifacts/playwright/phase1_3/city-build-1795486154494/mercado-petrolero/vista-panoramica.png)
- [Centro](../frontend/artifacts/playwright/phase1_3/city-build-1795486154494/centro-yacuiba/vista-panoramica.png)

Comparación del mismo encuadre inicial del Mercado:

- [Antes, Fase 1.2](../frontend/artifacts/playwright/phase1_2/urban-detail-1795483583604/mercado-petrolero/tercera-persona-minimapa.png)
- [Después, Fase 1.3](../frontend/artifacts/playwright/phase1_3/city-build-1795486154494/mercado-petrolero/tercera-persona-minimapa.png)

La diferencia visible es la aparición de fachadas, techos, vegetación y filas de lotes alrededor de las calles; las panorámicas muestran la cobertura de cada sector completo. La vista del jugador mantiene terreno libre fuera de esos corredores en vez de fingir una extensión urbana cartografiada.

## Pruebas y rendimiento observado

- `cd frontend && npm test`: 12/12 archivos de pruebas aprobados; incluye distribución repetible para las tres rutas, comprobación de distancia a carreteras/huellas/aceras y prueba de recorte vial.
- `cd frontend && npm run build`: aprobado. Bundle principal 845,15 kB minificado (221,75 kB gzip); continúa el aviso de Vite por superar 500 kB.
- `cd frontend && npm run test:e2e`: 4/4 aprobadas. Playwright verifica las tres rutas, carga GLB, colisión antes/después del movimiento, movimiento, frenado, cámaras, minimapa, LOD y captura panorámica. No hubo errores de página/consola en el recorrido geográfico.
- Las muestras en SwiftShader oscilaron entre 3 y 5 FPS, con 125–156 draw calls en la sesión capturada. Son mediciones del renderizador headless, no del Intel Iris Plus; no se afirma alcanzar 30 FPS en el hardware objetivo.
- La escena libera las geometrías/materiales/texturas instanciados al destruir la vista mediante el recorrido de recursos existente. Las llamadas de salida E2E verifican que cambiar entre rutas no genera errores.

## Límites que permanecen

- Las parcelas visuales no son catastrales ni una reconstrucción exacta de lotes; su función es ambientar el tramo y todas están etiquetadas como aproximación.
- No se añadieron señales de tránsito con significado normativo; las señales colocadas son carteles ficticios de comercios. No se verificó la separación peatonal en terreno.
- Ruta 9 sigue sin aceras en el extracto OSM; las farolas y lotes procedurales se separan del borde vial con márgenes geométricos. La identidad, acceso y distribución real de Mercado continúan pendientes de validación local.
- Se necesita medir FPS/memoria en el equipo físico objetivo para certificar su rendimiento.
