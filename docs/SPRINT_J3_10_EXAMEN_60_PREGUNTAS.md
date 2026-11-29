# Sprint J.3.10 — examen teórico y revisión del banco

**Estado: EXAMEN INTERACTIVO COMPLETADO. BANCO DE 60: COMPLETADO EN ALCANCE DOCUMENTAL, CON PENDIENTES EXCLUIDOS.** El banco activo contiene exactamente 60 preguntas distintas y elegibles (20 del banco anterior y 40 integradas desde el JSON propuesto). La clasificación no equivale a aprobación oficial del contenido normativo ni convierte el simulador en certificación.

## Auditoría y clasificación previa

| Funcionalidad | Clasificación | Resultado |
| --- | --- | --- |
| Selección aleatoria, mezcla de alternativas, clave y cálculo del banco previo | YA IMPLEMENTADA Y FUNCIONAL | Se conservó y se amplió el banco usado por las mismas funciones. |
| Pantalla de examen | IMPLEMENTADA PARCIALMENTE | Era un marcador deshabilitado; ahora monta el flujo funcional de J.3.10. |
| Revisión editorial/procedencia del nuevo archivo | NO IMPLEMENTADA | Se creó un registro individual de decisión por cada propuesta, sin cambiar el JSON original. |
| Historial persistente de intentos teóricos | NO IMPLEMENTADA | Se añade al progreso educativo existente, sin reemplazar el historial de prácticas o estudio. |
| Enlace de revisión a capítulos | IMPLEMENTADA PARCIALMENTE | Se conecta cada pregunta a un capítulo de los diez ya existentes y se abre esa sección. |

## Revisión del banco

Se conservaron íntegros los 27 registros anteriores en `THEORY_QUESTION_ARCHIVE`, con sus IDs, procedencia, respuestas, fuentes y estados. Se mantienen activos 20 registros anteriores elegibles. TEO-017, TEO-018 y TEO-019 siguen archivados, pero no se vuelven a muestrear porque duplican conceptos de TEO-008, TEO-010 y TEO-011. Las cuatro preguntas antiguas pendientes permanecen en el archivo y fuera de selección.

El JSON entregado contenía exactamente 60 preguntas y mantenía cada registro con `eligible: false` y `REQUIERE_REVISION_EDITORIAL_Y_NORMATIVA`. Se copió sin alteraciones a `frontend/src/data/education/Banco_60_Preguntas_Conducir_Yacuiba_PROPUESTA.json`. Tras cotejo individual de enunciado, clave, distractores, explicación, página, relación con capítulos y duplicación semántica:

- **40 integradas**: preguntas no normativas que se pudieron cotejar con las páginas 3–8 del manual de 14 páginas y asignar a un capítulo.
- **15 duplicadas**: se conserva el registro de auditoría, pero no suma al banco activo; cada ID apunta al concepto/ID previo equivalente.
- **5 pendientes**: GUIA-2026-025 (berma/adelantamiento), 027 (jerarquía de autoridad/señal), 031 (retirada de casco y primeros auxilios), 033 (categoría jurídica culposa) y 038 (formulación del efecto de velocidad en el tiempo de reacción). No participan en exámenes.
- Sumadas las cuatro preguntas legadas pendientes, hay **9 pendientes/excluidas** en total y **60 elegibles activas** (20 legadas + 40 nuevas). Las tres duplicadas legadas continúan en el archivo histórico y no cuentan como pendientes.

La matriz consultable por código es `PROPOSED_THEORY_QUESTION_REVIEW`; el detalle de decisión por registro se incluye en `review.reason`, `review.disposition`, `review.duplicateOf`, `studyChapterId`, página y verificación. `LEGACY_THEORY_QUESTION_REVIEW` documenta el destino de cada ID antiguo. El JSON de propuesta no se modificó a verificado.

## Relación con el material y cuidado normativo

Los capítulos relacionados son los diez IDs de `DrivingManual.js`: fundamentos, manejo defensivo, maniobras, circulación, accidentes, velocidad, infracciones, señalización, mecánica y glosario/repaso. Cada pregunta tiene además una lección compatible con los IDs educativos ya utilizados. La interfaz de revisión muestra procedencia y ofrece **ESTUDIAR ESTE TEMA**, que abre la guía existente con el capítulo seleccionado.

