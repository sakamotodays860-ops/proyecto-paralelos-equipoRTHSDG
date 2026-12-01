import * as THREE from 'three';

const DISTRICTS = Object.freeze({
  'ruta-9': { spacing: 38, maxLots: 190, shops: 0.18, houses: [0.22, 0.34], colors: [0xd9bd90, 0xeee0b8, 0xc58a68, 0xb7c6a2], greenery: [0x6d9565, 0x8aa25c, 0xabc17b] },
  'mercado-petrolero': { spacing: 31, maxLots: 220, shops: 0.74, houses: [0.18, 0.31], colors: [0xe5bd72, 0xd8815b, 0x7ca89a, 0xd6a2a0, 0xe3d49b], greenery: [0x6b965b, 0x9cad55, 0x829c5a] },
  'centro-yacuiba': { spacing: 34, maxLots: 170, shops: 0.5, houses: [0.27, 0.43], colors: [0xd5c5a1, 0xaebca4, 0xe3d8bd, 0xc88c6d, 0xb8c4c0], greenery: [0x739663, 0xa0ae65, 0x6f8f59] }
});

const STORE_NAMES = ['PATIO NEON', 'LUNA PIXEL', 'SOL 24', '3D COMERCIAL'];
const DETAIL_CELL_SIZE_M = 320;

