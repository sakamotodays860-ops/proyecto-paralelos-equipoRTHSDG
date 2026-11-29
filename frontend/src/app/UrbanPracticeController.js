import { UrbanDrivingView } from '../components/UrbanDrivingView.js';
import { actionForCode } from '../simulator/driving/DrivingControls.js';
import { createVehicleState, speedKmh, stepVehicle } from '../simulator/driving/UrbanVehicleModel.js';
import { DrivingSession } from '../simulator/core/DrivingSession.js';
import { TECHNICAL_SCENARIO, TECHNICAL_SCENARIO_WITH_TRAFFIC, TECHNICAL_INTERSECTION_LEFT,
  TECHNICAL_INTERSECTION_RIGHT, TECHNICAL_ROUNDABOUT } from '../simulator/world/TechnicalTestScenario.js';
import { measureOpenRouteProgress } from '../simulator/navigation/RouteProgress.js';
import { measurePolylineRouteProgress } from '../simulator/navigation/RouteProgress.js';
import { getRouteGuidance } from '../simulator/navigation/RouteGuidance.js';
import { findSafeRouteRecoveryPoint } from '../simulator/navigation/RecoveryPlanner.js';
import { pointInFootprint } from '../simulator/world/BuildingGenerator.js';
import { DrivingRuleEngine } from '../simulator/education/DrivingRuleEngine.js';
import { GeographicEducationObserver } from '../simulator/education/GeographicEducationObserver.js';
import { TECHNICAL_PARKING_SCENARIO, TECHNICAL_PARALLEL_PARKING_SCENARIO,
  TECHNICAL_REVERSE_PARKING_SCENARIO, TECHNICAL_CONE_PARKING_SCENARIOS } from '../simulator/world/ParkingTrainingScenario.js';
import { TECHNICAL_CONE_SLALOM, TECHNICAL_CONE_PRECISION } from '../simulator/world/ConeCourseScenarios.js';
import { ConePractice, crossedGate } from '../simulator/education/ConePractice.js';
import { AmbientAudioController, TrafficAudioController, VehicleAudioController } from '../simulator/audio/DrivingAudioControllers.js';

const toggles = new Set(['signalLeft', 'signalRight', 'hazards', 'headlights', 'camera', 'reverse', 'drive', 'parkingBrake']);
const instructorPriority = (type) => ({
  'traffic-signal-violation': 100, 'stop-sign-omitted': 100, 'yield-failure': 100,
  'pedestrian-risk': 100, collision: 95, 'vehicle-off-route-blocked': 95,
  'unsafe-intersection-entry': 85, 'parking-collision': 85,
  'traffic-signal-state-observed': 70, 'intersection-approaching': 65, 'roundabout-approaching': 65,
  'turn-indicator-missing': 65, 'turn-indicator-wrong': 65,
  'stop-sign-stopped': 35, 'yield-clear': 30, 'yield-completed': 35,
  'turn-completed': 30, 'vehicle-recovered': 50
}[type] ?? 45);
function technicalScenarioForMode(mode) {
  return ({ conflict: TECHNICAL_SCENARIO_WITH_TRAFFIC, 'turn-left': TECHNICAL_INTERSECTION_LEFT,
    'turn-right': TECHNICAL_INTERSECTION_RIGHT, roundabout: TECHNICAL_ROUNDABOUT,
    parking: TECHNICAL_PARKING_SCENARIO, 'parking-parallel': TECHNICAL_PARALLEL_PARKING_SCENARIO,
    'parking-reverse': TECHNICAL_REVERSE_PARKING_SCENARIO,
    'cone-parking-battery': TECHNICAL_CONE_PARKING_SCENARIOS[0], 'cone-parking-parallel': TECHNICAL_CONE_PARKING_SCENARIOS[1],
    'cone-parking-reverse': TECHNICAL_CONE_PARKING_SCENARIOS[2], 'cone-slalom': TECHNICAL_CONE_SLALOM,
    'cone-precision': TECHNICAL_CONE_PRECISION })[mode] ?? TECHNICAL_SCENARIO;
}

