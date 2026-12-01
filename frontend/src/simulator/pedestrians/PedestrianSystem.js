const ZONE_COUNTS = Object.freeze({
  'ruta-9': { low: 3, medium: 5, high: 7, crossing: 1 },
  'mercado-petrolero': { low: 7, medium: 10, high: 13, crossing: 2 },
  'centro-yacuiba': { low: 6, medium: 9, high: 12, crossing: 2 }
});
const PEDESTRIAN_ROADS = new Set(['residential', 'tertiary', 'secondary', 'unclassified', 'living_street']);
const WALK_SPEED = 1.18;
const CROSSING_SPEED = 1.32;
const WALK_PHASE_SECONDS = 8;

/** Bounded, deterministic pedestrian movement on OSM footways and marked simulation paths. */
export class PedestrianSystem {
  constructor({ routeId, roads = [], sidewalks = [], buildings = [], routePath = [], intersections = [], signalController,
    obstacles = [], maxPedestrians, seed = 3107 } = {}) {
    this.routeId = routeId;
    this.signalController = signalController;
    this.disposed = false;
    this.time = 0;
    this.random = seededRandom(seed ^ hashText(routeId ?? ''));
    this.buildings = buildings;
    this.obstacles = [];
    this.obstacleGrid = new Map();
    this.setObstacles(obstacles);
    this.walkRoutes = buildWalkRoutes({ roads, sidewalks, buildings, routePath, routeId });
    this.crossings = buildCrossings(intersections, buildings);
    this.crossingWalkRoutes = buildCrossingWalkRoutes(this.crossings, buildings);
    this.walkRoutes.push(...this.crossingWalkRoutes);
    this.walkSpeedMultiplier = routeId === 'centro-yacuiba' ? 1.16 : routeId === 'ruta-9' ? 0.92 : 1;
    this.agents = [];
    this.stats = { movedMeters: 0, crossingStarts: 0, crossingWaits: 0, vehicleYieldEvents: 0, playerRiskEvents: 0 };
    const config = ZONE_COUNTS[routeId] ?? ZONE_COUNTS['ruta-9'];
    const limit = Math.max(0, Math.min(20, maxPedestrians ?? config.low));
    const crossCount = Math.min(config.crossing, this.crossings.length, Math.max(0, limit - 1));
    const walkerCount = Math.max(0, limit - crossCount);
    this.spawnWalkers(walkerCount);
    this.spawnCrossers(crossCount);
    this.maxPedestrians = limit;
    this.crossings.forEach((crossing) => { crossing.occupancy = 0; });
    this.riskCooldown = new Map();
  }

  spawnWalkers(count) {
    if (!this.walkRoutes.length || count < 1) return;
    for (let index = 0; index < count; index += 1) {
      const route = index === 0 && this.crossingWalkRoutes.length
        ? this.crossingWalkRoutes[0]
        : this.walkRoutes[index % this.walkRoutes.length];
      const sameRouteIndex = Math.floor(index / this.walkRoutes.length);
      const direction = sameRouteIndex % 2 ? -1 : 1;
      const distanceM = index === 0 && this.crossingWalkRoutes.length
        ? Math.min(route.lengthM - 0.1, route.lengthM / 2 + 6)
        : Math.min(route.lengthM - 0.1, route.lengthM * ((sameRouteIndex + 0.48) / (Math.ceil(count / this.walkRoutes.length) + 0.2)));
      const sample = samplePolyline(route.coordinates, distanceM);
      this.agents.push(makeAgent(`ped-${this.routeId}-${index + 1}`, route, sample, {
        role: 'sidewalk-walker', state: 'walking', direction, distanceM,
        speedMps: WALK_SPEED * this.walkSpeedMultiplier * (0.86 + this.random() * 0.25), waitRemaining: 0,
        variant: index, animationPhase: this.random() * Math.PI * 2
      }));
    }
  }