/** Makes clearly marked visual parcels beside OSM roads where mapped building footprints are sparse. */
export function createProceduralCity({ roads = [], buildings = [], routeBounds, routePath = [], routeId, density = 0.35, sidewalks = [] }) {
  const district = DISTRICTS[routeId] ?? DISTRICTS['ruta-9'];
  const lots = collectProceduralLots({ roads, buildings, routeBounds, routePath, routeId, density, sidewalks });
  const group = new THREE.Group();
  group.name = `Procedural visual district: ${routeId}`;
  group.userData = {
    source: 'procedural visual approximation',
    geographyVerified: false,
    routeId,
    parcelCount: lots.length,
    buildingCount: lots.length,
    shopCount: lots.filter((lot) => lot.shop).length,
    plantedTreeCount: Math.ceil(lots.length * 0.34),
    parkedVehicleCount: Math.floor(lots.length / 7),
    lightCount: 0,
    lodRangeM: 260 / Math.max(0.7, Math.sqrt(density)),
    lots
  };
  if (!lots.length) return group;

  const definitions = createPartDefinitions();
  const batches = new Map();
  const detailBatches = new Map();
  const detailCellCenters = new Map();
  const batchAdd = (name, transform, color = null, detailCell = null) => {
    const destination = detailCell ? detailBatches : batches;
    const key = detailCell ? `${detailCell}|${name}` : name;
    if (!destination.has(key)) destination.set(key, []);
    destination.get(key).push({ ...transform, color });
    if (detailCell && !detailCellCenters.has(detailCell)) detailCellCenters.set(detailCell, transform.cellCenter);
  };
  const add = (name, lot, { localX = 0, localY = 0, localZ = 0, scale = [1, 1, 1], color = null, detail = false, yawOffset = 0 } = {}) => {
    const c = Math.cos(lot.yaw), s = Math.sin(lot.yaw);
    const x = lot.x + localX * c + localZ * s;
    const z = lot.z - localX * s + localZ * c;
    const cell = detail ? lot.cell : null;
    const cellCenter = detail ? lot.cellCenter : null;
    batchAdd(name, { x, y: localY, z, yaw: lot.yaw + yawOffset, scale, cellCenter }, color, cell);
  };

  for (const lot of lots) {
    const { width, depth, height } = lot;
    add('yard', lot, { localY: 0.008, localZ: -2.0, scale: [width + 4.8, 1, depth + 2.4], color: district.greenery[lot.seed % district.greenery.length] });
    add('driveway', lot, { localY: 0.018, localZ: depth / 2 + 1.0, scale: [Math.min(3.3, width * 0.34), 1, 2.0], color: 0xc0b79f });
    add('lowWall', lot, { localY: 0.42, localX: -width / 2 - 2.15, localZ: -3.0, scale: [0.24, 0.84, depth + 6], color: 0xb1a58f });
    add('lowWall', lot, { localY: 0.42, localX: width / 2 + 2.15, localZ: -3.0, scale: [0.24, 0.84, depth + 6], color: 0xb1a58f });
    add('lowWall', lot, { localY: 0.42, localZ: -depth / 2 - 3.15, scale: [width + 4.5, 0.84, 0.24], color: 0xb1a58f });
    add('body', lot, { localY: height / 2, scale: [width, height, depth], color: district.colors[lot.seed % district.colors.length] });
    if (lot.shop) {
      add('flatRoof', lot, { localY: height + 0.12, scale: [width + 0.35, 0.24, depth + 0.4], color: 0x806f5a });
      add('awning', lot, { localY: 2.35, localZ: depth / 2 + 0.62, scale: [Math.min(width * 0.78, 5.2), 0.18, 1.15], color: lot.awningColor, detail: true });
      add(`sign-${lot.seed % STORE_NAMES.length}`, lot, { localY: 3.15, localZ: depth / 2 + 0.12, scale: [Math.min(width * 0.72, 4.8), 0.68, 0.14], detail: true });
      if (routeId === 'mercado-petrolero' && lot.stall) {
        const canopyX = lot.seed % 2 ? -width * 0.29 : width * 0.29;
        add('stallCanopy', lot, { localY: 2.45, localX: canopyX, localZ: -depth / 2 - 2.8, scale: [3.2, 0.18, 2.5], color: lot.awningColor });
        for (const dx of [-1.25, 1.25]) for (const dz of [-0.9, 0.9]) {
          add('stallPost', lot, { localY: 1.2, localX: canopyX + dx, localZ: -depth / 2 - 2.8 + dz, scale: [0.09, 2.4, 0.09], color: 0x5b5446 });
        }
      }
    } else {
      add('gableRoof', lot, { localY: height, scale: [width + 0.7, lot.roofHeight, depth + 0.65], color: lot.roofColor });
      add('gableTrim', lot, { localY: height - 0.06, localZ: depth / 2 + 0.08, scale: [width + 0.18, 0.18, 0.14], color: 0xe8dcc2 });
      if (height > 6.5) add('balcony', lot, { localY: 3.2, localZ: depth / 2 + 0.42, scale: [Math.min(3, width * 0.36), 0.16, 1.0], color: 0xd4c7ad, detail: true });
    }

    const floors = height > 7 ? 2 : 1;
    const columns = Math.max(2, Math.min(4, Math.floor(width / 3.2)));
    for (let row = 0; row < floors; row += 1) for (let col = 0; col < columns; col += 1) {
      const x = (col - (columns - 1) / 2) * Math.min(2.8, width / (columns + 0.7));
      const y = 1.55 + row * 2.45;
      add('windowFrame', lot, { localY: y, localX: x, localZ: depth / 2 + 0.075, scale: [1.18, 1.12, 0.12], color: 0xe8dcc2, detail: true });
      add('windowGlass', lot, { localY: y, localX: x, localZ: depth / 2 + 0.145, scale: [0.86, 0.81, 0.045], color: lot.windowColor, detail: true });
    }
    // Side elevations get a restrained set of openings so a road-facing view does not
    // expose large, featureless blank walls along the route.
    for (const side of [-1, 1]) {
      for (let row = 0; row < Math.min(2, floors); row += 1) {
        const y = 1.55 + row * 2.45;
        const localZ = row === 0 ? -depth * 0.16 : depth * 0.18;
        const sideYaw = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        add('windowFrame', lot, { localY: y, localX: side * (width / 2 + 0.075), localZ, scale: [0.12, 1.08, 1.05], color: 0xe8dcc2, detail: true, yawOffset: sideYaw });
        add('windowGlass', lot, { localY: y, localX: side * (width / 2 + 0.145), localZ, scale: [0.045, 0.8, 0.77], color: lot.windowColor, detail: true, yawOffset: sideYaw });
      }
    }
    add('door', lot, { localY: 1.05, localZ: depth / 2 + 0.1, scale: [1.05, 2.1, 0.16], color: 0x655449, detail: true });
    if (lot.seed % 3 === 0) add('hedge', lot, { localY: 0.65, localX: -width / 2 - 0.5, localZ: -0.8, scale: [0.7, 1.3, Math.min(5.2, depth * 0.6)], color: district.greenery[(lot.seed + 1) % district.greenery.length] });

    if (lot.tree) {
      const treeX = lot.seed % 2 ? -width / 2 - 1.1 : width / 2 + 1.1;
      const treeZ = -depth / 2 - 2.1;
      add('treeTrunk', lot, { localY: 1.35, localX: treeX, localZ: treeZ, scale: [0.42, 2.7, 0.42], color: 0x76543b });
      add('treeCrown', lot, { localY: 3.0, localX: treeX, localZ: treeZ, scale: [2.15, 2.5, 2.0], color: district.greenery[(lot.seed + 2) % district.greenery.length] });
      add('treeCrown', lot, { localY: 3.75, localX: treeX - 0.35, localZ: treeZ - 0.2, scale: [1.35, 1.55, 1.35], color: district.greenery[lot.seed % district.greenery.length] });
    }
    if (lot.bench) {
      const benchZ = -depth / 2 - 3.3;
      add('benchSeat', lot, { localY: 0.58, localX: width * 0.25, localZ: benchZ, scale: [1.5, 0.12, 0.55], color: 0x8a6547 });
      add('benchBack', lot, { localY: 1.02, localX: width * 0.25, localZ: benchZ - 0.24, scale: [1.5, 0.78, 0.12], color: 0x8a6547 });
      for (const dx of [-0.55, 0.55]) add('benchLeg', lot, { localY: 0.28, localX: width * 0.25 + dx, localZ: benchZ, scale: [0.12, 0.56, 0.12], color: 0x565249 });
    }
    if (lot.bin) add('bin', lot, { localY: 0.46, localX: -width * 0.28, localZ: -depth / 2 - 3.0, scale: [0.62, 0.92, 0.62], color: 0x4c716a });
    if (lot.parkedCar) {
      const carZ = depth / 2 + 2.05, carX = width * 0.23, parallelToStreet = Math.PI / 2;
      add('parkedCarBody', lot, { localY: 0.64, localX: carX, localZ: carZ, scale: [1.9, 0.78, 3.65], color: lot.carColor, yawOffset: parallelToStreet });
      add('parkedCarRoof', lot, { localY: 1.22, localX: carX, localZ: carZ, scale: [1.45, 0.62, 1.95], color: 0xc7d2cb, yawOffset: parallelToStreet });
      for (const dx of [-0.83, 0.83]) for (const dz of [-1.08, 1.08]) add('parkedCarWheel', lot, { localY: 0.37, localX: carX + dx, localZ: carZ + dz, scale: [0.28, 0.7, 0.7], color: 0x2d3334, yawOffset: parallelToStreet });
    }
  }

  addProceduralRoadLights({ roads, routeBounds, routeId, density, batchAdd, group });
  for (const [name, items] of batches) group.add(makeInstancedBatch(name, definitions, items));
  const details = new THREE.Group();
  details.name = 'near-range facade detail LOD';
  const cells = new Map();
  for (const [key, items] of detailBatches) {
    const separator = key.indexOf('|');
    const cell = key.slice(0, separator), name = key.slice(separator + 1);
    if (!cells.has(cell)) cells.set(cell, new THREE.Group());
    cells.get(cell).add(makeInstancedBatch(name, definitions, items));
  }
  for (const [cell, cellGroup] of cells) {
    cellGroup.name = `facade LOD cell ${cell}`;
    const center = detailCellCenters.get(cell);
    cellGroup.userData.center = new THREE.Vector3(center.x, 0, center.z);
    details.add(cellGroup);
  }
  details.userData.updateLOD = (camera) => {
    for (const cellGroup of details.children) cellGroup.visible = camera.position.distanceTo(cellGroup.userData.center) <= group.userData.lodRangeM;
  };
  details.userData.cellCount = details.children.length;
  group.add(details);
  group.userData.updateLOD = details.userData.updateLOD;
  group.userData.lodCellCount = details.children.length;
  group.userData.lightCount = group.userData.lightCount ?? 0;
  group.traverse((object) => { if (object.isInstancedMesh) { object.castShadow = false; object.receiveShadow = true; object.frustumCulled = true; } });
  return group;
}

