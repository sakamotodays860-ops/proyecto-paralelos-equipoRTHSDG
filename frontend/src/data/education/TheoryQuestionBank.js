import { STUDY_LESSON_IDS } from '../study/StudyGuide.js';
import proposal from './Banco_60_Preguntas_Conducir_Yacuiba_PROPUESTA.json' with { type: 'json' };
import { STUDY_CHAPTERS } from '../study/DrivingManual.js';

const guideSource = {
  id: 'archivoguia-57p',
  title: 'Archivoguia.pdf',
  pages: 57
};

// The source is a scanned slide deck. Only clearly readable concepts are
// active; historical/legal claims stay outside the future exam until verified.
export const LEGACY_THEORY_QUESTION_BANK = Object.freeze([
  {
    id: 'TEO-001', prompt: 'En la lámina de medios de transporte de la guía, ¿qué conjunto aparece representado?',
    options: [{ id: 'A', text: 'Tractor, automóvil y motocicleta' }, { id: 'B', text: 'Autobús, tren y avión' }, { id: 'C', text: 'Bicicleta, barco y helicóptero' }, { id: 'D', text: 'Camión, tranvía y monopatín' }], correctOptionId: 'A',
    explanation: 'La página muestra imágenes de un tractor, un automóvil y una motocicleta. La pregunta comprueba la lectura de esa lámina, no establece categorías legales.',
    category: 'elementos-del-transito', source: guideSource, page: 2, provenance: { type: 'B', originalPrompt: null, concept: 'Medios de transporte ilustrados', reason: 'Se redactó una pregunta clara a partir de las imágenes identificables.' },
    verification: { status: 'verified', scope: 'document', note: 'Los tres vehículos se distinguen en la página.' }, examEligible: true, lessonId: 'transito-elementos', normativeReferences: []
  },
  {
    id: 'TEO-002', prompt: '¿Qué dos condiciones del conductor señala la guía al preguntar por factores de accidentes con un solo vehículo?',
    options: [{ id: 'A', text: 'Cansancio intenso y efectos del alcohol' }, { id: 'B', text: 'Uso de cinturón y luces encendidas' }, { id: 'C', text: 'Lluvia y pavimento mojado' }, { id: 'D', text: 'Antigüedad del vehículo y carga' }], correctOptionId: 'A',
    explanation: 'La respuesta destacada en la lámina menciona a un conductor muy cansado o bajo efectos del alcohol. Se registra como contenido de la guía, no como estadística ni diagnóstico de causalidad.',
    category: 'prevencion-y-riesgo', source: guideSource, page: 3, provenance: { type: 'B', originalPrompt: 'Factores frecuentes en accidentes de carretera con un solo vehículo.', concept: 'Cansancio y alcohol como factores de riesgo mencionados', reason: 'Se reformuló para preservar el contenido sin afirmar una frecuencia estadística independiente.' },
    verification: { status: 'verified', scope: 'document', note: 'La opción destacada es legible; no se valida la premisa estadística de frecuencia.' }, examEligible: true, lessonId: 'riesgo-cansancio', normativeReferences: []
  },
  {
    id: 'TEO-003', prompt: 'Según la explicación de manejo defensivo de la página 6, ¿qué combinación lo caracteriza?',
    options: [{ id: 'A', text: 'Buenos hábitos, prudencia y evitar el exceso de confianza' }, { id: 'B', text: 'Conducir rápido para reducir el tiempo en vía' }, { id: 'C', text: 'Confiar únicamente en la experiencia propia' }, { id: 'D', text: 'Usar la bocina en cada intersección' }], correctOptionId: 'A',
    explanation: 'La lámina vincula el manejo defensivo con buenos hábitos, prudencia extrema y evitar la confianza excesiva.',
    category: 'manejo-defensivo', source: guideSource, page: 6, provenance: { type: 'B', originalPrompt: null, concept: 'Descripción de manejo defensivo', reason: 'Se convirtió la definición visible en una pregunta de comprensión.' },
    verification: { status: 'verified', scope: 'document', note: 'La frase principal puede leerse en la página.' }, examEligible: true, lessonId: 'riesgo-cansancio', normativeReferences: []
  },
  {
    id: 'TEO-004', prompt: 'Al salir de un estacionamiento, ¿qué propone comprobar la lámina antes de realizar la maniobra?',
    options: [{ id: 'A', text: 'Señalizar y verificar que la vía esté despejada' }, { id: 'B', text: 'Salir marcha atrás sin observar el entorno' }, { id: 'C', text: 'Tocar la bocina y salir de inmediato' }, { id: 'D', text: 'Esperar a que otro vehículo indique cuándo salir' }], correctOptionId: 'A',
    explanation: 'La página 9 presenta la señalización de la maniobra y la comprobación de que el paso esté libre. Es una recomendación educativa de la lámina.',
    category: 'maniobras-seguras', source: guideSource, page: 9, provenance: { type: 'B', originalPrompt: null, concept: 'Salida de estacionamiento', reason: 'Se reformuló la recomendación ilustrada sin añadir una distancia ni una obligación no indicada.' },
    verification: { status: 'verified', scope: 'document', note: 'La recomendación es legible en la página.' }, examEligible: true, lessonId: 'maniobras-direccionales', normativeReferences: []
  },
  {
    id: 'TEO-005', prompt: '¿Qué tres componentes identifica la respuesta de la guía como elementos del tránsito?',
    options: [{ id: 'A', text: 'Usuario, vehículo y vía' }, { id: 'B', text: 'Motor, combustible y taller' }, { id: 'C', text: 'Licencia, seguro y matrícula' }, { id: 'D', text: 'Semáforo, puente y estacionamiento' }], correctOptionId: 'A',
    explanation: 'En la página 10 se resaltan usuario, vehículo y vía. Otras señales pueden formar parte del entorno, pero no son la terna que pregunta esta lámina.',
    category: 'elementos-del-transito', source: guideSource, page: 10, provenance: { type: 'B', originalPrompt: 'Elementos del tránsito.', concept: 'Usuario, vehículo y vías', reason: 'Se redactó a partir de las opciones y respuestas destacadas de la diapositiva.' },
    verification: { status: 'verified', scope: 'document', note: 'La terna resaltada es legible.' }, examEligible: true, lessonId: 'transito-elementos', normativeReferences: []
  },
  {
    id: 'TEO-006', prompt: '¿Qué advierte el ejemplo de señal preventiva de la página 12?',
    options: [{ id: 'A', text: 'Una curva hacia la derecha' }, { id: 'B', text: 'Un lugar de estacionamiento' }, { id: 'C', text: 'Una prohibición de adelantar' }, { id: 'D', text: 'La proximidad de un aeropuerto' }], correctOptionId: 'A',
    explanation: 'El pictograma de la página muestra una curva hacia la derecha. Se pregunta por el ejemplo de la guía, no se certifica que la imagen sea una señal oficial vigente.',
    category: 'senalizacion-preventiva', source: guideSource, page: 12, provenance: { type: 'B', originalPrompt: null, concept: 'Señal preventiva con curva', reason: 'Pregunta redactada desde un pictograma que se distingue con claridad suficiente en la lámina.' },
    verification: { status: 'verified', scope: 'document', note: 'El símbolo de curva se distingue; no se certifican forma, color o dimensiones normativas.' }, examEligible: true, lessonId: 'funcion-clases-senales', normativeReferences: []
  },
  {
    id: 'TEO-007', prompt: '¿Qué riesgos enumera la página 35 como factores en accidentes de tránsito?',
    options: [{ id: 'A', text: 'Velocidad excesiva, alcohol e imprudencia del conductor' }, { id: 'B', text: 'Vía asfaltada, cinturón y mantenimiento' }, { id: 'C', text: 'Señalización, descanso y conducción prudente' }, { id: 'D', text: 'Lluvia, neblina y viento como única combinación' }], correctOptionId: 'A',
    explanation: 'La lámina enumera exceso de velocidad, alcohol e imprudencia. Esta pregunta identifica el contenido escrito y no pretende medir la frecuencia de cada factor.',
    category: 'prevencion-y-riesgo', source: guideSource, page: 35, provenance: { type: 'B', originalPrompt: null, concept: 'Factores de riesgo enumerados', reason: 'Se reformuló la lista textual como una pregunta de reconocimiento.' },
    verification: { status: 'verified', scope: 'document', note: 'Los tres factores son legibles.' }, examEligible: true, lessonId: 'riesgo-cansancio', normativeReferences: []
  },
  {
    id: 'TEO-008', prompt: 'En la página 42, ¿para qué se presentan las señales preventivas?',
    options: [{ id: 'A', text: 'Para advertir de situaciones peligrosas' }, { id: 'B', text: 'Para indicar exclusivamente servicios turísticos' }, { id: 'C', text: 'Para identificar piezas del motor' }, { id: 'D', text: 'Para registrar la matrícula del vehículo' }], correctOptionId: 'A',
    explanation: 'La diapositiva expresa que previenen al conductor o peatón sobre situaciones peligrosas. La imagen se usa solo como ejemplo del material.',
    category: 'senalizacion-preventiva', source: guideSource, page: 42, provenance: { type: 'A', originalPrompt: '¿De qué color son las señales preventivas? / Prevenir al conductor o peatón de situaciones peligrosas.', concept: 'Función preventiva', reason: 'Se conserva la respuesta textual legible; se evita evaluar el color porque la pregunta y reproducción no bastan para validar el estándar actual.' },
    verification: { status: 'verified', scope: 'document', note: 'La función se lee con claridad; no se evalúa el color ni se presenta el dibujo como oficial.' }, examEligible: true, lessonId: 'funcion-clases-senales', normativeReferences: []
  },
  {
    id: 'TEO-009', prompt: '¿Qué finalidad general atribuye la página 43 a las señales de tránsito?',
    options: [{ id: 'A', text: 'Informar, prevenir y reglamentar la circulación' }, { id: 'B', text: 'Reemplazar la observación del conductor' }, { id: 'C', text: 'Indicar solamente la velocidad del vehículo' }, { id: 'D', text: 'Marcar exclusivamente zonas de estacionamiento' }], correctOptionId: 'A',
    explanation: 'La página formula esa finalidad en el texto. El Código consultado también describe una función general semejante, pero esta pregunta evalúa lo que enseña la lámina.',
    category: 'funcion-de-senales', source: guideSource, page: 43, provenance: { type: 'A', originalPrompt: '¿Qué objeto tienen las señales en una vía?', concept: 'Informar, prevenir y reglamentar', reason: 'Enunciado y respuesta se leen en la diapositiva.' },
    verification: { status: 'verified', scope: 'document', note: 'Contenido textual legible y consistente con el tema de la lección.' }, examEligible: true, lessonId: 'funcion-clases-senales', normativeReferences: []
  },
  {
    id: 'TEO-010', prompt: 'Según el ejemplo de la página 44, ¿qué información ofrecen las señales informativas?',
    options: [{ id: 'A', text: 'Servicios y lugares que hay en el camino' }, { id: 'B', text: 'El estado mecánico de cada vehículo' }, { id: 'C', text: 'La sanción aplicable a cada conductor' }, { id: 'D', text: 'La velocidad instantánea del tránsito' }], correctOptionId: 'A',
    explanation: 'La página describe información de servicios y lugares; la imagen muestra un aeropuerto como ejemplo. No se reconstruyen detalles de diseño normativo.',
    category: 'senalizacion-informativa', source: guideSource, page: 44, provenance: { type: 'A', originalPrompt: '¿De qué color son las señales informativas? / Proporcionar información de servicios y lugares que hay en el camino.', concept: 'Función informativa', reason: 'Se retiene la función legible y se omite evaluar el color de una reproducción fotográfica.' },
    verification: { status: 'verified', scope: 'document', note: 'La función y la palabra “aeropuerto” son legibles.' }, examEligible: true, lessonId: 'funcion-clases-senales', normativeReferences: []
  },
  {
    id: 'TEO-011', prompt: '¿Qué comunica la señal ilustrada en la página 45?',
    options: [{ id: 'A', text: 'No adelantar' }, { id: 'B', text: 'Aeropuerto próximo' }, { id: 'C', text: 'Paso peatonal' }, { id: 'D', text: 'Curva hacia la derecha' }], correctOptionId: 'A',
    explanation: 'El rótulo “NO ADELANTAR” aparece en la ilustración de la página. La pregunta se limita a leer el ejemplo reproducido por la guía y no confirma por sí sola la validez de una señal real.',
    category: 'senalizacion-reglamentaria', source: guideSource, page: 45, provenance: { type: 'B', originalPrompt: '¿De qué color son las señales reglamentarias? / Mostrar los límites y prohibiciones.', concept: 'Ejemplo de prohibición de adelantamiento', reason: 'Se formula desde el mensaje escrito claramente legible y evita generalizar el color.' },
    verification: { status: 'verified', scope: 'document', note: 'El texto “NO ADELANTAR” es legible; aplicabilidad normativa del gráfico no se evalúa.' }, examEligible: true, lessonId: 'funcion-clases-senales', normativeReferences: []
  },
  {
    id: 'TEO-012', prompt: '¿Qué representa la “cebra” de la página 47?',
    options: [{ id: 'A', text: 'Un paso peatonal' }, { id: 'B', text: 'Una zona de carga' }, { id: 'C', text: 'Una línea de detención de trenes' }, { id: 'D', text: 'Un espacio de estacionamiento' }], correctOptionId: 'A',
    explanation: 'La diapositiva identifica la demarcación transversal como paso peatonal. La ilustración es educativa y no indica la ubicación de un cruce real.',
    category: 'paso-peatonal', source: guideSource, page: 47, provenance: { type: 'A', originalPrompt: 'La línea transversal paso de cebra sirve para:', concept: 'Paso peatonal', reason: 'La función y las imágenes de cruce son legibles; la formulación se normalizó.' },
    verification: { status: 'verified', scope: 'document', note: 'La respuesta de la lámina se identifica visualmente.' }, examEligible: true, lessonId: 'paso-peatonal', normativeReferences: []
  },
  {
    id: 'TEO-013', prompt: '¿Cómo describe la página 48 una señal vertical?',
    options: [{ id: 'A', text: 'Marcada en una placa sostenida por uno o más pilares' }, { id: 'B', text: 'Pintada únicamente sobre el pavimento' }, { id: 'C', text: 'Emitida solo por el silbato de un agente' }, { id: 'D', text: 'Proyectada sobre el parabrisas del vehículo' }], correctOptionId: 'A',
    explanation: 'Esa es la descripción escrita en la diapositiva. Se evalúa la definición del material, no la conformidad técnica de una instalación particular.',
    category: 'senalizacion-vertical', source: guideSource, page: 48, provenance: { type: 'A', originalPrompt: 'Son señales verticales las que están marcadas en una placa, sostenida en uno o más pilares.', concept: 'Descripción de señal vertical', reason: 'Se normalizó la redacción sin cambiar la definición visible.' },
    verification: { status: 'verified', scope: 'document', note: 'La definición de la lámina es legible.' }, examEligible: true, lessonId: 'funcion-clases-senales', normativeReferences: []
  },
  {
    id: 'TEO-014', prompt: '¿Qué cuatro grupos enumera la página 49 al clasificar las señales de tránsito?',
    options: [{ id: 'A', text: 'Verticales, horizontales, luminosas y de los policías' }, { id: 'B', text: 'Preventivas, comerciales, mecánicas y turísticas' }, { id: 'C', text: 'Diurnas, nocturnas, urbanas y rurales' }, { id: 'D', text: 'Peatonales, automotrices, ferroviarias y aéreas' }], correctOptionId: 'A',
    explanation: 'La lista visible en la página 49 contiene esos cuatro grupos. La clasificación se atribuye a la guía y no sustituye una clasificación técnica actual.',
    category: 'clasificacion-de-senales', source: guideSource, page: 49, provenance: { type: 'A', originalPrompt: 'Las señales de tránsito se clasifican en:', concept: 'Verticales, horizontales, luminosas y de los policías', reason: 'La lista está escrita de forma legible.' },
    verification: { status: 'verified', scope: 'document', note: 'Transcripción de la lista de la página; no certifica su exhaustividad normativa actual.' }, examEligible: true, lessonId: 'funcion-clases-senales', normativeReferences: []
  },
  {
    id: 'TEO-015', prompt: 'En la pregunta de mecánica de la página 52, ¿qué elemento se asocia al sistema de refrigeración?',
    options: [{ id: 'A', text: 'Radiador' }, { id: 'B', text: 'Embrague' }, { id: 'C', text: 'Batería' }, { id: 'D', text: 'Alternador' }], correctOptionId: 'A',
    explanation: 'La guía marca “radiador” entre las opciones. Es una identificación introductoria y no una instrucción para intervenir el sistema.',
    category: 'mecanica-basica', source: guideSource, page: 52, provenance: { type: 'A', originalPrompt: '¿Cuál de estos elementos corresponde al sistema de refrigeración?', concept: 'Radiador', reason: 'El enunciado y tres opciones son legibles; se añadió un distractor para el formato de cuatro alternativas.' },
    verification: { status: 'verified', scope: 'document', note: '“Radiador” y las opciones originales se leen; la cuarta alternativa se añadió como distractor.' }, examEligible: true, lessonId: 'sistemas-vehiculo', normativeReferences: []
  },
  {
    id: 'TEO-016', prompt: '¿Qué componente de suspensión espera identificar la pregunta de la página 56?',
    options: [{ id: 'A', text: 'Amortiguadores' }, { id: 'B', text: 'Frenos' }, { id: 'C', text: 'Alternador' }, { id: 'D', text: 'Radiador' }], correctOptionId: 'A',
    explanation: 'La opción “los amortiguadores” está marcada en la pregunta de la guía y el dibujo presenta un conjunto de suspensión. No es una instrucción de reparación.',
    category: 'mecanica-basica', source: guideSource, page: 56, provenance: { type: 'A', originalPrompt: 'Qué elementos pertenecen a la suspensión.', concept: 'Amortiguadores', reason: 'Se conserva la opción resaltada; se normalizó el enunciado y se completó el formato de alternativas.' },
    verification: { status: 'verified', scope: 'document', note: 'La opción destacada “Los amortiguadores” se lee con claridad.' }, examEligible: true, lessonId: 'sistemas-vehiculo', normativeReferences: []
  },
  {
    id: 'TEO-017', prompt: 'Si la lámina muestra una advertencia de peligro, ¿qué función le atribuye el material a esa clase de señal?',
    options: [{ id: 'A', text: 'Alertar sobre una situación peligrosa en la vía' }, { id: 'B', text: 'Identificar una pieza del vehículo' }, { id: 'C', text: 'Indicar un servicio disponible' }, { id: 'D', text: 'Reemplazar toda observación del entorno' }], correctOptionId: 'A',
    explanation: 'La función preventiva se explica en la página 42 y se ilustra en la 12. La respuesta aplica el concepto de la guía a la situación de su ejemplo, sin añadir una regla de prioridad.',
    category: 'senalizacion-preventiva', source: guideSource, page: 42, provenance: { type: 'C', originalPrompt: null, concept: 'Función preventiva descrita en p. 42 y ejemplo de p. 12', reason: 'Aplicación directa del concepto explicado en la guía.' },
    verification: { status: 'verified', scope: 'document', note: 'La función y el ejemplo son legibles.' }, examEligible: true, lessonId: 'funcion-clases-senales', normativeReferences: []
  },
  {
    id: 'TEO-018', prompt: 'Al observar el ejemplo de aeropuerto de la página 44, ¿qué tipo de información presenta?',
    options: [{ id: 'A', text: 'Un lugar o servicio disponible en el camino' }, { id: 'B', text: 'Una advertencia de curva' }, { id: 'C', text: 'Una prohibición de adelantamiento' }, { id: 'D', text: 'Una marca de paso peatonal' }], correctOptionId: 'A',
    explanation: 'La página incluye el dibujo y rótulo de aeropuerto dentro de su explicación de señales informativas sobre servicios y lugares.',
    category: 'senalizacion-informativa', source: guideSource, page: 44, provenance: { type: 'C', originalPrompt: null, concept: 'Ejemplo de aeropuerto dentro de la función informativa', reason: 'Comprueba la relación entre ejemplo gráfico y función descrita en la misma lámina.' },
    verification: { status: 'verified', scope: 'document', note: 'El rótulo AEROPUERTO y la explicación son legibles.' }, examEligible: true, lessonId: 'funcion-clases-senales', normativeReferences: []
  },
  {
    id: 'TEO-019', prompt: 'La señal con el texto “NO ADELANTAR” de la página 45 se usa como ejemplo de una señal que comunica…',
    options: [{ id: 'A', text: 'Una prohibición' }, { id: 'B', text: 'Un servicio de emergencia' }, { id: 'C', text: 'Una curva' }, { id: 'D', text: 'Un sitio de interés' }], correctOptionId: 'A',
    explanation: 'La propia página explica que las señales reglamentarias muestran límites y prohibiciones, y presenta “NO ADELANTAR” como ejemplo. La pregunta se refiere al documento.',
    category: 'senalizacion-reglamentaria', source: guideSource, page: 45, provenance: { type: 'C', originalPrompt: null, concept: 'Explicación y ejemplo de señal reglamentaria de p. 45', reason: 'Relaciona el ejemplo legible con la categoría nombrada en la misma página.' },
    verification: { status: 'verified', scope: 'document', note: 'Texto y categoría visibles; no se afirma vigencia del diseño mostrado.' }, examEligible: true, lessonId: 'funcion-clases-senales', normativeReferences: []
  },
  {
    id: 'TEO-020', prompt: 'En las ilustraciones de las páginas 47 y 48, ¿qué diferencia describe la guía entre un paso de cebra y una señal vertical?',
    options: [{ id: 'A', text: 'El paso de cebra aparece como demarcación transversal y la vertical como placa sostenida por pilares' }, { id: 'B', text: 'Ambos son siempre señales luminosas' }, { id: 'C', text: 'El paso de cebra se instala sobre un pilar y la vertical se pinta en la calzada' }, { id: 'D', text: 'La guía los presenta como partes del sistema de refrigeración' }], correctOptionId: 'A',
    explanation: 'La página 47 muestra franjas de cruce sobre la calzada; la 48 describe una señal vertical como placa sostenida por pilares. Esta comparación resume únicamente esos ejemplos.',
    category: 'senalizacion-y-demarcacion', source: guideSource, page: 47, provenance: { type: 'C', originalPrompt: null, concept: 'Páginas 47 (paso de cebra) y 48 (señal vertical)', reason: 'Comparación pedagógica directa entre dos conceptos visibles en páginas consecutivas.' },
    verification: { status: 'verified', scope: 'document', note: 'Ambos ejemplos se distinguen en las páginas indicadas.' }, examEligible: true, lessonId: 'paso-peatonal', normativeReferences: []
  },
  {
    id: 'TEO-021', prompt: '¿Qué distancia indica la guía para activar la direccional antes de girar en una vía urbana?',
    options: [{ id: 'A', text: '20 metros' }, { id: 'B', text: '5 metros' }, { id: 'C', text: '50 metros' }, { id: 'D', text: '100 metros' }], correctOptionId: 'A',
    explanation: 'La página 4 muestra 20 metros y la 7 repite la pregunta. Sin embargo, el artículo 46 del Reglamento consultado habla de señalar oportunamente y no fija esta distancia. Por eso se conserva como transcripción documental, pero no puede entrar al examen activo como norma vigente.',
    category: 'direccionales', source: guideSource, page: 4, provenance: { type: 'A', originalPrompt: 'En una vía urbana, para hacer un giro, ¿cuántos metros antes debe encender la luz direccional?', concept: 'La lámina responde 20 metros', reason: 'Extracción de respuesta claramente visible; se excluye del examen activo por discrepancia normativa no resuelta.' },
    verification: { status: 'pending', scope: 'document-and-law', note: 'Texto documental legible; aplicabilidad normativa actual de los 20 m no verificada. Reglamento consultado, art. 46, no expresa esa distancia.' }, normativeContext: true, examEligible: false, lessonId: 'maniobras-direccionales', normativeReferences: [{ instrument: 'Reglamento del Código Nacional de Tránsito (compilación histórica consultada)', article: '46', url: 'https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf' }]
  },
  {
    id: 'TEO-022', prompt: '¿Qué recomendación temporal presenta la página 5 para un conductor después de recorrer más de 300 km?',
    options: [{ id: 'A', text: 'Cambiar de conductor si hay otra persona habilitada para relevarlo' }, { id: 'B', text: 'Aumentar la velocidad para llegar antes' }, { id: 'C', text: 'Continuar aunque tenga sueño' }, { id: 'D', text: 'Apagar las luces y detenerse en el carril' }], correctOptionId: 'A',
    explanation: 'La lámina sugiere relevar al conductor. La distancia de 300 km no se valida aquí como umbral médico o normativo universal; esta pregunta queda excluida del examen activo hasta revisar la fuente con más contexto.',
    category: 'cansancio-y-descanso', source: guideSource, page: 5, provenance: { type: 'B', originalPrompt: null, concept: 'Relevo del conductor tras recorrido prolongado', reason: 'Reformulada para explicitar la recomendación sin presentarla como umbral universal.' },
    verification: { status: 'pending', scope: 'document-and-safety-guidance', note: 'La diapositiva es legible, pero su umbral y contexto no permiten validar una recomendación general.' }, examEligible: false, lessonId: 'riesgo-cansancio', normativeReferences: []
  },
  {
    id: 'TEO-023', prompt: '¿Qué clases de accidente distingue la página 40 de acuerdo con el material presentado como Código de Tránsito?',
    options: [{ id: 'A', text: 'Doloso, culposo y fortuito' }, { id: 'B', text: 'Urbano, rural y escolar' }, { id: 'C', text: 'Preventivo, informativo y reglamentario' }, { id: 'D', text: 'Leve, medio y mecánico' }], correctOptionId: 'A',
    explanation: 'La página enumera doloso, culposo y fortuito. Como la diapositiva presenta conceptos legales de una fuente/edición no identificada, se registra para trazabilidad, pero no se incluye en el examen activo.',
    category: 'conceptos-de-accidente', source: guideSource, page: 40, provenance: { type: 'A', originalPrompt: 'Según el Código de Tránsito hay accidentes doloso, culposo y fortuito.', concept: 'Clasificación mostrada en la diapositiva', reason: 'Se transcribe la lista visible sin validar su formulación legal actual.' },
    verification: { status: 'pending', scope: 'document-and-law', note: 'Lista legible; alcance jurídico y exactitud frente al texto consolidado vigente pendientes.' }, normativeContext: true, examEligible: false, lessonId: 'riesgo-cansancio', normativeReferences: [{ instrument: 'Código Nacional de Tránsito (compilación histórica consultada)', article: '153–155', url: 'https://gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/5941' }]
  },
  {
    id: 'TEO-024', prompt: '¿Qué dispositivo de comunicación aparece nombrado y representado en la lámina de la página 8?',
    options: [{ id: 'A', text: 'La bocina del vehículo' }, { id: 'B', text: 'El limpiaparabrisas' }, { id: 'C', text: 'El cinturón de seguridad' }, { id: 'D', text: 'La luz de retroceso' }], correctOptionId: 'A',
    explanation: 'La página 8 muestra una bocina y un rótulo “NO TOCAR BOCINA”. Esta pregunta comprueba la lectura de la lámina; no valida como norma vigente la restricción temporal que allí se afirma.',
    category: 'bocina-y-comunicacion', source: guideSource, page: 8, provenance: { type: 'C', originalPrompt: null, concept: 'Identificación del dispositivo ilustrado en la lámina de bocina', reason: 'Se limita a reconocer el objeto legible y evita evaluar la regla legal de uso que requiere contraste actual.' },
    verification: { status: 'verified', scope: 'document', note: 'El objeto y el rótulo se distinguen en la página; no se verifica la afirmación normativa de la lámina.' }, examEligible: true, lessonId: 'maniobras-direccionales', normativeReferences: []
  },
  {
    id: 'TEO-025', prompt: 'En la lista de la página 13, ¿qué término aparece en la opción g)?',
    options: [{ id: 'A', text: 'Encandilamiento' }, { id: 'B', text: 'Neumáticos desinflados' }, { id: 'C', text: 'Calzada mojada' }, { id: 'D', text: 'Carga sobresaliente' }], correctOptionId: 'A',
    explanation: 'La lista de la página 13 incluye “encandilamiento” y “uso de luz alta”. La pregunta identifica el término escrito, sin convertir la diapositiva en una regla técnica de iluminación.',
    category: 'visibilidad-y-riesgo', source: guideSource, page: 13, provenance: { type: 'C', originalPrompt: null, concept: 'Encandilamiento como término explícito en la lista de p. 13', reason: 'Se selecciona el concepto legible de visibilidad, no incluido en las preguntas previas.' },
    verification: { status: 'verified', scope: 'document', note: 'La palabra “encandilamiento” se lee en la lista de la página 13.' }, examEligible: true, lessonId: 'riesgo-cansancio', normativeReferences: []
  },
  {
    id: 'TEO-026', prompt: 'Según el texto del artículo 190.I(g) de la Ley General de Transporte N.º 165, ¿qué derecho reconoce al peatón que ya inició el cruce cuando cambia la señal del semáforo?',
    options: [{ id: 'A', text: 'Continuar el cruce iniciado, que debe ser respetado por los conductores' }, { id: 'B', text: 'Iniciar otro cruce desde cualquier punto de la calzada' }, { id: 'C', text: 'Detenerse obligatoriamente en medio de la calzada' }, { id: 'D', text: 'Cruzar solo después de que cambie dos veces la señal' }], correctOptionId: 'A',
    explanation: 'El texto publicado de la Ley 165, art. 190.I(g), expresa que el peatón que inició el cruce tiene derecho a continuarlo pese al cambio del semáforo y que los conductores deben respetarlo. La vigencia consolidada de esta disposición no se certificó para este sprint; la pregunta queda excluida hasta verificarla.',
    category: 'cruce-peatonal', source: { id: 'ley-165-att-2019', title: 'Ley General de Transporte N.º 165 (texto actualizado a noviembre de 2019)', agency: 'Autoridad de Regulación y Fiscalización de Telecomunicaciones y Transportes (ATT)', publicationDate: '2019-11', kind: 'official-law', url: 'https://www.att.gob.bo/static/Ley_165.pdf' }, page: null, article: '190.I(g)',
    provenance: { type: 'OFFICIAL', label: 'COMPLEMENTARIA — FUENTE OFICIAL', originalPrompt: null, concept: 'Continuidad del cruce peatonal iniciado ante cambio de semáforo', reason: 'Redacción directa del texto del artículo; se mantiene pendiente porque no se comprobó el estado consolidado vigente.' },
    verification: { status: 'pending', scope: 'official-source-text-and-current-applicability', note: 'El artículo se verificó en la copia de ATT identificada como actualizada a noviembre de 2019; falta confirmar modificaciones posteriores y aplicabilidad consolidada actual.' }, examEligible: false, lessonId: 'paso-peatonal', normativeContext: true, normativeReferences: [{ instrument: 'Ley General de Transporte N.º 165 (texto ATT actualizado a noviembre de 2019)', article: '190.I(g)', url: 'https://www.att.gob.bo/static/Ley_165.pdf' }]
  },
  {
    id: 'TEO-027', prompt: 'Según el resumen estadístico del OBSCD para 2019–2024, ¿cuántas personas fallecieron en hechos clasificados como atropello?',
    options: [{ id: 'A', text: '2.451' }, { id: 'B', text: '1.689' }, { id: 'C', text: '800' }, { id: 'D', text: '6.665' }], correctOptionId: 'A',
    explanation: 'El resumen del Dossier Estadístico de Seguridad Vial Vol. 3 informa 2.451 personas fallecidas en atropellos entre 2019 y 2024. Es una cifra histórica nacional del informe, no una estimación para Yacuiba, una probabilidad individual ni una norma de circulación.',
    category: 'estadistica-seguridad-peatonal', source: { id: 'obscd-dossier-seguridad-vial-2019-2024', title: 'Más de 104 mil accidentes de tránsito en cinco años: análisis de los siniestros viales en Bolivia', agency: 'Observatorio Boliviano de Seguridad Ciudadana y Lucha Contra las Drogas (OBSCD), Ministerio de Gobierno', publicationDate: '2025-12-19', kind: 'official-statistical-report', url: 'https://obscd.mingobierno.gob.bo/index.php/node/315' }, page: null, sourceSection: 'Resumen de fallecidos por tipo de hecho, periodo 2019–2024',
    provenance: { type: 'OFFICIAL', label: 'COMPLEMENTARIA — FUENTE OFICIAL', originalPrompt: null, concept: 'Cifra histórica OBSCD de personas fallecidas en atropellos', reason: 'Pregunta de lectura de dato estadístico publicado; no extrapola la cifra a Yacuiba ni formula una obligación jurídica.' },
    verification: { status: 'verified', scope: 'official-publication', note: 'El resumen institucional publicado el 19-12-2025 declara 2.451 fallecidos por atropello en el periodo 2019–2024.' }, examEligible: true, lessonId: 'paso-peatonal', normativeReferences: []
  }
]);

