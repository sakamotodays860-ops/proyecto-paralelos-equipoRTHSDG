/** Trajectory-only observations for the geographic preview; never asserts a legal maneuver. */
export class GeographicEducationObserver {
  constructor({ routeId, turnThresholdRad = 0.55, stableSeconds = 0.45 } = {}) {
    this.routeId = routeId;
    this.turnThresholdRad = turnThresholdRad;
    this.stableSeconds = stableSeconds;
    this.sequence = 0;
    this.reset();
  }

  update(previous, current, deltaSeconds = 0, indicator = 'off') {
    if (this.disposed || !previous || !current) return [];
    const delta = wrapAngle(Number(current.heading) - Number(previous.heading));
    const moved = Math.hypot(current.x - previous.x, current.z - previous.z);
    const moving = Math.abs(Number(current.speedMps) || 0) >= 1.2 && moved > 0.001;
    if (!this.turn && moving && Math.abs(delta) > 0.006) {
      this.turn = { angle: 0, stable: 0, startX: previous.x, startZ: previous.z, indicator };
    }
    if (!this.turn) return [];
    const events = [];
    if (moving) {
      this.turn.angle += delta;
      this.turn.stable = 0;
      if (!this.turn.reported && Math.abs(this.turn.angle) >= this.turnThresholdRad) {
        this.turn.reported = true;
        this.sequence += 1;
        events.push(this.event('geographic-turn-observed', current, {
          maneuverId: `${this.routeId}:${this.sequence}`,
          direction: this.turn.angle > 0 ? 'right' : 'left',
          angleRad: round(this.turn.angle),
          indicator,
          source: 'vehicle-trajectory-observation',
          verified: false
        }));
      }
    } else {
      this.turn.stable += Math.max(0, Math.min(0.1, Number(deltaSeconds) || 0));
      if (this.turn.stable >= this.stableSeconds) {
        if (this.turn.reported) events.push(this.event('geographic-turn-settled', current, {
          direction: this.turn.angle > 0 ? 'right' : 'left', angleRad: round(this.turn.angle),
          source: 'vehicle-trajectory-observation', verified: false
        }));
        this.turn = null;
      }
    }
    return events;
  }

  event(type, position, data) {
    return { id: `${type}:${this.routeId}:${this.sequence}`, type, at: Date.now(),
      data: { ...data, routeId: this.routeId, x: position.x, z: position.z } };
  }

  reset() { this.turn = null; this.sequence = 0; }
  dispose() { this.disposed = true; this.reset(); }
}

function wrapAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}
function round(value) { return Math.round(value * 1000) / 1000; }