  spawnCrossers(count) {
    if (!this.crossings.length || count < 1) return;
    for (let index = 0; index < count; index += 1) {
      const crossing = this.crossings[index % this.crossings.length];
      const direction = index % 2 ? -1 : 1;
      const start = direction > 0 ? crossing.start : crossing.end;
      const destination = direction > 0 ? crossing.end : crossing.start;
      const route = { id: `${crossing.id}:trip`, coordinates: [start, destination], lengthM: crossing.lengthM,
        source: 'simulated-educational-crossing', intersectionId: crossing.intersectionId };
      const sample = samplePolyline(route.coordinates, 0);
      const agent = makeAgent(`ped-${this.routeId}-cross-${index + 1}`, route, sample, {
        role: 'crossing-pedestrian', state: 'waiting', direction: 1, distanceM: 0,
        speedMps: CROSSING_SPEED * (0.93 + this.random() * 0.15), waitRemaining: 1.1 + this.random() * 1.7,
        variant: index + 4, animationPhase: this.random() * Math.PI * 2,
        crossingId: crossing.id, intersectionId: crossing.intersectionId, nodeKey: crossing.nodeKey,
        crossingDirection: direction, crossingProgress: 0
      });
      crossing.occupancy += 1;
      this.agents.push(agent);
    }
  }

  update(deltaSeconds, { traffic = [], player = null } = {}) {
    if (this.disposed) return this.stats;
    const delta = Math.max(0, Math.min(0.1, Number(deltaSeconds) || 0));
    if (!delta) return this.stats;
    this.time += delta;
    for (const agent of this.agents) {
      agent.animationPhase += delta * (agent.state === 'walking' || agent.state === 'crossing' ? 6.5 : 1.2);
      if (agent.role === 'crossing-pedestrian') this.updateCrosser(agent, delta, traffic, player);
      else this.updateWalker(agent, delta);
    }
    this.keepWalkerSeparation();
    return this.stats;
  }

  updateWalker(agent, delta) {
    if (agent.state === 'waiting') {
      agent.waitRemaining -= delta;
      if (agent.waitRemaining <= 0) agent.state = 'walking';
      return;
    }
    const previous = agent.distanceM;
    agent.distanceM += agent.direction * agent.speedMps * delta;
    if (agent.distanceM >= agent.route.lengthM || agent.distanceM <= 0) {
      agent.distanceM = Math.max(0, Math.min(agent.route.lengthM, agent.distanceM));
      agent.direction *= -1;
      agent.state = 'waiting';
      agent.waitRemaining = 0.65 + this.random() * 1.4;
    }
    const sample = samplePolyline(agent.route.coordinates, agent.distanceM);
    let nextPoint = sample.point;
    if (this.isInsideBuilding(nextPoint)) {
      agent.direction *= -1; agent.state = 'waiting'; agent.waitRemaining = 0.6;
      return;
    }
    if (this.hasObstacleAt(nextPoint)) {
      const normal = [-sample.direction[1], sample.direction[0]];
      const alternatives = [1, -1].map((side) => [nextPoint[0] + normal[0] * 0.86 * side, nextPoint[1] + normal[1] * 0.86 * side]);
      nextPoint = alternatives.find((candidate) => !this.pathHasObstacleCollision(candidate));
      if (!nextPoint) {
        agent.direction *= -1; agent.state = 'waiting'; agent.waitRemaining = 0.6;
        return;
      }
    }
    agent.x = nextPoint[0]; agent.z = nextPoint[1];
    agent.heading = Math.atan2(sample.direction[0] * agent.direction, -sample.direction[1] * agent.direction);
    this.stats.movedMeters += Math.abs(agent.distanceM - previous);
  }

