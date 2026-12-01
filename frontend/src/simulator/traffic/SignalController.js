const DEFAULT_PHASES = Object.freeze([
  { group: 'major', state: 'green', seconds: 10 },
  { group: 'major', state: 'yellow', seconds: 2.5 },
  { group: 'all', state: 'red', seconds: 1 },
  { group: 'minor', state: 'green', seconds: 7 },
  { group: 'minor', state: 'yellow', seconds: 2 },
  { group: 'all', state: 'red', seconds: 1 }
]);

/** Deterministic, shared phase clock for explicitly simulated intersections. */
export class SignalController {
  constructor(intersections = []) {
    this.timeSeconds = 0;
    this.disposed = false;
    this.intersections = intersections.map((intersection) => ({
      ...intersection,
      phases: (intersection.phases?.length ? intersection.phases : DEFAULT_PHASES).map((phase) => ({ ...phase })),
      phaseIndex: Math.max(0, Math.min(intersection.initialPhaseIndex ?? 0, (intersection.phases?.length || DEFAULT_PHASES.length) - 1)),
      phaseElapsedSeconds: 0,
      transitionCount: 0
    }));
    this.byNodeKey = new Map(this.intersections.map((intersection) => [intersection.nodeKey, intersection]));
  }

  update(deltaSeconds) {
    if (this.disposed) return;
    const delta = Math.max(0, Math.min(5, Number(deltaSeconds) || 0));
    if (!delta) return;
    this.timeSeconds += delta;
    for (const intersection of this.intersections) {
      let remaining = delta;
      while (remaining > 0) {
        const phase = intersection.phases[intersection.phaseIndex];
        const phaseRemaining = Math.max(0, phase.seconds - intersection.phaseElapsedSeconds);
        const step = Math.min(remaining, phaseRemaining || phase.seconds);
        intersection.phaseElapsedSeconds += step;
        remaining -= step;
        if (intersection.phaseElapsedSeconds >= phase.seconds - 1e-9) {
          intersection.phaseIndex = (intersection.phaseIndex + 1) % intersection.phases.length;
          intersection.phaseElapsedSeconds = 0;
          intersection.transitionCount += 1;
        }
      }
    }
  }

  getState(nodeKey, roadId) {
    const intersection = this.byNodeKey.get(nodeKey);
    if (!intersection) return null;
    const group = intersection.groupByWayId.get(String(roadId));
    if (!group) return null;
    const phase = intersection.phases[intersection.phaseIndex];
    const state = phase.group === 'all' ? 'red' : phase.group === group ? phase.state : 'red';
    return { state, group, nodeKey, osmNodeId: intersection.osmNodeId, intersectionId: intersection.id,
      source: 'simulated-educational', phaseIndex: intersection.phaseIndex, transitionCount: intersection.transitionCount };
  }

  isPedestrianWalkOpen(nodeKey) {
    const intersection = this.byNodeKey.get(nodeKey);
    return Boolean(intersection?.phases[intersection.phaseIndex]?.pedestrianWalk);
  }

  getTrafficSignals() {
    const states = [];
    for (const intersection of this.intersections) {
      for (const roadId of intersection.groupByWayId.keys()) {
        states.push({ roadId, ...this.getState(intersection.nodeKey, roadId), coordinate: intersection.position });
      }
    }
    return states;
  }

  getSnapshot() {
    return this.intersections.map((intersection) => ({ id: intersection.id, osmNodeId: intersection.osmNodeId,
      nodeKey: intersection.nodeKey, phase: { ...intersection.phases[intersection.phaseIndex] },
      phaseIndex: intersection.phaseIndex, phaseElapsedSeconds: intersection.phaseElapsedSeconds,
      transitionCount: intersection.transitionCount, source: 'simulated-educational' }));
  }

  dispose() {
    this.disposed = true;
    this.intersections.length = 0;
    this.byNodeKey.clear();
  }
}

export function defaultSignalPhases(durations = {}) {
  const { majorGreen = 10, majorYellow = 2.5, minorGreen = 7, minorYellow = 2, clearance = 1 } = durations;
  return [
    { group: 'major', state: 'green', seconds: majorGreen },
    { group: 'major', state: 'yellow', seconds: majorYellow },
    { group: 'all', state: 'red', seconds: clearance },
    { group: 'minor', state: 'green', seconds: minorGreen },
    { group: 'minor', state: 'yellow', seconds: minorYellow },
    { group: 'all', state: 'red', seconds: clearance }
  ];
}
