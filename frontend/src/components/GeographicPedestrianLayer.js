import * as THREE from 'three';
import { PedestrianSystem } from '../simulator/pedestrians/PedestrianSystem.js';

const OUTFITS = [0x427d88, 0xc36b48, 0xe0b53c, 0x596b49, 0x77578c, 0x315b78, 0xbd8060];
const SKIN = [0xf0c9a6, 0xc89270, 0x9c694f, 0x76513f, 0xe0ad83];
const HAIR = [0x322b25, 0x59402f, 0x252a2c, 0x805b38];
const TROUSERS = [0x34454c, 0x474447, 0x514536, 0x334b3b, 0x4c3d53];
const LIMB_PARTS = ['upperArm', 'lowerArm', 'upperLeg', 'lowerLeg'];
const COLOR_CACHE = new Map();

/** Instanced stylized people and clearly marked educational crossings. */
export class GeographicPedestrianLayer {
  constructor({ scene, routeId, roads, sidewalks, buildings, obstacles = [], routePath, intersections, signalController, quality = 'low' }) {
    this.scene = scene;
    const profile = quality === 'high' ? 'high' : quality === 'medium' ? 'medium' : 'low';
    const zone = routeId === 'mercado-petrolero' ? 'mercado-petrolero' : routeId === 'centro-yacuiba' ? 'centro-yacuiba' : 'ruta-9';
    const maxPedestrians = ({ 'ruta-9': { low: 3, medium: 5, high: 7 }, 'mercado-petrolero': { low: 7, medium: 10, high: 13 }, 'centro-yacuiba': { low: 6, medium: 9, high: 12 } })[zone][profile];
    this.system = new PedestrianSystem({ routeId, roads, sidewalks, buildings, obstacles, routePath, intersections, signalController, maxPedestrians });
    this.group = new THREE.Group();
    this.group.name = `simulated pedestrians: ${routeId}`;
    this.group.userData.source = 'simulated-educational';
    this.createCharacterInstances(maxPedestrians);
    this.createCrosswalks();
    this.signalObjects = [];
    this.signalMaterials = [];
    this.signalSource = null;
    this.signalStateCache = new Map();
    this.update(0);
    scene.add(this.group);
  }

