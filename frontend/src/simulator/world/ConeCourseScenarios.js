import { TECHNICAL_SCENARIO } from './TechnicalTestScenario.js';

const cone = (id, x, z) => Object.freeze({ id, position: Object.freeze([x, z]), radiusM: 0.2 });
function course({ id, title, start, finish, gates, cones, roadWidthM = 9, speedZone = null }) {
  return Object.freeze({ ...TECHNICAL_SCENARIO, id, title, start: Object.freeze(start), roadWidthM,
    bounds: Object.freeze({ minX: -5.5, maxX: 5.5, minZ: -30, maxZ: 47 }),
    destination: Object.freeze(finish), stopSigns: Object.freeze([]), yieldSigns: Object.freeze([]),
    trainingSigns: Object.freeze([]), trafficMode: 'none', parkingLayout: null,
    coneChallenge: Object.freeze({ id, title, checkpoints: Object.freeze(gates.map((gate) => gate.id)), speedZone }),
    trainingGates: Object.freeze(gates.map((gate) => Object.freeze({ ...gate, from: Object.freeze(gate.from), to: Object.freeze(gate.to) }))),
    trainingCones: Object.freeze(cones), segments: Object.freeze([{ kind: 'synthetic-cone-course', simulated: true }]) });
}

export const TECHNICAL_CONE_SLALOM = course({
  id: 'cone-slalom', title: 'Zigzag entre conos — SIMULADO', start: { x: 0, z: 42, heading: 0 },
  finish: { x: 0, z: -22, radiusM: 2.4 }, roadWidthM: 9,
  gates: [
    { id: 'slalom-gate-1', from: [-4.3, 30], to: [-1.5, 30] },
    { id: 'slalom-gate-2', from: [1.5, 18], to: [4.3, 18] },
    { id: 'slalom-gate-3', from: [-4.3, 6], to: [-1.5, 6] },
    { id: 'slalom-gate-4', from: [1.5, -6], to: [4.3, -6] },
    { id: 'slalom-finish', from: [-4.3, -18], to: [4.3, -18] }
  ],
  cones: [cone('slalom-left-1', -1, 25), cone('slalom-right-1', 1, 13), cone('slalom-left-2', -1, 1),
    cone('slalom-right-2', 1, -11), cone('slalom-boundary-left-a', -4.65, 28), cone('slalom-boundary-left-b', -4.65, 10),
    cone('slalom-boundary-right-a', 4.65, 22), cone('slalom-boundary-right-b', 4.65, -2)]
});

export const TECHNICAL_CONE_PRECISION = course({
  id: 'cone-precision', title: 'Control y precisión — SIMULADO', start: { x: 0, z: 42, heading: 0 },
  finish: { x: 0, z: -21, radiusM: 2 }, roadWidthM: 9, speedZone: Object.freeze({ minZ: -16, maxZ: -7, maxSpeedMps: 2.2 }),
  gates: [
    { id: 'precision-entry', from: [-3.8, 31], to: [3.8, 31] },
    { id: 'precision-turn', from: [-3.8, 12], to: [-0.2, 12] },
    { id: 'precision-exit', from: [0.2, -2], to: [3.8, -2] },
    { id: 'precision-stop', from: [-3.8, -18], to: [3.8, -18] }
  ],
  cones: [cone('precision-entry-left', -4.4, 31), cone('precision-entry-right', 4.4, 31),
    cone('precision-turn-inner-a', -0.1, 17), cone('precision-turn-inner-b', 1.8, 11),
    cone('precision-turn-outer-a', -4.4, 15), cone('precision-turn-outer-b', -4.4, 4),
    cone('precision-exit-left', -4.4, -2), cone('precision-exit-right', 4.4, -2),
    cone('precision-stop-left', -4.4, -18), cone('precision-stop-right', 4.4, -18)]
});