  updateCrosser(agent, delta, traffic, player) {
    const crossing = this.crossings.find(({ id }) => id === agent.crossingId);
    if (!crossing) { agent.state = 'waiting'; return; }
    if (agent.state === 'waiting') {
      agent.waitRemaining = Math.max(0, agent.waitRemaining - delta);
      const walkOpen = this.signalController?.isPedestrianWalkOpen?.(crossing.nodeKey) ?? false;
      if (!walkOpen) return;
      if (this.hasMovingVehicleNear(crossing, traffic, player)) {
        this.stats.crossingWaits += 1;
        return;
      }
      agent.state = 'crossing';
      agent.distanceM = 0;
      agent.waitRemaining = 0;
      this.stats.crossingStarts += 1;
    }
    if (agent.state !== 'crossing') return;
    const previous = agent.distanceM;
    agent.distanceM = Math.min(agent.route.lengthM, agent.distanceM + agent.speedMps * delta);
    const sample = samplePolyline(agent.route.coordinates, agent.distanceM);
    agent.x = sample.point[0]; agent.z = sample.point[1];
    agent.heading = Math.atan2(sample.direction[0], -sample.direction[1]);
    this.stats.movedMeters += agent.distanceM - previous;
    if (agent.distanceM >= agent.route.lengthM - 1e-4) {
      agent.state = 'waiting'; agent.crossingDirection *= -1; agent.distanceM = 0;
      agent.waitRemaining = 1.4 + this.random() * 1.5;
      const start = agent.crossingDirection > 0 ? crossing.start : crossing.end;
      const destination = agent.crossingDirection > 0 ? crossing.end : crossing.start;
      agent.route.coordinates = [start, destination];
      const nextSample = samplePolyline(agent.route.coordinates, 0);
      agent.x = nextSample.point[0]; agent.z = nextSample.point[1];
      agent.heading = Math.atan2(nextSample.direction[0], -nextSample.direction[1]);
    }
  }

  hasMovingVehicleNear(crossing, traffic, player) {
    const [x, z] = crossing.center;
    for (const vehicle of traffic) {
      if (Math.hypot(vehicle.x - x, vehicle.z - z) < 17 && (vehicle.speedMps ?? 0) > 0.4) return true;
    }
    if (player && Math.hypot(player.x - x, player.z - z) < 17 && Math.abs(player.speedMps ?? 0) > 0.35) return true;
    return false;
  }

  keepWalkerSeparation() {
    const moving = this.agents.filter((agent) => agent.state === 'walking' || agent.state === 'crossing');
    for (let first = 0; first < moving.length; first += 1) for (let second = first + 1; second < moving.length; second += 1) {
      const a = moving[first], b = moving[second];
      const separation = Math.hypot(a.x - b.x, a.z - b.z);
      if (separation > 0 && separation < 0.82) {
        if (a.state === 'crossing' && b.role === 'sidewalk-walker') {
          b.state = 'waiting'; b.waitRemaining = Math.max(b.waitRemaining, 0.45);
        } else {
          a.state = 'waiting'; a.waitRemaining = Math.max(a.waitRemaining, 0.45);
          b.state = 'waiting'; b.waitRemaining = Math.max(b.waitRemaining, 0.45);
        }
      }
    }
  }

  pathHasObstacleCollision(point) {
    return this.isInsideBuilding(point) || this.hasObstacleAt(point);
  }
  isInsideBuilding(point) { return this.buildings.some(({ footprint }) => footprint && pointInPolygon(point, footprint)); }

  setBuildings(buildings = []) { this.buildings = buildings; }
  setObstacles(obstacles = []) {
    this.obstacles = [...obstacles]; this.obstacleGrid.clear();
    for (const obstacle of this.obstacles) {
      const key = obstacleCellKey(obstacle.x, obstacle.z);
      if (!this.obstacleGrid.has(key)) this.obstacleGrid.set(key, []);
      this.obstacleGrid.get(key).push(obstacle);
    }
  }
  hasObstacleAt(point, extraRadius = 0.38) {
    const cellX = Math.floor(point[0] / 10), cellZ = Math.floor(point[1] / 10);
    for (let x = cellX - 1; x <= cellX + 1; x += 1) for (let z = cellZ - 1; z <= cellZ + 1; z += 1) {
      for (const obstacle of this.obstacleGrid.get(`${x}:${z}`) ?? [])
        if (Math.hypot(point[0] - obstacle.x, point[1] - obstacle.z) < (obstacle.radius ?? 0.55) + extraRadius) return true;
    }
    return false;
  }

