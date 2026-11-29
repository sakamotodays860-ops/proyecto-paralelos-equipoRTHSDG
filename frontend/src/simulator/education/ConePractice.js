/** Attempt and ordered-gate state for the synthetic cone exercises. */
export class ConePractice {
  constructor({ id, title, maxAttempts = 2, checkpointIds = [], checkpoints = [], speedZone = null }) {
    this.id = id; this.title = title; this.maxAttempts = maxAttempts;
    this.checkpointIds = [...(checkpointIds.length ? checkpointIds : checkpoints)]; this.attempts = []; this.status = 'ready';
    this.speedZone = speedZone;
    this.startAttempt();
  }
  startAttempt() {
    this.currentAttempt = { number: this.attempts.length + 1, startedAt: Date.now(), contacts: [], checkpoints: [], elapsedSeconds: 0, speedZoneValid: true };
    this.status = 'running';
  }
  checkpoint(id) {
    if (this.status !== 'running') return false;
    if (this.checkpointIds[this.currentAttempt.checkpoints.length] !== id) return false;
    this.currentAttempt.checkpoints.push(id); return true;
  }
  contact(coneIds) {
    if (this.status !== 'running') return null;
    const unique = [...new Set(coneIds)].filter((id) => !this.currentAttempt.contacts.includes(id));
    if (!unique.length) return null;
    this.currentAttempt.contacts.push(...unique);
    this.attempts.push(this.currentAttempt);
    this.status = this.attempts.length >= this.maxAttempts ? 'failed' : 'awaiting-retry';
    return { status: this.status, attempt: this.attempts.length, coneIds: unique };
  }
  violation(reason) {
    if (this.status !== 'running') return null;
    this.currentAttempt.failureReason = String(reason || 'course-criteria');
    this.attempts.push(this.currentAttempt);
    this.status = this.attempts.length >= this.maxAttempts ? 'failed' : 'awaiting-retry';
    return { status: this.status, attempt: this.attempts.length, reason: this.currentAttempt.failureReason };
  }
  retry() {
    if (this.status !== 'awaiting-retry') return false;
    this.startAttempt(); return true;
  }
  finish({ elapsedSeconds = 0 } = {}) {
    if (this.status !== 'running' || this.currentAttempt.checkpoints.length !== this.checkpointIds.length || this.currentAttempt.speedZoneValid === false) return false;
    this.currentAttempt.elapsedSeconds = elapsedSeconds; this.attempts.push(this.currentAttempt); this.status = 'passed'; return true;
  }
  snapshot() { return { id: this.id, title: this.title, status: this.status, opportunitiesUsed: this.attempts.length + (this.status === 'running' ? 1 : 0), maxAttempts: this.maxAttempts, attempts: this.attempts.map((item) => ({ ...item, contacts: [...item.contacts], checkpoints: [...item.checkpoints] })) }; }
}

/** Check whether a vehicle's swept center crossed a marked gate segment. */
export function crossedGate(previous, current, gate) {
  const [x1, z1] = gate.from, [x2, z2] = gate.to;
  const side = (x, z) => (x2 - x1) * (z - z1) - (z2 - z1) * (x - x1);
  const a = side(previous.x, previous.z), b = side(current.x, current.z);
  if (a === 0 || b === 0 || Math.sign(a) === Math.sign(b)) return false;
  const t = a / (a - b), x = previous.x + (current.x - previous.x) * t, z = previous.z + (current.z - previous.z) * t;
  const length2 = (x2 - x1) ** 2 + (z2 - z1) ** 2;
  const projection = ((x - x1) * (x2 - x1) + (z - z1) * (z2 - z1)) / length2;
  return projection >= 0 && projection <= 1;
}
