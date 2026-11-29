const ZONE_TRAFFIC = Object.freeze({
  'ruta-9': { maxVehicles: 3, minSpeedMps: 4.0, maxSpeedMps: 7.1, seed: 901 },
  'mercado-petrolero': { maxVehicles: 4, minSpeedMps: 2.8, maxSpeedMps: 5.2, seed: 502 },
  'centro-yacuiba': { maxVehicles: 5, minSpeedMps: 2.4, maxSpeedMps: 4.6, seed: 120 },
});

const ELIGIBLE_ROADS = new Set(['residential', 'tertiary', 'secondary', 'primary', 'trunk', 'unclassified', 'living_street']);
const VEHICLE_LENGTH_M = 3.7;
const VEHICLE_WIDTH_M = 1.55;
const ACCELERATION_MPS2 = 1.15;
const BRAKING_MPS2 = 3.7;
const STOP_LINE_M = 4.2;

/**
 * Lightweight autonomous traffic on directed loops derived from the loaded road
 * network. This is a visual traffic approximation, not a traffic measurement.
 */
export class TrafficSystem {
  constructor({ roads = [], buildings = [], graphNodes = [], routePath = [], routeId, signals = [], signalProvider = null,
    signalController = null, intersectionController = null, pedestrianProvider = null, maxVehicles, seed } = {}) {
    this.routeId = routeId;
    this.config = { ...(ZONE_TRAFFIC[routeId] ?? ZONE_TRAFFIC['ruta-9']), ...(maxVehicles == null ? {} : { maxVehicles }), ...(seed == null ? {} : { seed }) };
    this.time = 0;
    this.disposed = false;
    this.signals = signals;
    this.signalProvider = signalProvider;
    this.signalController = signalController;
    this.intersectionController = intersectionController;
    this.pedestrianProvider = pedestrianProvider;
    this.network = buildDirectedNetwork(roads, buildings, graphNodes);
    this.cycles = findTrafficCycles(this.network, routePath);
    this.vehicles = spawnTraffic(this.cycles, this.config, routePath);
    this.stats = { roadBound: true, vehicleCount: this.vehicles.length, maxVehicles: this.config.maxVehicles, movedMeters: 0, brakingEvents: 0, intersectionYields: 0, signalStops: 0, pedestrianYields: 0, blockedRecoveries: 0 };
  }

  update(deltaSeconds, player = null) {
    if (this.disposed || !this.vehicles.length) return this.stats;
    const delta = Math.min(0.1, Math.max(0, Number(deltaSeconds) || 0));
    if (delta <= 0) return this.stats;
    this.time += delta;
    if (this.signalProvider) this.signals = this.signalProvider();
    const samples = this.vehicles.map((vehicle) => sampleCycle(vehicle.cycle, vehicle.distanceM));
    const signalConstraints = this.vehicles.map((vehicle, index) => this.getSignalConstraint(vehicle, samples[index]));
    const targetSpeeds = this.vehicles.map((vehicle, index) => this.getTargetSpeed(vehicle, samples[index], index, player, samples, signalConstraints[index]));
    this.applyPredictedConflictBraking(targetSpeeds, delta);

    for (let index = 0; index < this.vehicles.length; index += 1) {
      const vehicle = this.vehicles[index];
      const previousSpeed = vehicle.speedMps;
      const target = targetSpeeds[index];
      const acceleration = target < previousSpeed ? BRAKING_MPS2 : ACCELERATION_MPS2;
      vehicle.speedMps += Math.sign(target - vehicle.speedMps) * Math.min(Math.abs(target - vehicle.speedMps), acceleration * delta);
      if (target < previousSpeed - 0.1 && previousSpeed > 0.4) this.stats.brakingEvents += 1;
      let movement = Math.min(vehicle.speedMps * delta, 0.65);
      const signalConstraint = signalConstraints[index];
      if (signalConstraint?.mustStop && signalConstraint.distanceToLine >= 0 && movement > signalConstraint.distanceToLine) {
        movement = Math.max(0, signalConstraint.distanceToLine);
        vehicle.speedMps = 0;
      }
      vehicle.distanceM = (vehicle.distanceM + movement) % vehicle.cycle.lengthM;
      this.stats.movedMeters += movement;
      vehicle.blockedSeconds = vehicle.speedMps < 0.15 ? vehicle.blockedSeconds + delta : 0;
      if (vehicle.blockedSeconds > 8) {
        // Blocked traffic gets intersection priority on its next approach and a
        // modestly lower cruise target; its position stays on the road.
        vehicle.baseSpeedMps = Math.max(this.config.minSpeedMps * 0.75, vehicle.baseSpeedMps * 0.86);
        vehicle.blockedSeconds = 0;
        this.stats.blockedRecoveries += 1;
      }
    }
    return this.stats;
  }

