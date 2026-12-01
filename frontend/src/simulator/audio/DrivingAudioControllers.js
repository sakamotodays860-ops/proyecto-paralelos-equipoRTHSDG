/** Small adapters over the application's shared AudioManager. */
export class VehicleAudioController {
  constructor(audioManager) {
    this.audio = audioManager; this.active = false; this.previousSpeed = 0;
    this.brakeCueActive = false; this.lastSignalBucket = -1; this.lastCollisionKey = null;
  }
  async activate() { const unlocked = await this.audio?.unlock(); this.active = Boolean(unlocked); return this.active; }
  update({ state, input, deltaSeconds = 1 / 60, blinkTime = 0 }) {
    if (!this.active || !state) return;
    this.audio.updateDrivingEngine({ speedMps: state.speedMps, accelerate: Boolean(input?.accelerate), gear: state.gear, active: true });
    const deceleration = (this.previousSpeed - Math.abs(state.speedMps)) / Math.max(0.001, deltaSeconds);
    const braking = Boolean(input?.brake) && Math.abs(state.speedMps) > 2 && deceleration > 1.1;
    if (braking && !this.brakeCueActive) this.audio.playSfx('brake');
    this.brakeCueActive = Boolean(input?.brake) && Math.abs(state.speedMps) > 1;
    this.previousSpeed = Math.abs(state.speedMps);
    const signal = state.hazards ? 'hazards' : state.signal;
    if (signal !== 'off') this.audio.playIndicatorTick(blinkTime);
    this.audio.audioState.signal = signal;
  }
  horn(held) { if (!this.active) return; held ? this.audio.startHorn() : this.audio.stopHorn(); }
  collision(key = 'collision') {
    if (!this.active || key === this.lastCollisionKey) return;
    this.lastCollisionKey = key; this.audio.playSfx('collision');
  }
  pause() { this.active = false; this.audio.stopEngine(); this.audio.stopHorn(); void this.audio.suspend?.(); }
  resume() { return this.activate(); }
  dispose() { this.pause(); this.previousSpeed = 0; this.brakeCueActive = false; this.lastCollisionKey = null; }
}

export class TrafficAudioController {
  constructor(audioManager) { this.audio = audioManager; this.elapsed = 0; this.active = false; }
  update(deltaSeconds, player, vehicles = []) {
    if (!this.active) return;
    this.elapsed += Math.max(0, deltaSeconds);
    if (this.elapsed < 0.12) return;
    this.elapsed %= 0.12;
    const snapshot = typeof vehicles === 'function' ? vehicles() : vehicles;
    this.audio.updateTrafficAudio({ player, vehicles: snapshot.length > 8 ? snapshot.slice(0, 8) : snapshot, enabled: true });
  }
  setActive(active) { this.active = Boolean(active); if (!this.active) this.audio.updateTrafficAudio({ enabled: false }); }
  dispose() { this.setActive(false); this.elapsed = 0; }
}

export class AmbientAudioController {
  constructor(audioManager) { this.audio = audioManager; this.routeId = null; this.active = false; }
  start(routeId) { this.routeId = routeId; this.active = true; this.audio.setUrbanAmbience(routeId, true); }
  stop() { this.active = false; this.audio.setUrbanAmbience(this.routeId, false); }
  setRoute(routeId) { if (this.routeId === routeId) return; this.routeId = routeId; if (this.active) this.audio.setUrbanAmbience(routeId, true); }
  dispose() { this.stop(); this.routeId = null; }
}
