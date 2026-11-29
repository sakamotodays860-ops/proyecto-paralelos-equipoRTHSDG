import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { GeographicTrafficLayer } from '../src/components/GeographicTrafficLayer.js';
import { IntersectionController } from '../src/simulator/traffic/IntersectionController.js';
import { PlayerTrafficRules } from '../src/simulator/traffic/PlayerTrafficRules.js';
import { SignalController } from '../src/simulator/traffic/SignalController.js';
import { TrafficSystem } from '../src/simulator/traffic/TrafficSystem.js';
import { TrafficLight } from '../src/components/TrafficLight.js';

const fixtures = [
  ['ruta9', 'ruta-9', '13592069518'],
  ['mercado-petrolero', 'mercado-petrolero', '1682159228'],
  ['centro-yacuiba', 'centro-yacuiba', '3403145754']
].map(([file, routeId, nodeId]) => {
  const world = JSON.parse(readFileSync(new URL(`../public/maps/yacuiba/${file}-drive.json`, import.meta.url), 'utf8'));
  const system = new TrafficSystem({ roads: world.roads, buildings: world.buildings, graphNodes: world.graph.nodes,
    routePath: world.drivingPath.coordinatesLocalXZ, routeId });
  const intersections = new IntersectionController({ routeId, graphNodes: world.graph.nodes, roads: world.roads, trafficSystem: system });
  return { world, routeId, nodeId, system, intersections };
});

test('each zone has one clearly simulated OSM-connected signal away from roundabouts', () => {
  for (const fixture of fixtures) {
    const signals = fixture.intersections.getSignalIntersections();
    assert.equal(signals.length, 1);
    const [signal] = signals;
    assert.equal(signal.osmNodeId, fixture.nodeId);
    assert.equal(signal.source, 'simulated-educational');
    assert.equal(signal.osmVerified, false);
    assert.equal(signal.approaches.length, 2);
    const node = fixture.world.graph.nodes.find(({ id }) => String(id) === fixture.nodeId);
    assert.ok(node);
    assert.equal((node.connectedWayIds ?? []).some((id) => fixture.world.roads.find((road) => String(road.osmId) === String(id))?.rawTags?.junction === 'roundabout'), false);
  }
});

test('signal masts are placed outside the estimated drivable road edge', () => {
  for (const fixture of fixtures) {
    const scene = new THREE.Scene();
    const approach = fixture.intersections.getSignalHeads()[0];
    const mast = new TrafficLight(scene, approach);
    const lateral = [approach.direction[1], -approach.direction[0]];
    const offset = [mast.root.position.x - approach.position[0], mast.root.position.z - approach.position[1]];
    const distanceFromRoadAxis = Math.abs(offset[0] * lateral[0] + offset[1] * lateral[1]);
    assert.ok(distanceFromRoadAxis >= (approach.roadWidthM ?? 3.5) / 2 + 1.2,
      `${fixture.routeId} signal pole should clear estimated road edge and vehicle body`);
    assert.equal(mast.root.userData.source, 'simulated-educational');
    mast.dispose();
  }
});

test('signal controller cycles both road groups and reports a shared transition clock', () => {
  const { intersections } = fixtures[0];
  const controller = new SignalController(intersections.getSignalIntersections());
  const signal = intersections.getSignalIntersections()[0];
  const majorId = signal.groups.major[0], minorId = signal.groups.minor[0];
  assert.equal(controller.getState(signal.nodeKey, majorId).state, 'green');
  assert.equal(controller.getState(signal.nodeKey, minorId).state, 'red');
  for (let i = 0; i < 131; i += 1) controller.update(0.1);
  assert.equal(controller.getState(signal.nodeKey, majorId).state, 'yellow');
  for (let i = 0; i < 36; i += 1) controller.update(0.1);
  assert.equal(controller.getState(signal.nodeKey, majorId).state, 'red');
  assert.equal(controller.getState(signal.nodeKey, minorId).state, 'red');
  assert.equal(controller.isPedestrianWalkOpen(signal.nodeKey), true);
  for (let i = 0; i < 78; i += 1) controller.update(0.1);
  assert.equal(controller.getState(signal.nodeKey, minorId).state, 'green');
  assert.equal(controller.getSnapshot()[0].transitionCount, 4);
  controller.dispose();
});

