import { STUDY_CHAPTERS } from './DrivingManual.js';

export const STUDY_MODULES = Object.freeze([
  { id: 'fundamentos', title: 'Fundamentos del tránsito', summary: 'Personas, vehículos, vía y señalización como partes de una situación de circulación.', icon: '01' },
  { id: 'seguridad', title: 'Seguridad vial', summary: 'Riesgos, cansancio y decisiones prudentes antes y durante un viaje.', icon: '02' },
  { id: 'senales', title: 'Señales de tránsito', summary: 'Para qué sirven, cómo se agrupan y qué debe observarse en un paso peatonal.', icon: '03' },
  { id: 'circulacion', title: 'Normas y circulación', summary: 'Señales para maniobras, prioridad, velocidad y límites de la guía que requieren contraste.', icon: '04' },
  { id: 'vehiculo', title: 'Conocimientos del vehículo', summary: 'Sistemas que aparecen en las páginas de mecánica de la guía.', icon: '05' }
]);

export const STUDY_LESSONS = Object.freeze([
  {
    id: 'transito-elementos', moduleId: 'fundamentos', title: 'Elementos que participan en el tránsito',
    objective: 'Reconocer que la circulación reúne usuarios, vehículos, vías y dispositivos de señalización.',
    pages: [2, 10, 13], visual: 'traffic-elements',
    sections: [
      { title: 'Una situación, varios elementos', text: 'Las láminas de la guía muestran distintos medios de transporte y proponen identificar elementos que aparecen en una vía. Para analizar una situación, observa quién participa, qué vehículo utiliza, por dónde circula y qué señales o demarcaciones ordenan el espacio.' },
      { title: 'Ejemplo de observación', text: 'Al acercarte a una esquina, puedes describir primero a los usuarios y vehículos presentes, luego la forma de la vía y por último las señales visibles. Esa descripción ayuda a detectar qué información falta antes de decidir una maniobra.' }
    ],
    sources: [{ label: 'Archivoguia.pdf, págs. 2, 10 y 13', kind: 'document' }]
  },
  {
    id: 'riesgo-cansancio', moduleId: 'seguridad', title: 'Riesgos y cansancio al conducir',
    objective: 'Identificar cansancio, alcohol, exceso de confianza y velocidad como temas de riesgo incluidos en la guía.',
    pages: [3, 5, 6, 35], visual: 'risk-factors',
    sections: [
      { title: 'Detectar condiciones de riesgo', text: 'La guía relaciona situaciones de conducción con cansancio, sueño, alcohol, velocidad e imprudencia. Si notas fatiga o sueño, la recomendación educativa de esta lección es detener el viaje en un lugar seguro y descansar; no conviertas una pregunta del material en permiso para continuar.' },
      { title: 'Manejo defensivo', text: 'La página 6 describe el manejo defensivo mediante prudencia, hábitos adecuados y evitar la confianza excesiva. En la práctica significa anticipar que otras personas pueden cometer errores, conservar atención y adaptar la decisión a lo que puedes observar.' },
      { title: 'Alcance de la fuente', text: 'Las diapositivas son material educativo fotografiado y no incluyen bibliografía, fecha ni autor identificable. Sus preguntas sobre alcohol, licencias y grados de infracción no se presentan aquí como asesoramiento jurídico.' }
    ],
    sources: [{ label: 'Archivoguia.pdf, págs. 3, 5, 6 y 35', kind: 'document' }]
  },
  {
    id: 'funcion-clases-senales', moduleId: 'senales', title: 'Función y clases de las señales',
    objective: 'Distinguir la función de una señal de la forma en que está instalada o se comunica.',
    pages: [12, 42, 43, 44, 45, 46, 48, 49], visual: 'signal-classes',
    sections: [
      { title: 'Qué aportan', text: 'La guía presenta señales que advierten, regulan o informan, y distingue señales verticales de marcas sobre la vía. El Código Nacional de Tránsito define la señal como un dispositivo, signo, demarcación o inscripción que informa, previene y reglamenta la circulación (art. 50). El Reglamento describe por separado las señales verticales, horizontales y luminosas o sonoras.' },
      { title: 'Dos maneras de clasificarlas', text: '“Vertical” o “horizontal” describe dónde se encuentra el dispositivo; “preventiva”, “reglamentaria” o “informativa” describe la función que cumple en los ejemplos de la guía. No deduzcas el significado de una señal real únicamente por su color o por este esquema.' },
      { title: 'Ejemplos que sí se distinguen', text: 'La página 12 presenta una señal preventiva de curva: su símbolo advierte una curva en la vía. La página 42 muestra otra advertencia de peligro. En la 44 aparece una señal informativa de servicio o lugar, sin que la foto permita precisar más el servicio; en la 45 la presentación identifica una señal reglamentaria de prohibición de adelantamiento. La página 47 muestra el paso peatonal, estudiado por separado. Se conserva el sentido que atribuye la guía, sin afirmar que sus fotos sean una reproducción normativa vigente.' },
      { title: 'Legibilidad y uso', text: 'Las diapositivas son fotografías y no tienen resolución suficiente para reconstruir fielmente sus pictogramas. Por eso el dibujo adjunto solo compara funciones con rótulos: no representa señales oficiales. Para interpretar una señal instalada, consulta la señalización y la fuente normativa aplicable.' }
    ],
    sources: [
      { label: 'Archivoguia.pdf, págs. 12 y 42–49', kind: 'document' },
      { label: 'Código Nacional de Tránsito, arts. 50 y 62; Reglamento, arts. 138–141', kind: 'law', href: 'https://gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/5941' },
      { label: 'ABC: descripción de señalización horizontal y vertical por función', kind: 'technical', href: 'https://escritorio.abc.gob.bo/certificacion/docs/2019/10/16/GPT-RTE-6-47-2019/TDR.pdf' }
    ],
    normativeStatus: 'La clasificación general coincide con las fuentes consultadas. Las formas, dimensiones, colores y mensajes de cada señal requieren el manual oficial aplicable; este esquema no sustituye ese catálogo.'
  },
  {
    id: 'paso-peatonal', moduleId: 'senales', title: 'Franjas de paso peatonal',
    objective: 'Reconocer el paso peatonal como una demarcación transversal y entender por qué se debe observar el cruce.',
    pages: [43, 47], visual: 'crosswalk',
    sections: [
      { title: 'Lo que representa la guía', text: 'La página 47 ilustra una cebra y personas cruzando. El Código Nacional de Tránsito, art. 56, indica que los lugares destinados al paso de peatones se señalizan con franjas en la calzada. El Reglamento también describe el uso de pasos peatonales y el respeto a controles existentes (arts. 153 y 156).' },
      { title: 'Observación segura', text: 'Al aproximarte, busca personas que ya cruzan o se disponen a hacerlo, observa el estado de la señalización y reduce la velocidad para poder detenerte si es necesario. La ilustración es educativa y no afirma dónde existe un cruce real en Yacuiba.' },
      { title: 'Contexto estadístico nacional (2019–2024)', text: 'En el resumen del Dossier Estadístico de Seguridad Vial Vol. 3, el OBSCD informa 2.451 personas fallecidas en hechos clasificados como atropello durante 2019–2024; el mismo resumen registra también 1.689 fallecidos por colisiones y 800 por choques. Son recuentos históricos nacionales de la publicación, no una estimación de riesgo en Yacuiba, una predicción individual ni una norma. La cifra permite estudiar por qué la presencia de personas a pie requiere atención al aproximarse a cruces.' }
    ],
    sources: [
      { label: 'Archivoguia.pdf, págs. 43 y 47', kind: 'document' },
      { label: 'Código Nacional de Tránsito, art. 56; Reglamento, arts. 153 y 156', kind: 'law', href: 'https://gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/5941' },
      { label: 'OBSCD, resumen del Dossier Estadístico de Seguridad Vial Vol. 3, datos 2019–2024 (publicado 19-12-2025)', kind: 'official-statistics', href: 'https://obscd.mingobierno.gob.bo/index.php/node/315' }
    ]
  },
  {
    id: 'demarcaciones-lectura', moduleId: 'senales', title: 'Cómo estudiar las demarcaciones',
    objective: 'Observar líneas y símbolos viales sin asumir que una diapositiva borrosa basta para determinar una regla vigente.',
    pages: [46, 50, 51, 53], visual: 'road-markings',
    sections: [
      { title: 'Contenido identificado', text: 'Las páginas 50 y 51 agrupan ejemplos gráficos de marcas longitudinales y transversales. La página 53 afirma que una línea blanca continua prohíbe adelantar, pero las etiquetas de las otras marcas no se leen con suficiente claridad.' },
      { title: 'Qué queda pendiente', text: 'No se pudo confirmar esa afirmación ni reconstruir fielmente todas las marcas con el manual técnico vigente aplicable. Por ello este material enseña a observar la demarcación y a consultar la señalización del lugar; no ofrece una tabla de instrucciones legales ni reproduce símbolos oficiales.' }
    ],
    sources: [{ label: 'Archivoguia.pdf, págs. 46 y 50–53', kind: 'document' }],
    normativeStatus: 'Pendiente de contraste técnico: la frase de la pág. 53 y varias leyendas de las págs. 50–51 no se enseñan como norma vigente.'
  },
  {
    id: 'maniobras-direccionales', moduleId: 'circulacion', title: 'Anunciar una maniobra',
    objective: 'Comprender por qué conviene observar el entorno y comunicar con anticipación una maniobra.',
    pages: [4, 7, 9], visual: 'turn-signal',
    sections: [
      { title: 'Lo que pregunta el documento', text: 'Las páginas 4 y 7 preguntan a cuántos metros se debe activar una direccional al girar en vía urbana y muestran “20 metros”. La página 9 propone revisar el entorno antes de salir de un estacionamiento.' },
      { title: 'Contraste normativo', text: 'El Reglamento consultado describe señales para avanzar, girar, reducir la velocidad o detenerse y usa la expresión “oportunamente” (art. 46); ese artículo no establece los 20 metros que muestra la guía. La distancia exacta queda pendiente de confirmar con una fuente normativa o instrucción oficial vigente. En esta lección no se enseña 20 m como obligación actual.' },
      { title: 'Ejemplo educativo', text: 'Antes de cambiar de trayectoria, observa espejos y entorno, decide si el movimiento es seguro y comunica tu intención con tiempo para que otras personas puedan reaccionar. La práctica del juego no certifica cumplimiento legal.' }
    ],
    sources: [
      { label: 'Archivoguia.pdf, págs. 4, 7 y 9', kind: 'document' },
      { label: 'Reglamento del Código de Tránsito, art. 46 (texto consultado)', kind: 'law', href: 'https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf' }
    ],
    normativeStatus: 'Discrepancia: la guía menciona 20 m; el art. 46 consultado no fija esa distancia. Confirmación de vigencia y criterio local pendiente.'
  },
  {
    id: 'velocidad-contrastes', moduleId: 'circulacion', title: 'Velocidad: revisar el contexto y la señalización',
    objective: 'Comparar los datos de velocidad de la guía y detectar por qué no deben memorizarse sin contexto normativo.',
    pages: [26, 28, 29, 30, 32, 33, 34, 36], visual: 'speed-comparison',
    sections: [
      { title: 'La guía contiene valores distintos', text: 'En las páginas 29 y 30 se lee 20 km/h para calles; en la página 34 aparece 40 km/h como máximo urbano. La página 28 presenta 80 km/h en carretera asfaltada y la página 26 muestra una zona escolar. Las imágenes son capturas de diapositivas y algunas leyendas están sobreexpuestas.' },
      { title: 'Contraste con el Reglamento consultado', text: 'El Reglamento de 1978 enumera 10 km/h para zonas escolares y militares, 20 km/h para calles con circulación intensa y 80 km/h en carreteras asfaltadas; también permite ajustar máximos mediante señalización (arts. 113, 114 y 116). No define en el inciso urbano 3 un número legible en la publicación consultada. Debido a la antigüedad del texto y a las distintas condiciones, estos valores no se presentan como un límite aplicable a cualquier vía actual.' },
      { title: 'Decisión de aprendizaje', text: 'La velocidad segura depende del entorno, visibilidad, vía, tráfico y señalización aplicable. En el simulador, el tope técnico indicado es una limitación del prototipo, no un límite legal.' }
    ],
    sources: [
      { label: 'Archivoguia.pdf, págs. 26 y 28–36', kind: 'document' },
      { label: 'Reglamento del Código de Tránsito, arts. 113–116 (texto consultado)', kind: 'law', href: 'https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf' }
    ],
    normativeStatus: 'Advertencia: material antiguo con valores urbanos distintos y aplicación sujeta a señalización. No usar la tabla de la guía para decidir un límite real.'
  },
  {
    id: 'prioridad-y-circulacion', moduleId: 'circulacion', title: 'Lado de circulación y áreas giratorias',
    objective: 'Identificar qué afirma la guía sobre circular por la derecha y separar esa afirmación de la prioridad en rotondas.',
    pages: [17, 22, 27], visual: 'right-side-circulation',
    sections: [
      { title: 'Circulación por la derecha', text: 'La página 27 presenta circulación por el lado derecho. El art. 40 del Reglamento consultado contiene esa regla general. La página 17 también habla de motocicletas, bicicletas y vehículos menores; el Código, art. 26, trata por separado motocicletas, motonetas y bicicletas y su circulación próxima al lado derecho.' },
      { title: 'Rotonda: no asumir prioridad a partir de una imagen', text: 'La página 22 afirma que tiene prioridad el vehículo que circula por el interior de una rotonda. El art. 83 del Reglamento consultado describe la circulación giratoria por la derecha dejando el obstáculo a la izquierda, salvo señalización contraria; no confirma por sí solo la prioridad que enuncia la diapositiva. Ese punto permanece pendiente de verificación jurídica local.' },
      { title: 'Aplicación en el juego', text: 'Las rotondas del simulador son prácticas técnicas o geometría OSM candidata. No se presentan como enseñanza legal validada para una rotonda específica de Yacuiba.' }
    ],
    sources: [
      { label: 'Archivoguia.pdf, págs. 17, 22 y 27', kind: 'document' },
      { label: 'Código Nacional de Tránsito, art. 26; Reglamento, arts. 40 y 83 (texto consultado)', kind: 'law', href: 'https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf' }
    ],
    normativeStatus: 'Pendiente: coincide la circulación general por la derecha; la prioridad dentro de una rotonda requiere una fuente más específica.'
  },
  {
    id: 'sistemas-vehiculo', moduleId: 'vehiculo', title: 'Refrigeración, suspensión y dirección',
    objective: 'Reconocer los sistemas y componentes que aparecen en las láminas mecánicas sin convertir el material en un manual de reparación.',
    pages: [52, 54, 55, 56, 57], visual: 'vehicle-systems',
    sections: [
      { title: 'Refrigeración', text: 'Las páginas 52 y 54 muestran una pregunta que identifica el radiador como elemento del sistema de refrigeración. La imagen está oscura, pero el rótulo “radiador” es legible. La lección se limita a reconocer el nombre y la asociación presentada por el documento.' },
      { title: 'Suspensión', text: 'Las páginas 56 y 57 muestran un conjunto de suspensión y señalan un amortiguador y un muelle/resorte. La pregunta de la página 56 espera identificar los amortiguadores entre sus opciones. El esquema es una ilustración general, no cubre todos los diseños de vehículos.' },
      { title: 'Dirección hidráulica', text: 'La pregunta de la página 55 habla de líquido para una dirección no mecánica y ofrece varias opciones, pero la redacción y la fotografía son poco claras. No se selecciona una respuesta universal: los sistemas y fluidos dependen del vehículo. Consulta el manual del fabricante antes de cualquier revisión o mantenimiento.' }
    ],
    sources: [{ label: 'Archivoguia.pdf, págs. 52 y 54–57', kind: 'document' }],
    normativeStatus: 'Contenido técnico introductorio tomado de la guía; sin especificaciones, procedimientos de reparación ni recomendación de fluidos.'
  }
]);

// Keep the identifiers from the earlier guide so saved study records survive the J.3.8 manual.
export const STUDY_LESSON_IDS = Object.freeze([
  ...STUDY_LESSONS.map(({ id }) => id),
  ...STUDY_CHAPTERS.map(({ id }) => id)
]);

export function studyModuleProgress(moduleId, studyProgress = {}) {
  const lessons = STUDY_LESSONS.filter((lesson) => lesson.moduleId === moduleId);
  const studied = lessons.filter((lesson) => studyProgress[lesson.id]?.status === 'studied').length;
  const viewed = lessons.filter((lesson) => studyProgress[lesson.id]?.status === 'viewed').length;
  return { total: lessons.length, studied, viewed, percent: lessons.length ? Math.round(studied / lessons.length * 100) : 0 };
}