const verifiedProposalIds = new Set([
  'GUIA-2026-001','GUIA-2026-002','GUIA-2026-003','GUIA-2026-006','GUIA-2026-008','GUIA-2026-009',
  'GUIA-2026-011','GUIA-2026-013','GUIA-2026-015','GUIA-2026-016','GUIA-2026-017','GUIA-2026-019',
  'GUIA-2026-020','GUIA-2026-021','GUIA-2026-022','GUIA-2026-023','GUIA-2026-024','GUIA-2026-026',
  'GUIA-2026-028','GUIA-2026-029','GUIA-2026-030','GUIA-2026-032','GUIA-2026-034','GUIA-2026-035',
  'GUIA-2026-036','GUIA-2026-037','GUIA-2026-040','GUIA-2026-041','GUIA-2026-042','GUIA-2026-043',
  'GUIA-2026-045','GUIA-2026-050','GUIA-2026-051','GUIA-2026-052','GUIA-2026-053','GUIA-2026-055',
  'GUIA-2026-056','GUIA-2026-057','GUIA-2026-059','GUIA-2026-060'
]);
const duplicateProposalIds = new Set([
  'GUIA-2026-004','GUIA-2026-005','GUIA-2026-007','GUIA-2026-010','GUIA-2026-012','GUIA-2026-014',
  'GUIA-2026-018','GUIA-2026-039','GUIA-2026-044','GUIA-2026-046','GUIA-2026-047','GUIA-2026-048',
  'GUIA-2026-049','GUIA-2026-054','GUIA-2026-058'
]);
const chapterByProposalId = (id) => {
  const n = Number(id.slice(-3));
  if (n <= 6) return 'manual-fundamentos';
  if (n <= 14 || n === 39 || (n >= 40 && n <= 43)) return 'manual-manejo-defensivo';
  if (n >= 15 && n <= 21) return 'manual-maniobras';
  if (n >= 22 && n <= 27) return 'manual-circulacion';
  if (n >= 28 && n <= 33) return 'manual-accidentes';
  if (n >= 34 && n <= 38) return 'manual-velocidad';
  if (n >= 44 && n <= 53) return 'manual-senalizacion';
  if (n >= 54 && n <= 60) return 'manual-mecanica';
  return 'manual-glosario-repaso';
};
const lessonByChapter = {
  'manual-fundamentos': 'transito-elementos', 'manual-manejo-defensivo': 'riesgo-cansancio',
  'manual-maniobras': 'maniobras-direccionales', 'manual-circulacion': 'prioridad-y-circulacion',
  'manual-accidentes': 'riesgo-cansancio', 'manual-velocidad': 'velocidad-contrastes',
  'manual-infracciones': 'riesgo-cansancio', 'manual-senalizacion': 'funcion-clases-senales',
  'manual-mecanica': 'sistemas-vehiculo', 'manual-glosario-repaso': 'transito-elementos'
};
const newManualQuestions = proposal.questions.map((item) => {
  const chapterId = chapterByProposalId(item.id);
  const approved = verifiedProposalIds.has(item.id);
  const duplicate = duplicateProposalIds.has(item.id);
  const page = item.source.page;
  const pendingReason = {
    'GUIA-2026-025': 'La afirmación sobre adelantar por la berma necesita contraste técnico y normativo local.',
    'GUIA-2026-027': 'La jerarquía entre señalización y agente se reserva hasta verificar el alcance normativo aplicable.',
    'GUIA-2026-031': 'La recomendación sobre retirar el casco es médica/de primeros auxilios y requiere fuente sanitaria competente.',
    'GUIA-2026-033': '“Culposa” es una categoría con implicación legal; requiere fuente normativa consolidada y precisión jurídica.',
    'GUIA-2026-038': 'El enunciado mezcla conceptos; el efecto sobre distancia de reacción necesita corregirse para evitar ambigüedad.'
  }[item.id];
  const duplicateOf = {
    'GUIA-2026-004': 'TEO-009','GUIA-2026-005': 'TEO-005','GUIA-2026-007': 'TEO-003',
    'GUIA-2026-010': 'TEO-002','GUIA-2026-012': 'TEO-003','GUIA-2026-014': 'TEO-025',
    'GUIA-2026-018': 'TEO-004','GUIA-2026-039': 'TEO-002','GUIA-2026-044': 'TEO-008',
    'GUIA-2026-046': 'TEO-010','GUIA-2026-047': 'TEO-013','GUIA-2026-048': 'TEO-020',
    'GUIA-2026-049': 'TEO-012','GUIA-2026-054': 'TEO-015','GUIA-2026-058': 'TEO-016'
  }[item.id];
  return {
    id: item.id, prompt: item.question,
    options: Object.entries(item.options).map(([id, text]) => ({ id, text })),
    correctOptionId: item.correctAnswer, explanation: item.explanation,
    category: item.category.toLowerCase().replaceAll(' ', '-'),
    source: { id: 'manual-educacion-vial-yacuiba-14p', title: 'Manual_Educacion_Vial_Archivoguia_Yacuiba.pdf', pages: 14 },
    page, provenance: { type: 'C', originalPrompt: null, concept: item.question, reason: 'Propuesta comparada individualmente con el contenido del manual de 14 páginas y el banco legado.' },
    verification: { status: approved || duplicate ? 'verified' : 'pending', scope: approved || duplicate ? 'provided-document-editorial-review' : 'requires-additional-review', note: approved ? `Pregunta de comprensión no normativa cotejada con la página ${page} del manual; no certifica vigencia de reglas locales.` : duplicate ? 'Contenido cotejado con el manual; no se selecciona porque ya existe una pregunta equivalente en el banco conservado.' : pendingReason },
    examEligible: approved, lessonId: lessonByChapter[chapterId], studyChapterId: chapterId,
    normativeReferences: [], review: { disposition: approved ? 'integrated' : duplicate ? 'duplicate' : 'pending', duplicateOf: duplicateOf ?? null,
      reason: approved ? `Se integra tras cotejar su redacción, clave, explicación y contenido no normativo con la página ${page}, y asignar el capítulo ${chapterId}.` : duplicate ? `Se excluye por repetición del concepto ya registrado en ${duplicateOf}; se mantiene su fila de auditoría y no suma al total activo.` : pendingReason }
  };
});

