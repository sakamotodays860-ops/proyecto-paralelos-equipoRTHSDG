import { defaultSignalPhases } from './SignalController.js';

const ELIGIBLE_ROADS = new Set(['residential', 'tertiary', 'secondary', 'primary', 'trunk', 'unclassified', 'living_street']);
const ROAD_PRIORITY = Object.freeze({ trunk: 5, primary: 4, secondary: 3, tertiary: 2, unclassified: 1, residential: 1, living_street: 1 });

// These are simulation-only placements selected from connected OSM nodes that
// are also traversed by the B.1 traffic loops. None is tagged as an OSM signal.
const EDUCATIONAL_SIGNALS = Object.freeze({
  'ruta-9': { nodeId: '13592069518', majorWayIds: ['1482120643'], minorWayIds: ['333200434'], durations: { majorGreen: 13, majorYellow: 2.5, minorGreen: 5, minorYellow: 2, clearance: 1 } },
  'mercado-petrolero': { nodeId: '1682159228', majorWayIds: ['155823619'], minorWayIds: ['155861482'], durations: { majorGreen: 8, majorYellow: 2, minorGreen: 6, minorYellow: 2, clearance: 1 } },
  'centro-yacuiba': { nodeId: '3403145754', majorWayIds: ['333201689'], minorWayIds: ['1328294248'], durations: { majorGreen: 9, majorYellow: 2, minorGreen: 7, minorYellow: 2, clearance: 1 } }
});

/** Classifies mapped junctions and configures a small, explicit educational set. */
export class IntersectionController {
  constructor({ routeId, graphNodes = [], roads = [], trafficSystem } = {}) {
    this.routeId = routeId;
    this.disposed = false;
    this.roadsById = new Map(roads.map((road) => [String(road.osmId), road]));
    this.graphById = new Map(graphNodes.map((node) => [String(node.id), node]));
    this.network = trafficSystem?.network;
    this.signalized = [];
    this.priorityNodes = new Map();
    this.roundabouts = new Map();
    this.catalog = this.classifyNodes(graphNodes);
    this.buildConfiguredSignals();
  }

  classifyNodes(graphNodes) {
    const catalog = [];
    for (const node of graphNodes) {
      const roads = (node.connectedWayIds ?? []).map((id) => this.roadsById.get(String(id)))
        .filter((road) => road && ELIGIBLE_ROADS.has(road.highway));
      const wayIds = [...new Set(roads.map((road) => String(road.osmId)))];
      if (wayIds.length < 2) continue;
      const nodeKey = toNodeKey(node.position);
      const roundaboutWayIds = roads.filter((road) => road.rawTags?.junction === 'roundabout').map((road) => String(road.osmId));
      const kind = roundaboutWayIds.length ? 'roundabout-priority' : wayIds.length >= 3 ? 'multiway-priority' : 'two-road-priority';
      const entry = { osmNodeId: String(node.id), nodeKey, position: [...node.position], wayIds, kind,
        roundaboutWayIds, source: 'OpenStreetMap road graph; simulation classification' };
      catalog.push(entry);
      if (roundaboutWayIds.length) this.roundabouts.set(nodeKey, new Set(roundaboutWayIds));
      else this.priorityNodes.set(nodeKey, entry);
    }
    return catalog;
  }

