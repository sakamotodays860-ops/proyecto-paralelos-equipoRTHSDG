import test from 'node:test';
import assert from 'node:assert/strict';
import { getRouteGuidance } from '../src/simulator/navigation/RouteGuidance.js';

test('geometric route guidance identifies a right turn ahead on the route', () => {
  const path = [{ x: 0, z: 0 }, { x: 0, z: -30 }, { x: 30, z: -30 }, { x: 60, z: -30 }];
  const guidance = getRouteGuidance({ x: 0, z: -5 }, path);
  assert.equal(guidance.maneuver, 'derecha');
  assert.match(guidance.text, /Prepárate para girar a la derecha en 25 m/);
});

test('route guidance announces the next turn when close, and honors left turns', () => {
  const path = [{ x: 0, z: 0 }, { x: 0, z: -30 }, { x: -30, z: -30 }];
  const guidance = getRouteGuidance({ x: 0, z: -25 }, path);
  assert.equal(guidance.maneuver, 'izquierda');
  assert.equal(guidance.text, 'Gira a la izquierda en la próxima intersección.');
});

test('straight route guidance uses the candidate polyline and does not invent a turn', () => {
  const path = [{ x: 0, z: 0 }, { x: 0, z: -40 }, { x: 1, z: -80 }];
  assert.deepEqual(getRouteGuidance({ x: 0, z: -10 }, path), {
    maneuver: null, distanceM: null, text: 'Continúa por la vía siguiendo el trazado resaltado.'
  });
});

test('route guidance only calls the mapped endpoint a candidate destination', () => {
  const path = [{ x: 0, z: 0 }, { x: 0, z: -20 }];
  const guidance = getRouteGuidance({ x: 0, z: -19 }, path);
  assert.equal(guidance.maneuver, 'destination');
  assert.match(guidance.text, /final del tramo candidato/);
});
