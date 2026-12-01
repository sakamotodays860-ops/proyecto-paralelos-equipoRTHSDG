import { TrafficRuleRegistry } from './TrafficRuleRegistry.js';
import { ManeuverDetector } from './ManeuverDetector.js';
import { ParkingManeuverDetector } from '../parking/ParkingManeuverDetector.js';

const SPEED_CONFIRM_SECONDS = 1;
const SPEED_TECHNICAL_MARGIN_KMH = 2;
const STOP_HOLD_SECONDS = 0.6;

/** Resolve only limits whose location, source and conditions are explicitly verified. */
export class SpeedLimitResolver {
  resolve({ localLimit, signs = [], roadClassRule, educationalLimit } = {}) {
    if (isVerified(localLimit)) return result(localLimit.limitKmh, 'verified-local', 'NORMATIVA VERIFICADA');
    const sign = signs.find((entry) => entry.applies !== false && isVerified(entry));
    if (sign) return result(sign.limitKmh, 'verified-sign', 'NORMATIVA VERIFICADA', sign.id);
    if (roadClassRule?.conditionsSatisfied === true && isVerified(roadClassRule)) {
      return result(roadClassRule.limitKmh, 'conditional-regulation', 'NORMATIVA VERIFICADA');
    }
    if (Number.isFinite(educationalLimit?.limitKmh)) {
      return result(educationalLimit.limitKmh, 'simulated-exercise', 'REGLA DE SIMULACIÓN', educationalLimit.id);
    }
    return { limitKmh: null, origin: null, status: 'unknown', ruleStatus: 'PENDIENTE DE VERIFICACIÓN', signId: null };
  }
}

/** Converts simulation state transitions into bounded, deduplicated learning events. */
export class DrivingEventDetector {
  constructor({ sessionId, speedResolver = new SpeedLimitResolver(), stopSigns = [], yieldSigns = [] } = {}) {
    this.sessionId = sessionId ?? 'session'; this.speedResolver = speedResolver;
    this.stopSigns = stopSigns.map((sign) => ({ ...sign, holdSeconds: 0, stopped: false, crossed: false }));
    this.yieldSigns = yieldSigns.map((sign) => ({ ...sign, waited: false, waitingReported: false, crossed: false }));
    this.speedOverSeconds = 0; this.speedSampleElapsed = 0; this.disposed = false;
  }

  update({ previous, current, deltaSeconds = 0, speedContext = {}, events = [], trafficSnapshot = [] } = {}) {
    if (this.disposed) return [];
    const detected = [];
    const dt = Math.min(0.1, Math.max(0, Number(deltaSeconds) || 0));
    const speed = Math.abs(Number(current?.speedMps) || 0) * 3.6;
    const limit = this.speedResolver.resolve(speedContext);
    if (limit.limitKmh != null) {
      this.speedOverSeconds = speed > limit.limitKmh + SPEED_TECHNICAL_MARGIN_KMH ? this.speedOverSeconds + dt : 0;
      this.speedSampleElapsed += dt;
      if (this.speedOverSeconds >= SPEED_CONFIRM_SECONDS && this.speedSampleElapsed >= 0.25) {
        detected.push(makeEvent('speed-limit-exceeded', 'speed-limit', `limit:${limit.signId ?? limit.origin}`, {
          speedKmh: Math.round(speed), limitKmh: limit.limitKmh, limitOrigin: limit.origin,
          status: limit.ruleStatus, verified: limit.origin !== 'simulated-exercise',
          technicalMarginKmh: SPEED_TECHNICAL_MARGIN_KMH, source: limit.origin
        }));
        this.speedOverSeconds = 0; this.speedSampleElapsed = 0;
      }
    }
    if (previous && current) {
      this.updateStopSigns(previous, current, dt, detected);
      this.updateYieldSigns(previous, current, dt, trafficSnapshot, detected);
    }
    for (const event of events) detected.push(classifySimulationEvent(event));
    return detected.filter(Boolean);
  }

