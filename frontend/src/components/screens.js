// ========================================
// NEON RUSH - SISTEMA DE PANTALLAS
// ========================================
import { VEHICLES } from '../game/VehicleCatalog.js';
import { TRACKS } from '../game/TrackCatalog.js';
import { ROUTES } from '../data/routes/RouteCatalog.js';
import { eduButton, eduDialog, eduEmpty, eduField, eduIndicator, eduLoading, eduNavigation, eduPanel, eduProgress, eduSection, eduStatus, eduTooltip } from './educationUi.js';

const vehicleOptions = VEHICLES.map(({ id, name }) =>
  `<option value="${id}">${name}</option>`
).join('');
const trackOptions = TRACKS.map(({ id, name }) =>
  `<option value="${id}">${name}</option>`
).join('');
const multiplayerTrackOptions = TRACKS.map(({ id, name }) =>
  `<option value="${id}">${name}</option>`
).join('');
const trackCards = TRACKS.map((track) => `
  <article class="game-card track-card" data-track-card="${track.id}" tabindex="0">
    <div class="track-preview" data-track-preview="${track.id}"></div>
    <h2>${track.name}</h2>
    <p>${track.description}</p>
    <span>Dificultad: ${track.difficulty}</span>
    <button type="button" class="track-inspect-button"
      data-track-select="${track.id}">VER TRAZADO</button>
    <button class="primary" data-start-track="${track.id}">
      PREPARAR CARRERA
    </button>
  </article>
`).join('');
const renderRouteCard = (route, { buttonLabel = 'Modo libre · Conducir' } = {}) => `
  <article class="edu-route-row">
    <div class="edu-route-visual"><img class="edu-route-thumbnail" src="${route.thumbnail}" alt="Miniatura del trazado OSM candidato de ${route.name}" loading="lazy"><div><h3>${route.name}</h3><p>${route.start} <span aria-hidden="true">→</span> ${route.destination}</p></div></div>
    <div class="edu-route-meta"><span>Dificultad ${route.difficulty} · ${route.type}</span>${eduStatus(`Modo libre · vista previa · ${Math.round(route.distanceKm * 1000)} m`, 'info')}</div>
    <p class="edu-route-objective">${route.description}</p>
    ${eduTooltip('Alcance geográfico', route.validationStatus)}
    <button type="button" class="edu-button edu-button--primary" data-screen="geographicPractice" data-route-id="${route.id}">${buttonLabel}</button>
  </article>
`;
const routeRows = ROUTES.map((route) => renderRouteCard(route)).join('');
const practicalRouteCards = ROUTES.map((route) => renderRouteCard(route, { buttonLabel: 'Seleccionar ruta y conducir' })).join('');

