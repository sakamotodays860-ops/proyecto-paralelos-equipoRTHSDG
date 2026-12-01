import { distanceToTrack, getTrackSurface } from './Track.js';
import { getTrackDefinition } from './TrackCatalog.js';
import { getTrackProgress } from './RaceStandings.js';
import { PHYSICS_CONFIG } from './PhysicsConfig.js';

export class CollisionSystem {
  constructor(trackId = 'neon-city') {
    this.trackId = trackId;
    this.track = getTrackDefinition(trackId);
    this.carRadius = 1.1;
    this.barrierMargin = PHYSICS_CONFIG.trackCollisionMargin;
    this.sweepResolution = PHYSICS_CONFIG.maxVehicleTranslation;
    this.collisionCooldown = 0;
  }

  update(delta) {
    if (this.collisionCooldown > 0) {
      this.collisionCooldown -= delta;
    }
  }

  checkTrackCollision(car, speed, previousPosition = car.position) {
    const collisionLimit =
      this.track.width / 2 +
      this.barrierMargin;
    const startX = previousPosition.x;
    const startZ = previousPosition.z;
    const deltaX = car.position.x - startX;
    const deltaZ = car.position.z - startZ;
    const travelDistance = Math.hypot(deltaX, deltaZ);
    const steps = Math.max(
      1,
      Math.ceil(travelDistance / this.sweepResolution)
    );
    let safeFraction = 0;
    let hitFraction = null;

    if (distanceToTrack(startX, startZ, this.trackId) >= collisionLimit) {
      hitFraction = 0;
    } else {
      for (let index = 1; index <= steps; index += 1) {
        const fraction = index / steps;
        const x = startX + deltaX * fraction;
        const z = startZ + deltaZ * fraction;
        if (distanceToTrack(x, z, this.trackId) < collisionLimit) {
          safeFraction = fraction;
          continue;
        }
        let low = safeFraction;
        let high = fraction;
        for (let iteration = 0; iteration < 12; iteration += 1) {
          const middle = (low + high) / 2;
          const middleX = startX + deltaX * middle;
          const middleZ = startZ + deltaZ * middle;
          if (distanceToTrack(middleX, middleZ, this.trackId) <
              collisionLimit) {
            low = middle;
          } else {
            high = middle;
          }
        }
        hitFraction = low;
        break;
      }
    }

    if (hitFraction === null) return { collided: false, speed };

    if (hitFraction === 0) {
      const progress = getTrackProgress(previousPosition, this.trackId);
      const { point, tangent } = getTrackSurface(progress, 0, this.trackId);
      const tangentLength = Math.hypot(tangent.x, tangent.z) || 1;
      const normalX = tangent.z / tangentLength;
      const normalZ = -tangent.x / tangentLength;
      const lateralOffset =
        (startX - point.x) * normalX + (startZ - point.z) * normalZ;
      const safeOffset = Math.sign(lateralOffset || 1) *
        (collisionLimit - 0.02);
      car.position.x = point.x + normalX * safeOffset;
      car.position.z = point.z + normalZ * safeOffset;
    } else {
      const resolvedFraction = Math.max(0, hitFraction - 0.002);
      car.position.x = startX + deltaX * resolvedFraction;
      car.position.z = startZ + deltaZ * resolvedFraction;
    }

    if (this.collisionCooldown > 0) {
      return {
        collided: false,
        speed
      };
    }

    this.collisionCooldown = 0.35;

    return {
      collided: true,
      speed: speed * 0.35
    };
  }
}
