import test from 'node:test';
import assert from 'node:assert/strict';
import { ManeuverDetector } from '../src/simulator/education/ManeuverDetector.js';
import { DriverEvaluation, DrivingRuleEngine } from '../src/simulator/education/DrivingRuleEngine.js';
import { actionForCode } from '../src/simulator/driving/DrivingControls.js';
import { UrbanPracticeController } from '../src/app/UrbanPracticeController.js';
import { createCar, disposeCarVisuals, updateCarVisuals } from '../src/game/Car.js';

const leftIntersection = { id: 'cross-left', center: [0, 0], expectedDirection: 'left', zoneRadiusM: 12,
  approachWarningM: 24, exitLateralM: 4.6, exitCorridorM: 9, conflictRadiusM: 6 };

function completeTurn({ signal = 'left', indicatorAt = 'early', trafficSnapshot = [] } = {}) {
  const detector = new ManeuverDetector({ sessionId: 'turn-test', intersections: [leftIntersection] });
  const events = [];
  let previous = { x: 0, z: 18, heading: 0, speedMps: 0 };
  let current = { ...previous, z: 17.8 };
  events.push(...detector.update({ previous, current, indicator: indicatorAt === 'early' ? signal : 'off' }));
  previous = current; current = { x: 0, z: 7, heading: 0, speedMps: 4 };
  events.push(...detector.update({ previous, current, indicator: ['early', 'near-turn', 'late'].includes(indicatorAt) ? signal : 'off' }));
  previous = current;
  if (indicatorAt === 'late') {
    current = { x: 0, z: 6.5, heading: 0, speedMps: 3 };
    events.push(...detector.update({ previous, current, indicator: signal })); previous = current;
  }
  current = { x: -1, z: 6, heading: -0.72, speedMps: 3 };
  events.push(...detector.update({ previous, current, indicator: indicatorAt === 'none' ? 'off' : signal, trafficSnapshot }));
  previous = current; current = { x: -5, z: 0, heading: -1.2, speedMps: 3 };
  events.push(...detector.update({ previous, current, indicator: indicatorAt === 'none' ? 'off' : signal, trafficSnapshot }));
  return { events, detector };
}

test('existing Q/E controls activate, switch and deactivate the existing indicators', () => {
  assert.equal(actionForCode('KeyQ'), 'signalLeft'); assert.equal(actionForCode('KeyE'), 'signalRight');
  const controller = { state: { signal: 'off' }, session: { record() {} }, updateHud() {} };
  UrbanPracticeController.prototype.toggle.call(controller, actionForCode('KeyQ')); assert.equal(controller.state.signal, 'left');
  UrbanPracticeController.prototype.toggle.call(controller, actionForCode('KeyE')); assert.equal(controller.state.signal, 'right');
  UrbanPracticeController.prototype.toggle.call(controller, actionForCode('KeyE')); assert.equal(controller.state.signal, 'off');
});

test('vehicle model blinks the requested amber side and both hazard sides', () => {
  const car = createCar('neon-starter');
  updateCarVisuals(car, { signal: 'left', signalBlinkTime: 0.1 });
  assert.ok(car.userData.turnSignalMaterials.left.every((material) => material.emissiveIntensity === 3));
  assert.ok(car.userData.turnSignalMaterials.right.every((material) => material.emissiveIntensity === 0.08));
  updateCarVisuals(car, { signal: 'right', signalBlinkTime: 0.1, hazards: true });
  assert.ok(car.userData.turnSignalMaterials.left.every((material) => material.emissiveIntensity === 3));
  assert.ok(car.userData.turnSignalMaterials.right.every((material) => material.emissiveIntensity === 3));
  updateCarVisuals(car, { signal: 'off', signalBlinkTime: 0.55, hazards: true });
  assert.ok(car.userData.turnSignalMaterials.left.every((material) => material.emissiveIntensity === 0.08));
  disposeCarVisuals(car);
});

test('measured left turn completes with the matching indicator activated in advance', () => {
  const { events } = completeTurn();
  assert.ok(events.some((entry) => entry.type === 'turn-started' && entry.data.direction === 'left'));
  const complete = events.find((entry) => entry.type === 'turn-completed');
  assert.equal(complete.data.correctlyDirected, true); assert.equal(complete.data.indicatorStatus, 'correct');
  const score = new DriverEvaluation(); score.record(complete); assert.equal(score.score, 100); assert.equal(score.getSummary().positiveActions, 1);
});

test('missing, contrary and late indicators are distinguished only after a measured turn', () => {
  assert.ok(completeTurn({ indicatorAt: 'none' }).events.some((entry) => entry.type === 'turn-indicator-missing'));
  assert.ok(completeTurn({ signal: 'right' }).events.some((entry) => entry.type === 'turn-indicator-wrong'));
  assert.ok(completeTurn({ indicatorAt: 'late' }).events.some((entry) => entry.type === 'turn-indicator-late'));
});