  updateStopSigns(previous, current, dt, output) {
    for (const sign of this.stopSigns) {
      const prevDistance = signedDistance(sign, previous), distance = signedDistance(sign, current);
      const speed = Math.abs(Number(current.speedMps) || 0);
      const inStopBox = distance > 0 && distance <= (sign.stopWindowM ?? 4) && speed <= (sign.stopSpeedMps ?? 0.08);
      sign.holdSeconds = inStopBox ? sign.holdSeconds + dt : 0;
      if (!sign.stopped && sign.holdSeconds >= (sign.holdSecondsRequired ?? STOP_HOLD_SECONDS)) {
        sign.stopped = true;
        output.push(makeEvent('stop-sign-stopped', 'stop-sign', sign.id, { signId: sign.id, source: sign.source ?? 'simulated-educational', verified: false }));
      }
      const crossed = prevDistance > 0 && distance <= 0;
      if (crossed && !sign.crossed) {
        sign.crossed = true;
        output.push(makeEvent(sign.stopped ? 'stop-sign-completed' : 'stop-sign-omitted', 'stop-sign', sign.id,
          { signId: sign.id, stoppedBeforeLine: sign.stopped, source: sign.source ?? 'simulated-educational', verified: false }));
      } else if (distance > (sign.resetDistanceM ?? 12)) {
        sign.holdSeconds = 0; sign.stopped = false; sign.crossed = false;
      }
    }
  }

  updateYieldSigns(previous, current, dt, observations, output) {
    for (const sign of this.yieldSigns) {
      const position = sign.conflictPosition ?? sign.position;
      const prevDistance = signedDistance({ ...sign, position }, previous);
      const distance = signedDistance({ ...sign, position }, current);
      const trafficConflict = hasTrafficConflict(observations, position, sign.safeGapM ?? 7);
      const inDecisionZone = distance > 0 && distance <= (sign.decisionWindowM ?? 10);
      const speed = Math.abs(Number(current.speedMps) || 0);
      if (inDecisionZone && trafficConflict && speed <= (sign.stopSpeedMps ?? 0.08)) {
        sign.waited = true;
        if (!sign.waitingReported) {
          sign.waitingReported = true;
          output.push(makeEvent('yield-waiting', 'yield-sign', sign.id, { signId: sign.id,
            source: sign.source ?? 'simulated-educational', verified: false }));
        }
      }
      const enteredConflict = prevDistance > 0 && distance <= 0;
      if (enteredConflict && !sign.crossed) {
        sign.crossed = true;
        const type = trafficConflict ? 'yield-failure' : sign.waited ? 'yield-completed' : 'yield-clear';
        output.push(makeEvent(type, 'yield-sign', sign.id, { signId: sign.id, waitedForConflict: sign.waited,
          conflictPresentAtEntry: trafficConflict, source: sign.source ?? 'simulated-educational', verified: false }));
      } else if (distance > (sign.resetDistanceM ?? 20)) {
        sign.waited = false; sign.waitingReported = false; sign.crossed = false;
      }
    }
  }

  reset(sessionId = this.sessionId) {
    this.sessionId = sessionId; this.speedOverSeconds = 0; this.speedSampleElapsed = 0;
    for (const sign of this.stopSigns) { sign.holdSeconds = 0; sign.stopped = false; sign.crossed = false; }
    for (const sign of this.yieldSigns) { sign.waited = false; sign.waitingReported = false; sign.crossed = false; }
  }
  dispose() { this.disposed = true; this.stopSigns.length = 0; this.yieldSigns.length = 0; }
}

