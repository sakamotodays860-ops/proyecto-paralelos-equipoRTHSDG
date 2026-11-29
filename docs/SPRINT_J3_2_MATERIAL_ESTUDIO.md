# Sprint J.3.2 — guía interactiva de estudio

Fecha: 2026-11-26
Estado: **COMPLETADO según los criterios de J.3.2**.

## Auditoría y clasificación

| Funcionalidad | Estado inicial | Decisión |
|---|---|---|
| Menú aprobado con accesos Estudiar, Examen teórico y Examen práctico | YA IMPLEMENTADA Y FUNCIONAL | Se conserva sin cambiar el menú. |
| Escuela de Conducción, lecciones, conos, estacionamientos y prácticas J.2 | YA IMPLEMENTADA Y FUNCIONAL | Se conserva dentro de su pantalla existente. |
| Persistencia local del progreso educativo | IMPLEMENTADA CON DEFECTOS para distinguir lectura de estudio | Se extiende el esquema existente con un registro independiente por lección. |
| Área Estudiar organizada como guía del PDF | NO IMPLEMENTADA | Se añade catálogo de cinco módulos y lector de lecciones dentro de la Escuela existente. |
| Banco y examen teórico | NO IMPLEMENTADO | Se mantienen explícitamente pendientes; no se agregan preguntas ficticias ni se habilita el examen. |

## Revisión de `Archivoguia.pdf`

Se confirmó acceso al PDF adjunto: 57 páginas, aproximadamente 3 MB. Es un documento escaneado/fotografiado; `pdftotext` no extrajo contenido. Se generaron láminas de contacto de las 57 páginas y se revisaron visualmente; las páginas 42–57 también se inspeccionaron por separado por su contenido gráfico y técnico. No se atribuyen al documento autor, fecha ni licencia que no sean legibles.

Temas identificados y su tratamiento:

| Páginas | Contenido observado | Tratamiento en la guía |
|---|---|---|
| 2, 10, 13 | Tipos de vehículo y elementos del tránsito | Lección “Elementos que participan en el tránsito”. |
| 3, 5–8, 35 | Riesgos, alcohol, cansancio, manejo defensivo y bocina | Se desarrolla cansancio y manejo defensivo; no se convierten preguntas sobre alcohol en consejo legal. |
| 4, 7, 9 | Direccionales con mención de 20 m y salida de estacionamiento | Se registra la respuesta de la diapositiva y la discrepancia con el texto normativo consultado; 20 m no se enseña como obligación vigente. |
| 11–14 | Licencia, advertencia de curva y distancia de señalización | Se reconocen los temas; no se reproduce la fotografía de identificación de p. 11 ni se publican datos personales. Las distancias borrosas quedan sin respuesta. |
| 15–20 | Alcance del código, maniobras de motocicleta/vehículo menor, estacionamiento y fallas mecánicas | Se identifican; opciones o enunciados poco legibles y afirmaciones sancionatorias no se convierten en reglas de la lección. |
| 21–25 | Accidente, rotonda, sanciones y asistencia | El punto de prioridad en rotonda queda señalado como pendiente. No se enseñan montos, sanciones ni procedimientos basados en láminas ilegibles. |
| 26, 28–36 | Zona escolar, valores de velocidad, señales y factores de riesgo | Lección de contraste: valores de la guía separados del reglamento antiguo consultado y sujetos a contexto/señalización; no se presenta una tabla de límites vigentes. |
| 37–41 | Categorías de infracción, tipos de accidente y respuesta de ambulancia | Se identifican como temas; etiquetas y respuestas no suficientemente legibles, excluidas de explicaciones evaluables. |
| 42–49 | Advertencia, función/clases, servicios, regulación, paso peatonal y clasificación | Lecciones sobre función/clasificación y cruce peatonal. Los pictogramas del PDF no tienen nitidez para reproducir una señal oficial. |
| 50–53 | Demarcación vial; p. 53 afirma restricción de adelantamiento por línea continua | Se enseña a observar y buscar una fuente técnica; afirmación no presentada como norma verificada. |
| 52, 54–57 | Radiador, pregunta de dirección hidráulica y elementos de suspensión | Lección introductoria sobre radiador, resorte y amortiguador. No se infiere un fluido universal ni un procedimiento de reparación. |

Las preguntas originales se identificaron como material de las diapositivas, pero no se copiaron a un banco ni se implementó el examen de J.3.3.

## Contenido implementado

Cinco módulos y nueve lecciones con identificadores estables, objetivos, explicaciones redactadas para estudiantes, páginas de procedencia, navegación anterior/siguiente y referencias de contraste:

- **Fundamentos del tránsito:** `transito-elementos` (pp. 2, 10, 13).
- **Seguridad vial:** `riesgo-cansancio` (pp. 3, 5, 6, 35).
- **Señales de tránsito:** `funcion-clases-senales` (pp. 12, 42–49), `paso-peatonal` (pp. 43, 47), `demarcaciones-lectura` (pp. 46, 50–53). La lección identifica los ejemplos legibles de curva preventiva (p. 12), peligro (p. 42), servicio/lugar informativo (p. 44), prohibición de adelantamiento reglamentaria (p. 45) y paso peatonal (p. 47); no reconstruye sus pictogramas como señales oficiales.
- **Normas y circulación:** `maniobras-direccionales` (pp. 4, 7, 9), `velocidad-contrastes` (pp. 26, 28–36), `prioridad-y-circulacion` (pp. 17, 22, 27).
- **Conocimientos del vehículo:** `sistemas-vehiculo` (pp. 52, 54–57).