test('straight travel and a gentle curve do not create turn starts or indicator penalties', () => {
  const detector = new ManeuverDetector({ intersections: [leftIntersection] });
  const events = [];
  events.push(...detector.update({ previous: { x: 0, z: 13, heading: 0, speedMps: 4 }, current: { x: 0, z: 11, heading: 0, speedMps: 4 } }));
  events.push(...detector.update({ previous: { x: 0, z: 11, heading: 0, speedMps: 4 }, current: { x: 1, z: -11, heading: 0.3, speedMps: 4 } }));
  assert.ok(events.some((entry) => entry.type === 'turn-straight'));
  assert.equal(events.some((entry) => entry.type === 'turn-started' || entry.type.startsWith('turn-indicator-')), false);
});

test('turns outside configured intersection gates do not count; a begun turn can be cancelled', () => {
  const detector = new ManeuverDetector({ intersections: [leftIntersection] });
  const events = detector.update({ previous: { x: 10, z: 20, heading: 0, speedMps: 3 }, current: { x: 10, z: 15, heading: -1, speedMps: 3 } });
  assert.equal(events.some((entry) => entry.type === 'turn-started'), false);
  const cancelled = new ManeuverDetector({ intersections: [leftIntersection] });
  const seen = [];
  seen.push(...cancelled.update({ previous: { x: 0, z: 13, heading: 0, speedMps: 3 }, current: { x: 0, z: 7, heading: 0, speedMps: 3 } }));
  seen.push(...cancelled.update({ previous: { x: 0, z: 7, heading: 0, speedMps: 3 }, current: { x: -1, z: 6, heading: -0.7, speedMps: 3 } }));
  seen.push(...cancelled.update({ previous: { x: -1, z: 6, heading: -0.7, speedMps: 3 }, current: { x: 0, z: -11, heading: 0, speedMps: 3 } }));
  assert.ok(seen.some((entry) => entry.type === 'turn-cancelled'));
});

test('intersection approach warns early and a detected conflict prevents a safe-turn reward', () => {
  const { events } = completeTurn({ trafficSnapshot: [{ id: 'cross-traffic', x: -1, z: 2 }] });
  assert.ok(events.some((entry) => entry.type === 'intersection-approaching'));
  assert.ok(events.some((entry) => entry.type === 'unsafe-intersection-entry'));
  const completed = events.find((entry) => entry.type === 'turn-completed');
  assert.equal(completed.data.safelyEntered, false);
  const evaluation = new DriverEvaluation(); evaluation.record(events.find((entry) => entry.type === 'unsafe-intersection-entry'));
  evaluation.record(completed); assert.equal(evaluation.score, 92); assert.equal(evaluation.getSummary().positiveActions, 0);
});

const roundabout = { id: 'ring-test', center: [0, 0], entryPosition: [0, 6], exitPosition: [11, 0],
  trackInnerRadiusM: 3.5, trackOuterRadiusM: 8.5, entryRadiusM: 2.8, exitCorridorM: 4.5,
  minimumExitProgressRad: 0.75, exitIndicator: 'right', requireExitIndicator: true };

test('simulated roundabout enters, follows the left side of its center island and exits with the configured signal', () => {
  const detector = new ManeuverDetector({ roundabouts: [roundabout], sessionId: 'ring-safe' });
  const events = [];
  events.push(...detector.update({ previous: { x: 0, z: 9 }, current: { x: 0, z: 6 } }));
  events.push(...detector.update({ previous: { x: 0, z: 6 }, current: { x: -4.2, z: 4.2 } }));
  events.push(...detector.update({ previous: { x: -4.2, z: 4.2 }, current: { x: 0, z: -6 }, indicator: 'right' }));
  events.push(...detector.update({ previous: { x: 6, z: 0 }, current: { x: 11, z: 0 }, indicator: 'right' }));
  const exit = events.find((entry) => entry.type === 'roundabout-exit');
  assert.equal(exit.data.circulationCorrect, true); assert.equal(exit.data.indicatorStatus, 'correct');
  const score = new DriverEvaluation(); score.record(exit); assert.equal(score.score, 100); assert.equal(score.getSummary().positiveActions, 1);
});

test('roundabout reports unsafe entry, wrong circulation and path deviation', () => {
  const detector = new ManeuverDetector({ roundabouts: [roundabout] }); const events = [];
  events.push(...detector.update({ previous: { x: 0, z: 9 }, current: { x: 0, z: 6 }, trafficSnapshot: [{ x: 0, z: 5 }] }));
  events.push(...detector.update({ previous: { x: 0, z: 6 }, current: { x: 4.2, z: 4.2 } }));
  events.push(...detector.update({ previous: { x: 4.2, z: 4.2 }, current: { x: 3, z: 0 } }));
  assert.ok(events.some((entry) => entry.type === 'roundabout-unsafe-entry'));
  assert.ok(events.some((entry) => entry.type === 'roundabout-wrong-direction'));
  assert.ok(events.some((entry) => entry.type === 'roundabout-path-deviation'));
});

test('maneuver and indicator events deduplicate and reset for a new driving session', () => {
  const engine = new DrivingRuleEngine({ sessionId: 'old', intersections: [leftIntersection] });
  const repeated = { id: 'one-maneuver', type: 'turn-indicator-missing', data: { verified: false } };
  engine.record(repeated); engine.record(repeated); assert.equal(engine.evaluation.score, 95);
  engine.reset('new'); assert.equal(engine.evaluation.score, 100); assert.equal(engine.maneuverDetector.distanceTravelledM, 0);
  assert.deepEqual(engine.update({}).events, []); engine.dispose();
});
