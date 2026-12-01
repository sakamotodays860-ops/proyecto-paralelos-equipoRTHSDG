import test from 'node:test';
import assert from 'node:assert/strict';
import { CollisionSystem } from '../src/game/Collision.js';
import { RampSystem } from '../src/game/RampSystem.js';
import { distanceToTrack } from '../src/game/Track.js';
import { getTrackDefinition } from '../src/game/TrackCatalog.js';
import { PHYSICS_CONFIG } from '../src/game/PhysicsConfig.js';

test('swept track collision stops a high-speed vehicle at the barrier', () => {
  const collisions = new CollisionSystem('neon-city');
  const previousPosition = { x: 35, y: 0, z: 0 };
  const car = { position: { x: 60, y: 0, z: 0 } };

  const result = collisions.checkTrackCollision(car, 0.6, previousPosition);

  assert.equal(result.collided, true);
  assert.equal(result.speed, 0.21);
  assert.ok(Math.abs(car.position.x - 42.36) < 0.1);
});

test('vehicles already beyond a barrier are projected back inside the track', () => {
  const track = getTrackDefinition('neon-city');
  const collisions = new CollisionSystem(track.id);
  const previousPosition = { x: 55, y: 0, z: 0 };
  const car = { position: { x: 60, y: 0, z: 0 } };

  const result = collisions.checkTrackCollision(car, 0.6, previousPosition);

  assert.equal(result.collided, true);
  assert.ok(
    distanceToTrack(car.position.x, car.position.z, track.id) <
      track.width / 2 + PHYSICS_CONFIG.trackCollisionMargin
  );
});

test('ramp substeps never allow the vehicle below the track surface', () => {
  const ramps = new RampSystem([
    { start: 0.14, end: 0.16, type: 'ramp' }
  ]);
  const car = { position: { y: 0 } };
  let state = ramps.update(car, 0.139, 0.141, 0.05, 0.3, 4);

  assert.equal(state, 'AIRBORNE');

  for (let frame = 0; frame < 80; frame += 1) {
    state = ramps.update(car, 0.141, 0.142, 0.05, 0.3, 4);
    assert.ok(car.position.y >= 4);
  }

  assert.equal(state, 'GROUNDED');
  assert.equal(car.position.y, 4);
});
