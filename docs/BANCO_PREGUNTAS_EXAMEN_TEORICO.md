# Banco de preguntas del examen teórico

## Actualización J.3.10 (2026-11-27)

**Banco activo: 60 preguntas únicas y elegibles; 9 preguntas pendientes/excluidas; 15 propuestas duplicadas.** El activo combina 20 preguntas verificadas de los 27 registros anteriores y 40 propuestas revisadas individualmente. Las 27 preguntas originales están conservadas en `THEORY_QUESTION_ARCHIVE`; tres duplicados legados no se muestrean y cuatro legados pendientes siguen excluidos. Del JSON de 60 propuestas, 15 se excluyeron por duplicación y cinco quedan pendientes (berma/adelantamiento, prioridad de autoridad/señal, primeros auxilios/casco, término jurídico culposo y formulación sobre velocidad/tiempo de reacción). El archivo JSON original permanece sin cambios y con sus 60 entradas `eligible: false`.

El examen de 20 reactivos ya está activo: aleatorización de reactivos/opciones, navegación y cambio de respuesta, 5 puntos por acierto, 80/100 para aprobación educativa, resultado desglosado, revisión con fuente/capítulo, enlace a estudio e historial persistente idempotente. No es una certificación oficial. Ver el detalle, capturas y pruebas en [Sprint J.3.10](SPRINT_J3_10_EXAMEN_60_PREGUNTAS.md).

La evaluación actual es documental y educativa. Los textos normativos históricos citados en el informe no se presentan como prueba de consolidación jurídica vigente; las propuestas con una afirmación legal específica continúan excluidas.

---

**Estado tras J.3.3B: PARCIAL.** El banco contiene 27 registros trazables; 23 están verificados y habilitados para selección de prueba, y 4 quedan excluidos por verificación pendiente. En J.3.3B se añadió una pregunta de estadística histórica oficial del OBSCD, vinculada a la lección de cruce peatonal; no establece normativa. No habilitar el examen definitivo.

## Esquema

Cada registro mantiene ID estable, cuatro alternativas, clave por ID, explicación, categoría, fuente/página o artículo/sección, procedencia, verificación, elegibilidad, referencias normativas y lección J.3.2. La procedencia `OFFICIAL` exige la etiqueta **COMPLEMENTARIA — FUENTE OFICIAL**, organismo, fecha, URL y una referencia de artículo o sección; usa `page: null` cuando la fuente citada es HTML para no inventar páginas de PDF. Las preguntas evaluables se filtran con `getEligibleTheoryQuestions`; las pendientes no entran al examen.

## Resumen estadístico

- Meta: 60; registros trazables: 27; faltantes para la meta: 33.
- Verificadas y elegibles: 23; pendientes y excluidas: 4.
- Elegibles para un intento de 20: 23.
- Procedencia A: 10.
- Procedencia B: 9.
- Procedencia C: 6.
- Complementaria — fuente oficial: 2 (1 elegible de estadística histórica; 1 pendiente y excluida por vigencia normativa no comprobada).

### Por categoría

- `elementos-del-transito`: 2
- `prevencion-y-riesgo`: 2
- `manejo-defensivo`: 1
- `maniobras-seguras`: 1
- `senalizacion-preventiva`: 3
- `funcion-de-senales`: 1
- `senalizacion-informativa`: 2
- `senalizacion-reglamentaria`: 2
- `paso-peatonal`: 1
- `senalizacion-vertical`: 1
- `clasificacion-de-senales`: 1
- `mecanica-basica`: 2
- `senalizacion-y-demarcacion`: 1
- `bocina-y-comunicacion`: 1
- `visibilidad-y-riesgo`: 1
- `cruce-peatonal`: 1
- `estadistica-seguridad-peatonal`: 1
- `direccionales`: 1
- `cansancio-y-descanso`: 1
- `conceptos-de-accidente`: 1

### Páginas utilizadas

2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 35, 40, 42, 43, 44, 45, 47, 48, 49, 52, 56

Cobertura insuficiente: obligaciones, sanciones e infracciones, prioridades/rotondas, velocidad legal, demarcaciones horizontales, direccionales, bocina y mantenimiento. No se incluyen respuestas basadas en páginas borrosas ni afirmaciones legales no resueltas.

