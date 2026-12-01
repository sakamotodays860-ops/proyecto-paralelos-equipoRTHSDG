export const CONTROL_MAP = Object.freeze({
  KeyW: 'accelerate', ArrowUp: 'accelerate', KeyS: 'brakeReverse', ArrowDown: 'brakeReverse',
  KeyA: 'steerLeft', ArrowLeft: 'steerLeft', KeyD: 'steerRight', ArrowRight: 'steerRight',
  KeyR: 'reverse', KeyF: 'drive', Space: 'brake', KeyP: 'parkingBrake', KeyQ: 'signalLeft',
  KeyE: 'signalRight', KeyH: 'hazards', KeyB: 'horn', KeyL: 'headlights', KeyC: 'camera'
});
export const CONTROL_ACTIONS = Object.freeze([...new Set(Object.values(CONTROL_MAP))]);
export function actionForCode(code) { return CONTROL_MAP[code] ?? null; }