const legacyChapterForLesson = {
  'transito-elementos':'manual-fundamentos','riesgo-cansancio':'manual-manejo-defensivo',
  'funcion-clases-senales':'manual-senalizacion','paso-peatonal':'manual-accidentes',
  'demarcaciones-lectura':'manual-senalizacion','maniobras-direccionales':'manual-maniobras',
  'velocidad-contrastes':'manual-velocidad','prioridad-y-circulacion':'manual-circulacion',
  'sistemas-vehiculo':'manual-mecanica'
};
const retiredLegacyDuplicateIds = new Set(['TEO-017','TEO-018','TEO-019']);
const activeLegacyQuestions = LEGACY_THEORY_QUESTION_BANK
  .filter((question) => question.examEligible && !retiredLegacyDuplicateIds.has(question.id))
  .map((question) => ({ ...question, studyChapterId: legacyChapterForLesson[question.lessonId] || 'manual-glosario-repaso' }));

export const THEORY_QUESTION_ARCHIVE = LEGACY_THEORY_QUESTION_BANK;
export const LEGACY_THEORY_QUESTION_REVIEW = Object.freeze(LEGACY_THEORY_QUESTION_BANK.map((question) => {
  const duplicate = retiredLegacyDuplicateIds.has(question.id);
  return { id: question.id, disposition: duplicate ? 'archived-duplicate' : question.examEligible ? 'retained-active' : 'pending-excluded',
    duplicateOf: ({ 'TEO-017':'TEO-008','TEO-018':'TEO-010','TEO-019':'TEO-011' })[question.id] || null,
    reason: duplicate ? 'Se conserva intacta en el archivo de 27 IDs, pero se retira de selección porque evalúa un concepto ya cubierto.' : question.examEligible ? 'Pregunta verificada conservada con su identificador, procedencia, fuente y referencias.' : `Se conserva pendiente/excluida: ${question.verification.note}` };
}));
export const PROPOSED_THEORY_QUESTION_REVIEW = Object.freeze(newManualQuestions);
export const THEORY_QUESTION_BANK = Object.freeze([
  ...activeLegacyQuestions,
  ...newManualQuestions.filter((question) => question.examEligible)
]);