/** Session-scoped scoring is a game aid, never an official driving examination. */
export class DriverEvaluation {
  constructor({ initialScore = 100, penalties = {}, rewards = {} } = {}) {
    this.score = clampScore(initialScore); this.penalties = { 'speed-limit-exceeded': 5, 'traffic-signal-violation': 6,
      'stop-sign-omitted': 8, 'yield-failure': 6, 'pedestrian-risk': 7, 'turn-indicator-missing': 5,
      'turn-indicator-wrong': 5, 'turn-indicator-late': 3, 'unsafe-intersection-entry': 8, 'turn-wrong-direction': 6,
      'roundabout-unsafe-entry': 8, 'roundabout-wrong-direction': 7, 'roundabout-path-deviation': 5,
      'roundabout-exit-indicator-missing': 4, 'roundabout-exit-indicator-wrong': 4, 'roundabout-exit-indicator-late': 3,
      'parking-speed-high': 4, 'parking-collision': 12, 'parking-attempt-failed': 5,
      collision: 12, ...penalties };
    this.rewards = { 'stop-sign-completed': 3, 'yield-completed': 3, 'turn-completed': 4, 'roundabout-exit': 5,
      'parking-completed': 8, 'safe-destination': 5, ...rewards };
    this.seen = new Set(); this.events = []; this.positive = [];
  }
  record(event) {
    if (!event?.id || this.seen.has(event.id)) return false;
    this.seen.add(event.id);
    const verified = event.data?.verified === true;
    const entry = { ...event, category: verified ? 'verified-rule' : 'educational-observation', points: 0 };
    if (event.type === 'destination-reached' && !this.events.some((item) => item.type === 'collision')) entry.type = 'safe-destination';
    if (event.type === 'turn-completed' && !(event.data?.correctlyDirected && event.data?.safelyEntered && event.data?.indicatorStatus === 'correct')) {
      this.events.push(entry); return true;
    }
    if (event.type === 'roundabout-exit' && !(event.data?.safeEntry && event.data?.circulationCorrect
      && event.data?.pathClear && event.data?.indicatorStatus === 'correct')) { this.events.push(entry); return true; }
    if (event.type === 'parking-completed' && !(event.data?.positionValid && event.data?.orientationValid
      && event.data?.stopped && event.data?.parkingBrake && event.data?.collisionCount === 0
      && event.data?.reverseUseValid !== false && event.data?.reverseEntryValid !== false
      && event.data?.indicatorValid !== false)) {
      this.events.push(entry); return true;
    }
    if (this.penalties[event.type]) { entry.points = -this.penalties[event.type]; this.score = clampScore(this.score + entry.points); this.events.push(entry); }
    else if (this.rewards[entry.type]) { entry.points = this.rewards[entry.type]; this.score = clampScore(this.score + entry.points); this.positive.push(entry); }
    else this.events.push(entry);
    return true;
  }
  getSummary() { return { score: this.score, verifiedRuleEvents: this.events.filter((e) => e.category === 'verified-rule').length,
    simulatedExerciseEvents: this.events.filter((e) => e.category === 'educational-observation').length,
    positiveActions: this.positive.length, events: [...this.events], positive: [...this.positive] }; }
  reset() { this.score = 100; this.seen.clear(); this.events.length = 0; this.positive.length = 0; }
}