  getSnapshots() {
    return this.agents.map((agent) => ({ id: agent.id, role: agent.role, x: agent.x, z: agent.z, heading: agent.heading,
      state: agent.state, speedMps: agent.state === 'walking' || agent.state === 'crossing' ? agent.speedMps : 0,
      pathId: agent.route.id, pathSource: agent.route.source, intersectionId: agent.intersectionId ?? null,
      nodeKey: agent.nodeKey ?? null, crossingId: agent.crossingId ?? null, animationPhase: agent.animationPhase,
      variant: agent.variant, heightM: agent.heightM }));
  }

  getCrossingObstacles() {
    return this.getSnapshots().filter((agent) => agent.role === 'crossing-pedestrian' && agent.state === 'crossing');
  }

  checkPlayerRisk(previous, current) {
    if (this.disposed || !previous || !current) return [];
    const events = [];
    const active = new Set();
    for (const pedestrian of this.getCrossingObstacles()) {
      const distance = distancePointToSegment([pedestrian.x, pedestrian.z], [previous.x, previous.z], [current.x, current.z]);
      const moving = Math.abs(current.speedMps ?? 0) > 1.5;
      if (distance > 3.8 || !moving) continue;
      active.add(pedestrian.id);
      if ((this.riskCooldown.get(pedestrian.id) ?? -Infinity) <= this.time) {
        events.push({ type: 'pedestrian-risk', pedestrianId: pedestrian.id, crossingId: pedestrian.crossingId,
          intersectionId: pedestrian.intersectionId, distanceM: Math.round(distance * 10) / 10,
          source: 'simulated-educational', osmVerified: false });
        this.riskCooldown.set(pedestrian.id, this.time + 3.5);
        this.stats.playerRiskEvents += 1;
      }
    }
    for (const [id, until] of this.riskCooldown) if (!active.has(id) && until < this.time) this.riskCooldown.delete(id);
    return events;
  }

  getStats() {
    return { ...this.stats, pedestrianCount: this.agents.length, walkRouteCount: this.walkRoutes.length,
      crossingCount: this.crossings.length, crossingAgents: this.agents.filter((agent) => agent.role === 'crossing-pedestrian').length,
      activeCrossings: this.agents.filter((agent) => agent.state === 'crossing').length,
      source: 'simulated-educational' };
  }

  getOverview() {
    const snapshots = this.getSnapshots();
    if (!snapshots.length) return { available: false, source: 'simulated-educational' };
    const crossing = this.crossings[0];
    if (crossing) {
      const nearby = snapshots.filter((agent) => Math.hypot(agent.x - crossing.center[0], agent.z - crossing.center[1]) <= 32);
      return { available: true, center: [...crossing.center], pedestrianCount: nearby.length, totalPedestrians: snapshots.length,
        crossingCount: this.crossings.length, crossingId: crossing.id, source: 'simulated-educational' };
    }
    const cluster = snapshots.map((candidate) => ({ candidate,
      neighbors: snapshots.filter((other) => Math.hypot(candidate.x - other.x, candidate.z - other.z) <= 35) }))
      .sort((a, b) => b.neighbors.length - a.neighbors.length)[0].neighbors;
    const center = cluster.reduce((sum, agent) => [sum[0] + agent.x / cluster.length, sum[1] + agent.z / cluster.length], [0, 0]);
    return { available: true, center, pedestrianCount: cluster.length, totalPedestrians: snapshots.length, crossingCount: this.crossings.length,
      source: 'simulated-educational' };
  }

  dispose() {
    this.disposed = true;
    this.agents.length = 0; this.walkRoutes.length = 0; this.crossingWalkRoutes.length = 0; this.crossings.length = 0;
    this.riskCooldown.clear(); this.obstacles.length = 0; this.obstacleGrid.clear(); this.signalController = null;
  }
}

