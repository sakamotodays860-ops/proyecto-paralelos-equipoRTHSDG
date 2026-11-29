import test from 'node:test';
import assert from 'node:assert/strict';
import { GeographicEducationObserver } from '../src/simulator/education/GeographicEducationObserver.js';
import { PlayerTrafficRules } from '../src/simulator/traffic/PlayerTrafficRules.js';

function pose(heading, x = 0, z = 0, speedMps = 4) { return { heading, x, z, speedMps }; }

test('geographic observer reports trajectory direction as an unverified education observation', () => {
  const observer = new GeographicEducationObserver({ routeId: 'centro-yacuiba' });
  const events = observer.update(pose(0), pose(0.6, 0.4, -0.8), 1 / 60, 'right');
  assert.equal(events.length, 1);
  assert.equal(events[0].type, 'geographic-turn-observed');
  assert.equal(events[0].data.direction, 'right');
  assert.equal(events[0].data.indicator, 'right');
  assert.equal(events[0].data.verified, false);
  assert.equal(events[0].data.source, 'vehicle-trajectory-observation');
  assert.equal(events[0].data.routeId, 'centro-yacuiba');
});

test('geographic observer ignores stationary heading changes and resets between sessions', () => {
  const observer = new GeographicEducationObserver({ routeId: 'ruta-9' });
  assert.deepEqual(observer.update(pose(0, 0, 0, 0), pose(1, 0, 0, 0), 1 / 60), []);
  observer.update(pose(0), pose(0.6, 0.4, 0, 4), 1 / 60);
  observer.reset();
  assert.deepEqual(observer.update(pose(0), pose(0.1, 0.1, 0, 4), 1 / 60), []);
  observer.dispose();
  assert.deepEqual(observer.update(pose(0), pose(1, 1, 0, 4), 1 / 60), []);
});

test('player warning and red crossing carry simulated status and local scenario position', () => {
  const intersection = { id: 'market-demo', osmNodeId: '1682159228', nodeKey: '1:2', position: [0, -30],
    approaches: [{ id: 'market-demo:approach', direction: [0, -1], roadId: 'demo-road', group: 'major' }] };
  const traffic = new PlayerTrafficRules({
    intersectionController: { getSignalIntersections: () => [intersection] },
    signalController: { getState: () => ({ state: 'red' }) }
  });
  const approaching = traffic.update(pose(0, 0, 0), pose(0, 0, -1));
  assert.equal(approaching.status.visible, true);
  assert.equal(approaching.status.source, 'simulated-educational');
  assert.equal(approaching.events[0].type, 'traffic-signal-state-observed');
  assert.deepEqual(approaching.events[0].locationLocalXZ, [0, -30]);
  const crossing = traffic.update(pose(0, 0, -20), pose(0, 0, -26));
  assert.equal(crossing.events[0].type, 'traffic-signal-violation');
  assert.equal(crossing.events[0].signalState, 'red');
  assert.equal(crossing.events[0].source, 'simulated-educational');
  assert.equal(crossing.events[0].osmVerified, false);
  assert.deepEqual(crossing.events[0].locationLocalXZ, [0, -30]);
  traffic.dispose();
  assert.deepEqual(traffic.update(pose(0), pose(0, 0, -1)), { status: null, events: [] });
});
