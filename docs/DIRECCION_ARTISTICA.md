# Dirección artística — CONDUCIR YACUIBA 3D

## Tesis visual

Una herramienta de aprendizaje de conducción contemporánea, serena y
reconocible por referencias reales de Yacuiba. El mundo urbano debe sentirse
habitado, no como un circuito competitivo ni como una ciudad genérica. La
referencia local (materiales, vegetación, luz, fachadas, mobiliario y
señalización) se decide con fotografías propias/autorizadas, datos revisados
y aprobación local; no se rellena con una estética regional estereotipada.

La interfaz actualmente mezcla fondo fotográfico, colores neón, botones de
carrera y estructuras de tarjetas. La captura de Playwright de la Fase de
estabilización es evidencia del estado actual, no un comp aprobado para el
nuevo producto.

## Principios

1. **Claridad antes de ambientación.** Contraste, etiqueta y forma distinguen
   información vial; el color del mundo no compite con señales.
2. **Autoridad proporcional a la evidencia.** Un elemento verificado se puede
   presentar como local; una reconstrucción aproximada o procedural se
   identifica en contexto y en sus metadatos.
3. **Ritmo calmado.** No hay pulsos de urgencia, cámara temblorosa, confeti,
   neon-glow o narración invasiva durante una maniobra.
4. **Identidad por observación.** Edificios, letreros y paisaje nacen de
   referencias autorizadas y anotadas, no de generar una “Yacuiba típica”.
5. **Densidad selectiva.** La pantalla de conducción enseña el camino y la
   próxima decisión; estadísticas y explicación viven en estados seguros.

## Lenguaje visual propuesto (por aprobar antes de implementación)

- **Paleta:** base de lectura clara y neutra para superficies de UI; tonos de
  vía/vegetación/fachada tomados de observación; un acento funcional para
  navegación y un sistema normativo de color conservado para señales. No
  fijar HEX antes de cotejar fotos y contraste.
- **Materiales:** asfalto, hormigón, tierra, pintura vial, vidrio y vegetación
  con rugosidad y escala observadas. Evitar superficies metálicas/glow propias
  de autos futuristas.
- **Tipografía:** sans legible con familia de texto de interfaz y tabular
  figures para velocidad/distancia; fallback local. Evitar tipografía display
  de carreras para números que tienen significado vial.
- **Iconografía:** símbolos inequívocos acompañados por etiqueta cuando se
  necesite aprender; nunca redibujar una señal de tránsito a ojo.
- **Iluminación:** día como condición inicial de lectura; otras condiciones
  solo cuando estén diseñadas y contrastadas. La luz dramática no oculta
  usuarios ni señalización.
- **Composición:** fondos limpios en enseñanza teórica; mapas con una ruta
  principal y contexto suficiente; escenas con horizonte/oclusiones que
  enseñan percepción real sin ruido decorativo.

## Propuesta por superficie

| Superficie | Propósito y composición | Estado/contenido prioritario | Criterios de interacción |
| --- | --- | --- | --- |
| Menú principal | Inicio tipo panel de práctica/continuar; una acción principal y selección secundaria clara | Aprender, practicar, examinar, rutas, progreso y laboratorio aparte | Sin fondo de carrera animado; foco y navegación por teclado; estado de progreso local visible |
| Selección de rutas | Mapa esquemático y lista breve de escenarios | Origen/destino, duración/distancia solo verificada, dificultad educativa, disponibilidad/fecha de datos y objetivos | Distinguir trazo verificado, supuesto y simulación; no cargar datos desconocidos como “realismo” |
| Modo aprendizaje | Viewport 3D dominante con panel de instrucción fuera de la línea de visión | Próxima maniobra, por qué, práctica y repetición | Prompt corto; voz opcional más caption; pausa segura para explicación larga |
| Examen práctico | Vista limpia; evaluación posterior a maniobra | Instrucción/objetivo, errores observables, marcas de revisión | Sin exponer score que incentive distraerse; informe al detener/terminar; feedback explicable |
| Examen teórico | Pregunta y una ilustración/escenario por pregunta, sin decoración | Respuesta, norma fuente/versión, explicación y avance | Teclado, texto alternativo, sin límite de tiempo por defecto; responder no equivale a licencia |
| Garaje/vehículo | Comparar vehículos didácticos o posición de asiento/controles | Tipo, puntos de visibilidad, controles y fuentes del modelo | Mantener instancia rápida; sustituir cosméticos arcade por atributos relevantes y aprobados |
| Estadísticas | Resumen por competencia con tendencia y ejemplos | Progreso, maniobras revisadas, distancia solo si procede y sesiones | No leaderboard de velocidad; filtrar práctica/examen y mostrar límites de confianza |
| Laboratorio paralelo | Herramienta académica separada del flujo de aprender/conducir | Carga, modo, hilos/procesos, tiempos medidos, estado y equivalencia | Etiqueta “experimento sintético” o “sombra”; no altera evaluación ni vehículo activo |
| HUD de conducción | Capa periférica compacta y estable | Velocímetro, límite verificado, direccionales, marcha, GPS/minimapa y estado | Avisos no críticos se difieren; score/infracciones/recompensas se muestran al parar o al finalizar |