function makeAgent(id, route, sample, options) {
  return { id, route, x: sample.point[0], z: sample.point[1], heading: Math.atan2(sample.direction[0], -sample.direction[1]),
    heightM: [1.56, 1.63, 1.71, 1.78, 1.84][options.variant % 5], bodyScale: [0.94, 1, 0.91, 1.05, 1.02][options.variant % 5],
    clothingVariant: options.variant % 7, ...options };
}

function buildWalkRoutes({ roads, sidewalks, buildings, routePath, routeId }) {
  const result = [];
  for (const sidewalk of sidewalks) {
    if (!Array.isArray(sidewalk.coordinates) || sidewalk.coordinates.length < 2 || hasBuildingPoint(sidewalk.coordinates, buildings)) continue;
    const lengthM = polylineLength(sidewalk.coordinates);
    if (lengthM < 5) continue;
    result.push({ id: `osm-sidewalk-${sidewalk.osmId}`, coordinates: sidewalk.coordinates.map((point) => [...point]),
      lengthM, source: 'osm-sidewalk', osmId: String(sidewalk.osmId) });
  }
  const routeCenter = meanPoint(routePath);
  const candidates = [];
  for (const road of roads) {
    if (!PEDESTRIAN_ROADS.has(road.highway) || road.rawTags?.junction === 'roundabout' || road.coordinates?.length < 2) continue;
    if (polylineLength(road.coordinates) < 24) continue;
    const nearest = nearestPointOnPath(routeCenter, road.coordinates);
    if (nearest.distance > 550) continue;
    for (const side of [-1, 1]) {
      const coordinates = offsetRoad(road.coordinates, (road.widthM ?? 3.5) / 2 + 2.4, side);
      if (coordinates.length < 2 || hasBuildingPoint(coordinates, buildings)) continue;
      const lengthM = polylineLength(coordinates);
      if (lengthM < 18) continue;
      candidates.push({ id: `sim-walkway-${road.osmId}-${side}`, coordinates, lengthM,
        source: 'simulated-educational-roadside-walkway', osmId: String(road.osmId), side });
    }
  }
  candidates.sort((a, b) => nearestPointOnPath(routeCenter, a.coordinates).distance - nearestPointOnPath(routeCenter, b.coordinates).distance);
  const routeAllowance = routeId === 'centro-yacuiba' ? 16 : 12;
  const seen = new Set(result.map((route) => route.id));
  for (const route of candidates) {
    if (result.length >= 20) break;
    const quantized = route.coordinates.filter((_, index) => index % Math.max(1, Math.floor(route.coordinates.length / 4)) === 0)
      .map(([x, z]) => `${Math.round(x / 5)}:${Math.round(z / 5)}`).join('|');
    if (seen.has(quantized)) continue;
    seen.add(quantized); result.push(route);
    if (result.length >= Math.min(20, sidewalks.length + routeAllowance)) break;
  }
  if (!result.length && routePath.length >= 2) {
    const fallback = offsetRoad(routePath, 5, 1);
    if (!hasBuildingPoint(fallback, buildings)) result.push({ id: 'sim-walkway-route-edge', coordinates: fallback,
      lengthM: polylineLength(fallback), source: 'simulated-educational-roadside-walkway', osmId: null });
  }
  return result;
}

function buildCrossings(intersections, buildings = []) {
  const crossings = [];
  for (const intersection of intersections) {
    const approach = intersection.approaches.find(({ group }) => group === 'major');
    if (!approach) continue;
    const [dx, dz] = approach.direction, normal = [-dz, dx];
    const half = Math.max(2.2, (approach.roadWidthM ?? 6) / 2 + 1.15);
    const [x, z] = intersection.position;
    const start = [x + normal[0] * half, z + normal[1] * half];
    const end = [x - normal[0] * half, z - normal[1] * half];
    if (hasBuildingPoint([start, end], buildings)) continue;
    crossings.push({ id: `${intersection.id}:simulated-crosswalk`, intersectionId: intersection.id,
      osmNodeId: intersection.osmNodeId, nodeKey: intersection.nodeKey, center: [x, z], start, end, coordinates: [start, end],
      direction: [dx, dz], widthM: approach.roadWidthM ?? 6, lengthM: half * 2,
      source: 'simulated-educational', osmVerified: false });
  }
  return crossings;
}

