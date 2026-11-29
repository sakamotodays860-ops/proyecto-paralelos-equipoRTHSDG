/** Progress for open routes; no closed-loop or lap semantics. */
export function measureOpenRouteProgress(position, start, destination) {
  const dx = destination.x - start.x, dz = destination.z - start.z;
  const length = Math.hypot(dx, dz);
  if (length === 0) return { distanceM: 0, remainingM: 0, fraction: 1, arrived: true };
  const fraction = Math.max(0, Math.min(1, ((position.x - start.x) * dx + (position.z - start.z) * dz) / (length * length)));
  const remainingM = Math.hypot(destination.x - position.x, destination.z - position.z);
  return { distanceM: Math.round(length * fraction), remainingM: Math.round(remainingM), fraction, arrived: remainingM <= (destination.radiusM ?? 2) };
}

/** Measure progress along an open polyline; path coordinates are local metres. */
export function measurePolylineRouteProgress(position, path, destinationRadiusM = 2) {
  if (!Array.isArray(path) || path.length < 2) throw new TypeError('A geographic route path needs two or more points');
  let total = 0, nearestDistanceSq = Infinity, distanceAtNearest = 0;
  for (let index = 0; index < path.length - 1; index += 1) {
    const start = path[index], end = path[index + 1];
    const dx = end.x - start.x, dz = end.z - start.z;
    const lengthSq = dx * dx + dz * dz, length = Math.sqrt(lengthSq);
    if (!Number.isFinite(lengthSq) || lengthSq <= 1e-10) throw new TypeError('Geographic route contains a collapsed segment');
    const t = Math.max(0, Math.min(1, ((position.x - start.x) * dx + (position.z - start.z) * dz) / lengthSq));
    const nearestX = start.x + t * dx, nearestZ = start.z + t * dz;
    const distanceSq = (position.x - nearestX) ** 2 + (position.z - nearestZ) ** 2;
    if (distanceSq < nearestDistanceSq) { nearestDistanceSq = distanceSq; distanceAtNearest = total + t * length; }
    total += length;
  }
  const destination = path.at(-1);
  const remaining = Math.hypot(destination.x - position.x, destination.z - position.z);
  const distanceM = Math.round(distanceAtNearest);
  return { distanceM, remainingM: Math.round(Math.max(0, total - distanceAtNearest)),
    fraction: total ? Math.max(0, Math.min(1, distanceAtNearest / total)) : 1,
    crossTrackM: Math.sqrt(nearestDistanceSq), arrived: remaining <= destinationRadiusM && distanceAtNearest / total >= 0.98 };
}