Las preguntas integradas comprueban lectura del manual de 14 páginas y recomendaciones generales. No se marcaron afirmaciones de velocidad, distancia obligatoria, sanciones, prioridad, alcohol o infracciones como norma vigente por el hecho de estar en un material didáctico. La pregunta de línea continua queda formulada como lectura de la recomendación contextual del manual, no como interpretación de una señal real específica. Las dudas permanecen registradas y excluidas.

Referencias para el contraste del alcance normativo: [Código Nacional de Tránsito en Gaceta Oficial](https://gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/5941) (texto de consulta histórico) y [compilación ministerial de Código y Reglamento](https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf). Estas publicaciones no se toman como consolidación certificada de vigencia a la fecha. No se incluyen artículos legales en la clave del banco activo.

## Examen, resultados e historial

- 20 preguntas sin repetición por intento, elegidas aleatoriamente entre las 60 elegibles; alternativas mezcladas con IDs que conservan la respuesta correcta.
- Navegación anterior/siguiente y cambio de respuestas hasta finalizar; las claves y explicaciones no se muestran durante el intento.
- 5 puntos por acierto; máximo 100; aprobado educativo desde 16/20 (80 puntos); sin penalización extra; respuestas vacías contabilizadas por separado.
- El resultado muestra estado, nota, correctas, incorrectas, vacías, fecha e ID.
- La revisión mantiene instantáneas de enunciado, opciones, clave, explicación, categoría, fuente, página y capítulo.
- Los intentos se anexan sin límite artificial al campo `theoryExamHistory` del progreso existente. ID repetido es idempotente. No se limita ni elimina historial previo. El almacenamiento local del navegador tiene una cuota finita; ante fallo de guardado, la pantalla informa y no afirma persistencia.
- Persistencia comprobada también en Firefox 156 mediante geckodriver: se completó un intento 20/20, el ID se conservó en `localStorage` con cantidad 1 antes y después de recargar, y reapareció en el historial visible. Captura: `frontend/artifacts/playwright/sprint_j3_10/firefox-historial-persistente.png`. La automatización Playwright global usa Chromium/SwiftShader; la comprobación Firefox se ejecutó por separado con el navegador real instalado.

## Pruebas y capturas

`npm test`: 27/27 archivos aprobados. `npm run build`: aprobado; chunk inicial 879,49 kB (233,10 kB gzip), con la advertencia existente de Vite por superar 500 kB. `npm run test:e2e`: 29/29 aprobadas en 24,1 min en la última corrida. E2E focal repetida: 1/1; pasó también integrada en la global final. Firefox real: un intento 20/20 e historial con procedencia recuperado tras recarga. `git diff --check`: aprobado al cierre. La E2E usa el banco importado únicamente para calcular qué alternativa debe pulsar y opera por controles visibles reales; no escribe una calificación o resultado artificial.

Capturas de interfaz generadas por Playwright en `frontend/artifacts/playwright/sprint_j3_10/run-1795820732713/`: inicio, pregunta 1/20, pregunta 10/20, entrega/aprobado, reprobado, revisión, capítulo abierto, historial persistente y regreso al menú. La captura real de Firefox está en `frontend/artifacts/playwright/sprint_j3_10/firefox-historial-persistente.png`. No son renders conceptuales.

## Archivos de esta entrega

- `frontend/src/data/education/Banco_60_Preguntas_Conducir_Yacuiba_PROPUESTA.json` — copia de referencia inalterada.
- `frontend/src/data/education/TheoryQuestionBank.js` — integración y matrices auditables sobre las funciones del banco ya existente.
- `frontend/src/components/TheoryExam.js`, `screens.js`, `StudyGuide.js`, `main.js`, `style.css` — interfaz y enlace a estudio.
- `frontend/src/storage/DrivingSchoolProgress.js` — persistencia idempotente de intentos en el progreso existente.
- Pruebas unitarias de banco/progreso y E2E J.3.10; actualizaciones puntuales a las antiguas expectativas del examen deshabilitado.

No se alteraron OSM, física, controles, rutas, prácticas técnicas ni backend de simulación. No se recuperó la antigua Escuela de Conducción ni se modificó el puerto. No se creó commit ni se inició B.5 o B.8.