  getTargetSpeed(vehicle, sample, index, player, samples, signalConstraint = null) {
    let target = vehicle.baseSpeedMps;
    const remaining = sample.edge.lengthM - sample.edgeDistanceM;
    const nextNode = sample.edge.toKey;

    const signal = signalConstraint?.signal;
    if (signalConstraint?.mustStop) {
      const remainingToLine = Math.max(0, signalConstraint.distanceToLine - 0.4);
      target = Math.min(target, safeApproachSpeed(remainingToLine));
      if (remaining < STOP_LINE_M + 0.5) { target = 0; if (signalConstraint.state === 'red') this.stats.signalStops += 1; }
    }

    const crossingPedestrian = this.pedestrianProvider?.().find((pedestrian) => pedestrian.nodeKey === nextNode);
    if (crossingPedestrian && remaining < 28) {
      target = Math.min(target, safeApproachSpeed(Math.max(0, remaining - STOP_LINE_M - 1.6)));
      if (remaining < STOP_LINE_M + 1.8) target = 0;
      this.stats.pedestrianYields += 1;
    }

    const node = this.network.nodes.get(nextNode);
    const isIntersection = (node?.degree ?? 0) > 1;
    if (isIntersection && remaining < 15) {
      let earlierArrival = false;
      for (let other = 0; other < this.vehicles.length; other += 1) {
        if (other === index) continue;
        const otherSample = samples[other];
        const otherVehicle = this.vehicles[other];
        const sameCycle = otherVehicle.cycle === vehicle.cycle;
        const approachAlignment = sample.dx * otherSample.dx + sample.dz * otherSample.dz;
        if (approachAlignment > 0.72) continue;
        const otherRemaining = otherSample.edge.lengthM - otherSample.edgeDistanceM;
        const hasEntered = otherSample.edge.fromKey === nextNode
          && Math.hypot(otherSample.x - node.point[0], otherSample.z - node.point[1]) < 9;
        const sameCycleGap = sameCycle ? (otherVehicle.distanceM - vehicle.distanceM + vehicle.cycle.lengthM) % vehicle.cycle.lengthM : Infinity;
        const sameIntersectionApproach = otherSample.edge.toKey === nextNode && otherRemaining < 15;
        const configuredPriority = sameIntersectionApproach && this.intersectionController
          && !this.intersectionController.hasPriority(nextNode, sample.edge.roadId, otherSample.edge.roadId, this.signalController);
        if ((hasEntered && (!sameCycle || sameCycleGap < vehicle.cycle.lengthM / 2))
          || (!sameCycle && sameIntersectionApproach && (configuredPriority || otherVehicle.blockedSeconds > 5 || other < index))) earlierArrival = true;
      }
      if (earlierArrival) {
        target = Math.min(target, safeApproachSpeed(Math.max(0, remaining - STOP_LINE_M)));
        this.stats.intersectionYields += 1;
      }
    }

    for (let other = 0; other < this.vehicles.length; other += 1) {
      if (other === index) continue;
      const otherSample = samples[other];
      const dx = otherSample.x - sample.x, dz = otherSample.z - sample.z;
      const separation = Math.hypot(dx, dz);
      if (separation > 20 || separation < 0.001) continue;
      const alignment = sample.dx * otherSample.dx + sample.dz * otherSample.dz;
      const forward = dx * sample.dx + dz * sample.dz;
      const lateral = Math.abs(dx * sample.dz - dz * sample.dx);
      const otherVehicle = this.vehicles[other];
      const sameCycleGap = otherVehicle.cycle === vehicle.cycle
        ? (otherVehicle.distanceM - vehicle.distanceM + vehicle.cycle.lengthM) % vehicle.cycle.lengthM
        : Infinity;
      if (sameCycleGap > 0.001 && sameCycleGap < 28) {
        target = Math.min(target, safeApproachSpeed(Math.max(0, sameCycleGap - VEHICLE_LENGTH_M - 0.2)));
      } else if (forward > 0 && lateral < 3.5 && alignment > 0.25
        && (otherSample.edge.roadId === sample.edge.roadId || lateral < 2.8)) {
        target = Math.min(target, safeApproachSpeed(Math.max(0, forward - VEHICLE_LENGTH_M - 0.3)));
      }
    }

    if (player && Number.isFinite(player.x) && Number.isFinite(player.z)) {
      const dx = player.x - sample.x, dz = player.z - sample.z;
      const forward = dx * sample.dx + dz * sample.dz;
      const lateral = Math.abs(dx * sample.dz - dz * sample.dx);
      const distanceToPlayer = Math.hypot(dx, dz);
      if ((forward > 0 && forward < 22 && lateral < 3.1) || distanceToPlayer < 5.7) {
        const gap = Math.max(0, (forward > 0 ? forward : distanceToPlayer) - VEHICLE_LENGTH_M - 1.2);
        target = Math.min(target, safeApproachSpeed(gap));
      }
    }
    return Math.max(0, target);
  }

