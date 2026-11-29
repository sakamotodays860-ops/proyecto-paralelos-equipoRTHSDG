import * as THREE from 'three';

export function seededRandom(seed) {
  let state = 2166136261;
  for (const char of String(seed)) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function segmentsIntersect(a, b, c, d) {
  const epsilon = 1e-8;
  const c1 = cross(a, b, c), c2 = cross(a, b, d), c3 = cross(c, d, a), c4 = cross(c, d, b);
  return c1 * c2 < -epsilon && c3 * c4 < -epsilon;
}

export function validateFootprint(points) {
  if (!Array.isArray(points) || points.length < 4 || points.some((p) => !Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite))) return false;
  const closed = points[0][0] === points.at(-1)[0] && points[0][1] === points.at(-1)[1];
  if (!closed) return false;
  let twiceArea = 0;
  for (let i = 0; i < points.length - 1; i += 1) twiceArea += points[i][0] * points[i + 1][1] - points[i + 1][0] * points[i][1];
  if (Math.abs(twiceArea) < 1e-6) return false;
  const edgeCount = points.length - 1;
  for (let i = 0; i < edgeCount; i += 1) for (let j = i + 1; j < edgeCount; j += 1) {
    if (j === i + 1 || (i === 0 && j === edgeCount - 1)) continue;
    if (segmentsIntersect(points[i], points[i + 1], points[j], points[j + 1])) return false;
  }
  return true;
}

export function pointInFootprint(point, polygon) {
  if (!validateFootprint(polygon)) return false;
  const [x, z] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, zi] = polygon[i], [xj, zj] = polygon[j];
    const intersects = ((zi > z) !== (zj > z)) && x < (xj - xi) * (z - zi) / ((zj - zi) || Number.EPSILON) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

const wallColors = [0xc7b49a, 0xd2c8b4, 0xb9b09d, 0xc8bfb0, 0xb9b3a2, 0xd5a978, 0x99aaa0, 0xd2c8a7];
const roofColors = [0x756f63, 0x806a56, 0x676b61, 0x8b7559];
export function createBuildingMesh(building) {
  const footprint = building.footprint;
  if (!validateFootprint(footprint) || !Number.isFinite(building.heightM) || building.heightM <= 2) {
    throw new TypeError(`Invalid footprint or height for OSM building ${building.osmId}`);
  }
  const random = seededRandom(building.osmId);
  const colour = wallColors[Math.floor(random() * wallColors.length)];
  const shape = new THREE.Shape();
  footprint.forEach(([x, z], index) => index === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z));
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: building.heightM, bevelEnabled: false, steps: 1 });
  geometry.rotateX(-Math.PI / 2);
  geometry.computeVertexNormals();
  const wall = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.86, metalness: 0.02 });
  const roof = new THREE.MeshStandardMaterial({ color: roofColors[Math.floor(random() * roofColors.length)], roughness: 0.96 });
  const mesh = new THREE.Mesh(geometry, [wall, roof]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData = { osmId: building.osmId, heightM: building.heightM, heightSource: building.heightSource, footprintSource: 'OpenStreetMap' };
  addGenericFacadeDetails(mesh, footprint, building.heightM, random);
  return mesh;
}

function addGenericFacadeDetails(parent, footprint, height, random) {
  const vertices = footprint.slice(0, -1);
  const signedArea = vertices.reduce((area, point, index) => {
    const next = vertices[(index + 1) % vertices.length]; return area + point[0] * next[1] - next[0] * point[1];
  }, 0);
  const edges = vertices.map((point, index) => {
    const next = vertices[(index + 1) % vertices.length]; return { point, next, length: Math.hypot(next[0] - point[0], next[1] - point[1]) };
  }).sort((a, b) => b.length - a.length);
  const facade = edges[0];
  if (!facade || facade.length < 4) return;
  const dx = facade.next[0] - facade.point[0], dz = facade.next[1] - facade.point[1];
  const norm = Math.hypot(dx, dz);
  const direction = signedArea >= 0 ? 1 : -1;
  const outward = { x: direction * dz / norm, z: direction * -dx / norm };
  const yaw = Math.atan2(outward.x, outward.z);
  const windowMaterial = new THREE.MeshStandardMaterial({ color: 0x536a69, roughness: 0.52, metalness: 0.04 });
  const windowGeometry = new THREE.PlaneGeometry(0.9, 0.85);
  const doorGeometry = new THREE.PlaneGeometry(0.85, 1.9);
  const rows = Math.min(2, Math.max(1, Math.floor(height / 3.4) - 1));
  const columns = Math.max(1, Math.min(5, Math.floor(facade.length / 4)));
  for (let row = 0; row < rows; row += 1) for (let col = 0; col < columns; col += 1) {
    const along = facade.length * (col + 1) / (columns + 1);
    const x = facade.point[0] + dx / norm * along + outward.x * 0.025;
    const z = facade.point[1] + dz / norm * along + outward.z * 0.025;
    const window = new THREE.Mesh(windowGeometry, windowMaterial);
    window.position.set(x, 1.7 + row * 2.45, z);
    window.rotation.y = yaw;
    parent.add(window);
  }
  const door = new THREE.Mesh(doorGeometry, new THREE.MeshStandardMaterial({ color: 0x66584a, roughness: 0.9 }));
  door.position.set((facade.point[0] + facade.next[0]) / 2 + outward.x * 0.03, 0.95,
    (facade.point[1] + facade.next[1]) / 2 + outward.z * 0.03);
  door.rotation.y = yaw;
  parent.add(door);
  // A varied, compact shopfront canopy makes the OSM block read as a lived-in street.
  const canopyColor = [0xb95845, 0xd1a64e, 0x527c79, 0x718653][Math.floor(random() * 4)];
  const awning = new THREE.Mesh(new THREE.BoxGeometry(Math.min(3.2, facade.length * 0.62), 0.16, 0.95),
    new THREE.MeshStandardMaterial({ color: canopyColor, roughness: 0.74 }));
  awning.position.set((facade.point[0] + facade.next[0]) / 2 + outward.x * 0.48, 2.15,
    (facade.point[1] + facade.next[1]) / 2 + outward.z * 0.48);
  awning.rotation.y = yaw;
  parent.add(awning);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(Math.min(facade.length, 12), 0.18, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xeee0c5, roughness: 0.82 }));
  cornice.position.set((facade.point[0] + facade.next[0]) / 2, Math.max(2.8, height - 0.25),
    (facade.point[1] + facade.next[1]) / 2);
  cornice.rotation.y = yaw;
  parent.add(cornice);
  if (height >= 6) {
    const balcony = new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.6, facade.length * 0.42), 0.12, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xaaa28f, roughness: 0.8 }));
    balcony.position.set((facade.point[0] + facade.next[0]) / 2 + outward.x * 0.35, 3.1,
      (facade.point[1] + facade.next[1]) / 2 + outward.z * 0.35);
    balcony.rotation.y = yaw;
    parent.add(balcony);
  }
}

export function generateBuildings(buildings) {
  const group = new THREE.Group();
  const meshes = buildings.map(createBuildingMesh);
  for (const mesh of meshes) group.add(mesh);
  return group;
}
