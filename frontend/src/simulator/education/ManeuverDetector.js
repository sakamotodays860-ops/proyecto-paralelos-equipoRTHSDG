const DEFAULT_CRITERIA = Object.freeze({
  minTurnAngleRad: 0.55,
  minTurnSpeedMps: 0.8,
  indicatorLeadDistanceM: 5,
  intersectionSafetyRadiusM: 6,
  roundaboutAngleToleranceRad: 0.22
});

/** Detects only configured training manoeuvres from measured vehicle poses. */
export class ManeuverDetector {
  constructor({ sessionId = 'session', intersections = [], roundabouts = [], criteria = {} } = {}) {
    this.criteria = { ...DEFAULT_CRITERIA, ...criteria };
    this.configure({ sessionId, intersections, roundabouts });
  }

  configure({ sessionId = this.sessionId, intersections = this.intersections ?? [], roundabouts = this.roundabouts ?? [] } = {}) {
    this.sessionId = sessionId;
    this.intersections = intersections.map((item) => ({ ...item, warned: false, visit: null, count: 0 }));
    this.roundabouts = roundabouts.map((item) => ({ ...item, warned: false, visit: null, count: 0 }));
    this.distanceTravelledM = 0;
    this.indicator = 'off';
    this.indicatorChangedAtM = null;
    this.indicatorEvents = 0;
    this.disposed = false;
  }

  update({ previous, current, deltaSeconds = 0, indicator = 'off', trafficSnapshot = [] } = {}) {
    if (this.disposed || !previous || !current) return [];
    const beforeTravel = this.distanceTravelledM;
    const moved = Math.hypot(current.x - previous.x, current.z - previous.z);
    this.distanceTravelledM += Number.isFinite(moved) ? moved : 0;
    const output = [];
    if (indicator !== this.indicator) {
      this.indicator = indicator;
      this.indicatorChangedAtM = indicator === 'off' ? null : this.distanceTravelledM;
      this.indicatorEvents += 1;
      output.push(event(indicator === 'off' ? 'indicator-deactivated' : 'indicator-activated',
        this.sessionId, `indicator-${this.indicatorEvents}`, { side: indicator, source: 'driver-input' }));
    }
    for (const intersection of this.intersections) this.updateIntersection(intersection, previous, current, trafficSnapshot, output);
    for (const roundabout of this.roundabouts) this.updateRoundabout(roundabout, previous, current, trafficSnapshot, output);
    return output;
  }

  updateIntersection(config, previous, current, traffic, output) {
    const center = config.center;
    const distance = Math.hypot(current.x - center[0], current.z - center[1]);
    const previousDistance = Math.hypot(previous.x - center[0], previous.z - center[1]);
    if (!config.warned && distance <= (config.approachWarningM ?? 24)) {
      config.warned = true;
      output.push(event('intersection-approaching', this.sessionId, config.id, { intersectionId: config.id,
        distanceM: round(distance), source: config.source ?? 'simulated-educational', verified: false }));
    }
    if (!config.visit && distance <= (config.zoneRadiusM ?? 9) && previousDistance > distance) {
      config.count += 1;
      config.visit = { id: `${this.sessionId}:${config.id}:${config.count}`, started: false, unsafe: false,
        startHeading: current.heading, startX: current.x, startZ: current.z, startDistanceM: this.distanceTravelledM,
        direction: null, indicatorStatus: null, unsafeReported: false };
    }
    const visit = config.visit;
    if (!visit) return;
    const dx = current.x - visit.startX, dz = current.z - visit.startZ;
    const angle = current.heading - visit.startHeading;
    if (!visit.started && Math.abs(angle) >= (config.minTurnAngleRad ?? this.criteria.minTurnAngleRad)
      && this.distanceTravelledM - visit.startDistanceM >= (config.turnDistanceM ?? 1.2)
      && Math.abs(current.speedMps ?? 0) >= this.criteria.minTurnSpeedMps) {
      visit.started = true;
      visit.direction = angle > 0 ? 'right' : 'left';
      visit.turnStartDistanceM = this.distanceTravelledM;
      visit.indicatorStatus = this.indicatorStatus(visit.direction, visit.turnStartDistanceM);
      output.push(event('turn-started', this.sessionId, visit.id, { maneuverId: visit.id, direction: visit.direction,
        indicatorStatus: visit.indicatorStatus, source: config.source ?? 'simulated-educational', verified: false }));
    }
    if (!visit.unsafeReported && distance <= (config.conflictRadiusM ?? this.criteria.intersectionSafetyRadiusM)
      && hasConflictNear(traffic, current, config.conflictRadiusM ?? this.criteria.intersectionSafetyRadiusM)) {
      visit.unsafe = true; visit.unsafeReported = true;
      output.push(event('unsafe-intersection-entry', this.sessionId, visit.id, { maneuverId: visit.id,
        intersectionId: config.id, conflictDetected: true, source: config.source ?? 'simulated-educational', verified: false }));
    }
    if (visit.started && this.isBranchExit(config, visit, current)) {
      const expected = config.expectedDirection ?? 'left';
      const correctlyDirected = visit.direction === expected;
      visit.indicatorStatus = this.indicatorStatus(visit.direction, visit.turnStartDistanceM);
      if (!correctlyDirected) output.push(event('turn-wrong-direction', this.sessionId, visit.id, { maneuverId: visit.id,
        expectedDirection: expected, actualDirection: visit.direction, source: config.source ?? 'simulated-educational', verified: false }));
      if (visit.indicatorStatus !== 'correct') output.push(indicatorEvent(visit.indicatorStatus, this.sessionId, visit.id, config));
      output.push(event('turn-completed', this.sessionId, visit.id, { maneuverId: visit.id, expectedDirection: expected,
        actualDirection: visit.direction, correctlyDirected, safelyEntered: !visit.unsafe,
        indicatorStatus: visit.indicatorStatus, source: config.source ?? 'simulated-educational', verified: false }));
      config.visit = null; config.warned = false; return;
    }
    const passedStraight = current.z < center[1] - (config.straightExitM ?? 10)
      && Math.abs(current.x - center[0]) <= (config.straightToleranceM ?? 3.1);
    if (passedStraight) {
      output.push(event(visit.started ? 'turn-cancelled' : 'turn-straight', this.sessionId, visit.id, {
        maneuverId: visit.id, expectedDirection: config.expectedDirection ?? null,
        source: config.source ?? 'simulated-educational', verified: false }));
      config.visit = null; config.warned = false;
    }
  }

