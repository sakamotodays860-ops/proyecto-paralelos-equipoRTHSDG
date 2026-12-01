import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** Loads licensed-in-project GLBs only at OSM mapped sidewalk traces. */
export function addMappedSidewalkFurniture({ scene, sidewalks, quality = 'low', loader = new GLTFLoader(), onReady = () => {} }) {
  const density = typeof quality === 'number' ? quality : quality === 'high' ? 1 : quality === 'medium' ? 0.65 : 0.35;
  const placements = sampleSidewalks(sidewalks, density);
  const group = new THREE.Group();
  let active = true;
  group.userData.cancelPendingLoads = () => { active = false; };
  const types = [
    { path: '/models/street_light.glb', positions: placements.lights, scale: 0.8 },
    { path: '/models/bench.glb', positions: placements.benches, scale: 0.85 }
  ];
  let pending = types.length;
  for (const type of types) loader.load(type.path, ({ scene: model }) => {
    if (!active) { disposeAsset(model); return; }
    for (const item of type.positions) {
      const object = model.clone(true);
      object.position.set(item.x, 0, item.z);
      object.rotation.y = item.heading;
      object.scale.setScalar(type.scale);
      object.userData = { placementSource: 'OSM mapped sidewalk', model: type.path.split('/').at(-1) };
      group.add(object);
    }
    pending -= 1;
    if (pending === 0) { scene.add(group); onReady(group); }
  }, undefined, () => { pending -= 1; if (pending === 0 && active && group.children.length) { scene.add(group); onReady(group); } });
  return group;
}

export function sampleSidewalks(sidewalks, density) {
  const result = { lights: [], benches: [] };
  const densityScale = Math.sqrt(Math.max(0.2, Math.min(1, density)));
  const lightSpacing = 70 / densityScale, benchSpacing = 180 / densityScale;
  for (const sidewalk of sidewalks) {
    const points = sidewalk.coordinates;
    let lengthSoFar = 0;
    for (let i = 0; i < points.length - 1; i += 1) {
      const [ax, az] = points[i], [bx, bz] = points[i + 1];
      const dx = bx - ax, dz = bz - az, length = Math.hypot(dx, dz);
      if (length < 0.01) continue;
      for (const [kind, spacing] of [['lights', lightSpacing], ['benches', benchSpacing]]) {
        for (let distance = spacing - (lengthSoFar % spacing); distance < length; distance += spacing) {
          const t = distance / length, side = sidewalk.side === 'right' ? -1 : 1;
          result[kind].push({ x: ax + dx * t - dz / length * side * 0.38,
            z: az + dz * t + dx / length * side * 0.38, heading: Math.atan2(dx, dz) });
        }
      }
      lengthSoFar += length;
    }
  }
  return result;
}

function disposeAsset(root) {
  root.traverse((object) => {
    object.geometry?.dispose();
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) material?.dispose();
  });
}