## Preguntas

### TEO-001 — elementos-del-transito

**Pregunta:** En la lámina de medios de transporte de la guía, ¿qué conjunto aparece representado?

- A. Tractor, automóvil y motocicleta
- B. Autobús, tren y avión
- C. Bicicleta, barco y helicóptero
- D. Camión, tranvía y monopatín

**Correcta:** A

**Explicación:** La página muestra imágenes de un tractor, un automóvil y una motocicleta. La pregunta comprueba la lectura de esa lámina, no establece categorías legales.

**Procedencia:** B — Reformulada. Se redactó una pregunta clara a partir de las imágenes identificables. Concepto: Medios de transporte ilustrados.

**Fuente:** Archivoguia.pdf, p. 2. **Verificación:** verified (document) — Los tres vehículos se distinguen en la página.

**Elegible:** sí. **Lección:** `transito-elementos`.

### TEO-002 — prevencion-y-riesgo

**Pregunta:** ¿Qué dos condiciones del conductor señala la guía al preguntar por factores de accidentes con un solo vehículo?

- A. Cansancio intenso y efectos del alcohol
- B. Uso de cinturón y luces encendidas
- C. Lluvia y pavimento mojado
- D. Antigüedad del vehículo y carga

**Correcta:** A

**Explicación:** La respuesta destacada en la lámina menciona a un conductor muy cansado o bajo efectos del alcohol. Se registra como contenido de la guía, no como estadística ni diagnóstico de causalidad.

**Procedencia:** B — Reformulada. Se reformuló para preservar el contenido sin afirmar una frecuencia estadística independiente. Concepto: Cansancio y alcohol como factores de riesgo mencionados. Enunciado original: “Factores frecuentes en accidentes de carretera con un solo vehículo.”

**Fuente:** Archivoguia.pdf, p. 3. **Verificación:** verified (document) — La opción destacada es legible; no se valida la premisa estadística de frecuencia.

**Elegible:** sí. **Lección:** `riesgo-cansancio`.

### TEO-003 — manejo-defensivo

**Pregunta:** Según la explicación de manejo defensivo de la página 6, ¿qué combinación lo caracteriza?

- A. Buenos hábitos, prudencia y evitar el exceso de confianza
- B. Conducir rápido para reducir el tiempo en vía
- C. Confiar únicamente en la experiencia propia
- D. Usar la bocina en cada intersección

**Correcta:** A

**Explicación:** La lámina vincula el manejo defensivo con buenos hábitos, prudencia extrema y evitar la confianza excesiva.

**Procedencia:** B — Reformulada. Se convirtió la definición visible en una pregunta de comprensión. Concepto: Descripción de manejo defensivo.

**Fuente:** Archivoguia.pdf, p. 6. **Verificación:** verified (document) — La frase principal puede leerse en la página.

**Elegible:** sí. **Lección:** `riesgo-cansancio`.

### TEO-004 — maniobras-seguras

**Pregunta:** Al salir de un estacionamiento, ¿qué propone comprobar la lámina antes de realizar la maniobra?

- A. Señalizar y verificar que la vía esté despejada
- B. Salir marcha atrás sin observar el entorno
- C. Tocar la bocina y salir de inmediato
- D. Esperar a que otro vehículo indique cuándo salir

**Correcta:** A

**Explicación:** La página 9 presenta la señalización de la maniobra y la comprobación de que el paso esté libre. Es una recomendación educativa de la lámina.

**Procedencia:** B — Reformulada. Se reformuló la recomendación ilustrada sin añadir una distancia ni una obligación no indicada. Concepto: Salida de estacionamiento.

**Fuente:** Archivoguia.pdf, p. 9. **Verificación:** verified (document) — La recomendación es legible en la página.

**Elegible:** sí. **Lección:** `maniobras-direccionales`.

### TEO-005 — elementos-del-transito

**Pregunta:** ¿Qué tres componentes identifica la respuesta de la guía como elementos del tránsito?

- A. Usuario, vehículo y vía
- B. Motor, combustible y taller
- C. Licencia, seguro y matrícula
- D. Semáforo, puente y estacionamiento

**Correcta:** A

