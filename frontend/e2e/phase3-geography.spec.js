import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const output = `artifacts/playwright/render-session-${Date.now()}`;
const routes = [
  { id: 'ruta-9', folder: 'ruta9', nodeId: '13592069518', landmark: 'Rotonda Los Libertadores y Ruta 9' },
  { id: 'mercado-petrolero', folder: 'mercado-petrolero', nodeId: '1682159228', landmark: 'Calles próximas al pin del Mercado Barrio Petrolero' },
  { id: 'centro-yacuiba', folder: 'centro-yacuiba', nodeId: '3403145754', landmark: 'Plaza 12 de Agosto y calles próximas' }
];

// The three-route render inspection can exceed five minutes when this file
// runs after the WebGL-heavy global suites on SwiftShader; isolated it passes
// in about 4.6 minutes. Keep the functional assertions unchanged.
test.setTimeout(420_000);

async function captureLiveFramebuffer(world, path) {
  const evidence = await world.evaluate((element) => ({
    diagnostics: element.getRenderDiagnostics?.(),
    frame: element.captureRenderFrameForEvidence?.()
  }));
  expect(evidence.diagnostics, 'Three.js render diagnostics must exist').toBeTruthy();
  expect(evidence.frame, 'live WebGL framebuffer readback must exist').toBeTruthy();
  await writeFile(path, Buffer.from(evidence.frame.pngDataUrl.split(',')[1], 'base64'));
  await writeFile(path.replace(/\.png$/, '.json'), JSON.stringify({
    source: evidence.frame.source,
    diagnostics: evidence.diagnostics
  }, null, 2));
  expect(evidence.diagnostics.contextLost).toBe(false);
  expect(evidence.diagnostics.canvas.width).toBeGreaterThan(0);
  expect(evidence.diagnostics.canvas.height).toBeGreaterThan(0);
  expect(evidence.diagnostics.canvas.cssWidth).toBeGreaterThan(0);
  expect(evidence.diagnostics.canvas.cssHeight).toBeGreaterThan(0);
  expect(evidence.diagnostics.render.calls).toBeGreaterThan(0);
  expect(evidence.diagnostics.render.triangles).toBeGreaterThan(0);
  expect(evidence.diagnostics.framebuffer.distinctSampledColors).toBeGreaterThan(3);
  expect(evidence.frame.readbackColors).toBeGreaterThan(3);
  return evidence.diagnostics;
}