  getSignalConstraint(vehicle, sample) {
    const signal = this.signals.find((entry) => entry.nodeKey === sample.edge.toKey
      && String(entry.roadId) === String(sample.edge.roadId))
      ?? this.signals.find((entry) => entry.nodeKey === sample.edge.toKey && !entry.roadId)
      ?? this.signals.find((entry) => entry.coordinate && distance(entry.coordinate, sample.edge.to) < 3
        && (!entry.roadId || String(entry.roadId) === String(sample.edge.roadId)));
    if (!signal) return null;
    const state = String(signal.state ?? (signal.isRed ? 'red' : '')).toLowerCase();
    const distanceToLine = sample.edge.lengthM - sample.edgeDistanceM - STOP_LINE_M;
    if (state === 'red') return { signal, state, distanceToLine, mustStop: distanceToLine >= -0.05 };
    if (state === 'yellow') {
      const stoppingDistance = vehicle.speedMps * vehicle.speedMps / (2 * BRAKING_MPS2);
      const canStopSmoothly = distanceToLine > stoppingDistance + 1.2;
      return { signal, state, distanceToLine, mustStop: canStopSmoothly };
    }
    return { signal, state, distanceToLine, mustStop: false };
  }

  applyPredictedConflictBraking(targetSpeeds, delta) {
    if (this.vehicles.length < 2) return;
    const horizon = 1.25;
    for (let first = 0; first < this.vehicles.length; first += 1) for (let second = first + 1; second < this.vehicles.length; second += 1) {
      const a = this.vehicles[first], b = this.vehicles[second];
      const currentA = sampleCycle(a.cycle, a.distanceM), currentB = sampleCycle(b.cycle, b.distanceM);
      if (trafficFootprintsOverlap(currentA, currentB)) {
        // This is a recovery guard for numerical close approaches. Cars remain
        // on their lane paths; the higher id yields until the gap opens.
        targetSpeeds[second] = 0;
        targetSpeeds[first] = Math.min(targetSpeeds[first], 0.35);
        continue;
      }
      const proposedA = speedAfterTarget(a.speedMps, targetSpeeds[first], delta);
      const proposedB = speedAfterTarget(b.speedMps, targetSpeeds[second], delta);
      const futureA = sampleCycle(a.cycle, a.distanceM + proposedA * horizon);
      const futureB = sampleCycle(b.cycle, b.distanceM + proposedB * horizon);
      if (trafficFootprintsOverlap(futureA, futureB)) {
        const loser = b.id > a.id ? second : first;
        targetSpeeds[loser] = 0;
      }
    }
  }

