import * as THREE from 'three';
import { createCar, updateCarVisuals } from '../game/Car.js';
import { clipRoadsToBounds, generateRoadNetwork } from '../simulator/roads/RoadMeshGenerator.js';
import { generateBuildings } from '../simulator/world/BuildingGenerator.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { applyRendererQuality, getQualityProfile } from '../game/QualityProfiles.js';
import { addMappedSidewalkFurniture, sampleSidewalks } from '../simulator/world/UrbanFurnitureLayer.js';
import { createProceduralCity } from '../simulator/world/UrbanCityGenerator.js';
import { GeographicTrafficLayer } from './GeographicTrafficLayer.js';
import { PerformanceDiagnostics } from '../simulator/diagnostics/PerformanceDiagnostics.js';

export class GeographicDrivingView {
  constructor(host, world, { quality = 'low' } = {}) {
    this.host = host; this.world = world; this.scene = new THREE.Scene();
    this.performancePanel = host.closest('[data-geographic-root]')?.querySelector('[data-performance-panel]') ?? null;
    this.performanceDownloadButton = this.performancePanel?.querySelector('[data-performance-download]') ?? null;
    this.onPerformanceDownload = () => this.downloadPerformanceSnapshot();
    this.performanceDownloadButton?.addEventListener('click', this.onPerformanceDownload);
    this.persistentHostChildren = [...host.childNodes];
    this.qualityProfile = getQualityProfile(quality);
    this.host.dataset.routeId = world.catalogRouteId ?? world.routeId;
    this.scene.background = new THREE.Color('#c8d5d1'); this.scene.fog = new THREE.Fog('#c8d5d1', 180, 620);
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 2600);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    this.performanceRenderer = getWebGLRendererLabel(this.renderer.getContext());
    this.lastPerformanceSnapshot = null;
    applyRendererQuality(this.renderer, quality);
    this.frameSampleStart = performance.now(); this.frameSampleCount = 0;
    this.performanceDiagnostics = new PerformanceDiagnostics();
    this.performanceDiagnosticsEnabled = false;
    this.performanceDiagnosticsDriving = false;
    this.renderer.domElement.setAttribute('aria-label', `Escenario geográfico de ${world.displayName ?? 'Yacuiba'} basado en OpenStreetMap`);
    this.renderer.domElement.dataset.geoCanvas = 'true'; host.prepend(this.renderer.domElement);
    host.captureGeoOverview = () => this.captureGeoOverview();
    host.captureRenderFrameForEvidence = () => this.captureRenderFrameForEvidence();
    host.captureTrafficOverview = () => this.captureTrafficOverview();
    host.captureSignalOverview = () => this.captureSignalOverview();
    host.capturePedestrianOverview = () => this.capturePedestrianOverview();
    host.getRenderDiagnostics = () => this.getRenderDiagnostics();
    host.restoreDrivingView = () => this.restoreDrivingView();
    host.updatePlayerTrafficRules = (previous, current) => this.updatePlayerTrafficRules(previous, current);
    host.getPlayerTrafficStatus = () => this.getPlayerTrafficStatus();
    host.resetPlayerTrafficRules = () => this.resetPlayerTrafficRules();
    host.setPlayerTrafficStatus = (status) => this.setPlayerTrafficStatus(status);
    this.scene.add(new THREE.HemisphereLight(0xf5f8f5, 0x786d58, 1.9));
    const sun = new THREE.DirectionalLight(0xfff3d7, 2.1); sun.position.set(-60, 100, 40); sun.castShadow = this.qualityProfile.shadows;
    sun.shadow.mapSize.set(this.qualityProfile.shadowMapSize, this.qualityProfile.shadowMapSize); this.scene.add(sun);
    this.routePath = world.routePath ?? world.drivingPath ?? world.prototypePath;
    const routePoints = this.routePath.coordinatesLocalXZ;
    const sceneMargin = 130;
    const routeBounds = { minX: Math.min(...routePoints.map(([x])=>x))-sceneMargin, maxX: Math.max(...routePoints.map(([x])=>x))+sceneMargin,
      minZ: Math.min(...routePoints.map(([,z])=>z))-sceneMargin, maxZ: Math.max(...routePoints.map(([,z])=>z))+sceneMargin };
    this.routeBounds = routeBounds;
    const groundWidth = Math.max(250, routeBounds.maxX - routeBounds.minX + 100);
    const groundDepth = Math.max(250, routeBounds.maxZ - routeBounds.minZ + 100);
    this.groundTexture = createGroundTexture();
    this.groundTexture.repeat.set(groundWidth / 30, groundDepth / 30);
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(groundWidth, groundDepth), new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.groundTexture, roughness: 1 }));
    this.ground.rotation.x = -Math.PI / 2; this.ground.position.set((routeBounds.minX + routeBounds.maxX) / 2, -0.12, (routeBounds.minZ + routeBounds.maxZ) / 2); this.scene.add(this.ground);
    this.scene.fog.far = Math.max(400, this.routePath.lengthM * 1.1);
    this.visibleRoads = world.roads.filter((road) => road.coordinates.some(([x,z]) => x>=routeBounds.minX && x<=routeBounds.maxX && z>=routeBounds.minZ && z<=routeBounds.maxZ));
    this.renderRoadSegments = clipRoadsToBounds(this.visibleRoads, routeBounds);
    this.asphaltTexture = createAsphaltTexture();
    this.roads = generateRoadNetwork(this.renderRoadSegments, new THREE.MeshStandardMaterial({
      color: 0xffffff, map: this.asphaltTexture, roughness: 0.95, metalness: 0
    }));
    this.roads.position.y = 0.015; this.scene.add(this.roads);
    this.roadDetails = createRoadSurfaceDetails(this.renderRoadSegments);
    this.scene.add(this.roadDetails);
    this.routeMarkings = createRouteMarkings(routePoints);
    this.scene.add(this.routeMarkings);
    const visibleSidewalks = (world.sidewalks ?? []).filter((sidewalk) => sidewalk.coordinates.some(([x, z]) =>
      x >= routeBounds.minX && x <= routeBounds.maxX && z >= routeBounds.minZ && z <= routeBounds.maxZ));
    this.sidewalks = generateRoadNetwork(visibleSidewalks,
      new THREE.MeshStandardMaterial({ color: 0xb8b5a9, roughness: 0.96 }));
    this.sidewalks.position.y = 0.038; this.scene.add(this.sidewalks);
    this.furniture = addMappedSidewalkFurniture({ scene: this.scene, sidewalks: visibleSidewalks, quality: this.qualityProfile.decorationDensity,
      onReady: (group) => { if (this.host?.isConnected) this.host.dataset.urbanFurnitureCount = String(group.children.length); } });
    this.host.dataset.sidewalkCount = String((world.sidewalks ?? []).length);
    this.host.dataset.renderSidewalkCount = String(visibleSidewalks.length);
    this.host.dataset.landmarkCount = String((world.landmarks ?? []).length);
    this.landmarks = new THREE.Group();
    for (const landmark of world.landmarks ?? []) {
      const ring = landmark.coordinatesLocalXZ;
      if (!Array.isArray(ring) || ring.length < 4 || ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1]) continue;
      const shape = new THREE.Shape();
      ring.forEach(([x, z], index) => index === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z));
      shape.closePath();
      const surface = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({
        color: landmark.kind === 'traffic-island' ? 0x788362 : 0x73906d, roughness: 0.98, side: THREE.DoubleSide
      }));
      surface.geometry.rotateX(-Math.PI / 2); surface.position.y = -0.035;
      surface.userData = { osmId: landmark.osmId, name: landmark.name, source: 'OpenStreetMap', kind: landmark.kind };
      this.landmarks.add(surface);
      const outlinePoints = ring.slice(0, -1).map(([x, z]) => new THREE.Vector3(x, 0.035, z));
      const outlineGeometry = new THREE.BufferGeometry().setFromPoints(outlinePoints);
      const outline = new THREE.LineLoop(outlineGeometry, new THREE.LineBasicMaterial({ color: 0x686c5a }));
      outline.userData = { osmId: landmark.osmId, role: 'mapped-boundary' };
      this.landmarks.add(outline);
    }
    this.scene.add(this.landmarks);
    this.visibleBuildings = world.buildings.filter(({ footprint }) => {
      const xs=footprint.map(([x])=>x), zs=footprint.map(([,z])=>z);
      return Math.max(...xs)>=routeBounds.minX && Math.min(...xs)<=routeBounds.maxX && Math.max(...zs)>=routeBounds.minZ && Math.min(...zs)<=routeBounds.maxZ;
    });
    this.buildings = generateBuildings(this.visibleBuildings); this.scene.add(this.buildings);
    this.city = createProceduralCity({
      roads: this.visibleRoads,
      buildings: this.visibleBuildings,
      routeBounds,
      routePath: routePoints,
      routeId: world.catalogRouteId ?? world.routeId,
      density: this.qualityProfile.decorationDensity,
      sidewalks: visibleSidewalks
    });
    this.scene.add(this.city);
    this.pedestrianObstacles = createPedestrianObstacles({ places: world.places ?? [], lots: this.city.userData.lots ?? [],
      roads: this.visibleRoads, sidewalks: visibleSidewalks, density: this.qualityProfile.decorationDensity });
    this.host.dataset.proceduralParcelCount = String(this.city.userData.parcelCount ?? 0);
    this.host.dataset.proceduralShopCount = String(this.city.userData.shopCount ?? 0);
    this.host.dataset.proceduralParkedVehicles = String(this.city.userData.parkedVehicleCount ?? 0);
    this.host.dataset.proceduralLightCount = String(this.city.userData.lightCount ?? 0);
    this.host.dataset.proceduralLodCellCount = String(this.city.userData.lodCellCount ?? 0);
    this.host.dataset.proceduralCitySource = 'visual-approximation';
    let cityMeshCount = 0;
    this.city.traverse((object) => { if (object.isInstancedMesh) cityMeshCount += 1; });
    this.host.dataset.proceduralCityMeshes = String(cityMeshCount);
    this.car = createCar('neon-starter', { bodyColor: '#536e72', neonColor: '#d9e5e0' }); this.scene.add(this.car);
    const trafficSignals = (world.places ?? []).filter((place) => place.rawTags?.highway === 'traffic_signals' && place.coordinate?.length === 2)
      .map((place) => ({ osmId: place.osmId, coordinate: place.coordinate, state: place.trafficState ?? null }));
    this.traffic = new GeographicTrafficLayer({ scene: this.scene, roads: this.visibleRoads, buildings: this.visibleBuildings,
      sidewalks: visibleSidewalks, pedestrianObstacles: this.pedestrianObstacles, graphNodes: world.graph?.nodes ?? [], routePath: routePoints,
      routeId: world.catalogRouteId ?? world.routeId, signals: trafficSignals, quality });
    this.host.dataset.trafficVehicleCount = String(this.traffic.system.vehicles.length);
    this.host.dataset.trafficVehicleLimit = String(this.traffic.system.config.maxVehicles);
    this.host.dataset.trafficCycleCount = String(this.traffic.system.cycles.length);
    this.host.dataset.trafficSignalCount = String(trafficSignals.length);
    this.host.dataset.simulatedTrafficSignalSource = 'simulated-educational';
    this.host.dataset.simulatedTrafficSignalCount = String(this.traffic.intersections.getSignalIntersections().length);
    this.host.dataset.simulatedTrafficSignalNodeIds = this.traffic.intersections.getSignalIntersections().map(({ osmNodeId }) => osmNodeId).join(',');
    this.host.dataset.simulatedTrafficLightHeadCount = String(this.traffic.intersections.getSignalHeads().length);
    this.host.dataset.pedestrianSource = 'simulated-educational';
    this.host.dataset.pedestrianCount = String(this.traffic.pedestrians.getStats().pedestrianCount);
    this.host.dataset.pedestrianWalkRouteCount = String(this.traffic.pedestrians.getStats().walkRouteCount);
    this.host.dataset.pedestrianCrosswalkCount = String(this.traffic.pedestrians.getStats().crossingCount);
    this.host.dataset.pedestrianOsmWalkRouteCount = String(this.traffic.pedestrians.system.walkRoutes.filter(({ source }) => source === 'osm-sidewalk').length);
    this.host.dataset.pedestrianSimulatedWalkRouteCount = String(this.traffic.pedestrians.system.walkRoutes.filter(({ source }) => source !== 'osm-sidewalk').length);
    this.host.dataset.pedestrianModel = 'procedural-instanced-humanoid';
    this.host.dataset.pedestrianSignalModel = 'procedural-fallback';
    this.host.dataset.pedestrianObstacleCount = String(this.pedestrianObstacles.length);
    this.host.dataset.trafficApproximation = 'procedural-osm-network';
    this.mapCanvas = host.querySelector('[data-geographic-minimap]');
    this.mapContext = this.mapCanvas?.getContext('2d');
    this.minimapMode = 'follow';
    this.minimapModeButton = host.querySelector('[data-minimap-action="mode"]');
    this.minimapExpandButton = host.querySelector('[data-minimap-action="expand"]');
    this.setMinimapMode(this.minimapMode);
    this.setMinimapExpanded(false);
    this.host.dataset.assetLoaded = 'false';
    this.treeAssetSource = null;
    new GLTFLoader().load('/models/tree.glb', ({ scene }) => {
      if (!this.host?.isConnected) { disposeAsset(scene); return; }
      this.treeAssetSource = scene;
      const mappedTrees = (world.places ?? []).filter((place) => place.rawTags?.natural === 'tree'
        && place.coordinate?.length === 2
        && place.coordinate[0] >= routeBounds.minX && place.coordinate[0] <= routeBounds.maxX
        && place.coordinate[1] >= routeBounds.minZ && place.coordinate[1] <= routeBounds.maxZ);
      for (const place of mappedTrees) {
        const tree = scene.clone(true);
        tree.position.set(place.coordinate[0], 1.2, place.coordinate[1]);
        tree.scale.setScalar(0.8);
        tree.userData = { osmId: place.osmId, source: 'OpenStreetMap natural=tree', model: 'procedural tree GLB' };
        this.scene.add(tree);
      }
      this.proceduralTrees = createRoadsideTreeInstances(scene, this.visibleRoads, routeBounds, world.buildings, this.qualityProfile.decorationDensity, routePoints);
      this.scene.add(this.proceduralTrees);
      this.host.dataset.proceduralTreeCount = String(this.proceduralTrees.userData.instanceCount ?? 0);
      this.host.dataset.mappedTreeCount = String(mappedTrees.length);
      let meshCount=0, materialCount=0;
      scene.traverse((object)=>{ if(object.isMesh){ meshCount+=1; materialCount+=(Array.isArray(object.material)?object.material:[object.material]).filter(Boolean).length; } });
      this.host.dataset.assetMeshCount=String(meshCount); this.host.dataset.assetMaterialCount=String(materialCount);
      this.host.dataset.assetLoaded='true';
    }, undefined, (error) => { if (this.host?.isConnected) this.host.dataset.assetError='true'; console.error('No se pudo cargar el modelo GLB procedural:',error); });
    new GLTFLoader().load('/models/traffic_signal.glb', ({ scene }) => {
      if (!this.host?.isConnected) { disposeAsset(scene); return; }
      this.signalAssetSource = scene;
      this.traffic.setSignalModel(scene);
      this.host.dataset.simulatedTrafficLightModel = 'traffic_signal.glb';
    }, undefined, (error) => {
      if (!this.host?.isConnected) return;
      this.host.dataset.simulatedTrafficLightModel = 'procedural-fallback';
      this.host.dataset.simulatedTrafficLightError = String(error?.message ?? 'load failed');
    });
    new GLTFLoader().load('/models/pedestrian_signal.glb', ({ scene }) => {
      if (!this.host?.isConnected) { disposeAsset(scene); return; }
      this.pedestrianSignalAssetSource = scene;
      this.traffic.setPedestrianSignalModel(scene);
      this.host.dataset.pedestrianSignalModel = 'pedestrian_signal.glb';
    }, undefined, () => { if (this.host?.isConnected) this.host.dataset.pedestrianSignalModel = 'procedural-fallback'; });
    this.resizeObserver = new ResizeObserver(() => this.resize()); this.resizeObserver.observe(host); this.resize();
    this.drawMinimap({ x: routePoints[0][0], z: routePoints[0][1], heading: 0 });
    this.lastAnimationTime = 0; this.lastContinuousRenderTime = 0; this.overviewMode = false;
    this.elapsedSeconds = 0;
    this.trafficAnimationFrame = requestAnimationFrame(this.animateTraffic);
  }
  animateTraffic = (now) => {
    if (!this.host?.isConnected) return;
    const delta = this.lastAnimationTime ? Math.min(0.1, (now - this.lastAnimationTime) / 1000) : 0;
    this.lastAnimationTime = now;
    if (delta > 0) this.traffic?.update(delta, this.lastState);
    if (this.traffic) {
      this.host.dataset.trafficMovedMeters = this.traffic.system.stats.movedMeters.toFixed(2);
      this.host.dataset.trafficBrakingEvents = String(this.traffic.system.stats.brakingEvents);
      this.host.dataset.trafficIntersectionYields = String(this.traffic.system.stats.intersectionYields);
      this.host.dataset.trafficSignalStops = String(this.traffic.system.stats.signalStops);
      this.host.dataset.trafficBlockedRecoveries = String(this.traffic.system.stats.blockedRecoveries);
      this.host.dataset.trafficPedestrianYields = String(this.traffic.system.stats.pedestrianYields);
      const pedestrianStats = this.traffic.pedestrians.getStats();
      this.host.dataset.pedestrianMovedMeters = pedestrianStats.movedMeters.toFixed(2);
      this.host.dataset.pedestrianCrossingStarts = String(pedestrianStats.crossingStarts);
      this.host.dataset.pedestrianCrossingWaits = String(pedestrianStats.crossingWaits);
      this.host.dataset.pedestrianActiveCrossings = String(pedestrianStats.activeCrossings);
      this.host.dataset.pedestrianPlayerRiskEvents = String(pedestrianStats.playerRiskEvents);
      this.host.dataset.pedestrianVehicleYields = String(pedestrianStats.vehicleYieldEvents);
    }
    if (this.lastState && now - this.lastContinuousRenderTime >= 80) {
      this.lastContinuousRenderTime = now;
      if (this.overviewMode) this.renderer.render(this.scene, this.camera);
      else this.render(this.lastState);
    }
    this.trafficAnimationFrame = requestAnimationFrame(this.animateTraffic);
  };
  updatePlayerTrafficRules(previous, current) {
    return this.traffic?.updatePlayerTrafficRules(previous, current) ?? { status: null, events: [] };
  }
  getPlayerTrafficStatus() { return this.traffic?.playerTrafficRules.getStatus() ?? { visible: false }; }
  resetPlayerTrafficRules() { this.traffic?.playerTrafficRules.reset(); }
  setPlayerTrafficStatus(status) {
    this.host.dataset.playerSignalViolations = String(status?.violationCount ?? 0);
    // Keep renderer diagnostics distinct from the HUD's [data-player-signal-state]
    // node. Reusing that data attribute on the host makes updateHud() select the
    // whole .urban-world element and replace its canvas and overlays via textContent.
    this.host.dataset.viewPlayerSignalState = status?.state ?? 'none';
  }
  setPerformanceDiagnosticsEnabled(enabled) {
    this.performanceDiagnosticsEnabled = Boolean(enabled);
    this.performanceDiagnostics.reset();
    const panel = this.performancePanel;
    if (panel) panel.hidden = !this.performanceDiagnosticsEnabled;
  }
  setPerformanceDiagnosticsDriving(driving) {
    this.performanceDiagnosticsDriving = Boolean(driving);
    this.performanceDiagnostics.reset();
    if (!this.performanceDiagnosticsDriving && this.performancePanel) this.performancePanel.dataset.sampling = 'paused';
  }
  downloadPerformanceSnapshot() {
    if (!this.lastPerformanceSnapshot) return;
    const payload = {
      capturedAt: new Date().toISOString(), routeId: this.world.catalogRouteId ?? this.world.routeId,
      renderer: this.performanceRenderer, userAgent: navigator.userAgent, metrics: this.lastPerformanceSnapshot
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url; link.download = `neon-rush-performance-${payload.routeId}-${Date.now()}.json`;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  resize() { const w = this.host.clientWidth || innerWidth, h = this.host.clientHeight || innerHeight; this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.renderer.setSize(w, h, false); }
  ensureHostMounted() {
    if (!this.host.isConnected) return;
    for (const child of this.persistentHostChildren) if (child.parentNode !== this.host) this.host.append(child);
    if (this.renderer.domElement.parentElement !== this.host) this.host.prepend(this.renderer.domElement);
  }
  captureGeoOverview() {
    this.ensureHostMounted();
    const bounds = this.routeBounds;
    const centerX = (bounds.minX + bounds.maxX) / 2, centerZ = (bounds.minZ + bounds.maxZ) / 2;
    const spanX = bounds.maxX - bounds.minX, spanZ = bounds.maxZ - bounds.minZ;
    const altitude = Math.max(spanX, spanZ) * 0.82;
    this.overviewPreviousFogFar = this.scene.fog?.far;
    if (this.scene.fog) this.scene.fog.far = Math.max(900, Math.max(spanX, spanZ) * 2.4);
    this.camera.position.set(centerX, altitude, centerZ + spanZ * 0.72);
    this.camera.lookAt(centerX, 0, centerZ);
    this.city?.userData.updateLOD?.(this.camera);
    this.traffic?.pedestrians.updateLOD(this.camera);
    this.overviewMode = true;
    this.renderer.render(this.scene, this.camera);
    return { centerX, centerZ, altitude, source: 'live Three.js geographic scene' };
  }
  getRenderDiagnostics() {
    let visibleObjects = 0;
    this.scene.traverse((object) => { if (object.visible && (object.isMesh || object.isLine || object.isPoints)) visibleObjects += 1; });
    const rect = this.renderer.domElement.getBoundingClientRect();
    const hostRect = this.host.getBoundingClientRect();
    const sceneHost = this.host.closest('.edu-drive__scene');
    const sceneRect = sceneHost?.getBoundingClientRect();
    const width = this.renderer.domElement.width, height = this.renderer.domElement.height;
    const pixels = this.readScenePixels(width, height);
    const sampledColors = new Set(), sampleGrid = 8;
    for (let row = 0; row < sampleGrid; row += 1) for (let column = 0; column < sampleGrid; column += 1) {
      const x = Math.min(width - 1, Math.floor((column + 0.5) * width / sampleGrid));
      const y = Math.min(height - 1, Math.floor((row + 0.5) * height / sampleGrid));
      const index = (y * width + x) * 4;
      sampledColors.add(`${pixels[index]},${pixels[index + 1]},${pixels[index + 2]},${pixels[index + 3]}`);
    }
    return { renderer: this.performanceRenderer, contextLost: this.renderer.getContext().isContextLost(),
      canvas: { width: this.renderer.domElement.width, height: this.renderer.domElement.height,
        cssWidth: rect.width, cssHeight: rect.height }, sceneChildren: this.scene.children.length, visibleObjects,
      layout: { connected: this.renderer.domElement.isConnected, hostConnected: this.host.isConnected,
        hostWidth: hostRect.width, hostHeight: hostRect.height, sceneWidth: sceneRect?.width ?? null,
        sceneHeight: sceneRect?.height ?? null, hostDisplay: getComputedStyle(this.host).display,
        sceneDisplay: sceneHost ? getComputedStyle(sceneHost).display : null },
      camera: { x: this.camera.position.x, y: this.camera.position.y, z: this.camera.position.z,
        near: this.camera.near, far: this.camera.far }, render: { calls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles, points: this.renderer.info.render.points },
      framebuffer: { sampledPixels: sampleGrid * sampleGrid, distinctSampledColors: sampledColors.size,
        sampledColorValues: [...sampledColors] },
      fogFar: this.scene.fog?.far ?? null };
  }
  captureRenderFrameForEvidence() {
    this.ensureHostMounted();
    const width = this.renderer.domElement.width, height = this.renderer.domElement.height;
    const pixels = this.readScenePixels(width, height);
    const topDown = new Uint8ClampedArray(pixels.length), rowBytes = width * 4;
    for (let row = 0; row < height; row += 1) topDown.set(pixels.subarray((height - row - 1) * rowBytes, (height - row) * rowBytes), row * rowBytes);
    const buffer = document.createElement('canvas'); buffer.width = width; buffer.height = height;
    buffer.getContext('2d').putImageData(new ImageData(topDown, width, height), 0, 0);
    const pngDataUrl = buffer.toDataURL('image/png');
    const samples = new Set();
    for (let index = 0; index < pixels.length; index += 4 * 997) samples.add(`${pixels[index]},${pixels[index + 1]},${pixels[index + 2]}`);
    return { width, height, readbackColors: samples.size, pngDataUrl,
      source: 'lectura del framebuffer WebGL de la escena viva' };
  }
  readScenePixels(width, height) {
    if (width < 1 || height < 1 || this.renderer.getContext().isContextLost()) return new Uint8Array();
    const target = new THREE.WebGLRenderTarget(width, height, {
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: true,
      stencilBuffer: false
    });
    target.texture.colorSpace = this.renderer.outputColorSpace;
    const previousTarget = this.renderer.getRenderTarget();
    const pixels = new Uint8Array(width * height * 4);
    try {
      this.renderer.setRenderTarget(target);
      this.renderer.render(this.scene, this.camera);
      this.renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
    } finally {
      this.renderer.setRenderTarget(previousTarget);
      target.dispose();
      if (!this.renderer.getContext().isContextLost()) this.renderer.render(this.scene, this.camera);
    }
    return pixels;
  }
  captureTrafficOverview() {
    this.ensureHostMounted();
    const cars = this.traffic?.system.getSnapshot() ?? [];
    if (!cars.length) return { vehicleCount: 0, source: 'live Three.js geographic scene' };
    const medoid = cars.reduce((best, candidate) => {
      const totalDistance = cars.reduce((sum, other) => sum + Math.hypot(candidate.x - other.x, candidate.z - other.z), 0);
      return !best || totalDistance < best.totalDistance ? { car: candidate, totalDistance } : best;
    }, null).car;
    const cluster = cars.filter((car) => Math.hypot(car.x - medoid.x, car.z - medoid.z) <= 85);
    const center = cluster.reduce((sum, car) => [sum[0] + car.x / cluster.length, sum[1] + car.z / cluster.length], [0, 0]);
    const heading = cluster.reduce((sum, car) => [sum[0] + car.dx, sum[1] + car.dz], [0, 0]);
    const headingLength = Math.max(1e-6, Math.hypot(...heading));
    const side = [heading[1] / headingLength, -heading[0] / headingLength];
    const distance = Math.max(22, cluster.length * 7);
    this.overviewPreviousFogFar = this.scene.fog?.far;
    if (this.scene.fog) this.scene.fog.far = Math.max(this.scene.fog.far, distance * 5);
    this.camera.position.set(center[0] + side[0] * distance, 11, center[1] + side[1] * distance);
    this.camera.lookAt(center[0], 0.8, center[1]);
    this.city?.userData.updateLOD?.(this.camera);
    this.overviewMode = true;
    this.renderer.render(this.scene, this.camera);
    return { centerX: center[0], centerZ: center[1], vehicleCount: cluster.length, source: 'live Three.js autonomous traffic' };
  }
  captureSignalOverview() {
    this.ensureHostMounted();
    const intersection = this.traffic?.getSignalOverview();
    if (!intersection) return { source: 'simulated-educational', available: false };
    const approaches = intersection.approaches;
    const center = approaches.reduce((sum, approach) => [sum[0] + approach.position[0] / approaches.length, sum[1] + approach.position[1] / approaches.length], [0, 0]);
    const heading = approaches.reduce((sum, approach) => [sum[0] + approach.direction[0], sum[1] + approach.direction[1]], [0, 0]);
    const length = Math.max(1e-6, Math.hypot(...heading));
    const forward = [heading[0] / length, heading[1] / length];
    const side = [-forward[1], forward[0]];
    const distance = 14;
    this.overviewPreviousFogFar = this.scene.fog?.far;
    if (this.scene.fog) this.scene.fog.far = Math.max(this.scene.fog.far, 180);
    this.camera.position.set(center[0] - forward[0] * distance + side[0] * 5, 5.6, center[1] - forward[1] * distance + side[1] * 5);
    this.camera.lookAt(center[0], 2, center[1]);
    this.city?.userData.updateLOD?.(this.camera);
    this.overviewMode = true;
    this.renderer.render(this.scene, this.camera);
    return { available: true, intersectionId: intersection.id, osmNodeId: intersection.osmNodeId,
      source: 'simulated-educational', vehicleCount: this.traffic.system.vehicles.length };
  }
  capturePedestrianOverview() {
    this.ensureHostMounted();
    const overview = this.traffic?.getPedestrianOverview();
    if (!overview?.available) return overview ?? { available: false, source: 'simulated-educational' };
    const [x, z] = overview.center;
    this.overviewPreviousFogFar = this.scene.fog?.far;
    if (this.scene.fog) this.scene.fog.far = Math.max(this.scene.fog.far, 180);
    this.camera.position.set(x + 10, 4.1, z + 10);
    this.camera.lookAt(x, 1.1, z);
    this.traffic.pedestrians.updateLOD(this.camera);
    this.city?.userData.updateLOD?.(this.camera);
    this.overviewMode = true;
    this.renderer.render(this.scene, this.camera);
    return overview;
  }
  restoreDrivingView() {
    this.ensureHostMounted();
    if (this.scene.fog && Number.isFinite(this.overviewPreviousFogFar)) this.scene.fog.far = this.overviewPreviousFogFar;
    this.overviewPreviousFogFar = null;
    this.overviewMode = false;
    if (this.lastState) this.render(this.lastState);
  }
  setMinimapMode(mode) {
    if (!['follow', 'overview'].includes(mode)) return;
    this.minimapMode = mode;
    this.host.dataset.minimapMode = mode;
    if (this.minimapModeButton) {
      this.minimapModeButton.textContent = mode === 'follow' ? 'Vista general' : 'Seguir vehículo';
      this.minimapModeButton.setAttribute('aria-label', mode === 'follow' ? 'Cambiar a vista general' : 'Seguir vehículo en el minimapa');
      this.minimapModeButton.setAttribute('aria-pressed', String(mode === 'follow'));
    }
    if (this.lastState) this.drawMinimap(this.lastState);
  }
  toggleMinimapMode() { this.setMinimapMode(this.minimapMode === 'follow' ? 'overview' : 'follow'); }
  setMinimapExpanded(expanded) {
    this.host.dataset.minimapExpanded = String(Boolean(expanded));
    if (this.minimapExpandButton) {
      this.minimapExpandButton.textContent = expanded ? 'Reducir mapa' : 'Ampliar mapa';
      this.minimapExpandButton.setAttribute('aria-label', expanded ? 'Reducir minimapa' : 'Ampliar minimapa');
      this.minimapExpandButton.setAttribute('aria-pressed', String(Boolean(expanded)));
    }
    if (this.lastState) this.drawMinimap(this.lastState);
  }
  toggleMinimapExpanded() { this.setMinimapExpanded(this.host.dataset.minimapExpanded !== 'true'); }
  drawMinimap(state) {
    if (!this.mapContext) return;
    const c = this.mapContext, canvas = this.mapCanvas;
    const rect = canvas.getBoundingClientRect();
    const pixelScale = canvas.width / Math.max(1, rect.width);
    const w = rect.width, h = rect.height;
    c.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);
    c.clearRect(0, 0, w, h); c.fillStyle = '#e7e4d7'; c.fillRect(0, 0, w, h);
    const routePoints = this.routePath.coordinatesLocalXZ;
    const xs = routePoints.map(([x]) => x), zs = routePoints.map(([, z]) => z);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
    const padding = this.host.dataset.minimapExpanded === 'true' ? 28 : 18;
    const routeWidth = Math.max(1, maxX - minX), routeHeight = Math.max(1, maxZ - minZ);
    const scale = this.minimapMode === 'follow'
      ? Math.min((w - padding * 2) / 100, (h - padding * 2) / 100)
      : Math.min((w - padding * 2) / routeWidth, (h - padding * 2) / routeHeight);
    const drawX = (x) => this.minimapMode === 'follow' ? w / 2 + (x - state.x) * scale
      : (w - routeWidth * scale) / 2 + (x - minX) * scale;
    const drawY = (z) => this.minimapMode === 'follow' ? h / 2 + (z - state.z) * scale
      : (h - routeHeight * scale) / 2 + (z - minZ) * scale;
    this.host.dataset.minimapPlayerX = Number(state.x).toFixed(2);
    this.host.dataset.minimapPlayerZ = Number(state.z).toFixed(2);
    this.host.dataset.minimapCenterX = (this.minimapMode === 'follow' ? state.x : (minX + maxX) / 2).toFixed(2);
    this.host.dataset.minimapCenterZ = (this.minimapMode === 'follow' ? state.z : (minZ + maxZ) / 2).toFixed(2);
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#a3a49d'; c.lineWidth = this.host.dataset.minimapExpanded === 'true' ? 7 : 5;
    for (const road of this.world.roads) {
      c.beginPath(); road.coordinates.forEach(([x,z],i) => i ? c.lineTo(drawX(x), drawY(z)) : c.moveTo(drawX(x), drawY(z))); c.stroke();
    }
    c.strokeStyle = '#d08a20'; c.lineWidth = this.host.dataset.minimapExpanded === 'true' ? 5 : 3; c.beginPath();
    routePoints.forEach(([x,z],i) => i ? c.lineTo(drawX(x), drawY(z)) : c.moveTo(drawX(x), drawY(z))); c.stroke();
    const [sx,sz] = routePoints[0], [dx,dz] = routePoints.at(-1);
    const markerRadius = this.host.dataset.minimapExpanded === 'true' ? 7 : 5;
    c.fillStyle = '#27714f'; c.beginPath(); c.arc(drawX(sx), drawY(sz), markerRadius, 0, Math.PI*2); c.fill();
    c.fillStyle = '#bd4e3f'; c.beginPath(); c.arc(drawX(dx), drawY(dz), markerRadius, 0, Math.PI*2); c.fill();
    for (const signal of this.traffic?.intersections.getSignalIntersections() ?? []) {
      const [x, z] = signal.position;
      c.fillStyle = '#8d5bc2'; c.beginPath(); c.arc(drawX(x), drawY(z), markerRadius * 0.75, 0, Math.PI * 2); c.fill();
    }
    c.save(); c.translate(drawX(state.x), drawY(state.z)); c.rotate(state.heading);
    c.fillStyle='#173d72'; c.strokeStyle='#fff'; c.lineWidth=1.4; c.beginPath(); c.moveTo(0,-9); c.lineTo(6,7); c.lineTo(0,4); c.lineTo(-6,7); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  render(state) {
    this.ensureHostMounted();
    this.lastState = { ...state };
    this.host.dataset.camera = state.camera; this.host.dataset.vehicleX = String(state.x); this.host.dataset.vehicleZ = String(state.z); this.host.dataset.vehicleHeading = String(state.heading);
    this.host.dataset.collision = String(Boolean(state.collision));
    // The vehicle mesh points along local -Z; physics heading points along +X/-Z.
    this.car.position.set(state.x, 0, state.z); this.car.rotation.y = -state.heading;
    updateCarVisuals(this.car, { delta: 1 / 30, speed: state.speedMps, steering: state.steering,
      braking: Boolean(state.braking), signal: state.signal, hazards: state.hazards, signalBlinkTime: this.elapsedSeconds });
    this.host.dataset.vehicleModelYaw = String(this.car.rotation.y);
    if (!this.overviewMode) {
      if (state.camera === 'first-person') { this.camera.position.set(state.x, 2.15, state.z + 0.65); this.camera.lookAt(state.x + Math.sin(state.heading)*12, 1.5, state.z - Math.cos(state.heading)*12); }
      else { this.camera.position.set(state.x - Math.sin(state.heading)*7, 4.35, state.z + Math.cos(state.heading)*7); this.camera.lookAt(state.x + Math.sin(state.heading)*2.5, 0.9, state.z - Math.cos(state.heading)*2.5); }
    }
    this.city?.userData.updateLOD?.(this.camera);
    this.traffic?.pedestrians.updateLOD(this.camera);
    this.renderer.render(this.scene, this.camera); this.drawMinimap(state);
    this.lastContinuousRenderTime = performance.now();
    this.frameSampleCount += 1;
    const stats = this.renderer.info;
    if (this.performanceDiagnosticsEnabled && this.performanceDiagnosticsDriving) {
      const metrics = this.performanceDiagnostics.sample(performance.now(), {
        drawCalls: stats.render.calls,
        triangles: stats.render.triangles,
        traffic: this.traffic?.system.vehicles.length ?? 0,
        pedestrians: this.traffic?.pedestrians.getStats().pedestrianCount ?? 0,
        profile: this.qualityProfile.label,
        renderer: this.performanceRenderer.label
      });
      this.lastPerformanceSnapshot = metrics;
      const panel = this.performancePanel;
      if (panel) {
        for (const [key, value] of Object.entries(metrics)) {
          const output = panel.querySelector(`[data-performance-${key.toLowerCase()}]`);
          if (output) output.textContent = String(value);
        }
        panel.dataset.sampling = 'active';
      }
    } else {
      const panel = this.performancePanel;
      if (panel) panel.dataset.sampling = 'paused';
    }
    this.host.dataset.drawCalls = String(stats.render.calls); this.host.dataset.triangles = String(stats.render.triangles);
    this.host.dataset.geometries = String(stats.memory.geometries); this.host.dataset.textures = String(stats.memory.textures);
    this.host.dataset.mapBytes = String(this.world.payloadBytes ?? 0);
    this.host.dataset.roadCount = String(this.world.roads.length); this.host.dataset.renderRoadCount = String(this.visibleRoads.length); this.host.dataset.renderRoadSegmentCount = String(this.renderRoadSegments.length); this.host.dataset.buildingCount = String(this.world.buildings.length); this.host.dataset.renderBuildingCount = String(this.visibleBuildings.length);
    const elapsed = performance.now() - this.frameSampleStart;
    if (elapsed >= 2000) { this.host.dataset.sampledFps = String(Math.round(this.frameSampleCount * 1000 / elapsed)); this.frameSampleCount = 0; this.frameSampleStart = performance.now(); }
  }
  updateSimulation(deltaSeconds = 0) { this.elapsedSeconds += Math.max(0, Math.min(0.1, Number(deltaSeconds) || 0)); }
  getSignalBlinkTime() { return this.elapsedSeconds; }
  getAudioTrafficSnapshot() { return this.traffic?.system.getSnapshot() ?? []; }
  isRecoveryPositionClear(position) {
    const cars = this.traffic?.system.getSnapshot() ?? [];
    if (cars.some((car) => Math.hypot(car.x - position.x, car.z - position.z) < 5.5)) return false;
    const pedestrians = this.traffic?.pedestrians.system.getSnapshots() ?? [];
    return !pedestrians.some((pedestrian) => Math.hypot(pedestrian.x - position.x, pedestrian.z - position.z) < 3.5);
  }
  resetSimulation() { this.elapsedSeconds = 0; this.traffic?.resetSimulation?.(); }
  destroy() {
    this.performanceDownloadButton?.removeEventListener('click', this.onPerformanceDownload);
    delete this.host.captureGeoOverview;
    delete this.host.captureRenderFrameForEvidence;
    delete this.host.captureTrafficOverview;
    delete this.host.captureSignalOverview;
    delete this.host.capturePedestrianOverview;
    delete this.host.restoreDrivingView;
    delete this.host.getRenderDiagnostics;
    delete this.host.updatePlayerTrafficRules;
    delete this.host.getPlayerTrafficStatus;
    delete this.host.resetPlayerTrafficRules;
    delete this.host.setPlayerTrafficStatus;
    cancelAnimationFrame(this.trafficAnimationFrame);
    this.traffic?.dispose();
    this.furniture?.userData.cancelPendingLoads?.();
    this.resizeObserver.disconnect();
    const geometries = new Set(), materials = new Set(), textures = new Set();
    for (const root of [this.treeAssetSource, this.signalAssetSource, this.pedestrianSignalAssetSource, this.scene]) root?.traverse((object) => {
      if (object.geometry) geometries.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        if (!material) continue;
        materials.add(material);
        for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    this.renderer.dispose(); this.renderer.forceContextLoss(); this.renderer.domElement.remove();
  }
}

function disposeAsset(root) { root.traverse((object) => { if (object.geometry) object.geometry.dispose(); if (object.material) for (const m of Array.isArray(object.material) ? object.material : [object.material]) m.dispose(); }); }

function createAsphaltTexture() {
  const size = 64, pixels = new Uint8Array(size * size * 4);
  let seed = 0x4f534d;
  for (let index = 0; index < size * size; index += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const grain = 57 + ((seed >>> 24) % 22);
    const offset = index * 4;
    pixels[offset] = grain;
    pixels[offset + 1] = grain + 1;
    pixels[offset + 2] = grain + 2;
    pixels[offset + 3] = 255;
  }
  const texture = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = true; texture.needsUpdate = true;
  return texture;
}

function createGroundTexture() {
  const size = 64, pixels = new Uint8Array(size * size * 4);
  let seed = 0x59414355;
  for (let index = 0; index < size * size; index += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const grain = (seed >>> 24) % 26;
    const offset = index * 4;
    pixels[offset] = 119 + grain;
    pixels[offset + 1] = 126 + grain;
    pixels[offset + 2] = 91 + Math.floor(grain * 0.6);
    pixels[offset + 3] = 255;
  }
  const texture = new THREE.DataTexture(pixels, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = true; texture.needsUpdate = true;
  return texture;
}

function createRouteMarkings(points) {
  const positions = [], indices = [];
  let index = 0;
  const dashLength = 3.2, gapLength = 4.8, width = 0.11;
  for (let segment = 0; segment < points.length - 1; segment += 1) {
    const [ax, az] = points[segment], [bx, bz] = points[segment + 1];
    const dx = bx - ax, dz = bz - az, length = Math.hypot(dx, dz);
    if (length < 0.01) continue;
    const nx = -dz / length * width / 2, nz = dx / length * width / 2;
    for (let offset = 0; offset < length; offset += dashLength + gapLength) {
      const end = Math.min(length, offset + dashLength);
      if (end - offset < 0.5) continue;
      const sx = ax + dx * offset / length, sz = az + dz * offset / length;
      const ex = ax + dx * end / length, ez = az + dz * end / length;
      positions.push(sx + nx, 0.055, sz + nz, sx - nx, 0.055, sz - nz, ex + nx, 0.055, ez + nz, ex - nx, 0.055, ez - nz);
      indices.push(index, index + 2, index + 1, index + 1, index + 2, index + 3);
      index += 4;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setIndex(indices); geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xd8bd69, roughness: 0.85, side: THREE.DoubleSide }));
  mesh.userData = { role: 'route-center-dash', source: 'visual guidance approximation; not OSM road marking data' };
  return mesh;
}

/** Render-only lane edge accents and zebra bars at shared OSM junction nodes. */
function createRoadSurfaceDetails(roads) {
  const positions = [], indices = [];
  let vertex = 0;
  const quad = (a, b, c, d, y = 0.054) => {
    positions.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1], d[0], y, d[1]);
    indices.push(vertex, vertex + 1, vertex + 2, vertex, vertex + 2, vertex + 3);
    vertex += 4;
  };
  const nodeWays = new Map();
  const nodeKey = (point) => `${Math.round(point[0] * 10)}:${Math.round(point[1] * 10)}`;
  for (const road of roads) {
    const half = Math.max(1.6, (road.widthM ?? 5) / 2 - 0.32);
    for (let i = 0; i < road.coordinates.length - 1; i += 1) {
      const a = road.coordinates[i], b = road.coordinates[i + 1];
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      if (length < 4) continue;
      const nx = -dz / length, nz = dx / length;
      // Broken edge paint leaves open junction mouths and avoids a bright highway stripe.
      const dash = road.highway === 'residential' || road.highway === 'living_street' ? 7 : 11;
      const gap = dash * 1.8;
      for (let offset = 5; offset < length - 5; offset += dash + gap) {
        const end = Math.min(length - 4, offset + dash);
        for (const side of [-1, 1]) {
          const center = (distance) => [a[0] + dx * distance / length + nx * half * side, a[1] + dz * distance / length + nz * half * side];
          const p0 = center(offset), p1 = center(end), w = 0.055;
          quad([p0[0] - nx * w, p0[1] - nz * w], [p0[0] + nx * w, p0[1] + nz * w], [p1[0] + nx * w, p1[1] + nz * w], [p1[0] - nx * w, p1[1] - nz * w]);
        }
      }
    }
    for (const [endIndex, adjacentIndex] of [[0, 1], [road.coordinates.length - 1, road.coordinates.length - 2]]) {
      const point = road.coordinates[endIndex], adjacent = road.coordinates[adjacentIndex];
      const key = nodeKey(point), heading = Math.atan2(point[1] - adjacent[1], point[0] - adjacent[0]);
      if (!nodeWays.has(key)) nodeWays.set(key, []);
      nodeWays.get(key).push({ point, heading, width: road.widthM ?? 5 });
    }
  }
  for (const ways of nodeWays.values()) {
    if (ways.length < 3) continue;
    const branch = ways.sort((a, b) => a.width - b.width)[0];
    const { point, heading, width } = branch;
    const dx = Math.cos(heading), dz = Math.sin(heading), nx = -dz, nz = dx;
    for (let stripe = 0; stripe < 5; stripe += 1) {
      const along = 2.4 + stripe * 0.72;
      const centerX = point[0] - dx * along, centerZ = point[1] - dz * along;
      const halfAcross = Math.max(1.6, width / 2 - 0.25), halfAlong = 0.17;
      quad([centerX - nx * halfAcross - dx * halfAlong, centerZ - nz * halfAcross - dz * halfAlong],
        [centerX + nx * halfAcross - dx * halfAlong, centerZ + nz * halfAcross - dz * halfAlong],
        [centerX + nx * halfAcross + dx * halfAlong, centerZ + nz * halfAcross + dz * halfAlong],
        [centerX - nx * halfAcross + dx * halfAlong, centerZ - nz * halfAcross + dz * halfAlong], 0.058);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xe5e1d3, roughness: 0.9, side: THREE.DoubleSide }));
  mesh.frustumCulled = true;
  mesh.userData = { role: 'visual-road-details', source: 'render-only OSM road geometry approximation; not verified traffic control' };
  return mesh;
}