**Explicación:** En la página 10 se resaltan usuario, vehículo y vía. Otras señales pueden formar parte del entorno, pero no son la terna que pregunta esta lámina.

**Procedencia:** B — Reformulada. Se redactó a partir de las opciones y respuestas destacadas de la diapositiva. Concepto: Usuario, vehículo y vías. Enunciado original: “Elementos del tránsito.”

**Fuente:** Archivoguia.pdf, p. 10. **Verificación:** verified (document) — La terna resaltada es legible.

**Elegible:** sí. **Lección:** `transito-elementos`.

### TEO-006 — senalizacion-preventiva

**Pregunta:** ¿Qué advierte el ejemplo de señal preventiva de la página 12?

- A. Una curva hacia la derecha
- B. Un lugar de estacionamiento
- C. Una prohibición de adelantar
- D. La proximidad de un aeropuerto

**Correcta:** A

**Explicación:** El pictograma de la página muestra una curva hacia la derecha. Se pregunta por el ejemplo de la guía, no se certifica que la imagen sea una señal oficial vigente.

**Procedencia:** B — Reformulada. Pregunta redactada desde un pictograma que se distingue con claridad suficiente en la lámina. Concepto: Señal preventiva con curva.

**Fuente:** Archivoguia.pdf, p. 12. **Verificación:** verified (document) — El símbolo de curva se distingue; no se certifican forma, color o dimensiones normativas.

**Elegible:** sí. **Lección:** `funcion-clases-senales`.

### TEO-007 — prevencion-y-riesgo

**Pregunta:** ¿Qué riesgos enumera la página 35 como factores en accidentes de tránsito?

- A. Velocidad excesiva, alcohol e imprudencia del conductor
- B. Vía asfaltada, cinturón y mantenimiento
- C. Señalización, descanso y conducción prudente
- D. Lluvia, neblina y viento como única combinación

**Correcta:** A

**Explicación:** La lámina enumera exceso de velocidad, alcohol e imprudencia. Esta pregunta identifica el contenido escrito y no pretende medir la frecuencia de cada factor.

**Procedencia:** B — Reformulada. Se reformuló la lista textual como una pregunta de reconocimiento. Concepto: Factores de riesgo enumerados.

**Fuente:** Archivoguia.pdf, p. 35. **Verificación:** verified (document) — Los tres factores son legibles.

**Elegible:** sí. **Lección:** `riesgo-cansancio`.

### TEO-008 — senalizacion-preventiva

**Pregunta:** En la página 42, ¿para qué se presentan las señales preventivas?

- A. Para advertir de situaciones peligrosas
- B. Para indicar exclusivamente servicios turísticos
- C. Para identificar piezas del motor
- D. Para registrar la matrícula del vehículo

**Correcta:** A

**Explicación:** La diapositiva expresa que previenen al conductor o peatón sobre situaciones peligrosas. La imagen se usa solo como ejemplo del material.

**Procedencia:** A — Extraída. Se conserva la respuesta textual legible; se evita evaluar el color porque la pregunta y reproducción no bastan para validar el estándar actual. Concepto: Función preventiva. Enunciado original: “¿De qué color son las señales preventivas? / Prevenir al conductor o peatón de situaciones peligrosas.”

**Fuente:** Archivoguia.pdf, p. 42. **Verificación:** verified (document) — La función se lee con claridad; no se evalúa el color ni se presenta el dibujo como oficial.

**Elegible:** sí. **Lección:** `funcion-clases-senales`.

### TEO-009 — funcion-de-senales

**Pregunta:** ¿Qué finalidad general atribuye la página 43 a las señales de tránsito?

- A. Informar, prevenir y reglamentar la circulación
- B. Reemplazar la observación del conductor
- C. Indicar solamente la velocidad del vehículo
- D. Marcar exclusivamente zonas de estacionamiento

**Correcta:** A

**Explicación:** La página formula esa finalidad en el texto. El Código consultado también describe una función general semejante, pero esta pregunta evalúa lo que enseña la lámina.

**Procedencia:** A — Extraída. Enunciado y respuesta se leen en la diapositiva. Concepto: Informar, prevenir y reglamentar. Enunciado original: “¿Qué objeto tienen las señales en una vía?”