  getSnapshot() {
    return this.vehicles.map((vehicle) => {
      const sample = sampleCycle(vehicle.cycle, vehicle.distanceM);
      return { id: vehicle.id, x: sample.x, z: sample.z, dx: sample.dx, dz: sample.dz, heading: Math.atan2(sample.dx, -sample.dz), speedMps: vehicle.speedMps,
        roadId: sample.edge.roadId, roadWidthM: sample.edge.widthM, laneOffsetM: sample.edge.laneOffsetM, role: vehicle.role };
    });
  }

  dispose() {
    this.disposed = true;
    this.vehicles.length = 0;
    this.cycles.length = 0;
    this.pedestrianProvider = null;
    this.network.nodes.clear();
    this.network.edges.length = 0;
  }
}

export function getTrafficConfig(routeId) {
  const config = ZONE_TRAFFIC[routeId] ?? ZONE_TRAFFIC['ruta-9'];
  return { ...config };
}

function buildDirectedNetwork(roads, buildings, graphNodes) {
  const edges = [], nodes = new Map();
  const addNode = (point, roadId) => {
    const key = nodeKey(point);
    if (!nodes.has(key)) nodes.set(key, { key, point: [...point], roadIds: new Set(), degree: 0, outgoing: [] });
    const node = nodes.get(key);
    node.roadIds.add(String(roadId)); node.degree = node.roadIds.size;
    return node;
  };
  for (const road of roads) {
    if (!ELIGIBLE_ROADS.has(road.highway) || !Array.isArray(road.coordinates) || road.coordinates.length < 2 || (road.widthM ?? 0) < 3.1) continue;
    const oneway = String(road.oneway ?? road.rawTags?.oneway ?? '').toLowerCase();
    const pieces = splitRoadAtGraphNodes(road, graphNodes);
    pieces.forEach((piece, pieceIndex) => {
      if (oneway !== '-1') addEdge(piece, road, 1, pieceIndex);
      if (oneway !== 'yes' && oneway !== 'true' && oneway !== '1') addEdge([...piece].reverse(), road, -1, pieceIndex);
    });
  }

  function addEdge(coordinates, road, direction, pieceIndex) {
    const cumulative = [0];
    for (let index = 1; index < coordinates.length; index += 1) cumulative.push(cumulative.at(-1) + distance(coordinates[index - 1], coordinates[index]));
    const lengthM = cumulative.at(-1);
    if (lengthM < 18) return;
    const from = coordinates[0], to = coordinates.at(-1), fromNode = addNode(from, road.osmId), toNode = addNode(to, road.osmId);
    const laneOffsetM = Math.min(1.6, Math.max(0.25, (road.widthM ?? 3.5) / 2 - VEHICLE_WIDTH_M / 2 - 0.08));
    const edge = { id: `${road.osmId}:${pieceIndex}:${direction}`, roadId: road.osmId, direction, highway: road.highway, widthM: road.widthM, coordinates, cumulative, lengthM, from, to, fromKey: fromNode.key, toKey: toNode.key, laneOffsetM };
    if (!laneIsClear(edge, buildings)) return;
    edges.push(edge); fromNode.outgoing.push(edge);
  }
  return { edges, nodes };
}

function splitRoadAtGraphNodes(road, graphNodes) {
  const coordinates = road.coordinates;
  const cumulative = [0];
  for (let index = 1; index < coordinates.length; index += 1) cumulative.push(cumulative.at(-1) + distance(coordinates[index - 1], coordinates[index]));
  const total = cumulative.at(-1), breaks = [{ distanceM: 0, point: coordinates[0] }, { distanceM: total, point: coordinates.at(-1) }];
  const roadId = String(road.osmId);
  for (const node of graphNodes) {
    if (!node.connectedWayIds?.some((id) => String(id) === roadId) || !Array.isArray(node.position)) continue;
    const nearest = nearestPointOnLine(node.position, coordinates, cumulative);
    if (nearest.distanceM <= 0.75 && nearest.distanceAlongM > 0.5 && total - nearest.distanceAlongM > 0.5) {
      breaks.push({ distanceM: nearest.distanceAlongM, point: node.position });
    }
  }
  breaks.sort((a, b) => a.distanceM - b.distanceM);
  const unique = breaks.filter((value, index) => index === 0 || Math.abs(value.distanceM - breaks[index - 1].distanceM) > 0.5);
  const pieces = [];
  for (let index = 0; index < unique.length - 1; index += 1) {
    const start = unique[index], end = unique[index + 1];
    const piece = [start.point];
    for (let vertex = 1; vertex < coordinates.length - 1; vertex += 1) {
      if (cumulative[vertex] > start.distanceM + 0.01 && cumulative[vertex] < end.distanceM - 0.01) piece.push(coordinates[vertex]);
    }
    piece.push(end.point);
    if (piece.length >= 2) pieces.push(piece);
  }
  return pieces;
}

