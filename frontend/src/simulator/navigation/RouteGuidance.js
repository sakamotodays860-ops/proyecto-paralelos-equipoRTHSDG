/** Geometric, candidate-only guidance derived from the exact driving polyline. */
export function getRouteGuidance(position, path, { prepareWithinM = 55, nearTurnM = 14 } = {}) {
  if (!Array.isArray(path) || path.length < 2) return { text: 'Sigue la vía disponible.', maneuver: null, distanceM: null };

  const cumulative = [0];
  for (let index = 1; index < path.length; index += 1) {
    cumulative[index] = cumulative[index - 1] + Math.hypot(path[index].x - path[index - 1].x,
      path[index].z - path[index - 1].z);
  }

  let cursorM = 0, nearestSq = Infinity;
  for (let index = 0; index < path.length - 1; index += 1) {
    const a = path[index], b = path[index + 1], dx = b.x - a.x, dz = b.z - a.z;
    const lengthSq = dx * dx + dz * dz;
    if (lengthSq < 1e-8) continue;
    const t = Math.max(0, Math.min(1, ((position.x - a.x) * dx + (position.z - a.z) * dz) / lengthSq));
    const distanceSq = (position.x - a.x - t * dx) ** 2 + (position.z - a.z - t * dz) ** 2;
    if (distanceSq < nearestSq) {
      nearestSq = distanceSq;
      cursorM = cumulative[index] + Math.sqrt(lengthSq) * t;
    }
  }

  for (let index = 1; index < path.length - 1; index += 1) {
    const distanceM = cumulative[index] - cursorM;
    if (distanceM < 5 || distanceM > prepareWithinM) continue;
    const incoming = unit(path[index].x - path[index - 1].x, path[index].z - path[index - 1].z);
    const outgoing = unit(path[index + 1].x - path[index].x, path[index + 1].z - path[index].z);
    if (!incoming || !outgoing) continue;
    const cross = incoming.x * outgoing.z - incoming.z * outgoing.x;
    const dot = incoming.x * outgoing.x + incoming.z * outgoing.z;
    const angle = Math.atan2(cross, dot);
    if (Math.abs(angle) < Math.PI / 6) continue;
    // In the world's X/Z (north is -Z) frame, a positive signed turn is right.
    const direction = angle > 0 ? 'derecha' : 'izquierda';
    const roundedDistance = Math.max(1, Math.round(distanceM));
    return { maneuver: direction, distanceM: roundedDistance,
      text: distanceM <= nearTurnM ? `Gira a la ${direction} en la próxima intersección.`
        : `Prepárate para girar a la ${direction} en ${roundedDistance} m.` };
  }

  const remainingM = Math.max(0, cumulative.at(-1) - cursorM);
  if (remainingM <= nearTurnM) return { maneuver: 'destination', distanceM: Math.round(remainingM), text: 'Has llegado al final del tramo candidato.' };
  return { maneuver: null, distanceM: null, text: 'Continúa por la vía siguiendo el trazado resaltado.' };
}

function unit(x, z) {
  const length = Math.hypot(x, z);
  return length > 1e-8 ? { x: x / length, z: z / length } : null;
}