export const THEORY_BANK_TARGET = 60;
export const THEORY_EXAM_SIZE = 20;
export const THEORY_POINTS_PER_QUESTION = 5;
export const THEORY_PASSING_CORRECT = 16;

export function getEligibleTheoryQuestions(bank = THEORY_QUESTION_BANK) {
  return bank.filter((question) => question.examEligible && question.verification.status === 'verified');
}

function randomIndex(random, length) {
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('random debe devolver un número en [0, 1)');
  return Math.floor(value * length);
}

function shuffled(items, random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = randomIndex(random, index + 1);
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function promptSimilarity(left, right) {
  const tokens = (value) => new Set(value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]+/g) || []);
  const a = tokens(left);
  const b = tokens(right);
  if (!a.size || !b.size) return 0;
  let intersection = 0;
  for (const token of a) if (b.has(token)) intersection += 1;
  return intersection / (a.size + b.size - intersection);
}

export function createTheoryExam(bank = THEORY_QUESTION_BANK, { random = Math.random, size = THEORY_EXAM_SIZE } = {}) {
  if (!Number.isInteger(size) || size < 1) throw new RangeError('size debe ser un entero positivo');
  const eligible = getEligibleTheoryQuestions(bank);
  if (eligible.length < size) throw new RangeError(`Se requieren ${size} preguntas elegibles; disponibles: ${eligible.length}`);
  return shuffled(eligible, random).slice(0, size).map((question) => ({
    ...question,
    options: shuffled(question.options, random)
  }));
}

