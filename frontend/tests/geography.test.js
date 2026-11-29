import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { wgs84ToUtm20S, utm20SToWgs84, toLocalXZ, fromLocalXZ, distanceMetres } from '../src/simulator/geography/GeographicTransform.js';
import { measurePolylineRouteProgress } from '../src/simulator/navigation/RouteProgress.js';
import { isWithinRoadNetwork } from '../src/simulator/driving/RoadSurface.js';
import { createVehicleState, stepVehicle } from '../src/simulator/driving/UrbanVehicleModel.js';
import { createRoadGeometry } from '../src/simulator/roads/RoadMeshGenerator.js';
import { createBuildingMesh, pointInFootprint, seededRandom, validateFootprint } from '../src/simulator/world/BuildingGenerator.js';
import { loadGeographicWorld } from '../src/simulator/geography/GeographicWorldLoader.js';
import { ROUTES } from '../src/data/routes/RouteCatalog.js';

test('EPSG:32720 conversion has reversible local metre axes', () => {
  const origin = wgs84ToUtm20S(-63.6732777, -21.9941053);
  const local = toLocalXZ(-63.6732777, -21.9941053, origin);
  assert.ok(Math.abs(local.x) < 1e-6 && Math.abs(local.z) < 1e-6);
  const shifted = fromLocalXZ(100, -200, origin);
  const roundTrip = wgs84ToUtm20S(shifted.lon, shifted.lat);
  assert.ok(Math.abs(roundTrip.easting - origin.easting - 100) < 0.002);
  assert.ok(Math.abs(roundTrip.northing - origin.northing - 200) < 0.002);
  assert.ok(Math.abs(distanceMetres({ lon: -63.6732777, lat: -21.9941053 }, { lon: -63.6732777, lat: -21.993205 }) - 99.6) < 1);
  assert.throws(() => wgs84ToUtm20S(-70, -21), RangeError);
});

test('geographic polyline progress follows path distance and reports cross-track', () => {
  const path = [{ x: 0, z: 0 }, { x: 0, z: -100 }, { x: 20, z: -100 }];
  const progress = measurePolylineRouteProgress({ x: 5, z: -50 }, path);
  assert.equal(progress.distanceM, 50); assert.equal(progress.remainingM, 70);
  assert.equal(progress.crossTrackM, 5); assert.equal(progress.arrived, false);
  const nearStartButNotDriven = measurePolylineRouteProgress({ x: 0, z: 1 }, [
    { x: 0, z: 0 }, { x: 0, z: 10 }, { x: 10, z: 10 }, { x: 0, z: 0 }
  ], 4);
  assert.equal(nearStartButNotDriven.arrived, false, 'proximity to a loop endpoint must not skip the route');
});

test('geographic road corridor accepts road surface and rejects off-road positions', () => {
  const roads = [{ widthM: 4, coordinates: [[0, 0], [10, 0]] }];
  assert.equal(isWithinRoadNetwork({ x: 5, z: 1.5 }, roads), true);
  assert.equal(isWithinRoadNetwork({ x: 5, z: 4 }, roads), false);
  assert.equal(isWithinRoadNetwork({ x: 14, z: 0 }, roads), false);
});

test('road geometry and building generation reject malformed coordinates and are deterministic', () => {
  const road = createRoadGeometry([[0, 0], [0, -12], [2, -20]], 7);
  assert.equal(road.getAttribute('position').count, 6);
  road.dispose();
  assert.equal(validateFootprint([[0,0],[4,0],[4,4],[0,4],[0,0]]), true);
  assert.equal(validateFootprint([[0,0],[4,4],[0,4],[4,0],[0,0]]), false);
  const a = seededRandom('osm-1'), b = seededRandom('osm-1');
  assert.deepEqual([a(),a(),a()], [b(),b(),b()]);
  const building = createBuildingMesh({ osmId: 'test', footprint: [[0,0],[8,0],[8,6],[0,6],[0,0]], heightM: 4, heightSource: 'estimated' });
  assert.equal(building.userData.heightSource, 'estimated');
  building.traverse((o) => { o.geometry?.dispose(); if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose(); });
});

test('legacy Ruta 9 300 m preview remains loadable with ODbL provenance', async () => {
  const payload = JSON.parse(await readFile(new URL('../public/maps/yacuiba/ruta9-prototype.json', import.meta.url)));
  const world = await loadGeographicWorld({ fetchImpl: async () => ({ ok: true, json: async () => payload }) });
  assert.equal(world.license, 'ODbL-1.0'); assert.equal(world.prototypePath.lengthM, 300);
  assert.ok(world.roads.length > 0 && world.buildings.length > 0);
  await assert.rejects(loadGeographicWorld({ fetchImpl: async () => ({ ok: true, json: async () => ({ ...payload, license: 'unknown' }) }) }), TypeError);
});

