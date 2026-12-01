import { getVehicle } from '../../game/VehicleCatalog.js';
import { TECHNICAL_SCENARIO } from './TechnicalTestScenario.js';

export const URBAN_PRACTICE_CAR_SCALE = 0.5;
const vehicle = getVehicle('neon-starter');
const practiceFootprint = Object.freeze({
  lengthM: vehicle.length * URBAN_PRACTICE_CAR_SCALE,
  widthM: vehicle.width * URBAN_PRACTICE_CAR_SCALE
});
const carObstacle = (id, center, heading = Math.PI / 2) => Object.freeze({ id, type: 'parked-vehicle',
  center: Object.freeze(center), lengthM: practiceFootprint.lengthM, widthM: practiceFootprint.widthM, heading });
const parkingCones = (prefix, center, heading, halfLength, halfWidth) => {
  const forward = [Math.sin(heading), -Math.cos(heading)], lateral = [Math.cos(heading), Math.sin(heading)];
  return [-1, 1].flatMap((along) => [-1, 1].map((across) => Object.freeze({
    id: `${prefix}-${along < 0 ? 'a' : 'b'}${across < 0 ? 'l' : 'r'}`,
    position: Object.freeze([center[0] + forward[0] * halfLength * along + lateral[0] * halfWidth * across,
      center[1] + forward[1] * halfLength * along + lateral[1] * halfWidth * across]), radiusM: 0.2
  })));
};

function makeScenario({ id, title, start, roadWidthM, bounds, layout }) {
  const scenario = {
    ...TECHNICAL_SCENARIO,
    id, title, roadWidthM,
    bounds: Object.freeze(bounds),
    start: Object.freeze(start),
    destination: Object.freeze({ x: 100, z: 100, radiusM: 2 }),
    destinationName: layout.label,
    stopSigns: Object.freeze([]), yieldSigns: Object.freeze([]), trainingSigns: Object.freeze([]),
    trafficMode: 'none',
    segments: Object.freeze([{ kind: 'training-aisle' }, { kind: `marked-${layout.mode}-parking`, simulated: true }]),
    parkingLayout: Object.freeze({
      vehicleFootprint: practiceFootprint, vehicleId: 'neon-starter', vehicleScale: URBAN_PRACTICE_CAR_SCALE,
      approachDistanceM: 24, alignDistanceM: 8, speedCheckDistanceM: 8,
      maxManeuverSpeedMps: 2.5, stopSpeedMps: 0.06, headingToleranceRad: 0.18,
      positionMarginM: 0.12, requireParkingBrake: true,
      ...layout
    })
  };
  return Object.freeze(scenario);
}

/** Original B.4.3 forward-entry battery exercise remains selectable as-is. */
export const TECHNICAL_PARKING_SCENARIO = makeScenario({
  id: 'technical-parking-bay', title: 'Estacionamiento en batería — SIMULADO',
  start: { x: 0, z: 30, heading: 0 }, roadWidthM: 10,
  bounds: { minX: -12, maxX: 22, minZ: -28, maxZ: 40 },
  layout: {
    id: 'simulated-bay-p1', mode: 'battery', label: 'SIMULACIÓN · BATERÍA P1',
    slot: Object.freeze({ center: Object.freeze([10, -7]), heading: Math.PI / 2, lengthM: 4.8, widthM: 3.4 }),
    adjacentSlots: Object.freeze([
      Object.freeze({ center: Object.freeze([10, -12]), heading: Math.PI / 2, lengthM: 4.8, widthM: 3.4 }),
      Object.freeze({ center: Object.freeze([10, -2]), heading: Math.PI / 2, lengthM: 4.8, widthM: 3.4 })
    ]),
    obstacles: Object.freeze([
      carObstacle('battery-parked-north', [10, -12]), carObstacle('battery-parked-south', [10, -2]),
      Object.freeze({ id: 'battery-wheel-stop', type: 'curb', center: Object.freeze([12.8, -7]),
        lengthM: 0.22, widthM: 2.8, heading: Math.PI / 2 })
    ]),
    requireReverseEntry: false, requireReverseUse: false
  }
});