  isBranchExit(config, visit, current) {
    const dx = current.x - config.center[0], dz = current.z - config.center[1];
    // Complete only on the configured destination branch; the measured turn
    // direction remains a separate correctness outcome.
    const branchDirection = config.expectedDirection ?? visit.direction;
    const side = branchDirection === 'left' ? -1 : 1;
    return dx * side >= (config.exitLateralM ?? 4.6) && Math.abs(dz) <= (config.exitCorridorM ?? 9);
  }

  updateRoundabout(config, previous, current, traffic, output) {
    const center = config.center, entry = config.entryPosition;
    const entryDistance = Math.hypot(current.x - entry[0], current.z - entry[1]);
    if (!config.warned && entryDistance <= (config.approachWarningM ?? 22)) {
      config.warned = true;
      output.push(event('roundabout-approaching', this.sessionId, config.id, { roundaboutId: config.id,
        distanceM: round(entryDistance), source: config.source ?? 'simulated-educational', verified: false }));
    }
    if (!config.visit && entryDistance <= (config.entryRadiusM ?? 2.6)) {
      config.count += 1;
      const conflict = hasConflictNear(traffic, current, config.entrySafetyRadiusM ?? 7);
      const angle = Math.atan2(current.z - center[1], current.x - center[0]);
      config.visit = { id: `${this.sessionId}:${config.id}:${config.count}`, safeEntry: !conflict, lastAngle: angle,
        angularProgress: 0, wrongWayReported: false, laneViolationReported: false };
      output.push(event(conflict ? 'roundabout-unsafe-entry' : 'roundabout-entry', this.sessionId, config.visit.id, {
        maneuverId: config.visit.id, roundaboutId: config.id, conflictDetected: conflict,
        source: config.source ?? 'simulated-educational', verified: false }));
    }
    const visit = config.visit;
    if (!visit) return;
    const radius = Math.hypot(current.x - center[0], current.z - center[1]);
    const angle = Math.atan2(current.z - center[1], current.x - center[0]);
    const angularStep = wrapAngle(angle - visit.lastAngle);
    if (radius >= (config.trackInnerRadiusM ?? 3.5) && radius <= (config.trackOuterRadiusM ?? 8.5)) visit.angularProgress += angularStep;
    visit.lastAngle = angle;
    // In world XZ coordinates positive angular progress leaves the central island
    // on the driver's left for the configured right-hand circulation path.
    if (!visit.wrongWayReported && visit.angularProgress < -(config.wrongWayToleranceRad ?? this.criteria.roundaboutAngleToleranceRad)) {
      visit.wrongWayReported = true;
      output.push(event('roundabout-wrong-direction', this.sessionId, visit.id, { maneuverId: visit.id,
        angularProgressRad: visit.angularProgress, source: config.source ?? 'simulated-educational', verified: false }));
    }
    const exit = config.exitPosition;
    const inExitCorridor = Math.hypot(current.x - exit[0], current.z - exit[1]) <= (config.exitCorridorStartM ?? 3.5)
      || (config.exitAxis === 'east' && current.x >= center[0] + (config.exitCorridorStartM ?? config.trackInnerRadiusM ?? 3.5)
        && Math.abs(current.z - exit[1]) <= (config.exitCorridorM ?? 4.5));
    if (!visit.laneViolationReported && !inExitCorridor
      && (radius < (config.trackInnerRadiusM ?? 3.5) || radius > (config.trackOuterRadiusM ?? 8.5))) {
      visit.laneViolationReported = true;
      output.push(event('roundabout-path-deviation', this.sessionId, visit.id, { maneuverId: visit.id,
        radialDistanceM: round(radius), source: config.source ?? 'simulated-educational', verified: false }));
    }
    const atExit = current.x >= exit[0] && Math.abs(current.z - exit[1]) <= (config.exitCorridorM ?? 4.5);
    if (!atExit || visit.angularProgress < (config.minimumExitProgressRad ?? 0.75)) return;
    const exitIndicator = this.indicatorStatusAtDistance(config.exitIndicator ?? 'right', this.distanceTravelledM);
    const circulationCorrect = !visit.wrongWayReported;
    if ((config.requireExitIndicator ?? true) && exitIndicator !== 'correct') {
      output.push(event(`roundabout-exit-indicator-${exitIndicator}`, this.sessionId, visit.id, { maneuverId: visit.id,
        expectedIndicator: config.exitIndicator ?? 'right', indicatorStatus: exitIndicator,
        source: 'simulated-educational', verified: false }));
    }
    output.push(event('roundabout-exit', this.sessionId, visit.id, { maneuverId: visit.id, safeEntry: visit.safeEntry,
      circulationCorrect, pathClear: !visit.laneViolationReported, indicatorStatus: exitIndicator,
      source: config.source ?? 'simulated-educational', verified: false }));
    config.visit = null; config.warned = false;
  }