export function scoreTheoryExam(answers, questions) {
  const correct = questions.reduce((total, question) => total + (answers?.[question.id] === question.correctOptionId ? 1 : 0), 0);
  return { correct, total: questions.length, score: correct * THEORY_POINTS_PER_QUESTION, passed: correct >= THEORY_PASSING_CORRECT };
}

export function validateTheoryQuestionBank(bank = THEORY_QUESTION_BANK, lessonIds = STUDY_LESSON_IDS) {
  const errors = [];
  const ids = new Set();
  const prompts = new Set();
  const promptRecords = [];
  for (const question of bank) {
    if (!question.id || ids.has(question.id)) errors.push(`${question.id || '(sin id)'}: ID vacío o duplicado`);
    ids.add(question.id);
    const normalized = question.prompt?.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!normalized || prompts.has(normalized)) errors.push(`${question.id}: enunciado vacío o duplicado`);
    for (const previous of promptRecords) {
      if (promptSimilarity(normalized, previous.prompt) >= 0.82) errors.push(`${question.id}: enunciado prácticamente idéntico a ${previous.id}`);
    }
    promptRecords.push({ id: question.id, prompt: normalized });
    prompts.add(normalized);
    if (!question.prompt?.trim() || !question.explanation?.trim() || !question.category) errors.push(`${question.id}: falta enunciado, explicación o categoría`);
    if (question.source?.id === guideSource.id) {
      if (!Number.isInteger(question.page) || question.page < 1 || question.page > guideSource.pages) errors.push(`${question.id}: página/fuente fuera de rango`);
    } else if (question.source?.id === 'manual-educacion-vial-yacuiba-14p') {
      if (!Number.isInteger(question.page) || question.page < 1 || question.page > question.source.pages || !question.source.title) errors.push(`${question.id}: página/fuente del manual de 14 páginas fuera de rango`);
    } else if (question.provenance?.type === 'OFFICIAL') {
      const referenceExists = question.source?.kind === 'official-law' ? Boolean(question.article) : Boolean(question.sourceSection);
      if (question.page !== null || !referenceExists || !question.source?.agency || !question.source?.publicationDate || !question.source?.url) errors.push(`${question.id}: fuente oficial requiere organismo, fecha, referencia de artículo/sección y página nula`);
      if (question.provenance?.label !== 'COMPLEMENTARIA — FUENTE OFICIAL') errors.push(`${question.id}: etiqueta de fuente oficial inválida`);
    } else errors.push(`${question.id}: fuente documental desconocida`);
    if (!['A', 'B', 'C', 'OFFICIAL'].includes(question.provenance?.type)) errors.push(`${question.id}: procedencia inválida`);
    if (!['verified', 'pending'].includes(question.verification?.status)) errors.push(`${question.id}: estado de verificación inválido`);
    if (!lessonIds.includes(question.lessonId)) errors.push(`${question.id}: lessonId desconocido`);
    if (question.studyChapterId && !STUDY_CHAPTERS.some(({ id }) => id === question.studyChapterId)) errors.push(`${question.id}: capítulo de estudio desconocido`);
    if (!Array.isArray(question.options) || question.options.length !== 4) errors.push(`${question.id}: requiere exactamente cuatro alternativas`);
    const optionIds = question.options?.map(({ id }) => id) || [];
    if (new Set(optionIds).size !== 4 || question.options?.some(({ text }) => !text?.trim())) errors.push(`${question.id}: alternativas vacías o IDs repetidos`);
    if (optionIds.filter((id) => id === question.correctOptionId).length !== 1) errors.push(`${question.id}: debe tener una respuesta correcta`);
    if (question.examEligible && question.verification.status !== 'verified') errors.push(`${question.id}: pregunta no verificada habilitada`);
    if (question.normativeContext && !question.normativeReferences?.length) errors.push(`${question.id}: contenido normativo sin referencia`);
    if (question.normativeReferences?.length && !question.normativeReferences.every(({ url, article }) => url && article)) errors.push(`${question.id}: referencia normativa incompleta`);
  }
  return { valid: errors.length === 0, errors, total: bank.length, eligible: getEligibleTheoryQuestions(bank).length };
}
