import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { collectProceduralLots, createProceduralCity } from '../src/simulator/world/UrbanCityGenerator.js';

const routeFiles = [
  ['ruta9-drive.json', 'ruta-9'],
  ['mercado-petrolero-drive.json', 'mercado-petrolero'],
  ['centro-yacuiba-drive.json', 'centro-yacuiba']
];

function routeFixture(filename, routeId) {
  const world = JSON.parse(readFileSync(new URL(`../public/maps/yacuiba/${filename}`, import.meta.url), 'utf8'));
  const points = world.drivingPath.coordinatesLocalXZ;
  const bounds = {
    minX: Math.min(...points.map(([x]) => x)) - 130,
    maxX: Math.max(...points.map(([x]) => x)) + 130,
    minZ: Math.min(...points.map(([, z]) => z)) - 130,
    maxZ: Math.max(...points.map(([, z]) => z)) + 130
  };
  const roads = world.roads.filter((road) => road.coordinates.some(([x, z]) => x >= bounds.minX && x <= bounds.maxX && z >= bounds.minZ && z <= bounds.maxZ));
  const buildings = world.buildings.filter(({ footprint }) => footprint.some(([x, z]) => x >= bounds.minX && x <= bounds.maxX && z >= bounds.minZ && z <= bounds.maxZ));
  return { world, routeId, points, bounds, roads, buildings };
}

function segmentDistance(point, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], length = dx * dx + dz * dz;
  const t = length ? Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / length)) : 0;
  return Math.hypot(point[0] - a[0] - t * dx, point[1] - a[1] - t * dz);
}

function distanceToRoad(point, road) {
  return Math.min(...road.coordinates.slice(1).map((b, index) => segmentDistance(point, road.coordinates[index], b)));
}

function pointToSegmentDistance(point, a, b) {
  return segmentDistance(point, a, b);
}

function distanceToFootprint(point, polygon) {
  let inside = false, minimum = Infinity;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, zi] = polygon[i], [xj, zj] = polygon[j];
    if ((zi > point[1]) !== (zj > point[1]) && point[0] < (xj - xi) * (point[1] - zi) / ((zj - zi) || Number.EPSILON) + xi) inside = !inside;
    minimum = Math.min(minimum, pointToSegmentDistance(point, polygon[j], polygon[i]));
  }
  return inside ? 0 : minimum;
}

function lotsFor(fixture) {
  return collectProceduralLots({ roads: fixture.roads, buildings: fixture.buildings, routeBounds: fixture.bounds,
    routePath: fixture.points, routeId: fixture.routeId, density: 0.35, sidewalks: fixture.world.sidewalks ?? [] });
}

test('three route sectors receive repeatable city parcels separated from roads and mapped footprints', () => {
  for (const [filename, routeId] of routeFiles) {
    const fixture = routeFixture(filename, routeId);
    const lots = lotsFor(fixture), repeated = lotsFor(fixture);
    assert.ok(lots.length >= 30, `${routeId} should fill the sparse corridor with visual parcels`);
    assert.deepEqual(lots.map(({ id, x, z }) => [id, x, z]), repeated.map(({ id, x, z }) => [id, x, z]));
    for (const lot of lots) {
      const clearanceRadius = Math.hypot(lot.width / 2, lot.depth / 2) + 1.2;
      assert.equal(lot.geographySource, 'procedural approximation; not OSM parcel/building data');
      assert.ok(lot.x - clearanceRadius >= fixture.bounds.minX && lot.x + clearanceRadius <= fixture.bounds.maxX);
      assert.ok(lot.z - clearanceRadius >= fixture.bounds.minZ && lot.z + clearanceRadius <= fixture.bounds.maxZ);
      const sourceRoad = fixture.roads.find((road) => road.osmId === lot.osmRoadId);
      assert.ok(sourceRoad);
      assert.ok(distanceToRoad([lot.x, lot.z], sourceRoad) >= sourceRoad.widthM / 2 + 3.2,
        `${routeId} parcel ${lot.id} stays clear of its OSM road`);
      for (const road of fixture.roads) {
        if (road.osmId === lot.osmRoadId) continue;
        const keepout = road.widthM / 2 + 2.6 + clearanceRadius * 0.72;
        assert.ok(distanceToRoad([lot.x, lot.z], road) >= keepout - 0.01,
          `${routeId} parcel ${lot.id} stays clear of crossing road ${road.osmId}`);
      }
      for (const building of fixture.buildings) {
        assert.ok(distanceToFootprint([lot.x, lot.z], building.footprint) >= clearanceRadius + 1.29,
          `${routeId} parcel ${lot.id} stays clear of OSM footprint ${building.osmId}`);
      }
      for (const sidewalk of fixture.world.sidewalks ?? []) {
        const clearance = Math.min(...sidewalk.coordinates.slice(1).map((point, index) => segmentDistance([lot.x, lot.z], sidewalk.coordinates[index], point)));
        assert.ok(clearance >= lot.depth / 2 + 1.94, `${routeId} parcel ${lot.id} stays outside mapped sidewalk ${sidewalk.osmId}`);
      }
    }
    for (let i = 0; i < lots.length; i += 1) for (let j = i + 1; j < lots.length; j += 1) {
      const minGap = Math.hypot(lots[i].width / 2, lots[i].depth / 2) + 1.2 + Math.hypot(lots[j].width / 2, lots[j].depth / 2) + 1.2 + 1.5;
      assert.ok(Math.hypot(lots[i].x - lots[j].x, lots[i].z - lots[j].z) >= minGap - 0.01,
        `${routeId} visual parcels do not stack on one another`);
    }
  }
});

test('city rendering batches repeated props and culls facade detail by camera range', () => {
  const fixture = routeFixture(...routeFiles[1]);
  const city = createProceduralCity({ roads: fixture.roads, buildings: fixture.buildings, routeBounds: fixture.bounds,
    routePath: fixture.points, routeId: fixture.routeId, density: 0.35, sidewalks: fixture.world.sidewalks ?? [] });
  const instancedMeshes = [];
  city.traverse((object) => { if (object.isInstancedMesh) instancedMeshes.push(object); });
  assert.equal(city.userData.geographyVerified, false);
  assert.ok(city.userData.parcelCount >= 30);
  assert.ok(city.userData.shopCount > 0);
  assert.ok(city.userData.parkedVehicleCount > 0);
  assert.ok(city.userData.lightCount > 0);
  assert.ok(instancedMeshes.length > 20);
  assert.ok(instancedMeshes.every((mesh) => mesh.frustumCulled));
  const near = new THREE.PerspectiveCamera(); near.position.set(city.userData.lots[0].x, 3, city.userData.lots[0].z);
  city.userData.updateLOD(near);
  assert.ok(city.children.some((child) => child.name === 'near-range facade detail LOD' && child.children.some((cell) => cell.visible)));
  near.position.set(10000, 10000, 10000);
  city.userData.updateLOD(near);
  assert.ok(city.children.find((child) => child.name === 'near-range facade detail LOD').children.every((cell) => !cell.visible));
});