export const screens = {
  welcome: `
    <main class="screen edu-screen edu-welcome menu-welcome">
      <canvas class="menu-road" data-menu-road aria-hidden="true"></canvas>
      <div class="menu-veil" aria-hidden="true"></div>
      <img class="menu-car" data-menu-car src="/brand/menu-car.svg" alt="" aria-hidden="true">
      <section class="menu-panel" aria-label="Menú principal de Conducir Yacuiba 3D">
        <div class="menu-sign"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M7 21l2-18M17 21l-2-18"/></svg><span>Simulador de educación vial</span></div>
        <h1 class="menu-title" data-menu-title><span class="menu-title__line--first">CONDUCIR</span>
          <span class="menu-title__line--second">YACUIBA 3D</span></h1>
        <p class="menu-tagline">Aprende las normas, practica en las calles de tu ciudad y conduce con responsabilidad.</p>
        <nav class="menu-modes" aria-label="Apartados de formación vial">
          <h2 class="menu-options-title">Elige un apartado</h2>
          <button type="button" class="menu-mode" data-screen="studyGuideEntry" aria-label="ESTUDIAR · guía de conducción"><span class="menu-mode__surface"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v15M8 7h8M8 11h8"/></svg><b>ESTUDIAR</b><small>Manual de educación vial y conducción.</small></span><span class="menu-marker" aria-hidden="true">01</span></button>
          <button type="button" class="menu-mode" data-screen="theoreticalExam" aria-label="EXAMEN TEÓRICO · evaluación educativa"><span class="menu-mode__surface"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10a2 2 0 0 1 2 2v16H5V5a2 2 0 0 1 2-2z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg><b>EXAMEN TEÓRICO</b><small>Evaluación educativa de conocimientos viales.</small></span><span class="menu-marker" aria-hidden="true">02</span></button>
          <button type="button" class="menu-mode" data-screen="practicalExam" aria-label="EXAMEN PRÁCTICO · rutas y maniobras"><span class="menu-mode__surface"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18 9 6l6 12 6-12"/><circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="18" r="1.4"/></svg><b>EXAMEN PRÁCTICO</b><small>Rutas, maniobras y estacionamiento.</small></span><span class="menu-marker" aria-hidden="true">03</span></button>
        </nav>
        <div class="menu-actions"><button type="button" class="menu-button menu-button--secondary" data-screen="urbanPractice">PRÁCTICA TÉCNICA DE CONDUCCIÓN</button><button type="button" class="menu-button menu-button--secondary" data-screen="arcadeHome">Modo arcade</button><button type="button" class="menu-button menu-button--secondary" data-menu-settings-open>Configuración</button></div>
        <p class="menu-status" data-menu-status role="status" aria-live="polite">Selecciona una opción para continuar.</p>
        <p class="menu-footer">Proyecto educativo en desarrollo. No es una certificación oficial.<br>Versión de desarrollo · 0.2 · <small class="menu-marker-note">Círculos visuales, no límites legales.</small></p>
      </section>
      <dialog class="menu-dialog" data-menu-dialog aria-labelledby="menu-dialog-title">
        <form method="dialog" data-menu-settings-form>
          <h2 id="menu-dialog-title">Configuración</h2>
          <div class="menu-field"><label for="menu-volume">Volumen general <output data-menu-volume-output="master">70%</output></label><input type="range" id="menu-volume" min="0" max="100" value="70"></div>
          <div class="menu-field"><label for="menu-music">Música <output data-menu-volume-output="music">70%</output></label><input type="range" id="menu-music" min="0" max="100" value="70"></div>
          <div class="menu-field"><label for="menu-effects">Efectos <output data-menu-volume-output="effects">80%</output></label><input type="range" id="menu-effects" min="0" max="100" value="80"></div>
          <div class="menu-field"><label for="menu-engine">Motor <output data-menu-volume-output="engine">55%</output></label><input type="range" id="menu-engine" min="0" max="100" value="55"></div>
          <div class="menu-field"><label for="menu-environment">Tráfico y ambiente <output data-menu-volume-output="environment">38%</output></label><input type="range" id="menu-environment" min="0" max="100" value="38"></div>
          <label class="menu-field"><span><input type="checkbox" id="menu-muted"> Silenciar audio</span></label>
          <div class="menu-field"><label for="menu-quality">Calidad gráfica</label><select id="menu-quality"><option value="low">Baja</option><option value="medium" selected>Media</option><option value="high">Alta</option></select></div>
          <div class="menu-field"><label for="menu-controls">Controles de conducción</label><select id="menu-controls"><option value="wasd">Teclado (WASD)</option><option value="arrows">Teclado (flechas)</option><option value="gamepad" disabled>Mando (no disponible en conducción educativa)</option></select></div>
          <p class="menu-dialog-note">El sonido, la calidad y el grupo de teclas se guardan en las preferencias existentes. Mando no está disponible para conducción educativa.</p>
          <div class="menu-dialog-actions"><button type="button" class="menu-button menu-button--secondary" data-menu-settings-cancel>Cancelar</button><button type="button" class="menu-button menu-button--primary" data-menu-settings-save>Guardar</button></div>
        </form>
      </dialog>
    </main>
  `,

  studyGuideEntry: `
    <main class="screen edu-screen edu-page edu-study-manual" data-study-guide-entry>
      <header class="edu-page-head"><a class="edu-brand" href="#inicio" data-screen="welcome"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="42" height="42"><span>CONDUCIR YACUIBA 3D</span></a><button type="button" class="edu-button edu-button--secondary" data-screen="welcome">INICIO</button></header>
      <div class="edu-page__content edu-study-manual__content"><p class="edu-kicker">MATERIAL EDUCATIVO · LECTURA</p><h1>Guía de estudio de conducción</h1><p class="edu-lead">Educación vial y conocimientos básicos para conducir responsablemente.</p><p class="manual-source-notice">Material de estudio basado en el documento proporcionado. No es una norma oficial ni una certificación.</p><div data-study-guide aria-label="Índice y lectura del manual"><p role="status">Cargando capítulos…</p></div></div>
    </main>
  `,

  arcadeHome: `
    <div class="screen home-screen">
      <h1 class="section-title">NEON RUSH</h1>
      <p class="section-subtitle">MENÚ PRINCIPAL</p>

      <div class="menu-grid">
        <button data-screen="quickRace">🏁 CARRERA RÁPIDA</button>
        <button data-screen="multiplayer">🌐 MULTIJUGADOR</button>
        <button data-screen="championship">🏆 CAMPEONATO</button>
        <button data-screen="garage">🚗 MI GARAJE</button>
        <button data-screen="economy">🪙 TIENDA Y MONEDERO</button>
        <button data-screen="tracks">🛣️ CIRCUITOS</button>
        <button data-screen="challenges">🎯 DESAFÍOS</button>
        <button data-screen="stats">📊 ESTADÍSTICAS</button>
        <button data-screen="laboratory">💻 LABORATORIO PARALELO</button>
        <button data-screen="settings">⚙ CONFIGURACIÓN</button>
      </div>

      <button class="back-btn" data-screen="welcome">
        ← Volver al menú principal
      </button>
    </div>
  `,

  home: `
    <main class="screen edu-screen edu-home">
      <header class="edu-topbar">
        <a class="edu-brand" href="#inicio" aria-label="Conducir Yacuiba 3D, inicio"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="42" height="42"><span>CONDUCIR<br>YACUIBA 3D</span></a>
        ${eduNavigation([{ label: 'Inicio', screen: 'home' }, { label: 'Estudiar', screen: 'educationSchool' }, { label: 'Examen teórico', screen: 'theoreticalExam' }, { label: 'Examen práctico', screen: 'practicalExam' }], 'home')}
        <button class="edu-profile-shortcut" data-screen="educationProfile">Perfil</button>
      </header>
      <div class="edu-home__content">
        <section class="edu-hero">
          <div class="edu-hero__copy"><h1>Formación vial<br>en un solo lugar.</h1><p>Estudia, prepara tus conocimientos y accede a prácticas con las rutas y maniobras existentes.</p><div class="edu-hero__actions">${eduButton('Estudiar', { screen: 'educationSchool', variant: 'primary' })}${eduButton('Examen teórico', { screen: 'theoreticalExam' })}${eduButton('Examen práctico', { screen: 'practicalExam' })}</div></div>
          <div class="edu-hero__diagram" role="img" aria-label="Diagrama abstracto de navegación, sin geografía real"><span class="edu-diagram-route"></span><i></i><i></i><i></i><small>ENTORNO TÉCNICO</small></div>
        </section>
        <section class="edu-entry-grid" aria-label="Accesos educativos principales">
          <button class="edu-entry-card" data-screen="educationSchool"><span class="edu-entry-card__number">01</span><span><b>ESTUDIAR</b><small>Lecciones, materiales organizados y progreso guardado.</small></span><strong aria-hidden="true">→</strong></button>
          <button class="edu-entry-card" data-screen="theoreticalExam"><span class="edu-entry-card__number">02</span><span><b>EXAMEN TEÓRICO</b><small>Estructura lista; el banco de preguntas aún no está integrado.</small></span><strong aria-hidden="true">→</strong></button>
          <button class="edu-entry-card" data-screen="practicalExam"><span class="edu-entry-card__number">03</span><span><b>EXAMEN PRÁCTICO</b><small>Selecciona una ruta OSM y accede a las prácticas existentes.</small></span><strong aria-hidden="true">→</strong></button>
        </section>
        <div class="edu-home__columns">
          <section>${eduSection('Continúa tu formación', 'Conserva el acceso al historial y las actividades que ya están disponibles.')}
        <div class="edu-link-list"><button data-screen="educationSchool"><span><b>Escuela de conducción</b><small>Lecciones, prácticas y progreso local</small></span><strong>Continuar →</strong></button><button data-screen="routes"><span><b>Conducción libre</b><small>Tres escenarios geográficos candidatos</small></span><strong>Consultar →</strong></button><button data-screen="urbanPractice"><span><b>Práctica técnica de conducción</b><small>Entorno sintético para probar los controles existentes</small></span><strong>Abrir →</strong></button></div>
          </section>
          <aside class="edu-home__side"><h2>Accesos</h2><button data-screen="educationGarage">Garaje de práctica <span>→</span></button><button data-screen="educationProfile">Perfil educativo <span>→</span></button><button data-screen="educationLaboratory">Laboratorio paralelo <span>→</span></button><button data-screen="educationSettings">Configuración <span>→</span></button><div class="edu-availability"><span>Multijugador educativo</span>${eduStatus('En preparación', 'neutral')}</div></aside>
        </div>
        <footer class="edu-home__footer"><span>Simulador educativo en desarrollo</span><button data-screen="welcome">Menú principal</button><button data-screen="arcadeHome">Abrir NEON RUSH · modo arcade</button></footer>
      </div>
    </main>
  `,

  urbanPractice: `
    <main class="screen edu-screen edu-drive" data-urban-root>
      <header class="edu-drive__header"><a class="edu-brand" href="#inicio" data-screen="welcome"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="38" height="38"><span>CONDUCIR YACUIBA 3D</span></a><div>${eduStatus('Entorno técnico · sintético', 'info')}<span class="edu-drive__session">Sesión <b data-session-status>Preparación</b></span></div><button type="button" class="edu-button edu-button--secondary" data-session-command="exit">INICIO</button></header>
      <label class="edu-training-mode">Escenario educativo <select data-training-traffic-mode aria-label="Escenario educativo"><option value="none">PARE · escenario básico</option><option value="conflict">CEDA · vehículo de práctica en cruce</option><option value="turn-left">Intersección · giro a la izquierda</option><option value="turn-right">Intersección · giro a la derecha</option><option value="roundabout">Rotonda educativa · salida al este</option><option value="parking">Estacionamiento en batería · SIMULADO</option><option value="parking-parallel">Estacionamiento paralelo · SIMULADO</option><option value="parking-reverse">Estacionamiento en reversa · SIMULADO</option><option value="cone-parking-battery">Estacionamiento con conos · batería</option><option value="cone-parking-parallel">Estacionamiento con conos · paralelo</option><option value="cone-parking-reverse">Estacionamiento con conos · batería en reversa</option><option value="cone-slalom">Zigzag entre conos · SIMULADO</option><option value="cone-precision">Control y precisión · SIMULADO</option></select></label>
      <div class="edu-drive__scene"><div class="edu-world-label">Práctica de conducción — entorno técnico <span>No representa Yacuiba · PARE de entrenamiento simulado · CEDA de entrenamiento simulado</span></div><div class="urban-world" data-urban-world></div><div class="edu-drive__instructor" role="status" aria-live="polite"><b>Instructor virtual</b><span data-instructor>Inicia la sesión y utiliza W o ↑ para avanzar.</span></div></div>
      <section class="edu-drive__panel" aria-label="Instrumentos y controles">
        <div class="edu-speed"><div class="edu-speed__reading"><strong><span data-speed>0</span></strong><span>km/h</span></div><progress data-speed-meter value="0" max="35" aria-label="Velocidad actual frente al tope técnico del prototipo"></progress><small>Tope técnico: 35 km/h · no es un límite legal</small></div>
        <div class="edu-drive__telemetry"><div><small>Marcha</small><b data-gear>D</b></div><div><small>Direccionales</small><b data-signal>Apagadas</b></div><div><small>Luces delanteras</small><b data-lights>Apagadas</b></div><div><small>Freno estacionamiento</small><b data-parking-brake>Desactivado</b></div><div data-parking-readout hidden><small data-parking-mode-label>Estacionamiento educativo</small><b data-parking-status>Acércate a la plaza simulada.</b></div><div><small>Límite aplicable</small><b data-speed-limit>Desconocido · no evaluable</b></div><div><small>Puntaje educativo</small><b><span data-driver-score>100</span>/100 · no oficial</b></div><div><small>Observaciones</small><b data-evaluation-events>0</b></div></div>
        <aside class="edu-evaluation" data-evaluation-summary hidden aria-live="polite"><b data-evaluation-result></b><p data-evaluation-counts></p><small>Parámetros de juego; no constituye examen ni sanción oficial.</small></aside>
        <div class="edu-drive__nav"><div class="edu-mini-route" aria-hidden="true"><span data-route-marker></span></div>${eduProgress('Avance al destino sintético', 0, 100)}<p>Minimapa correspondiente únicamente al escenario técnico · <b data-position>0 / 100 m aprox.</b></p></div>
        <div class="edu-drive__actions"><div><button data-start-session disabled class="edu-button edu-button--primary">Iniciar sesión</button><button data-drive-hold="accelerate" class="edu-button">Acelerar · W</button><button data-drive-hold="brakeReverse" class="edu-button">Frenar/reversa segura · S</button><button data-drive-hold="brake" class="edu-button">Freno servicio · Espacio</button><button data-drive-hold="steerLeft" class="edu-button">Girar izq. · A</button><button data-drive-hold="steerRight" class="edu-button">Girar der. · D</button><button data-drive-action="reverse" class="edu-button">Seleccionar R · R</button><button data-drive-action="drive" class="edu-button">Seleccionar D · F</button><button data-drive-action="parkingBrake" class="edu-button">Freno estacionamiento · P</button></div><div><button data-drive-action="signalLeft" class="edu-button">Direccional izq. · Q ${eduIndicator('Direccional izquierda', 'left')}</button><button data-drive-action="signalRight" class="edu-button">Direccional der. · E ${eduIndicator('Direccional derecha', 'right')}</button><button data-drive-action="hazards" class="edu-button">Emergencia · H ${eduIndicator('Luces de emergencia', 'hazards')}</button><button data-drive-action="headlights" class="edu-button">Luces · L</button><button data-drive-action="camera" class="edu-button">Cámara · C</button><button data-drive-hold="horn" class="edu-button">Bocina · B (mantener)</button></div></div>
        <div class="edu-drive__footer"><div><button data-session-command="pause" data-pause class="edu-button">Pausar</button><button data-session-command="resume" data-resume class="edu-button" hidden>Reanudar</button><button data-session-command="restart" class="edu-button">Reiniciar</button><button data-session-command="finish" class="edu-button">Finalizar</button><button data-session-command="abandon" class="edu-button edu-button--quiet-danger">Abandonar</button></div><details><summary>Ver controles</summary><p>W/↑ acelera; S/↓ frena y, si se mantiene tras detenerse, inicia reversa; A/← y D/→ giran; R cambia a reversa al detenerse; F vuelve a avance; Espacio aplica freno de servicio; P activa freno de estacionamiento; Q/E direccionales; H emergencia; B bocina; L luces; C cámara.</p></details></div>
      </section>
    </main>
  `,

  geographicPractice: `
    <main class="screen edu-screen edu-drive geo-drive" data-urban-root data-geographic-root>
      <header class="edu-drive__header"><a class="edu-brand" href="#inicio" data-screen="welcome"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="38" height="38"><span>CONDUCIR YACUIBA 3D</span></a><div>${eduStatus('Vista previa geográfica · OSM candidato', 'info')}<span class="edu-drive__session">Sesión <b data-session-status>Preparación</b></span></div><button type="button" class="edu-button edu-button--secondary" data-session-command="exit">INICIO</button></header>
      <div class="geo-education-controls"><label><input type="checkbox" data-educational-aids checked> Ayudas educativas</label><small>Consejos y señales de entrenamiento simulados; no determinan infracciones legales.</small><label><input type="checkbox" data-performance-diagnostics> Diagnóstico de rendimiento (mientras conduces)</label></div>
      <div class="edu-drive__scene"><div class="edu-world-label"><strong data-route-name>Ruta 9</strong> · geometría OpenStreetMap <span>Vista previa sin validación de campo · normativa local no verificada</span></div><div class="urban-world" data-urban-world><div class="geo-minimap-widget" data-minimap-widget><canvas class="geo-minimap" data-geographic-minimap width="440" height="320" aria-label="Minimapa dinámico norte arriba: ruta OSM, vehículo con rumbo, inicio, destino e intersecciones con semáforos educativos"></canvas><div class="geo-minimap-actions" aria-label="Controles del minimapa"><button type="button" data-minimap-action="mode" aria-label="Cambiar a vista general">Vista general</button><button type="button" data-minimap-action="expand" aria-label="Ampliar minimapa" aria-pressed="false">Ampliar mapa</button><span><i class="map-key-start">●</i> Inicio · <i class="map-key-destination">●</i> Destino · <i class="map-key-intersection">●</i> Cruce simulado</span></div><div class="geo-pedestrian-legend" data-pedestrian-legend aria-label="Peatones y cruces representados como simulación educativa">Peatones y cruces simulados · educativos</div></div><div class="geo-attribution">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a> · ODbL</div></div><div class="geo-driver-assistance" data-driver-assistance><aside class="geo-performance-panel" data-performance-panel hidden aria-label="Diagnóstico de rendimiento"><b>Diagnóstico en conducción</b><span>FPS medio: <strong data-performance-fpsAverage>—</strong></span><span>FPS p10: <strong data-performance-fpsLow>—</strong></span><span>Frame: <strong data-performance-frameTimeMs>—</strong> ms</span><span>Draw calls: <strong data-performance-drawCalls>—</strong></span><span>Triángulos: <strong data-performance-triangles>—</strong></span><span>Tráfico: <strong data-performance-traffic>—</strong></span><span>Peatones: <strong data-performance-pedestrians>—</strong></span><span>Perfil: <strong data-performance-profile>—</strong></span><small>Renderer: <span data-performance-renderer>—</span></small><button type="button" data-performance-download>Descargar medición JSON</button></aside><div class="edu-drive__instructor" role="status" aria-live="polite"><b>Instructor virtual · ayuda educativa</b><span data-instructor>Ayudas educativas activas. Ruta OSM candidata; normativa y maniobras locales sin verificar.</span></div></div><section class="edu-route-finish" data-route-finish hidden aria-live="polite"><h2>¡Llegaste al destino!</h2><p data-destination>Destino</p><p>Recorrido completado · <b data-finish-distance></b></p><button class="edu-button edu-button--primary" data-session-command="finish">Ver resumen</button></section></div>
      <section class="edu-route-finish" data-route-finish hidden aria-live="polite"><h2>¡Llegaste al destino!</h2><p data-destination>Destino</p><p>Recorrido completado · <b data-finish-distance></b></p><button class="edu-button edu-button--primary" data-session-command="finish">Ver resumen</button></section>      <section class="edu-drive__panel" aria-label="Instrumentos y controles"><div class="edu-speed"><div class="edu-speed__reading"><strong><span data-speed>0</span></strong><span>km/h</span></div><progress data-speed-meter value="0" max="35" aria-label="Velocidad técnica, no límite legal"></progress><small>Tope técnico: 35 km/h · no es un límite legal</small></div><div class="edu-drive__telemetry"><div><small>Marcha</small><b data-gear>D</b></div><div><small>Direccionales</small><b data-signal>Apagadas</b></div><div><small>Luces delanteras</small><b data-lights>Apagadas</b></div><div><small>Freno estacionamiento</small><b data-parking-brake>Desactivado</b></div><div><small>Límite aplicable</small><b data-speed-limit>Desconocido · sin infracción evaluable</b></div><div><small>Puntaje educativo</small><b><span data-driver-score>100</span>/100 · no oficial</b></div><div><small>Observaciones</small><b data-evaluation-events>0</b></div></div><aside class="edu-evaluation" data-evaluation-summary hidden aria-live="polite"><b data-evaluation-result></b><p data-evaluation-counts></p><small>Parámetros de juego; no constituye examen ni sanción oficial.</small></aside><section class="geo-session-summary" data-geographic-session-summary hidden aria-live="polite"></section><aside class="geo-signal-status" data-player-traffic-signal hidden aria-live="polite"><b>Semáforo simulado · educativo</b><span data-player-signal-warning>Sin semáforo próximo</span><span>Estado: <strong data-player-signal-state>—</strong> · distancia a línea: <strong data-player-signal-distance>—</strong></span></aside><aside class="geo-pedestrian-risk" data-pedestrian-risk hidden role="status">Peatón en cruce simulado · reduce la velocidad y cede el paso.</aside><div class="edu-drive__nav"><div class="edu-mini-route" aria-hidden="true"><span data-route-marker></span></div>${eduProgress('Avance por el tramo candidato', 0, 300)}<p>Geometría y minimapa derivados del extracto OSM · <b data-position>0 / 300 m</b> · resta <b data-remaining>300 m</b> · destino candidato <b data-destination-label>Destino</b></p><p class="geo-route-guidance" data-route-guidance aria-live="polite">Sigue el trazado OSM candidato; maniobras sin validar.</p><aside class="geo-recovery" data-recovery-panel hidden aria-live="polite"><span>El vehículo lleva detenido ante el límite del corredor. Puedes volver al último punto seguro, sin completar el recorrido.</span><button type="button" class="edu-button" data-session-command="recover">Recuperar vehículo en la ruta</button></aside></div><div class="edu-drive__actions"><div><button data-start-session disabled class="edu-button edu-button--primary">Iniciar sesión</button><button data-drive-hold="accelerate" class="edu-button">Acelerar · W</button><button data-drive-hold="brakeReverse" class="edu-button">Frenar/reversa segura · S</button><button data-drive-hold="brake" class="edu-button">Freno servicio · Espacio</button><button data-drive-hold="steerLeft" class="edu-button">Girar izq. · A</button><button data-drive-hold="steerRight" class="edu-button">Girar der. · D/→</button><button data-drive-action="reverse" class="edu-button">R · Marcha atrás (detenido) · R</button><button data-drive-action="drive" class="edu-button">D · Marcha adelante (detenido) · F</button><button data-drive-action="parkingBrake" class="edu-button">Freno estacionamiento · P</button></div><div><button data-drive-action="signalLeft" class="edu-button">Direccional izq. · Q ${eduIndicator('Direccional izquierda', 'left')}</button><button data-drive-action="signalRight" class="edu-button">Direccional der. · E ${eduIndicator('Direccional derecha', 'right')}</button><button data-drive-action="hazards" class="edu-button">Emergencia · H ${eduIndicator('Luces de emergencia', 'hazards')}</button><button data-drive-action="headlights" class="edu-button">Luces · L</button><button data-drive-action="camera" class="edu-button">Cámara · C</button><button data-drive-hold="horn" class="edu-button">Bocina · B (mantener)</button></div></div><div class="edu-drive__footer"><div><button data-session-command="pause" data-pause class="edu-button">Pausar</button><button data-session-command="resume" data-resume class="edu-button" hidden>Reanudar</button><button data-session-command="restart" class="edu-button">Reiniciar</button><button data-session-command="finish" class="edu-button">Finalizar sesión</button><button data-session-command="abandon" class="edu-button edu-button--quiet-danger">Abandonar</button></div><details><summary>Ver controles y alcance</summary><p>W/↑ acelera en la marcha seleccionada; S/↓ frena al avanzar y, si mantienes la tecla tras detenerte, inicia reversa; Espacio aplica freno de servicio; P activa el freno de estacionamiento; R selecciona reversa manual; acelera con W/↑ y gira con A/← o D/→. Detén el vehículo y usa F para volver a D. D/→ es giro, no selector de marcha. C cambia cámara. Límites legales desconocidos si no hay fuente verificada y aplicable. Semáforos y peatones de entrenamiento son simulados; geometría OSM candidata sin validación de campo.</p></details></div></section>
    </main>
  `,

  routes: `
    <main class="screen edu-screen edu-page">
      <header class="edu-page-head"><a class="edu-brand" href="#inicio" data-screen="home"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="42" height="42"><span>CONDUCIR YACUIBA 3D</span></a>${eduButton('Inicio', { screen: 'home' })}</header>
      <div class="edu-page__content"><h1>Rutas previstas</h1><p class="edu-lead">Tres vistas previas de conducción trazadas sobre la red OSM disponible. Sentidos, restricciones de giro, accesos y condiciones actuales requieren verificación local.</p>
        <div class="edu-route-list">${routeRows}</div><button class="edu-text-button" data-open-dialog="route-data-dialog">Cómo se determina la disponibilidad</button>
        ${eduDialog('route-data-dialog', 'Estado de las rutas', '<p>Las vistas previas usan geometría de OpenStreetMap y no acreditan condiciones actuales, giros permitidos ni acceso a los establecimientos. Consulta la procedencia y alcance de cada ruta.</p>')}
        ${eduPanel(`<h2>Práctica disponible ahora</h2><p>El entorno técnico permite probar controles y navegación abierta en una vía sintética.</p>${eduStatus('No representa Yacuiba', 'info')}${eduButton('Abrir práctica técnica', { screen: 'urbanPractice', variant: 'primary' })}`, { className: 'edu-route-practice' })}
      </div>
    </main>
  `,

  theoreticalExam: `
    <main class="screen edu-screen edu-page edu-exam-page"><header class="edu-page-head"><a class="edu-brand" href="#inicio" data-screen="welcome"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="42" height="42"><span>CONDUCIR YACUIBA 3D</span></a>${eduButton('INICIO', { screen: 'welcome' })}</header>
      <div class="edu-page__content" data-theory-exam-root></div>
    </main>
  `,

  practicalExam: `
    <main class="screen edu-screen edu-page edu-practical-page"><header class="edu-page-head"><a class="edu-brand" href="#inicio" data-screen="welcome"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="42" height="42"><span>CONDUCIR YACUIBA 3D</span></a>${eduButton('INICIO', { screen: 'welcome' })}</header>
      <div class="edu-page__content"><p class="edu-kicker">SELECCIÓN DE ESCENARIO</p><h1>Examen práctico</h1><p class="edu-lead">Elige una de las tres rutas candidatas para abrir la sesión de conducción existente. Las rutas y maniobras son prototipos OSM pendientes de validación local; esta selección no constituye un examen oficial.</p>
        <div class="edu-route-list edu-practical-routes">${practicalRouteCards}</div>
        <section class="edu-panel edu-practical-tools"><div><h2>Práctica técnica de conducción</h2><p>Los ejercicios existentes se abren desde el acceso directo del menú principal.</p></div>${eduButton('Volver al menú', { screen: 'welcome', variant: 'primary' })}</section>
      </div>
    </main>
  `,

  educationModes: `
    <main class="screen edu-screen edu-page"><header class="edu-page-head"><a class="edu-brand" href="#inicio" data-screen="home"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="42" height="42"><span>CONDUCIR YACUIBA 3D</span></a>${eduButton('Inicio', { screen: 'home' })}</header>
      <div class="edu-page__content"><h1>Aprender a conducir</h1><p class="edu-lead">Elige una modalidad de práctica educativa. Los criterios no son oficiales y el modo libre permanece abierto.</p>
        <div class="edu-mode-list"><section><div><h2>Escuela de conducción</h2><p>Lecciones conducibles, resultados y progreso local.</p></div>${eduStatus('Disponible', 'info')}${eduButton('Abrir escuela', { screen: 'educationSchool', variant: 'primary' })}</section><section><div><h2>Modo libre</h2><p>Elige una vista geográfica candidata y practica con el mismo motor de conducción.</p></div>${eduStatus('3 vistas disponibles', 'info')}${eduButton('Elegir escenario', { screen: 'routes' })}</section><section><div><h2>Evaluación educativa</h2><p>Los resultados son parámetros internos del simulador; no son exámenes oficiales.</p></div>${eduStatus('Disponible en escuela', 'neutral')}${eduButton('Ver lecciones', { screen: 'educationSchool' })}</section></div>
        ${eduPanel(`<h2>Entorno técnico</h2><p>Única conducción disponible en esta fase. No evalúa normas de tránsito.</p>${eduButton('Iniciar práctica técnica', { screen: 'urbanPractice', variant: 'primary' })}`, { className: 'edu-mode-available' })}
      </div>
    </main>
  `,

  educationSchool: `
    <main class="screen edu-screen edu-page edu-study-entry" data-study-guide-entry>
      <header class="edu-page-head"><a class="edu-brand" href="#inicio" data-screen="welcome"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="42" height="42"><span>CONDUCIR YACUIBA 3D</span></a><button type="button" class="edu-button edu-button--secondary" data-screen="welcome">INICIO</button></header>
      <div class="edu-page__content"><p class="edu-kicker">MATERIAL EDUCATIVO</p><h1>Guía de estudio</h1><section class="edu-panel"><h2>En preparación</h2><p>La nueva guía de estudio se incorporará en una actualización posterior.</p></section></div>
    </main>
  `,
  educationGarage: `
    <main class="screen edu-screen edu-page edu-garage"><header class="edu-page-head"><a class="edu-brand" href="#inicio" data-screen="home"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="42" height="42"><span>CONDUCIR YACUIBA 3D</span></a>${eduButton('Inicio', { screen: 'home' })}</header>
      <div class="edu-page__content"><h1>Garaje de práctica</h1><p class="edu-lead">Vehículos procedurales provisionales del juego. Sus dimensiones y características no están homologadas para conducción real.</p>
        <div class="edu-garage__layout"><section class="edu-garage__viewer"><div id="garagePreview" aria-label="Vista tridimensional del vehículo; arrastra para girar y usa la rueda para acercar"></div><p>Vista 3D · arrastra para rotar · rueda del ratón para acercar</p><div id="garageVehicleList" class="garage-vehicle-list"></div></section><section class="edu-panel edu-garage__controls"><h2>Vehículo seleccionado</h2>${eduField('Modelo', 'garageVehicle', `<select id="garageVehicle">${vehicleOptions}</select>`)}<div id="garageStats" class="edu-vehicle-specs"></div><h2>Configuración visual</h2>${eduField('Color de carrocería', 'garageBodyColor', '<select id="garageBodyColor"></select>')}${eduField('Color de acento', 'garageNeonColor', '<select id="garageNeonColor"></select>')}${eduField('Llantas', 'garageWheelStyle', '<select id="garageWheelStyle"><option value="turbine">Turbina</option><option value="split">Radios dobles</option><option value="disc">Disco</option></select>')}${eduField('Diseño', 'garageLivery', '<select id="garageLivery"><option value="none">Sin diseño</option><option value="racing-stripe">Franjas</option><option value="circuit-lines">Líneas laterales</option></select>')}${eduField('Alerón', 'garageSpoiler', '<select id="garageSpoiler"><option value="factory">De fábrica</option><option value="none">Sin alerón</option><option value="small">Compacto</option><option value="large">Competición</option></select>')}<p id="garageUpgrades" class="edu-muted"></p></section></div>
      </div>
    </main>
  `,

  educationProfile: `
    <main class="screen edu-screen edu-page"><header class="edu-page-head"><a class="edu-brand" href="#inicio" data-screen="home"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="42" height="42"><span>CONDUCIR YACUIBA 3D</span></a>${eduButton('Inicio', { screen: 'home' })}</header><div class="edu-page__content"><h1>Perfil educativo</h1><p class="edu-lead">Este perfil separa el aprendizaje de las estadísticas y recompensas de NEON RUSH.</p>
      ${eduEmpty('Aún no hay progreso educativo', 'Las sesiones técnicas de esta fase no se guardan como historial ni se cuentan como evaluaciones.')}
      <div class="edu-profile-grid"><section><h2>Indicadores previstos</h2><p>Sesiones completadas · Sin datos</p><p>Tiempo de práctica · Sin datos</p><p>Rutas completadas · Sin datos</p></section><section><h2>Comportamiento seguro</h2><p>Las métricas de detenciones, señales, peatones y evaluaciones aún no están implementadas.</p>${eduStatus('Sin evaluaciones', 'neutral')}</section></div>
      ${eduPanel(`<h2>Recompensas educativas</h2><p>El diseño de recompensas queda separado del monedero arcade. No se han definido reglas de puntos o bonificaciones.</p>${eduStatus('Sistema pendiente', 'neutral')}`)}</div></main>
  `,

  educationLaboratory: `
    <main class="screen edu-screen edu-page"><header class="edu-page-head"><a class="edu-brand" href="#inicio" data-screen="home"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="42" height="42"><span>CONDUCIR YACUIBA 3D</span></a>${eduButton('Inicio', { screen: 'home' })}</header><div class="edu-page__content"><h1>Laboratorio paralelo</h1><p class="edu-lead">Ejecución técnica independiente. Este laboratorio no controla ni modifica el vehículo de práctica.</p>
      ${eduPanel(`<div class="edu-lab-heading"><div><h2>Estado del servicio</h2><p>API Node.js y motor C++</p></div><span id="parallelLabStatus" class="backend-connection" data-state="desconectado">DESCONECTADO</span></div>${eduField('Modo de ejecución', 'parallelMode', '<select id="parallelMode"><option value="local">Referencia local JavaScript</option><option value="sequential">C++ secuencial</option><option value="openmp">C++ OpenMP</option><option value="mpi">C++ MPI / Docker</option></select>')}${eduField('Hilos OpenMP', 'parallelThreads', '<select id="parallelThreads"><option value="2">2</option><option value="4" selected>4</option></select>')}${eduField('Procesos MPI', 'parallelProcesses', '<select id="parallelProcesses"><option value="1">1</option><option value="2">2</option><option value="3" selected>3</option></select>')}${eduField('Pasos de simulación (1–120)', 'parallelSteps', '<input id="parallelSteps" type="number" min="1" max="120" value="10">')}<p id="localModeMessage" class="edu-alert edu-alert--info">Carga sintética de laboratorio; no representa tráfico urbano.</p><button class="edu-button edu-button--primary" id="runParallelTest">Ejecutar prueba en C++</button><div id="parallelLoading" hidden>${eduLoading('Ejecutando carga de laboratorio…')}</div><div id="parallelResult" class="edu-lab-result" aria-live="polite">Todavía no se ha enviado una carga.</div>`, { className: 'edu-lab-panel' })}
      <p class="edu-footnote">MPI y Docker dependen de la configuración local. Los benchmarks históricos se mantienen separados de esta ejecución.</p></div></main>
  `,

  educationSettings: `
    <main class="screen edu-screen edu-page"><header class="edu-page-head"><a class="edu-brand" href="#inicio" data-screen="home"><img src="/brand/conducir-yacuiba-mark.svg" alt="" width="42" height="42"><span>CONDUCIR YACUIBA 3D</span></a>${eduButton('Inicio', { screen: 'home' })}</header><div class="edu-page__content"><h1>Configuración</h1><p class="edu-lead">Ajusta sonido y presentación. Los cambios gráficos también afectan las vistas tridimensionales existentes.</p>
      ${eduPanel(`${eduField('Volumen general', 'masterVolume', '<input type="range" id="masterVolume" min="0" max="100" value="70">')}${eduField('Música', 'musicVolume', '<input type="range" id="musicVolume" min="0" max="100" value="70">')}${eduField('Efectos', 'effectsVolume', '<input type="range" id="effectsVolume" min="0" max="100" value="80">')}${eduField('Motor del vehículo', 'engineVolume', '<input type="range" id="engineVolume" min="0" max="100" value="55">')}${eduField('Tráfico y ambiente', 'environmentVolume', '<input type="range" id="environmentVolume" min="0" max="100" value="38">')}<label class="edu-check"><input type="checkbox" id="muteAudio"> Silenciar audio</label><label class="edu-check"><input type="checkbox" id="shuffleMusic"> Reproducción aleatoria</label>${eduField('Calidad gráfica', 'graphicsQuality', '<select id="graphicsQuality"><option value="low">Baja</option><option value="medium">Media</option><option value="high">Alta</option></select>')}<p id="graphicsQualityDescription" class="edu-muted"></p><p>Teclado arcade: W/A/S/D y flechas. Controles educativos se consultan desde la práctica.</p>`, { className: 'edu-settings-panel' })}</div></main>
  `,

  multiplayer: `
    <div class="screen content-screen multiplayer-screen">
      <h1 class="section-title">🌐 MULTIJUGADOR</h1>
      <p class="section-subtitle">CREA UNA SALA O ÚNETE A TUS AMIGOS</p>

      <section class="multiplayer-profile game-panel">
        <h2>PERFIL DE PILOTO</h2>
        <label for="multiplayerName">Nombre (máximo 16 caracteres)</label>
        <input id="multiplayerName" type="text" maxlength="16"
          autocomplete="nickname" placeholder="Tu nombre de carrera">
        <label for="multiplayerAvatar">Avatar</label>
        <select id="multiplayerAvatar">
          <option value="🚀">🚀 Cohete</option>
          <option value="🏎️">🏎️ Piloto</option>
          <option value="👾">👾 Alien</option>
          <option value="🔥">🔥 Fuego</option>
          <option value="🦊">🦊 Zorro</option>
          <option value="⚡">⚡ Rayo</option>
          <option value="🌙">🌙 Luna</option>
          <option value="💎">💎 Neón</option>
        </select>
        <label for="multiplayerAvatarFile">O sube una foto (se optimiza a 96 × 96)</label>
        <input id="multiplayerAvatarFile" type="file"
          accept="image/png,image/jpeg,image/webp">
        <div id="multiplayerAvatarPreview" class="profile-avatar-preview"
          aria-label="Vista previa del avatar">🚀</div>
      </section>

      <div id="multiplayerActions" class="multiplayer-actions">
        <section class="multiplayer-card">
          <span class="multiplayer-card-icon">✦</span>
          <h2>CREAR SALA</h2>
          <p>Invita hasta 19 pilotos y configura la parrilla.</p>
          <label for="newRoomTrack">Circuito</label>
          <select id="newRoomTrack">${multiplayerTrackOptions}</select>
          <label class="toggle-row" for="newRoomBots">
            <input id="newRoomBots" type="checkbox" checked>
            <span>Añadir bots para completar la parrilla</span>
          </label>
          <button class="primary" id="createRoom">CREAR SALA</button>
        </section>

        <section class="multiplayer-card">
          <span class="multiplayer-card-icon">⌁</span>
          <h2>UNIRSE A SALA</h2>
          <p>Introduce el código de cinco caracteres de tu anfitrión.</p>
          <label for="joinRoomCode">Código de sala</label>
          <input id="joinRoomCode" type="text" maxlength="5"
            minlength="5" pattern="[A-Za-z0-9]{5}" autocomplete="off"
            autocapitalize="characters" placeholder="N8R9X">
          <button class="primary" id="joinRoom">UNIRSE A LA CARRERA</button>
        </section>
      </div>

      <p id="multiplayerMessage" class="multiplayer-message"
        role="status" aria-live="polite"></p>

      <section id="multiplayerLobby" class="multiplayer-lobby" hidden>
        <header class="multiplayer-lobby-header">
          <div>
            <span class="multiplayer-kicker">CÓDIGO DE INVITACIÓN</span>
            <strong id="multiplayerRoomCode" class="multiplayer-room-code"></strong>
          </div>
          <button id="copyRoomCode" type="button">COPIAR CÓDIGO</button>
        </header>
        <div class="multiplayer-lobby-controls">
          <label for="roomTrack">Circuito</label>
          <select id="roomTrack">${multiplayerTrackOptions}</select>
          <label class="toggle-row" for="roomBots">
            <input id="roomBots" type="checkbox">
            <span>Añadir bots a los espacios vacíos</span>
          </label>
        </div>
        <div class="multiplayer-lobby-heading">
          <h2>PILOTOS EN SALA</h2>
          <span id="roomPlayerCount"></span>
        </div>
        <div id="roomPlayers" class="room-player-grid"></div>
        <p id="roomBotSummary" class="note"></p>
        <div class="multiplayer-lobby-actions">
          <button id="leaveRoom">SALIR DE LA SALA</button>
          <button class="primary" id="startOnlineRace">INICIAR CARRERA</button>
        </div>
      </section>

      <p class="note multiplayer-disclaimer">
        La sincronización usa el servidor Node.js por WebSocket. La sala y su
        estado son temporales y viven en memoria del servidor.
      </p>
      <button class="back-btn" data-screen="home">← VOLVER</button>
    </div>
  `,

  quickRace: `
    <div class="screen content-screen quick-race-screen">
      <h1 class="section-title">🏁 CARRERA RÁPIDA</h1>
      <p class="section-subtitle">CONFIGURA TU SIGUIENTE DESPLIEGUE</p>

      <div class="game-panel quick-race-panel">
        <header class="quick-race-heading">
          <span class="progression-tag">CONFIGURACIÓN DE CARRERA</span>
          <h2>Parrilla de salida</h2>
        </header>

        <div class="quick-race-grid">
          <div class="quick-field">
            <label for="raceVehicle">Vehículo</label>
            <select id="raceVehicle">${vehicleOptions}</select>
          </div>

          <div class="quick-field">
            <label for="raceTrack">Circuito</label>
            <select id="raceTrack">${trackOptions}</select>
          </div>
          <div class="race-track-summary" id="raceTrackSummary"></div>

          <div class="quick-field">
            <label for="raceDifficulty">Dificultad</label>
            <select id="raceDifficulty">
              <option value="easy">Fácil</option>
              <option value="normal">Normal</option>
              <option value="hard">Difícil</option>
              <option value="expert">Experto</option>
            </select>
          </div>

          <div class="quick-field">
            <label for="raceRivals">Rivales</label>
            <select id="raceRivals">
              <option value="0">Sin rivales</option>
              <option value="1">1 rival</option>
              <option value="2">2 rivales</option>
              <option value="3" selected>3 rivales</option>
            </select>
          </div>

          <div class="quick-field">
            <label for="raceLaps">Vueltas</label>
            <select id="raceLaps">
              <option value="1">1 vuelta</option>
              <option value="3" selected>3 vueltas</option>
              <option value="5">5 vueltas</option>
            </select>
          </div>
        </div>

        <section class="simulation-config">
          <div class="simulation-config-heading">
            <h2>Motor de simulación</h2>
            <span>AJUSTES AVANZADOS</span>
          </div>
          <div class="quick-race-grid">
            <div class="quick-field">
              <label for="raceSimulationMode">Backend de física</label>
              <select id="raceSimulationMode">
                <option value="local">Local JavaScript</option>
                <option value="sequential">C++ secuencial (experimental)</option>
                <option value="openmp">C++ OpenMP (experimental)</option>
                <option value="mpi">C++ MPI / Docker (experimental)</option>
              </select>
            </div>

            <div class="quick-field">
              <label for="raceSimulationThreads">Hilos OpenMP</label>
              <select id="raceSimulationThreads">
                <option value="2">2 hilos</option>
                <option value="4" selected>4 hilos</option>
              </select>
            </div>

            <div class="quick-field">
              <label for="raceSimulationProcesses">Procesos MPI</label>
              <select id="raceSimulationProcesses">
                <option value="1">1 proceso</option>
                <option value="2">2 procesos</option>
                <option value="3" selected>3 procesos</option>
              </select>
            </div>
          </div>

          <p class="note simulation-note">
            C++ secuencial/OpenMP integran la posición del jugador; los
            controles, aceleración, dirección, rivales, obstáculos y
            colisiones siguen en JavaScript. MPI queda en sombra por su
            latencia. Si el backend falla, la carrera continúa con movimiento
            local.
          </p>
        </section>

        <p id="raceConfigurationSummary" class="race-configuration-summary"
          aria-live="polite"></p>
        <button class="primary quick-race-start" id="startRace" type="button">
          ▶ INICIAR CARRERA
        </button>
      </div>

      <button class="back-btn" data-screen="home">
        ← VOLVER
      </button>
    </div>
  `,

  championship: `
    <div class="screen content-screen">
      <h1 class="section-title">🏆 NEON CUP</h1>
      <p class="section-subtitle">TRES CIRCUITOS · UNA CLASIFICACIÓN</p>
      <div id="championshipContent"></div>
      <button class="back-btn" data-screen="home">← VOLVER</button>
    </div>
  `,

  garage: `
    <div class="screen content-screen">
      <h1 class="section-title">🚗 MI GARAJE</h1>
      <p>Seis modelos funcionales; el modelo seleccionado es el mismo que usa la carrera.</p>

      <div class="garage-layout">
        <div class="garage-showroom">
          <div id="garagePreview" aria-label="Vista 3D del vehículo"></div>
          <p class="note">Arrastra para girar · rueda del ratón para acercar</p>
          <div id="garageVehicleList" class="garage-vehicle-list"></div>
        </div>

        <div class="game-panel garage-controls">
          <label for="garageVehicle">Vehículo</label>
          <select id="garageVehicle">${vehicleOptions}</select>
          <div id="garageStats" class="garage-stats"></div>

          <h2>Personalización</h2>
          <label for="garageBodyColor">Carrocería</label>
          <select id="garageBodyColor"></select>
          <label for="garageNeonColor">Neón</label>
          <select id="garageNeonColor"></select>
          <label for="garageWheelStyle">Llantas</label>
          <select id="garageWheelStyle">
            <option value="turbine">Turbina</option>
            <option value="split">Radios dobles</option>
            <option value="disc">Disco</option>
          </select>
          <label for="garageLivery">Diseño</label>
          <select id="garageLivery">
            <option value="none">Sin diseño</option>
            <option value="racing-stripe">Franjas de competición</option>
            <option value="circuit-lines">Líneas laterales</option>
          </select>
          <label for="garageSpoiler">Alerón</label>
          <select id="garageSpoiler">
            <option value="factory">De fábrica</option>
            <option value="none">Sin alerón</option>
            <option value="small">Compacto</option>
            <option value="large">Competición</option>
          </select>

          <h2>Mejoras instaladas</h2>
          <p id="garageUpgrades" class="note"></p>
        </div>
      </div>

      <button class="back-btn" data-screen="home">← VOLVER</button>
    </div>
  `,

  tracks: `
    <div class="screen content-screen tracks-screen">
      <h1 class="section-title">🛣️ CIRCUITOS</h1>
      <p class="section-subtitle">CARTOGRAFÍA TÁCTICA · SELECCIONA UN TRAZADO</p>
      <div class="track-selector-layout">
        <div class="cards track-card-grid">${trackCards}</div>
        <aside class="track-inspector game-panel" data-track-inspector
          aria-live="polite"></aside>
      </div>

      <button class="back-btn" data-screen="home">← VOLVER</button>
    </div>
  `,

  economy: `
    <div class="screen content-screen economy-screen">
      <h1 class="section-title">🪙 NEON COINS</h1>
      <section class="wallet-summary" aria-label="Monedero Neon Coins">
        <div><span>Saldo actual</span><strong id="walletBalance">0 NC</strong></div>
        <div><span>Monedas ganadas</span><strong id="walletEarned">0 NC</strong></div>
        <div><span>Monedas gastadas</span><strong id="walletSpent">0 NC</strong></div>
      </section>
      <p id="walletRewardRules" class="note"></p>
      <div class="game-panel economy-store-panel">
        <label for="storeCategory">Categoría</label>
        <select id="storeCategory"></select>
        <div class="store-preview-layout">
          <div>
            <div id="storePreviewCanvas" aria-label="Vista previa 3D del artículo"></div>
            <p id="storePreviewDetail" class="note">Selecciona un artículo para previsualizarlo.</p>
          </div>
          <p id="storeMessage" class="store-message" aria-live="polite"></p>
        </div>
        <div id="storeGrid" class="store-grid"></div>
      </div>
      <div class="game-panel economy-history-panel">
        <h2>Historial de movimientos</h2>
        <ol id="walletHistory" class="wallet-history"></ol>
      </div>
      <p class="note">
        El monedero se guarda localmente en este navegador; no está protegido
        frente a modificaciones del almacenamiento del dispositivo.
      </p>
      <button class="back-btn" data-screen="home">← VOLVER</button>
    </div>
  `,

  challenges: `
    <div class="screen content-screen challenges-screen">
      <h1 class="section-title">🎯 DESAFÍOS</h1>
      <p class="section-subtitle">PROGRESO VINCULADO A TUS CARRERAS REALES</p>
      <div id="dailyMissionContent" class="challenge-content"></div>
      <div id="challengeContent" class="challenge-content"></div>
      <button class="back-btn" data-screen="home">← VOLVER</button>
    </div>
  `,

  stats: `
    <div class="screen content-screen">
      <h1 class="section-title">📊 PERFIL DEL PILOTO</h1>
      <p class="section-subtitle">EXPERIENCIA · ESTADÍSTICAS · RÉCORDS</p>
      <div id="playerProgressionContent"></div>
      <button class="back-btn" data-screen="home">← VOLVER</button>
    </div>
  `,

  laboratory: `
    <div class="screen content-screen">
      <h1 class="section-title">💻 LABORATORIO PARALELO</h1>
      <p>Prueba el motor C++ con estados de vehículos enviados desde el navegador.</p>

      <div class="game-panel parallel-lab">
        <div class="parallel-lab-heading">
          <strong>CONEXIÓN BACKEND</strong>
          <span id="parallelLabStatus" class="backend-connection" data-state="desconectado">
            DESCONECTADO
          </span>
        </div>

        <label for="parallelMode">Modo de prueba</label>
        <select id="parallelMode">
          <option value="local">Local JavaScript (carrera actual)</option>
          <option value="sequential">C++ secuencial</option>
          <option value="openmp">C++ OpenMP</option>
          <option value="mpi">C++ MPI / Docker</option>
        </select>

        <label for="parallelThreads">Hilos OpenMP</label>
        <select id="parallelThreads">
          <option value="2">2 hilos</option>
          <option value="4" selected>4 hilos</option>
        </select>

        <label for="parallelProcesses">Procesos MPI</label>
        <select id="parallelProcesses">
          <option value="1">1 proceso</option>
          <option value="2">2 procesos</option>
          <option value="3" selected>3 procesos (tres contenedores)</option>
        </select>

        <label for="parallelSteps">Pasos de la prueba (1–120)</label>
        <input id="parallelSteps" type="number" min="1" max="120" value="10">

        <p id="localModeMessage">
          La carrera permanece en modo local JavaScript. No se envían cálculos
          al backend desde la física principal.
        </p>
        <button class="primary" id="runParallelTest">
          ▶ ENVIAR ESTADO DE PRUEBA A C++
        </button>
        <div id="parallelResult" class="parallel-result" aria-live="polite">
          El resultado del motor aparecerá aquí.
        </div>
      </div>

      <button class="back-btn" data-screen="home">← VOLVER</button>
    </div>
  `,

  settings: `
    <div class="screen content-screen settings-screen">
      <h1 class="section-title">⚙ CONFIGURACIÓN</h1>

      <div class="game-panel settings-panel">
        <label for="masterVolume">Volumen general</label>
        <input type="range" id="masterVolume" min="0" max="100" value="70">

        <label for="musicVolume">Volumen de música</label>
        <input type="range" id="musicVolume" min="0" max="100" value="70">

        <label for="effectsVolume">Efectos de sonido</label>
        <input type="range" id="effectsVolume" min="0" max="100" value="80">

        <label for="engineVolume">Motor del vehículo</label>
        <input type="range" id="engineVolume" min="0" max="100" value="55">

        <label for="environmentVolume">Tráfico y ambiente</label>
        <input type="range" id="environmentVolume" min="0" max="100" value="38">

        <label for="muteAudio">
          <input type="checkbox" id="muteAudio"> Silenciar audio
        </label>
        <label for="shuffleMusic">
          <input type="checkbox" id="shuffleMusic">
          Reproducción aleatoria synthwave/neón
        </label>

        <label for="graphicsQuality">Calidad gráfica</label>
        <select id="graphicsQuality">
          <option value="low">Bajo</option>
          <option value="medium">Medio</option>
          <option value="high">Alto</option>
        </select>
        <p id="graphicsQualityDescription" class="note"></p>

        <p>Controles: W, A, S, D y flechas</p>
        <p>Turbo: Espacio</p>
        <p>Pausa: ESC</p>
        <p>La simulación de carrera utiliza actualmente el modo local JavaScript.</p>
        <button class="back-btn" data-screen="home" type="button">← VOLVER</button>
      </div>
    </div>
  `,

  about: `
    <div class="screen content-screen">
      <h1 class="section-title">ⓘ ACERCA DE NEON RUSH</h1>

      <div class="game-panel">
        <p>Videojuego de carreras arcade 3D.</p>
        <p>Proyecto de TEL420 - Sistemas Paralelos.</p>
        <p>Universidad Autónoma Juan Misael Saracho.</p>
        <p>Desarrollado con Three.js, C++, OpenMP y OpenMPI.</p>
        <p class="note">
          El motor C++ puede probarse desde el laboratorio paralelo. La carrera
          principal continúa utilizando física local JavaScript.
        </p>
      </div>

      <button class="back-btn" data-back>← VOLVER</button>
    </div>
  `,

  race: `
    <div class="race-screen">
      <div id="collisionFlash"></div>
      <section id="onlineRaceHud" class="online-race-hud" hidden
        aria-label="Posiciones de los corredores" aria-live="polite"></section>
      <div class="race-hud">
        <div class="hud-item">
          <span>NEON RUSH</span>
          <strong>FÍSICA LOCAL JS</strong>
          <small id="raceBackendStatus" class="backend-connection" data-state="desconectado">
            BACKEND DESCONECTADO
          </small>
          <small id="raceBackendMetrics" class="race-backend-metrics"></small>
        </div>

        <div class="hud-item">
          <span>VELOCIDAD</span>
          <strong><span id="speedValue">0</span> km/h</strong>
        </div>
      </div>

      
      <div class="lap-counter">
        <div class="mission-copy">
          <span class="mission-kicker">OBJETIVO DE CARRERA</span>
          <strong>Completa las vueltas</strong>
        </div>
        <div class="mission-progress">
          <span>VUELTA <b id="lapValue">1/3</b></span>
          <div class="mission-progress-track" id="lapProgress"
            role="progressbar"
            aria-label="Progreso de carrera" aria-valuemin="0"
            aria-valuemax="100" aria-valuenow="0">
            <i></i>
          </div>
        </div>
      </div>

      <div class="race-extra-hud">
        <div class="race-timer">
          ⏱ TIEMPO: <span id="raceTime">00:00</span>
        </div>

        <div class="nitro-panel">
          <span>⚡ NITRO</span>
          <div class="nitro-bar">
            <div id="nitroFill"></div>
          </div>
        </div>
      </div>

      <button class="race-reset" id="resetRace">
        ↻ REINICIAR
      </button>

      <div class="race-controls">
        W / ↑ Acelerar · S / ↓ Frenar o retroceder
        <br>
        A / ← Girar izquierda · D / → Girar derecha
      </div>

      <button class="race-exit" id="exitRace">
        ← VOLVER AL MENÚ
      </button>
    </div>
  `,
};

// Keep obsolete screens out of the runtime navigation map. Their former
// destinations are normalized in main.js to the approved menu, study entry,
// or current practical route picker.
delete screens.home;
delete screens.educationModes;
delete screens.educationSchool;
delete screens.routes;
