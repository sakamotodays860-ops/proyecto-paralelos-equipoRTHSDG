import test from 'node:test';
import assert from 'node:assert/strict';
import { actionForCode, CONTROL_MAP } from '../src/simulator/driving/DrivingControls.js';
import { createVehicleState, KMH_PER_MPS, speedKmh, stepVehicle, VEHICLE_CONFIG } from '../src/simulator/driving/UrbanVehicleModel.js';
import { DrivingSession } from '../src/simulator/core/DrivingSession.js';
import { ROUTES, validateRouteCatalog } from '../src/data/routes/RouteCatalog.js';
import { TECHNICAL_SCENARIO } from '../src/simulator/world/TechnicalTestScenario.js';
import { measureOpenRouteProgress } from '../src/simulator/navigation/RouteProgress.js';
import { ConePractice, crossedGate } from '../src/simulator/education/ConePractice.js';
import { TECHNICAL_CONE_SLALOM, TECHNICAL_CONE_PRECISION } from '../src/simulator/world/ConeCourseScenarios.js';
import { TECHNICAL_CONE_PARKING_SCENARIOS } from '../src/simulator/world/ParkingTrainingScenario.js';

test('urban controls map expected keys without binding browser navigation keys', () => {
  assert.equal(actionForCode('KeyW'), 'accelerate');
  assert.equal(actionForCode('ArrowUp'), 'accelerate');
  assert.equal(actionForCode('KeyS'), 'brakeReverse');
  assert.equal(actionForCode('ArrowDown'), 'brakeReverse');
  assert.equal(actionForCode('Space'), 'brake');
  assert.equal(actionForCode('KeyP'), 'parkingBrake');
  assert.equal(actionForCode('KeyA'), 'steerLeft');
  assert.equal(actionForCode('ArrowLeft'), 'steerLeft');
  assert.equal(actionForCode('KeyD'), 'steerRight');
  assert.equal(actionForCode('ArrowRight'), 'steerRight');
  assert.equal(actionForCode('KeyQ'), 'signalLeft');
  assert.equal(actionForCode('KeyH'), 'hazards');
  assert.equal(actionForCode('Escape'), null);
  assert.equal(Object.keys(CONTROL_MAP).length, 18);
});

test('speed conversion uses SI metres per second and km/h', () => {
  assert.equal(KMH_PER_MPS, 3.6);
  assert.equal(speedKmh(10), 36);
});

test('vehicle accelerates progressively, brakes, and respects the prototype cap', () => {
  const car = createVehicleState();
  const openBounds = { minX: -5, maxX: 5, minZ: -10000, maxZ: 50 };
  stepVehicle(car, { accelerate: true }, 1, openBounds);
  assert.ok(Math.abs(car.speedMps - 0.105) < 1e-12); // capped frame delta 50 ms
  for (let n = 0; n < 1000; n += 1) stepVehicle(car, { accelerate: true }, 1 / 60, openBounds);
  assert.ok(car.speedMps <= VEHICLE_CONFIG.maxSpeedMps);
  const before = car.speedMps;
  stepVehicle(car, { brake: true }, 0.1, openBounds);
  assert.ok(car.speedMps < before);
  assert.ok(Number.isFinite(car.x) && Number.isFinite(car.z) && Number.isFinite(car.heading));
});

test('reverse requires stationary gear selection and parking brake stops motion', () => {
  const car = createVehicleState();
  stepVehicle(car, { reverse: true }, 1 / 60);
  stepVehicle(car, { accelerate: true }, 0.1);
  assert.equal(car.gear, 'R');
  assert.ok(car.speedMps < 0);
  stepVehicle(car, { parkingBrake: true }, 0.5);
  assert.equal(car.speedMps, 0);
});

test('holding S brakes forward travel, shifts only after a full stop, then starts a controlled reverse', () => {
  const car = createVehicleState();
  const bounds = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };
  car.speedMps = 1.2;
  for (let index = 0; index < 8; index += 1) {
    stepVehicle(car, { brakeReverse: true }, 1 / 60, bounds);
    assert.equal(car.gear, 'D', 'the gear must not change while forward motion remains');
    assert.ok(car.speedMps >= 0);
  }
  for (let index = 0; index < 90; index += 1) stepVehicle(car, { brakeReverse: true }, 1 / 60, bounds);
  assert.equal(car.gear, 'R');
  assert.ok(car.speedMps < 0);
  assert.ok(Math.abs(car.speedMps) <= VEHICLE_CONFIG.reverseMps);
  stepVehicle(car, {}, 1 / 60, bounds);
  assert.equal(car.reverseFromBrake, false, 'releasing S cancels the automatic reverse hold');
  assert.equal(car.gear, 'R', 'releasing the control does not silently toggle back into D');
});

test('service brake on Space stops without shifting or accelerating into reverse', () => {
  const car = createVehicleState(); car.speedMps = 0.8;
  const bounds = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };
  for (let index = 0; index < 90; index += 1) stepVehicle(car, { brake: true }, 1 / 60, bounds);
  assert.equal(car.gear, 'D'); assert.equal(car.speedMps, 0);
});