test('visual signal heads remain synchronized with the shared signal phases during cycles', () => {
  const fixture = fixtures[2], scene = new THREE.Scene();
  const layer = new GeographicTrafficLayer({ scene, roads: fixture.world.roads, buildings: fixture.world.buildings,
    sidewalks: fixture.world.sidewalks, graphNodes: fixture.world.graph.nodes,
    routePath: fixture.world.drivingPath.coordinatesLocalXZ, routeId: fixture.routeId });
  for (let step = 0; step < 135; step += 1) {
    layer.update(0.1);
    for (const light of layer.trafficLights) {
      const expected = layer.signalController.getState(light.approach.nodeKey, light.approach.roadId).state;
      assert.equal(light.state, expected);
      assert.equal(light.root.userData.signalState, expected);
    }
  }
  assert.ok(layer.signalController.getSnapshot()[0].transitionCount >= 1);
  layer.dispose();
});

test('player receives an educational warning and one red crossing event without physics intervention', () => {
  const fixture = fixtures[2];
  const controller = new SignalController(fixture.intersections.getSignalIntersections());
  const rules = new PlayerTrafficRules({ intersectionController: fixture.intersections, signalController: controller });
  const signal = fixture.intersections.getSignalIntersections()[0];
  const approach = signal.approaches.find(({ group }) => group === 'major');
  const dx = approach.direction[0], dz = approach.direction[1];
  const heading = Math.atan2(dx, -dz);
  controller.intersections[0].phaseIndex = 2;
  const at = (distance) => ({ x: signal.position[0] - dx * distance, z: signal.position[1] - dz * distance, heading });
  let result = rules.update(at(23), at(13));
  assert.equal(result.status.state, 'red');
  assert.equal(result.status.source, 'simulated-educational');
  result = rules.update(at(13), at(2));
  assert.equal(result.events.filter(({ type }) => type === 'traffic-signal-violation').length, 1);
  result = rules.update(at(2), at(-1));
  assert.equal(result.events.filter(({ type }) => type === 'traffic-signal-violation').length, 0);
  assert.equal(rules.violationCount, 1);
  rules.dispose();
  controller.dispose();
});

test('autonomous traffic brakes to the stop line for an active red signal, then moves on green', () => {
  const fixture = fixtures[0];
  const { system, intersections } = fixture;
  const signalController = new SignalController(intersections.getSignalIntersections());
  system.intersectionController = intersections;
  system.signalController = signalController;
  system.signalProvider = () => signalController.getTrafficSignals();
  const signal = intersections.getSignalIntersections()[0];
  const approachWay = [ ...signal.groups.major, ...signal.groups.minor ].find((wayId) => system.vehicles.some((agent) => agent.cycle.edges.some((edge) => edge.toKey === signal.nodeKey && String(edge.roadId) === wayId)));
  const vehicle = system.vehicles.find((agent) => agent.cycle.edges.some((edge) => edge.toKey === signal.nodeKey && String(edge.roadId) === approachWay));
  assert.ok(vehicle, 'a B.1 traffic cycle reaches a controlled B.2 approach');
  const edgeIndex = vehicle.cycle.edges.findIndex((edge) => edge.toKey === signal.nodeKey && String(edge.roadId) === approachWay);
  const approachGroup = signal.groupByWayId.get(approachWay);
  const edge = vehicle.cycle.edges[edgeIndex];
  vehicle.speedMps = 4;
  system.signals = [{ nodeKey: signal.nodeKey, roadId: approachWay, state: 'yellow' }];
  const safeYellowApproach = { edge, edgeDistanceM: edge.lengthM - 10 - 4.2 };
  const lateYellowApproach = { edge, edgeDistanceM: edge.lengthM - 1 - 4.2 };
  assert.equal(system.getSignalConstraint(vehicle, safeYellowApproach).mustStop, true, 'yellow stops when braking can be gradual');
  assert.equal(system.getSignalConstraint(vehicle, lateYellowApproach).mustStop, false, 'yellow allows passage when a safe stop is no longer possible');
  vehicle.distanceM = vehicle.cycle.cumulative[edgeIndex] + edge.lengthM - 20;
  vehicle.speedMps = 4;
  signalController.intersections[0].phaseIndex = approachGroup === 'major' ? 4 : 0; // Opposing phase is green; this approach is red.
  for (let step = 0; step < 240; step += 1) system.update(1 / 60);
  assert.ok(system.stats.signalStops > 0);
  const stoppedDistance = edge.lengthM - (vehicle.distanceM - vehicle.cycle.cumulative[edgeIndex]);
  assert.ok(stoppedDistance >= 4.0, `vehicle waits before the stop line (${stoppedDistance.toFixed(2)} m remain)`);
  assert.ok(vehicle.speedMps < 0.3);
  signalController.intersections[0].phaseIndex = approachGroup === 'major' ? 0 : 4; // This approach turns green.
  signalController.intersections[0].phaseElapsedSeconds = 0;
  for (let step = 0; step < 180; step += 1) system.update(1 / 60);
  assert.ok(vehicle.speedMps > 0.5, 'vehicle resumes after green');
  system.dispose();
  signalController.dispose();
});