  indicatorStatus(expectedSide, maneuverStartDistance) {
    if (this.indicator !== expectedSide || this.indicatorChangedAtM == null) return this.indicator === 'off' ? 'missing' : 'wrong';
    const lead = maneuverStartDistance - this.indicatorChangedAtM;
    return lead >= this.criteria.indicatorLeadDistanceM ? 'correct' : 'late';
  }

  indicatorStatusAtDistance(expectedSide, distanceM) {
    if (this.indicator !== expectedSide || this.indicatorChangedAtM == null) return this.indicator === 'off' ? 'missing' : 'wrong';
    return distanceM - this.indicatorChangedAtM >= this.criteria.indicatorLeadDistanceM ? 'correct' : 'late';
  }

  reset(sessionId = this.sessionId) {
    this.configure({ sessionId, intersections: this.intersections, roundabouts: this.roundabouts });
  }
  dispose() { this.disposed = true; this.intersections.length = 0; this.roundabouts.length = 0; }
}

function hasConflictNear(snapshot = [], position, radius) {
  return snapshot.some((item) => item?.conflict === true ||
    (Number.isFinite(item?.x) && Number.isFinite(item?.z) && Math.hypot(item.x - position.x, item.z - position.z) <= radius));
}
function indicatorEvent(status, sessionId, id, config) {
  const type = status === 'wrong' ? 'turn-indicator-wrong' : status === 'late' ? 'turn-indicator-late' : 'turn-indicator-missing';
  return event(type, sessionId, id, { maneuverId: id, expectedDirection: config.expectedDirection,
    indicatorStatus: status, source: config.source ?? 'simulated-educational', verified: false });
}
function event(type, sessionId, id, data) { return { id: `${type}:${sessionId}:${id}`, type, ruleId: ruleFor(type), at: Date.now(), data }; }
function ruleFor(type) { return type.startsWith('roundabout') ? 'roundabout' : type.includes('indicator') ? 'turn-indicator' : 'intersection-priority'; }
function wrapAngle(angle) { while (angle > Math.PI) angle -= Math.PI * 2; while (angle < -Math.PI) angle += Math.PI * 2; return angle; }
function round(value) { return Math.round(value * 10) / 10; }