test('steering builds and centers progressively, reduces at speed and works in reverse', () => {
  const bounds = { minX: -100, maxX: 100, minZ: -100, maxZ: 100 };
  const lowSpeed = createVehicleState();
  stepVehicle(lowSpeed, { steerLeft: true }, 1 / 60, bounds);
  assert.ok(lowSpeed.steering < 0);
  assert.ok(lowSpeed.steering < VEHICLE_CONFIG.maxSteerRad);
  for (let index = 0; index < 30; index += 1) stepVehicle(lowSpeed, { steerLeft: true }, 1 / 60, bounds);
  const lowSpeedLock = Math.abs(lowSpeed.steering);
  for (let index = 0; index < 30; index += 1) stepVehicle(lowSpeed, {}, 1 / 60, bounds);
  assert.ok(Math.abs(lowSpeed.steering) < lowSpeedLock);
  const fast = createVehicleState(); fast.speedMps = 8;
  for (let index = 0; index < 30; index += 1) stepVehicle(fast, { steerLeft: true }, 1 / 60, bounds);
  assert.ok(Math.abs(fast.steering) < lowSpeedLock);
  const reverse = createVehicleState(); reverse.gear = 'R';
  for (let index = 0; index < 24; index += 1) stepVehicle(reverse, { accelerate: true, steerRight: true }, 1 / 60, bounds);
  const heading = reverse.heading;
  assert.ok(reverse.speedMps < 0);
  assert.notEqual(heading, 0);
});

test('urban sessions enforce lifecycle and deduplicate supplied event identifiers', () => {
  const session = new DrivingSession();
  assert.equal(session.status, 'preparing');
  assert.equal(session.start(), true);
  assert.equal(session.pause(), true);
  assert.equal(session.resume(), true);
  assert.equal(session.record('signal', { signal: 'left' }, 'stable-event-1'), true);
  assert.equal(session.record('signal', { signal: 'left' }, 'stable-event-1'), false);
  assert.equal(session.finish('destination'), true);
  assert.equal(session.status, 'completed');
  assert.equal(session.events.filter(({ type }) => type === 'signal').length, 1);
  assert.equal(session.abandon(), false);
});

test('session reset creates an empty preparation session with a fresh unique id', () => {
  const session = new DrivingSession();
  const firstId = session.id;
  session.start(); session.record('control-used', { action: 'accelerate' });
  session.reset();
  assert.notEqual(session.id, firstId);
  assert.equal(session.status, 'preparing');
  assert.deepEqual(session.events, []);
  assert.equal(session.start(), true);
});

test('open route progress advances to a destination without lap counting', () => {
  const start = { x: 0, z: 10 };
  const destination = { x: 0, z: -10, radiusM: 2 };
  assert.equal(measureOpenRouteProgress({ x: 0, z: 0 }, start, destination).distanceM, 10);
  assert.equal(measureOpenRouteProgress({ x: 0, z: -9 }, start, destination).arrived, true);
  assert.equal(measureOpenRouteProgress({ x: 0, z: -5 }, start, destination).arrived, false);
});

test('route catalog exposes three loadable candidate previews with honest validation status', () => {
  assert.equal(validateRouteCatalog(), true);
  assert.equal(ROUTES.length, 3);
  assert.ok(ROUTES.every(({ geometryStatus, geometry, thumbnail, distanceKm }) =>
    geometryStatus === 'prototype' && geometry && thumbnail && distanceKm > 0));
  assert.ok(ROUTES.every(({ validationStatus }) => validationStatus.includes('pending')));
  assert.equal(ROUTES.find(({ id }) => id === 'ruta-9').distanceKm, 0.60661);
});

test('technical scenario is synthetic and has an open destination rather than laps', () => {
  assert.equal(TECHNICAL_SCENARIO.id, 'technical-test');
  assert.match(TECHNICAL_SCENARIO.title, /no representa Yacuiba/);
  assert.equal(TECHNICAL_SCENARIO.destination.z, -56);
  assert.ok(!('laps' in TECHNICAL_SCENARIO));
});

test('cone practice allows one retry, records stable cone ids, and prevents a third attempt', () => {
  const practice = new ConePractice({ id: 'slalom', title: 'Slalom', checkpoints: ['g1'] });
  assert.deepEqual(practice.contact(['cone-a', 'cone-a']), { status: 'awaiting-retry', attempt: 1, coneIds: ['cone-a'] });
  assert.equal(practice.retry(), true);
  assert.equal(practice.checkpoint('g1'), true);
  assert.equal(practice.finish({ elapsedSeconds: 12 }), true);
  assert.equal(practice.status, 'passed');
  assert.equal(practice.retry(), false);
  assert.equal(practice.snapshot().attempts.length, 2);
});

test('ordered course gates require crossing their marked segment and course scenarios expose physical cones', () => {
  const gate = { from: [-2, 0], to: [2, 0] };
  assert.equal(crossedGate({ x: 0, z: 1 }, { x: 0, z: -1 }, gate), true);
  assert.equal(crossedGate({ x: 3, z: 1 }, { x: 3, z: -1 }, gate), false);
  assert.equal(TECHNICAL_CONE_SLALOM.trainingGates.length, 5);
  assert.equal(TECHNICAL_CONE_PRECISION.coneChallenge.speedZone.maxSpeedMps, 2.2);
  assert.equal(TECHNICAL_CONE_PARKING_SCENARIOS.length, 3);
  assert.ok(TECHNICAL_CONE_PARKING_SCENARIOS.every((scenario) => scenario.trainingCones.length === 4));
});
