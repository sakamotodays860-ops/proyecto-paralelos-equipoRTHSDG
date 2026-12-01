import test from 'node:test';
import assert from 'node:assert/strict';
import { ParkingManeuverDetector } from '../src/simulator/parking/ParkingManeuverDetector.js';
import { angleDifference, axisAngleDifference, orientedRectangle, rectangleContains, rectanglesOverlap } from '../src/simulator/parking/ParkingGeometry.js';
import { TECHNICAL_PARKING_SCENARIO, TECHNICAL_PARALLEL_PARKING_SCENARIO,
  TECHNICAL_REVERSE_PARKING_SCENARIO } from '../src/simulator/world/ParkingTrainingScenario.js';
import { DrivingRuleEngine } from '../src/simulator/education/DrivingRuleEngine.js';
import { UrbanDrivingView } from '../src/components/UrbanDrivingView.js';
import { TECHNICAL_SCENARIO } from '../src/simulator/world/TechnicalTestScenario.js';

const layout = TECHNICAL_PARKING_SCENARIO.parkingLayout;
const goal = { x: layout.slot.center[0], z: layout.slot.center[1], heading: layout.slot.heading,
  speedMps: 0, gear: 'D' };
const detector = (sessionId = 'test') => new ParkingManeuverDetector({ sessionId, config: layout });

test('oriented vehicle footprint must fit fully inside a rotated stall', () => {
  const slot = orientedRectangle(layout.slot.center, layout.slot.lengthM, layout.slot.widthM, layout.slot.heading);
  const correct = orientedRectangle([goal.x, goal.z], layout.vehicleFootprint.lengthM, layout.vehicleFootprint.widthM, goal.heading);
  const partlyOutside = orientedRectangle([12.2, goal.z], layout.vehicleFootprint.lengthM, layout.vehicleFootprint.widthM, goal.heading);
  assert.equal(rectangleContains(slot, correct, layout.positionMarginM), true);
  assert.equal(rectangleContains(slot, partlyOutside, layout.positionMarginM), false);
  assert.equal(angleDifference(-Math.PI / 2, Math.PI / 2), Math.PI);
  assert.equal(axisAngleDifference(-Math.PI / 2, Math.PI / 2), 0);
});

test('correct parking requires full footprint, aligned heading, complete stop and configured handbrake', () => {
  const practice = detector('successful');
  assert.equal(practice.update({ current: goal }).events.some(({ type }) => type === 'parking-completed'), false);
  const result = practice.update({ current: goal, parkingBrake: true });
  const completed = result.events.find(({ type }) => type === 'parking-completed');
  assert.ok(completed);
  assert.equal(completed.data.positionValid, true);
  assert.equal(completed.data.orientationValid, true);
  assert.equal(completed.data.stopped, true);
  assert.equal(completed.data.parkingBrake, true);
  assert.equal(practice.finalize(goal, true), null);
});

test('wrong position, orientation, motion, or unsecured vehicle cannot complete the stall', () => {
  for (const current of [
    { ...goal, x: 12.2 },
    { ...goal, heading: 0 },
    { ...goal, speedMps: 0.3 }
  ]) {
    const practice = detector();
    assert.equal(practice.update({ current, parkingBrake: true }).events.some(({ type }) => type === 'parking-completed'), false);
  }
  const unsecured = detector();
  assert.equal(unsecured.update({ current: goal, parkingBrake: false }).status, 'secure');
  assert.equal(unsecured.finalize(goal, false).type, 'parking-attempt-failed');
  assert.equal(unsecured.finalize(goal, false), null);
});

test('contacts are typed, scored once per contact episode, and can rearm after separation', () => {
  const practice = detector();
  const obstacle = { id: 'parked-north', type: 'parked-vehicle' };
  assert.equal(practice.update({ current: { ...goal, z: -12 }, collisionContacts: [obstacle] }).events.filter(({ type }) => type === 'parking-collision').length, 1);
  assert.equal(practice.update({ current: { ...goal, z: -12 }, collisionContacts: [obstacle] }).events.filter(({ type }) => type === 'parking-collision').length, 0);
  assert.equal(practice.update({ current: goal }).events.filter(({ type }) => type === 'parking-collision').length, 0);
  const repeated = practice.update({ current: { ...goal, z: -12 }, collisionContacts: [obstacle] }).events.find(({ type }) => type === 'parking-collision');
  assert.equal(repeated.data.contactType, 'parked-vehicle');
  assert.equal(practice.collisionCount, 2);
});

