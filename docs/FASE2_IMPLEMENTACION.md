# Fase 2 — Identidad visual e interfaces

## Alcance entregado

Se estableció una entrada educativa para CONDUCIR YACUIBA 3D, con NEON RUSH
accesible como opción arcade secundaria. Se añadieron vistas de modos,
rutas previstas, garaje didáctico, perfil vacío, laboratorio paralelo,
configuración y práctica con HUD. No se inició la transformación geográfica
ni se añadieron contenidos reglamentarios.

Las tres rutas son entradas de catálogo no disponibles: geometría y
condiciones pendientes de verificación. El garaje reutiliza `GarageView` y
los seis vehículos del juego; sus medidas son dimensiones de mallas
procedurales, no fichas homologadas. El perfil declara que no hay sesiones
educativas persistentes ni evaluaciones. La práctica activa es el escenario
técnico sintético de Fase 1 y no presenta un límite legal. El laboratorio
ejecuta la API real/mock según su entorno y no afecta a la conducción; se
mantienen intactos los documentos históricos de benchmarks.

## Archivos

- `frontend/src/components/screens.js`: pantallas educativas, HUD y acceso
  arcade preservado.
- `frontend/src/main.js`: montaje de pantallas y navegación entre dominios.
- `frontend/src/components/educationUi.js`: funciones HTML accesibles para
  botones, navegación, indicadores, estados, paneles, campos, vacíos, avisos,
  progreso, diálogos y carga.
- `frontend/src/styles/education-tokens.css` y `education-ui.css`: tokens,
  estilos, adaptación a viewport y movimiento reducido.
- `frontend/public/brand/conducir-yacuiba-mark.svg`: marca geométrica propia;
  no es una marca oficial.
- `frontend/src/app/UrbanPracticeController.js`: estados actuales del HUD.
- `frontend/src/simulator/driving/UrbanVehicleModel.js`: evita NaN cuando
  faltan entradas de dirección.
- `frontend/tests/urban-driving.test.js`: garantiza el límite del vehículo y
  la prueba de frenado lejos de los límites del escenario.
- `frontend/e2e/phase2-design.spec.js`, `smoke.spec.js` y
  `urban-practice.spec.js`: capturas y flujos en Chromium separados de Node.

## Verificación

Ejecución final: `cd frontend && npm test`, `npm run build` y
`npm run test:e2e`. Los resultados y
limitaciones se anotan en [Resultados Fase 2](RESULTADOS_FASE2.md).

## Skills consultadas

Se leyeron la skill local de diseño CONDUCIR YACUIBA; Impeccable
(`new-work`, `new-work-world`, `mode-operate`, `craft-floor`); Emil Kowalski
Design Engineering (`animate`, `animation-performance`,
`animation-vocabulary`, `choreograph`, `find-animation-opportunities`,
`improve-animations`, `learn-taste`). Aplicación: identidad propia y
específica, tipografía/contraste/foco, layout responsivo y revisión visual;
movimiento breve solo para respuesta/entrada, sin stagger, con `prefers-reduced-motion`;
ninguna animación en telemetría de alta frecuencia. No se instaló Taste Skill,
no se inició login y no se escribió una regla de gusto duradera porque las
observaciones de esta fase son decisiones de este producto, no preferencias
globales aprobadas por el usuario. El lanzador web de Impeccable no se ejecutó.

Aplicación concreta por skill: `conducir-yacuiba-design`, separar entorno
sintético y geografía verificada; Impeccable `new-work`/`new-work-world`,
identidad específica y composición no genérica; `craft-floor`, foco, vacíos,
responsividad y contraste AA como objetivo; `mode-operate`, preservar el
dominio arcade y separar el educativo. `animate`, reservar movimiento para
feedback; `animation-performance`, no animar telemetría ni añadir loops UI;
`animation-vocabulary`, transiciones breves sin rebote; `choreograph`, entrada
única sin cascadas; `find-animation-opportunities`, feedback solo en acciones
discretas; `improve-animations`, revisar movimiento y respetar reducción de
movimiento. `learn-taste`, no persistir gustos de producto como reglas
universales sin aprobación específica.
