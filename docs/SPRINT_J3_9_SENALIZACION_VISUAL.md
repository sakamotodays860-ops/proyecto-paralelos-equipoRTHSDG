# Sprint J.3.9 — señales de tránsito con imágenes

**Estado: PARCIAL.** Cinco ilustraciones educativas originales se integraron al capítulo 8 después de contrastar sus significados y rasgos con la referencia técnica localizada. El material suministrado se revisó, pero no se incorporaron sus rasters porque carece de procedencia/licencia verificable; aeropuerto queda pendiente. La lámina de agentes no fue proporcionada. La guía no certifica la adopción municipal ni la vigencia técnica local de los diseños.

## Alcance y clasificación

- **YA IMPLEMENTADO Y FUNCIONAL, conservado:** menú aprobado, entrada ESTUDIAR, diez capítulos, navegación anterior/siguiente/índice, estado consultado/estudiado, guardado local, acceso a las tres rutas prácticas, 13 prácticas técnicas y examen teórico pendiente/desactivado. No se tocaron datos de rutas, banco de preguntas ni progreso existente.
- **IMPLEMENTADO CON DEFECTOS, corregido:** el capítulo de señalización solo aceptaba una imagen con rótulo de fuente; no identificaba categoría, significado, respuesta educativa ni el alcance de la verificación. El render ahora distingue ilustración educativa, fuente, ejemplo y “aplicación local pendiente”, con texto alternativo y título.
- **IMPLEMENTADO PARCIALMENTE, completado:** se amplió el inventario de seis páginas del nuevo PDF y la matriz de recursos pendientes. Se conservaron textos de gestos de agentes sin inventar posturas.
- **NUEVO:** cinco SVG originales del proyecto para P-1b, P-31, R-7, semáforo de tres lentes y doble línea central; una prueba automatizada de assets y otra de render/descarga en navegador.
- **PENDIENTE:** uso de las imágenes raster del PDF (no hay autor/licencia/autorización); imagen de aeropuerto (misma falta de licencia y divergencia con la referencia técnica); lámina legible de gestos de agente; confirmación de adopción, diseño vigente y aplicabilidad urbana municipal de Yacuiba.

## Revisión del documento proporcionado

Se inspeccionaron las seis páginas de `/home/helen/Descargas/senales_de_transito_2.pdf`: curva derecha, paso peatonal, prohibición de adelantamiento, semáforo vehicular, doble línea continua y pictograma de aeropuerto. El PDF no ofrece texto extraíble ni crédito identificable, licencia abierta o autorización de reproducción. Que no se vea una marca de agua no resuelve derechos. La tabla página por página, diferencias de diseño y estado está en [IMAGENES_SENALES_PENDIENTES.md](IMAGENES_SENALES_PENDIENTES.md).

La revisión determinó que la página 3 muestra un vehículo rojo donde la representación R-7 descrita por la fuente técnica consultada usa pictogramas negros. La página 5 presenta doble línea amarilla, cuyo uso se describe para determinados tipos de calzada; no debe generalizarse a toda calle. La página 6 tiene un panel azul cuadrado con avión blanco, distinto en varios rasgos de I-21 en la fuente consultada. Ninguna página raster se copió ni se publicó.

## Fuente técnica y límites

La compilación institucional consultada del Código Nacional de Tránsito, art. 61, menciona el Manual Interamericano. En esa referencia: P-1b (curva derecha) p. impresa 53; P-31 (proximidad de paso peatonal) p. 63; R-7 (prohibición de adelantar) p. 39; I-21 (aeropuerto) p. 82; semáforos vehiculares pp. 175–177; demarcaciones centrales pp. 117–119. La fuente consultada describe dos vehículos negros para R-7, tres lentes verticales rojo/amarillo/verde, y restricciones de no cruzar la doble barrera en los casos señalados. El manual trata calles urbanas y carreteras, pero es histórico; ni la referencia del Código ni el catálogo general de manuales de ABC demostraron aquí la edición municipal vigente en Yacuiba.