function nearestPointOnLine(point, line, cumulative) {
  let closest = { distanceM: Infinity, distanceAlongM: 0 };
  for (let index = 0; index < line.length - 1; index += 1) {
    const a = line[index], b = line[index + 1], dx = b[0] - a[0], dz = b[1] - a[1];
    const lengthSquared = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / Math.max(1e-8, lengthSquared)));
    const distanceM = Math.hypot(point[0] - a[0] - dx * t, point[1] - a[1] - dz * t);
    if (distanceM < closest.distanceM) closest = { distanceM, distanceAlongM: cumulative[index] + Math.sqrt(lengthSquared) * t };
  }
  return closest;
}

function laneIsClear(edge, buildings) {
  const checks = Math.max(2, Math.ceil(edge.lengthM / 5));
  for (let sample = 0; sample <= checks; sample += 1) {
    const distanceM = edge.lengthM * sample / checks;
    const center = sampleEdge(edge, distanceM), tangent = tangentOnEdge(edge, distanceM);
    const point = [center[0] - tangent[1] * edge.laneOffsetM, center[1] + tangent[0] * edge.laneOffsetM];
    if (buildings.some(({ footprint }) => footprint?.length >= 4 && distanceToFootprint(point, footprint) < VEHICLE_WIDTH_M / 2 + 0.15)) return false;
  }
  return true;
}

function findTrafficCycles(network, routePath) {
  const cycles = [], signatures = new Set();
  const candidates = [...network.edges].sort((a, b) => edgeDistanceToPath(a, routePath) - edgeDistanceToPath(b, routePath));
  for (const first of candidates.slice(0, 120)) {
    const path = shortestDirectedPath(network.nodes, first.toKey, first.fromKey, first.id);
    if (!path) continue;
    const edges = [first, ...path];
    if (edges.some((edge, index) => {
      const next = edges[(index + 1) % edges.length];
      return edge.roadId === next.roadId && edge.direction !== next.direction;
    })) continue;
    const lengthM = edges.reduce((sum, edge) => sum + edge.lengthM, 0);
    if (lengthM < 65 || lengthM > 3800) continue;
    const signature = canonicalCycleSignature(edges);
    if (signatures.has(signature)) continue;
    signatures.add(signature);
    const cumulative = [0];
    for (const edge of edges) cumulative.push(cumulative.at(-1) + edge.lengthM);
    cycles.push({ edges, cumulative, lengthM, score: edges.reduce((sum, edge) => sum + edgeDistanceToPath(edge, routePath) * edge.lengthM, 0) / lengthM });
  }
  return cycles.sort((a, b) => a.score - b.score);
}

function shortestDirectedPath(nodes, startKey, targetKey, excludedEdgeId) {
  if (startKey === targetKey) return [];
  const queue = [startKey], previous = new Map([[startKey, null]]), via = new Map();
  for (let cursor = 0; cursor < queue.length; cursor += 1) {
    const current = nodes.get(queue[cursor]);
    for (const edge of current?.outgoing ?? []) {
      if (edge.id === excludedEdgeId || previous.has(edge.toKey)) continue;
      previous.set(edge.toKey, current.key); via.set(edge.toKey, edge);
      if (edge.toKey === targetKey) {
        const result = [];
        let key = targetKey;
        while (key !== startKey) { result.push(via.get(key)); key = previous.get(key); }
        return result.reverse();
      }
      queue.push(edge.toKey);
    }
  }
  return null;
}