**Fuente:** Archivoguia.pdf, p. 43. **Verificación:** verified (document) — Contenido textual legible y consistente con el tema de la lección.

**Elegible:** sí. **Lección:** `funcion-clases-senales`.

### TEO-010 — senalizacion-informativa

**Pregunta:** Según el ejemplo de la página 44, ¿qué información ofrecen las señales informativas?

- A. Servicios y lugares que hay en el camino
- B. El estado mecánico de cada vehículo
- C. La sanción aplicable a cada conductor
- D. La velocidad instantánea del tránsito

**Correcta:** A

**Explicación:** La página describe información de servicios y lugares; la imagen muestra un aeropuerto como ejemplo. No se reconstruyen detalles de diseño normativo.

**Procedencia:** A — Extraída. Se retiene la función legible y se omite evaluar el color de una reproducción fotográfica. Concepto: Función informativa. Enunciado original: “¿De qué color son las señales informativas? / Proporcionar información de servicios y lugares que hay en el camino.”

**Fuente:** Archivoguia.pdf, p. 44. **Verificación:** verified (document) — La función y la palabra “aeropuerto” son legibles.

**Elegible:** sí. **Lección:** `funcion-clases-senales`.

### TEO-011 — senalizacion-reglamentaria

**Pregunta:** ¿Qué comunica la señal ilustrada en la página 45?

- A. No adelantar
- B. Aeropuerto próximo
- C. Paso peatonal
- D. Curva hacia la derecha

**Correcta:** A

**Explicación:** El rótulo “NO ADELANTAR” aparece en la ilustración de la página. La pregunta se limita a leer el ejemplo reproducido por la guía y no confirma por sí sola la validez de una señal real.

**Procedencia:** B — Reformulada. Se formula desde el mensaje escrito claramente legible y evita generalizar el color. Concepto: Ejemplo de prohibición de adelantamiento. Enunciado original: “¿De qué color son las señales reglamentarias? / Mostrar los límites y prohibiciones.”

**Fuente:** Archivoguia.pdf, p. 45. **Verificación:** verified (document) — El texto “NO ADELANTAR” es legible; aplicabilidad normativa del gráfico no se evalúa.

**Elegible:** sí. **Lección:** `funcion-clases-senales`.

### TEO-012 — paso-peatonal

**Pregunta:** ¿Qué representa la “cebra” de la página 47?

- A. Un paso peatonal
- B. Una zona de carga
- C. Una línea de detención de trenes
- D. Un espacio de estacionamiento

**Correcta:** A

**Explicación:** La diapositiva identifica la demarcación transversal como paso peatonal. La ilustración es educativa y no indica la ubicación de un cruce real.

**Procedencia:** A — Extraída. La función y las imágenes de cruce son legibles; la formulación se normalizó. Concepto: Paso peatonal. Enunciado original: “La línea transversal paso de cebra sirve para:”

**Fuente:** Archivoguia.pdf, p. 47. **Verificación:** verified (document) — La respuesta de la lámina se identifica visualmente.

**Elegible:** sí. **Lección:** `paso-peatonal`.

### TEO-013 — senalizacion-vertical

**Pregunta:** ¿Cómo describe la página 48 una señal vertical?

- A. Marcada en una placa sostenida por uno o más pilares
- B. Pintada únicamente sobre el pavimento
- C. Emitida solo por el silbato de un agente
- D. Proyectada sobre el parabrisas del vehículo

**Correcta:** A

**Explicación:** Esa es la descripción escrita en la diapositiva. Se evalúa la definición del material, no la conformidad técnica de una instalación particular.

**Procedencia:** A — Extraída. Se normalizó la redacción sin cambiar la definición visible. Concepto: Descripción de señal vertical. Enunciado original: “Son señales verticales las que están marcadas en una placa, sostenida en uno o más pilares.”

**Fuente:** Archivoguia.pdf, p. 48. **Verificación:** verified (document) — La definición de la lámina es legible.

**Elegible:** sí. **Lección:** `funcion-clases-senales`.

### TEO-014 — clasificacion-de-senales

**Pregunta:** ¿Qué cuatro grupos enumera la página 49 al clasificar las señales de tránsito?

