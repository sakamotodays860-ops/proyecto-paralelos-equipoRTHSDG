const manualSource = 'Manual_Educacion_Vial_Archivoguia_Yacuiba.pdf';
import { VERIFIED_SIGNAL_ILLUSTRATIONS } from './VerifiedSignalIllustrations.js';

export const STUDY_CHAPTERS = Object.freeze([
  {
    id: 'manual-fundamentos', number: 1, title: 'Fundamentos del tránsito',
    summary: 'Personas, vehículos, vías, señalización y responsabilidad compartida.',
    objective: 'Describir una situación vial identificando quiénes participan, qué vehículos usan y qué información ofrece el entorno.',
    pdfPages: [3],
    sections: [
      { title: 'Qué entendemos por tránsito', text: 'El manual presenta el tránsito como el desplazamiento y la interacción de personas, vehículos y animales en espacios de circulación. Para estudiar una escena no basta con mirar el automóvil: también cuentan quienes caminan, viajan en transporte, usan bicicleta o motocicleta y la infraestructura que organiza sus recorridos.' },
      { title: 'Elementos que ayudan a leer una escena', text: 'La lectura del manual destaca cuatro componentes: usuarios, vehículos, vías y señales. La vía puede incluir calzada, carriles, aceras e intersecciones. Una falla mecánica o una condición de luz puede afectar el tránsito, pero describe una circunstancia, no uno de esos cuatro componentes.' },
      { title: 'Responsabilidad compartida', text: 'Cada participante tiene una perspectiva y puede tener limitaciones de visibilidad o movimiento. Como ejercicio de observación, describe primero las personas y vehículos presentes, luego la forma de la vía y finalmente la señalización que alcanzas a ver. No supongas que todos pueden advertirte o detenerse con facilidad.' },
      { title: 'Ejemplo', text: 'Al acercarte a una esquina, observa si hay peatones, bicicletas u otros vehículos, si alguien está oculto por un objeto y qué señales o marcas son visibles. Esa descripción permite tomar una decisión con información, en vez de avanzar basándote en una sola impresión.' }
    ],
    sourcePages: [3]
  },
  {
    id: 'manual-manejo-defensivo', number: 2, title: 'Manejo defensivo y factores de riesgo',
    summary: 'Atención, anticipación, cansancio, distracciones y condiciones de visibilidad.',
    objective: 'Reconocer factores que reducen la atención y explicar cómo la anticipación ayuda a evitar situaciones de riesgo.',
    pdfPages: [3, 4],
    sections: [
      { title: 'Factores que pueden afectar la conducción', text: 'El manual menciona velocidad inadecuada, fatiga o sueño, distracción, alcohol u otras sustancias, maniobras bruscas, estado de la vía y fallas del vehículo. Señala que la lámina original sobre incidentes de un solo vehículo no permite leer con claridad toda su lista; los factores ampliados aquí son una explicación educativa, no una transcripción completa.' },
      { title: 'Anticipar y dejar margen', text: 'El manual explica el manejo defensivo como conducir con prudencia, mantener buenos hábitos y evitar el exceso de confianza. En la práctica, significa mirar el entorno, revisar espejos, prever que otra persona puede cometer un error y dejar una distancia que permita reaccionar según la velocidad y las condiciones. No hay una medida única que sirva para todas las situaciones.' },
      { title: 'Cansancio y sueño', text: 'Si aparece somnolencia, una opción segura es detener el viaje en un lugar apropiado y descansar antes de continuar. El relevo solo ayuda cuando la otra persona también está descansada, habilitada y en condiciones de conducir. Música, café o abrir una ventana no reemplazan el descanso.' },
      { title: 'Luz y visibilidad', text: 'La luz intensa de otro vehículo puede reducir temporalmente la visión. Conviene observar el camino sin fijar la mirada en esa fuente y adaptar la marcha a lo que efectivamente puedes ver. Las condiciones de iluminación y la señalización del lugar deben guiar cualquier decisión sobre el uso de las luces.' },
      { title: 'Alcohol y otras sustancias', text: 'El manual identifica el alcohol y otras sustancias como factores de riesgo. Pueden afectar atención, percepción, coordinación y juicio; no se debe confiar en una técnica para compensar sus efectos. Si se ha consumido, organiza otra forma de transporte.' }
    ],
    sourcePages: [3, 4]
  },
  {
    id: 'manual-maniobras', number: 3, title: 'Direccionales, bocina y estacionamiento',
    summary: 'Observar, comunicar la intención y maniobrar con espacio suficiente.',
    objective: 'Explicar una secuencia de observación y comunicación antes de girar, incorporarse o salir de un estacionamiento.',
    pdfPages: [4],
    sections: [
      { title: 'Comunicar un giro o cambio de trayectoria', text: 'El manual pregunta a cuántos metros debe encenderse la direccional y una diapositiva muestra 20 m. Esa cifra se conserva aquí solo como contenido histórico del material; no se enseña como una distancia legal vigente. La anticipación adecuada depende de la vía, la velocidad, la visibilidad, la señalización y la regla aplicable en el lugar.' },
      { title: 'Una secuencia de observación', text: 'Antes de cambiar de dirección, observa el entorno y los espejos, comprueba si hay un punto que no ves directamente, comunica tu intención con tiempo y vuelve a comprobar que la maniobra puede realizarse con seguridad. Señalizar informa a otras personas; no les obliga a ceder espacio ni convierte una maniobra insegura en segura.' },
      { title: 'Uso prudente de la bocina', text: 'El manual describe la bocina como una advertencia para una situación necesaria, no como una forma de saludar, apurar o expresar enojo. Este capítulo resume la finalidad educativa del documento; las condiciones legales concretas deben verificarse en la normativa aplicable.' },
      { title: 'Salir o estacionar', text: 'Antes de salir de un espacio, revisa el entorno, incluidas personas a pie y en bicicleta, y espera hasta tener espacio para maniobrar. Al estacionar, busca un lugar permitido y evita bloquear accesos o recorridos peatonales. Detén y asegura el vehículo de acuerdo con sus controles y las instrucciones del fabricante.' }
    ],
    sourcePages: [4]
  },
  {
    id: 'manual-circulacion', number: 4, title: 'Circulación, rotondas y prioridades',
    summary: 'Lectura del entorno en calles, intersecciones, incorporaciones y circulación giratoria.',
    objective: 'Identificar qué información debe observarse antes de avanzar en una intersección o área giratoria.',
    pdfPages: [5],
    sections: [
      { title: 'Intersecciones', text: 'Al aproximarte a un cruce, reduce la velocidad según lo que puedas ver y observa vehículos, peatones, marcas, señales y las indicaciones de agentes. No ingreses si no tienes espacio para continuar sin bloquear el cruce. La prioridad concreta depende de las señales y reglas aplicables; este resumen no determina quién tiene prioridad en una esquina específica.' },
      { title: 'Rotondas', text: 'El manual reproduce una respuesta de una diapositiva que atribuye prioridad al vehículo que ya circula dentro. Esa frase no basta para afirmar una prioridad legal universal: la señalización, indicaciones del agente y regla aplicable en cada lugar deben verificarse. Para una conducción prudente, aproxima despacio, observa el flujo, elige una trayectoria segura y señaliza al cambiar o salir cuando corresponda.' },
      { title: 'Cambios de carril y adelantamientos', text: 'Antes de cambiar de carril, comprueba que haya espacio suficiente y que puedas hacerlo sin obligar a otra persona a frenar o desviarse bruscamente. No adelantes cuando la visibilidad o la señalización no permitan hacerlo con seguridad. Las prohibiciones y excepciones concretas dependen de las reglas vigentes y de la marca vial instalada.' },
      { title: 'Reversa y usuarios vulnerables', text: 'La reversa limita el campo de visión. Antes de mover el vehículo, revisa alrededor y detente si aparece una persona u obstáculo. Da tiempo y espacio a peatones, ciclistas y otros usuarios que puedan quedar ocultos por el vehículo.' }
    ],
    sourcePages: [5]
  },
  {
    id: 'manual-accidentes', number: 5, title: 'Accidentes, auxilio y responsabilidad',
    summary: 'Prevención de un segundo incidente y solicitud de ayuda sin exponerse.',
    objective: 'Describir acciones generales de seguridad y comunicación ante un accidente sin sustituir instrucciones profesionales.',
    pdfPages: [5, 6],
    sections: [
      { title: 'Prevenir y reducir daños', text: 'El manual relaciona un accidente con daños a personas o bienes y explica que sus causas pueden involucrar al conductor, el vehículo, la vía y el ambiente. La prevención empieza antes del viaje con atención, vehículo en condiciones y decisiones ajustadas a lo que se puede ver.' },
      { title: 'Si presencias un accidente', text: 'Prioriza tu propia seguridad y evita acercarte a una zona donde puedas quedar expuesto al tránsito, fuego, electricidad u otro peligro. Solicita ayuda a los servicios de emergencia y comunica con claridad la ubicación, el número aproximado de personas afectadas y los riesgos que observas.' },
      { title: 'Ayuda sin improvisar maniobras', text: 'No realices procedimientos médicos ni muevas a una persona lesionada salvo que personal calificado o un peligro inmediato indique otra cosa. Sigue las instrucciones del servicio de emergencia y coopera desde una posición segura. Este manual no es un protocolo oficial de primeros auxilios.' },
      { title: 'Responsabilidad y calificación', text: 'El documento diferencia intención, negligencia y hechos fortuitos como conceptos de estudio. La atribución de responsabilidad y la calificación jurídica de un accidente corresponden a la investigación y a las autoridades competentes, no a una conclusión tomada en el lugar por quien conduce.' }
    ],
    sourcePages: [5, 6],
    caution: 'Orientación general de seguridad. Ante una emergencia, contacta a los servicios competentes y sigue sus instrucciones; no sustituye capacitación ni protocolo oficial.'
  },
  {
    id: 'manual-velocidad', number: 6, title: 'Velocidad y distancia de detención',
    summary: 'Velocidad, tiempo de reacción, frenado y condiciones de la vía.',
    objective: 'Explicar por qué una velocidad adecuada depende del entorno y no solo de una cifra aislada.',
    pdfPages: [6, 7],
    sections: [
      { title: 'Qué compone la distancia de detención', text: 'El manual divide la distancia necesaria para detenerse en el espacio recorrido mientras se percibe y reacciona y el espacio que requiere el frenado. Si aumenta la velocidad, también crece la distancia recorrida durante la reacción y la energía que el vehículo debe disipar para detenerse.' },
      { title: 'Condiciones que la modifican', text: 'Lluvia, polvo, poca luz, pendiente, neumáticos, carga, estado del pavimento y atención de quien conduce cambian el margen disponible. Una velocidad que parece controlable en una superficie seca puede no serlo cuando disminuye la adherencia o la visibilidad.' },
      { title: 'Las cifras del material', text: 'El PDF recopila ejemplos numéricos de diapositivas y cita un reglamento antiguo; además advierte que la señalización puede cambiar lo que corresponde en un lugar. Por esas diferencias y porque no se confirmó una tabla consolidada vigente para todas las vías, esta guía no presenta esas cifras como límites actuales. Observa la señal colocada y las instrucciones de la autoridad.' },
      { title: 'Decisión prudente', text: 'Ajusta la velocidad para conservar control y detenerte dentro del espacio que puedes observar. La presencia de un máximo señalizado no significa que siempre sea seguro circular a ese valor.' }
    ],
    sourcePages: [6, 7],
    caution: 'El manual fuente contiene valores antiguos o dependientes de contexto. No los uses para decidir el límite real de una vía.'
  },
  {
    id: 'manual-infracciones', number: 7, title: 'Infracciones y responsabilidad',
    summary: 'Conductas de riesgo, diferencia entre errores educativos y clasificaciones legales.',
    objective: 'Distinguir una observación educativa de una determinación legal sobre infracciones o sanciones.',
    pdfPages: [6, 7, 9, 10, 11],
    sections: [
      { title: 'Conductas de riesgo mencionadas', text: 'El manual enumera como ejemplos conducir después de consumir alcohol o sustancias, exceder capacidad de pasajeros o carga, circular contra el sentido indicado, estacionar en lugares prohibidos, utilizar un vehículo en mal estado y realizar maniobras peligrosas. Aquí aparecen como temas que el documento invita a estudiar, no como una lista legal completa o actualizada.' },
      { title: 'Un error de manejo no es una categoría jurídica', text: 'En el simulador, una observación educativa describe una conducta del ejercicio. No equivale por sí misma a una infracción real. El manual incluye preguntas sobre grados y sanciones, pero algunas opciones o marcas de respuesta no se leen con claridad; esta guía no asigna grados, multas ni penas.' },
      { title: 'Responsabilidad', text: 'Los hechos pueden tener consecuencias administrativas, civiles o penales dependiendo de las circunstancias y de la legislación aplicable. La gravedad de un daño por sí sola no permite establecer quién es responsable ni qué disposición corresponde.' },
      { title: 'Fuentes para consulta normativa', text: 'El Código y su Reglamento están disponibles en publicaciones institucionales, aunque los textos consultados tienen origen en instrumentos históricos y su publicación no demuestra que cada disposición siga vigente sin modificaciones. Para un caso real, verifica la versión actualizada con la autoridad competente y la señalización local.' }
    ],
    sourcePages: [6, 7, 9, 10, 11],
    sources: [
      { label: 'Gaceta Oficial de Bolivia · texto de consulta del Código Nacional de Tránsito', href: 'https://gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/5941', kind: 'official' },
      { label: 'Ministerio de Gobierno · compilación institucional del Código y Reglamento', href: 'https://web.mingobierno.gob.bo/wp-content/uploads/2025/09/LEY-3988-CODIGO-NAL-DE-TRANSITO-Y-SU-REGLAMENTO.pdf', kind: 'official' }
    ],
    caution: 'Referencias institucionales para consulta; el carácter oficial de una publicación no certifica por sí solo que el texto histórico esté consolidado con todas las modificaciones posteriores.'
  },
  {
    id: 'manual-senalizacion', number: 8, title: 'Señalización vial',
    summary: 'Señales preventivas y reglamentarias, demarcaciones, semáforos y agentes.',
    objective: 'Explicar para qué sirve cada clase de información vial y por qué debe interpretarse junto con el contexto.',
    pdfPages: [7, 8, 11],
    sections: [
      { title: 'Funciones de las señales', text: 'El manual organiza ejemplos en preventivos, reglamentarios e informativos. En términos educativos, una advertencia llama la atención sobre una condición, una regulación comunica una instrucción o restricción y una indicación informativa orienta sobre destinos o servicios. El mensaje concreto se obtiene leyendo la señal instalada, no solo adivinando por su color.' },
      { title: 'Vertical y horizontal', text: 'Las placas junto a la vía y las marcas sobre la calzada transmiten información distinta. El Código Nacional de Tránsito consultado clasifica dispositivos verticales, horizontales y luminosos; además, menciona el Manual Interamericano. La norma técnica citada distingue la línea central urbana por cantidad de carriles: calles urbanas de doble vía con menos de cuatro carriles, línea central blanca continua; cuatro o más carriles, línea doble amarilla salvo la excepción indicada para canales reversibles. Es una referencia técnica histórica; la aplicación municipal vigente en Yacuiba aún requiere confirmación.' },
      { title: 'Paso peatonal', text: 'La señal preventiva P-31 advierte de la proximidad de un paso peatonal. La marca de franjas sobre la calzada y la señal vertical cumplen funciones relacionadas, pero no son la misma pieza. Al aproximarte, observa ambos lados y prepárate para detenerte ante quienes cruzan o esperan.' },
      { title: 'Semáforos', text: 'La referencia técnica dispone preferentemente las lentes en vertical: rojo arriba, amarillo al centro y verde abajo. Rojo significa detenerse antes del cruce; amarillo advierte el cambio y requiere evitar una maniobra brusca; verde permite avanzar si el cruce está libre y ninguna indicación lo prohíbe. El resumen no reemplaza las instrucciones del agente ni otras señales.' },
      { title: 'Indicaciones de agentes', text: 'El Código consultado reconoce las indicaciones de agentes como dispositivo de regulación. La lámina de gestos continúa pendiente y la guía fuente no permite verificar cada postura. Atiende las indicaciones de la autoridad presente; no se inventan gestos ni ilustraciones para completar el material.' }
    ],
    media: VERIFIED_SIGNAL_ILLUSTRATIONS,
    sourcePages: [7, 8, 11],
    sources: [
      { label: 'Gaceta Oficial de Bolivia · Código Nacional de Tránsito, texto de consulta', href: 'https://gacetaoficialdebolivia.gob.bo/normas/verGratis_gob/5941', kind: 'official' },
      { label: 'UNASEV · Manual Interamericano de Dispositivos de Control del Tránsito (referencia técnica histórica)', href: 'https://www.gub.uy/unidad-nacional-seguridad-vial/sites/unidad-nacional-seguridad-vial/files/documentos/publicaciones/Manual%20Interamericano%20de%20Dispositivos%20de%20Control.pdf', kind: 'technical' }
    ],
    caution: 'Las imágenes son ilustraciones educativas originales, no capturas documentales ni prueba de señalización instalada en Yacuiba. Se verificaron sus significados y rasgos técnicos frente a la referencia histórica citada; vigencia, adopción municipal y aplicación local requieren confirmación. Las imágenes del PDF senales_de_transito_2.pdf no se incorporan porque el documento no identifica licencia o autorización.'
  },
  {
    id: 'manual-mecanica', number: 9, title: 'Mecánica básica y revisión preventiva',
    summary: 'Frenos, neumáticos, luces, refrigeración, dirección y suspensión.',
    objective: 'Reconocer los sistemas básicos nombrados en el manual y saber cuándo consultar instrucciones del vehículo.',
    pdfPages: [8, 12],
    sections: [
      { title: 'Frenos, neumáticos y luces', text: 'Estos sistemas participan directamente en el control y la visibilidad del vehículo. El manual propone revisar su condición como parte de la preparación. Una luz que no funciona, un neumático dañado o un freno con comportamiento inusual requieren atención; no intentes compensar un defecto conduciendo con menor margen.' },
      { title: 'Refrigeración', text: 'El radiador aparece en las preguntas del manual como un componente del sistema que ayuda a controlar la temperatura del motor. El sistema puede incluir otros elementos y su configuración depende del vehículo. No abras una tapa presurizada cuando el motor esté caliente; consulta las instrucciones del fabricante y asistencia competente.' },
      { title: 'Dirección y suspensión', text: 'La guía muestra componentes de suspensión como amortiguador y resorte. También pregunta por el fluido de una dirección no mecánica, pero no todos los vehículos usan dirección hidráulica ni el mismo líquido. Consulta el manual de tu modelo antes de revisar o agregar fluidos.' },
      { title: 'Límite del capítulo', text: 'Este contenido sirve para reconocer sistemas, no para diagnosticar ni reparar un vehículo. Si detectas un ruido, testigo, fuga, vibración o cambio en el frenado o dirección, detente en un lugar seguro y consulta a una persona calificada.' }
    ],
    sourcePages: [8, 12],
    caution: 'No seguir procedimientos de reparación ni especificaciones universales. Usa el manual del fabricante y personal calificado.'
  },
  {
    id: 'manual-glosario-repaso', number: 10, title: 'Glosario y repaso',
    summary: 'Términos esenciales y una síntesis para explicar lo aprendido con tus palabras.',
    objective: 'Repasar los conceptos centrales sin confundir consulta, estudio y aprobación de un examen.',
    pdfPages: [9, 10, 11, 12, 13, 14],
    sections: [
      { title: 'Glosario', text: 'Calzada: espacio de una vía destinado a circulación. Carril: franja longitudinal que organiza una fila de vehículos. Intersección: lugar donde confluyen vías. Distancia de reacción: espacio recorrido antes de iniciar una respuesta. Distancia de frenado: espacio recorrido desde que se frena hasta detenerse. Direccional: luz que comunica una intención de movimiento. Paso peatonal: área demarcada o señalizada para cruzar. Rotonda: intersección de circulación alrededor de una isla. Suspensión: conjunto que conecta ruedas y carrocería y ayuda a absorber irregularidades.' },
      { title: 'Ideas para explicar en voz alta', text: '¿Qué elementos observas en una escena de tránsito? ¿Qué puede reducir la atención? ¿Qué compruebas antes de cambiar de trayectoria? ¿Por qué una misma velocidad puede ser segura en un lugar y riesgosa en otro? ¿Cómo pedirías ayuda sin exponerte en un accidente? ¿Qué diferencia hay entre una señal preventiva y una reglamentaria?' },
      { title: 'Cómo interpretar las preguntas del manual', text: 'El documento responde preguntas legibles y señala cuando una fotografía no permite distinguir todas las opciones. Esa cautela es parte del aprendizaje: una respuesta dudosa no debe convertirse en una regla memorizada. Esta sección es de lectura y reflexión; no es un examen ni genera calificaciones.' },
      { title: 'Procedencia y límites', text: 'Este manual digital se organiza a partir del documento de 14 páginas que aportaste, el cual desarrolla 57 diapositivas fotografiadas de una guía previa. Es material educativo, no una publicación oficial de tránsito. Las cifras legales, sanciones, distancias y diseños de señales requieren contraste con fuentes oficiales vigentes y con las condiciones del lugar.' }
    ],
    sourcePages: [9, 10, 11, 12, 13, 14],
    caution: 'Las páginas borrosas o ambiguas se mantienen como limitaciones; no se inventan respuestas para completar el material.'
  }
]);

export const STUDY_CHAPTER_IDS = Object.freeze(STUDY_CHAPTERS.map(({ id }) => id));

export function studyChapterProgress(records = {}) {
  const studied = STUDY_CHAPTERS.filter(({ id }) => records[id]?.status === 'studied').length;
  const viewed = STUDY_CHAPTERS.filter(({ id }) => records[id]?.status === 'viewed').length;
  return { total: STUDY_CHAPTERS.length, studied, viewed, percent: Math.round(studied / STUDY_CHAPTERS.length * 100) };
}

export function studySourceLabel(pages = []) {
  const pagesLabel = pages.join(', ');
  return `${manualSource} · página${pages.length === 1 ? '' : 's'} ${pagesLabel}`;
}