export function collectProceduralLots({ roads = [], buildings = [], routeBounds, routePath = [], routeId, density = 0.35, sidewalks = [] }) {
  if (!routeBounds || !Array.isArray(routePath) || routePath.length < 2) return [];
  const district = DISTRICTS[routeId] ?? DISTRICTS['ruta-9'];
  const densityFactor = Math.sqrt(Math.max(0.2, Math.min(1, density)));
  const spacing = district.spacing / densityFactor;
  const candidates = [];
  const accepted = [];
  const seen = new Set();
  const eligibleHighways = new Set(['residential', 'tertiary', 'secondary', 'primary', 'unclassified', 'living_street']);
  for (const road of roads) {
    if (!eligibleHighways.has(road.highway) || !Array.isArray(road.coordinates) || road.coordinates.length < 2) continue;
    const random = seededRandom(`${routeId}/${road.osmId}`);
    const phase = random() * spacing;
    const totalLength = road.coordinates.slice(1).reduce((sum, point, index) => sum + distance(point, road.coordinates[index]), 0);
    let walked = 0;
    let nextSample = Math.max(12, phase);
    for (let segment = 0; segment < road.coordinates.length - 1; segment += 1) {
      const a = road.coordinates[segment], b = road.coordinates[segment + 1];
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      if (length < 0.01) continue;
      while (nextSample < walked + length - 12 && candidates.length < district.maxLots * 5) {
        const t = (nextSample - walked) / length;
        const x = a[0] + dx * t, z = a[1] + dz * t;
        const nx = -dz / length, nz = dx / length;
        const seed = Math.floor(random() * 1_000_000_000);
        const detailCell = `${Math.floor(x / DETAIL_CELL_SIZE_M)}:${Math.floor(z / DETAIL_CELL_SIZE_M)}`;
        for (const side of [-1, 1]) {
          const shop = random() < district.shops;
          const width = 7.8 + random() * (shop ? 5.1 : 4.1);
          const depth = 6.5 + random() * 1.9;
          const height = shop ? 3.9 + random() * 2.1 : 3.8 + random() * 3.8;
          const outwardX = nx * side, outwardZ = nz * side;
          const mappedSidewalkOffset = nearestSidewalkOffset([x, z], road.osmId, outwardX, outwardZ, sidewalks);
          const roadSetback = road.widthM / 2 + 7.0 + depth / 2;
          const sidewalkSetback = mappedSidewalkOffset == null ? 0 : mappedSidewalkOffset + depth / 2 + 3.5;
          const setback = Math.max(roadSetback, sidewalkSetback);
          const px = x + outwardX * setback, pz = z + outwardZ * setback;
          const clearanceRadius = Math.hypot(width / 2, depth / 2) + 1.2;
          const lotKey = `${Math.round(px / 10)}:${Math.round(pz / 10)}`;
          if (seen.has(lotKey) || !withinParcelBounds(px, pz, clearanceRadius, routeBounds)) continue;
          if (!clearOfMappedFootprints([px, pz], clearanceRadius, buildings)) continue;
          if (!clearOfMappedSidewalks([px, pz], depth, sidewalks)) continue;
          if (!clearOfOtherRoads([px, pz], road, roads, clearanceRadius)) continue;
          if (accepted.some((other) => Math.hypot(px - other.x, pz - other.z) < Math.max(clearanceRadius + other.clearanceRadius + 1.5, 15))) continue;
          seen.add(lotKey);
          const routeDistanceM = distanceToPolyline([px, pz], routePath);
          candidates.push({
            id: `visual-${routeId}-${road.osmId}-${Math.round(nextSample)}-${side}`,
            osmRoadId: road.osmId,
            geographySource: 'procedural approximation; not OSM parcel/building data',
            x: px, z: pz,
            yaw: Math.atan2(-outwardX, -outwardZ),
            width, depth, height,
            roofHeight: 1.25 + random() * 0.8,
            roofColor: [0x895e4b, 0x776d61, 0xb16e4f, 0x6f7d6e][seed % 4],
            windowColor: [0x5c7c81, 0x738d90, 0x526a6e][seed % 3],
            awningColor: [0xd15445, 0xe0b442, 0x4d8791, 0x718e54][seed % 4],
            carColor: [0x7b5145, 0x4c6877, 0xc18c49, 0x526e58][seed % 4],
            seed, shop, stall: shop && routeId === 'mercado-petrolero' && random() < 0.56,
            tree: random() < 0.36,
            bench: random() < (routeId === 'centro-yacuiba' ? 0.23 : 0.13),
            bin: random() < (shop ? 0.32 : 0.12),
            parkedCar: random() < 0.15,
            clearanceRadius, routeDistanceM,
            cell: detailCell,
            cellCenter: { x: (Math.floor(px / DETAIL_CELL_SIZE_M) + 0.5) * DETAIL_CELL_SIZE_M, z: (Math.floor(pz / DETAIL_CELL_SIZE_M) + 0.5) * DETAIL_CELL_SIZE_M }
          });
          accepted.push(candidates.at(-1));
        }
        nextSample += spacing;
      }
      walked += length;
      if (candidates.length >= district.maxLots * 5) break;
    }
    if (candidates.length >= district.maxLots * 5) break;
    // Avoid sampling beyond the true OSM polyline length.
    if (walked > totalLength + 0.01) break;
  }
  candidates.sort((a, b) => a.routeDistanceM - b.routeDistanceM || a.id.localeCompare(b.id));
  const maximum = Math.min(district.maxLots, Math.max(35, Math.round(district.maxLots * (0.74 + density * 0.26))));
  const lots = candidates.slice(0, maximum);
  for (const lot of lots) delete lot.clearanceRadius;
  return lots;
}

