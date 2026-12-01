import test from 'node:test';
import assert from 'node:assert/strict';
import { AudioManager, DEFAULT_AUDIO_SETTINGS, loadAudioSettings } from '../src/game/AudioManager.js';
import { AmbientAudioController, TrafficAudioController, VehicleAudioController } from '../src/simulator/audio/DrivingAudioControllers.js';

class Param {
  constructor(value = 0) { this.value = value; }
  setValueAtTime(value) { this.value = value; }
  linearRampToValueAtTime(value) { this.value = value; }
  exponentialRampToValueAtTime(value) { this.value = value; }
  setTargetAtTime(value) { this.value = value; }
}
class AudioNode {
  constructor() { this.gain = new Param(1); this.frequency = new Param(440); this.pan = new Param(); this.Q = new Param(); this.connections = []; this.started = 0; this.stopped = 0; this.type = ''; }
  connect(node) { this.connections.push(node); return node; }
  start() { this.started += 1; }
  stop() { this.stopped += 1; }
}
class FakeAudioContext {
  constructor() { this.state = 'suspended'; this.currentTime = 0; this.destination = new AudioNode(); this.nodes = []; }
  createGain() { const node = new AudioNode(); this.nodes.push(node); return node; }
  createOscillator() { const node = new AudioNode(); this.nodes.push(node); return node; }
  createBiquadFilter() { const node = new AudioNode(); this.nodes.push(node); return node; }
  createStereoPanner() { const node = new AudioNode(); this.nodes.push(node); return node; }
  resume() { this.state = 'running'; return Promise.resolve(); }
  close() { this.state = 'closed'; return Promise.resolve(); }
}

function withFakeAudio(run) {
  const previous = globalThis.AudioContext;
  globalThis.AudioContext = FakeAudioContext;
  return Promise.resolve().then(run).finally(() => {
    if (previous === undefined) delete globalThis.AudioContext; else globalThis.AudioContext = previous;
  });
}

test('audio preferences add engine and environment volumes without breaking legacy stored values', () => {
  assert.deepEqual(loadAudioSettings({ getItem: () => '{"master":44,"effects":22}' }), {
    ...DEFAULT_AUDIO_SETTINGS, master: 44, effects: 22
  });
});

test('shared audio context resumes only on request and reuses one continuous engine source', () => withFakeAudio(async () => {
  const manager = new AudioManager({ getItem: () => null, setItem() {} });
  assert.equal(manager.getDiagnostics().contextState, 'not-created');
  assert.equal(await manager.unlock(), true);
  assert.equal(manager.getDiagnostics().contextState, 'running');
  manager.updateDrivingEngine({ speedMps: 0, accelerate: false });
  const firstFrequency = manager.engineOsc.frequency.value;
  const oscillatorCount = manager.context.nodes.filter((node) => node.started).length;
  manager.updateDrivingEngine({ speedMps: 0, accelerate: true });
  for (let step = 0; step < 120; step += 1) manager.updateDrivingEngine({ speedMps: step / 15, accelerate: step % 4 === 0, gear: step > 60 ? 'R' : 'D' });
  assert.ok(manager.engineOsc.frequency.value > firstFrequency);
  assert.equal(manager.context.nodes.filter((node) => node.started).length, oscillatorCount);
  manager.stopEngine(); assert.equal(manager.getDiagnostics().engineActive, false);
  manager.destroy(); assert.equal(manager.context, null);
}));

test('horn is held and released using two persistent oscillators', () => withFakeAudio(async () => {
  const manager = new AudioManager({ getItem: () => null, setItem() {} }); await manager.unlock();
  assert.equal(manager.startHorn(), true); assert.equal(manager.startHorn(), false);
  assert.equal(manager.hornOscillators.length, 2); assert.equal(manager.getDiagnostics().hornActive, true);
  manager.stopHorn(); assert.equal(manager.getDiagnostics().hornActive, false); assert.equal(manager.hornOscillators, null);
  manager.destroy();
}));

test('near traffic uses one attenuated source and distant traffic fades it out', () => withFakeAudio(async () => {
  const manager = new AudioManager({ getItem: () => null, setItem() {} }); await manager.unlock();
  manager.updateTrafficAudio({ player: { x: 0, z: 0 }, vehicles: [{ x: 8, z: 0, speedMps: 4 }, { x: 20, z: 0, speedMps: 3 }] });
  assert.equal(manager.getDiagnostics().trafficSources, 1); assert.equal(manager.getDiagnostics().trafficNearestMeters, 8);
  manager.updateTrafficAudio({ player: { x: 0, z: 0 }, vehicles: [{ x: 90, z: 0 }] });
  assert.equal(manager.getDiagnostics().trafficSources, 0);
  manager.destroy();
}));

test('ambient controller selects and releases a simulated geographic profile', () => withFakeAudio(async () => {
  const manager = new AudioManager({ getItem: () => null, setItem() {} }); await manager.unlock();
  const ambient = new AmbientAudioController(manager); ambient.start('mercado-petrolero');
  assert.equal(manager.getDiagnostics().ambientProfile, 'mercado-petrolero');
  ambient.stop(); assert.equal(manager.getDiagnostics().ambientProfile, null);
  ambient.dispose(); manager.destroy();
}));

test('vehicle controller brakes its cue once per braking input and stops on pause', async () => {
  const cues = []; const audio = { async unlock() { return true; }, updateDrivingEngine() {}, playSfx: (name) => cues.push(name),
    startHorn() {}, stopHorn() {}, stopEngine() {}, updateTrafficAudio() {}, setUrbanAmbience() {}, playIndicatorTick() {}, audioState: {} };
  const vehicle = new VehicleAudioController(audio); await vehicle.activate();
  vehicle.update({ state: { speedMps: 8, gear: 'D' }, input: {}, deltaSeconds: 0.016 });
  vehicle.update({ state: { speedMps: 7.8, gear: 'D' }, input: { brake: true }, deltaSeconds: 0.016 });
  vehicle.update({ state: { speedMps: 7.6, gear: 'D' }, input: { brake: true }, deltaSeconds: 0.016 });
  assert.equal(cues.filter((cue) => cue === 'brake').length, 1);
  vehicle.pause(); assert.equal(vehicle.active, false);
  vehicle.dispose();
});

test('traffic controller samples at a bounded interval and ambient profiles can change route', () => {
  let reads = 0, traffic = 0; const audio = { updateTrafficAudio() { traffic += 1; }, setUrbanAmbience(id) { this.profile = id; } };
  const controller = new TrafficAudioController(audio); controller.setActive(true);
  controller.update(1 / 60, {}, () => { reads += 1; return []; });
  controller.update(1 / 60, {}, () => { reads += 1; return []; });
  for (let i = 0; i < 8; i += 1) controller.update(1 / 60, {}, () => { reads += 1; return []; });
  assert.ok(reads <= 2); assert.ok(traffic <= 2); controller.dispose();
  const ambient = new AmbientAudioController(audio); ambient.start('ruta-9'); ambient.setRoute('centro-yacuiba');
  assert.equal(audio.profile, 'centro-yacuiba'); ambient.dispose();
});
