# Sprint J.3.1 — organización educativa

**Estado: COMPLETADO en el alcance de navegación y pruebas automatizadas.**

## Auditoría y decisiones

| Requisito | Estado previo | Acción |
|---|---|---|
| Menú visual UI.1 y modo arcade | Implementado y funcional | Conservados; se reemplazó el paso de selección intermedio por accesos educativos directos y se mantuvieron Conducción libre, Arcade y Configuración. |
| Navegación educativa UI.2 | Implementada parcialmente | Reutilizada desde las pantallas existentes y conectada a Estudiar, Examen teórico y Examen práctico. |
| Escuela, módulos y lecciones | Implementados y funcionales | Conservados; se organizaron en seis áreas temáticas sin borrar ni inventar el contenido definitivo. |
| Evaluación integral e historial/progreso | Implementados | Conservados mediante la Escuela y `DrivingSchoolProgress`; no se creó otro controlador. |
| Prácticas J.2 | Implementadas | Conservadas y accesibles desde el apartado práctico a través de la Escuela. |
| Selector y vistas de las tres rutas OSM | Implementados | Se reutilizó `RouteCatalog` y las miniaturas existentes para las tarjetas prácticas. |
| Examen teórico de 60 preguntas | No implementado todavía | Se agregó solo su pantalla de preparación e información veraz; el botón permanece desactivado. No hay preguntas de muestra. |
| Regreso desde una sesión práctica | Implementado con defecto | Se corrigió el selector del botón de salida para no seleccionar el enlace de marca del encabezado. |

## Cambios

- El menú aprobado ofrece tres accesos directos: **ESTUDIAR**, **EXAMEN TEÓRICO** y **EXAMEN PRÁCTICO**. La navegación secundaria mantiene el modo arcade, la conducción libre y la configuración.
- La pantalla educativa principal ofrece los mismos accesos y conserva las opciones existentes de perfil, garaje, laboratorio, historial y ajustes.
- Estudiar reutiliza la Escuela actual y organiza la entrada visual por material teórico, normas, señalización, seguridad vial, manejo defensivo y mecánica. Los contenidos que no existen se identifican como pendientes; las lecciones actuales siguen siendo las que se muestran.
- Examen teórico informa que el banco de 60 preguntas y criterios de aprobación no están integrados. No genera un examen aparente.
- Examen práctico usa los tres objetos de `RouteCatalog`, sus imágenes locales reales y el `GeographicDrivingView` actual. El botón de salida retorna a la pantalla desde la que se abrió la ruta (`practicalExam` o `routes`).
- La navegación hasta maniobras y evaluación integral reutiliza la Escuela y el progreso persistente existentes.

## Validación

- `frontend/npm test`: **24/24** aprobados.
- `frontend/npm run build`: aprobado. Vite informa que el chunk principal minificado supera 500 kB (838,86 kB; 219,43 kB gzip); queda como aviso de optimización no bloqueante.
- E2E J.3.1: **1/1** aprobado; verificó los tres accesos educativos, ausencia de preguntas ficticias, tres miniaturas cargadas, selección/inicio/regreso por cada ruta y acceso a prácticas existentes. Duración: 1,4 min.
- E2E de regresión `ui1-menu.spec.js`: **1/1** aprobado; conserva comprobaciones del menú, preferencias, Escuela, controles, framebuffer Three.js en las rutas, pausa/reanudación del Mercado y tamaño móvil. Duración: 1,7 min.
- La batería E2E global y el `git diff --check` final se registran en `ESTADO_EJECUCION.md` una vez concluidos.
- Se reutilizó el servidor activo en `http://localhost:5174`; no se abrió otra instancia ni se usó otro puerto.

## Capturas

Evidencia Playwright real (Chromium con SwiftShader), corrida aprobada `frontend/artifacts/playwright/sprint_j3_1/run-1795735670824/`:

- `01-menu-principal.png`
- `02-estudiar-escuela.png`
- `03-examen-teorico-preparado.png`
- `04-rutas-del-examen-practico.png`
- `05-maniobras-y-evaluacion-existentes.png`
- `ruta-9/`, `mercado-petrolero/`, `centro-yacuiba/`: tarjeta de ruta, sesión lista y sesión iniciada.

Estas capturas documentan navegación y pantallas de esta fase, no certifican fidelidad geográfica, rendimiento físico en GPU Intel ni validez de examen oficial.

## Límites

El banco teórico de 60 preguntas, sus fuentes, los umbrales de puntuación y el examen oficial continúan pendientes de J.3.3; por ello no se habilitó el inicio. Las rutas conservan su condición de vistas previas basadas en OSM y pendientes de validación local. No se alteraron OSM, controles/físicas, conducción, tráfico, peatones, semáforos, audio, backend ni componentes C++/OpenMP/MPI. No se inicia J.3.2 ni B.8; B.5 sigue pospuesta.