  createCharacterInstances(capacity) {
    const sphere = new THREE.SphereGeometry(1, 12, 10);
    const capsule = new THREE.CapsuleGeometry(0.5, 1, 3, 7);
    this.geometries = { torso: sphere, head: new THREE.SphereGeometry(0.22, 12, 10), hair: new THREE.SphereGeometry(0.23, 10, 8), limb: capsule };
    this.materials = Object.fromEntries(['torso', 'skin', 'hair', ...LIMB_PARTS].map((key) => [key,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: key === 'skin' ? 0.72 : 0.82 })]));
    this.meshes = {};
    for (const key of ['torso', 'head', 'hair', ...LIMB_PARTS]) {
      const materialKey = key === 'head' ? 'skin' : key === 'hair' ? 'hair' : key === 'torso' ? 'torso' : key;
      const mesh = new THREE.InstancedMesh(key === 'torso' ? sphere : key === 'head' ? this.geometries.head : key === 'hair' ? this.geometries.hair : capsule,
        this.materials[materialKey], Math.max(1, capacity));
      mesh.name = `pedestrian-${key}-instances`;
      mesh.count = 0; mesh.castShadow = false; mesh.receiveShadow = false; mesh.frustumCulled = true;
      mesh.userData.source = 'simulated-educational-procedural-character';
      this.meshes[key] = mesh;
      this.group.add(mesh);
    }
    this.dummy = new THREE.Object3D();
    this.axisUp = new THREE.Vector3(0, 1, 0);
    this.pointA = new THREE.Vector3(); this.pointB = new THREE.Vector3(); this.directionVector = new THREE.Vector3();
    this.lodCenter = new THREE.Vector3();
    this.partColors = {};
  }

  createCrosswalks() {
    this.crossingGroup = new THREE.Group();
    this.crossingGroup.name = 'simulated pedestrian crossings';
    const positions = [];
    const indices = [];
    const pads = new THREE.InstancedMesh(new THREE.CircleGeometry(0.68, 12), new THREE.MeshStandardMaterial({ color: 0xe4bd69, roughness: 0.92 }), Math.max(1, this.system.crossings.length * 2));
    pads.name = 'educational pedestrian waiting zones';
    const temp = new THREE.Object3D();
    let padIndex = 0;
    for (const crossing of this.system.crossings) {
      const [dx, dz] = crossing.direction, normal = [-dz, dx];
      const half = crossing.lengthM / 2;
      for (let stripe = -3; stripe <= 3; stripe += 1) {
        const center = [crossing.center[0] + dx * stripe * 0.82, crossing.center[1] + dz * stripe * 0.82];
        const side = 0.24;
        const a = [center[0] + normal[0] * half, center[1] + normal[1] * half];
        const b = [center[0] - normal[0] * half, center[1] - normal[1] * half];
        const corners = [
          [a[0] + dx * side, 0.075, a[1] + dz * side], [a[0] - dx * side, 0.075, a[1] - dz * side],
          [b[0] + dx * side, 0.075, b[1] + dz * side], [b[0] - dx * side, 0.075, b[1] - dz * side]
        ];
        const base = positions.length / 3;
        for (const point of corners) positions.push(...point);
        indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      }
      for (const point of [crossing.start, crossing.end]) {
        temp.position.set(point[0], 0.08, point[1]); temp.rotation.set(-Math.PI / 2, 0, 0); temp.scale.set(1, 1, 1); temp.updateMatrix();
        pads.setMatrixAt(padIndex++, temp.matrix);
      }
    }
    pads.count = padIndex; pads.instanceMatrix.needsUpdate = true; pads.computeBoundingSphere();
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setIndex(indices); geometry.computeVertexNormals();
    const stripes = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xf4ead0, roughness: 0.9, side: THREE.DoubleSide }));
    stripes.name = 'simulated educational crosswalk markings';
    stripes.userData = { source: 'simulated-educational', osmVerified: false };
    this.crossingGroup.add(stripes, pads);
    this.group.add(this.crossingGroup);
    this.crossingPads = pads;
  }

  setSignalModel(model) {
    this.signalObjects.forEach((object) => object.removeFromParent());
    this.signalMaterials.forEach((material) => material.dispose());
    this.signalObjects = []; this.signalMaterials = []; this.signalSource = model;
    this.signalStateCache.clear();
    if (!model) return;
    for (const crossing of this.system.crossings) {
      const root = model.clone(true);
      root.traverse((object) => {
        if (!object.isMesh || !object.material) return;
        const cloneMaterial = (material) => { const copy = material.clone(); this.signalMaterials.push(copy); return copy; };
        object.material = Array.isArray(object.material) ? object.material.map(cloneMaterial) : cloneMaterial(object.material);
        object.castShadow = false; object.receiveShadow = false;
      });
      const [dx, dz] = crossing.direction;
      root.position.set(crossing.start[0] - dx * 1.4, 1.35, crossing.start[1] - dz * 1.4);
      root.rotation.y = -Math.atan2(dx, -dz);
      root.scale.setScalar(0.52);
      root.userData = { role: 'simulated-pedestrian-signal', source: 'simulated-educational', osmVerified: false };
      this.group.add(root); this.signalObjects.push(root);
    }
  }

  update(delta, { traffic = [], player = null } = {}) {
    this.lastTraffic = traffic; this.lastPlayer = player;
    const stats = this.system.update(delta, { traffic, player });
    const agents = this.system.agents;
    const count = agents.length;
    for (const [key, mesh] of Object.entries(this.meshes)) mesh.count = count;
    agents.forEach((agent, index) => this.updateCharacter(index, agent));
    for (const mesh of Object.values(this.meshes)) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    this.updateSignalIndicators();
    return stats;
  }

  updateCharacter(index, agent) {
    const height = agent.heightM, scale = agent.bodyScale, phase = agent.animationPhase;
    const moving = agent.state === 'walking' || agent.state === 'crossing';
    const stride = moving ? Math.sin(phase) * 0.24 : Math.sin(phase * 0.45) * 0.018;
    const armSwing = moving ? Math.sin(phase + Math.PI) * 0.2 : Math.sin(phase * 0.45) * 0.018;
    const forward = [Math.sin(agent.heading), -Math.cos(agent.heading)];
    const right = [Math.cos(agent.heading), Math.sin(agent.heading)];
    const point = (side, y, along = 0) => [agent.x + right[0] * side + forward[0] * along, y, agent.z + right[1] * side + forward[1] * along];
    this.setShape('torso', index, [agent.x, height * 0.58, agent.z], agent.heading, [0.29 * scale, 0.35 * height, 0.19 * scale], OUTFITS[agent.clothingVariant]);
    this.setShape('head', index, [agent.x, height * 0.86, agent.z], agent.heading, [0.72 * scale, 0.86 * scale, 0.72 * scale], SKIN[agent.variant % SKIN.length]);
    this.setShape('hair', index, [agent.x, height * 0.965, agent.z], agent.heading, [0.72 * scale, 0.3 * scale, 0.72 * scale], HAIR[agent.variant % HAIR.length]);
    for (const [side, part] of [[-1, 0], [1, 1]]) {
      const sway = armSwing * (part ? 1 : -1);
      const shoulder = point(side * 0.22 * scale, height * 0.72, 0);
      const elbow = point(side * 0.29 * scale + sway * 0.25, height * 0.52, sway);
      const hand = point(side * 0.31 * scale + sway * 0.5, height * 0.33, sway * 1.7);
      this.setLimb('upperArm', index, shoulder, elbow, 0.085 * scale, OUTFITS[agent.clothingVariant]);
      this.setLimb('lowerArm', index, elbow, hand, 0.067 * scale, SKIN[agent.variant % SKIN.length]);
      const legSide = side * 0.105 * scale;
      const legSway = moving ? stride * (part ? 1 : -1) : 0;
      const hip = point(legSide, height * 0.41, 0);
      const knee = point(legSide + legSway * 0.3, height * 0.22, legSway * 0.55);
      const ankle = point(legSide, 0.07, legSway);
      this.setLimb('upperLeg', index, hip, knee, 0.095 * scale, TROUSERS[agent.variant % TROUSERS.length]);
      this.setLimb('lowerLeg', index, knee, ankle, 0.074 * scale, TROUSERS[agent.variant % TROUSERS.length]);
    }
  }

  setShape(part, index, position, yaw, scale, color) {
    const mesh = this.meshes[part], object = this.dummy;
    object.position.set(...position); object.rotation.set(0, yaw, 0); object.scale.set(...scale); object.updateMatrix();
    mesh.setMatrixAt(index, object.matrix); mesh.setColorAt(index, COLOR_CACHE.get(color) ?? cacheColor(color));
  }

  setLimb(part, index, start, end, radius, color) {
    const from = this.pointA.fromArray(start), to = this.pointB.fromArray(end);
    const direction = this.directionVector.copy(to).sub(from), length = Math.max(0.01, direction.length());
    const object = this.dummy;
    object.position.copy(from).add(to).multiplyScalar(0.5);
    object.quaternion.setFromUnitVectors(this.axisUp, direction.normalize());
    object.scale.set(radius / 0.5, length / 2, radius / 0.5); object.updateMatrix();
    const mesh = this.meshes[part]; mesh.setMatrixAt(index, object.matrix); mesh.setColorAt(index, COLOR_CACHE.get(color) ?? cacheColor(color));
  }

  updateSignalIndicators() {
    for (const crossing of this.system.crossings) {
      const open = this.system.signalController?.isPedestrianWalkOpen?.(crossing.nodeKey) ?? false;
      const safe = !this.system.hasMovingVehicleNear(crossing, this.lastTraffic ?? [], this.lastPlayer ?? null);
      const state = open && safe ? 'green' : 'red';
      if (this.signalStateCache.get(crossing.id) === state) continue;
      this.signalStateCache.set(crossing.id, state);
      const root = this.signalObjects[this.system.crossings.indexOf(crossing)];
      root?.traverse((object) => {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) {
          const name = material?.name?.toLowerCase() ?? '';
          const isGreen = name.includes('verde') || name.includes('green');
          const isRed = name.includes('roja') || name.includes('red');
          if (!isGreen && !isRed) continue;
          const active = (state === 'green' && isGreen) || (state === 'red' && isRed);
          const hex = active ? (isGreen ? 0x33d982 : 0xf04040) : (isGreen ? 0x234936 : 0x552929);
          material.color?.setHex(hex); material.emissive?.setHex(active ? hex : 0x000000);
        }
      });
    }
  }

  getSnapshots() { return this.system.getSnapshots(); }
  getCrossings() { return this.system.crossings; }
  getOverview() { return this.system.getOverview(); }
  updateLOD(camera) {
    const center = this.system.getOverview().center;
    if (!center) return;
    const distance = camera.position.distanceTo(this.lodCenter.set(center[0], 0, center[1]));
    const detailed = distance < 95;
    for (const [part, mesh] of Object.entries(this.meshes)) mesh.visible = detailed || part === 'torso' || part === 'head';
  }
  checkPlayerRisk(previous, current) { return this.system.checkPlayerRisk(previous, current); }
  getStats() { return this.system.getStats(); }

  dispose() {
    this.system.dispose();
    this.signalMaterials.forEach((material) => material.dispose()); this.signalMaterials.length = 0;
    this.group.removeFromParent();
    for (const geometry of Object.values(this.geometries)) geometry.dispose();
    for (const mesh of Object.values(this.meshes)) mesh.dispose();
    const sceneMaterials = new Set();
    this.crossingGroup.traverse((object) => { if (object.isMesh) { object.geometry?.dispose(); for (const material of Array.isArray(object.material) ? object.material : [object.material]) if (material) sceneMaterials.add(material); } });
    sceneMaterials.forEach((material) => material.dispose());
    this.materials && Object.values(this.materials).forEach((material) => material.dispose());
    this.signalObjects.length = 0; this.signalSource = null; this.lastTraffic = []; this.lastPlayer = null;
    this.meshes = {}; this.group.clear();
  }
}

function cacheColor(value) { const result = new THREE.Color(value); COLOR_CACHE.set(value, result); return result; }