Los dibujos en `frontend/public/study/signals/` son de elaboración propia, no calcos de las figuras publicadas en el manual. Se muestran como **ilustraciones educativas** que resumen un patrón técnico contrastado, no como imágenes documentales, normas actuales completas ni señalización instalada en las tres rutas. El manual consultado incluye una nota de cortesía y “sin valor comercial”; sus gráficos no se reprodujeron.

Fuentes web:

- [Ministerio de Gobierno — Código Nacional de Tránsito y Reglamento (compilación de consulta)](https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf)
- [UNASEV — Manual Interamericano de Dispositivos para el Control del Tránsito de Calles y Carreteras](https://www.gub.uy/unidad-nacional-seguridad-vial/sites/unidad-nacional-seguridad-vial/files/documentos/publicaciones/Manual%20Interamericano%20de%20Dispositivos%20de%20Control.pdf)
- [ABC — MI/SGC-002 v3 (listado institucional de manuales ABC)](https://www.abc.gob.bo/wp-content/uploads/2025/09/MI-SGC-002-v3.pdf), utilizado solo para confirmar que existe documentación ABC de dispositivos, no como prueba del diseño concreto de cada señal.

## Archivos modificados

- `frontend/src/data/study/VerifiedSignalIllustrations.js` — inventario, metadatos didácticos y estados pendientes.
- `frontend/public/study/signals/*.svg` — cinco recursos vectoriales originales.
- `frontend/src/data/study/DrivingManual.js` — precisión del capítulo 8, fuentes y cinco ilustraciones.
- `frontend/src/components/StudyGuide.js`, `frontend/src/styles/study-guide.css` — render accesible y presentación adaptable.
- `frontend/tests/driving-manual.test.js`, `frontend/e2e/sprint-j3-8-study-manual.spec.js` — validación de contenido y assets.
- `docs/IMAGENES_SENALES_PENDIENTES.md`, `docs/ESTADO_EJECUCION.md`, `docs/PROGRESO_CONDUCIR_YACUIBA.md`.

## Evidencia y validación

La E2E comprueba que cada imagen cargue dimensiones, alt y title; aeropuerto no aparece. Captura individual por recurso: `frontend/artifacts/playwright/sprint_j3_9/run-1795813214558/senal-*.png`; vista del capítulo: `.../07-senalizacion-ilustraciones.png`. Las capturas previas de J.3.8 quedan conservadas. Se inspeccionó la captura del semáforo y la disposición, rotulado y atribución aparecen en el navegador.

Resultados finales:

- `npm test`: **27/27** aprobadas.
- `npm run build`: aprobado; chunk inicial 877,49 kB minificado (232,58 kB gzip) y aviso normal de Vite por superar 500 kB.
- `npm run test:e2e`: **28/28** aprobadas, 21,5 min. El primer recorrido global dio 27/28 por una aserción que esperaba la redacción anterior sobre los gestos; se actualizó la expectativa al texto vigente, pasó el caso aislado 1/1 y la suite global repetida 28/28. Caso focal adicional tras ampliar capturas: **1/1**.
- `git diff --check`: aprobado.
- Puerto: el único listener Vite comprobado pertenece al proyecto, mantiene `server.port: 5174` y `strictPort: true`; HTTP 200. No se inició servidor en otro puerto.

## Limitaciones y cierre

No se declara J.3.9 completa porque no se pudo verificar permiso para reutilizar los seis raster del documento, aeropuerto no se integró y no hay imagen legible de gestos. El significado de las cinco ilustraciones sí se contrastó con la fuente técnica, con divergencias y alcance visibles en la interfaz. El examen teórico sigue pendiente/desactivado y no se modificó su banco; el menú, progreso, tres rutas y 13 modalidades permanecen preservados. B.5 continúa pospuesta; no se inicia otro sprint.
