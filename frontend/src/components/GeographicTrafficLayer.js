import * as THREE from 'three';
import { createCar, disposeCarVisuals, updateCarVisuals } from '../game/Car.js';
import { TrafficSystem } from '../simulator/traffic/TrafficSystem.js';
import { SignalController } from '../simulator/traffic/SignalController.js';
import { IntersectionController } from '../simulator/traffic/IntersectionController.js';
import { PlayerTrafficRules } from '../simulator/traffic/PlayerTrafficRules.js';
import { TrafficLight } from './TrafficLight.js';
import { GeographicPedestrianLayer } from './GeographicPedestrianLayer.js';

const TRAFFIC_STYLES = [
  { vehicleId: 'neon-starter', color: '#426b76', neon: '#8bd9df' },
  { vehicleId: 'shadow-gt', color: '#e4c136', neon: '#fff2a6', role: 'taxi-style' },
  { vehicleId: 'cyber-beast', color: '#66766a', neon: '#bdcdb9', role: 'commercial-style' },
  { vehicleId: 'phantom-rs', color: '#ddd9cd', neon: '#d5eee2' },
  { vehicleId: 'thunder-x', color: '#914e43', neon: '#f1b89f' }
];

/** Small, bounded, procedural traffic presentation backed by directed OSM loops. */
export class GeographicTrafficLayer {
  constructor({ scene, roads, buildings, sidewalks = [], pedestrianObstacles = [], graphNodes = [], routePath, routeId, signals = [], maxVehicles, quality = 'low' }) {
    this.scene = scene;
    this.system = new TrafficSystem({ roads, buildings, graphNodes, routePath, routeId, signals, maxVehicles });
    this.intersections = new IntersectionController({ routeId, graphNodes, roads, trafficSystem: this.system });
    this.signalController = new SignalController(this.intersections.getSignalIntersections());
    this.playerTrafficRules = new PlayerTrafficRules({ intersectionController: this.intersections, signalController: this.signalController });
    this.pedestrians = new GeographicPedestrianLayer({ scene, routeId, roads, sidewalks, buildings, obstacles: pedestrianObstacles, routePath,
      intersections: this.intersections.getSignalIntersections(), signalController: this.signalController, quality });
    this.system.intersectionController = this.intersections;
    this.system.signalController = this.signalController;
    this.system.pedestrianProvider = () => this.pedestrians.system.getCrossingObstacles();
    const verifiedSignals = [...signals];
    this.system.signalProvider = () => [...verifiedSignals, ...this.signalController.getTrafficSignals()];
    this.group = new THREE.Group();
    this.group.name = `visual traffic: ${routeId}`;
    this.vehicles = [];
    for (const [index, state] of this.system.vehicles.entries()) {
      const style = TRAFFIC_STYLES[index % TRAFFIC_STYLES.length];
      const car = createCar(style.vehicleId, { bodyColor: style.color, neonColor: style.neon });
      car.scale.setScalar(0.68);
      car.userData.trafficRole = state.role;
      car.userData.visualSource = 'existing vehicle generator; no traffic vehicle GLB exists';
      if (state.role === 'taxi-style') this.addTaxiRoofMarker(car);
      car.traverse((object) => { if (object.isMesh) { object.frustumCulled = true; object.castShadow = false; object.receiveShadow = true; } });
      this.group.add(car);
      this.vehicles.push({ mesh: car, state });
    }
    scene.add(this.group);
    this.trafficLights = [];
    this.setSignalModel(null);
    this.renderSnapshot();
  }

  setSignalModel(model) {
    for (const light of this.trafficLights ?? []) light.dispose();
    this.trafficLights = this.intersections.getSignalHeads().map((approach) => new TrafficLight(this.scene, approach, model));
    this.syncTrafficLights();
  }

  setPedestrianSignalModel(model) { this.pedestrians.setSignalModel(model); }

  syncTrafficLights() {
    for (const light of this.trafficLights ?? []) {
      const state = this.signalController.getState(light.approach.nodeKey, light.approach.roadId)?.state ?? 'red';
      light.setState(state);
    }
  }

  updatePlayerTrafficRules(previousState, currentState) {
    const trafficSignals = this.playerTrafficRules.update(previousState, currentState);
    return { ...trafficSignals, events: [...(trafficSignals.events ?? []), ...this.pedestrians.checkPlayerRisk(previousState, currentState)] };
  }

  getSignalOverview() {
    return this.intersections.getSignalIntersections()[0] ?? null;
  }

  getPedestrianOverview() { return this.pedestrians.getOverview(); }

  addTaxiRoofMarker(car) {
    const material = new THREE.MeshStandardMaterial({ color: 0xf4d13d, roughness: 0.55 });
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.15, 0.24), material);
    marker.position.set(0, 1.12, 0.02);
    marker.userData.visualSource = 'generic taxi-style marker; not a local fleet identification';
    car.add(marker);
  }

  update(deltaSeconds, playerState = null) {
    this.signalController.update(deltaSeconds);
    this.pedestrians.update(deltaSeconds, { traffic: this.system.getSnapshot(), player: playerState });
    this.system.update(deltaSeconds, playerState);
    this.pedestrians.system.stats.vehicleYieldEvents = this.system.stats.pedestrianYields;
    this.syncTrafficLights();
    const snapshots = this.system.getSnapshot();
    for (let index = 0; index < snapshots.length; index += 1) {
      const snapshot = snapshots[index], visual = this.vehicles[index];
      if (!visual) continue;
      visual.mesh.position.set(snapshot.x, 0, snapshot.z);
      visual.mesh.rotation.y = -snapshot.heading;
      updateCarVisuals(visual.mesh, { delta: deltaSeconds, speed: snapshot.speedMps });
    }
    return this.system.stats;
  }

  renderSnapshot() {
    for (const [index, snapshot] of this.system.getSnapshot().entries()) {
      const visual = this.vehicles[index];
      if (!visual) continue;
      visual.mesh.position.set(snapshot.x, 0, snapshot.z);
      visual.mesh.rotation.y = -snapshot.heading;
    }
  }

  dispose() {
    this.playerTrafficRules.dispose();
    this.pedestrians.dispose();
    this.system.pedestrianProvider = null;
    this.signalController.dispose();
    this.intersections.dispose();
    for (const light of this.trafficLights ?? []) light.dispose();
    this.trafficLights = [];
    this.system.dispose();
    for (const { mesh } of this.vehicles) disposeCarVisuals(mesh);
    this.vehicles.length = 0;
    this.group.removeFromParent();
    this.scene.remove(this.group);
  }
}
