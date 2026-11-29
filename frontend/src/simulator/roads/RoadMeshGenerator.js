import * as THREE from 'three';

export function createRoadGeometry(coordinates, widthM) {
  if (!Array.isArray(coordinates) || coordinates.length < 2 || !Number.isFinite(widthM) || widthM <= 0) {
    throw new TypeError('A road needs at least two local points and a positive metric width');
  }
  const points = coordinates.map(([x, z]) => new THREE.Vector2(x, z));
  if (points.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y))) {
    throw new TypeError('Road coordinates must be finite local metres');
  }
  const positions = [], uvs = [];
  const half = widthM / 2;
  let travelled = 0;
  points.forEach((point, index) => {
    const before = points[Math.max(0, index - 1)];
    const after = points[Math.min(points.length - 1, index + 1)];
    const tangent = after.clone().sub(before);
    if (tangent.lengthSq() < 1e-10) throw new TypeError('Road contains a duplicate or collapsed segment');
    tangent.normalize();
    const perpendicular = new THREE.Vector2(-tangent.y, tangent.x).multiplyScalar(half);
    const left = point.clone().add(perpendicular);
    const right = point.clone().sub(perpendicular);
    positions.push(left.x, 0, left.y, right.x, 0, right.y);
    if (index > 0) travelled += point.distanceTo(points[index - 1]);
    uvs.push(0, travelled / 8, 1, travelled / 8);
  });
  const indices = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    indices.push(a, c, b, b, c, d);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function generateRoadNetwork(roads, material = new THREE.MeshStandardMaterial({ color: 0x414749, roughness: 0.94, metalness: 0 })) {
  const group = new THREE.Group();
  for (const road of roads) {
    const geometry = createRoadGeometry(road.coordinates, road.widthM);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = true;
    mesh.userData = { osmId: road.osmId, widthM: road.widthM, widthSource: road.widthSource, highway: road.highway };
    group.add(mesh);
  }
  return group;
}

/** Return render-only road fragments inside a view rectangle; source/collision geometry remains untouched. */
export function clipRoadsToBounds(roads, bounds) {
  const clipped = [];
  for (const road of roads) {
    let run = [];
    const flush = () => {
      if (run.length >= 2 && run.some((point, index) => index > 0 && Math.hypot(point[0] - run[index - 1][0], point[1] - run[index - 1][1]) > 0.01)) {
        const coordinates = run.filter((point, index) => index === 0 || Math.hypot(point[0] - run[index - 1][0], point[1] - run[index - 1][1]) > 0.01);
        if (coordinates.length >= 2) clipped.push({ ...road, coordinates });
      }
      run = [];
    };
    for (let index = 0; index < road.coordinates.length - 1; index += 1) {
      const segment = clipSegmentToBounds(road.coordinates[index], road.coordinates[index + 1], bounds);
      if (!segment) { flush(); continue; }
      const [start, end] = segment;
      const previous = run.at(-1);
      if (!previous || Math.hypot(previous[0] - start[0], previous[1] - start[1]) > 0.02) {
        flush(); run.push(start);
      }
      run.push(end);
    }
    flush();
  }
  return clipped;
}

function clipSegmentToBounds(a, b, bounds) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  let t0 = 0, t1 = 1;
  const p = [-dx, dx, -dz, dz];
  const q = [a[0] - bounds.minX, bounds.maxX - a[0], a[1] - bounds.minZ, bounds.maxZ - a[1]];
  for (let index = 0; index < 4; index += 1) {
    if (Math.abs(p[index]) < 1e-12) { if (q[index] < 0) return null; continue; }
    const ratio = q[index] / p[index];
    if (p[index] < 0) t0 = Math.max(t0, ratio); else t1 = Math.min(t1, ratio);
    if (t0 > t1) return null;
  }
  return [
    [a[0] + dx * t0, a[1] + dz * t0],
    [a[0] + dx * t1, a[1] + dz * t1]
  ];
}