test('approach, reverse, slow-speed warning and reset are reproducible', () => {
  const practice = detector('reset-test');
  const near = { ...goal, x: 10, z: 1, speedMps: -3, gear: 'R' };
  const first = practice.update({ current: near });
  assert.ok(first.events.some(({ type }) => type === 'parking-approaching'));
  assert.ok(first.events.some(({ type }) => type === 'parking-reverse-used'));
  assert.ok(first.events.some(({ type }) => type === 'parking-speed-high'));
  assert.equal(practice.update({ current: near }).events.length, 0);
  practice.reset('next-session');
  assert.ok(practice.update({ current: near }).events.every(({ id }) => id.includes('next-session')));
  assert.equal(practice.reverseReported, true);
});

test('parking evaluation integrates with existing score engine without enabling parking in other exercises', () => {
  const engine = new DrivingRuleEngine({ sessionId: 'parking-score', parking: layout });
  const safe = engine.update({ current: goal, parkingBrake: true });
  assert.ok(safe.events.some(({ type }) => type === 'parking-completed'));
  assert.equal(engine.evaluation.score, 100); // capped at 100
  assert.equal(engine.evaluation.positive.some(({ type }) => type === 'parking-completed'), true);
  engine.dispose();

  const normal = new DrivingRuleEngine({ sessionId: 'existing-exercise', stopSigns: TECHNICAL_SCENARIO.stopSigns });
  assert.equal(normal.update({ current: goal }).parking, undefined);
  normal.dispose();
});

test('a collision in the target stall prevents the perfect-parking reward', () => {
  const engine = new DrivingRuleEngine({ sessionId: 'collision-score', parking: layout });
  const result = engine.update({ current: goal, parkingBrake: true,
    collisionContacts: [{ id: 'stall-obstacle', type: 'parked-vehicle' }] });
  assert.ok(result.events.some(({ type }) => type === 'parking-collision'));
  assert.ok(result.events.some(({ type }) => type === 'parking-completed'));
  assert.equal(engine.evaluation.score, 88);
  assert.equal(engine.evaluation.positive.some(({ type }) => type === 'parking-completed'), false);
  engine.dispose();
});

test('modalities have independent synthetic layouts and preserve the original battery exercise', () => {
  assert.equal(TECHNICAL_PARKING_SCENARIO.parkingLayout.mode, 'battery');
  assert.equal(TECHNICAL_PARALLEL_PARKING_SCENARIO.parkingLayout.mode, 'parallel');
  assert.equal(TECHNICAL_REVERSE_PARKING_SCENARIO.parkingLayout.mode, 'reverse-battery');
  assert.equal(TECHNICAL_PARKING_SCENARIO.parkingLayout.slot.center[0], 10);
  assert.equal(TECHNICAL_PARKING_SCENARIO.parkingLayout.requireReverseEntry, false);
  assert.equal(TECHNICAL_PARALLEL_PARKING_SCENARIO.parkingLayout.requireReverseEntry, true);
  assert.equal(TECHNICAL_REVERSE_PARKING_SCENARIO.parkingLayout.requireReverseEntry, true);
});

