/** Find a verified point on the current candidate route behind the car. */
export function findSafeRouteRecoveryPoint(path, routeDistanceM, isSafe, offsetsM = [4, 8, 12, 18, 25, 35, 50, 70]) {
  if (!Array.isArray(path) || path.length < 2 || typeof isSafe !== 'function') return null;
  const cumulative = [0];
  for (let index = 1; index < path.length; index += 1) {
    cumulative[index] = cumulative[index - 1] + Math.hypot(path[index].x - path[index - 1].x,
      path[index].z - path[index - 1].z);
  }
  const routeLength = cumulative.at(-1);
  for (const offset of offsetsM) {
    const sampleDistance = Math.max(0, Math.min(routeLength, routeDistanceM - Math.max(0, offset)));
    const candidate = sampleAt(path, cumulative, sampleDistance);
    if (candidate && isSafe(candidate)) return candidate;
  }
  return null;
}

function sampleAt(path, cumulative, distanceM) {
  let index = 0;
  while (index < cumulative.length - 2 && cumulative[index + 1] < distanceM) index += 1;
  const a = path[index], b = path[index + 1];
  const length = cumulative[index + 1] - cumulative[index];
  if (length < 1e-8) return null;
  const t = Math.max(0, Math.min(1, (distanceM - cumulative[index]) / length));
  const dx = b.x - a.x, dz = b.z - a.z;
  return { x: a.x + dx * t, z: a.z + dz * t, heading: Math.atan2(dx, -dz), routeDistanceM: distanceM };
}