function createRoadsideTreeInstances(model, roads, bounds, buildings, density = 0.35, routePoints = []) {
  const group = new THREE.Group(), meshSources = [];
  model.updateMatrixWorld(true);
  model.traverse((object) => { if (object.isMesh && object.geometry && object.material && !Array.isArray(object.material)) meshSources.push(object); });
  const placements = [], seen = new Set();
  const addPlacement = (x, z, scale) => {
    const key = `${Math.round(x / 14)}:${Math.round(z / 14)}`;
    if (seen.has(key) || x < bounds.minX || x > bounds.maxX || z < bounds.minZ || z > bounds.maxZ) return;
    if (buildings.some(({ footprint }) => pointInsideApprox([x, z], footprint))) return;
    seen.add(key); placements.push({ x, z, scale });
  };
  for (const road of roads) {
    if (!['residential', 'tertiary', 'secondary', 'primary', 'unclassified'].includes(road.highway)) continue;
    let travelled = 0;
    const spacing = 180 / Math.max(0.35, density);
    for (let segment = 0; segment < road.coordinates.length - 1; segment += 1) {
      const [ax, az] = road.coordinates[segment], [bx, bz] = road.coordinates[segment + 1];
      const dx = bx - ax, dz = bz - az, length = Math.hypot(dx, dz);
      if (length < 0.01) continue;
      for (let offset = spacing - (travelled % spacing); offset < length; offset += spacing) {
        const t = offset / length, x = ax + dx * t, z = az + dz * t;
        for (const side of [-1, 1]) {
          const px = x + (-dz / length) * side * (road.widthM / 2 + 4.5);
          const pz = z + (dx / length) * side * (road.widthM / 2 + 4.5);
          addPlacement(px, pz, 0.65 + ((placements.length * 37) % 41) / 100);
        }
      }
      travelled += length;
    }
  }
  const routeLength = routePoints.slice(1).reduce((sum, point, index) => sum + Math.hypot(point[0] - routePoints[index][0], point[1] - routePoints[index][1]), 0);
  const routeSpacing = 85 / Math.max(0.35, density);
  for (let distance = Math.min(18, routeLength / 3); distance < routeLength; distance += routeSpacing) {
    let walked = 0;
    for (let segment = 0; segment < routePoints.length - 1; segment += 1) {
      const [ax, az] = routePoints[segment], [bx, bz] = routePoints[segment + 1];
      const dx = bx - ax, dz = bz - az, length = Math.hypot(dx, dz);
      if (walked + length >= distance && length > 0) {
        const t = (distance - walked) / length, x = ax + dx * t, z = az + dz * t;
        for (const side of [-1, 1]) addPlacement(x - dz / length * side * 7, z + dx / length * side * 7, 0.75);
        break;
      }
      walked += length;
    }
  }
  const dummy = new THREE.Object3D();
  for (const source of meshSources) {
    const instanced = new THREE.InstancedMesh(source.geometry, source.material, placements.length);
    placements.forEach(({ x, z, scale }, index) => {
      dummy.position.set(x, 1.2 * scale, z); dummy.scale.setScalar(scale); dummy.rotation.y = (index * 2.399) % (Math.PI * 2); dummy.updateMatrix();
      dummy.matrix.multiply(source.matrixWorld); instanced.setMatrixAt(index, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true; instanced.castShadow = true; instanced.receiveShadow = true; group.add(instanced);
  }
  group.userData = { instanceCount: placements.length, source: 'procedural roadside placement; not mapped tree locations' };
  return group;
}

function pointInsideApprox([x, z], polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, zi] = polygon[i], [xj, zj] = polygon[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / ((zj - zi) || Number.EPSILON) + xi) inside = !inside;
  }
  return inside;
}

function createPedestrianObstacles({ places, lots, roads, sidewalks, density }) {
  const obstacles = [];
  const add = (x, z, radius) => { if (Number.isFinite(x) && Number.isFinite(z)) obstacles.push({ x, z, radius }); };
  for (const place of places) {
    const tags = place.rawTags ?? {}, coordinate = place.coordinate;
    if (coordinate?.length !== 2) continue;
    if (tags.natural === 'tree' || tags.landuse === 'tree') add(coordinate[0], coordinate[1], 1.25);
    else if (tags.amenity === 'bench') add(coordinate[0], coordinate[1], 0.85);
    else if (tags.highway === 'street_lamp' || tags.amenity === 'waste_basket') add(coordinate[0], coordinate[1], 0.4);
  }
  const furniture = sampleSidewalks(sidewalks, density);
  furniture.lights.forEach(({ x, z }) => add(x, z, 0.35));
  furniture.benches.forEach(({ x, z }) => add(x, z, 0.9));
  for (const lot of lots) {
    const local = (x, z, radius) => {
      const c = Math.cos(lot.yaw), s = Math.sin(lot.yaw);
      add(lot.x + x * c + z * s, lot.z - x * s + z * c, radius);
    };
    if (lot.tree) local(lot.seed % 2 ? -lot.width / 2 - 1.1 : lot.width / 2 + 1.1, -lot.depth / 2 - 2.1, 1.35);
    if (lot.bench) local(lot.width * 0.25, -lot.depth / 2 - 3.3, 1.0);
    if (lot.bin) local(-lot.width * 0.28, -lot.depth / 2 - 3.0, 0.52);
    if (lot.parkedCar) local(lot.width * 0.23, lot.depth / 2 + 2.05, 2.0);
    if (lot.stall) local(lot.seed % 2 ? -lot.width * 0.29 : lot.width * 0.29, -lot.depth / 2 - 2.8, 1.55);
  }
  const spacing = 92 / Math.max(0.6, Math.sqrt(density));
  for (const road of roads) {
    if (!['residential', 'tertiary', 'secondary', 'primary', 'unclassified'].includes(road.highway)) continue;
    let walked = 0;
    for (let index = 0; index < road.coordinates.length - 1; index += 1) {
      const [ax, az] = road.coordinates[index], [bx, bz] = road.coordinates[index + 1];
      const dx = bx - ax, dz = bz - az, length = Math.hypot(dx, dz);
      if (length < 0.01) continue;
      for (let distance = spacing - (walked % spacing); distance < length - 14; distance += spacing) {
        const t = distance / length, x = ax + dx * t, z = az + dz * t, nx = -dz / length, nz = dx / length;
        for (const side of [-1, 1]) add(x + nx * side * ((road.widthM ?? 3.5) / 2 + 1.35), z + nz * side * ((road.widthM ?? 3.5) / 2 + 1.35), 0.28);
      }
      walked += length;
    }
  }
  return obstacles;
}

function getWebGLRendererLabel(context) {
  const extension = context.getExtension('WEBGL_debug_renderer_info');
  const renderer = extension
    ? context.getParameter(extension.UNMASKED_RENDERER_WEBGL)
    : context.getParameter(context.RENDERER);
  const label = String(renderer || 'Renderer WebGL no identificado');
  return { label, software: /swiftshader|llvmpipe|softpipe/i.test(label) };
}