function canonicalCycleSignature(edges) {
  const ids = edges.map(({ id }) => id);
  let smallest = 0;
  for (let index = 1; index < ids.length; index += 1) if (ids[index] < ids[smallest]) smallest = index;
  return [...ids.slice(smallest), ...ids.slice(0, smallest)].join('|');
}

function spawnTraffic(cycles, config, routePath) {
  const candidates = [];
  const routeStart = routePath?.[0];
  const startDirection = routeStart && routePath?.[1]
    ? normalize([routePath[1][0] - routeStart[0], routePath[1][1] - routeStart[1]])
    : null;
  for (const cycle of cycles.slice(0, 40)) {
    const samples = Math.max(3, Math.floor(cycle.lengthM / 18));
    for (let index = 0; index < samples; index += 1) {
      const distanceM = cycle.lengthM * (index + 0.37) / samples;
      const sample = sampleCycle(cycle, distanceM);
      const intersectionClearanceM = Math.min(sample.edgeDistanceM, sample.edge.lengthM - sample.edgeDistanceM);
      const startDistanceM = routeStart ? Math.hypot(sample.x - routeStart[0], sample.z - routeStart[1]) : Infinity;
      const aheadOfPlayer = startDirection && sample.dx * startDirection[0] + sample.dz * startDirection[1] > 0.2
        && (sample.x - routeStart[0]) * startDirection[0] + (sample.z - routeStart[1]) * startDirection[1] > 10;
      candidates.push({ cycle, distanceM, x: sample.x, z: sample.z, score: cycle.score, startDistanceM,
        sample, intersectionClearanceM, startPriority: aheadOfPlayer && startDistanceM < 90 && intersectionClearanceM > 7 ? 0 : 1 });
    }
  }
  candidates.sort((a, b) => a.startPriority - b.startPriority
    || (a.startPriority === 0 ? a.startDistanceM - b.startDistanceM : a.score - b.score));
  const selected = [];
  const selectedSamples = [];
  const roadDirections = new Map();
  for (const candidate of candidates) {
    if (candidate.intersectionClearanceM < 7) continue;
    // Keep a clear 12 m envelope around the player's start while placing the
    // first vehicles close enough to read in the chase camera.
    if (routeStart && Math.hypot(candidate.x - routeStart[0], candidate.z - routeStart[1]) < 12) continue;
    if (selected.some((other) => Math.hypot(candidate.x - other.x, candidate.z - other.z) < 22)) continue;
    if (selectedSamples.some((other) => trafficFootprintsOverlap(candidate.sample, other))) continue;
    const directions = new Map(candidate.cycle.edges.map((edge) => [edge.roadId, edge.direction]));
    if ([...directions].some(([roadId, direction]) => roadDirections.has(roadId) && roadDirections.get(roadId) !== direction)) continue;
    const index = selected.length;
    const speedSpan = Math.max(0, config.maxSpeedMps - config.minSpeedMps);
    const variation = ((config.seed + index * 37) % 100) / 100;
    selected.push({ id: `traffic-${index + 1}`, cycle: candidate.cycle, distanceM: candidate.distanceM,
      speedMps: 0, baseSpeedMps: config.minSpeedMps + speedSpan * (0.22 + variation * 0.62),
      laneOffsetM: 0, blockedSeconds: 0, role: ['private', 'taxi-style', 'commercial-style', 'private', 'taxi-style'][index % 5] });
    selectedSamples.push(candidate.sample);
    for (const [roadId, direction] of directions) roadDirections.set(roadId, direction);
    if (selected.length >= config.maxVehicles) break;
  }
  return selected;
}

function sampleCycle(cycle, distanceM) {
  const normalized = ((distanceM % cycle.lengthM) + cycle.lengthM) % cycle.lengthM;
  let edgeIndex = 0;
  while (edgeIndex < cycle.edges.length - 1 && cycle.cumulative[edgeIndex + 1] <= normalized) edgeIndex += 1;
  const edge = cycle.edges[edgeIndex], edgeDistanceM = normalized - cycle.cumulative[edgeIndex];
  const point = sampleEdge(edge, edgeDistanceM);
  const tangent = tangentOnEdge(edge, edgeDistanceM);
  const offset = edge.laneOffsetM;
  return { edge, edgeDistanceM, x: point[0] - tangent[1] * offset, z: point[1] + tangent[0] * offset, dx: tangent[0], dz: tangent[1] };
}