test('three OSM route candidates load in the shared driving session', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1280, height: 720 });
  await mkdir(`${output}/catalog`, { recursive: true });
  await page.goto('/');
  await page.locator('.menu-mode[data-screen="practicalExam"]').click();
  await expect(page.getByRole('heading', { name: 'Examen práctico' })).toBeVisible();
  await expect(page.locator('.edu-route-row')).toHaveCount(3);
  await expect(page.locator('.edu-route-thumbnail')).toHaveCount(3);
  await page.screenshot({ path: `${output}/catalog/tres-rutas-osm.png`, fullPage: true });

  for (const [routeIndex, route] of routes.entries()) {
    if (routeIndex > 0) await page.locator('.menu-mode[data-screen="practicalExam"]').click();
    await mkdir(`${output}/${route.folder}`, { recursive: true });
    await page.locator(`button[data-route-id="${route.id}"]`).click();
    const world = page.locator('[data-urban-world]');
    const geoRoot = page.locator('[data-geographic-root]');
    await expect(world).toHaveAttribute('data-route-id', route.id, { timeout: 30_000 });
    await expect(page.locator('[data-geo-canvas]')).toBeVisible();
    await expect(page.locator('[data-geographic-minimap]')).toBeVisible();
    const positionText = await page.locator('[data-position]').textContent();
    const routeLengthLabel = positionText.match(/\/\s*(\d+)\s*m/);
    expect(routeLengthLabel).toBeTruthy();
    await expect(page.locator('.edu-progress > div > span:last-child')).toHaveText(`0 / ${routeLengthLabel[1]} m`);
    await expect(world).toHaveAttribute('data-minimap-mode', 'follow');
    const minimap = page.locator('[data-geographic-minimap]');
    const minimapBefore = await minimap.boundingBox();
    await page.getByRole('button', { name: 'Ampliar minimapa' }).click();
    await expect(world).toHaveAttribute('data-minimap-expanded', 'true');
    await expect.poll(async () => (await minimap.boundingBox()).width).toBeGreaterThan(minimapBefore.width);
    await page.screenshot({ path: `${output}/${route.folder}/minimapa-expandido.png` });
    await page.getByRole('button', { name: 'Cambiar a vista general' }).click();
    await expect(world).toHaveAttribute('data-minimap-mode', 'overview');
    const overviewCenter = await world.evaluate((element) => [Number(element.dataset.minimapCenterX), Number(element.dataset.minimapCenterZ)]);
    const startPosition = await world.evaluate((element) => [Number(element.dataset.vehicleX), Number(element.dataset.vehicleZ)]);
    expect(Math.hypot(overviewCenter[0] - startPosition[0], overviewCenter[1] - startPosition[1])).toBeGreaterThan(1);
    await page.screenshot({ path: `${output}/${route.folder}/minimapa-vista-general.png` });
    await page.getByRole('button', { name: 'Seguir vehículo en el minimapa' }).click();
    await expect(world).toHaveAttribute('data-minimap-mode', 'follow');
    await expect(page.locator('[data-route-guidance]')).toBeVisible();
    await page.screenshot({ path: `${output}/${route.folder}/proxima-maniobra.png` });
    await expect(world).toHaveAttribute('data-collision', 'false');
    const initialHeading = Number(await world.getAttribute('data-vehicle-heading'));
    const modelYaw = Number(await world.getAttribute('data-vehicle-model-yaw'));
    expect(modelYaw).toBeCloseTo(-initialHeading, 5);
    await expect(page.locator('.geo-attribution')).toContainText('OpenStreetMap contributors');
    await expect(world).toHaveAttribute('data-asset-loaded', 'true');
    await expect(page.locator('.geo-asset-specimen')).toHaveCount(0);
    await expect.poll(async () => Number(await world.getAttribute('data-traffic-vehicle-count'))).toBeGreaterThan(0);
    await expect.poll(async () => Number(await world.getAttribute('data-traffic-vehicle-limit'))).toBeGreaterThanOrEqual(Number(await world.getAttribute('data-traffic-vehicle-count')));
    await expect(world).toHaveAttribute('data-traffic-approximation', 'procedural-osm-network');
    await expect(world).toHaveAttribute('data-simulated-traffic-signal-source', 'simulated-educational');
    await expect(world).toHaveAttribute('data-simulated-traffic-signal-count', '1');
    await expect(world).toHaveAttribute('data-simulated-traffic-signal-node-ids', route.nodeId);
    await expect.poll(async () => Number(await world.getAttribute('data-simulated-traffic-light-head-count'))).toBe(2);
    await expect(world).toHaveAttribute('data-simulated-traffic-light-model', 'traffic_signal.glb', { timeout: 15000 });
    await expect(world).toHaveAttribute('data-pedestrian-source', 'simulated-educational');
    await expect.poll(async () => Number(await world.getAttribute('data-pedestrian-count'))).toBeGreaterThan(0);
    await expect.poll(async () => Number(await world.getAttribute('data-pedestrian-walk-route-count'))).toBeGreaterThan(0);
    await expect(world).toHaveAttribute('data-pedestrian-crosswalk-count', '1');
    await expect(world).toHaveAttribute('data-pedestrian-model', 'procedural-instanced-humanoid');
    await expect.poll(async () => Number(await world.getAttribute('data-pedestrian-obstacle-count'))).toBeGreaterThan(0);
    await expect(world).toHaveAttribute('data-pedestrian-signal-model', 'pedestrian_signal.glb', { timeout: 15000 });
    await expect(page.locator('[data-pedestrian-legend]')).toContainText('simulados');
    await expect.poll(async () => Number(await world.getAttribute('data-pedestrian-moved-meters'))).toBeGreaterThan(0.5);
    await expect.poll(async () => Number(await world.getAttribute('data-traffic-moved-meters'))).toBeGreaterThan(0.5);
    await expect.poll(async () => Number(await world.getAttribute('data-draw-calls'))).toBeGreaterThan(0);
    await expect.poll(async () => Number(await world.getAttribute('data-triangles'))).toBeGreaterThan(0);
    await expect(world).toHaveAttribute('data-procedural-city-source', 'visual-approximation');
    await expect.poll(async () => Number(await world.getAttribute('data-procedural-parcel-count'))).toBeGreaterThan(25);
    await expect.poll(async () => Number(await world.getAttribute('data-procedural-city-meshes'))).toBeGreaterThan(20);
    if (Number(await world.getAttribute('data-render-sidewalk-count')) > 0) {
      await expect.poll(async () => Number(await world.getAttribute('data-urban-furniture-count'))).toBeGreaterThan(0);
    }

    await page.screenshot({ path: `${output}/${route.folder}/tercera-persona-minimapa.png` });
    const beforeSession = await captureLiveFramebuffer(world, `${output}/${route.folder}/antes-iniciar-framebuffer.png`);
    const canvas = page.locator('[data-geo-canvas]');
    await world.evaluate((element) => element.captureGeoOverview?.());
    await canvas.screenshot({ path: `${output}/${route.folder}/vista-panoramica.png` });
    await world.evaluate((element) => element.restoreDrivingView?.());
    await expect(canvas).toBeAttached();
    const start = await world.evaluate((element) => [Number(element.dataset.vehicleX), Number(element.dataset.vehicleZ)]);
    await page.locator('[data-start-session]').evaluate((button) => button.click());
    await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
    await expect(canvas).toBeAttached();
    await expect.poll(async () => Number(await world.getAttribute('data-draw-calls'))).toBeGreaterThan(0);
    await page.screenshot({ path: `${output}/${route.folder}/despues-iniciar-sesion.png` });
    const afterSession = await captureLiveFramebuffer(world, `${output}/${route.folder}/despues-iniciar-framebuffer.png`);
    expect(afterSession.canvas.width).toBe(beforeSession.canvas.width);
    expect(afterSession.canvas.height).toBe(beforeSession.canvas.height);
    await page.keyboard.down('w');
    await expect.poll(async () => Number(await page.locator('[data-speed]').textContent())).toBeGreaterThan(0);
    // Wait for the geographic vehicle's gradual acceleration to produce a
    // visible displacement; headless SwiftShader can take longer to deliver
    // the same simulation time than a local GPU.
    await expect.poll(async () => world.evaluate((element, origin) =>
      Math.hypot(Number(element.dataset.vehicleX) - origin[0], Number(element.dataset.vehicleZ) - origin[1]), start
    ), { timeout: 5000 }).toBeGreaterThan(0.5);
    await page.keyboard.up('w');
    const moved = await world.evaluate((element, origin) => Math.hypot(Number(element.dataset.vehicleX) - origin[0], Number(element.dataset.vehicleZ) - origin[1]), start);
    expect(moved).toBeGreaterThan(0.5);
    const followingMap = await world.evaluate((element) => ({ player: [Number(element.dataset.vehicleX), Number(element.dataset.vehicleZ)], center: [Number(element.dataset.minimapCenterX), Number(element.dataset.minimapCenterZ)] }));
    expect(Math.hypot(followingMap.player[0] - followingMap.center[0], followingMap.player[1] - followingMap.center[1])).toBeLessThan(0.02);
    await page.screenshot({ path: `${output}/${route.folder}/minimapa-siguiendo-vehiculo.png` });
    await expect(world).toHaveAttribute('data-collision', 'false');
    await page.locator('[data-drive-action="reverse"]').click();
    await expect(page.locator('[data-gear]')).toHaveText('D');
    await expect(page.locator('[data-instructor]')).toContainText('Detén completamente');
    if (route.id === 'ruta-9') {
      await page.keyboard.down('Space');
      await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 8_000 }).toBe(0);
      await page.keyboard.up('Space');
      await page.keyboard.down('ArrowUp');
      await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 5_000 }).toBeGreaterThan(0);
      await page.keyboard.up('ArrowUp');
      const forwardSpeed = Number(await page.locator('[data-speed]').textContent());
      await page.keyboard.down('Space');
      await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 8_000 }).toBe(0);
      await page.keyboard.up('Space');
      expect(forwardSpeed).toBeGreaterThan(0);

      const aids = page.locator('[data-educational-aids]');
      await expect(aids).toBeVisible();
      await aids.uncheck();
      await expect(geoRoot).toHaveAttribute('data-educational-aids-active', 'false');
      await aids.check();
      await expect(geoRoot).toHaveAttribute('data-educational-aids-active', 'true');

      await page.locator('[data-drive-action="reverse"]').click();
      await expect(page.locator('[data-gear]')).toHaveText('R');
      const reverseStart = await world.evaluate((element) => ({
        x: Number(element.dataset.vehicleX), z: Number(element.dataset.vehicleZ),
        heading: Number(element.dataset.vehicleHeading)
      }));
      await page.keyboard.down('ArrowUp');
      await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 5_000 }).toBeGreaterThan(0);
      await expect.poll(() => world.evaluate((element, startPoint) => {
        const dx = Number(element.dataset.vehicleX) - startPoint.x;
        const dz = Number(element.dataset.vehicleZ) - startPoint.z;
        return dx * Math.sin(startPoint.heading) - dz * Math.cos(startPoint.heading);
      }, reverseStart), { timeout: 5_000 }).toBeLessThan(-0.05);
      const headingBeforeReverseTurn = Number(await world.getAttribute('data-vehicle-heading'));
      await page.keyboard.down('a');
      await expect.poll(async () => Math.abs(Number(await world.getAttribute('data-vehicle-heading')) - headingBeforeReverseTurn), { timeout: 5_000 }).toBeGreaterThan(0.01);
      await page.keyboard.up('a');
      await page.keyboard.up('ArrowUp');
      await expect(world).toHaveAttribute('data-collision', 'false');
      await page.keyboard.down('Space');
      await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 8_000 }).toBe(0);
      await page.waitForTimeout(500);
      await page.keyboard.up('Space');
      await page.locator('[data-drive-action="drive"]').click();
      await expect(page.locator('[data-gear]')).toHaveText('D');
      await expect(page.locator('[data-performance-diagnostics]')).toBeVisible();
      await page.locator('[data-performance-diagnostics]').check();
      await expect(page.locator('[data-performance-panel]')).toBeVisible();
      await expect(page.locator('[data-performance-download]')).toBeEnabled();
      const downloadPromise = page.waitForEvent('download');
      await page.locator('[data-performance-download]').click();
      const diagnosticsDownload = await downloadPromise;
      expect(diagnosticsDownload.suggestedFilename()).toMatch(/\.json$/);
      const diagnosticsPath = `${output}/ruta9/diagnostico-rendimiento.json`;
      await diagnosticsDownload.saveAs(diagnosticsPath);
      const downloadedDiagnostics = JSON.parse(await readFile(diagnosticsPath, 'utf8'));
      expect(downloadedDiagnostics.routeId).toBe(route.id);
      expect(downloadedDiagnostics.metrics.drawCalls).toBeGreaterThan(0);
      await page.locator('[data-performance-diagnostics]').uncheck();
      await expect(page.locator('[data-performance-panel]')).toBeHidden();
    } else {
      await page.keyboard.down('Space');
      await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 8_000 }).toBe(0);
      await page.waitForTimeout(500);
      await page.keyboard.up('Space');
      await page.locator('[data-drive-action="reverse"]').click();
      await expect(page.locator('[data-gear]')).toHaveText('R');
      const reverseStart = await world.evaluate((element) => ({
        x: Number(element.dataset.vehicleX), z: Number(element.dataset.vehicleZ),
        heading: Number(element.dataset.vehicleHeading)
      }));
      await page.keyboard.down('ArrowUp');
      await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 5_000 }).toBeGreaterThan(0);
      await expect.poll(() => world.evaluate((element, startPoint) => {
        const dx = Number(element.dataset.vehicleX) - startPoint.x;
        const dz = Number(element.dataset.vehicleZ) - startPoint.z;
        return dx * Math.sin(startPoint.heading) - dz * Math.cos(startPoint.heading);
      }, reverseStart), { timeout: 5_000 }).toBeLessThan(-0.05);
      const headingBeforeReverseTurn = Number(await world.getAttribute('data-vehicle-heading'));
      await page.keyboard.down('a');
      await expect.poll(async () => Math.abs(Number(await world.getAttribute('data-vehicle-heading')) - headingBeforeReverseTurn), { timeout: 5_000 }).toBeGreaterThan(0.01);
      await page.keyboard.up('a');
      await page.keyboard.up('ArrowUp');
      await expect(world).toHaveAttribute('data-collision', 'false');
      await page.keyboard.down('Space');
      await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 8_000 }).toBe(0);
      await page.waitForTimeout(500);
      await page.keyboard.up('Space');
      await page.locator('[data-drive-action="drive"]').click();
      await expect(page.locator('[data-gear]')).toHaveText('D');
    }
    await page.getByRole('button', { name: 'Pausar' }).click();
    await expect(page.locator('[data-session-status]')).toHaveText('En pausa');
    await captureLiveFramebuffer(world, `${output}/${route.folder}/durante-pausa-framebuffer.png`);
    const trafficView = await world.evaluate((element) => element.captureTrafficOverview?.());
    expect(trafficView?.vehicleCount).toBeGreaterThan(0);
    await canvas.screenshot({ path: `${output}/${route.folder}/trafico-autonomo.png` });
    await world.evaluate((element) => element.restoreDrivingView?.());
    const signalView = await world.evaluate((element) => element.captureSignalOverview?.());
    expect(signalView?.available).toBe(true);
    expect(signalView?.osmNodeId).toBe(route.nodeId);
    await canvas.screenshot({ path: `${output}/${route.folder}/interseccion-semaforizada-simulada.png` });
    await world.evaluate((element) => element.restoreDrivingView?.());
    const pedestrianView = await world.evaluate((element) => element.capturePedestrianOverview?.());
    expect(pedestrianView?.available).toBe(true);
    expect(pedestrianView?.pedestrianCount).toBeGreaterThan(0);
    await canvas.screenshot({ path: `${output}/${route.folder}/peatones-y-cruce-educativo.png` });
    await world.evaluate((element) => element.restoreDrivingView?.());
    await page.getByRole('button', { name: 'Reanudar' }).click();
    await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
    await captureLiveFramebuffer(world, `${output}/${route.folder}/tras-reanudar-framebuffer.png`);
    const speedBeforeBrake = Number(await page.locator('[data-speed]').textContent());
    if (speedBeforeBrake > 0) {
      await page.keyboard.down('Space');
      await page.waitForTimeout(450);
      await page.keyboard.up('Space');
      await expect.poll(async () => Number(await page.locator('[data-speed]').textContent())).toBeLessThan(speedBeforeBrake);
    }
    if (Number(await page.locator('[data-speed]').textContent()) > 0) {
      await page.keyboard.down('Space');
      await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 8_000 }).toBe(0);
      await page.keyboard.up('Space');
    }
    const cameraBefore = await world.evaluate((element) => element.getRenderDiagnostics().camera);
    const vehicleBeforeCamera = await world.evaluate((element) => ({
      x: Number(element.dataset.vehicleX), z: Number(element.dataset.vehicleZ),
      speed: Number(element.querySelector('[data-speed]')?.textContent)
    }));
    await page.keyboard.press('c');
    await expect(world).toHaveAttribute('data-camera', 'first-person');
    const cameraAfter = await world.evaluate((element) => element.getRenderDiagnostics().camera);
    expect(Math.hypot(cameraAfter.x - cameraBefore.x, cameraAfter.y - cameraBefore.y,
      cameraAfter.z - cameraBefore.z)).toBeGreaterThan(1);
    const vehicleAfterCamera = await world.evaluate((element) => ({
      x: Number(element.dataset.vehicleX), z: Number(element.dataset.vehicleZ),
      speed: Number(element.querySelector('[data-speed]')?.textContent)
    }));
    expect(vehicleAfterCamera).toEqual(vehicleBeforeCamera);
    await page.screenshot({ path: `${output}/${route.folder}/primera-persona.png` });
    await page.keyboard.press('c');
    await expect(world).toHaveAttribute('data-camera', 'third-person');
    await page.screenshot({ path: `${output}/${route.folder}/tercera-persona-conduccion.png` });

    const metrics = await world.evaluate((element) => ({
      routeId: element.dataset.routeId,
      drawCalls: Number(element.dataset.drawCalls),
      triangles: Number(element.dataset.triangles),
      geometries: Number(element.dataset.geometries),
      textures: Number(element.dataset.textures),
      mapBytes: Number(element.dataset.mapBytes),
      roadsInPayload: Number(element.dataset.roadCount),
      roadsRendered: Number(element.dataset.renderRoadCount),
      roadSegmentsClippedToView: Number(element.dataset.renderRoadSegmentCount),
      sidewalksInPayload: Number(element.dataset.sidewalkCount),
      sidewalksRendered: Number(element.dataset.renderSidewalkCount),
      mappedLandmarks: Number(element.dataset.landmarkCount),
      mappedTreeCount: Number(element.dataset.mappedTreeCount ?? 0),
      proceduralTreeCount: Number(element.dataset.proceduralTreeCount ?? 0),
      urbanFurnitureCount: Number(element.dataset.urbanFurnitureCount ?? 0),
      proceduralParcelCount: Number(element.dataset.proceduralParcelCount ?? 0),
      proceduralShopCount: Number(element.dataset.proceduralShopCount ?? 0),
      proceduralParkedVehicles: Number(element.dataset.proceduralParkedVehicles ?? 0),
      proceduralLightCount: Number(element.dataset.proceduralLightCount ?? 0),
      proceduralCityMeshes: Number(element.dataset.proceduralCityMeshes ?? 0),
      proceduralLodCellCount: Number(element.dataset.proceduralLodCellCount ?? 0),
      trafficVehicleCount: Number(element.dataset.trafficVehicleCount ?? 0),
      trafficVehicleLimit: Number(element.dataset.trafficVehicleLimit ?? 0),
      trafficCycleCount: Number(element.dataset.trafficCycleCount ?? 0),
      trafficMovedMeters: Number(element.dataset.trafficMovedMeters ?? 0),
      trafficBrakingEvents: Number(element.dataset.trafficBrakingEvents ?? 0),
      trafficIntersectionYields: Number(element.dataset.trafficIntersectionYields ?? 0),
      trafficSignalCount: Number(element.dataset.trafficSignalCount ?? 0),
      pedestrianCount: Number(element.dataset.pedestrianCount ?? 0),
      pedestrianWalkRouteCount: Number(element.dataset.pedestrianWalkRouteCount ?? 0),
      pedestrianOsmWalkRouteCount: Number(element.dataset.pedestrianOsmWalkRouteCount ?? 0),
      pedestrianSimulatedWalkRouteCount: Number(element.dataset.pedestrianSimulatedWalkRouteCount ?? 0),
      pedestrianCrosswalkCount: Number(element.dataset.pedestrianCrosswalkCount ?? 0),
      pedestrianObstacleCount: Number(element.dataset.pedestrianObstacleCount ?? 0),
      pedestrianModel: element.dataset.pedestrianModel,
      pedestrianSignalModel: element.dataset.pedestrianSignalModel,
      pedestrianMovedMeters: Number(element.dataset.pedestrianMovedMeters ?? 0),
      pedestrianCrossingStarts: Number(element.dataset.pedestrianCrossingStarts ?? 0),
      pedestrianCrossingWaits: Number(element.dataset.pedestrianCrossingWaits ?? 0),
      pedestrianActiveCrossings: Number(element.dataset.pedestrianActiveCrossings ?? 0),
      pedestrianPlayerRiskEvents: Number(element.dataset.pedestrianPlayerRiskEvents ?? 0),
      trafficPedestrianYields: Number(element.dataset.trafficPedestrianYields ?? 0),
      simulatedTrafficSignalCount: Number(element.dataset.simulatedTrafficSignalCount ?? 0),
      simulatedTrafficSignalNodeIds: element.dataset.simulatedTrafficSignalNodeIds,
      simulatedTrafficLightHeadCount: Number(element.dataset.simulatedTrafficLightHeadCount ?? 0),
      simulatedTrafficLightModel: element.dataset.simulatedTrafficLightModel,
      simulatedTrafficSignalSource: element.dataset.simulatedTrafficSignalSource,
      playerSignalViolations: Number(element.getAttribute('data-player-signal-violations') ?? 0),
      buildingsInPayload: Number(element.dataset.buildingCount),
      buildingsRendered: Number(element.dataset.renderBuildingCount),
      sampledFps: element.dataset.sampledFps ? Number(element.dataset.sampledFps) : null
    }));
    await writeFile(`${output}/${route.folder}/performance-headless.json`, JSON.stringify({
      environment: 'Playwright Chromium headless / SwiftShader',
      metrics,
      measurement: 'Renderer sample only; not physical Intel GPU performance.',
      landmark: route.landmark
    }, null, 2) + '\n');

    page.once('dialog', (dialog) => dialog.accept());
    await page.locator('.edu-drive__header button[data-session-command="exit"]').click();
    await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  }
  expect(errors).toEqual([]);
});
