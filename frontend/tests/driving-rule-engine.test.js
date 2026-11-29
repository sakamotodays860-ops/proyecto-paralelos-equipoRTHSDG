import test from 'node:test';
import assert from 'node:assert/strict';
import { DriverEvaluation, DrivingEventDetector, DrivingInstructor, DrivingRuleEngine, SpeedLimitResolver } from '../src/simulator/education/DrivingRuleEngine.js';
import { TRAFFIC_RULES, TrafficRuleRegistry } from '../src/simulator/education/TrafficRuleRegistry.js';

test('speed limit remains unknown unless source and applicability conditions are explicitly verified', () => {
  const resolver = new SpeedLimitResolver();
  assert.equal(resolver.resolve({}).limitKmh, null);
  assert.equal(resolver.resolve({ educationalLimit: { limitKmh: 25, id: 'exercise-speed' } }).origin, 'simulated-exercise');
  assert.equal(resolver.resolve({ roadClassRule: { limitKmh: 40, source: 'Reg. 113(c)', verified: true, conditionsSatisfied: false } }).limitKmh, null);
  assert.deepEqual(resolver.resolve({ localLimit: { limitKmh: 30, source: 'municipal-order', verified: true },
    signs: [{ limitKmh: 20, source: 'OSM', verified: true }] }), {
    limitKmh: 30, origin: 'verified-local', status: 'available', ruleStatus: 'NORMATIVA VERIFICADA', signId: null
  });
  assert.equal(resolver.resolve({ signs: [{ id: 'training', limitKmh: 20, source: 'game', verified: false }] }).limitKmh, null);
});

test('speed detector waits for stable exceedance and never creates a legal event for unknown limits', () => {
  const detector = new DrivingEventDetector({ sessionId: 'speed-test' });
  for (let index = 0; index < 100; index += 1) assert.deepEqual(detector.update({ current: { speedMps: 30 }, deltaSeconds: 0.05 }), []);
  assert.deepEqual(detector.update({ current: { speedMps: 30 }, deltaSeconds: 0.05, speedContext: {
    educationalLimit: { id: 'training-20', limitKmh: 20 }
  } }), []);
  let events = [];
  for (let index = 0; index < 30; index += 1) events = [...events, ...detector.update({ current: { speedMps: 8 }, deltaSeconds: 0.05,
    speedContext: { educationalLimit: { id: 'training-20', limitKmh: 20 } } })];
  assert.equal(events.filter(({ type }) => type === 'speed-limit-exceeded').length, 1);
  assert.equal(events.find(({ type }) => type === 'speed-limit-exceeded').data.verified, false);
});

test('PARE exercise records a full stop before the line, or an omission when crossed without stopping', () => {
  const sign = { id: 'stop-1', position: [0, -10], approach: [0, 1], source: 'simulated-educational', verified: false };
  const correct = new DrivingEventDetector({ stopSigns: [sign] });
  let events = [];
  for (let index = 0; index < 8; index += 1) events.push(...correct.update({ previous: { x: 0, z: -7.1 },
    current: { x: 0, z: -7, speedMps: 0 }, deltaSeconds: 0.1 }));
  assert.ok(events.some(({ type }) => type === 'stop-sign-stopped'));
  events.push(...correct.update({ previous: { x: 0, z: -9.9 }, current: { x: 0, z: -10.1, speedMps: 0.1 }, deltaSeconds: 0.1 }));
  assert.ok(events.some(({ type }) => type === 'stop-sign-completed'));
  const missed = new DrivingEventDetector({ stopSigns: [sign] });
  events = missed.update({ previous: { x: 0, z: -9.8 }, current: { x: 0, z: -10.2, speedMps: 5 }, deltaSeconds: 0.05 });
  assert.equal(events[0].type, 'stop-sign-omitted');
});

const yieldSign = { id: 'yield-crossing', position: [0, 16], approach: [0, 1], conflictPosition: [0, 8],
  decisionWindowM: 10, safeGapM: 7, source: 'simulated-educational', verified: false };

test('CEDA allows a clear crossing without an unnecessary full stop', () => {
  const detector = new DrivingEventDetector({ yieldSigns: [yieldSign] });
  const events = detector.update({ previous: { x: 0, z: 8.2, speedMps: 3 }, current: { x: 0, z: 7.8, speedMps: 3 },
    deltaSeconds: 0.05, trafficSnapshot: [] });
  assert.equal(events[0].type, 'yield-clear');
  assert.equal(events[0].data.verified, false);
});

test('CEDA detects entry while a conflict vehicle is present', () => {
  const detector = new DrivingEventDetector({ yieldSigns: [yieldSign] });
  const events = detector.update({ previous: { x: 0, z: 8.1, speedMps: 2 }, current: { x: 0, z: 7.9, speedMps: 2 },
    deltaSeconds: 0.05, trafficSnapshot: [{ id: 'cross-vehicle', x: 2, z: 8 }] });
  assert.equal(events[0].type, 'yield-failure');
  assert.equal(events[0].ruleId, 'yield-sign');
  assert.equal(events[0].data.conflictPresentAtEntry, true);
  const engine = new DrivingRuleEngine({ yieldSigns: [yieldSign] });
  const scored = engine.update({ previous: { x: 0, z: 8.1, speedMps: 2 }, current: { x: 0, z: 7.9, speedMps: 2 },
    deltaSeconds: 0.05, trafficSnapshot: [{ id: 'cross-vehicle', x: 2, z: 8 }] });
  assert.equal(scored.summary.score, 94);
  engine.record(scored.events[0]); assert.equal(engine.evaluation.score, 94);
});

