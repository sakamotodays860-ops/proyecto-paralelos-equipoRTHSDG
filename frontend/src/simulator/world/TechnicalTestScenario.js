/** Synthetic geometry in metres; this is not a Yacuiba map. */
export const TECHNICAL_SCENARIO = Object.freeze({
  id: 'technical-test', title: 'Entorno técnico de pruebas — no representa Yacuiba',
  roadWidthM: 10, bounds: Object.freeze({ minX: -5, maxX: 5, minZ: -65, maxZ: 50 }),
  start: Object.freeze({ x: 0, z: 44 }), destination: Object.freeze({ x: 0, z: -56, radiusM: 3 }),
  stopSigns: Object.freeze([{ id: 'training-stop-01', type: 'STOP', position: Object.freeze([0, -10]),
    approach: Object.freeze([0, 1]), stopWindowM: 4, holdSecondsRequired: 0.6,
    source: 'simulated-educational', verified: false, scope: 'synthetic-training-road' }]),
  yieldSigns: Object.freeze([{ id: 'training-yield-01', type: 'YIELD', position: Object.freeze([0, 16]),
    approach: Object.freeze([0, 1]), conflictPosition: Object.freeze([0, 8]), decisionWindowM: 16,
    safeGapM: 7, source: 'simulated-educational', verified: false, scope: 'synthetic-training-road' }]),
  trainingSigns: Object.freeze([
    Object.freeze({ id: 'training-speed-01', type: 'SPEED_LIMIT', label: '20', position: Object.freeze([0, 36]) }),
    Object.freeze({ id: 'training-no-turn-01', type: 'NO_TURN', label: 'NO GIRO', position: Object.freeze([0, -1]) }),
    Object.freeze({ id: 'training-crosswalk-01', type: 'CROSSWALK', label: 'PEATÓN', position: Object.freeze([0, -20]) }),
    Object.freeze({ id: 'training-intersection-01', type: 'INTERSECTION_WARNING', label: 'CRUCE', position: Object.freeze([0, -36]) })
  ].map((sign) => Object.freeze({ ...sign, source: 'simulated-educational', verified: false }))),
  trafficMode: 'none',
  segments: Object.freeze([{ kind: 'straight', fromZ: 44, toZ: -65 }, { kind: 'simple-crossing', atZ: -12 }, { kind: 'destination-area', fromZ: -53, toZ: -59 }])
});

/** A fixed, visible actor traverses the synthetic cross street during practice. */
export const TECHNICAL_SCENARIO_WITH_TRAFFIC = Object.freeze({
  ...TECHNICAL_SCENARIO, id: 'technical-test-yield-traffic', trafficMode: 'yield-crossing'
});

const intersectionPractice = (direction) => Object.freeze({
  ...TECHNICAL_SCENARIO,
  id: `technical-turn-${direction}`,
  title: `Ejercicio sintético de giro a la ${direction}`,
  bounds: Object.freeze({ minX: -24, maxX: 24, minZ: -65, maxZ: 50 }),
  stopSigns: Object.freeze([]),
  yieldSigns: Object.freeze([{ id: 'training-intersection-yield', type: 'YIELD', position: Object.freeze([0, -15]),
    approach: Object.freeze([0, 1]), conflictPosition: Object.freeze([0, -28]), decisionWindowM: 17, safeGapM: 8,
    source: 'simulated-educational', verified: false, scope: 'synthetic-training-road' }]),
  trafficMode: 'intersection-conflict',
  destination: Object.freeze({ x: direction === 'left' ? -16 : 16, z: -28, radiusM: 3 }),
  maneuverIntersections: Object.freeze([{ id: `training-turn-${direction}`, center: Object.freeze([0, -28]),
    expectedDirection: direction, zoneRadiusM: 11, approachWarningM: 26, exitLateralM: 4.6, exitCorridorM: 9,
    conflictRadiusM: 6, source: 'simulated-educational' }])
});

export const TECHNICAL_INTERSECTION_LEFT = intersectionPractice('left');
export const TECHNICAL_INTERSECTION_RIGHT = intersectionPractice('right');

export const TECHNICAL_ROUNDABOUT = Object.freeze({
  ...TECHNICAL_SCENARIO,
  id: 'technical-roundabout-practice', title: 'Ejercicio sintético de rotonda — no representa Yacuiba',
  bounds: Object.freeze({ minX: -24, maxX: 28, minZ: -65, maxZ: 50 }),
  stopSigns: Object.freeze([]),
  yieldSigns: Object.freeze([{ id: 'training-roundabout-yield', type: 'YIELD', position: Object.freeze([0, -12]),
    approach: Object.freeze([0, 1]), conflictPosition: Object.freeze([0, -18.2]), decisionWindowM: 12, safeGapM: 7.5,
    source: 'simulated-educational', verified: false, scope: 'synthetic-training-road' }]),
  trafficMode: 'roundabout-practice',
  destination: Object.freeze({ x: 14, z: -23, radiusM: 3 }),
  roundabout: Object.freeze({ id: 'training-roundabout', center: Object.freeze([5, -18]), entryPosition: Object.freeze([0, -18]),
    exitPosition: Object.freeze([10, -23]), exitAxis: 'east', trackInnerRadiusM: 3.5, trackOuterRadiusM: 9.5,
    entryRadiusM: 2.8, entrySafetyRadiusM: 7, exitCorridorM: 4.5, minimumExitProgressRad: 0.72,
    minimumExitProgressRad: 0.55, exitIndicator: 'right', requireExitIndicator: true, source: 'simulated-educational' })
});