export class DrivingInstructor {
  constructor({ cooldownMs = 7000 } = {}) { this.cooldownMs = cooldownMs; this.last = new Map(); }
  messageFor(event) {
    const mode = event?.data?.mode;
    if (event?.type === 'parking-approaching' && mode === 'parallel') return 'Alinéate con el vehículo delantero y comprueba el espacio disponible.';
    if (event?.type === 'parking-reverse-used' && mode === 'parallel') return 'Retrocede lentamente y prepara el giro progresivo.';
    if (event?.type === 'parking-reverse-used' && mode === 'reverse-battery') return 'Retrocede despacio hacia la plaza delimitada.';
    if (event?.type === 'parking-reverse-entry') return 'La entrada a la plaza ocurrió en marcha atrás.';
    if (event?.type === 'parking-indicator-used') return 'Direccional activada para la maniobra simulada.';
    if (event?.type === 'parking-completed' && mode === 'parallel') return 'Estacionamiento paralelo completado.';
    if (event?.type === 'parking-completed' && mode === 'reverse-battery') return 'Estacionamiento en reversa completado.';
    const messages = {
      'speed-limit-exceeded': 'Reduce la velocidad y comprueba el límite aplicable.',
      'stop-sign-stopped': 'Buen trabajo: te detuviste antes de la línea de PARE simulada.',
      'stop-sign-omitted': 'Detente antes de la línea de PARE del ejercicio.',
      'yield-waiting': 'CEDA simulado: espera a que el vehículo de práctica despeje el cruce.',
      'yield-failure': 'Entraste al cruce simulado mientras el vehículo de práctica aún tenía prioridad.',
      'yield-completed': 'CEDA simulado: esperaste a que el cruce quedara libre.',
      'yield-clear': 'Cruce simulado libre; avanzaste sin una detención innecesaria.',
      'intersection-approaching': 'Se aproxima una intersección. Comprueba el tráfico antes de girar.',
      'turn-started': 'Comprueba la dirección de la maniobra y la direccional.',
      'turn-indicator-missing': 'Activa la direccional correspondiente antes de iniciar el giro.',
      'turn-indicator-wrong': 'La direccional activada no corresponde al giro observado.',
      'turn-indicator-late': 'La direccional se activó tarde para el criterio de este ejercicio.',
      'unsafe-intersection-entry': 'Espera hasta que puedas incorporarte al cruce simulado con seguridad.',
      'turn-completed': 'Correcto: completaste el giro simulado.',
      'turn-cancelled': 'La trayectoria salió del giro antes de completarlo.',
      'roundabout-approaching': 'Reduce la velocidad antes de entrar en la rotonda simulada.',
      'roundabout-entry': 'Comprueba el tráfico y sigue el recorrido circular indicado.',
      'roundabout-unsafe-entry': 'Espera hasta que el anillo simulado esté despejado.',
      'roundabout-wrong-direction': 'La trayectoria se apartó del sentido de circulación configurado.',
      'roundabout-path-deviation': 'Mantén el vehículo dentro de la calzada circular simulada.',
      'roundabout-exit-indicator-missing': 'Activa la direccional de salida para este ejercicio simulado.',
      'roundabout-exit-indicator-wrong': 'La direccional no coincide con la salida configurada.',
      'roundabout-exit-indicator-late': 'La direccional de salida se activó tarde para este ejercicio.',
      'roundabout-exit': 'Salida completada en la rotonda simulada.',
      'parking-approaching': 'Reduce la velocidad antes de entrar al área de estacionamiento simulada.',
      'parking-slot-entered': 'Comprueba el espacio y la posición de toda la carrocería.',
      'parking-reverse-used': 'Marcha atrás observada. Retrocede lentamente y comprueba los obstáculos.',
      'parking-speed-high': 'Reduce la velocidad para hacer la maniobra de precisión.',
      'parking-collision': 'Contacto con un obstáculo del estacionamiento simulado. Detente y corrige.',
      'parking-completed': 'Estacionamiento completado. El vehículo quedó dentro de la plaza y asegurado.',
      'parking-attempt-failed': 'Inténtalo nuevamente: revisa posición, orientación, detención y obstáculos.',
      'gear-change-denied': 'Detén completamente el vehículo antes de seleccionar D o R.',
      'traffic-signal-state-observed': 'Semáforo de entrenamiento simulado próximo; su estado no acredita una señal real de Yacuiba.',
      'traffic-signal-violation': 'La luz roja de este semáforo simulado requiere detenerse antes de la línea.',
      'vehicle-off-route-blocked': 'El vehículo no puede avanzar fuera del corredor de la vía candidata. Detente; puedes solicitar asistencia para volver a un punto seguro.',
      'vehicle-recovered': 'Asistencia solicitada: regresaste a un punto seguro de la ruta. El tramo sigue sin completar.',
      'geographic-turn-observed': 'Giro observado por la trayectoria. La autorización, prioridad y normativa del giro no están verificadas.',
      'pedestrian-risk': 'Hay riesgo para una persona en el cruce simulado; reduce la velocidad.',
      collision: 'Se observó una colisión en el entorno simulado.',
      'destination-reached': 'Tramo terminado. Revisa las observaciones educativas de la sesión.'
    };
    const message = messages[event?.type]; if (!message) return null;
    const now = Date.now(); if (now - (this.last.get(event.type) ?? -Infinity) < this.cooldownMs) return null;
    this.last.set(event.type, now); return message;
  }
  reset() { this.last.clear(); }
}

