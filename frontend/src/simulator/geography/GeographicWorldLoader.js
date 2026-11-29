const ROUTE_IDS = new Set(['ruta-9', 'mercado-petrolero', 'centro-yacuiba']);

/** Load one locally processed OSM route sector; never fetch all city sectors. */
export async function loadGeographicWorld({ fetchImpl = fetch, mapUrl = '/maps/yacuiba/ruta9-prototype.json', expectedRouteId = null } = {}) {
  const response = await fetchImpl(mapUrl);
  if (!response.ok) throw new Error(`Map load failed (${response.status})`);
  const world = await response.json();
  const routePath = world.drivingPath ?? world.prototypePath;
  const routeId = world.routeId === 'ruta9' ? 'ruta-9' : world.routeId;
  if (world.schemaVersion !== 1 || !ROUTE_IDS.has(routeId) ||
      (expectedRouteId && routeId !== expectedRouteId) || world.license !== 'ODbL-1.0' ||
      !Array.isArray(world.roads) || !world.roads.length || !Array.isArray(world.buildings) ||
      routePath?.status !== 'candidate-preview' && routePath?.status !== 'preview' ||
      !Number.isFinite(routePath?.lengthM) || routePath.lengthM <= 0 ||
      !Array.isArray(routePath.coordinatesLocalXZ) || routePath.coordinatesLocalXZ.length < 2 ||
      routePath.coordinatesLocalXZ.some((point) => !Array.isArray(point) || point.length !== 2 || !point.every(Number.isFinite))) {
    throw new TypeError('Unsupported or incomplete geographic world payload');
  }
  if (world.roads.some((road) => !Array.isArray(road.coordinates) || road.coordinates.length < 2 ||
      !Number.isFinite(road.widthM) || road.widthM <= 0)) throw new TypeError('Invalid road in geographic payload');
  if (world.buildings.some((building) => !Array.isArray(building.footprint) || !Number.isFinite(building.heightM))) {
    throw new TypeError('Invalid building in geographic payload');
  }
  Object.defineProperty(world, 'payloadBytes', { value: Number(response.headers?.get?.('content-length')) || new TextEncoder().encode(JSON.stringify(world)).byteLength, enumerable: false });
  Object.defineProperty(world, 'routePath', { value: routePath, enumerable: false });
  Object.defineProperty(world, 'catalogRouteId', { value: routeId, enumerable: false });
  return world;
}
