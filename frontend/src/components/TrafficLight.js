import * as THREE from 'three';

const STOP_LINE_M = 4.2;
const SIGNAL_SCALE = 0.82;
const ACTIVE = Object.freeze({ red: 0xe63838, yellow: 0xf1b83d, green: 0x38cf73 });
const MUTED = Object.freeze({ red: 0x542727, yellow: 0x564322, green: 0x1d4931 });
const SHARED = {
  pole: new THREE.CylinderGeometry(0.11, 0.16, 3.9, 8),
  case: new THREE.BoxGeometry(0.62, 1.24, 0.34),
  bulb: new THREE.SphereGeometry(0.16, 10, 8),
  glbBulb: new THREE.SphereGeometry(0.23, 12, 10),
  poleMaterial: new THREE.MeshStandardMaterial({ color: 0x343a39, roughness: 0.82 }),
  caseMaterial: new THREE.MeshStandardMaterial({ color: 0x222827, roughness: 0.75 })
};

/** Reusable GLB signal head with per-state emissive lens materials. */
export class TrafficLight {
  constructor(scene, approach, model = null) {
    this.scene = scene;
    this.approach = approach;
    this.localMaterials = new Set();
    this.localGeometries = new Set();
    this.root = model ? cloneSignalModel(model, this.localMaterials, this.localGeometries) : createProceduralSignal(this.localMaterials);
    if (model) addVisibleLenses(this.root, this.localMaterials);
    const [dx, dz] = approach.direction;
    const side = [dz, -dx];
    // Keep the signal mast beyond the estimated road edge plus vehicle-width
    // clearance. This is render placement only; it does not move OSM geometry
    // or the signal stop line used by the shared controller.
    const shoulder = (approach.roadWidthM ?? 3.5) / 2 + 1.25;
    const rootOffset = STOP_LINE_M + 2.6 * SIGNAL_SCALE;
    this.root.position.set(approach.position[0] - dx * rootOffset + side[0] * shoulder,
      model ? 2.6 * SIGNAL_SCALE : 0,
      approach.position[1] - dz * rootOffset + side[1] * shoulder);
    this.root.rotation.y = -Math.atan2(dx, -dz);
    this.root.scale.setScalar(model ? SIGNAL_SCALE : 1);
    this.root.traverse((object) => {
      if (object.isMesh) { object.castShadow = false; object.receiveShadow = true; object.frustumCulled = true; }
    });
    this.root.userData = { ...this.root.userData, role: 'educational-traffic-light', source: 'simulated-educational',
      osmNodeId: approach.osmNodeId, osmVerified: false, approachId: approach.id };
    scene.add(this.root);
    this.state = 'red';
    this.setState('green');
  }

  setState(state) {
    if (!['red', 'yellow', 'green'].includes(state)) return;
    this.state = state;
    this.root.traverse((object) => {
      if (!object.isMesh) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        const lensState = lensStateFromName(material.name) ?? object.userData.signalColor;
        if (!lensState) continue;
        const active = lensState === state;
        material.color.setHex(active ? ACTIVE[lensState] : MUTED[lensState]);
        if (material.emissive) material.emissive.setHex(active ? ACTIVE[lensState] : 0x000000);
        if ('emissiveIntensity' in material) material.emissiveIntensity = active ? 2.2 : 0.03;
        material.needsUpdate = true;
      }
    });
    this.root.userData.signalState = state;
  }

  dispose() {
    this.root.removeFromParent();
    for (const material of this.localMaterials) material.dispose();
    for (const geometry of this.localGeometries) geometry.dispose();
    this.localMaterials.clear();
    this.localGeometries.clear();
  }
}

function cloneSignalModel(model, materials, geometries) {
  const clone = model.clone(true);
  clone.traverse((object) => {
    if (!object.isMesh || !object.material) return;
    object.material = Array.isArray(object.material)
      ? object.material.map((material) => copyMaterial(material, materials))
      : copyMaterial(object.material, materials);
    if (object.name.toLowerCase().includes('caja')) {
      object.geometry = object.geometry.clone();
      geometries.add(object.geometry);
      object.geometry.rotateX(-Math.PI / 2);
      object.position.set(object.position.x, object.position.y, -4.3);
    } else if (object.name.toLowerCase().includes('lente')) {
      object.position.set(object.position.x, -(object.position.z + 4.3) + object.position.y, -4.62);
    }
  });
  clone.userData.model = 'traffic_signal.glb';
  return clone;
}

function copyMaterial(material, owned) {
  const clone = material.clone();
  owned.add(clone);
  return clone;
}

function createProceduralSignal(materials) {
  const root = new THREE.Group();
  const add = (geometry, material, position, color) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    if (color) mesh.userData.signalColor = color;
    root.add(mesh);
    return mesh;
  };
  add(SHARED.pole, SHARED.poleMaterial, [0, 1.95, 0]);
  add(SHARED.case, SHARED.caseMaterial, [0, 3.82, 0]);
  for (const [state, y] of [['red', 4.2], ['yellow', 3.82], ['green', 3.44]]) {
    const material = new THREE.MeshStandardMaterial({ color: MUTED[state], emissive: 0x000000, roughness: 0.42 });
    materials.add(material);
    add(SHARED.bulb, material, [0, y, -0.19], state);
  }
  root.userData.model = 'procedural fallback';
  return root;
}

function addVisibleLenses(root, materials) {
  for (const [state, y] of [['red', 0.58], ['yellow', 0], ['green', -0.58]]) {
    const material = new THREE.MeshStandardMaterial({ color: MUTED[state], emissive: MUTED[state], emissiveIntensity: 0.08,
      roughness: 0.35, metalness: 0.02 });
    materials.add(material);
    const lens = new THREE.Mesh(SHARED.glbBulb, material);
    lens.position.set(0, y, -4.82);
    lens.userData.signalColor = state;
    lens.userData.role = 'simulated-signal-lens';
    lens.frustumCulled = true;
    root.add(lens);
  }
}

function lensStateFromName(name = '') {
  const value = String(name).toLowerCase();
  if (value.includes('roja') || value.includes('red')) return 'red';
  if (value.includes('ambar') || value.includes('amarilla') || value.includes('yellow')) return 'yellow';
  if (value.includes('verde') || value.includes('green')) return 'green';
  return null;
}
