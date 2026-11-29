import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { GeographicTrafficLayer } from '../src/components/GeographicTrafficLayer.js';
import { isWithinRoadNetwork } from '../src/simulator/driving/RoadSurface.js';
import { getTrafficConfig, TrafficSystem, trafficFootprintsOverlap } from '../src/simulator/traffic/TrafficSystem.js';

const fixtures = [
  ['ruta9', 'ruta-9'], ['mercado-petrolero', 'mercado-petrolero'], ['centro-yacuiba', 'centro-yacuiba']
].map(([file, routeId]) => {
  const world = JSON.parse(readFileSync(new URL(`../public/maps/yacuiba/${file}-drive.json`, import.meta.url), 'utf8'));
  return { world, routeId, path: world.drivingPath.coordinatesLocalXZ };
});

function createSystem(fixture, options = {}) {
  return new TrafficSystem({ roads: fixture.world.roads, buildings: fixture.world.buildings, graphNodes: fixture.world.graph?.nodes ?? [], routePath: fixture.path,
    routeId: fixture.routeId, ...options });
}

test('three OSM zones get bounded autonomous traffic that moves on mapped carriageways', () => {
  for (const fixture of fixtures) {
    const system = createSystem(fixture);
    const config = getTrafficConfig(fixture.routeId);
    assert.ok(system.vehicles.length > 0, `${fixture.routeId} has traffic agents`);
    assert.ok(system.vehicles.length <= config.maxVehicles, `${fixture.routeId} respects its vehicle cap`);
    assert.ok(system.cycles.some((cycle) => new Set(cycle.edges.map((edge) => edge.roadId)).size > 1), 'routes include connected-road turns');
    const before = system.getSnapshot();
    let peakSpeed = 0;
    for (let step = 0; step < 1800; step += 1) {
      system.update(1 / 60);
      if (step === 119) var earlyPosition = system.getSnapshot();
      if (step % 30 !== 0) continue;
      for (const car of system.getSnapshot()) {
        peakSpeed = Math.max(peakSpeed, car.speedMps);
        assert.equal(isWithinRoadNetwork(car, fixture.world.roads, 0.12), true, `${fixture.routeId} traffic stays in the mapped road corridor`);
        assert.ok(!fixture.world.buildings.some(({ footprint }) => pointInPolygon([car.x, car.z], footprint)), 'traffic avoids mapped building footprints');
      }
    }
    const after = system.getSnapshot();
    assert.ok(system.stats.movedMeters > 25, `${fixture.routeId} traffic moves`);
    assert.ok(peakSpeed > 1.5, `${fixture.routeId} agents accelerate`);
    assert.ok(earlyPosition.some((car, index) => Math.hypot(car.x - before[index].x, car.z - before[index].z) > 2), `${fixture.routeId} follows road geometry over time`);
    system.dispose();
    assert.equal(system.vehicles.length, 0);
    assert.equal(system.disposed, true);
  }
});

test('traffic keeps oriented vehicle safety gaps and follows speed limits progressively', () => {
  const fixture = fixtures[1];
  const system = createSystem(fixture);
  let observedVariedSpeeds = false;
  for (let step = 0; step < 6000; step += 1) {
    system.update(1 / 60);
    if (step % 4 !== 0) continue;
    const cars = system.getSnapshot();
    if (cars.length > 1 && Math.max(...cars.map(({ speedMps }) => speedMps)) - Math.min(...cars.map(({ speedMps }) => speedMps)) > 0.25) observedVariedSpeeds = true;
    for (let first = 0; first < cars.length; first += 1) for (let second = first + 1; second < cars.length; second += 1) {
      assert.equal(trafficFootprintsOverlap(cars[first], cars[second]), false, `traffic bodies ${cars[first].id}/${cars[second].id} stay separated`);
    }
  }
  assert.equal(observedVariedSpeeds, true, 'agents use different cruise speeds and follow distance control');
  system.dispose();
});

test('traffic brakes for a stopped player vehicle and waits at explicit red signals', () => {
  const fixture = fixtures[1];
  const system = createSystem(fixture, { maxVehicles: 1 });
  const initial = system.getSnapshot()[0];
  const player = { x: initial.x + initial.dx * 6.5, z: initial.z + initial.dz * 6.5 };
  for (let step = 0; step < 900; step += 1) system.update(1 / 60, player);
  assert.ok(system.stats.brakingEvents > 0, 'AI progressively brakes for the player as an obstacle');
  assert.ok(system.getSnapshot()[0].speedMps < system.vehicles[0].baseSpeedMps, 'obstacle reduces cruising speed');

  const agent = system.vehicles[0];
  const nodeSignals = agent.cycle.edges.map((edge) => ({ nodeKey: edge.toKey, coordinate: edge.to, isRed: true }));
  system.signals = nodeSignals;
  for (let step = 0; step < 3600; step += 1) system.update(1 / 60);
  assert.ok(system.stats.signalStops > 0, 'an explicitly red signal stops traffic');
  const stoppedAtLight = system.getSnapshot()[0].speedMps;
  assert.ok(stoppedAtLight < 0.2);
  system.signals = nodeSignals.map((signal) => ({ ...signal, isRed: false, state: 'green' }));
  for (let step = 0; step < 240; step += 1) system.update(1 / 60);
  assert.ok(system.getSnapshot()[0].speedMps > stoppedAtLight, 'traffic resumes when the signal state changes');
  system.dispose();
});

test('traffic render layer uses shared car construction and releases its visuals', () => {
  const fixture = fixtures[2], scene = new THREE.Scene();
  const layer = new GeographicTrafficLayer({ scene, roads: fixture.world.roads, buildings: fixture.world.buildings,
    graphNodes: fixture.world.graph?.nodes ?? [], routePath: fixture.path, routeId: fixture.routeId });
  assert.equal(layer.vehicles.length, getTrafficConfig(fixture.routeId).maxVehicles);
  assert.ok(layer.vehicles.some(({ mesh }) => mesh.userData.trafficRole === 'taxi-style'));
  layer.update(1 / 60);
  layer.dispose();
  assert.equal(layer.vehicles.length, 0);
  assert.equal(layer.system.disposed, true);
  assert.equal(scene.children.some((child) => child.name.startsWith('visual traffic:')), false);
});

function pointInPolygon(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, zi] = polygon[i], [xj, zj] = polygon[j];
    if (((zi > point[1]) !== (zj > point[1])) && point[0] < (xj - xi) * (point[1] - zi) / ((zj - zi) || Number.EPSILON) + xi) inside = !inside;
  }
  return inside;
}