function sampleEdge(edge, distanceM) {
  const bounded = Math.min(edge.lengthM, Math.max(0, distanceM));
  let index = 0;
  while (index < edge.cumulative.length - 2 && edge.cumulative[index + 1] < bounded) index += 1;
  const start = edge.coordinates[index], end = edge.coordinates[index + 1];
  const length = edge.cumulative[index + 1] - edge.cumulative[index];
  const t = length > 0 ? (bounded - edge.cumulative[index]) / length : 0;
  return [start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t];
}

function tangentOnEdge(edge, distanceM) {
  const bounded = Math.min(edge.lengthM - 1e-4, Math.max(0, distanceM));
  let index = 0;
  while (index < edge.cumulative.length - 2 && edge.cumulative[index + 1] < bounded) index += 1;
  const a = edge.coordinates[index], b = edge.coordinates[index + 1];
  const length = Math.max(1e-6, distance(a, b));
  return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
}

function edgeDistanceToPath(edge, routePath) {
  if (!Array.isArray(routePath) || routePath.length < 2) return 0;
  let best = Infinity;
  for (const point of [edge.from, edge.coordinates[Math.floor(edge.coordinates.length / 2)], edge.to]) best = Math.min(best, distanceToPolyline(point, routePath));
  return best;
}

function distanceToPolyline(point, line) {
  let best = Infinity;
  for (let index = 1; index < line.length; index += 1) {
    const a = line[index - 1], b = line[index], dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / Math.max(1e-8, dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(point[0] - a[0] - t * dx, point[1] - a[1] - t * dz));
  }
  return best;
}

function pointInPolygon(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, zi] = polygon[i], [xj, zj] = polygon[j];
    if (((zi > point[1]) !== (zj > point[1])) && point[0] < (xj - xi) * (point[1] - zi) / ((zj - zi) || Number.EPSILON) + xi) inside = !inside;
  }
  return inside;
}

function distanceToFootprint(point, polygon) {
  if (pointInPolygon(point, polygon)) return 0;
  let minimum = Infinity;
  for (let index = 0; index < polygon.length; index += 1) {
    const a = polygon[index], b = polygon[(index + 1) % polygon.length];
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / Math.max(1e-8, dx * dx + dz * dz)));
    minimum = Math.min(minimum, Math.hypot(point[0] - a[0] - dx * t, point[1] - a[1] - dz * t));
  }
  return minimum;
}

function safeApproachSpeed(distanceM) { return Math.sqrt(2 * BRAKING_MPS2 * Math.max(0, distanceM)); }
function speedAfterTarget(current, target, delta) {
  const acceleration = target < current ? BRAKING_MPS2 : ACCELERATION_MPS2;
  return current + Math.sign(target - current) * Math.min(Math.abs(target - current), acceleration * delta);
}
export function trafficFootprintsOverlap(a, b) {
  const halfLength = 1.62, halfWidth = 0.76, dx = b.x - a.x, dz = b.z - a.z;
  const axes = [[a.dx, a.dz], [-a.dz, a.dx], [b.dx, b.dz], [-b.dz, b.dx]];
  for (const [axisX, axisZ] of axes) {
    const center = Math.abs(dx * axisX + dz * axisZ);
    const aRadius = halfLength * Math.abs(a.dx * axisX + a.dz * axisZ) + halfWidth * Math.abs(-a.dz * axisX + a.dx * axisZ);
    const bRadius = halfLength * Math.abs(b.dx * axisX + b.dz * axisZ) + halfWidth * Math.abs(-b.dz * axisX + b.dx * axisZ);
    if (center > aRadius + bRadius + 0.12) return false;
  }
  return true;
}
function nodeKey(point) { return `${Math.round(point[0] * 2)}:${Math.round(point[1] * 2)}`; }
function distance(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
function normalize(vector) { const length = Math.max(1e-8, Math.hypot(...vector)); return [vector[0] / length, vector[1] / length]; }
