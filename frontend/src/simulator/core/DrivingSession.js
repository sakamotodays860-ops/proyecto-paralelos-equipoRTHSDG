const id = () => globalThis.crypto?.randomUUID?.() ?? `session-${Date.now()}-${Math.random().toString(36).slice(2)}`;
export class DrivingSession {
  constructor({ scenarioId = 'technical-test', routeId = null } = {}) {
    this.id = id(); this.scenarioId = scenarioId; this.routeId = routeId; this.status = 'preparing';
    this.events = []; this.eventIds = new Set(); this.startedAt = null; this.finishedAt = null;
  }
  record(type, data = {}, eventId = id()) {
    if (this.eventIds.has(eventId)) return false;
    this.eventIds.add(eventId); this.events.push(Object.freeze({ id: eventId, type, at: Date.now(), data: structuredClone(data) })); return true;
  }
  start() { if (this.status !== 'preparing') return false; this.status = 'driving'; this.startedAt = Date.now(); this.record('session-started'); return true; }
  pause() { if (this.status !== 'driving') return false; this.status = 'paused'; this.record('session-paused'); return true; }
  resume() { if (this.status !== 'paused') return false; this.status = 'driving'; this.record('session-resumed'); return true; }
  finish(reason = 'destination') { if (!['driving', 'paused'].includes(this.status)) return false; this.status = 'completed'; this.finishedAt = Date.now(); this.record(reason === 'destination' ? 'destination-reached' : 'session-finished', { reason }); return true; }
  abandon() { if (!['preparing', 'driving', 'paused'].includes(this.status)) return false; this.status = 'abandoned'; this.finishedAt = Date.now(); this.record('session-abandoned'); return true; }
  reset() { this.id = id(); this.status = 'preparing'; this.events = []; this.eventIds.clear(); this.startedAt = null; this.finishedAt = null; return this; }
}