  buildConfiguredSignals() {
    const configuration = EDUCATIONAL_SIGNALS[this.routeId];
    if (!configuration) return;
    const node = this.graphById.get(configuration.nodeId);
    if (!node) return;
    const nodeKey = toNodeKey(node.position), mappedNode = this.network?.nodes.get(nodeKey);
    const majorWayIds = configuration.majorWayIds.map(String).filter((id) => mappedNode?.roadIds.has(id));
    const minorWayIds = configuration.minorWayIds.map(String).filter((id) => mappedNode?.roadIds.has(id));
    const roundabout = (node.connectedWayIds ?? []).some((id) => this.roadsById.get(String(id))?.rawTags?.junction === 'roundabout');
    const incoming = (this.network?.edges ?? []).filter((edge) => edge.toKey === nodeKey);
    const validMajor = incoming.some((edge) => majorWayIds.includes(String(edge.roadId)));
    const validMinor = incoming.some((edge) => minorWayIds.includes(String(edge.roadId)));
    if (!mappedNode || roundabout || !validMajor || !validMinor) return;
    const intersection = { id: `${this.routeId}-${configuration.nodeId}`, osmNodeId: configuration.nodeId,
      nodeKey, position: [...node.position], groups: { major: majorWayIds, minor: minorWayIds },
      groupByWayId: new Map([...majorWayIds.map((id) => [id, 'major']), ...minorWayIds.map((id) => [id, 'minor'])]),
      phases: addPedestrianWalkPhases(defaultSignalPhases(configuration.durations), configuration.pedestrianWalkSeconds ?? 8), initialPhaseIndex: 0,
      source: 'simulated-educational', osmVerified: false };
    intersection.approaches = incoming.filter((edge) => intersection.groupByWayId.has(String(edge.roadId)))
      .map((edge) => makeApproach(edge, intersection));
    if (!intersection.approaches.length) return;
    this.signalized.push(intersection);
    this.priorityNodes.delete(nodeKey);
  }

  getSignalHeads() { return this.signalized.flatMap((intersection) => intersection.approaches); }
  getSignalIntersections() { return this.signalized; }
  getCatalog() { return this.catalog.map((entry) => ({ ...entry, wayIds: [...entry.wayIds] })); }

  getSignalState(nodeKey, roadId, signalController) {
    return signalController?.getState(nodeKey, String(roadId)) ?? null;
  }

  hasPriority(nodeKey, roadId, otherRoadId, signalController) {
    const ownId = String(roadId), otherId = String(otherRoadId);
    const ownState = this.getSignalState(nodeKey, ownId, signalController)?.state;
    const otherState = this.getSignalState(nodeKey, otherId, signalController)?.state;
    if (ownState && otherState) {
      const score = (state) => state === 'green' ? 3 : state === 'yellow' ? 1 : 0;
      if (score(ownState) !== score(otherState)) return score(ownState) > score(otherState);
    }
    const ringWays = this.roundabouts.get(nodeKey);
    if (ringWays) {
      const ownOnRing = ringWays.has(ownId), otherOnRing = ringWays.has(otherId);
      if (ownOnRing !== otherOnRing) return ownOnRing;
    }
    const ownRoad = this.roadsById.get(ownId), otherRoad = this.roadsById.get(otherId);
    const ownRank = ROAD_PRIORITY[ownRoad?.highway] ?? 0, otherRank = ROAD_PRIORITY[otherRoad?.highway] ?? 0;
    if (ownRank !== otherRank) return ownRank > otherRank;
    return ownId.localeCompare(otherId, undefined, { numeric: true }) <= 0;
  }

  dispose() {
    this.disposed = true;
    this.signalized.length = 0;
    this.priorityNodes.clear(); this.roundabouts.clear(); this.catalog.length = 0;
    this.roadsById.clear(); this.graphById.clear();
  }
}

function makeApproach(edge, intersection) {
  const start = edge.coordinates[Math.max(0, edge.coordinates.length - 2)], end = edge.coordinates.at(-1);
  const length = Math.max(1e-6, Math.hypot(end[0] - start[0], end[1] - start[1]));
  const dx = (end[0] - start[0]) / length, dz = (end[1] - start[1]) / length;
  return { id: `${intersection.id}:${edge.id}`, intersectionId: intersection.id, nodeKey: intersection.nodeKey,
    osmNodeId: intersection.osmNodeId, position: [...intersection.position], roadId: String(edge.roadId),
    group: intersection.groupByWayId.get(String(edge.roadId)), direction: [dx, dz], roadWidthM: edge.widthM,
    source: 'simulated-educational' };
}

export function toNodeKey(position) { return `${Math.round(position[0] * 2)}:${Math.round(position[1] * 2)}`; }

function addPedestrianWalkPhases(phases, seconds) {
  return phases.flatMap((phase) => phase.group === 'all'
    ? [phase, { group: 'all', state: 'red', seconds, pedestrianWalk: true }]
    : [phase]);
}