Los esquemas visuales (señales, cruce, marcas, riesgos y sistemas del vehículo) son diagramas HTML/CSS conceptuales generados por código y están rotulados como educativos, no oficiales ni geográficos. No se reutilizaron imágenes del PDF: además de su escasa legibilidad, no se pudo verificar permiso/licencia para redistribuirlas. No se dibuja ninguna forma como reproducción de señal oficial.

## Contraste normativo

El PDF no aporta bibliografía normativa legible ni fecha. Se consultaron el [Código Nacional de Tránsito en la Gaceta Oficial](https://gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/5941) y el [Código y Reglamento alojados por el Ministerio de Gobierno](https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf). El segundo archivo contiene el texto de 1973/1978; su consulta no basta para certificar vigencia, modificaciones posteriores ni aplicabilidad local actual.

El art. 50 del Código da una definición general de señal; los arts. 56 y 62 describen señalización de pasos peatonales y categorías de dispositivos. Los arts. 46, 83 y 113–116 del Reglamento se usaron para contraste, no como certificación actual de distancias, prioridad de rotondas o límites generales. La diapositiva de 20 m no coincide con la expresión “oportunamente” del art. 46 consultado; la prioridad en rotonda de p. 22 no queda confirmada por el art. 83; los valores de velocidad difieren entre diapositivas y el texto antiguo y dependen de condiciones/señalización. Esos asuntos se muestran como discrepancias o pendientes, no como instrucciones legales actuales. Para el papel técnico de señalización también se consultó esta [descripción de la ABC](https://escritorio.abc.gob.bo/certificacion/docs/2019/10/16/GPT-RTE-6-47-2019/TDR.pdf), que no sustituye un manual normativo integral.

Pendiente una verificación jurídica actualizada y el manual técnico oficial aplicable para formas y significados detallados de señales, demarcaciones, velocidades, distancias de anuncio de maniobras, prioridades/rotondas, infracciones y sanciones. El material es educativo y no sustituye normativa ni formación oficial.

## Implementación y persistencia

- `frontend/src/data/study/StudyGuide.js`: módulos, lecciones, fuentes, páginas e IDs estables.
- `frontend/src/components/StudyGuide.js`: catálogo y lector interactivos, diagramas esquemáticos y progreso visible.
- `frontend/src/components/screens.js`: inserta el punto de montaje en la Escuela existente; conserva su contenido restante.
- `frontend/src/main.js`: montaje y persistencia mediante `DrivingSchoolProgress` existente.
- `frontend/src/storage/DrivingSchoolProgress.js`: versión 3, migración desde versiones 0–2 y estados `viewed` / `studied` con marcas temporales. Abrir una lección solo registra consulta; “Marcar como estudiada” es acción explícita. No otorga calificación.
- `frontend/src/styles/study-guide.css`: adaptación visual a la identidad educativa existente y vista adaptable.
- Pruebas: `frontend/tests/study-guide.test.js`, `frontend/tests/driving-school-progress.test.js` y `frontend/e2e/sprint-j3-2-study-guide.spec.js`.

La pantalla teórica continúa desactivada hasta contar con banco de preguntas y criterios aprobados. La Escuela, rutas de práctica, conos, estacionamiento e historial se conservan.

## Validación y evidencias

- `npm test`: **25/25 aprobadas**.
- `npm run build`: **aprobado**; Vite advierte que el bundle inicial minificado supera 500 kB (862,28 kB; 228,00 kB gzip).
- E2E focal de la guía: **1/1 aprobada** (40,4 s en la última ejecución independiente).
- E2E global: **27/27 aprobadas en 23,2 min**. La primera corrida encontró una expectativa J.3.1 obsoleta que aún buscaba seis tarjetas estáticas; se actualizó para comprobar los cinco módulos interactivos y la repetición global final quedó limpia.
- `git diff --check`: aprobado.
- `http://localhost:5174`: HTTP 200. Listener persistente verificado en el proceso Vite de este proyecto con `--port 5174 --strictPort`.

Capturas reales Playwright: `frontend/artifacts/playwright/sprint_j3_2/run-1795746876635/` (9 capturas E2E: menú, catálogo, señales consultadas, paso peatonal, progreso marcado, progreso tras recargar, seguridad, Escuela/prácticas y regreso al menú; más `10-senales-detalle.png` y `11-diagrama-senales.png` para mostrar el texto y diagrama completos). Las tres rutas, audio, renderizado y conducción se validan en la suite global; J.3.2 no altera su geometría ni sus sesiones.

## Limitaciones

- Varias páginas tienen poco contraste, texto pequeño o fotografías borrosas. Se excluyeron respuestas, cifras, etiquetas y sanciones no verificables; una futura transcripción requiere una copia más nítida o fuente oficial.
- No se incorporaron fotos del PDF por derechos de reutilización desconocidos.
- La fuente legal consultada es histórica y no certifica por sí sola vigencia en 2026. No se da por validado el contenido jurídico dudoso.
- El E2E usa Chromium/SwiftShader; no acredita funcionamiento gráfico en Firefox o GPU física.
- El examen teórico y su banco permanecen fuera del alcance, conforme a la instrucción de no iniciar J.3.3.