export class UrbanPracticeController {
  constructor(root, { onExit, onResult, trainingContext = null, trainingContextForExercise = null, playHorn = () => {}, audioManager = null, scenario = TECHNICAL_SCENARIO, viewFactory = (host, selectedScenario) => new UrbanDrivingView(host, selectedScenario), collisionTest = null, routeId = null } = {}) {
    this.canSelectExercise = scenario === TECHNICAL_SCENARIO;
    this.modeSelector = this.canSelectExercise ? root.querySelector('[data-training-traffic-mode]') : null;
    if (this.canSelectExercise) scenario = technicalScenarioForMode(this.modeSelector?.value);
    this.root = root; this.onExit = onExit; this.onResult = onResult; this.trainingContextForExercise = trainingContextForExercise; this.hasFixedTrainingContext = Boolean(trainingContext); this.trainingContext = trainingContext ?? trainingContextForExercise?.(this.modeSelector?.value) ?? null; this.resultReported = false; this.exitRequested = false; this.playHorn = playHorn; this.audioManager = audioManager; this.scenario = scenario; this.routeId = routeId;
    this.conePractice = scenario.coneChallenge ? new ConePractice({ ...scenario.coneChallenge }) : null;
    this.coneStartedAt = 0;
    if (this.conePractice) {
      const restart = root.querySelector('[data-session-command="restart"]'); if (restart) restart.hidden = true;
      const finish = root.querySelector('[data-session-command="finish"]'); if (finish) finish.hidden = true;
      const hud = document.createElement('aside'); hud.className = 'cone-practice-hud'; hud.dataset.coneHud = '';
      hud.setAttribute('role', 'status'); root.append(hud);
    }
    this.geographic = Boolean(routeId);
    this.educationalAids = root.querySelector('[data-educational-aids]');
    this.performanceDiagnosticsToggle = this.geographic ? root.querySelector('[data-performance-diagnostics]') : null;
    this.educationalAidsEnabled = this.geographic && this.educationalAids ? this.educationalAids.checked : true;
    this.root.dataset.educationalAidsActive = String(this.educationalAidsEnabled);
    this.distanceTravelledM = 0;
    this.roadBlockedSteps = 0; this.recoveryAvailable = false; this.recoveryPoint = null;
    if (this.geographic) {
      this.root.dataset.geographicArrival = 'partial';
      this.root.dataset.geographicDistanceM = '0';
      this.root.dataset.geographicObservationCount = '0';
      delete this.root.dataset.geographicLastObservation;
    }
    this.geoTurnObserver = this.geographic ? new GeographicEducationObserver({ routeId }) : null;
    this.collisionTest = collisionTest; this.viewFactory = viewFactory; this.state = createVehicleState(scenario.start);
    this.root.dataset.vehicleX = this.state.x.toFixed(3); this.root.dataset.vehicleZ = this.state.z.toFixed(3);
    this.root.dataset.vehicleHeading = this.state.heading.toFixed(3);
    this.testSimulationMode = Boolean(import.meta.env?.DEV) && new URLSearchParams(window.location.search).get('testSimulation') === 'fixed';
    this.root.dataset.simulationMode = this.testSimulationMode ? 'test-fixed-step' : 'realtime';
    if (this.testSimulationMode) {
      this.root.dataset.vehicleSpeedMps = this.state.speedMps.toFixed(4);
      this.root.dataset.simulationStepCount = '0'; this.root.dataset.simulationTimeSeconds = '0';
      this.root.dataset.maxFrameDeltaSeconds = '0'; this.root.dataset.educationTrace = '[]';
      this.root.advanceSimulationForTest = (steps) => this.advanceSimulationForTest(steps);
    }
    const startSessionButton = root.querySelector('[data-start-session]');
    if (startSessionButton) startSessionButton.disabled = false;
    this.input = {}; this.session = new DrivingSession({ scenarioId: scenario.id, routeId });
    this.ruleEngine = this.createRuleEngine(scenario, this.session.id);
    this.instructorOverride = null; this.raf = null; this.last = 0; this.lastRenderedAt = 0; this.accumulator = 0; this.alive = true;
    this.simulationStepCount = 0; this.maxFrameDeltaSeconds = 0; this.educationTrace = [];
    this.view = viewFactory(root.querySelector('[data-urban-world]'), scenario);
    this.vehicleAudio = audioManager ? new VehicleAudioController(audioManager) : null;
    this.trafficAudio = audioManager ? new TrafficAudioController(audioManager) : null;
    this.ambientAudio = audioManager ? new AmbientAudioController(audioManager) : null;
    this.audioDiagnosticsElapsed = 0;
    this.wasAudioCollision = false;
    if (import.meta.env?.DEV) {
      root.dataset.audioSupported = String(Boolean(globalThis.AudioContext || globalThis.webkitAudioContext));
      root.dataset.audioState = 'locked'; root.getAudioDiagnostics = () => audioManager?.getDiagnostics?.() ?? null;
    }
    const parkingReadout = this.root.querySelector('[data-parking-readout]');
    if (parkingReadout) parkingReadout.hidden = !scenario.parkingLayout;
    this.parkingGuidance = scenario.parkingLayout ? 'Acércate al área y reduce la velocidad antes de maniobrar.' : null;
    if (scenario.parkingLayout) {
      this.root.dataset.parkingMode = scenario.parkingLayout.mode;
      this.root.dataset.parkingReverseEntry = 'false';
      const label = this.root.querySelector('[data-parking-mode-label]');
      if (label) label.textContent = scenario.parkingLayout.label;
    }
    this.onKeyDown = (event) => { const action = actionForCode(event.code); if (!action || this.session.status !== 'driving') return;
      if (event.target?.closest?.('textarea, select, [contenteditable="true"], input:not([type="checkbox"]):not([type="radio"])')) return;
      if (event.target?.closest?.('[data-minimap-action]')) return;
      if (event.code === 'Space' && event.target?.closest?.('input[type="checkbox"], input[type="radio"]')) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
      if (event.repeat) return;
      if (this.conePractice && this.root.querySelector('[data-cone-result]')) { event.preventDefault(); return; }
      if (action === 'horn') { this.session.record('control-used', { action, code: event.code }); if (this.vehicleAudio?.active) this.vehicleAudio.horn(true); else void this.activateAudio().then((ready) => { if (ready) this.vehicleAudio?.horn(true); }); return; }
      this.session.record('control-used', { action, code: event.code });
      if (toggles.has(action)) {
        this.toggle(action);
        if (action === 'camera' && this.alive) this.view.render(this.state);
      } else this.input[action] = true;
      this.updateHud(); };
    this.onKeyUp = (event) => { const action = actionForCode(event.code); if (action === 'horn') { this.vehicleAudio?.horn(false); return; } if (action && !toggles.has(action)) this.input[action] = false; };
    this.onWindowBlur = () => { this.vehicleAudio?.horn(false); this.input = {}; };
    this.onVisibilityChange = () => { if (document.visibilityState === 'hidden') this.onWindowBlur(); };
    window.addEventListener('keydown', this.onKeyDown); window.addEventListener('keyup', this.onKeyUp);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.onClick = (event) => { if (event.target.closest('[data-audio-activate]')) { void this.activateAudio(); return; }
      const coneAction = event.target.closest('[data-cone-action]')?.dataset.coneAction;
      if (coneAction === 'retry') { this.retryConeAttempt(); return; }
      if (coneAction === 'repeat') { this.repeatConeTest(); return; }
      if (coneAction === 'school') { this.onExit?.('exit'); return; }
      const minimapButton = event.target.closest('[data-minimap-action]');
      const minimapAction = minimapButton?.dataset.minimapAction;
      if (minimapAction === 'mode') { this.view.toggleMinimapMode?.(); minimapButton.blur(); return; }
      if (minimapAction === 'expand') { this.view.toggleMinimapExpanded?.(); minimapButton.blur(); return; }
      if (event.target.closest('[data-start-session]')) { this.command('start'); return; }
      const button = event.target.closest('[data-drive-action]'); if (button) { this.toggle(button.dataset.driveAction); return; }
      const command = event.target.closest('[data-session-command]')?.dataset.sessionCommand; if (command) this.command(command); };
    root.addEventListener('click', this.onClick);
    this.onModeChange = () => {
      this.selectExercise(this.modeSelector.value);
      if (!this.hasFixedTrainingContext) this.trainingContext = this.trainingContextForExercise?.(this.modeSelector.value) ?? null;
    };
    this.modeSelector?.addEventListener('change', this.onModeChange);
    this.onEducationalAidsChange = () => {
      this.educationalAidsEnabled = this.educationalAids.checked;
      this.root.dataset.educationalAidsActive = String(this.educationalAidsEnabled);
      this.instructorOverride = null;
      const instructor = this.root.querySelector('[data-instructor]');
      if (instructor && !this.educationalAidsEnabled) instructor.textContent = 'Conducción libre; las ayudas educativas están desactivadas.';
      this.updateHud();
    };
    this.educationalAids?.addEventListener('change', this.onEducationalAidsChange);
    this.onPerformanceDiagnosticsChange = () => this.view.setPerformanceDiagnosticsEnabled?.(this.performanceDiagnosticsToggle.checked);
    this.performanceDiagnosticsToggle?.addEventListener('change', this.onPerformanceDiagnosticsChange);
    this.view.setPerformanceDiagnosticsEnabled?.(Boolean(this.performanceDiagnosticsToggle?.checked));
    this.onPointerDown = (event) => { const action = event.target.closest('[data-drive-hold]')?.dataset.driveHold; if (action && this.session.status === 'driving') { event.preventDefault(); this.input[action] = true; if (action === 'horn') void this.activateAudio().then((ready) => { if (ready) this.vehicleAudio?.horn(true); }); } };
    this.onPointerUp = (event) => { const action = event.target.closest('[data-drive-hold]')?.dataset.driveHold; if (action) this.input[action] = false; if (action === 'horn' || this.input.horn) { this.input.horn = false; this.vehicleAudio?.horn(false); } };
    root.addEventListener('pointerdown', this.onPointerDown); window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('blur', this.onWindowBlur);
    this.updateHud(); this.view.render(this.state);
  }
  createRuleEngine(scenario, sessionId) {
    return new DrivingRuleEngine({ sessionId, stopSigns: scenario.stopSigns ?? [], yieldSigns: scenario.yieldSigns ?? [],
      intersections: scenario.maneuverIntersections ?? [], roundabouts: scenario.roundabout ? [scenario.roundabout] : [],
      maneuverCriteria: scenario.maneuverCriteria ?? {}, parking: scenario.parkingLayout ?? null });
  }
  async activateAudio() {
    if (!this.vehicleAudio) return false;
    const ready = await this.vehicleAudio.activate();
    // A browser may resolve AudioContext.resume() after the route was already
    // unmounted. Do not restart shared audio from a disposed driving session.
    if (!this.alive) { this.vehicleAudio.pause(); return false; }
    if (ready) {
      this.trafficAudio?.setActive(this.geographic);
      if (this.geographic) this.ambientAudio?.start(this.routeId);
      if (import.meta.env?.DEV) this.root.dataset.audioState = 'active';
      const status = this.root.querySelector('[data-audio-status]'); if (status) status.textContent = 'Sonido activo';
    } else {
      if (import.meta.env?.DEV) this.root.dataset.audioState = 'blocked-or-unsupported';
      const status = this.root.querySelector('[data-audio-status]'); if (status) status.textContent = 'Audio bloqueado; pulsa Activar sonido.';
    }
    return ready;
  }
  pauseAudio() {
    this.vehicleAudio?.pause(); this.trafficAudio?.setActive(false); this.ambientAudio?.stop();
    if (import.meta.env?.DEV && this.root.isConnected) this.root.dataset.audioState = 'paused';
    const status = this.root.querySelector('[data-audio-status]'); if (status) status.textContent = 'Sonido en pausa';
  }
  selectExercise(mode) {
    if (!this.canSelectExercise || !this.modeSelector) return;
    const nextScenario = technicalScenarioForMode(mode);
    if (nextScenario === this.scenario) return;
    cancelAnimationFrame(this.raf);
    this.view.destroy(); this.ruleEngine.dispose();
    this.scenario = nextScenario;
    this.conePractice = nextScenario.coneChallenge ? new ConePractice({ ...nextScenario.coneChallenge }) : null;
    this.coneStartedAt = 0;
    const restartButton = this.root.querySelector('[data-session-command="restart"]');
    const finishButton = this.root.querySelector('[data-session-command="finish"]');
    if (restartButton) restartButton.hidden = Boolean(this.conePractice);
    if (finishButton) finishButton.hidden = Boolean(this.conePractice);
    this.root.querySelector('[data-cone-hud]')?.remove();
    if (this.conePractice) { const hud = document.createElement('aside'); hud.className = 'cone-practice-hud'; hud.dataset.coneHud = ''; hud.setAttribute('role', 'status'); this.root.append(hud); }
    this.state = createVehicleState(nextScenario.start); this.input = {};
    this.simulationStepCount = 0; this.maxFrameDeltaSeconds = 0; this.educationTrace = [];
    if (this.testSimulationMode) {
      this.root.dataset.simulationStepCount = '0'; this.root.dataset.simulationTimeSeconds = '0';
      this.root.dataset.maxFrameDeltaSeconds = '0'; this.root.dataset.educationTrace = '[]';
      this.root.dataset.vehicleSpeedMps = this.state.speedMps.toFixed(4);
    }
    this.session = new DrivingSession({ scenarioId: nextScenario.id, routeId: this.routeId });
    this.ruleEngine = this.createRuleEngine(nextScenario, this.session.id);
    this.instructorOverride = null; this.accumulator = 0; this.cancelled = false;
    this.view = this.viewFactory(this.root.querySelector('[data-urban-world]'), nextScenario);
    this.root.dataset.vehicleX = this.state.x.toFixed(3); this.root.dataset.vehicleZ = this.state.z.toFixed(3);
    this.root.dataset.vehicleHeading = this.state.heading.toFixed(3);
    if (this.testSimulationMode) this.root.dataset.vehicleSpeedMps = this.state.speedMps.toFixed(4);
    delete this.root.dataset.lastEducationEvent; delete this.root.dataset.lastManeuverEvent;
    delete this.root.dataset.lastManeuverDirection; delete this.root.dataset.evaluationScore;
    delete this.root.dataset.parkingStatus; delete this.root.dataset.parkingCollisions;
    this.parkingGuidance = nextScenario.parkingLayout ? 'Acércate al área y reduce la velocidad antes de maniobrar.' : null;
    const readout = this.root.querySelector('[data-parking-readout]');
    if (readout) readout.hidden = !nextScenario.parkingLayout;
    if (nextScenario.parkingLayout) {
      this.root.dataset.parkingMode = nextScenario.parkingLayout.mode;
      this.root.dataset.parkingReverseEntry = 'false';
      const label = this.root.querySelector('[data-parking-mode-label]');
      if (label) label.textContent = nextScenario.parkingLayout.label;
    } else {
      delete this.root.dataset.parkingMode; delete this.root.dataset.parkingReverseEntry;
    }
    const summary = this.root.querySelector('[data-evaluation-summary]');
    if (summary) summary.hidden = true;
    this.wasColliding = false; this.wasTurning = false; this.playerTrafficStatus = null;
    this.view.render(this.state); this.updateHud();
  }
  toggle(action) {
    if (action === 'steerLeft' || action === 'steerRight' || action === 'accelerate' || action === 'brake') { this.input[action] = true; return; }
    if (action === 'reverse' || action === 'drive') {
      if (Math.abs(this.state.speedMps) > 0.03) {
        this.queueInstructorMessage('Detén completamente el vehículo antes de seleccionar D o R.', 85, 2500);
        this.session.record('gear-change-denied', { attemptedGear: action === 'reverse' ? 'R' : 'D', speedMps: this.state.speedMps, source: 'driver-input' });
        this.updateHud();
        return;
      }
      this.state.gear = action === 'reverse' ? 'R' : 'D';
      this.state.reverseHoldSeconds = 0; this.state.reverseFromBrake = false;
      this.session.record('gear-selected', { gear: this.state.gear, source: 'driver-input' });
      this.updateHud();
      return;
    }
    if (action === 'parkingBrake') { this.input.parkingBrake = !this.input.parkingBrake; this.updateHud(); return; }
    if (action === 'signalLeft') this.state.signal = this.state.signal === 'left' ? 'off' : 'left';
    if (action === 'signalRight') this.state.signal = this.state.signal === 'right' ? 'off' : 'right';
    if (action === 'signalLeft' || action === 'signalRight') this.session.record('signal-changed', { signal: this.state.signal });
    if (action === 'hazards') this.state.hazards = !this.state.hazards;
    if (action === 'headlights') this.state.headlights = !this.state.headlights;
    if (action === 'camera') this.state.camera = this.state.camera === 'third-person' ? 'first-person' : 'third-person';
    if (action === 'horn') this.playHorn(); this.updateHud();
  }
  command(command) {
    if (command === 'exit') {
      if (this.session.status === 'driving' || this.session.status === 'paused') {
        if (!globalThis.confirm('La sesión sigue activa. ¿Quieres abandonarla y volver al menú?')) return;
        this.exitRequested = true;
        this.command('abandon');
      } else if (this.session.status === 'completed') {
        this.pauseAudio();
        this.onExit?.('exit');
      } else {
        this.pauseAudio();
        this.onExit?.('exit');
      }
      return;
    }
    if (this.conePractice && ['restart', 'finish'].includes(command)) {
      this.queueInstructorMessage('Usa las opciones de la prueba para reintentar o regresar a la Escuela.', 85, 3000); return;
    }
    if (command === 'start' && this.session.start()) { if (this.conePractice && !this.coneStartedAt) this.coneStartedAt = performance.now(); void this.activateAudio(); this.view.setPerformanceDiagnosticsDriving?.(true); this.last = performance.now(); this.lastRenderedAt = 0; this.updateHud(); if (!this.testSimulationMode) this.raf = requestAnimationFrame(this.loop); }
    else if (command === 'pause' && this.session.pause()) { this.pauseAudio(); this.view.setPerformanceDiagnosticsDriving?.(false); cancelAnimationFrame(this.raf); this.input = {}; }
    else if (command === 'resume' && this.session.resume()) { void this.activateAudio(); this.view.setPerformanceDiagnosticsDriving?.(true); this.last = performance.now(); this.lastRenderedAt = 0; if (!this.testSimulationMode) this.raf = requestAnimationFrame(this.loop); }
    else if (command === 'recover' && this.geographic && this.recoveryAvailable && this.session.status === 'driving') {
      const point = this.recoveryPoint;
      const probe = point && { ...this.state, ...point, speedMps: 0, gear: 'D', collision: false };
      if (point && !this.collisionTest?.(probe) && this.view.isRecoveryPositionClear?.(point) !== false) {
        this.state = { ...this.state, ...point, speedMps: 0, gear: 'D', steering: 0, collision: false };
        this.input = {}; this.recoveryAvailable = false; this.recoveryPoint = null; this.roadBlockedSteps = 0;
        this.root.dataset.recoveryAvailable = 'false';
        this.recordRuleEvent({ type: 'vehicle-recovered', id: `vehicle-recovered:${this.session.id}:${this.session.events.length}`, data: {
          source: 'user-requested-route-assistance', verified: false, routeDistanceM: point.routeDistanceM
        } });
        this.view.render(this.state);
      } else {
        this.recoveryAvailable = false; this.recoveryPoint = null; this.root.dataset.recoveryAvailable = 'false';
        this.queueInstructorMessage('No hay un punto seguro disponible ahora. Espera a que se despeje el tramo.', 85, 4000);
      }
    }
    else if (command === 'restart') {
      this.pauseAudio(); this.view.setPerformanceDiagnosticsDriving?.(false); cancelAnimationFrame(this.raf); this.state = createVehicleState(this.scenario.start); this.input = {};
      this.resultReported = false;
      this.session.reset(); this.accumulator = 0; this.cancelled = false;
      this.simulationStepCount = 0; this.maxFrameDeltaSeconds = 0; this.educationTrace = [];
      if (this.testSimulationMode) {
        this.root.dataset.simulationStepCount = '0'; this.root.dataset.simulationTimeSeconds = '0';
        this.root.dataset.maxFrameDeltaSeconds = '0'; this.root.dataset.educationTrace = '[]';
        this.root.dataset.vehicleSpeedMps = this.state.speedMps.toFixed(4);
      }
      this.ruleEngine.reset(this.session.id); this.instructorOverride = null;
      this.distanceTravelledM = 0; this.geoTurnObserver?.reset();
      this.root.dataset.geographicArrival = 'partial';
      this.root.dataset.geographicDistanceM = '0';
      this.root.dataset.geographicObservationCount = '0';
      delete this.root.dataset.geographicLastObservation;
      this.roadBlockedSteps = 0; this.recoveryAvailable = false; this.recoveryPoint = null;
      this.root.dataset.recoveryAvailable = 'false';
      this.root.dataset.vehicleX = this.state.x.toFixed(3); this.root.dataset.vehicleZ = this.state.z.toFixed(3);
      this.root.dataset.vehicleHeading = this.state.heading.toFixed(3);
      if (this.testSimulationMode) this.root.dataset.vehicleSpeedMps = this.state.speedMps.toFixed(4);
      delete this.root.dataset.lastEducationEvent; delete this.root.dataset.lastManeuverEvent;
      delete this.root.dataset.lastManeuverDirection; delete this.root.dataset.evaluationScore;
      delete this.root.dataset.roundaboutEntry;
      delete this.root.dataset.parkingStatus; delete this.root.dataset.parkingCollisions;
      delete this.root.dataset.parkingReverseEntry;
      if (this.scenario.parkingLayout) this.root.dataset.parkingReverseEntry = 'false';
      this.parkingGuidance = this.scenario.parkingLayout ? 'Acércate al área y reduce la velocidad antes de maniobrar.' : null;
      const parkingStatus = this.root.querySelector('[data-parking-status]');
      if (parkingStatus && this.scenario.parkingLayout) parkingStatus.textContent = this.parkingGuidance;
      const evaluationPanel = this.root.querySelector('[data-evaluation-summary]');
      if (evaluationPanel) evaluationPanel.hidden = true;
      const geographicSummary = this.root.querySelector('[data-geographic-session-summary]');
      if (geographicSummary) { geographicSummary.hidden = true; geographicSummary.replaceChildren(); }
      const arrivalPanel = this.root.querySelector('[data-route-finish]');
      if (arrivalPanel) arrivalPanel.hidden = true;
      this.wasColliding = false; this.wasTurning = false; this.playerTrafficStatus = null;
      this.view.resetPlayerTrafficRules?.(); this.view.resetSimulation?.(); this.view.render(this.state);
      const resetTraffic = this.view.getYieldTrafficSnapshot?.() ?? [];
      if (resetTraffic[0]) this.root.dataset.trainingTrafficX = Number(resetTraffic[0].x).toFixed(2);
    }
    else if (command === 'finish' && this.session.status === 'completed') { this.pauseAudio(); this.onExit?.('completed'); }
    else if (command === 'finish' && this.session.finish('manual')) {
      this.pauseAudio();
      this.view.setPerformanceDiagnosticsDriving?.(false);
      const parkingResult = this.ruleEngine.finalizeParking(this.state, this.input.parkingBrake);
      if (parkingResult) this.recordRuleEvent(parkingResult);
      const event = { type: 'session-finished', id: `session-finished:${this.session.id}`, data: { reason: 'manual', verified: false } };
      this.recordRuleEvent(event); this.showEvaluation();
    }
    else if (command === 'abandon' && this.session.abandon()) {
      this.pauseAudio();
      const summary = this.ruleEngine.evaluation.getSummary(); if (this.conePractice) summary.conePractice = this.conePractice.snapshot();
      this.onResult?.(this.trainingContext, summary, 'abandoned');
      this.resultReported = true;
      const exitReason = this.exitRequested ? 'exit' : 'abandoned';
      this.exitRequested = false;
      if (exitReason === 'exit') this.onExit?.(exitReason);
    }
    this.updateHud();
  }
  advanceSimulationForTest(requestedSteps = 1) {
    if (!this.testSimulationMode || this.session.status !== 'driving') return 0;
    const totalSteps = Math.max(0, Math.min(10_000, Math.floor(Number(requestedSteps) || 0)));
    let advanced = 0;
    while (advanced < totalSteps && this.session.status === 'driving') {
      const batch = Math.min(6, totalSteps - advanced);
      this.loop(this.last + batch / 60 * 1000);
      advanced += batch;
    }
    return advanced;
  }
  loop = (now) => {
    if (!this.alive || this.session.status !== 'driving') return;
    // Keep fixed 60 Hz physics while recovering short rendering stalls. The old 50 ms
    // clamp discarded simulation time on every slow frame and made held controls flaky.
    const rawDelta = Math.max(0, (now - this.last) / 1000);
    if (this.testSimulationMode) {
      this.maxFrameDeltaSeconds = Math.max(this.maxFrameDeltaSeconds, rawDelta);
      this.root.dataset.maxFrameDeltaSeconds = this.maxFrameDeltaSeconds.toFixed(4);
    }
    this.accumulator += Math.min(0.1, rawDelta); this.last = now;
    while (this.accumulator >= 1 / 60) {
      this.simulationStepCount += 1;
      if (this.testSimulationMode) {
        this.root.dataset.simulationStepCount = String(this.simulationStepCount);
        this.root.dataset.simulationTimeSeconds = (this.simulationStepCount / 60).toFixed(3);
      }
      const previousState = { ...this.state };
      const beforeSpeed = Math.abs(this.state.speedMps), beforeHeading = this.state.heading;
      const previousPosition = { x: this.state.x, z: this.state.z };
      stepVehicle(this.state, this.input, 1 / 60, this.scenario.bounds);
      const speedZone = this.conePractice?.speedZone;
      if (speedZone && this.state.z <= speedZone.maxZ && this.state.z >= speedZone.minZ && Math.abs(this.state.speedMps) > speedZone.maxSpeedMps) {
        this.handleConeViolation('speed-zone'); this.view.render(this.state); this.accumulator -= 1 / 60;
        if (this.session.status !== 'driving') break;
      }
      if (this.conePractice && Math.abs(this.state.x) > this.scenario.roadWidthM / 2 - 0.45) {
        this.state.x = previousPosition.x; this.state.z = previousPosition.z; this.state.heading = previousState.heading; this.state.speedMps = 0;
        this.handleConeViolation('course-boundary'); this.view.render(this.state); this.accumulator -= 1 / 60;
        if (this.session.status !== 'driving') break;
      }
      this.view.updateSimulation?.(1 / 60);
      const trafficSnapshot = this.view.getYieldTrafficSnapshot?.() ?? [];
      if (trafficSnapshot[0]) this.root.dataset.trainingTrafficX = Number(trafficSnapshot[0].x).toFixed(2);
      const parkingContacts = this.view.getParkingCollisionContacts?.(this.state) ?? [];
      if (parkingContacts.length) {
        this.state.x = previousPosition.x; this.state.z = previousPosition.z;
        this.state.heading = previousState.heading; this.state.speedMps = 0;
      }
      if (parkingContacts.some(({ type }) => type === 'cone') && this.conePractice?.status === 'running') {
        this.handleConeContact(parkingContacts.filter(({ type }) => type === 'cone').map(({ id }) => id));
        this.view.render(this.state); this.accumulator -= 1 / 60;
        if (this.session.status !== 'driving') break;
      }
      this.updateConeGates(previousState, this.state);
      const hitScenarioBounds = Boolean(this.state.collision);
      const hitRoadOrBuilding = !hitScenarioBounds && Boolean(this.collisionTest?.(this.state));
      const rejectedByWorld = hitScenarioBounds || hitRoadOrBuilding;
      if (rejectedByWorld) {
        this.state.x = previousPosition.x; this.state.z = previousPosition.z;
        this.state.heading = previousState.heading; this.state.speedMps = 0;
        // A rejected step at the geographic road boundary is not a vehicle
        // collision. Keep it out of collision scoring and surface assistance.
        this.state.collision = hitScenarioBounds;
        this.handleBlockedDrivingStep(Boolean(this.input.accelerate && !this.input.brake && !this.input.parkingBrake));
      } else if (this.geographic && (Math.hypot(this.state.x - previousPosition.x, this.state.z - previousPosition.z) > 0.02)) {
        this.roadBlockedSteps = 0; this.recoveryAvailable = false; this.recoveryPoint = null;
        this.root.dataset.recoveryAvailable = 'false';
      }
      this.root.dataset.vehicleX = this.state.x.toFixed(3); this.root.dataset.vehicleZ = this.state.z.toFixed(3);
      this.root.dataset.vehicleHeading = this.state.heading.toFixed(3);
      if (this.testSimulationMode) this.root.dataset.vehicleSpeedMps = this.state.speedMps.toFixed(4);
      const trafficRules = this.view.updatePlayerTrafficRules?.(previousState, this.state);
      const ruleResult = this.ruleEngine.update({ previous: previousState, current: this.state, deltaSeconds: 1 / 60,
        speedContext: this.scenario.speedContext ?? {}, events: trafficRules?.events ?? [],
        trafficSnapshot, indicator: this.state.signal, parkingBrake: this.input.parkingBrake,
        collisionContacts: parkingContacts });
      const touching = Boolean(this.state.collision || parkingContacts.length);
      if (touching && !this.wasAudioCollision) this.vehicleAudio?.collision(`contact:${this.session.id}:${this.simulationStepCount}`);
      this.wasAudioCollision = touching;
      this.vehicleAudio?.update({ state: this.state, input: this.input, deltaSeconds: 1 / 60,
        blinkTime: this.view.getSignalBlinkTime?.() ?? 0 });
      this.trafficAudio?.update(1 / 60, this.state, () => this.view.getAudioTrafficSnapshot?.() ?? trafficSnapshot);
      this.audioDiagnosticsElapsed += 1 / 60;
      if (import.meta.env?.DEV && this.audioDiagnosticsElapsed >= 0.25) {
        this.audioDiagnosticsElapsed = 0;
        const diagnostics = this.audioManager?.getDiagnostics?.();
        this.root.dataset.audioState = diagnostics?.contextState === 'running' ? 'active' : diagnostics?.contextState ?? 'unavailable';
        this.root.dataset.audioEngineActive = String(Boolean(diagnostics?.engineActive));
        this.root.dataset.audioHornActive = String(Boolean(diagnostics?.hornActive));
        this.root.dataset.audioSignal = diagnostics?.signal ?? 'off';
        this.root.dataset.audioTrafficSources = String(diagnostics?.trafficSources ?? 0);
        this.root.dataset.audioAmbientProfile = diagnostics?.ambientProfile ?? 'off';
        this.root.dataset.audioEngineFrequency = String(diagnostics?.engineFrequency ?? 0);
      }
      if (ruleResult.parking) {
        this.parkingGuidance = ruleResult.parking.guidance;
        this.root.dataset.parkingStatus = ruleResult.parking.status;
        this.root.dataset.parkingCollisions = String(ruleResult.parking.collisionCount);
        this.root.dataset.parkingReverseEntry = String(ruleResult.parking.reverseEntryObserved);
        if (this.testSimulationMode) this.root.dataset.parkingMetrics = JSON.stringify({ simulationStepCount: this.simulationStepCount,
          simulationTimeSeconds: Number((this.simulationStepCount / 60).toFixed(3)), x: this.state.x, z: this.state.z,
          heading: this.state.heading, speedMps: this.state.speedMps, gear: this.state.gear,
          curbGapM: ruleResult.parking.curbGapM, longitudinalOffsetM: ruleResult.parking.longitudinalOffsetM,
          orientationErrorRad: ruleResult.parking.orientationErrorRad, aligned: ruleResult.parking.aligned,
          curbValid: ruleResult.parking.curbValid, indicatorObserved: ruleResult.parking.indicatorObserved,
          reverseUsed: ruleResult.parking.reverseUsed, signal: this.state.signal,
          insideSlot: ruleResult.parking.insideSlot, collisionCount: ruleResult.parking.collisionCount,
          reverseEntryObserved: ruleResult.parking.reverseEntryObserved, status: ruleResult.parking.status });
        const parkingStatus = this.root.querySelector('[data-parking-status]');
        if (parkingStatus) parkingStatus.textContent = ruleResult.parking.guidance;
      }
      if (this.conePractice && ruleResult.events.some(({ type }) => type === 'parking-completed')) this.finishConePractice();
      for (const [index, event] of ruleResult.events.entries()) {
        this.recordRuleEvent(event);
        const message = ruleResult.instructorMessages[index];
        if (message && (!this.geographic || this.educationalAidsEnabled)) this.queueInstructorMessage(message, instructorPriority(event.type));
      }
      if (this.geographic) {
        this.distanceTravelledM += Math.hypot(this.state.x - previousPosition.x, this.state.z - previousPosition.z);
        this.root.dataset.geographicDistanceM = this.distanceTravelledM.toFixed(1);
        for (const event of this.geoTurnObserver.update(previousState, this.state, 1 / 60, this.state.signal)) this.recordRuleEvent(event);
      }
      if (ruleResult.events.some(({ type }) => type === 'pedestrian-risk')) this.pedestrianRiskUntil = performance.now() + 3200;
      this.latestRuleSummary = ruleResult.summary;
      this.playerTrafficStatus = trafficRules?.status ?? this.view.getPlayerTrafficStatus?.() ?? null;
      if (this.state.collision && !this.wasColliding) this.recordRuleEvent({ type: 'collision', id: `collision:${this.session.id}:${this.session.events.length}`, data: { x: this.state.x, z: this.state.z, boundary: 'scenario', source: 'simulation-observation', verified: false } });
      if (Math.abs(this.state.heading - beforeHeading) > 0.0001 && !this.wasTurning) this.session.record('direction-changed', { heading: this.state.heading });
      if (beforeSpeed > 0.05 && Math.abs(this.state.speedMps) <= 0.001) this.session.record('vehicle-stopped', { x: this.state.x, z: this.state.z });
      this.wasColliding = this.state.collision; this.wasTurning = Math.abs(this.state.steering) > 0.001;
      this.accumulator -= 1 / 60;
    }
    if (now - this.lastRenderedAt < 1000 / 30) { if (!this.testSimulationMode) this.raf = requestAnimationFrame(this.loop); return; }
    this.lastRenderedAt = now;
    if (!this.scenario.parkingLayout && this.measureProgress().arrived && (!this.conePractice ||
      (this.conePractice.status === 'running' && this.conePractice.currentAttempt.checkpoints.length === this.conePractice.checkpointIds.length &&
        this.conePractice.currentAttempt.speedZoneValid !== false && (this.scenario.id !== 'cone-precision' || Math.abs(this.state.speedMps) <= 0.06)))) {
      if (this.conePractice?.status === 'running') this.finishConePractice();
      this.pauseAudio();
      this.session.finish('destination'); this.view.setPerformanceDiagnosticsDriving?.(false); this.cancelled = true;
      const event = { type: 'destination-reached', id: `destination-reached:${this.session.id}`, data: { distanceM: this.measureProgress().distanceM } };
      if (this.geographic) this.root.dataset.geographicArrival = 'arrived';
      this.recordRuleEvent(event); this.showEvaluation(); this.updateHud();
      this.root.querySelector('[data-session-status]').textContent = 'Destino alcanzado';
      const arrival = this.root.querySelector('[data-route-finish]');
      if (arrival) { arrival.hidden = false; arrival.focus?.(); }
    }
    if (this.cancelled) { this.view.render(this.state); return; }
    this.view.render(this.state); this.updateHud();
    if (!this.testSimulationMode) this.raf = requestAnimationFrame(this.loop);
  };
  measureProgress() {
    return this.scenario.path ? measurePolylineRouteProgress(this.state, this.scenario.path, this.scenario.destination.radiusM)
      : measureOpenRouteProgress(this.state, this.scenario.start, this.scenario.destination);
  }
  updateConeGates(previous, current) {
    if (!this.conePractice || this.conePractice.status !== 'running') return;
    const next = this.conePractice.checkpointIds[this.conePractice.currentAttempt.checkpoints.length];
    const gate = this.scenario.trainingGates?.find((entry) => entry.id === next);
    if (gate && crossedGate(previous, current, gate)) {
      this.conePractice.checkpoint(gate.id);
      this.root.dataset.coneProgress = `${this.conePractice.currentAttempt.checkpoints.length}/${this.conePractice.checkpointIds.length}`;
    }
  }
  handleConeContact(coneIds) {
    const result = this.conePractice.contact(coneIds);
    if (!result) return;
    this.conePractice.attempts.at(-1).elapsedSeconds = Math.max(0, (performance.now() - this.coneStartedAt) / 1000);
    this.recordRuleEvent({ type: 'cone-contact', id: `cone-contact:${this.session.id}:${result.attempt}`,
      data: { coneIds: result.coneIds, attempt: result.attempt, source: 'simulated-educational', verified: false } });
    this.session.pause(); this.input = {}; this.pauseAudio(); this.view.setPerformanceDiagnosticsDriving?.(false);
    cancelAnimationFrame(this.raf);
    if (result.status === 'failed') { this.session.finish('cone-test-failed'); this.showEvaluation(); }
    this.showConeDialog(result.status, 'cone-contact');
  }
  handleConeViolation(reason) {
    const result = this.conePractice?.violation(reason);
    if (!result) return;
    result.elapsedSeconds = Math.max(0, (performance.now() - this.coneStartedAt) / 1000);
    this.recordRuleEvent({ type: 'cone-course-violation', id: `cone-violation:${this.session.id}:${result.attempt}`,
      data: { reason, attempt: result.attempt, source: 'simulated-educational', verified: false } });
    this.session.pause(); this.input = {}; this.pauseAudio(); this.view.setPerformanceDiagnosticsDriving?.(false);
    cancelAnimationFrame(this.raf);
    if (result.status === 'failed') { this.session.finish('cone-test-failed'); this.showEvaluation(); }
    this.showConeDialog(result.status, reason);
  }
  showConeDialog(status, reason = 'cone-contact') {
    this.root.querySelector('[data-cone-result]')?.remove();
    const dialog = document.createElement('section'); dialog.className = 'cone-result-overlay'; dialog.dataset.coneResult = status;
    dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true');
    const snapshot = this.conePractice.snapshot();
    const title = document.createElement('h2'); title.textContent = status === 'awaiting-retry'
      ? reason === 'cone-contact' ? '¡HAS TOCADO UN CONO!' : 'PRUEBA INTERRUMPIDA'
      : status === 'passed' ? '¡PRUEBA APROBADA!' : 'PRUEBA REPROBADA';
    const detail = document.createElement('p');
    if (status === 'awaiting-retry') detail.textContent = reason === 'cone-contact' ? 'Tienes una oportunidad más.'
      : `${reason === 'speed-zone' ? 'Velocidad superior al parámetro de la zona.' : 'Has salido del pasillo de maniobra.'} Tienes una oportunidad más.`;
    else {
      const contacts = snapshot.attempts.flatMap((attempt) => attempt.contacts);
      const successful = snapshot.attempts.at(-1);
      detail.textContent = status === 'failed'
        ? `${this.scenario.title} · Has agotado tus dos oportunidades. Motivo final: ${successful?.failureReason ?? 'dos contactos con conos'}. Oportunidades utilizadas: ${snapshot.attempts.length}/2. Contactos registrados: ${contacts.length} · conos: ${[...new Set(contacts)].join(', ') || 'ninguno'} · tiempo total ${snapshot.attempts.reduce((total, attempt) => total + attempt.elapsedSeconds, 0).toFixed(1)} s.`
        : `${this.scenario.title} · Recorrido completado correctamente. Oportunidades utilizadas: ${snapshot.attempts.length}/2. Conos golpeados durante el intento aprobado: ${successful?.contacts.length ?? 0}. Contactos previos conservados: ${snapshot.attempts.slice(0, -1).reduce((total, attempt) => total + attempt.contacts.length, 0)} · tiempo del intento aprobado ${Number(successful?.elapsedSeconds ?? 0).toFixed(1)} s · total ${snapshot.attempts.reduce((total, attempt) => total + attempt.elapsedSeconds, 0).toFixed(1)} s.`;
    }
    const action = (label, value, primary = false) => { const button = document.createElement('button'); button.type = 'button'; button.className = `edu-button ${primary ? 'edu-button--primary' : 'edu-button--secondary'}`; button.dataset.coneAction = value; button.textContent = label; return button; };
    dialog.append(title, detail);
    if (status === 'awaiting-retry') dialog.append(action('REINTENTAR PRUEBA', 'retry', true));
    else { dialog.append(action('REPETIR PRUEBA', 'repeat', true), action('INICIO', 'school')); }
    this.root.append(dialog); dialog.querySelector('button')?.focus();
  }
  retryConeAttempt() {
    if (!this.conePractice?.retry()) return;
    this.root.querySelector('[data-cone-result]')?.remove(); this.state = createVehicleState(this.scenario.start); this.input = {};
    this.root.dataset.vehicleX = this.state.x.toFixed(3); this.root.dataset.vehicleZ = this.state.z.toFixed(3);
    this.root.dataset.vehicleHeading = this.state.heading.toFixed(3); this.root.dataset.vehicleSpeedMps = this.state.speedMps.toFixed(4);
    this.ruleEngine.reset(this.session.id); this.session.resume(); this.coneStartedAt = performance.now();
    this.accumulator = 0; this.last = performance.now(); this.view.resetSimulation?.(); this.view.render(this.state);
    this.view.setPerformanceDiagnosticsDriving?.(true); void this.activateAudio();
    if (!this.testSimulationMode) this.raf = requestAnimationFrame(this.loop); this.updateHud();
  }
  repeatConeTest() {
    if (!this.conePractice) return;
    this.root.querySelector('[data-cone-result]')?.remove();
    this.conePractice = new ConePractice({ ...this.scenario.coneChallenge }); this.coneStartedAt = performance.now();
    this.state = createVehicleState(this.scenario.start); this.input = {}; this.resultReported = false;
    this.session.reset(); this.ruleEngine.reset(this.session.id); this.session.start(); this.accumulator = 0;
    this.view.resetSimulation?.(); this.view.setPerformanceDiagnosticsDriving?.(true); void this.activateAudio();
    this.last = performance.now(); if (!this.testSimulationMode) this.raf = requestAnimationFrame(this.loop);
    this.updateHud(); this.view.render(this.state);
  }
  finishConePractice() {
    if (!this.conePractice || this.conePractice.status !== 'running') return;
    const elapsedSeconds = Math.max(0, (performance.now() - this.coneStartedAt) / 1000);
    if (!this.conePractice.finish({ elapsedSeconds })) return;
    this.session.finish('cone-course-completed'); this.pauseAudio(); this.view.setPerformanceDiagnosticsDriving?.(false);
    this.cancelled = true;
    this.recordRuleEvent({ type: 'cone-practice-completed', id: `cone-practice-completed:${this.session.id}`,
      data: { exerciseId: this.conePractice.id, attempts: this.conePractice.snapshot().attempts.length, elapsedSeconds,
        source: 'simulated-educational', verified: false } });
    this.showEvaluation(); this.showConeDialog('passed');
  }
  queueInstructorMessage(message, priority = 45, durationMs = 4500) {
    const now = performance.now();
    if (!message || (this.instructorOverride?.until > now && this.instructorOverride.priority > priority)) return false;
    this.instructorOverride = { message, priority, until: now + durationMs };
    return true;
  }
  handleBlockedDrivingStep(isTryingToMove) {
    if (!this.geographic) return;
    if (!isTryingToMove) return;
    this.roadBlockedSteps += 1;
    if (this.roadBlockedSteps < 72 || this.recoveryAvailable) return;
    const progress = this.measureProgress();
    const candidate = findSafeRouteRecoveryPoint(this.scenario.path, progress.distanceM, (point) => {
      const probe = { ...this.state, ...point, speedMps: 0, gear: 'D', collision: false };
      return !this.collisionTest?.(probe) && this.view.isRecoveryPositionClear?.(point) !== false;
    });
    if (!candidate) return;
    this.recoveryPoint = candidate; this.recoveryAvailable = true;
    this.root.dataset.recoveryAvailable = 'true';
    this.recordRuleEvent({ type: 'vehicle-off-route-blocked', id: `vehicle-off-route-blocked:${this.session.id}`, data: {
      source: 'candidate-road-boundary', verified: false, routeDistanceM: progress.distanceM
    } });
  }
  updateHud() {
    const speed = this.root.querySelector('[data-speed]'); if (!speed) return;
    speed.textContent = String(speedKmh(this.state.speedMps));
    this.root.querySelector('[data-gear]').textContent = this.state.gear;
    this.root.querySelector('[data-signal]').textContent = this.state.hazards ? 'Emergencia' : this.state.signal === 'off' ? 'Apagadas' : this.state.signal === 'left' ? 'Izquierda' : 'Derecha';
    this.root.querySelector('[data-lights]').textContent = this.state.headlights ? 'Encendidas' : 'Apagadas';
    this.root.querySelector('[data-parking-brake]').textContent = this.state.parkingBrake ? 'Activado' : 'Desactivado';
    const parkingStatus = this.root.querySelector('[data-parking-status]');
    const parkingReadout = this.root.querySelector('[data-parking-readout]');
    if (parkingReadout) parkingReadout.hidden = !this.scenario.parkingLayout;
    if (parkingStatus && this.scenario.parkingLayout) parkingStatus.textContent = this.parkingGuidance;
    if (this.conePractice) {
      const snapshot = this.conePractice.snapshot();
      this.root.dataset.conePracticeStatus = snapshot.status;
      this.root.dataset.coneOpportunities = `${snapshot.opportunitiesUsed}/${snapshot.maxAttempts}`;
      this.root.dataset.coneProgress = `${this.conePractice.currentAttempt?.checkpoints.length ?? 0}/${this.conePractice.checkpointIds.length}`;
      const hud = this.root.querySelector('[data-cone-hud]');
      if (hud) hud.textContent = `${this.scenario.title} · Oportunidades ${snapshot.opportunitiesUsed}/${snapshot.maxAttempts} · Pasos ${this.conePractice.currentAttempt?.checkpoints.length ?? this.conePractice.checkpointIds.length}/${this.conePractice.checkpointIds.length}${this.conePractice.currentAttempt?.speedZoneValid === false ? ' · Reduzca y vuelva a realizar la zona de control' : ''}`;
    }
    this.root.querySelector('[data-session-status]').textContent = ({ preparing: 'Preparación', driving: 'Conduciendo', paused: 'En pausa', completed: 'Finalizada', abandoned: 'Abandonada' })[this.session.status];
    const progress = this.measureProgress();
    this.root.querySelector('[data-position]').textContent = `${progress.distanceM} / ${this.scenario.distanceM ?? progress.distanceM + progress.remainingM} m${this.scenario.path ? ' recorridos' : ' aprox.'}`;
    const remaining = this.root.querySelector('[data-remaining]');
    if (remaining) remaining.textContent = `${progress.remainingM} m`;
    const destination = this.root.querySelector('[data-destination]');
    if (destination) destination.textContent = this.scenario.destinationName ?? this.scenario.routeName ?? 'Destino';
    const destinationLabel = this.root.querySelector('[data-destination-label]');
    if (destinationLabel) destinationLabel.textContent = this.scenario.destinationName ?? this.scenario.routeName ?? 'Destino';
    const finishDistance = this.root.querySelector('[data-finish-distance]');
    if (finishDistance) finishDistance.textContent = `${progress.distanceM} m`;
    const progressBar = this.root.querySelector('.edu-progress progress');
    if (progressBar) { progressBar.max = this.scenario.distanceM ?? (progress.distanceM + progress.remainingM); progressBar.value = progress.distanceM; }
    const progressLabel = this.root.querySelector('.edu-progress > div > span:last-child');
    if (progressLabel && this.geographic) {
      const routeLengthM = Math.round(this.scenario.distanceM ?? progress.distanceM + progress.remainingM);
      progressLabel.textContent = `${Math.min(routeLengthM, progress.distanceM)} / ${routeLengthM} m`;
    }
    const marker = this.root.querySelector('[data-route-marker]');
    if (marker) marker.style.left = `${progress.fraction * 100}%`;
    const routeGuidance = this.root.querySelector('[data-route-guidance]');
    if (routeGuidance && this.scenario.path) {
      const guidance = getRouteGuidance(this.state, this.scenario.path);
      routeGuidance.textContent = guidance.text;
      routeGuidance.dataset.maneuver = guidance.maneuver ?? 'continue';
      routeGuidance.dataset.distanceM = guidance.distanceM == null ? '' : String(guidance.distanceM);
      routeGuidance.hidden = this.geographic && !this.educationalAidsEnabled;
    }
    const recoveryPanel = this.root.querySelector('[data-recovery-panel]');
    if (recoveryPanel) recoveryPanel.hidden = !this.geographic || !this.recoveryAvailable || this.session.status !== 'driving';
    const speedMeter = this.root.querySelector('[data-speed-meter]');
    if (speedMeter) speedMeter.value = Math.min(35, speedKmh(this.state.speedMps));
    const left = this.state.signal === 'left' || this.state.hazards;
    const right = this.state.signal === 'right' || this.state.hazards;
    for (const [side, active] of [['left', left], ['right', right], ['hazards', this.state.hazards]]) {
      const indicator = this.root.querySelector(`[data-indicator="${side}"]`);
      if (indicator) { indicator.textContent = active ? '●' : '○'; indicator.setAttribute('aria-label', `${side === 'left' ? 'Direccional izquierda' : side === 'right' ? 'Direccional derecha' : 'Luces de emergencia'} ${active ? 'activada' : 'apagada'}`); }
    }
    const speedLimit = this.ruleEngine.detector.speedResolver.resolve(this.scenario.speedContext ?? {});
    const limitText = this.root.querySelector('[data-speed-limit]');
    if (limitText) limitText.textContent = speedLimit.limitKmh == null ? 'Desconocido · sin infracción evaluable'
      : `${speedLimit.limitKmh} km/h · ${speedLimit.origin === 'simulated-exercise' ? 'ejercicio simulado' : 'fuente verificada'}`;
    const score = this.root.querySelector('[data-driver-score]');
    if (score) score.textContent = String(this.ruleEngine.evaluation.score);
    const evaluationEvents = this.root.querySelector('[data-evaluation-events]');
    if (evaluationEvents) evaluationEvents.textContent = String(this.ruleEngine.evaluation.events.length);
    const instructor = this.root.querySelector('[data-instructor]');
    if (instructor) instructor.textContent = this.geographic && !this.educationalAidsEnabled ? 'Conducción libre; las ayudas educativas están desactivadas.'
      : this.instructorOverride?.until > performance.now() ? this.instructorOverride.message
      : this.scenario.parkingLayout && this.session.status === 'driving' ? this.parkingGuidance
        : ({ preparing: this.geographic ? 'Ayudas educativas activas. Ruta OSM candidata; normativa y maniobras locales sin verificar.' : 'Inicia la sesión y utiliza W o ↑ para avanzar.', driving: this.routeId ? `Sigue el trazado OSM candidato de ${this.scenario.routeName ?? 'esta ruta'}. Restricciones de giro y condiciones locales pendientes de verificar.` : 'Entorno de entrenamiento sintético: reduce la velocidad y detente antes de PARE.', paused: 'La sesión está pausada. Reanuda cuando quieras continuar.', completed: this.routeId ? `Fin del tramo OSM candidato de ${this.scenario.routeName ?? 'la ruta'}.` : 'Práctica terminada. Revisa las observaciones educativas.', abandoned: 'Sesión abandonada. Puedes reiniciar para practicar de nuevo.' })[this.session.status];
    this.root.querySelector('[data-pause]').hidden = this.session.status !== 'driving'; this.root.querySelector('[data-resume]').hidden = this.session.status !== 'paused';
    const signalPanel = this.root.querySelector('[data-player-traffic-signal]');
    if (signalPanel) {
      const status = this.playerTrafficStatus ?? this.view.getPlayerTrafficStatus?.();
      this.root.dataset.playerSignalViolations = String(status?.violationCount ?? 0);
      this.view.setPlayerTrafficStatus?.(status);
      signalPanel.hidden = !this.educationalAidsEnabled || !status?.visible;
      signalPanel.dataset.signalState = status?.state ?? '';
      const stateLabel = this.root.querySelector('[data-player-signal-state]');
      const distanceLabel = this.root.querySelector('[data-player-signal-distance]');
      const warning = this.root.querySelector('[data-player-signal-warning]');
      if (stateLabel) stateLabel.textContent = status?.state === 'red' ? 'Rojo' : status?.state === 'yellow' ? 'Amarillo' : status?.state === 'green' ? 'Verde' : '—';
      if (distanceLabel) distanceLabel.textContent = status?.distanceM == null ? '—' : `${status.distanceM} m`;
      if (warning) warning.textContent = status?.warning ?? 'Semáforo simulado · educativo';
    }
    const pedestrianRisk = this.root.querySelector('[data-pedestrian-risk]');
    if (pedestrianRisk) pedestrianRisk.hidden = !this.educationalAidsEnabled || !(this.pedestrianRiskUntil > performance.now());
    this.root.querySelector('[data-start-session]').hidden = this.session.status !== 'preparing';
  }
  recordRuleEvent(event) {
    const progress = this.geographic ? this.measureProgress() : null;
    const observedEvent = this.geographic ? { ...event, data: { ...(event.data ?? {}), routeId: this.routeId,
      routeDistanceM: progress.distanceM, routeCandidate: true, verified: event.data?.verified === true } } : event;
    const result = this.ruleEngine.record(observedEvent);
    const normalized = result ? { type: event.type, data: result.data, id: result.id } : event;
    this.session.record(normalized.type, normalized.data ?? {}, normalized.id ?? `${event.type}:${this.session.id}:${this.session.events.length}`);
    this.root.dataset.lastEducationEvent = normalized.type;
    if (this.geographic) {
      this.root.dataset.geographicObservationCount = String(this.ruleEngine.evaluation.events.length);
      this.root.dataset.geographicLastObservation = normalized.type;
    }
    if (['turn-completed', 'roundabout-exit'].includes(normalized.type)) {
      this.root.dataset.lastManeuverEvent = normalized.type;
      if (normalized.data?.actualDirection) this.root.dataset.lastManeuverDirection = normalized.data.actualDirection;
    }
    if (['roundabout-entry', 'roundabout-unsafe-entry'].includes(normalized.type)) this.root.dataset.roundaboutEntry = normalized.type;
    if (this.testSimulationMode && !this.educationTrace.some((entry) => entry.id === normalized.id)) {
      const summary = this.ruleEngine.evaluation.getSummary();
      const scored = [...summary.events, ...summary.positive].find((entry) => entry.id === normalized.id);
      this.educationTrace.push({ simulationTimeSeconds: Number((this.simulationStepCount / 60).toFixed(3)),
        type: normalized.type, id: normalized.id, points: scored?.points ?? 0, data: normalized.data ?? {} });
      this.root.dataset.educationTrace = JSON.stringify(this.educationTrace);
    }
    if (result?.instructorMessage && (!this.geographic || this.educationalAidsEnabled)) this.queueInstructorMessage(result.instructorMessage, instructorPriority(event.type));
    this.latestRuleSummary = this.ruleEngine.evaluation.getSummary(); this.updateHud();
  }
  showEvaluation() {
    const panel = this.root.querySelector('[data-evaluation-summary]'); if (!panel) return;
    const summary = this.ruleEngine.evaluation.getSummary();
    if (this.conePractice) summary.conePractice = this.conePractice.snapshot();
    panel.hidden = false;
    this.root.dataset.evaluationScore = String(summary.score);
    panel.querySelector('[data-evaluation-result]')?.replaceChildren(document.createTextNode(`${summary.score}/100 · evaluación educativa, no oficial`));
    panel.querySelector('[data-evaluation-counts]')?.replaceChildren(document.createTextNode(`${summary.verifiedRuleEvents} reglas con respaldo y ${summary.simulatedExerciseEvents} observaciones simuladas; ${summary.positiveActions} acciones positivas.`));
    if (this.geographic) this.renderGeographicSummary(summary);
    if (!this.resultReported) {
      this.resultReported = true;
      this.onResult?.(this.trainingContext, summary, 'completed');
    }
  }
  renderGeographicSummary(evaluation) {
    const panel = this.root.querySelector('[data-geographic-session-summary]');
    if (!panel) return;
    panel.replaceChildren(); panel.hidden = false;
    const routeName = this.scenario.routeName ?? this.routeId;
    const arrived = this.session.events.some((event) => event.type === 'destination-reached');
    const elapsedSeconds = Math.max(0, Math.round(((this.session.finishedAt ?? Date.now()) - (this.session.startedAt ?? Date.now())) / 1000));
    this.root.dataset.geographicArrival = arrived ? 'arrived' : 'partial';
    panel.dataset.arrivalStatus = arrived ? 'arrived' : 'partial';
    panel.dataset.routeId = this.routeId;
    panel.dataset.distanceM = String(Math.round(this.distanceTravelledM));
    panel.dataset.elapsedSeconds = String(elapsedSeconds);
    const heading = document.createElement('h2'); heading.textContent = arrived ? 'Trayecto candidato completado' : 'Resumen de trayecto parcial';
    const facts = document.createElement('p');
    facts.textContent = `${routeName} · ${Math.round(this.distanceTravelledM)} m conducidos · ${elapsedSeconds} s · ${arrived ? 'destino alcanzado' : 'destino no alcanzado'}`;
    const disclaimer = document.createElement('p'); disclaimer.textContent = 'Observaciones del simulador; no son infracciones ni una calificación jurídica. Semáforos, peatones y otras señales educativas son simulados.';
    const observations = evaluation.events;
    const maneuvers = observations.filter((event) => event.type === 'geographic-turn-observed' || event.type === 'turn-completed');
    const risks = observations.filter((event) => ['collision', 'pedestrian-risk', 'traffic-signal-violation', 'unsafe-intersection-entry'].includes(event.type));
    const simulated = observations.filter((event) => event.data?.source === 'simulated-educational' || event.data?.verified === false);
    const totals = document.createElement('p');
    totals.textContent = `${observations.length} observaciones · ${maneuvers.length} maniobras detectadas · ${risks.length} situaciones de riesgo · ${simulated.length} eventos simulados`;
    const list = document.createElement('ul');
    for (const event of observations.slice(-12)) {
      const item = document.createElement('li');
      item.dataset.geographicEvent = event.type;
      const location = Number.isFinite(event.data?.routeDistanceM) ? ` · recorrido ${event.data.routeDistanceM} m` : '';
      item.textContent = `${event.type}${location} · ${event.data?.source ?? 'observación de trayectoria'}`;
      list.append(item);
    }
    panel.append(heading, facts, totals, disclaimer, list);
  }
  destroy() { if (!this.alive) return; const sessionWasStarted = ['driving', 'paused'].includes(this.session.status); if (!this.resultReported && sessionWasStarted && this.trainingContext) { const summary = this.ruleEngine.evaluation.getSummary(); if (this.conePractice) summary.conePractice = this.conePractice.snapshot(); this.onResult?.(this.trainingContext, summary, 'abandoned'); this.resultReported = true; } this.alive = false; this.pauseAudio(); this.vehicleAudio?.dispose(); this.trafficAudio?.dispose(); this.ambientAudio?.dispose(); cancelAnimationFrame(this.raf); delete this.root.advanceSimulationForTest; if (import.meta.env?.DEV) delete this.root.getAudioDiagnostics; window.removeEventListener('keydown', this.onKeyDown); window.removeEventListener('keyup', this.onKeyUp); window.removeEventListener('pointerup', this.onPointerUp); window.removeEventListener('blur', this.onWindowBlur); document.removeEventListener('visibilitychange', this.onVisibilityChange); this.root.removeEventListener('pointerdown', this.onPointerDown); this.root.removeEventListener('click', this.onClick); this.modeSelector?.removeEventListener('change', this.onModeChange); this.educationalAids?.removeEventListener('change', this.onEducationalAidsChange); this.performanceDiagnosticsToggle?.removeEventListener('change', this.onPerformanceDiagnosticsChange); this.view.setPerformanceDiagnosticsDriving?.(false); this.geoTurnObserver?.dispose(); this.ruleEngine.dispose(); this.view.destroy(); }
}