- A. Verticales, horizontales, luminosas y de los policías
- B. Preventivas, comerciales, mecánicas y turísticas
- C. Diurnas, nocturnas, urbanas y rurales
- D. Peatonales, automotrices, ferroviarias y aéreas

**Correcta:** A

**Explicación:** La lista visible en la página 49 contiene esos cuatro grupos. La clasificación se atribuye a la guía y no sustituye una clasificación técnica actual.

**Procedencia:** A — Extraída. La lista está escrita de forma legible. Concepto: Verticales, horizontales, luminosas y de los policías. Enunciado original: “Las señales de tránsito se clasifican en:”

**Fuente:** Archivoguia.pdf, p. 49. **Verificación:** verified (document) — Transcripción de la lista de la página; no certifica su exhaustividad normativa actual.

**Elegible:** sí. **Lección:** `funcion-clases-senales`.

### TEO-015 — mecanica-basica

**Pregunta:** En la pregunta de mecánica de la página 52, ¿qué elemento se asocia al sistema de refrigeración?

- A. Radiador
- B. Embrague
- C. Batería
- D. Alternador

**Correcta:** A

**Explicación:** La guía marca “radiador” entre las opciones. Es una identificación introductoria y no una instrucción para intervenir el sistema.

**Procedencia:** A — Extraída. El enunciado y tres opciones son legibles; se añadió un distractor para el formato de cuatro alternativas. Concepto: Radiador. Enunciado original: “¿Cuál de estos elementos corresponde al sistema de refrigeración?”

**Fuente:** Archivoguia.pdf, p. 52. **Verificación:** verified (document) — “Radiador” y las opciones originales se leen; la cuarta alternativa se añadió como distractor.

**Elegible:** sí. **Lección:** `sistemas-vehiculo`.

### TEO-016 — mecanica-basica

**Pregunta:** ¿Qué componente de suspensión espera identificar la pregunta de la página 56?

- A. Amortiguadores
- B. Frenos
- C. Alternador
- D. Radiador

**Correcta:** A

**Explicación:** La opción “los amortiguadores” está marcada en la pregunta de la guía y el dibujo presenta un conjunto de suspensión. No es una instrucción de reparación.

**Procedencia:** A — Extraída. Se conserva la opción resaltada; se normalizó el enunciado y se completó el formato de alternativas. Concepto: Amortiguadores. Enunciado original: “Qué elementos pertenecen a la suspensión.”

**Fuente:** Archivoguia.pdf, p. 56. **Verificación:** verified (document) — La opción destacada “Los amortiguadores” se lee con claridad.

**Elegible:** sí. **Lección:** `sistemas-vehiculo`.

### TEO-017 — senalizacion-preventiva

**Pregunta:** Si la lámina muestra una advertencia de peligro, ¿qué función le atribuye el material a esa clase de señal?

- A. Alertar sobre una situación peligrosa en la vía
- B. Identificar una pieza del vehículo
- C. Indicar un servicio disponible
- D. Reemplazar toda observación del entorno

**Correcta:** A

**Explicación:** La función preventiva se explica en la página 42 y se ilustra en la 12. La respuesta aplica el concepto de la guía a la situación de su ejemplo, sin añadir una regla de prioridad.

**Procedencia:** C — Complementaria. Aplicación directa del concepto explicado en la guía. Concepto: Función preventiva descrita en p. 42 y ejemplo de p. 12.

**Fuente:** Archivoguia.pdf, p. 42. **Verificación:** verified (document) — La función y el ejemplo son legibles.

**Elegible:** sí. **Lección:** `funcion-clases-senales`.

### TEO-018 — senalizacion-informativa

**Pregunta:** Al observar el ejemplo de aeropuerto de la página 44, ¿qué tipo de información presenta?

- A. Un lugar o servicio disponible en el camino
- B. Una advertencia de curva
- C. Una prohibición de adelantamiento
- D. Una marca de paso peatonal

**Correcta:** A

**Explicación:** La página incluye el dibujo y rótulo de aeropuerto dentro de su explicación de señales informativas sobre servicios y lugares.

**Procedencia:** C — Complementaria. Comprueba la relación entre ejemplo gráfico y función descrita en la misma lámina. Concepto: Ejemplo de aeropuerto dentro de la función informativa.

