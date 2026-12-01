const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const KMH_PER_MPS = 3.6;
export const VEHICLE_CONFIG = Object.freeze({ maxSpeedMps: 9.72, accelerationMps2: 2.1, brakeMps2: 5.5,
  reverseMps: 2.2, wheelbaseM: 2.65, maxSteerRad: 0.48, steeringRateRadPerSecond: 10.5,
  steeringCenterRateRadPerSecond: 5.4, steeringSpeedSensitivity: 0.005, reverseHoldToShiftSeconds: 0.45,
  // Preserves the original coast response (approximately 0.985 retention per 60 Hz step).
  coastDragPerSecond: -Math.log(0.985) * 60 });
export function createVehicleState(start = { x: 0, z: 44, heading: 0 }) {
  return { x: start.x ?? 0, z: start.z ?? 44, heading: start.heading ?? 0, speedMps: 0, gear: 'D', steering: 0,
    reverseHoldSeconds: 0, reverseFromBrake: false,
    parkingBrake: false, signal: 'off', hazards: false, headlights: false,
    camera: 'third-person', collision: false };
}
export function speedKmh(speedMps) { return Math.round(Math.abs(speedMps) * KMH_PER_MPS); }

/** SI units throughout; synthetic, unvalidated bicycle-model prototype. */
export function stepVehicle(state, input, dt, bounds = { minX: -5, maxX: 5, minZ: -60, maxZ: 50 }) {
  const delta = clamp(dt, 0, 0.05);
  const stoppedForGearChange = Math.abs(state.speedMps) < 0.03;
  if (input.reverse && stoppedForGearChange) { state.gear = state.gear === 'R' ? 'D' : 'R'; state.reverseFromBrake = false; state.reverseHoldSeconds = 0; }
  if (input.drive && stoppedForGearChange) { state.gear = 'D'; state.reverseFromBrake = false; state.reverseHoldSeconds = 0; }
  const steerDirection = (input.steerRight ? 1 : 0) - (input.steerLeft ? 1 : 0);
  const speedAdjustedSteer = steerDirection * VEHICLE_CONFIG.maxSteerRad
    / (1 + Math.abs(state.speedMps) * VEHICLE_CONFIG.steeringSpeedSensitivity);
  const steeringRate = steerDirection ? VEHICLE_CONFIG.steeringRateRadPerSecond : VEHICLE_CONFIG.steeringCenterRateRadPerSecond;
  state.steering += clamp(speedAdjustedSteer - state.steering, -steeringRate * delta, steeringRate * delta);
  state.parkingBrake = Boolean(input.parkingBrake);
  const braking = Boolean(input.brake || input.brakeReverse);
  const autoReverse = Boolean(input.brakeReverse && state.gear === 'R');
  if (state.parkingBrake || (braking && !autoReverse)) {
    const decel = state.parkingBrake ? 12 : VEHICLE_CONFIG.brakeMps2;
    const remainingSpeed = Math.max(0, Math.abs(state.speedMps) - decel * delta);
    state.speedMps = remainingSpeed === 0 ? 0 : Math.sign(state.speedMps) * remainingSpeed;
    if (state.gear === 'D' && input.brakeReverse && !state.parkingBrake) {
      if (Math.abs(state.speedMps) <= 0.03) state.reverseHoldSeconds += delta;
      else state.reverseHoldSeconds = 0;
      if (state.reverseHoldSeconds >= VEHICLE_CONFIG.reverseHoldToShiftSeconds) {
        state.gear = 'R'; state.reverseFromBrake = true;
      }
    }
  } else if (autoReverse || input.accelerate) {
    const direction = state.gear === 'R' ? -1 : 1;
    const limit = direction < 0 ? VEHICLE_CONFIG.reverseMps : VEHICLE_CONFIG.maxSpeedMps;
    state.speedMps = direction * Math.min(limit, Math.abs(state.speedMps) + VEHICLE_CONFIG.accelerationMps2 * delta);
  } else {
    state.reverseHoldSeconds = 0;
    state.reverseFromBrake = false;
    state.speedMps *= Math.exp(-VEHICLE_CONFIG.coastDragPerSecond * delta);
    if (Math.abs(state.speedMps) < 0.015) state.speedMps = 0;
  }
  const signedDistance = state.speedMps * delta;
  state.heading += signedDistance / VEHICLE_CONFIG.wheelbaseM * Math.tan(state.steering);
  const previous = { x: state.x, z: state.z };
  state.x += Math.sin(state.heading) * signedDistance;
  state.z -= Math.cos(state.heading) * signedDistance;
  state.collision = state.x < bounds.minX || state.x > bounds.maxX || state.z < bounds.minZ || state.z > bounds.maxZ;
  if (state.collision) { state.x = previous.x; state.z = previous.z; state.speedMps = 0; }
  return state;
}
