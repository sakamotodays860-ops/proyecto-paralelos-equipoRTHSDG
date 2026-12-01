import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleSidewalks } from '../src/simulator/world/UrbanFurnitureLayer.js';

test('sidewalk furniture samples mapped paths with the curb-side offset', () => {
  const sidewalks = [{ side: 'left', coordinates: [[0, 0], [0, 420]] }];
  const low = sampleSidewalks(sidewalks, 0.35);
  const high = sampleSidewalks(sidewalks, 1);
  assert.ok(low.lights.length > 0);
  assert.ok(high.lights.length >= low.lights.length);
  assert.ok(low.benches.length > 0);
  for (const item of [...low.lights, ...low.benches]) {
    assert.ok(item.x < 0, 'left-side assets sit outside the sidewalk centerline');
    assert.ok(item.z > 0 && item.z < 420);
    assert.ok(Number.isFinite(item.heading));
  }
});

test('empty OSM sidewalk coverage does not invent placements', () => {
  assert.deepEqual(sampleSidewalks([], 0.35), { lights: [], benches: [] });
});