**Fuente:** Archivoguia.pdf, p. 44. **Verificación:** verified (document) — El rótulo AEROPUERTO y la explicación son legibles.

**Elegible:** sí. **Lección:** `funcion-clases-senales`.

### TEO-019 — senalizacion-reglamentaria

**Pregunta:** La señal con el texto “NO ADELANTAR” de la página 45 se usa como ejemplo de una señal que comunica…

- A. Una prohibición
- B. Un servicio de emergencia
- C. Una curva
- D. Un sitio de interés

**Correcta:** A

**Explicación:** La propia página explica que las señales reglamentarias muestran límites y prohibiciones, y presenta “NO ADELANTAR” como ejemplo. La pregunta se refiere al documento.

**Procedencia:** C — Complementaria. Relaciona el ejemplo legible con la categoría nombrada en la misma página. Concepto: Explicación y ejemplo de señal reglamentaria de p. 45.

**Fuente:** Archivoguia.pdf, p. 45. **Verificación:** verified (document) — Texto y categoría visibles; no se afirma vigencia del diseño mostrado.

**Elegible:** sí. **Lección:** `funcion-clases-senales`.

### TEO-020 — senalizacion-y-demarcacion

**Pregunta:** En las ilustraciones de las páginas 47 y 48, ¿qué diferencia describe la guía entre un paso de cebra y una señal vertical?

- A. El paso de cebra aparece como demarcación transversal y la vertical como placa sostenida por pilares
- B. Ambos son siempre señales luminosas
- C. El paso de cebra se instala sobre un pilar y la vertical se pinta en la calzada
- D. La guía los presenta como partes del sistema de refrigeración

**Correcta:** A

**Explicación:** La página 47 muestra franjas de cruce sobre la calzada; la 48 describe una señal vertical como placa sostenida por pilares. Esta comparación resume únicamente esos ejemplos.

**Procedencia:** C — Complementaria. Comparación pedagógica directa entre dos conceptos visibles en páginas consecutivas. Concepto: Páginas 47 (paso de cebra) y 48 (señal vertical).

**Fuente:** Archivoguia.pdf, p. 47. **Verificación:** verified (document) — Ambos ejemplos se distinguen en las páginas indicadas.

**Elegible:** sí. **Lección:** `paso-peatonal`.

### TEO-021 — direccionales

**Pregunta:** ¿Qué distancia indica la guía para activar la direccional antes de girar en una vía urbana?

- A. 20 metros
- B. 5 metros
- C. 50 metros
- D. 100 metros

**Correcta:** A

**Explicación:** La página 4 muestra 20 metros y la 7 repite la pregunta. Sin embargo, el artículo 46 del Reglamento consultado habla de señalar oportunamente y no fija esta distancia. Por eso se conserva como transcripción documental, pero no puede entrar al examen activo como norma vigente.

**Procedencia:** A — Extraída. Extracción de respuesta claramente visible; se excluye del examen activo por discrepancia normativa no resuelta. Concepto: La lámina responde 20 metros. Enunciado original: “En una vía urbana, para hacer un giro, ¿cuántos metros antes debe encender la luz direccional?”

**Fuente:** Archivoguia.pdf, p. 4. **Verificación:** pending (document-and-law) — Texto documental legible; aplicabilidad normativa actual de los 20 m no verificada. Reglamento consultado, art. 46, no expresa esa distancia.

**Elegible:** no. **Lección:** `maniobras-direccionales`.

**Referencias normativas relacionadas:**

- Reglamento del Código Nacional de Tránsito (compilación histórica consultada), art. 46: https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf

### TEO-022 — cansancio-y-descanso

**Pregunta:** ¿Qué recomendación temporal presenta la página 5 para un conductor después de recorrer más de 300 km?

- A. Cambiar de conductor si hay otra persona habilitada para relevarlo
- B. Aumentar la velocidad para llegar antes
- C. Continuar aunque tenga sueño
- D. Apagar las luces y detenerse en el carril

**Correcta:** A

**Explicación:** La lámina sugiere relevar al conductor. La distancia de 300 km no se valida aquí como umbral médico o normativo universal; esta pregunta queda excluida del examen activo hasta revisar la fuente con más contexto.

