const STOP_LINE_M = 4.2;
const WARNING_DISTANCE_M = 38;

/** Player-side warnings and red-light event detection; does not override steering or brakes. */
export class PlayerTrafficRules {
  constructor({ intersectionController, signalController, warningDistanceM = WARNING_DISTANCE_M } = {}) {
    this.intersectionController = intersectionController;
    this.signalController = signalController;
    this.warningDistanceM = warningDistanceM;
    this.activeWarnings = new Map();
    this.crossedApproaches = new Set();
    this.violationCount = 0;
    this.disposed = false;
    this.status = null;
  }

  update(previous, current) {
    if (this.disposed || !previous || !current) return { status: null, events: [] };
    const heading = directionFromHeading(current.heading);
    const previousHeading = directionFromHeading(previous.heading);
    let nearest = null;
    const events = [];
    for (const intersection of this.intersectionController.getSignalIntersections()) {
      const dx = intersection.position[0] - current.x, dz = intersection.position[1] - current.z;
      const forward = dx * heading[0] + dz * heading[1];
      const lateral = Math.abs(dx * heading[1] - dz * heading[0]);
      if (forward < -7 || forward > this.warningDistanceM + STOP_LINE_M || lateral > 7) continue;
      const approach = chooseApproach(intersection.approaches, heading);
      if (!approach) continue;
      const signal = this.signalController.getState(intersection.nodeKey, approach.roadId);
      if (!signal) continue;
      const distanceToLine = Math.max(0, forward - STOP_LINE_M);
      const warningKey = approach.id;
      const previousDx = intersection.position[0] - previous.x, previousDz = intersection.position[1] - previous.z;
      const previousForward = previousDx * previousHeading[0] + previousDz * previousHeading[1];
      const previousLateral = Math.abs(previousDx * previousHeading[1] - previousDz * previousHeading[0]);
      const crossedStopLine = previousForward - STOP_LINE_M > 0 && forward - STOP_LINE_M <= 0
        && previousLateral <= 7 && lateral <= 7;
      const priorWarning = this.activeWarnings.get(warningKey);
      if (crossedStopLine && signal.state === 'red' && priorWarning?.state === 'red' && !this.crossedApproaches.has(warningKey)) {
        this.crossedApproaches.add(warningKey);
        this.violationCount += 1;
        events.push({ type: 'traffic-signal-violation', intersectionId: intersection.id, osmNodeId: intersection.osmNodeId,
          approachId: approach.id, signalState: 'red', locationLocalXZ: [...intersection.position],
          distanceM: Math.round(distanceToLine), source: 'simulated-educational', osmVerified: false });
      }
      if (forward > 0) {
        const candidate = { intersectionId: intersection.id, osmNodeId: intersection.osmNodeId, position: [...intersection.position], approachId: approach.id,
          nodeKey: intersection.nodeKey, roadId: approach.roadId, group: approach.group, state: signal.state,
          distanceM: Math.round(distanceToLine), source: 'simulated-educational' };
        if (!nearest || forward < nearest.forward) nearest = { ...candidate, forward };
      }
      if (forward < -7) this.crossedApproaches.delete(warningKey);
    }
    if (nearest) {
      const stateChanged = this.activeWarnings.get(nearest.approachId)?.state !== nearest.state;
      if (stateChanged) events.push({ type: 'traffic-signal-state-observed', intersectionId: nearest.intersectionId,
        osmNodeId: nearest.osmNodeId, approachId: nearest.approachId, signalState: nearest.state,
        distanceM: nearest.distanceM, locationLocalXZ: [...nearest.position], source: nearest.source, osmVerified: false });
      this.activeWarnings.set(nearest.approachId, nearest);
      this.status = { ...nearest, visible: true, violationCount: this.violationCount,
        warning: nearest.state === 'red' ? 'Semáforo simulado en rojo: prepárate para detenerte.'
          : nearest.state === 'yellow' ? 'Semáforo simulado en amarillo: procede con precaución.'
            : 'Semáforo simulado en verde.' };
    } else {
      this.activeWarnings.clear();
      this.status = { visible: false, violationCount: this.violationCount, source: 'simulated-educational' };
    }
    return { status: this.status, events };
  }

  getStatus() { return this.status ? { ...this.status } : { visible: false, violationCount: this.violationCount }; }
  reset() { this.activeWarnings.clear(); this.crossedApproaches.clear(); this.violationCount = 0; this.status = null; }
  dispose() { this.disposed = true; this.activeWarnings.clear(); this.crossedApproaches.clear(); this.status = null; }
}

function chooseApproach(approaches, direction) {
  let best = null, score = -Infinity;
  for (const approach of approaches) {
    const alignment = approach.direction[0] * direction[0] + approach.direction[1] * direction[1];
    if (alignment > score) { score = alignment; best = approach; }
  }
  return score > 0.45 ? best : null;
}

function directionFromHeading(heading) { return [Math.sin(heading), -Math.cos(heading)]; }