export class DrivingRuleEngine {
  constructor({ sessionId, stopSigns = [], yieldSigns = [], intersections = [], roundabouts = [], maneuverCriteria = {}, parking = null } = {}) {
    this.registry = new TrafficRuleRegistry(); this.detector = new DrivingEventDetector({ sessionId, stopSigns, yieldSigns });
    this.maneuverDetector = new ManeuverDetector({ sessionId, intersections, roundabouts, criteria: maneuverCriteria });
    this.parkingDetector = parking ? new ParkingManeuverDetector({ sessionId, config: parking }) : null;
    this.evaluation = new DriverEvaluation(); this.instructor = new DrivingInstructor(); this.disposed = false;
  }
  update(observation) {
    const parkingResult = this.parkingDetector?.update(observation);
    const events = [...this.detector.update(observation), ...this.maneuverDetector.update(observation), ...(parkingResult?.events ?? [])];
    for (const event of events) this.evaluation.record(event);
    const instructorMessages = events.map((event) => this.instructor.messageFor(event));
    return { events, instructorMessages, summary: this.evaluation.getSummary(), parking: parkingResult };
  }
  record(event) {
    if (this.disposed) return null;
    const normalized = classifySimulationEvent(event); if (!normalized) return null;
    this.evaluation.record(normalized);
    return { ...normalized, instructorMessage: this.instructor.messageFor(normalized), summary: this.evaluation.getSummary() };
  }
  finalizeParking(current, parkingBrake = false) {
    const event = this.parkingDetector?.finalize(current, parkingBrake);
    return event ? this.record(event) : null;
  }
  reset(sessionId) { this.detector.reset(sessionId); this.maneuverDetector.reset(sessionId); this.parkingDetector?.reset(sessionId); this.evaluation.reset(); this.instructor.reset(); }
  dispose() { if (this.disposed) return; this.disposed = true; this.detector.dispose(); this.maneuverDetector.dispose();
    this.parkingDetector?.dispose(); this.registry.dispose(); this.instructor.reset(); }
}

function classifySimulationEvent(event) {
  if (!event?.type) return null;
  const id = event.id ?? `${event.type}:${event.approachId ?? event.intersectionId ?? event.pedestrianId ?? event.boundary ?? 'session'}`;
  return { id, type: event.type, ruleId: event.ruleId ?? ruleForEvent(event.type), at: event.at ?? Date.now(),
    data: { ...event, verified: Boolean(event.verified ?? event.osmVerified), source: event.source ?? 'simulation-observation' } };
}
function ruleForEvent(type) { return ({ 'traffic-signal-violation': 'red-light', 'pedestrian-risk': 'pedestrian-crossing',
  collision: 'collision-risk', 'stop-sign-omitted': 'stop-sign', 'stop-sign-completed': 'stop-sign', 'speed-limit-exceeded': 'speed-limit',
  'turn-indicator-missing': 'turn-indicator', 'turn-indicator-wrong': 'turn-indicator', 'turn-indicator-late': 'turn-indicator',
  'unsafe-intersection-entry': 'intersection-priority', 'turn-completed': 'turn-indicator', 'turn-wrong-direction': 'intersection-priority' })[type]
  ?? (type.startsWith('roundabout') ? 'roundabout' : type.startsWith('parking-') ? 'parking' : 'session-event'); }
function makeEvent(type, ruleId, entityId, data) { return { id: `${type}:${entityId}`, type, ruleId, at: Date.now(), data }; }
function result(limitKmh, origin, ruleStatus, signId = null) { return Number.isFinite(limitKmh) && limitKmh > 0
  ? { limitKmh, origin, status: 'available', ruleStatus, signId } : { limitKmh: null, origin: null, status: 'unknown', ruleStatus: 'PENDIENTE DE VERIFICACIÓN', signId: null }; }
function isVerified(item) { return Number.isFinite(item?.limitKmh) && item.limitKmh > 0 && item.verified === true && Boolean(item.source); }
function signedDistance(sign, point) { const dx = Number(point?.x) - sign.position[0], dz = Number(point?.z) - sign.position[1];
  return dx * sign.approach[0] + dz * sign.approach[1]; }
function hasTrafficConflict(observations = [], position, safeGapM) {
  return observations.some((observation) => {
    if (observation?.conflict === true) return true;
    const vehicles = Array.isArray(observation?.vehicles) ? observation.vehicles : [observation];
    return vehicles.some((vehicle) => Number.isFinite(vehicle?.x) && Number.isFinite(vehicle?.z)
      && Math.hypot(vehicle.x - position[0], vehicle.z - position[1]) <= safeGapM);
  });
}
function clampScore(score) { return Math.max(0, Math.min(100, Math.round(Number(score) || 0))); }