**Procedencia:** B — Reformulada. Reformulada para explicitar la recomendación sin presentarla como umbral universal. Concepto: Relevo del conductor tras recorrido prolongado.

**Fuente:** Archivoguia.pdf, p. 5. **Verificación:** pending (document-and-safety-guidance) — La diapositiva es legible, pero su umbral y contexto no permiten validar una recomendación general.

**Elegible:** no. **Lección:** `riesgo-cansancio`.

### TEO-023 — conceptos-de-accidente

**Pregunta:** ¿Qué clases de accidente distingue la página 40 de acuerdo con el material presentado como Código de Tránsito?

- A. Doloso, culposo y fortuito
- B. Urbano, rural y escolar
- C. Preventivo, informativo y reglamentario
- D. Leve, medio y mecánico

**Correcta:** A

**Explicación:** La página enumera doloso, culposo y fortuito. Como la diapositiva presenta conceptos legales de una fuente/edición no identificada, se registra para trazabilidad, pero no se incluye en el examen activo.

**Procedencia:** A — Extraída. Se transcribe la lista visible sin validar su formulación legal actual. Concepto: Clasificación mostrada en la diapositiva. Enunciado original: “Según el Código de Tránsito hay accidentes doloso, culposo y fortuito.”

**Fuente:** Archivoguia.pdf, p. 40. **Verificación:** pending (document-and-law) — Lista legible; alcance jurídico y exactitud frente al texto consolidado vigente pendientes.

**Elegible:** no. **Lección:** `riesgo-cansancio`.

**Referencias normativas relacionadas:**

- Código Nacional de Tránsito (compilación histórica consultada), art. 153–155: https://gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/5941

### TEO-024 — bocina-y-comunicacion

**Pregunta:** ¿Qué dispositivo de comunicación aparece nombrado y representado en la lámina de la página 8?

- A. La bocina del vehículo
- B. El limpiaparabrisas
- C. El cinturón de seguridad
- D. La luz de retroceso

**Correcta:** A

**Explicación:** La página 8 muestra una bocina y un rótulo “NO TOCAR BOCINA”. Se evalúa la lectura de la lámina, no la vigencia de la restricción de uso que allí se afirma.

**Procedencia:** C — Complementaria. Reconocimiento del dispositivo visible; no se evalúa la regla legal de uso.

**Fuente:** Archivoguia.pdf, p. 8. **Verificación:** verified (document).

**Elegible:** sí. **Lección:** `maniobras-direccionales`.

### TEO-025 — visibilidad-y-riesgo

**Pregunta:** En la lista de la página 13, ¿qué término aparece en la opción g)?

- A. Encandilamiento
- B. Neumáticos desinflados
- C. Calzada mojada
- D. Carga sobresaliente

**Correcta:** A

**Explicación:** La lista de la página 13 incluye “encandilamiento” y “uso de luz alta”. Se identifica el término escrito, sin inferir una regla técnica de iluminación.

**Procedencia:** C — Complementaria. Selección del concepto legible de visibilidad que no se pregunta en el banco anterior.

**Fuente:** Archivoguia.pdf, p. 13. **Verificación:** verified (document).

**Elegible:** sí. **Lección:** `riesgo-cansancio`.

### TEO-026 — cruce-peatonal

**Pregunta:** Según el texto del artículo 190.I(g) de la Ley General de Transporte N.º 165, ¿qué derecho reconoce al peatón que ya inició el cruce cuando cambia la señal del semáforo?

- A. Continuar el cruce iniciado, que debe ser respetado por los conductores
- B. Iniciar otro cruce desde cualquier punto de la calzada
- C. Detenerse obligatoriamente en medio de la calzada
- D. Cruzar solo después de que cambie dos veces la señal

**Correcta:** A

**Explicación:** El texto publicado de la Ley 165 expresa que el peatón que inició el cruce puede continuarlo ante un cambio de semáforo y que los conductores deben respetarlo. La vigencia consolidada no se certificó en este sprint.