test('reverse battery cannot complete from a front entry, but real reverse boundary entry completes', () => {
  const reverseConfig = TECHNICAL_REVERSE_PARKING_SCENARIO.parkingLayout;
  const frontEntry = new ParkingManeuverDetector({ sessionId: 'front-entry', config: reverseConfig });
  frontEntry.update({ current: { x: 10, z: -7, heading: Math.PI / 2, speedMps: 0, gear: 'D' }, parkingBrake: true });
  frontEntry.update({ current: { x: 10, z: -7, heading: -Math.PI / 2, speedMps: -0.5, gear: 'R' }, parkingBrake: true });
  assert.equal(frontEntry.reverseEntryObserved, false);
  assert.equal(frontEntry.completed, false);

  const backingIn = new ParkingManeuverDetector({ sessionId: 'backing-in', config: reverseConfig });
  const entry = backingIn.update({ current: { x: 7, z: -7, heading: -Math.PI / 2, speedMps: -1, gear: 'R' } });
  assert.ok(entry.events.some(({ type }) => type === 'parking-reverse-entry'));
  const completed = backingIn.update({ current: { x: 10, z: -7, heading: -Math.PI / 2, speedMps: 0, gear: 'R' }, parkingBrake: true });
  assert.ok(completed.events.some(({ type }) => type === 'parking-completed'));
  assert.equal(completed.events.find(({ type }) => type === 'parking-completed').data.reverseEntryValid, true);
});

test('parallel parking scores curb gap, longitudinal placement, signal and reverse entry', () => {
  const parallel = TECHNICAL_PARALLEL_PARKING_SCENARIO.parkingLayout;
  const practice = new ParkingManeuverDetector({ sessionId: 'parallel', config: parallel });
  practice.update({ current: { x: 3.5, z: -11.7, heading: 0, speedMps: 0, gear: 'D', signal: 'right' } });
  const entry = practice.update({ current: { x: 5.2, z: -6, heading: -0.2, speedMps: -0.7, gear: 'R', signal: 'right' } });
  assert.ok(entry.events.some(({ type }) => type === 'parking-reverse-entry'));
  const final = practice.update({ current: { x: 6, z: -4.5, heading: 0, speedMps: 0, gear: 'R', signal: 'right' }, parkingBrake: true });
  const success = final.events.find(({ type }) => type === 'parking-completed');
  assert.ok(success);
  assert.equal(success.data.positionValid, true);
  assert.equal(success.data.curbValid, true);
  assert.equal(success.data.reverseEntryValid, true);
  assert.equal(success.data.indicatorValid, true);

  const tooFar = new ParkingManeuverDetector({ sessionId: 'curb-gap', config: parallel });
  const far = tooFar.update({ current: { x: 5, z: -4.5, heading: 0, speedMps: 0, gear: 'D', signal: 'right' }, parkingBrake: true });
  assert.equal(far.curbValid, false);
  assert.equal(far.events.some(({ type }) => type === 'parking-completed'), false);

  const longitudinal = new ParkingManeuverDetector({ sessionId: 'longitudinal', config: parallel });
  const offset = longitudinal.update({ current: { x: 6, z: -7, heading: 0, speedMps: 0, gear: 'D', signal: 'right' }, parkingBrake: true });
  assert.equal(offset.longitudinalValid, false);
  assert.equal(offset.events.some(({ type }) => type === 'parking-completed'), false);
});

test('rotated separating-axis collision test detects real obstacle overlap, not distant objects', () => {
  const car = orientedRectangle([0, 0], 4, 2, Math.PI / 4);
  assert.equal(rectanglesOverlap(car, orientedRectangle([2, 0], 2, 2, 0)), true);
  assert.equal(rectanglesOverlap(car, orientedRectangle([20, 20], 2, 2, 0)), false);
});

test('parking view classifies occupied-car and curb contacts from the same vehicle footprint', () => {
  const view = Object.create(UrbanDrivingView.prototype);
  view.scenario = TECHNICAL_PARALLEL_PARKING_SCENARIO;
  view.parkingObstacleBoxes = view.scenario.parkingLayout.obstacles;
  const carContact = view.getParkingCollisionContacts({ x: 5.9, z: -16.5, heading: 0 });
  assert.deepEqual(carContact.map(({ id, type }) => ({ id, type })), [{ id: 'parallel-parked-rear', type: 'parked-vehicle' }]);
  const curbContact = view.getParkingCollisionContacts({ x: 7.2, z: -4.5, heading: 0 });
  assert.deepEqual(curbContact.map(({ id, type }) => ({ id, type })), [{ id: 'parallel-curb', type: 'curb' }]);
});
