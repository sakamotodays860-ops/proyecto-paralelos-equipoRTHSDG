import test from 'node:test';
import assert from 'node:assert/strict';
import { findSafeRouteRecoveryPoint } from '../src/simulator/navigation/RecoveryPlanner.js';

test('recovery planner searches backward and chooses the first safe route point', () => {
  const path = Array.from({ length: 21 }, (_, index) => ({ x: 0, z: -index * 2 }));
  const recovery = findSafeRouteRecoveryPoint(path, 30, ({ routeDistanceM }) => routeDistanceM <= 24);
  assert.equal(recovery.routeDistanceM, 22);
  assert.equal(recovery.x, 0);
  assert.equal(recovery.z, -22);
  assert.equal(recovery.heading, 0);
});

test('recovery planner refuses candidates that are not clear and handles the route beginning', () => {
  const path = [{ x: 0, z: 0 }, { x: 0, z: -20 }];
  assert.equal(findSafeRouteRecoveryPoint(path, 12, () => false), null);
  const start = findSafeRouteRecoveryPoint(path, 2, () => true);
  assert.equal(start.routeDistanceM, 0);
  assert.equal(start.z, 0);
});