**Procedencia:** COMPLEMENTARIA — FUENTE OFICIAL. **Organismo que aloja el texto consultado:** Autoridad de Regulación y Fiscalización de Telecomunicaciones y Transportes (ATT). **Fecha de la norma:** 16-08-2011; **versión documental:** texto actualizado a noviembre de 2019. **Fuente:** [Ley General de Transporte N.º 165, copia de ATT](https://www.att.gob.bo/static/Ley_165.pdf), art. 190.I(g). No se atribuye a Archivoguia.pdf ni se asigna una página inventada.

**Verificación:** pending (official-source-text-and-current-applicability) — texto contrastado en la versión ATT actualizada a noviembre de 2019; falta confirmar modificaciones posteriores y aplicabilidad consolidada actual.

**Elegible:** no. **Lección:** `paso-peatonal`.

## Incorporaciones J.3.3A

- Se agregaron 3 IDs nuevos, sin sustituir los TEO-001–TEO-023. Dos son preguntas documentales verificadas/elegibles; una usa una fuente oficial complementaria y permanece pendiente/excluida por no contar con verificación de vigencia consolidada.
- La distribución al cierre de J.3.3A fue A: 10, B: 9, C: 6 y complementaria oficial: 1. Total entonces: 26 registros, 22 elegibles y 4 pendientes.
- La Ley 165 en el repositorio de ABC permite identificar el texto del artículo; la búsqueda no certificó que el texto consultado sea una consolidación actual ni descartó modificaciones posteriores. Por eso la pregunta no se habilita.

## Incorporación J.3.3B

### TEO-027 — estadistica-seguridad-peatonal

**Pregunta:** Según el resumen estadístico del OBSCD para 2019–2024, ¿cuántas personas fallecieron en hechos clasificados como atropello?

- A. 2.451
- B. 1.689
- C. 800
- D. 6.665

**Correcta:** A

**Explicación:** El resumen del Dossier Estadístico de Seguridad Vial Vol. 3 informa 2.451 fallecidos en atropellos entre 2019 y 2024. Es un dato histórico nacional del informe, no una estimación de Yacuiba, un riesgo individual ni una norma.

**Procedencia:** COMPLEMENTARIA — FUENTE OFICIAL. **Organismo:** Observatorio Boliviano de Seguridad Ciudadana y Lucha Contra las Drogas (OBSCD), Ministerio de Gobierno. **Fecha de publicación:** 19-12-2025. **Fuente:** [resumen institucional del Dossier Estadístico de Seguridad Vial Vol. 3](https://obscd.mingobierno.gob.bo/index.php/node/315), resumen de fallecidos por tipo de hecho, periodo 2019–2024. No se atribuye a Archivoguia.pdf ni se inventa una página.

**Verificación:** verified (official-publication) — el resumen publicado identifica por separado 2.451 muertes por atropello, 1.689 por colisión y 800 por choque.

**Elegible:** sí. **Lección:** `paso-peatonal` (se añadió una explicación contextual breve del mismo dato en la lección).

El Dossier es una fuente estadística histórica, no una ley ni un manual de conducción. Las cifras se presentan con periodo, ámbito nacional y fuente; no se usan para inferir causalidad individual, prevalencia actual ni riesgo específico de Yacuiba.

## Reglas de puntuación preparadas para J.3.4

- Selección aleatoria sin repetición: 20 preguntas de las elegibles.
- Orden de preguntas y alternativas aleatorizado; la clave sigue asociada al ID de alternativa.
- 5 puntos por respuesta correcta; 16/20 equivale a 80/100 y es el umbral educativo interno del juego, no una exigencia oficial boliviana.
- El botón y la experiencia interactiva permanecen sin cambios y desactivados.

## Fuentes de contraste

- [Código Nacional de Tránsito en Gaceta Oficial](https://gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/5941).
- [Compilación del Código y Reglamento alojada por el Ministerio de Gobierno](https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf).
- [Documento técnico de la ABC sobre señalización](https://escritorio.abc.gob.bo/certificacion/docs/2019/10/16/GPT-RTE-6-47-2019/TDR.pdf).

Los textos normativos consultados son históricos/compilados y no certifican por sí solos todas las modificaciones o aplicabilidad local vigentes. Véase también `docs/NORMATIVA_TRANSITO_BOLIVIA.md` y el informe del sprint.