/** Parallel-parking curbside space with a real reverse S-maneuver approach. */
export const TECHNICAL_PARALLEL_PARKING_SCENARIO = makeScenario({
  id: 'technical-parallel-parking', title: 'Estacionamiento paralelo — SIMULADO',
  // The initial aisle offset leaves room for the swept front corner during the
  // first reverse arc before counter-steering toward the simulated curbside slot.
  start: { x: 3.5, z: -11.7, heading: 0 }, roadWidthM: 14,
  bounds: { minX: -8, maxX: 14, minZ: -26, maxZ: 18 },
  layout: {
    id: 'simulated-parallel-p2', mode: 'parallel', label: 'SIMULACIÓN · PARALELO P2',
    slot: Object.freeze({ center: Object.freeze([5.9, -4.5]), heading: 0, lengthM: 7.2, widthM: 2.8 }),
    obstacles: Object.freeze([
      carObstacle('parallel-parked-rear', [5.9, -16.5], 0),
      carObstacle('parallel-parked-front', [5.9, 5]),
      Object.freeze({ id: 'parallel-curb', type: 'curb', center: Object.freeze([7.2, -4.5]),
        lengthM: 22, widthM: 0.22, heading: 0 })
    ]),
    requireReverseUse: true, requireReverseEntry: true, requireIndicator: 'right',
    curbEdge: Object.freeze({ axis: 'x', side: 'positive', edgeM: 7.2, minGapM: 0.2, maxGapM: 0.95 }),
    longitudinalCenterToleranceM: 2
  }
});

/** The same marked battery space, approached longitudinally in reverse. */
export const TECHNICAL_REVERSE_PARKING_SCENARIO = makeScenario({
  id: 'technical-reverse-parking', title: 'Estacionamiento en reversa — SIMULADO',
  start: { x: 5, z: -7, heading: -Math.PI / 2 }, roadWidthM: 10,
  bounds: { minX: -12, maxX: 22, minZ: -28, maxZ: 20 },
  layout: {
    id: 'simulated-reverse-bay-p3', mode: 'reverse-battery', label: 'SIMULACIÓN · REVERSA P3',
    slot: Object.freeze({ center: Object.freeze([10, -7]), heading: Math.PI / 2, lengthM: 4.8, widthM: 3.4 }),
    obstacles: Object.freeze([
      carObstacle('reverse-parked-north', [10, -12]), carObstacle('reverse-parked-south', [10, -2]),
      Object.freeze({ id: 'reverse-wheel-stop', type: 'curb', center: Object.freeze([12.8, -7]),
        lengthM: 0.22, widthM: 2.8, heading: Math.PI / 2 })
    ]),
    requireReverseUse: true, requireReverseEntry: true
  }
});

/** Cone-marked alternatives reuse each existing evaluated parking layout. */
export const TECHNICAL_CONE_PARKING_SCENARIOS = Object.freeze([
  TECHNICAL_PARKING_SCENARIO, TECHNICAL_PARALLEL_PARKING_SCENARIO, TECHNICAL_REVERSE_PARKING_SCENARIO
].map((scenario) => Object.freeze({ ...scenario, id: `${scenario.id}-cones`, title: `${scenario.title} · CONOS`,
  coneChallenge: Object.freeze({ id: 'cone-parking', title: 'Estacionamiento con conos', checkpoints: Object.freeze([]) }),
  trainingCones: parkingCones(scenario.parkingLayout.id, scenario.parkingLayout.slot.center, scenario.parkingLayout.slot.heading,
    scenario.parkingLayout.slot.lengthM / 2 + 0.38, scenario.parkingLayout.slot.widthM / 2 + 0.38) })));
