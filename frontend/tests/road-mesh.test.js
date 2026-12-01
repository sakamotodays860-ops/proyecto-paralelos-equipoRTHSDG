import test from 'node:test';
import assert from 'node:assert/strict';
import { clipRoadsToBounds } from '../src/simulator/roads/RoadMeshGenerator.js';

test('render-only OSM road clipping contains road fragments in the scenery bounds', () => {
  const bounds = { minX: -10, maxX: 10, minZ: -5, maxZ: 5 };
  const source = [{ osmId: 'way-1', widthM: 4, coordinates: [[-30, 0], [0, 0], [30, 0], [30, 20]] }];
  const clipped = clipRoadsToBounds(source, bounds);
  assert.equal(clipped.length, 1);
  assert.deepEqual(clipped[0].coordinates, [[-10, 0], [0, 0], [10, 0]]);
  assert.deepEqual(source[0].coordinates, [[-30, 0], [0, 0], [30, 0], [30, 20]], 'source OSM network remains unchanged');
  assert.ok(clipped[0].coordinates.flat().every(Number.isFinite));
});

test('partially visible road segments terminate at the view rectangle', () => {
  const result = clipRoadsToBounds([{ osmId: 'way-2', widthM: 3, coordinates: [[-2, 0], [0, 0], [14, 0], [16, 0]] }],
    { minX: -5, maxX: 5, minZ: -3, maxZ: 3 });
  assert.deepEqual(result.map((road) => road.coordinates), [[[-2, 0], [0, 0], [5, 0]]]);
});