test('all three route catalog entries load a connected OSM candidate path with a thumbnail', async () => {
  assert.equal(ROUTES.length, 3);
  for (const route of ROUTES) {
    assert.equal(route.geometryStatus, 'prototype');
    assert.ok(route.thumbnail);
    const payload = JSON.parse(await readFile(new URL(`../public${route.geometry}`, import.meta.url)));
    const world = await loadGeographicWorld({
      mapUrl: route.geometry,
      expectedRouteId: route.id,
      fetchImpl: async () => ({ ok: true, json: async () => payload })
    });
    assert.equal(world.catalogRouteId, route.id);
    assert.ok(world.routePath.lengthM > 250);
    assert.ok(world.routePath.coordinatesLocalXZ.length >= 2);
    assert.equal(world.routePath.oneWayTagsHonored, true);
    assert.equal(world.routePath.turnRestrictionsResolved, false);
    assert.ok(world.roads.length > 0);
    const routePoints = world.routePath.coordinatesLocalXZ.map(([x, z]) => ({ x, z }));
    for (const point of routePoints) assert.equal(isWithinRoadNetwork(point, world.roads), true, `${route.id} path vertex should lie on mapped road geometry`);
    const arrival = measurePolylineRouteProgress(routePoints.at(-1), routePoints, 4);
    assert.equal(arrival.arrived, true);
    assert.ok(Math.abs(arrival.distanceM - world.routePath.lengthM) <= 1);
  }
  const market = JSON.parse(await readFile(new URL('../public/maps/yacuiba/mercado-petrolero-drive.json', import.meta.url)));
  assert.equal(market.drivingPath.marketIdentityConfirmed, false);
  assert.ok(market.drivingPath.destination.referenceOffsetM < 100);
});

test('closed-loop vehicle controls can drive each mapped route to its endpoint without leaving roads', async () => {
  for (const route of ROUTES) {
    const payload = JSON.parse(await readFile(new URL(`../public${route.geometry}`, import.meta.url)));
    const path = payload.drivingPath.coordinatesLocalXZ.map(([x, z]) => ({ x, z }));
    const first = path[0], next = path[1];
    const state = createVehicleState({ ...first, heading: Math.atan2(next.x - first.x, -(next.z - first.z)) });
    const xs = path.map(({ x }) => x), zs = path.map(({ z }) => z), margin = 45;
    const bounds = { minX: Math.min(...xs) - margin, maxX: Math.max(...xs) + margin,
      minZ: Math.min(...zs) - margin, maxZ: Math.max(...zs) + margin };
    let arrived = false, routeDistance = 0;
    for (let tick = 0; tick < 30_000; tick += 1) {
      const progress = measurePolylineRouteProgress(state, path, 4);
      routeDistance = Math.max(routeDistance, progress.distanceM);
      if (progress.arrived) { arrived = true; break; }
      const lookAhead = Math.min(payload.drivingPath.lengthM - 1, progress.distanceM + 5);
      let travelled = 0, target = path.at(-1);
      for (let i = 0; i < path.length - 1; i += 1) {
        const start = path[i], end = path[i + 1];
        const dx = end.x - start.x, dz = end.z - start.z, length = Math.hypot(dx, dz);
        if (travelled + length >= lookAhead) {
          const fraction = (lookAhead - travelled) / length;
          target = { x: start.x + dx * fraction, z: start.z + dz * fraction };
          break;
        }
        travelled += length;
      }
      const desiredHeading = Math.atan2(target.x - state.x, -(target.z - state.z));
      const headingError = ((desiredHeading - state.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const targetSpeed = Math.abs(headingError) > 0.8 ? 3 : Math.abs(headingError) > 0.4 ? 5 : 7.5;
      const steerRight = headingError > 0.035, steerLeft = headingError < -0.035;
      stepVehicle(state, { steerLeft, steerRight, accelerate: Math.abs(state.speedMps) < targetSpeed,
        brake: Math.abs(state.speedMps) > targetSpeed + 0.8 }, 1 / 60, bounds);
      assert.equal(state.collision, false, `${route.id} must remain inside the scenario bounds`);
      assert.equal(isWithinRoadNetwork(state, payload.roads), true, `${route.id} vehicle must remain on mapped roads`);
      assert.equal(payload.buildings.some(({ footprint }) => pointInFootprint([state.x, state.z], footprint)), false,
        `${route.id} vehicle must avoid building footprints`);
    }
    assert.equal(arrived, true, `${route.id} must reach its destination after following the full route`);
    assert.ok(routeDistance >= payload.drivingPath.lengthM * 0.98, `${route.id} must make progress along the full route`);
  }
});