test('CEDA accepts an actor outside the configured conflict spacing', () => {
  const detector = new DrivingEventDetector({ yieldSigns: [yieldSign] });
  const events = detector.update({ previous: { x: 0, z: 8.1, speedMps: 2 }, current: { x: 0, z: 7.9, speedMps: 2 },
    deltaSeconds: 0.05, trafficSnapshot: [{ id: 'distant-vehicle', x: 8, z: 8 }] });
  assert.equal(events[0].type, 'yield-clear');
});

test('CEDA observes waiting and rewards safe entry after the conflict clears', () => {
  const engine = new DrivingRuleEngine({ yieldSigns: [yieldSign] });
  const waiting = engine.update({ previous: { x: 0, z: 11, speedMps: 0 }, current: { x: 0, z: 10, speedMps: 0 },
    deltaSeconds: 0.05, trafficSnapshot: [{ id: 'cross-vehicle', x: 1, z: 8 }] });
  assert.equal(waiting.events[0].type, 'yield-waiting');
  assert.equal(waiting.summary.score, 100);
  const completed = engine.update({ previous: { x: 0, z: 8.1, speedMps: 1 }, current: { x: 0, z: 7.9, speedMps: 1 },
    deltaSeconds: 0.05, trafficSnapshot: [] });
  assert.equal(completed.events[0].type, 'yield-completed');
  assert.equal(completed.summary.score, 100);
  assert.equal(completed.summary.positiveActions, 1);
  engine.record({ id: completed.events[0].id, type: 'yield-failure' });
  assert.equal(engine.evaluation.score, 100);
  engine.reset('new-session');
  assert.equal(engine.evaluation.score, 100);
  assert.deepEqual(engine.detector.yieldSigns.map((sign) => sign.crossed), [false]);
});

test('CEDA and PARE detectors coexist and reset independently', () => {
  const detector = new DrivingEventDetector({ stopSigns: [{ id: 'pare-compatible', position: [0, -10], approach: [0, 1] }], yieldSigns: [yieldSign] });
  const stop = detector.update({ previous: { x: 0, z: -9.8 }, current: { x: 0, z: -10.2, speedMps: 2 }, deltaSeconds: 0.05 });
  assert.equal(stop[0].type, 'stop-sign-omitted');
  detector.reset('again');
  assert.equal(detector.yieldSigns[0].crossed, false);
  assert.equal(detector.stopSigns[0].crossed, false);
});

test('training sign inventory keeps CEDA explicitly simulated and configurable', async () => {
  const { TECHNICAL_SCENARIO, TECHNICAL_SCENARIO_WITH_TRAFFIC } = await import('../src/simulator/world/TechnicalTestScenario.js');
  assert.equal(TECHNICAL_SCENARIO.yieldSigns[0].type, 'YIELD');
  assert.equal(TECHNICAL_SCENARIO.yieldSigns[0].verified, false);
  assert.deepEqual(TECHNICAL_SCENARIO.trainingSigns.map(({ type }) => type), ['SPEED_LIMIT', 'NO_TURN', 'CROSSWALK', 'INTERSECTION_WARNING']);
  assert.ok(TECHNICAL_SCENARIO.trainingSigns.every(({ source, verified }) => source === 'simulated-educational' && verified === false));
  assert.equal(TECHNICAL_SCENARIO.trafficMode, 'none');
  assert.equal(TECHNICAL_SCENARIO_WITH_TRAFFIC.trafficMode, 'yield-crossing');
});

test('rule events are categorized as observed or simulated and deduplicated for scoring', () => {
  const evaluation = new DriverEvaluation();
  const event = { id: 'session-a:crossing-1', type: 'traffic-signal-violation', data: { source: 'simulated-educational', verified: false } };
  assert.equal(evaluation.record(event), true); assert.equal(evaluation.record(event), false);
  assert.equal(evaluation.score, 94);
  assert.equal(evaluation.getSummary().simulatedExerciseEvents, 1);
  evaluation.record({ id: 'safe-arrival', type: 'destination-reached', data: {} });
  assert.equal(evaluation.score, 99);
  assert.equal(evaluation.getSummary().positiveActions, 1);
});

test('rule engine reuses signal and pedestrian events, supports session reset and disposal', () => {
  const engine = new DrivingRuleEngine({ sessionId: 'one' });
  const result = engine.update({ events: [{ type: 'pedestrian-risk', pedestrianId: 'p1', crossingId: 'x1', source: 'simulated-educational' }] });
  assert.equal(result.summary.score, 93);
  assert.equal(result.instructorMessages.length, 1);
  engine.reset('two');
  assert.equal(engine.evaluation.score, 100);
  assert.equal(engine.update({ events: [{ type: 'pedestrian-risk', pedestrianId: 'p1', crossingId: 'x1', source: 'simulated-educational' }] }).summary.score, 93);
  engine.dispose(); assert.deepEqual(engine.update({}).events, []);
});

test('instructor throttles repeated warnings and registry exposes legal status separately from game implementation', () => {
  const instructor = new DrivingInstructor({ cooldownMs: 10000 });
  const warning = { type: 'stop-sign-omitted' };
  assert.match(instructor.messageFor(warning), /línea de PARE/);
  assert.equal(instructor.messageFor(warning), null);
  const registry = new TrafficRuleRegistry();
  assert.equal(registry.list().length, TRAFFIC_RULES.length);
  assert.equal(registry.get('red-light').status, 'REGLA DE SIMULACIÓN');
  assert.equal(registry.get('speed-limit').implemented, 'resolver-only');
  assert.equal(registry.get('yield-sign').status, 'REGLA DE SIMULACIÓN');
  assert.equal(registry.get('yield-sign').implemented, 'technical-exercise');
});
