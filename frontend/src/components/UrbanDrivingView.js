import * as THREE from 'three';
import { createCar, disposeCarVisuals, updateCarVisuals } from '../game/Car.js';
import { TECHNICAL_SCENARIO } from '../simulator/world/TechnicalTestScenario.js';
import { URBAN_PRACTICE_CAR_SCALE } from '../simulator/world/ParkingTrainingScenario.js';
import { orientedRectangle, rectanglesOverlap } from '../simulator/parking/ParkingGeometry.js';
import { TrainingRoadSignLayer } from './TrainingRoadSignLayer.js';

export class UrbanDrivingView {
  constructor(host, scenario = TECHNICAL_SCENARIO) {
    this.scenario = scenario;
    this.host = host; this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#b8c9cf');
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 220);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    this.renderer.domElement.setAttribute('aria-label', 'Vista 3D del entorno técnico sintético');
    host.prepend(this.renderer.domElement);
    this.scene.add(new THREE.HemisphereLight(0xf0f7ff, 0x536158, 2));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(-12, 25, 10); this.scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.MeshStandardMaterial({ color: 0x89967e, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.08; this.scene.add(ground);
    const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x343c42, roughness: 0.92 });
    const roundabout = scenario.roundabout;
    const approachEndZ = roundabout ? roundabout.entryPosition[1] + 2 : -65;
    const approachLength = roundabout ? scenario.start.z - approachEndZ : 120;
    const road = new THREE.Mesh(new THREE.PlaneGeometry(scenario.roadWidthM ?? TECHNICAL_SCENARIO.roadWidthM, approachLength), roadMaterial);
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0, roundabout ? (scenario.start.z + approachEndZ) / 2 : -5); this.scene.add(road);
    const markingMat = new THREE.MeshBasicMaterial({ color: 0xe7e0bd });
    for (let z = 40; z > (roundabout ? approachEndZ : -60); z -= 8) { const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 3), markingMat); mark.rotation.x = -Math.PI / 2; mark.position.set(0, 0.015, z); this.scene.add(mark); }
    this.parkingObstacleCars = [];
    if (scenario.parkingLayout) this.addParkingLot(scenario.parkingLayout, roadMaterial, markingMat);
    this.addTrainingCones(scenario.trainingCones ?? []);
    this.addTrainingGates(scenario.trainingGates ?? []);
    if (!roundabout) { const cross = new THREE.Mesh(new THREE.PlaneGeometry(10, 0.35), new THREE.MeshBasicMaterial({ color: 0xf2f0df })); cross.rotation.x = -Math.PI / 2; cross.position.set(0, .02, -12); this.scene.add(cross); }
    if (scenario.trafficMode === 'intersection-conflict') {
      this.addRoad(new THREE.PlaneGeometry(44, 9), roadMaterial, 0, -28);
      for (let index = 0; index < 6; index += 1) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.28), markingMat);
        stripe.rotation.x = -Math.PI / 2; stripe.position.set(-5.5 + index * 2.2, 0.024, -22.2); this.scene.add(stripe);
      }
    }
    if (roundabout) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(roundabout.trackInnerRadiusM, roundabout.trackOuterRadiusM + 1.0, 64), roadMaterial);
      ring.rotation.x = -Math.PI / 2; ring.position.set(roundabout.center[0], 0.015, roundabout.center[1]); ring.name = 'simulated-roundabout-road'; this.scene.add(ring);
      const island = new THREE.Mesh(new THREE.CircleGeometry(roundabout.trackInnerRadiusM, 48), new THREE.MeshStandardMaterial({ color: 0x667d57, roughness: 1 }));
      island.rotation.x = -Math.PI / 2; island.position.set(roundabout.center[0], 0.022, roundabout.center[1]); island.name = 'simulated-roundabout-island'; this.scene.add(island);
      this.addRoad(new THREE.PlaneGeometry(24, 9), roadMaterial, 16, roundabout.exitPosition[1]);
    }
    this.trainingSigns = new TrainingRoadSignLayer(this.scene, [...(scenario.stopSigns ?? []), ...(scenario.yieldSigns ?? []), ...(scenario.trainingSigns ?? [])]);
    this.car = createCar('neon-starter', { bodyColor: '#7f9a9c', neonColor: '#d9e9e7' }); this.car.scale.setScalar(URBAN_PRACTICE_CAR_SCALE); this.scene.add(this.car);
    this.simulationSeconds = 0; this.elapsedSeconds = 0; this.trafficVehicle = null;
    if (['yield-crossing', 'intersection-conflict'].includes(scenario.trafficMode)) {
      const conflict = scenario.conflictTraffic ?? (scenario.trafficMode === 'intersection-conflict'
        ? { z: -28, startX: -12, endX: 12, speedMps: 1.35 } : { z: 8, startX: -10, endX: 10, speedMps: 1.35 });
      const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(conflict.endX - conflict.startX) + 4, 8), roadMaterial);
      crossRoad.rotation.x = -Math.PI / 2; crossRoad.position.set((conflict.startX + conflict.endX) / 2, 0.008, conflict.z); crossRoad.name = 'synthetic-cross-road'; this.scene.add(crossRoad);
      this.conflictTraffic = conflict;
      this.trafficVehicle = createCar('neon-starter', { bodyColor: '#d28b42', neonColor: '#f1c078' });
      this.trafficVehicle.scale.setScalar(0.43); this.trafficVehicle.name = 'visible-simulated-conflict-vehicle';
      this.trafficVehicle.userData.source = 'simulated-educational'; this.scene.add(this.trafficVehicle);
      this.updateSimulation(0);
    } else if (roundabout) {
      this.trafficVehicle = createCar('neon-starter', { bodyColor: '#d28b42', neonColor: '#f1c078' });
      this.trafficVehicle.scale.setScalar(0.43); this.trafficVehicle.name = 'visible-roundabout-priority-vehicle';
      this.trafficVehicle.userData.source = 'simulated-educational'; this.scene.add(this.trafficVehicle); this.updateSimulation(0);
    }
    this.resizeObserver = new ResizeObserver(() => this.resize()); this.resizeObserver.observe(host); this.resize();
  }
  addRoad(geometry, material, x, z) {
    const mesh = new THREE.Mesh(geometry, material); mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.008, z); this.scene.add(mesh); return mesh;
  }
  addParkingLot(layout, roadMaterial, markingMaterial) {
    if (layout.mode === 'parallel') {
      const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 24),
        new THREE.MeshStandardMaterial({ color: 0xb5afa0, roughness: 0.96 }));
      sidewalk.rotation.x = -Math.PI / 2; sidewalk.position.set(8.4, 0.012, -7);
      sidewalk.name = 'simulated-parking-sidewalk'; this.scene.add(sidewalk);
    } else this.addRoad(new THREE.PlaneGeometry(28, 8), roadMaterial, 10, -7);
    const spot = layout.slot;
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(spot.lengthM, spot.widthM),
      new THREE.MeshBasicMaterial({ color: 0x2f8f78, transparent: true, opacity: 0.24, depthWrite: false }));
    fill.rotation.set(-Math.PI / 2, spot.heading - Math.PI / 2, 0);
    fill.position.set(spot.center[0], 0.02, spot.center[1]); fill.name = 'simulated-parking-bay-fill'; this.scene.add(fill);
    const slotRect = orientedRectangle(spot.center, spot.lengthM, spot.widthM, spot.heading);
    const corners = [
      { x: slotRect.center.x - slotRect.forward.x * slotRect.halfLength - slotRect.lateral.x * slotRect.halfWidth,
        z: slotRect.center.z - slotRect.forward.z * slotRect.halfLength - slotRect.lateral.z * slotRect.halfWidth },
      { x: slotRect.center.x + slotRect.forward.x * slotRect.halfLength - slotRect.lateral.x * slotRect.halfWidth,
        z: slotRect.center.z + slotRect.forward.z * slotRect.halfLength - slotRect.lateral.z * slotRect.halfWidth },
      { x: slotRect.center.x + slotRect.forward.x * slotRect.halfLength + slotRect.lateral.x * slotRect.halfWidth,
        z: slotRect.center.z + slotRect.forward.z * slotRect.halfLength + slotRect.lateral.z * slotRect.halfWidth },
      { x: slotRect.center.x - slotRect.forward.x * slotRect.halfLength + slotRect.lateral.x * slotRect.halfWidth,
        z: slotRect.center.z - slotRect.forward.z * slotRect.halfLength + slotRect.lateral.z * slotRect.halfWidth }
    ];
    for (let index = 0; index < corners.length; index += 1) {
      const first = corners[index], second = corners[(index + 1) % corners.length];
      this.addPaintLine(first, second, markingMaterial, 0.12);
    }
    this.addGroundLabel(layout.label, spot.center[0], spot.center[1], 0x103e3a);
    this.parkingObstacleBoxes = layout.obstacles ?? [];
    for (const obstacle of this.parkingObstacleBoxes) {
      if (obstacle.type === 'parked-vehicle') {
        const parked = createCar(layout.vehicleId ?? 'neon-starter', { bodyColor: '#b37742', neonColor: '#ffc37b' });
        parked.scale.setScalar(layout.vehicleScale ?? URBAN_PRACTICE_CAR_SCALE);
        parked.position.set(obstacle.center[0], 0, obstacle.center[1]); parked.rotation.y = obstacle.heading;
        parked.name = `parking-obstacle-${obstacle.id}`; parked.userData.parkingObstacleId = obstacle.id;
        this.scene.add(parked); this.parkingObstacleCars.push(parked);
      } else {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(obstacle.widthM, 0.28, obstacle.lengthM),
          new THREE.MeshStandardMaterial({ color: 0xb0a899, roughness: 0.94 }));
        curb.position.set(obstacle.center[0], 0.14, obstacle.center[1]); curb.rotation.y = obstacle.heading;
        curb.name = `parking-obstacle-${obstacle.id}`; this.scene.add(curb);
      }
    }
  }
  addTrainingCones(cones) {
    this.trainingConeBoxes = cones.map(({ id, position, radiusM = 0.2 }) => ({ id, type: 'cone', center: position,
      lengthM: radiusM * 2, widthM: radiusM * 2, heading: 0 }));
    if (!cones.length) return;
    const baseGeometry = new THREE.CylinderGeometry(0.22, 0.22, 0.055, 12);
    const bodyGeometry = new THREE.CylinderGeometry(0.045, 0.16, 0.52, 12);
    const bandGeometry = new THREE.CylinderGeometry(0.087, 0.112, 0.085, 12);
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0xf0eee6, roughness: 0.82 });
    const orangeMaterial = new THREE.MeshStandardMaterial({ color: 0xf27022, roughness: 0.72 });
    const bandMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62 });
    const layers = [
      new THREE.InstancedMesh(baseGeometry, baseMaterial, cones.length),
      new THREE.InstancedMesh(bodyGeometry, orangeMaterial, cones.length),
      new THREE.InstancedMesh(bandGeometry, bandMaterial, cones.length)
    ];
    const matrix = new THREE.Matrix4();
    cones.forEach(({ position: [x, z] }, index) => {
      for (const [mesh, y] of [[layers[0], 0.0275], [layers[1], 0.315], [layers[2], 0.34]]) {
        matrix.makeTranslation(x, y, z); mesh.setMatrixAt(index, matrix);
      }
    });
    layers.forEach((mesh, index) => { mesh.name = `training-cone-instances-${index}`; mesh.frustumCulled = true; this.scene.add(mesh); });
  }
  addTrainingGates(gates) {
    const material = new THREE.MeshBasicMaterial({ color: 0x64e0b2, transparent: true, opacity: 0.72 });
    gates.forEach((gate, index) => {
      const [ax, az] = gate.from, [bx, bz] = gate.to, dx = bx - ax, dz = bz - az;
      const mark = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dx, dz), 0.035, 0.18), material);
      mark.rotation.y = -Math.atan2(dz, dx); mark.position.set((ax + bx) / 2, 0.035, (az + bz) / 2);
      mark.name = `simulated-training-gate-${index + 1}`; this.scene.add(mark);
    });
  }
  addPaintLine(first, second, material, width) {
    const dx = second.x - first.x, dz = second.z - first.z, length = Math.hypot(dx, dz);
    const line = new THREE.Mesh(new THREE.BoxGeometry(length, 0.025, width), material);
    line.position.set((first.x + second.x) / 2, 0.035, (first.z + second.z) / 2);
    line.rotation.y = -Math.atan2(dz, dx); line.name = 'simulated-parking-line'; this.scene.add(line);
  }
  addGroundLabel(label, x, z, color) {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128;
    const context = canvas.getContext('2d'); context.clearRect(0, 0, 512, 128);
    context.fillStyle = `#${color.toString(16).padStart(6, '0')}`; context.font = 'bold 38px sans-serif';
    context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText(label, 256, 64);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, 0.04, z); mesh.name = 'simulated-parking-label'; this.scene.add(mesh);
  }
  resize() { const w = this.host.clientWidth || innerWidth, h = this.host.clientHeight || innerHeight; this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.renderer.setSize(w, h, false); }
  render(state) {
    this.car.position.set(state.x, 0, state.z); this.car.rotation.y = state.heading;
    updateCarVisuals(this.car, { delta: 1 / 30, speed: state.speedMps, steering: state.steering,
      signal: state.signal, hazards: state.hazards, signalBlinkTime: this.elapsedSeconds ?? 0 });
    if (state.camera === 'first-person') { this.camera.position.set(state.x, 2.15, state.z + 0.65); this.camera.lookAt(state.x + Math.sin(state.heading) * 12, 1.5, state.z - Math.cos(state.heading) * 12); }
    else { this.camera.position.set(state.x - Math.sin(state.heading) * 8, 5.5, state.z + Math.cos(state.heading) * 8); this.camera.lookAt(state.x, 0.8, state.z - Math.cos(state.heading) * 4); }
    this.renderer.render(this.scene, this.camera);
  }
  updateSimulation(deltaSeconds = 0) {
    const delta = Math.max(0, Math.min(0.1, deltaSeconds)); this.elapsedSeconds += delta; this.simulationSeconds += delta;
    if (!this.trafficVehicle) return;
    if (this.scenario.roundabout) {
      const ring = this.scenario.roundabout, angle = Math.PI + 0.5 + this.simulationSeconds * 0.18;
      const radius = (ring.trackInnerRadiusM + ring.trackOuterRadiusM) / 2;
      this.trafficVehicle.position.set(ring.center[0] + Math.cos(angle) * radius, 0, ring.center[1] + Math.sin(angle) * radius);
      this.trafficVehicle.rotation.y = Math.atan2(Math.sin(angle), Math.cos(angle));
      return;
    }
    const conflict = this.conflictTraffic ?? { z: 8, startX: -10, endX: 10, speedMps: 1.35 };
    const direction = Math.sign(conflict.endX - conflict.startX) || 1;
    const x = direction > 0 ? Math.min(conflict.endX, conflict.startX + this.simulationSeconds * conflict.speedMps)
      : Math.max(conflict.endX, conflict.startX - this.simulationSeconds * conflict.speedMps);
    this.trafficVehicle.position.set(x, 0, conflict.z); this.trafficVehicle.rotation.y = direction > 0 ? -Math.PI / 2 : Math.PI / 2;
  }
  resetSimulation() {
    this.simulationSeconds = 0;
    this.elapsedSeconds = 0;
    if (this.trafficVehicle && this.scenario.roundabout) {
      const ring = this.scenario.roundabout, angle = Math.PI + 0.5;
      const radius = (ring.trackInnerRadiusM + ring.trackOuterRadiusM) / 2;
      this.trafficVehicle.position.set(ring.center[0] + Math.cos(angle) * radius, 0, ring.center[1] + Math.sin(angle) * radius);
      this.trafficVehicle.rotation.y = -Math.PI / 2;
    } else if (this.trafficVehicle) {
      const conflict = this.conflictTraffic ?? { z: 8, startX: -10 };
      this.trafficVehicle.position.set(conflict.startX, 0, conflict.z); this.trafficVehicle.rotation.y = -Math.PI / 2;
    }
  }
  getYieldTrafficSnapshot() {
    return this.trafficVehicle ? [{ id: 'training-cross-vehicle', x: this.trafficVehicle.position.x,
      z: this.trafficVehicle.position.z, source: 'simulated-educational' }] : [];
  }
  getSignalBlinkTime() { return this.elapsedSeconds ?? 0; }
  getParkingCollisionContacts(state) {
    const footprint = this.scenario.parkingLayout?.vehicleFootprint ?? { lengthM: 2.25, widthM: 0.95 };
    const vehicle = orientedRectangle([state.x, state.z], footprint.lengthM, footprint.widthM, state.heading);
    // The low-poly curb proxy has a small contact margin so grazing the rendered edge
    // during the reverse sweep does not pin the vehicle before counter-steering.
    return [...(this.parkingObstacleBoxes ?? []), ...(this.trainingConeBoxes ?? [])].filter((obstacle) => rectanglesOverlap(vehicle,
      orientedRectangle(obstacle.center, obstacle.lengthM, obstacle.widthM, obstacle.heading ?? 0),
      obstacle.type === 'curb' ? -0.04 : -0.015))
      .map(({ id, type }) => ({ id, type }));
  }
  destroy() {
    this.trainingSigns?.dispose();
    this.resizeObserver.disconnect(); disposeCarVisuals(this.car);
    for (const parked of this.parkingObstacleCars ?? []) { parked.removeFromParent(); disposeCarVisuals(parked); }
    if (this.trafficVehicle) { this.trafficVehicle.removeFromParent(); disposeCarVisuals(this.trafficVehicle); }
    const disposedMaterials = new Set();
    this.scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        if (disposedMaterials.has(material)) continue;
        disposedMaterials.add(material);
        for (const value of Object.values(material)) if (value?.isTexture) value.dispose();
        material.dispose();
      }
    });
    this.renderer.dispose(); this.renderer.forceContextLoss(); this.renderer.domElement.remove();
  }
}