function buildCrossingWalkRoutes(crossings, buildings) {
  const routes = [];
  for (const crossing of crossings) {
    const [dx, dz] = crossing.direction;
    for (const [sideIndex, curb] of [crossing.start, crossing.end].entries()) {
      const coordinates = [[curb[0] - dx * 9, curb[1] - dz * 9], [curb[0] + dx * 9, curb[1] + dz * 9]];
      if (hasBuildingPoint(coordinates, buildings)) continue;
      routes.push({ id: `${crossing.id}:curb-${sideIndex}`, coordinates, lengthM: 18,
        source: 'simulated-educational-crosswalk-approach', intersectionId: crossing.intersectionId });
    }
  }
  return routes;
}

function offsetRoad(points, offset, side) {
  const output = [];
  for (let index = 0; index < points.length; index += 1) {
    const before = points[Math.max(0, index - 1)], after = points[Math.min(points.length - 1, index + 1)];
    const dx = after[0] - before[0], dz = after[1] - before[1], length = Math.hypot(dx, dz);
    if (length < 1e-4) continue;
    output.push([points[index][0] - dz / length * offset * side, points[index][1] + dx / length * offset * side]);
  }
  return output;
}

function samplePolyline(points, distanceM) {
  let remaining = Math.max(0, distanceM);
  for (let index = 1; index < points.length; index += 1) {
    const start = points[index - 1], end = points[index], dx = end[0] - start[0], dz = end[1] - start[1];
    const length = Math.hypot(dx, dz);
    if (remaining <= length || index === points.length - 1) {
      const ratio = length ? Math.min(1, remaining / length) : 0;
      return { point: [start[0] + dx * ratio, start[1] + dz * ratio], direction: length ? [dx / length, dz / length] : [0, -1] };
    }
    remaining -= length;
  }
  const first = points[0] ?? [0, 0];
  return { point: [...first], direction: [0, -1] };
}

function polylineLength(points) { return points.slice(1).reduce((sum, point, index) => sum + Math.hypot(point[0] - points[index][0], point[1] - points[index][1]), 0); }
function meanPoint(points) { return points.length ? points.reduce((sum, point) => [sum[0] + point[0] / points.length, sum[1] + point[1] / points.length], [0, 0]) : [0, 0]; }
function hasBuildingPoint(points, buildings) {
  for (let index = 1; index < points.length; index += 1) {
    const start = points[index - 1], end = points[index], length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    const samples = Math.max(1, Math.ceil(length / 2));
    for (let sample = 0; sample <= samples; sample += 1) {
      const ratio = sample / samples, point = [start[0] + (end[0] - start[0]) * ratio, start[1] + (end[1] - start[1]) * ratio];
      if (buildings.some(({ footprint }) => footprint && pointInPolygon(point, footprint))) return true;
    }
  }
  return points.some((point) => buildings.some(({ footprint }) => footprint && pointInPolygon(point, footprint)));
}
function pointInPolygon([x, z], polygon) { let inside = false; for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) { const [xi, zi] = polygon[i], [xj, zj] = polygon[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / ((zj - zi) || Number.EPSILON) + xi) inside = !inside; } return inside; }
function nearestPointOnPath(point, points) { let distance = Infinity; for (let i = 1; i < points.length; i += 1) distance = Math.min(distance, distancePointToSegment(point, points[i - 1], points[i])); return { distance }; }
function distancePointToSegment(point, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], lengthSq = dx * dx + dz * dz; const t = lengthSq ? Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / lengthSq)) : 0; return Math.hypot(point[0] - (a[0] + dx * t), point[1] - (a[1] + dz * t)); }
function seededRandom(seed) { let value = seed >>> 0; return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 0x1_0000_0000; }; }
function hashText(value) { let hash = 2166136261; for (const char of String(value)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619); return hash >>> 0; }
function obstacleCellKey(x, z) { return `${Math.floor(x / 10)}:${Math.floor(z / 10)}`; }