function createPartDefinitions() {
  const mat = (roughness = 0.86) => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness, metalness: 0.02 });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const plane = new THREE.PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2);
  const cylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 7);
  const treeTop = new THREE.IcosahedronGeometry(1, 1);
  const wheel = new THREE.CylinderGeometry(0.5, 0.5, 1, 8); wheel.rotateZ(Math.PI / 2);
  const gable = createGableGeometry();
  return {
    yard: { geometry: plane, material: mat(1) }, driveway: { geometry: plane, material: mat(0.98) },
    body: { geometry: box, material: mat(0.83) }, lowWall: { geometry: box, material: mat(0.95) }, flatRoof: { geometry: box, material: mat(0.93) },
    gableRoof: { geometry: gable, material: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, side: THREE.DoubleSide }) }, gableTrim: { geometry: box, material: mat(0.8) },
    awning: { geometry: box, material: mat(0.76) }, stallCanopy: { geometry: box, material: mat(0.76) }, stallPost: { geometry: box, material: mat(0.88) },
    windowFrame: { geometry: box, material: mat(0.72) }, windowGlass: { geometry: box, material: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0.08 }) },
    door: { geometry: box, material: mat(0.9) }, balcony: { geometry: box, material: mat(0.8) },
    hedge: { geometry: treeTop, material: mat(1) }, treeTrunk: { geometry: cylinder, material: mat(0.98) }, treeCrown: { geometry: treeTop, material: mat(1) },
    benchSeat: { geometry: box, material: mat(0.85) }, benchBack: { geometry: box, material: mat(0.85) }, benchLeg: { geometry: box, material: mat(0.85) },
    bin: { geometry: cylinder, material: mat(0.92) }, parkedCarBody: { geometry: box, material: mat(0.55) }, parkedCarRoof: { geometry: box, material: mat(0.48) }, parkedCarWheel: { geometry: wheel, material: mat(0.9) },
    lightPole: { geometry: cylinder, material: mat(0.85) }, lightArm: { geometry: box, material: mat(0.85) }, lightHead: { geometry: new THREE.SphereGeometry(0.18, 7, 5), material: mat(0.5) },
    ...Object.fromEntries(STORE_NAMES.map((_, index) => [`sign-${index}`, { geometry: new THREE.BoxGeometry(1, 1, 0.16), material: makeSignMaterial(index) }]))
  };
}

