export function orientedRectangle(center, lengthM, widthM, heading = 0) {
  const forward = { x: Math.sin(heading), z: -Math.cos(heading) };
  const lateral = { x: Math.cos(heading), z: Math.sin(heading) };
  return { center: { x: center[0] ?? center.x, z: center[1] ?? center.z },
    halfLength: lengthM / 2, halfWidth: widthM / 2, forward, lateral };
}

export function rectangleCorners(rectangle) {
  const { center, halfLength, halfWidth, forward: f, lateral: l } = rectangle;
  return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([along, across]) => ({
    x: center.x + f.x * halfLength * along + l.x * halfWidth * across,
    z: center.z + f.z * halfLength * along + l.z * halfWidth * across
  }));
}

export function rectanglesOverlap(first, second, toleranceM = 0) {
  const delta = { x: second.center.x - first.center.x, z: second.center.z - first.center.z };
  for (const axis of [first.forward, first.lateral, second.forward, second.lateral]) {
    const firstRadius = first.halfLength * Math.abs(dot(axis, first.forward))
      + first.halfWidth * Math.abs(dot(axis, first.lateral));
    const secondRadius = second.halfLength * Math.abs(dot(axis, second.forward))
      + second.halfWidth * Math.abs(dot(axis, second.lateral));
    if (Math.abs(dot(delta, axis)) > firstRadius + secondRadius + toleranceM) return false;
  }
  return true;
}

export function rectangleContains(outer, inner, marginM = 0) {
  return rectangleCorners(inner).every((point) => {
    const relative = { x: point.x - outer.center.x, z: point.z - outer.center.z };
    return Math.abs(dot(relative, outer.forward)) <= outer.halfLength - marginM
      && Math.abs(dot(relative, outer.lateral)) <= outer.halfWidth - marginM;
  });
}

export function angleDifference(first, second) {
  let value = first - second;
  while (value > Math.PI) value -= Math.PI * 2;
  while (value < -Math.PI) value += Math.PI * 2;
  return Math.abs(value);
}

/** Parking orientation is an axis: facing either end of the stall is aligned. */
export function axisAngleDifference(first, second) {
  let value = first - second;
  while (value > Math.PI / 2) value -= Math.PI;
  while (value < -Math.PI / 2) value += Math.PI;
  return Math.abs(value);
}

const dot = (a, b) => a.x * b.x + a.z * b.z;