## HUD: prioridad y estados

- **Siempre que sea válido para el escenario:** velocidad del vehículo; unidad
  explícita; límite del tramo verificado y su fuente interna. Si no se conoce,
  presentar “límite no verificado”, no estimarlo.
- **Acción del conductor:** direccional elegida/activa, marcha y próxima
  instrucción GPS con suficiente anticipación y sin cubrir la carretera.
- **Orientación:** minimapa simplificado con geometría consistente y un
  indicador de posición; no detalle textual ni publicidad mientras conduce.
- **Después de maniobra/parada:** score, infracción/observación, motivo y
  recompensa; cada alerta debe indicar qué se observó y cómo corregirlo.
- **Fallback accesible:** escala de UI, contraste alto, ícono+texto, controles
  reconfigurables y señales audio/visuales redundantes.

## Movimiento

Limitar motion a confirmación de selección, transición de panel y demostración
educativa. Priorizar cambios de estado rápidos, reversibles y sobrios; respetar
`prefers-reduced-motion`. El vehículo/cámara no debe añadir efectos
cinematográficos durante dirección o examen. Si se crea un storyboard para una
lección, usar `choreograph` para secuenciar elementos; para decisión de animar,
`animate`; para búsqueda selectiva, `find-animation-opportunities`; para
presupuesto real de frames, `animation-performance`/`improve-animations`.

## Tipografía, accesibilidad y entrega

- WCAG AA como objetivo mínimo de contraste para texto UI; verificar contraste
  real en escenas luminosas/oscuras y no asumir que un color de señal satisface
  contraste de texto.
- Foco visible, landmarks, nombres accesibles, controles táctiles cómodos,
  zoom de página y lectura de pantalla en formularios/teoría.
- No usar movimiento para transmitir un dato que desaparece; no parpadear ni
  depender de color rojo/verde sin forma/texto.
- Para cada pantalla nueva, validar Playwright a tamaños representativos y
  revisar capturas con ojos; el screenshot de prueba es ancla de QA, no diseño.

## Imágenes, modelos y atribución

Mantener un manifiesto por asset. Para OSM, mostrar atribución y enlazar su
licencia donde se represente data; el contenido OSM se publica bajo ODbL y la
reutilización/adaptación debe cumplir sus términos
([OSM Copyright and License](https://www.openstreetmap.org/copyright/sp)).
Para cada foto, modelo GLB, textura, sonido, tipografía y marca, registrar
autor/URL, fecha, licencia, modificaciones, atribución y permiso de uso en
juego. Las imágenes generadas solo sirven como concepto y deben quedar
marcadas “referencia sintética” si pudieran confundirse con lugar real.

## Implementación de interfaz — Fase 2

La identidad cromática, tipografía y componentes educativos implementados
están especificados en [guía de identidad visual](GUIA_IDENTIDAD_VISUAL.md) y
[sistema de diseño](SISTEMA_DISENO.md). Es una paleta funcional provisional
de interfaz; no pretende representar colores observados en Yacuiba ni
sustituye revisión local de señalización. Las rutas continúan deshabilitadas
hasta verificar geometría, procedencia y condiciones de circulación. La
revisión visual se registra en [auditoría visual Fase 2](AUDITORIA_VISUAL_FASE2.md).
# Addenda Fase 3 — referencia semirrealista

Se confirmó la referencia `geography/references/estilo-simulador.png.jpeg`. Se usa como guía de volumen, cámara, materiales legibles y proporción semirrealista; sus señales y contexto extranjero no se copian. El prototipo actual tiene iluminación natural sencilla, carretera y pocas huellas OSM extruidas. No alcanza todavía el detalle visual de la referencia; terreno, fachadas locales verificadas, mobiliario y señales siguen en desarrollo posterior.
