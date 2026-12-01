import { PHYSICS_CONFIG } from './PhysicsConfig.js';

function crossedForward(previous, current, target) {
  if (current >= previous) return target > previous && target <= current;
  return target > previous || target <= current;
}

export class RampSystem {
  constructor(zones = []) {
    this.ramps = zones.filter((zone) => zone.type === 'ramp');
    this.state = 'GROUNDED';
    this.verticalVelocity = 0;
    this.airTime = 0;
    this.airOffset = 0;
  }

  update(
    car,
    previousProgress,
    currentProgress,
    delta,
    speed,
    surfaceHeight = 0
  ) {
    if (this.state === 'GROUNDED' &&
        speed > 0.18 &&
        this.ramps.some((ramp) =>
          crossedForward(previousProgress, currentProgress, ramp.start)
        )) {
      this.state = 'LAUNCHING';
      this.verticalVelocity = 7.2;
      this.airTime = 0;
      this.airOffset = 0;
    }

    if (this.state === 'GROUNDED') {
      car.position.y = surfaceHeight;
      return this.state;
    }
    const safeDelta = Math.max(
      0,
      Math.min(delta, PHYSICS_CONFIG.maxFrameDeltaSeconds)
    );
    const substeps = Math.max(
      1,
      Math.ceil(safeDelta / PHYSICS_CONFIG.substepSeconds)
    );
    const substep = safeDelta / substeps;
    if (this.state === 'LAUNCHING') this.state = 'AIRBORNE';
    for (let index = 0; index < substeps; index += 1) {
      this.airTime += substep;
      this.verticalVelocity -= 17 * substep;
      this.airOffset += this.verticalVelocity * substep;
      if (this.verticalVelocity <= 0) this.state = 'LANDING';
      if (this.airOffset <= 0) {
        this.airOffset = 0;
        this.verticalVelocity = 0;
        this.state = 'GROUNDED';
        this.airTime = 0;
        break;
      }
    }
    car.position.y = surfaceHeight + this.airOffset;
    return this.state;
  }

  reset(car) {
    this.state = 'GROUNDED';
    this.verticalVelocity = 0;
    this.airTime = 0;
    this.airOffset = 0;
    if (car) car.position.y = 0;
  }
}
