// Original educational SVGs authored for this project. They visualize the
// technical descriptions in the cited historical Inter-American manual; they
// are not reproductions of its drawings or official Yacuiba installations.
const standard = 'https://www.gub.uy/unidad-nacional-seguridad-vial/sites/unidad-nacional-seguridad-vial/files/documentos/publicaciones/Manual%20Interamericano%20de%20Dispositivos%20de%20Control.pdf';

export const VERIFIED_SIGNAL_ILLUSTRATIONS = Object.freeze([
  {
    id: 'curve-right', src: '/study/signals/curve-right.svg', category: 'Preventiva · P-1b',
    verified: true,
    title: 'Curva pronunciada a la derecha',
    alt: 'Señal preventiva en rombo amarillo con una flecha negra que curva hacia la derecha.',
    meaning: 'Advierte proximidad de una curva pronunciada hacia la derecha.',
    response: 'Reduce la velocidad con anticipación y observa la trayectoria y visibilidad disponibles.',
    example: 'Al ver P-1b, anticipa que la vía cambia a la derecha; la señal no indica por sí sola una velocidad específica.',
    source: 'Ilustración educativa propia · Manual Interamericano, P-1b, p. impresa 53. Diseño y aplicación local de Yacuiba por confirmar.',
    sourceHref: standard, verification: 'meaning-verified-local-application-pending'
  },
  {
    id: 'pedestrian-crossing', src: '/study/signals/pedestrian-crossing.svg', category: 'Preventiva · P-31',
    verified: true,
    title: 'Proximidad de paso peatonal',
    alt: 'Señal preventiva en rombo amarillo con silueta de peatón sobre franjas de cruce.',
    meaning: 'Advierte la proximidad de un paso peatonal.',
    response: 'Observa ambos lados y reduce la marcha para poder detenerte si alguien cruza o espera.',
    example: 'La señal advierte el cruce; no concede prioridad automática a vehículos ni reemplaza observar a las personas.',
    source: 'Ilustración educativa propia · Manual Interamericano, P-31, p. impresa 63. Diseño y aplicación local de Yacuiba por confirmar.',
    sourceHref: standard, verification: 'meaning-verified-local-application-pending'
  },
  {
    id: 'no-overtaking', src: '/study/signals/no-overtaking.svg', category: 'Reglamentaria · R-7',
    verified: true,
    title: 'Prohibición de adelantamiento',
    alt: 'Señal circular blanca de borde rojo, con dos vehículos negros y una barra roja diagonal.',
    meaning: 'Prohíbe adelantar vehículos automotores en el tramo donde rige la señal.',
    response: 'Mantén tu posición y espera hasta que termine la restricción y las condiciones permitan adelantar con seguridad.',
    example: 'La señal de prohibición no se interpreta solo por la presencia o ausencia de una línea pintada.',
    source: 'Ilustración educativa propia · Manual Interamericano, R-7, p. impresa 39. La lámina aportada muestra un vehículo rojo; esta versión usa dos pictogramas negros como describe la referencia técnica.',
    sourceHref: standard, verification: 'meaning-verified-local-application-pending'
  },
  {
    id: 'traffic-light', src: '/study/signals/traffic-light.svg', category: 'Dispositivo luminoso · semáforo vehicular',
    verified: true,
    title: 'Semáforo vehicular de tres lentes',
    alt: 'Semáforo vertical con luces roja arriba, amarilla al centro y verde abajo.',
    meaning: 'Las lentes se disponen preferentemente en vertical: rojo, amarillo y verde de arriba abajo.',
    response: 'Rojo: detente antes del cruce. Amarillo: advierte el cambio y requiere decidir sin maniobra brusca. Verde: avanza solo si el cruce está libre y ninguna otra indicación lo prohíbe.',
    example: 'Una luz verde no habilita a entrar si quedarías bloqueando la intersección.',
    source: 'Ilustración educativa propia · Manual Interamericano, semáforos vehiculares, pp. impresas 175–177. Aplicación urbana local por confirmar.',
    sourceHref: standard, verification: 'meaning-verified-local-application-pending'
  },
  {
    id: 'double-continuous-line', src: '/study/signals/double-continuous-line.svg', category: 'Demarcación horizontal · línea de barrera',
    verified: true,
    title: 'Doble línea central continua',
    alt: 'Diagrama de calzada con dos líneas centrales continuas amarillas.',
    meaning: 'La referencia describe la doble línea central amarilla como demarcación de no adelantar que no debe cruzarse desde ninguna dirección en las vías señaladas.',
    response: 'No cruces la doble línea para adelantar; atiende las marcas y señales instaladas en el tramo.',
    example: 'El manual la especifica para ciertas calzadas rurales de cuatro o más carriles y calles urbanas de cuatro o más carriles; no generalices el color o uso a cualquier calle.',
    source: 'Ilustración educativa propia · Manual Interamericano, líneas centrales, pp. impresas 117–119. La regla de aplicación local en Yacuiba requiere confirmación.',
    sourceHref: standard, verification: 'technical-pattern-verified-local-application-pending'
  }
]);

export const PENDING_SIGNAL_MEDIA = Object.freeze([
  { id: 'airport', title: 'Señal de aeropuerto', status: 'not-incorporated-permission-and-design-pending', reason: 'La página 6 del PDF no identifica autor ni licencia; su pictograma y forma tampoco coinciden plenamente con I-21 en la referencia consultada.' },
  { id: 'traffic-agent-gestures', title: 'Gestos del agente de tránsito', status: 'not-available', reason: 'No hay lámina legible proporcionada; se conserva la explicación textual y no se dibujan posturas.' }
]);

export const isPublishableSignalIllustration = (item) => item?.verification?.startsWith('meaning-verified')
  || item?.verification?.startsWith('technical-pattern-verified');