function makeSignMaterial(index) {
  const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  const backgrounds = ['#a64232', '#315e63', '#b58b39', '#526b43'];
  if (!canvas) return new THREE.MeshStandardMaterial({ color: backgrounds[index], roughness: 0.75 });
  canvas.width = 384; canvas.height = 72;
  const context = canvas.getContext('2d');
  context.fillStyle = backgrounds[index]; context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#fff1cf'; context.font = 'bold 36px sans-serif'; context.textAlign = 'center'; context.textBaseline = 'middle';
  context.fillText(STORE_NAMES[index], canvas.width / 2, canvas.height / 2);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 2;
  return new THREE.MeshStandardMaterial({ map: texture, roughness: 0.78, metalness: 0.01 });
}

function makeInstancedBatch(name, definitions, items) {
  const { geometry, material } = definitions[name];
  const mesh = new THREE.InstancedMesh(geometry, material, items.length);
  mesh.name = `procedural ${name} (${items.length})`;
  mesh.userData = { source: 'procedural visual approximation', verifiedLocation: false, category: name };
  const dummy = new THREE.Object3D();
  items.forEach((item, index) => {
    dummy.position.set(item.x, item.y, item.z);
    dummy.rotation.set(0, item.yaw, 0);
    dummy.scale.set(...item.scale);
    dummy.updateMatrix(); mesh.setMatrixAt(index, dummy.matrix);
    if (item.color != null) mesh.setColorAt(index, new THREE.Color(item.color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

function createGableGeometry() {
  const geometry = new THREE.BufferGeometry();
  const vertices = [
    -0.5, 0, -0.5,  0.5, 0, -0.5,  0, 1, -0.5,
    -0.5, 0, 0.5,   0.5, 0, 0.5,   0, 1, 0.5,
    -0.5, 0, -0.5,  0, 1, -0.5,   0, 1, 0.5,  -0.5, 0, 0.5,
    0, 1, -0.5,     0.5, 0, -0.5, 0.5, 0, 0.5, 0, 1, 0.5,
    -0.5, 0, -0.5, -0.5, 0, 0.5,  0.5, 0, 0.5,  0.5, 0, -0.5
  ];
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex([
    0, 1, 2, 3, 5, 4,
    6, 7, 8, 6, 8, 9,
    10, 11, 12, 10, 12, 13,
    14, 15, 16, 14, 16, 17
  ]);
  geometry.computeVertexNormals(); geometry.computeBoundingSphere();
  return geometry;
}

function addProceduralRoadLights({ roads, routeBounds, density, batchAdd, group }) {
  const spacing = 92 / Math.max(0.6, Math.sqrt(density));
  let count = 0;
  for (const road of roads) {
    if (!['residential', 'tertiary', 'secondary', 'primary', 'unclassified'].includes(road.highway)) continue;
    let walked = 0;
    for (let i = 0; i < road.coordinates.length - 1; i += 1) {
      const [ax, az] = road.coordinates[i], [bx, bz] = road.coordinates[i + 1];
      const dx = bx - ax, dz = bz - az, length = Math.hypot(dx, dz);
      if (length < 0.01) continue;
      for (let distanceM = spacing - walked % spacing; distanceM < length - 14; distanceM += spacing) {
        const t = distanceM / length, x = ax + dx * t, z = az + dz * t;
        if (x < routeBounds.minX || x > routeBounds.maxX || z < routeBounds.minZ || z > routeBounds.maxZ) continue;
        const nx = -dz / length, nz = dx / length;
        const yaw = Math.atan2(dx, dz);
        for (const side of [-1, 1]) {
          const px = x + nx * side * (road.widthM / 2 + 1.35), pz = z + nz * side * (road.widthM / 2 + 1.35);
          if (px < routeBounds.minX || px > routeBounds.maxX || pz < routeBounds.minZ || pz > routeBounds.maxZ) continue;
          const lot = { x: px, z: pz, yaw };
          const add = (name, localY, localX, localZ, scale) => {
            const c = Math.cos(yaw), s = Math.sin(yaw);
            batchAdd(name, { x: px + localX * c + localZ * s, y: localY, z: pz - localX * s + localZ * c, yaw, scale, cellCenter: null }, name === 'lightHead' ? 0xf0d78b : 0x555c55);
          };
          add('lightPole', 2.9, 0, 0, [0.16, 5.8, 0.16]);
          add('lightArm', 5.65, 0, 0.48, [0.14, 0.14, 1.0]);
          add('lightHead', 5.55, 0, 0.95, [1, 1, 1]);
          count += 1;
        }
      }
      walked += length;
    }
  }
  group.userData.lightCount = count;
}

function clearOfMappedFootprints(point, radius, buildings) {
  for (const building of buildings) {
    const polygon = building.footprint;
    if (!Array.isArray(polygon) || polygon.length < 3) continue;
    if (pointInPolygon(point, polygon) || distanceToPolygon(point, polygon) < radius + 1.3) return false;
  }
  return true;
}

function clearOfOtherRoads(point, sourceRoad, roads, radius) {
  for (const road of roads) {
    if (road === sourceRoad || (sourceRoad.osmId != null && road.osmId === sourceRoad.osmId) || !Array.isArray(road.coordinates)) continue;
    const minClearance = (Number(road.widthM) || 4) / 2 + 2.6 + radius * 0.72;
    for (let i = 0; i < road.coordinates.length - 1; i += 1) {
      if (pointSegmentDistance(point, road.coordinates[i], road.coordinates[i + 1]) < minClearance) return false;
    }
  }
  return true;
}

function nearestSidewalkOffset(sample, roadId, outwardX, outwardZ, sidewalks) {
  if (roadId == null) return null;
  let farthestOnSide = null;
  for (const sidewalk of sidewalks) {
    if (String(sidewalk.osmId) !== String(roadId) || !Array.isArray(sidewalk.coordinates)) continue;
    const nearest = nearestPointOnPolyline(sample, sidewalk.coordinates);
    if (!nearest) continue;
    const offsetX = nearest[0] - sample[0], offsetZ = nearest[1] - sample[1];
    const projection = offsetX * outwardX + offsetZ * outwardZ;
    if (projection > 0.25 && (farthestOnSide == null || projection > farthestOnSide)) farthestOnSide = projection;
  }
  return farthestOnSide;
}

function clearOfMappedSidewalks(point, buildingDepth, sidewalks) {
  for (const sidewalk of sidewalks) {
    const coordinates = sidewalk.coordinates;
    if (!Array.isArray(coordinates) || coordinates.length < 2) continue;
    for (let i = 0; i < coordinates.length - 1; i += 1) {
      if (pointSegmentDistance(point, coordinates[i], coordinates[i + 1]) < buildingDepth / 2 + 1.95) return false;
    }
  }
  return true;
}

function nearestPointOnPolyline(point, coordinates) {
  let nearest = null, minimum = Infinity;
  for (let i = 0; i < coordinates.length - 1; i += 1) {
    const a = coordinates[i], b = coordinates[i + 1], dx = b[0] - a[0], dz = b[1] - a[1];
    const length = dx * dx + dz * dz;
    const t = length ? Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / length)) : 0;
    const candidate = [a[0] + dx * t, a[1] + dz * t];
    const separation = Math.hypot(point[0] - candidate[0], point[1] - candidate[1]);
    if (separation < minimum) { minimum = separation; nearest = candidate; }
  }
  return nearest;
}

function withinParcelBounds(x, z, radius, bounds) {
  return x - radius >= bounds.minX && x + radius <= bounds.maxX && z - radius >= bounds.minZ && z + radius <= bounds.maxZ;
}

function pointInPolygon([x, z], polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, zi] = polygon[i], [xj, zj] = polygon[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / ((zj - zi) || Number.EPSILON) + xi) inside = !inside;
  }
  return inside;
}

function distanceToPolygon(point, polygon) {
  let minimum = Infinity;
  for (let i = 0; i < polygon.length; i += 1) minimum = Math.min(minimum, pointSegmentDistance(point, polygon[i], polygon[(i + 1) % polygon.length]));
  return minimum;
}

function pointSegmentDistance(point, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], length = dx * dx + dz * dz;
  const t = length ? Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / length)) : 0;
  return Math.hypot(point[0] - a[0] - t * dx, point[1] - a[1] - t * dz);
}

function distanceToPolyline(point, polyline) {
  let minimum = Infinity;
  for (let i = 0; i < polyline.length - 1; i += 1) minimum = Math.min(minimum, pointSegmentDistance(point, polyline[i], polyline[i + 1]));
  return minimum;
}

function distance(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

function seededRandom(seed) {
  let state = 2166136261;
  for (const char of String(seed)) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}
