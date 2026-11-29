function pointSegmentDistanceSquared(point, start, end) {
  const dx = end[0] - start[0], dz = end[1] - start[1];
  const lengthSquared = dx * dx + dz * dz;
  const t = lengthSquared > 0 ? Math.max(0, Math.min(1, ((point.x - start[0]) * dx + (point.z - start[1]) * dz) / lengthSquared)) : 0;
  const x = start[0] + t * dx, z = start[1] + t * dz;
  return (point.x - x) ** 2 + (point.z - z) ** 2;
}

/** Approximate drivable corridor test using mapped road centerlines and widths. */
export function isWithinRoadNetwork(point, roads, toleranceM = 0.55) {
  if (!Number.isFinite(point?.x) || !Number.isFinite(point?.z) || !Array.isArray(roads)) return false;
  for (const road of roads) {
    if (!Array.isArray(road.coordinates) || road.coordinates.length < 2 || !Number.isFinite(road.widthM)) continue;
    const radius = road.widthM / 2 + toleranceM;
    const limit = radius * radius;
    for (let i = 0; i < road.coordinates.length - 1; i += 1) {
      if (pointSegmentDistanceSquared(point, road.coordinates[i], road.coordinates[i + 1]) <= limit) return true;
    }
  }
  return false;
}
