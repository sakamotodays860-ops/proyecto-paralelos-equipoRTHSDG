import { BackendClient } from './game/BackendClient.js';
import { mountParallelLab } from './game/ParallelLab.js';
import { screens } from './components/screens.js';
import { ROUTES } from './data/routes/RouteCatalog.js';
import { createCar, updateCarVisuals } from './game/Car.js';
import { VEHICLES, getVehicle } from './game/VehicleCatalog.js';
import { TRACKS, getTrackDefinition } from './game/TrackCatalog.js';
import {
  getTrackBounds,
  getTrackLength,
  getTrackPoint
} from './game/Track.js';
import {
  applyUpgrades,
  getUpgradePreview,
  UPGRADE_CATEGORIES
} from './game/UpgradePreview.js';
import { GarageView } from './game/GarageView.js';
import {
  loadPlayerProfile,
  savePlayerProfile,
  validatePlayerProfile
} from './storage/PlayerProfile.js';
import { applyRendererQuality, getQualityProfile } from './game/QualityProfiles.js';
import { AudioManager } from './game/AudioManager.js';
import { mountMenuRoadBackdrop } from './components/MenuRoadBackdrop.js';
import { MultiplayerClient } from './game/MultiplayerClient.js';
import {
  getStoreItem,
  getItemEquipmentKey,
  NEON_COINS_REWARDS,
  STORE_CATEGORIES,
  STORE_ITEMS
} from './game/Economy.js';
import {
  equipWalletItem,
  getWalletCustomization,
  isVehicleOwned,
  loadNeonWallet,
  processRaceReward,
  purchaseWalletItem,
  saveNeonWallet
} from './storage/NeonWallet.js';
import {
  CHAMPIONSHIP_TRACKS,
  CHALLENGES,
  DAILY_MISSION_POOL,
  ProgressionManager,
  getChallengeView,
  getDailyMissionView
} from './game/Progression.js';
import {
  PlayerProgressionManager,
  XP_REWARDS,
  levelForExperience
} from './storage/PlayerProgression.js';
import {
  DRIVING_SCHOOL_KEY,
  SCHOOL_LESSONS,
  INTEGRAL_SEQUENCE,
  loadDrivingSchoolProgress,
  saveDrivingSchoolProgress,
  recordDrivingSchoolResult,
  recordTheoryExamAttempt,
  markStudyLessonViewed,
  markStudyLessonStudied,
  moduleProgress,
  integralSummary
} from './storage/DrivingSchoolProgress.js';
import * as THREE from 'three';
import './styles/education-tokens.css';
import './style.css';
import './styles/education-ui.css';
import './styles/study-guide.css';

// ===================================
// 1. INTERFAZ PRINCIPAL
// ===================================

document.querySelector('#app').innerHTML = `
  <div id="scene-container"></div>
  <div id="race-container"></div>
  <div id="ui-container"></div>
`;

let playerProfile = loadPlayerProfile();
let playerWallet = loadNeonWallet();
let garageView = null;
let progression = null;
let playerProgression = null;
let drivingSchoolProgress = loadDrivingSchoolProgress();
let pendingSchoolLaunch = null;
let pendingStudyChapterId = null;
const audioManager = new AudioManager();
const MENU_SETTINGS_KEY = 'conducir-yacuiba-menu-settings';
let menuBackdropCleanup = null;
const SCREEN_BACKGROUND_PATHS = Object.freeze({
  welcome: '/backgrounds/nfs-welcome.jpg',
  home: '/backgrounds/nfs-home.jpg',
  quickRace: '/backgrounds/nfs-quick-race.jpg',
  multiplayer: '/backgrounds/nfs-multiplayer.jpg',
  championship: '/backgrounds/nfs-championship.jpg',
  garage: '/backgrounds/nfs-garage.jpg',
  economy: '/backgrounds/nfs-store.jpg',
  tracks: '/backgrounds/nfs-tracks.webp',
  challenges: '/backgrounds/nfs-championship.jpg',
  stats: '/backgrounds/nfs-multiplayer.jpg',
  laboratory: '/backgrounds/nfs-quick-race.jpg',
  settings: '/backgrounds/nfs-garage.jpg',
  about: '/backgrounds/nfs-welcome.jpg',
  theoreticalExam: '/backgrounds/nfs-home.jpg',
  practicalExam: '/backgrounds/nfs-home.jpg',
  race: '/backgrounds/nfs-quick-race.jpg'
});
// ===================================
// 2. ESCENA THREE.JS
// ===================================

const container = document.getElementById('scene-container');
const backendPollState = {
  id: null,
  delay: 3000,
  attempts: 0
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050510);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(7, 5, 11);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(
  container.clientWidth || window.innerWidth,
  container.clientHeight || window.innerHeight,
  false
);
renderer.domElement.style.width = '100%';
renderer.domElement.style.height = '100%';
applyRendererQuality(renderer, playerProfile.quality);

container.appendChild(renderer.domElement);

// ===================================
// 3. ILUMINACIÓN
// ===================================

scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const blueLight = new THREE.PointLight(0x00eaff, 80);
blueLight.position.set(5, 5, 5);
scene.add(blueLight);

const purpleLight = new THREE.PointLight(0x9900ff, 80);
purpleLight.position.set(-5, 5, -5);
scene.add(purpleLight);
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(-3, 8, 6);
keyLight.castShadow = getQualityProfile(playerProfile.quality).shadows;
scene.add(keyLight);

// ===================================
// 4. PLATAFORMA
// ===================================

const platformGeometry = new THREE.CylinderGeometry(
  4,
  4,
  0.3,
  64
);

const platformMaterial = new THREE.MeshStandardMaterial({
  color: 0x111122,
  metalness: 0.8,
  roughness: 0.2
});

const platform = new THREE.Mesh(
  platformGeometry,
  platformMaterial
);

platform.position.y = -0.5;
platform.receiveShadow = true;
scene.add(platform);

// ===================================
// 5. AUTOMÓVIL PROVISIONAL
// ===================================

let car = createCar(playerProfile.vehicleId, {
  customization: playerProfile.customization
});
car.scale.setScalar(0.82);
scene.add(car);

// ===================================
// 6. ANIMACIÓN
// ===================================

function animate() {
  requestAnimationFrame(animate);

  car.rotation.y += 0.005;
  updateCarVisuals(car, { delta: 1 / 60, speed: 0.13 });

  if (!activeRace && currentScreen === 'welcome') {
    renderer.render(scene, camera);
  }
}


// ===================================
// 7. BOTONES
// ===================================







// ===================================
// 8. AJUSTAR TAMAÑO DE PANTALLA
// ===================================

const handleResize = () => {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
};

window.addEventListener('resize', handleResize);

function scheduleBackendHealthCheck() {
  if (backendPollState.id !== null) {
    window.clearTimeout(backendPollState.id);
  }

  backendPollState.id = window.setTimeout(async () => {
    backendPollState.id = null;
    if (backendSimulationActive) return;
    await checkBackendConnection();
    scheduleBackendHealthCheck();
  }, backendPollState.delay);
}

function disposeRuntime() {
  urbanPractice?.destroy();
  urbanPractice = null;
  if (backendPollState.id !== null) {
    window.clearTimeout(backendPollState.id);
    backendPollState.id = null;
  }
  if (activeRace) {
    activeRace.destroy();
    activeRace = null;
  }
  window.removeEventListener('resize', handleResize);
}

window.addEventListener('beforeunload', disposeRuntime);

// ========================================
// NAVEGACIÓN Y CONTROL DE CARRERA
// ========================================

const uiContainer = document.getElementById('ui-container');
const sceneContainer = document.getElementById('scene-container');
const raceContainer = document.getElementById('race-container');
const backendClient = new BackendClient();
const multiplayerClient = new MultiplayerClient();
const multiplayerProfileKey = 'neon-rush-multiplayer-profile';
const SCREEN_ALIASES = Object.freeze({
  home: 'welcome',
  educationHome: 'welcome',
  educationModes: 'welcome',
  educationSchool: 'studyGuideEntry',
  routes: 'practicalExam'
});

let currentScreen = 'welcome';
let previousScreen = 'welcome';
let selectedGeographicRouteId = 'ruta-9';
let activeRace = null;
let raceStartPending = false;
let parallelLab = null;
let urbanPractice = null;
let urbanPracticeMountToken = 0;
let backendSimulationActive = false;
let backendStatus = 'disconnected';
let onlineRaceStart = null;
let selectedMultiplayerAvatar = '🚀';

progression = new ProgressionManager({
  storage: globalThis.localStorage,
  wallet: playerWallet,
  saveWallet: (wallet) => {
    if (!saveNeonWallet(wallet)) return false;
    playerWallet = wallet;
    return true;
  }
});
playerProgression = new PlayerProgressionManager({
  storage: globalThis.localStorage
});
playerWallet = progression.wallet;
reconcileProgressionExperience();

function disposeModel(model) {
  model.traverse((object) => {
    object.geometry?.dispose();
    const materials = Array.isArray(object.material)
      ? object.material
      : object.material
        ? [object.material]
        : [];
    for (const material of materials) material.dispose();
  });
}

function refreshHeroVehicle() {
  scene.remove(car);
  disposeModel(car);
  car = createCar(playerProfile.vehicleId, {
    customization: playerProfile.customization
  });
  car.scale.setScalar(0.82);
  scene.add(car);
}

function updatePlayerProfile(changes) {
  playerProfile = validatePlayerProfile({
    ...playerProfile,
    ...changes,
    customization: {
      ...playerProfile.customization,
      ...(changes.customization ?? {})
    }
  });
  savePlayerProfile(playerProfile);
  if (changes.vehicleId || changes.customization) refreshHeroVehicle();
}

function readMenuSettings() {
  try {
    const stored = JSON.parse(globalThis.localStorage?.getItem(MENU_SETTINGS_KEY) ?? 'null');
    return {
      controls: stored?.controls === 'arrows' ? 'arrows' : 'wasd',
      mode: ['guided', 'free', 'evaluation'].includes(stored?.mode) ? stored.mode : 'guided'
    };
  } catch {
    return { controls: 'wasd', mode: 'guided' };
  }
}

function syncMenuSettingsDialog() {
  const dialog = uiContainer.querySelector('[data-menu-dialog]');
  if (!dialog) return;
  const volumeSettings = {
    master: ['#menu-volume', 'master'],
    music: ['#menu-music', 'music'],
    effects: ['#menu-effects', 'effects'],
    engine: ['#menu-engine', 'engine'],
    environment: ['#menu-environment', 'environment']
  };
  const quality = dialog.querySelector('#menu-quality');
  const controls = dialog.querySelector('#menu-controls');
  for (const [setting, [selector, outputName]] of Object.entries(volumeSettings)) {
    const input = dialog.querySelector(selector);
    const output = dialog.querySelector(`[data-menu-volume-output="${outputName}"]`);
    input.value = String(audioManager.settings[setting]);
    if (output) output.value = output.textContent = `${input.value}%`;
  }
  dialog.querySelector('#menu-muted').checked = audioManager.settings.muted;
  quality.value = playerProfile.quality;
  controls.value = readMenuSettings().controls;
}

function saveMenuSettings() {
  const dialog = uiContainer.querySelector('[data-menu-dialog]');
  if (!dialog) return;
  const audioSettings = {
    master: Number(dialog.querySelector('#menu-volume').value),
    music: Number(dialog.querySelector('#menu-music').value),
    effects: Number(dialog.querySelector('#menu-effects').value),
    engine: Number(dialog.querySelector('#menu-engine').value),
    environment: Number(dialog.querySelector('#menu-environment').value),
    muted: dialog.querySelector('#menu-muted').checked
  };
  const quality = dialog.querySelector('#menu-quality').value;
  const controls = dialog.querySelector('#menu-controls').value === 'arrows' ? 'arrows' : 'wasd';
  audioManager.applySettings(audioSettings);
  const profile = applyRendererQuality(renderer, quality);
  updatePlayerProfile({ quality });
  keyLight.castShadow = profile.shadows;
  try {
    globalThis.localStorage?.setItem(MENU_SETTINGS_KEY, JSON.stringify({ ...readMenuSettings(), controls }));
  } catch (error) {
    console.warn('No se pudo guardar la preferencia de controles.', error);
  }
  dialog.close();
  const status = uiContainer.querySelector('[data-menu-status]');
  if (status) status.textContent = 'Configuración guardada.';
}

function migrateLegacyGarageOwnership() {
  const legacyValues = {
    vehicleId: playerProfile.vehicleId,
    bodyColor: playerProfile.customization.bodyColor,
    neonColor: playerProfile.customization.neonColor,
    wheelStyle: playerProfile.customization.wheelStyle,
    spoiler: playerProfile.customization.spoiler,
    livery: playerProfile.customization.livery
  };
  let changed = false;
  for (const [field, value] of Object.entries(legacyValues)) {
    const item = STORE_ITEMS.find((candidate) =>
      candidate.effect.field === field &&
      candidate.effect.value === value
    );
    if (item && !playerWallet.inventory.includes(item.id)) {
      playerWallet.inventory.push(item.id);
      const key = getItemEquipmentKey(item);
      if (key) playerWallet.equipment[key] = item.id;
      changed = true;
    }
  }
  if (changed) saveNeonWallet(playerWallet);
}

function renderWallet() {
  const balance = document.getElementById('walletBalance');
  const earned = document.getElementById('walletEarned');
  const spent = document.getElementById('walletSpent');
  const history = document.getElementById('walletHistory');
  if (balance) balance.textContent = `${playerWallet.balance} NC`;
  if (earned) earned.textContent = `${playerWallet.totalEarned} NC`;
  if (spent) spent.textContent = `${playerWallet.totalSpent} NC`;
  const rules = document.getElementById('walletRewardRules');
  if (rules) {
    const positions = Object.entries(NEON_COINS_REWARDS.positions)
      .map(([place, amount]) => `${place}.º: ${amount} NC`)
      .join(' · ');
    rules.textContent =
      `Recompensas por posición: ${positions} · ` +
      `Carrera completada: +${NEON_COINS_REWARDS.completionBonus} NC.`;
  }
  if (!history) return;
  history.innerHTML = [...playerWallet.history].reverse().map((entry) => `
    <li class="${entry.amount < 0 ? 'is-expense' : 'is-income'}">
      <span>${entry.description}</span>
      <strong>${entry.amount > 0 ? '+' : ''}${entry.amount} NC</strong>
      <time>${entry.timestamp
        ? new Date(entry.timestamp).toLocaleString()
        : '—'}</time>
    </li>
  `).join('') || '<li>Sin movimientos todavía.</li>';
}

function formatRemaining(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours} h ${String(minutes).padStart(2, '0')} min`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function renderChallenges() {
  progression.wallet = playerWallet;
  progression.claimPendingRewards();
  playerWallet = progression.wallet;

  const dailyContainer = document.getElementById('dailyMissionContent');
  const challengeContainer = document.getElementById('challengeContent');
  if (!dailyContainer || !challengeContainer) return;

  const dailyMissions = getDailyMissionView(
    progression.state,
    Date.now()
  );
  dailyContainer.innerHTML = `
    <section class="progression-section">
      <div class="progression-heading">
        <div>
          <h2>MISIONES DIARIAS</h2>
          <p>Reinicio UTC · siguiente rotación en ${
            formatRemaining(dailyMissions[0]?.remainingSeconds ?? 0)
          }</p>
        </div>
      </div>
      <div class="progression-grid daily-grid">
        ${dailyMissions.map((mission) => {
    const percent = Math.min(100, mission.progress / mission.target * 100);
    const state = mission.claimed
      ? 'RECOMPENSA RECIBIDA'
      : mission.complete
        ? 'COMPLETADA'
        : 'EN PROGRESO';
    return `
      <article class="progression-card ${mission.complete ? 'is-complete' : ''}">
        <div class="progression-card-top">
          <span class="progression-tag">DIARIA</span>
          <span class="progression-state">${state}</span>
        </div>
        <h3>${mission.name}</h3>
        <p>${mission.description}</p>
        <div class="progression-progress" role="progressbar"
          aria-valuenow="${mission.progress}" aria-valuemin="0"
          aria-valuemax="${mission.target}">
          <span style="width:${percent}%"></span>
        </div>
        <div class="progression-card-bottom">
          <span>${mission.progress}/${mission.target}</span>
          <strong>+${mission.reward} NC</strong>
        </div>
      </article>
    `;
  }).join('')}
      </div>
    </section>
  `;

  const challenges = getChallengeView(progression.state);
  const categories = [...new Set(challenges.map(({ category }) => category))];
  challengeContainer.innerHTML = categories.map((category) => `
    <section class="progression-section">
      <div class="progression-heading">
        <h2>${category.toUpperCase()}</h2>
      </div>
      <div class="progression-grid">
        ${challenges.filter((challenge) => challenge.category === category)
    .map((challenge) => {
      const percent = Math.min(
        100,
        challenge.progress / challenge.goal.target * 100
      );
      const unlockNames = challenge.unlocks
        .map((id) => getStoreItem(id)?.name)
        .filter(Boolean);
      const status = challenge.claimed
        ? 'RECOMPENSA RECIBIDA'
        : challenge.complete
          ? 'COMPLETADO'
          : 'PENDIENTE';
      return `
        <article class="progression-card ${challenge.complete ? 'is-complete' : ''}">
          <div class="progression-card-top">
            <span class="progression-tag">${challenge.category.toUpperCase()}</span>
            <span class="progression-state">${status}</span>
          </div>
          <h3>${challenge.name}</h3>
          <p>${challenge.description}</p>
          <div class="progression-progress" role="progressbar"
            aria-valuenow="${challenge.progress}" aria-valuemin="0"
            aria-valuemax="${challenge.goal.target}">
            <span style="width:${percent}%"></span>
          </div>
          <div class="progression-card-bottom">
            <span>${challenge.progress}/${challenge.goal.target}</span>
            <strong>+${challenge.reward} NC</strong>
          </div>
          ${unlockNames.length
            ? `<small>Desbloquea: ${unlockNames.join(', ')}</small>`
            : ''}
        </article>
      `;
    }).join('')}
      </div>
    </section>
  `).join('');
}

function renderChampionship() {
  progression.wallet = playerWallet;
  progression.claimPendingRewards();
  playerWallet = progression.wallet;
  const container = document.getElementById('championshipContent');
  if (!container) return;
  const cup = progression.state.championship;
  const round = Math.min(cup.roundIndex + 1, CHAMPIONSHIP_TRACKS.length);
  const title = cup.status === 'not_started'
    ? 'Temporada lista'
    : cup.status === 'completed'
      ? 'Temporada completada'
      : `Carrera ${round} de ${CHAMPIONSHIP_TRACKS.length}`;
  const championNames = cup.championIds
    .map((id) => cup.standings.find((entry) => entry.id === id)?.name)
    .filter(Boolean);
  const cupUnlockNames = cup.unlocks
    .map((id) => getStoreItem(id)?.name)
    .filter(Boolean);
  const standingsRows = cup.standings.length
    ? cup.standings.map((entry) => `
      <tr>
        <td>${entry.position}.</td>
        <td>${escapeHtml(entry.name)}</td>
        <td>${entry.points}</td>
        <td>${entry.wins}</td>
      </tr>
    `).join('')
    : '<tr><td colspan="4">La clasificación se genera con resultados de carrera.</td></tr>';
  const raceRows = cup.races.map((race, index) => {
    const player = race.participants.find(({ id }) => id === 'player');
    const place = player?.position
      ? `${player.position}.º`
      : 'ABANDONO · 0 pts';
    return `
      <li>
        <span>${index + 1}. ${escapeHtml(
      getTrackDefinition(race.trackId).name
    )}</span>
        <strong>${place}</strong>
      </li>
    `;
  }).join('');
  const actionLabel = cup.status === 'in_progress'
    ? `▶ CONTINUAR · ${getTrackDefinition(
      CHAMPIONSHIP_TRACKS[cup.roundIndex]
    ).name}`
    : cup.status === 'completed'
      ? '↻ NUEVA TEMPORADA'
      : '▶ COMENZAR NEON CUP';
  const previousSeasons = progression.state.championshipHistory
    .slice()
    .reverse()
    .map((season, index) => {
      const champions = season.championIds
        .map((id) => season.standings.find((entry) => entry.id === id)?.name)
        .filter(Boolean)
        .map(escapeHtml)
        .join(' / ') || 'Sin campeón';
      return `<li>Temporada ${progression.state.championshipHistory.length - index}
        · ${champions} · posición del jugador: ${
        season.playerPosition ?? '—'
      }</li>`;
    }).join('');
  container.innerHTML = `
    <section class="cup-overview game-panel">
      <div class="progression-heading">
        <div>
          <span class="progression-tag">CAMPEONATO OFICIAL</span>
          <h2>${title}</h2>
          <p>NEON CITY → CYBER DESERT → PLASMA CIRCUIT</p>
        </div>
        <button class="primary" id="championshipAction">${actionLabel}</button>
      </div>
      <p class="note">Puntuación: 1.º 15 · 2.º 12 · 3.º 10 · 4.º 8 · 5.º o posterior 0. Un abandono (DNF) cuenta como carrera disputada y otorga 0 puntos.</p>
      ${cup.status === 'completed'
        ? `<p class="cup-champion">CAMPEÓN: ${
          escapeHtml(championNames.join(' / ') || 'Sin clasificación')
        }${cup.reward ? ` · Recompensa: ${cup.reward} NC` : ''}</p>`
        : ''}
      ${cup.status === 'completed' && cupUnlockNames.length
        ? `<p>Desbloqueos: ${cupUnlockNames.map(escapeHtml).join(', ')}</p>`
        : ''}
      <h3>CLASIFICACIÓN GENERAL</h3>
      <div class="cup-table-wrap">
        <table class="cup-table">
          <thead><tr><th>#</th><th>Piloto</th><th>Puntos</th><th>Victorias</th></tr></thead>
          <tbody>${standingsRows}</tbody>
        </table>
      </div>
      <h3>RESULTADOS REGISTRADOS</h3>
      <ol class="cup-race-list">${raceRows || '<li>Aún no hay carreras disputadas.</li>'}</ol>
      ${previousSeasons
        ? `<h3>TEMPORADAS ANTERIORES</h3><ol class="cup-race-list">${previousSeasons}</ol>`
        : ''}
    </section>
  `;
}

function renderPlayerProgression() {
  const container = document.getElementById('playerProgressionContent');
  if (!container) return;
  const profile = playerProgression.profile;
  const { stats } = profile;
  const level = levelForExperience(profile.xp);
  const favoriteVehicleId = playerProgression.favoriteVehicleId;
  const favoriteVehicle = favoriteVehicleId
    ? getVehicle(favoriteVehicleId).name
    : 'Aún sin datos';
  const statCards = [
    ['Carreras disputadas', stats.races],
    ['Carreras finalizadas', stats.finishedRaces],
    ['Victorias', stats.wins],
    ['Podios', stats.podiums],
    ['Vueltas válidas', stats.laps],
    ['Colisiones', stats.collisions],
    ['Adelantamientos', stats.overtakes],
    ['Saltos aterrizados', stats.jumps],
    ['Obstáculos evitados', stats.obstaclesAvoided],
    ['Tiempo con nitro', `${Math.floor(stats.nitroSeconds)} s`],
    ['Distancia recorrida', `${(stats.distanceMeters / 1000).toFixed(1)} km`],
    ['Tiempo de carrera', `${Math.floor(stats.timePlayedSeconds / 60)} min`],
    ['Saldo Neon Coins', `${playerWallet.balance} NC`],
    ['NC ganadas', `${playerWallet.totalEarned} NC`],
    ['NC gastadas', `${playerWallet.totalSpent} NC`]
  ];
  const records = TRACKS.map(({ id, name }) => {
    const record = profile.records[id];
    return `
      <tr>
        <td>${escapeHtml(name)}</td>
        <td>${record?.bestLap ? `${record.bestLap.toFixed(2)} s` : '—'}</td>
        <td>${record?.bestRace ? `${record.bestRace.toFixed(2)} s` : '—'}</td>
        <td>${record?.bestPosition ? `${record.bestPosition}.º` : '—'}</td>
        <td>${record?.topSpeedKmh ? `${record.topSpeedKmh} km/h` : '—'}</td>
      </tr>
    `;
  }).join('');
  const descriptions = {
    race_started: 'Carrera iniciada',
    race_finished: 'Carrera finalizada',
    race_abandoned: 'Carrera abandonada',
    lap_completed: 'Vuelta válida',
    collision: 'Colisión',
    overtake: 'Adelantamiento',
    jump_landed: 'Salto aterrizado',
    obstacle_avoided: 'Obstáculo evitado',
    xp: 'Experiencia obtenida'
  };
  const history = profile.history.slice().reverse()
    .filter(({ type }) => Object.hasOwn(descriptions, type))
    .slice(0, 8)
    .map((entry) => `
      <li>
        <span>${descriptions[entry.type]}${
          entry.trackId
            ? ` · ${escapeHtml(getTrackDefinition(entry.trackId).name)}`
            : ''
        }</span>
        <strong>${
          entry.type === 'xp'
            ? `+${entry.amount} XP`
            : entry.elapsedTime
              ? `${entry.elapsedTime.toFixed(2)} s`
              : entry.position
                ? `${entry.position}.º`
                : new Date(entry.timestamp).toLocaleDateString('es-ES')
        }</strong>
      </li>
    `).join('');

  container.innerHTML = `
    <section class="player-level-panel">
      <div class="player-profile-heading">
        <div>
          <span class="progression-tag">NIVEL ${level.level}</span>
          <h2>${escapeHtml(profile.alias)}</h2>
          <p>Vehículo más utilizado: ${escapeHtml(favoriteVehicle)}</p>
        </div>
        <form id="playerAliasForm" class="player-alias-form">
          <label for="playerAlias">Alias del piloto</label>
          <div>
            <input id="playerAlias" name="alias" maxlength="24"
              value="${escapeHtml(profile.alias)}" autocomplete="nickname">
            <button type="submit" class="secondary">GUARDAR</button>
          </div>
          <p id="playerAliasMessage" aria-live="polite"></p>
        </form>
      </div>
      <div class="player-xp-summary">
        <div class="progression-progress" role="progressbar"
          aria-label="Experiencia del nivel"
          aria-valuenow="${level.currentXp}" aria-valuemin="0"
          aria-valuemax="${level.requiredXp}">
          <span style="width:${level.progress}%"></span>
        </div>
        <div><strong>${level.currentXp} / ${level.requiredXp} XP</strong>
          <span>${profile.xp} XP totales</span></div>
      </div>
    </section>
    <section class="player-stat-grid">
      ${statCards.map(([label, value]) => `
        <article class="player-stat-card">
          <span>${label}</span><strong>${value}</strong>
        </article>
      `).join('')}
    </section>
    <section class="player-data-panel">
      <h2>RÉCORDS POR CIRCUITO</h2>
      <div class="cup-table-wrap">
        <table class="cup-table player-record-table">
          <thead><tr><th>Circuito</th><th>Mejor vuelta</th>
            <th>Mejor carrera</th><th>Mejor posición</th>
            <th>Velocidad punta</th></tr></thead>
          <tbody>${records}</tbody>
        </table>
      </div>
    </section>
    <section class="player-data-panel">
      <h2>ACTIVIDAD RECIENTE</h2>
      <ol class="player-history-list">${
        history || '<li>Aún no hay eventos registrados.</li>'
      }</ol>
    </section>
    <p class="note">El progreso se guarda localmente en este navegador y puede
      modificarse desde el cliente; no es una cuenta ni una protección contra
      manipulación.</p>
  `;
}

function getStoreStatus(item) {
  const owned = playerWallet.inventory.includes(item.id);
  if (item.effect.category) {
    const currentLevel = playerWallet.upgrades[item.effect.category] ?? 0;
    if (owned || item.effect.level <= currentLevel) return 'installed';
    return item.effect.level === currentLevel + 1 ? 'available' : 'locked';
  }
  if (!owned) return 'available';
  const key = getItemEquipmentKey(item);
  return key && playerWallet.equipment[key] === item.id
    ? 'equipped'
    : 'owned';
}

function previewStoreItem(item) {
  if (!garageView) return;
  const current = getWalletCustomization(playerWallet);
  if (item.category === 'vehicles') {
    garageView.selectVehicle(item.effect.value, false);
  } else if (item.effect.field) {
    const field = item.effect.field;
    if (field === 'vehicleId') {
      garageView.selectVehicle(item.effect.value, false);
    } else {
      const profileField = field;
      garageView.updateCustomization({
        ...current.customization,
        [profileField]: item.effect.value
      });
    }
  }
  const detail = document.getElementById('storePreviewDetail');
  if (detail) {
    let stats = '';
    if (item.effect.category) {
      const base = getVehicle(current.vehicleId);
      const preview = getUpgradePreview(
        base,
        item.effect.category,
        item.effect.level
      );
      stats = Object.keys(preview)
        .filter((key) => preview[key] !== base[key])
        .map((key) => `${key}: ${Math.round((preview[key] ?? 0) * 100)}`)
        .join(' · ');
    }
    detail.textContent = `${item.name}: ${item.description}` +
      (stats ? ` Vista de estadísticas: ${stats}.` : '');
  }
}

function renderStore() {
  const categorySelect = document.getElementById('storeCategory');
  const grid = document.getElementById('storeGrid');
  if (!categorySelect || !grid) return;
  if (!categorySelect.options.length) {
    categorySelect.innerHTML = STORE_CATEGORIES.map(({ id, label }) =>
      `<option value="${id}">${label}</option>`
    ).join('');
  }
  const category = categorySelect.value || 'all';
  const items = STORE_ITEMS.filter((item) =>
    category === 'all' || item.category === category
  );
  grid.innerHTML = items.map((item) => {
    const state = getStoreStatus(item);
    const owned = state === 'owned' || state === 'equipped' ||
      state === 'installed';
    const action = owned ? 'equip' : 'buy';
    const disabled = state === 'installed' || state === 'equipped' ||
      (state === 'locked' && !owned) ||
      (!owned && playerWallet.balance < item.price);
    const statusText = {
      available: 'Disponible',
      locked: 'Desbloquea el nivel anterior',
      owned: 'En inventario',
      equipped: 'Equipado',
      installed: 'Instalada'
    }[state];
    const actionText = state === 'equipped' || state === 'installed'
      ? statusText
      : state === 'locked'
        ? 'Bloqueado'
        : state === 'owned'
          ? 'Equipar'
          : playerWallet.balance < item.price
            ? 'Saldo insuficiente'
            : `Comprar · ${item.price} NC`;
    const colorPreview = /^#[\da-f]{6}$/i.test(item.preview.color ?? '')
      ? item.preview.color
      : '#00eaff';
    return `
      <article class="store-item" data-shop-item="${item.id}">
        <div class="store-item-preview ${item.preview.kind}"
             style="--preview-color:${colorPreview}">
          <span>${item.category === 'vehicles' ? '🏎️'
      : item.category === 'upgrades' ? '⚙'
        : item.category === 'wheels' ? '◉'
          : item.category === 'spoilers' ? '▰'
            : item.category === 'liveries' ? '✦'
              : '◆'}</span>
        </div>
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <span class="store-item-status">${statusText}</span>
        <button data-shop-action="${action}"
                data-shop-item-id="${item.id}"
                ${disabled ? 'disabled' : ''}>${actionText}</button>
      </article>
    `;
  }).join('');
  renderWallet();
}

function syncProfileFromStoreItem(item) {
  if (item.effect.field === 'vehicleId') {
    updatePlayerProfile({ vehicleId: item.effect.value });
  } else if (item.effect.field) {
    updatePlayerProfile({
      customization: { [item.effect.field]: item.effect.value }
    });
  }
}

function handleStoreAction(action, itemId) {
  const item = STORE_ITEMS.find((candidate) => candidate.id === itemId);
  if (!item) return;
  const result = action === 'buy'
    ? purchaseWalletItem(playerWallet, itemId)
    : equipWalletItem(playerWallet, itemId);
  const status = document.getElementById('storeMessage');
  if (!result.ok) {
    if (status) status.textContent = result.error;
    return;
  }
  if (!saveNeonWallet(result.wallet)) {
    if (status) status.textContent =
      'No se pudo guardar la transacción; no se aplicó el cambio.';
    return;
  }
  playerWallet = result.wallet;
  syncProfileFromStoreItem(item);
  if (status) status.textContent = action === 'buy'
    ? `Compra confirmada: ${item.name}.`
    : `${item.name} equipado.`;
  renderStore();
}

function getOwnedVehicleIds() {
  return VEHICLES
    .filter(({ id }) => isVehicleOwned(playerWallet, id))
    .map(({ id }) => id);
}

function fillVehicleSelect(select, selectedId, availableIds = getOwnedVehicleIds()) {
  if (!select) return;
  const ownedIds = new Set(availableIds);
  const vehicles = VEHICLES.filter(({ id }) => ownedIds.has(id));
  select.innerHTML = vehicles.map(({ id, name }) =>
    `<option value="${id}">${name}</option>`
  ).join('');
  select.value = ownedIds.has(selectedId)
    ? selectedId
    : getWalletCustomization(playerWallet).vehicleId;
}

function fillCosmeticSelect(selectId, category, selectedValue) {
  const select = document.getElementById(selectId);
  if (!select) return;
  const owned = STORE_ITEMS.filter((item) =>
    item.category === category &&
    playerWallet.inventory.includes(item.id)
  );
  const hasSelection = owned.some((item) =>
    item.effect.value === selectedValue
  );
  const legacyOption = hasSelection || selectedValue === undefined
    ? ''
    : `<option value="${selectedValue}">Personalización anterior</option>`;
  select.innerHTML = legacyOption + owned.map((item) =>
    `<option value="${item.effect.value}">${item.name}</option>`
  ).join('');
  select.value = hasSelection || legacyOption
    ? selectedValue
    : owned[0]?.effect.value ?? '';
}

function createTrackPreview(trackId) {
  const bounds = getTrackBounds(trackId);
  const margin = 4;
  const width = bounds.maxX - bounds.minX;
  const height = bounds.maxZ - bounds.minZ;
  const points = Array.from({ length: 181 }, (_, index) =>
    getTrackPoint(index / 180, trackId)
  );
  const coordinates = points.map((point) => [
    margin + (point.x - bounds.minX) / width * (160 - margin * 2),
    margin + (point.z - bounds.minZ) / height * (112 - margin * 2)
  ]);
  const path = coordinates.map(([x, y], index) =>
    `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
  ).join(' ') + ' Z';
  const track = getTrackDefinition(trackId);
  return `<svg viewBox="0 0 160 120" role="img" aria-label="${track.name} track">
    <path d="${path}" fill="none" stroke="#15152a" stroke-width="14" stroke-linejoin="round"/>
    <path d="${path}" fill="none" stroke="${track.accent}" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="${coordinates[0][0]}" cy="${coordinates[0][1]}" r="3" fill="#fff"/>
  </svg>`;
}

function renderTrackPreviews(root = uiContainer) {
  for (const track of TRACKS) {
    const preview = root.querySelector(`[data-track-preview="${track.id}"]`);
    if (preview) preview.innerHTML = createTrackPreview(track.id);
  }

  const inspector = root.querySelector('[data-track-inspector]');
  if (!inspector) return;

  const renderInspector = (trackId) => {
    const track = getTrackDefinition(trackId);
    const featureLabels = {
      ramp: 'Rampa de salto',
      boost: 'Zona de impulso',
      sand: 'Terreno de baja tracción'
    };
    const features = track.zones.map((zone) =>
      featureLabels[zone.type] ?? zone.type
    );
    const selectedCard = root.querySelector(
      `[data-track-card="${track.id}"]`
    );
    root.querySelectorAll('[data-track-card]').forEach((card) => {
      card.classList.toggle('is-inspected', card === selectedCard);
    });

    inspector.innerHTML = `
      <span class="track-inspector-kicker">TELEMETRÍA DEL CIRCUITO</span>
      <h2>${track.name}</h2>
      <div class="track-preview track-preview-large">
        ${createTrackPreview(track.id)}
      </div>
      <p class="track-inspector-description">${track.description}</p>
      <div class="track-spec-grid">
        <div><span>Longitud</span><strong>${Math.round(
          getTrackLength(track.id)
        )} m</strong></div>
        <div><span>Ancho</span><strong>${track.width} m</strong></div>
        <div><span>Dificultad</span><strong>${track.difficulty}</strong></div>
        <div><span>Sectores</span><strong>${
          track.checkpoints.length
        }</strong></div>
      </div>
      <div class="track-inspector-features">
        <span>ELEMENTOS DEL TRAZADO</span>
        <p>${features.join(' · ') || 'Trazado estándar'}</p>
      </div>
      <button class="primary" type="button"
        data-start-track="${track.id}">PREPARAR CARRERA</button>
    `;
  };

  for (const card of root.querySelectorAll('[data-track-card]')) {
    const activate = () => renderInspector(card.dataset.trackCard);
    card.addEventListener('pointerenter', activate);
    card.addEventListener('focusin', activate);
    card.addEventListener('pointerdown', activate);
  }

  const initialTrack = TRACKS.some(({ id }) =>
    id === playerProfile.selectedTrack
  ) ? playerProfile.selectedTrack : TRACKS[0].id;
  renderInspector(initialTrack);
}

function updateRaceTrackSummary() {
  const trackId = document.getElementById('raceTrack')?.value;
  const summary = document.getElementById('raceTrackSummary');
  if (!summary || !trackId) return;
  const track = getTrackDefinition(trackId);
  summary.innerHTML = `${createTrackPreview(trackId)}
    <strong>${track.name} · ${track.difficulty}</strong>
    <span>${track.description}</span>`;
  updateRaceConfigurationSummary();
}

function updateRaceConfigurationSummary() {
  const target = document.getElementById('raceConfigurationSummary');
  if (!target) return;
  const vehicle = getVehicle(
    document.getElementById('raceVehicle')?.value ??
      playerProfile.vehicleId
  );
  const track = getTrackDefinition(
    document.getElementById('raceTrack')?.value ??
      playerProfile.selectedTrack
  );
  const difficulty = document.getElementById('raceDifficulty');
  const rivals = document.getElementById('raceRivals');
  const laps = document.getElementById('raceLaps');
  target.textContent =
    `${vehicle.name} · ${track.name} · ` +
    `${difficulty?.selectedOptions[0]?.text ?? 'Normal'} · ` +
    `${rivals?.selectedOptions[0]?.text ?? '3 rivales'} · ` +
    `${laps?.selectedOptions[0]?.text ?? '3 vueltas'}`;
}

function updateGarageStats(vehicleId = playerProfile.vehicleId) {
  const target = document.getElementById('garageStats');
  if (!target) return;
  if (currentScreen === 'educationGarage') {
    const vehicle = getVehicle(vehicleId);
    target.innerHTML = `
      <dl class="edu-spec-list">
        <div><dt>Longitud del modelo</dt><dd>${vehicle.length.toFixed(2)} m</dd></div>
        <div><dt>Ancho del modelo</dt><dd>${vehicle.width.toFixed(2)} m</dd></div>
        <div><dt>Batalla del modelo</dt><dd>${vehicle.wheelbase.toFixed(2)} m</dd></div>
      </dl><p class="edu-muted">Dimensiones de la malla procedural; no son especificaciones homologadas.</p>`;
    const upgrades = document.getElementById('garageUpgrades');
    if (upgrades) upgrades.textContent = 'Los atributos de carrera y las mejoras arcade no se aplican a la práctica educativa.';
    return;
  }
  const vehicle = applyUpgrades(
    getVehicle(vehicleId),
    playerWallet.upgrades
  );
  const labels = [
    ['Velocidad máxima', vehicle.maxSpeed],
    ['Aceleración', vehicle.acceleration],
    ['Control', vehicle.handling],
    ['Estabilidad', vehicle.stability],
    ['Potencia de nitro', vehicle.nitro]
  ];
  target.innerHTML = labels.map(([label, value]) => `
    <div class="garage-stat">
      <span>${label}</span>
      <strong>${Math.round(value * 100)}</strong>
      <i><b style="width:${Math.min(100, value / 1.2 * 100)}%"></b></i>
    </div>
  `).join('');
  const upgrades = document.getElementById('garageUpgrades');
  if (upgrades) {
    upgrades.textContent = UPGRADE_CATEGORIES.map(({ id, label }) =>
      `${label}: nivel ${playerWallet.upgrades[id] ?? 0}`
    ).join(' · ');
  }
}

function setBackendStatus(status) {
  backendStatus = status;
  backendSimulationActive = status === 'simulating';

  document.querySelectorAll('.backend-connection').forEach((element) => {
    element.dataset.state = status;
    element.textContent = status === 'simulating'
      ? 'SIMULANDO'
      : status === 'connected'
        ? element.id === 'raceBackendStatus'
          ? 'BACKEND CONECTADO'
          : 'CONECTADO'
        : status === 'error'
          ? 'ERROR'
          : 'DESCONECTADO';
  });
}

async function checkBackendConnection() {
  if (backendSimulationActive) return;

  try {
    await backendClient.health();
    backendPollState.attempts = 0;
    backendPollState.delay = 3000;
    if (backendStatus === 'disconnected') {
      setBackendStatus('connected');
    }
  } catch {
    backendPollState.attempts += 1;
    backendPollState.delay = Math.min(
      30000,
      3000 * Math.pow(2, Math.min(backendPollState.attempts, 4))
    );
    setBackendStatus('disconnected');
  }
}

function renderScreen(screenName) {
  if (!screens[screenName]) {
    console.error(`Pantalla desconocida: ${screenName}`);
    return;
  }

  if (screenName !== currentScreen && activeRace && screenName !== 'race') {
    activeRace.destroy();
    activeRace = null;
    raceContainer.style.display = 'none';
    sceneContainer.style.display = 'block';
  }

  if (urbanPractice) {
    urbanPractice.destroy();
    urbanPractice = null;
    urbanPracticeMountToken += 1;
  }
  if (menuBackdropCleanup) {
    menuBackdropCleanup();
    menuBackdropCleanup = null;
  }
  if (screenName !== currentScreen) urbanPracticeMountToken += 1;

  if (screenName !== currentScreen) {
    previousScreen = currentScreen;
  }

  if (currentScreen === 'multiplayer' && screenName !== 'multiplayer' &&
      screenName !== 'race' && multiplayerClient.room) {
    multiplayerClient.leaveRoom();
  }

  currentScreen = screenName;
  garageView?.destroy();
  garageView = null;
  parallelLab?.destroy();
  parallelLab = null;
  uiContainer.innerHTML = screens[screenName];
  uiContainer.dataset.screen = screenName;
  if (screenName === 'welcome') {
    menuBackdropCleanup = mountMenuRoadBackdrop(uiContainer);
    syncMenuSettingsDialog();
  }
  if (screenName === 'geographicPractice') {
    const route = ROUTES.find(({ id }) => id === selectedGeographicRouteId) ?? ROUTES[0];
    selectedGeographicRouteId = route.id;
    const geographicRoot = uiContainer.querySelector('[data-geographic-root]');
    geographicRoot.dataset.routeId = route.id;
    const routeName = geographicRoot.querySelector('[data-route-name]');
    if (routeName) routeName.textContent = route.name;
    const routeStatus = geographicRoot.querySelector('.edu-drive__header .edu-status');
    if (routeStatus) routeStatus.textContent = `Vista previa geográfica · ${Math.round(route.distanceKm * 1000)} m · OSM`;
    const progress = geographicRoot.querySelector('.edu-drive__nav progress');
    if (progress) progress.max = Math.round(route.distanceKm * 1000);
    const position = geographicRoot.querySelector('[data-position]');
    if (position) position.textContent = `0 / ${Math.round(route.distanceKm * 1000)} m`;
  }
  if (screenName === 'studyGuideEntry') {
    const mountToken = ++urbanPracticeMountToken;
    drivingSchoolProgress = loadDrivingSchoolProgress();
    import('./components/StudyGuide.js').then(({ mountStudyGuide }) => {
      if (currentScreen !== 'studyGuideEntry' || mountToken !== urbanPracticeMountToken) return;
      mountStudyGuide(uiContainer, drivingSchoolProgress, {
        initialChapterId: pendingStudyChapterId,
        markViewed: (progress, chapterId) => markStudyLessonViewed(progress, chapterId),
        markStudied: (progress, chapterId) => markStudyLessonStudied(progress, chapterId),
        onProgressChange: (progress) => {
          drivingSchoolProgress = progress;
          saveDrivingSchoolProgress(progress);
        }
      });
      pendingStudyChapterId = null;
    }).catch((error) => console.error('No se pudo cargar la guía de estudio:', error));
  }
  if (screenName === 'theoreticalExam') {
    const mountToken = ++urbanPracticeMountToken;
    drivingSchoolProgress = loadDrivingSchoolProgress();
    import('./components/TheoryExam.js').then(({ mountTheoryExam }) => {
      if (currentScreen !== 'theoreticalExam' || mountToken !== urbanPracticeMountToken) return;
      mountTheoryExam(uiContainer, drivingSchoolProgress, {
        onProgressChange: ({ type, attempt }) => {
          if (type !== 'record-theory-exam') return null;
          const updated = recordTheoryExamAttempt(drivingSchoolProgress, attempt);
          if (!saveDrivingSchoolProgress(updated)) return null;
          drivingSchoolProgress = updated;
          return updated;
        },
        onStudyChapter: (chapterId) => {
          pendingStudyChapterId = chapterId;
          showScreen('studyGuideEntry');
        }
      });
    }).catch((error) => console.error('No se pudo cargar el examen teórico:', error));
  }
  const educationHeading = uiContainer.querySelector('.edu-screen h1');
  if (educationHeading) {
    educationHeading.tabIndex = -1;
    educationHeading.focus({ preventScroll: true });
  }
  uiContainer.style.setProperty(
    '--screen-background',
    `url("${SCREEN_BACKGROUND_PATHS[screenName] ??
      SCREEN_BACKGROUND_PATHS.home}")`
  );
  if (screenName === 'laboratory' || screenName === 'educationLaboratory') {
    parallelLab = mountParallelLab(uiContainer, {
      client: backendClient,
      setStatus: setBackendStatus
    });
  }
  if (screenName === 'urbanPractice') {
    const mountToken = ++urbanPracticeMountToken;
    import('./app/UrbanPracticeController.js').then(({ UrbanPracticeController }) => {
      if (currentScreen !== 'urbanPractice' || mountToken !== urbanPracticeMountToken) return;
      const trainingSelect = uiContainer.querySelector('[data-training-traffic-mode]');
      if (pendingSchoolLaunch && trainingSelect) {
        trainingSelect.value = pendingSchoolLaunch.mode;
        trainingSelect.disabled = true;
        trainingSelect.setAttribute('aria-label', 'Escenario fijado por la lección escolar');
      }
      urbanPractice = new UrbanPracticeController(uiContainer.querySelector('[data-urban-root]'), {
        trainingContext: pendingSchoolLaunch,
        trainingContextForExercise: (mode) => {
          const lesson = SCHOOL_LESSONS.find((entry) => entry.id === 'stop' && mode === 'none') ??
            SCHOOL_LESSONS.find((entry) => entry.mode === mode);
          return lesson ? { lessonId: lesson.id, mode, integral: false } : null;
        },
        audioManager,
        onExit: (reason) => {
          if (reason === 'exit') {
            showScreen('welcome');
            pendingSchoolLaunch = null;
          }
        },
        onResult: (context, summary, status) => recordSchoolResult(context, summary, status),
        playHorn: () => audioManager.playSfx('horn')
      });
    }).catch((error) => console.error('No se pudo cargar la conducción urbana:', error));
  }
  if (screenName === 'geographicPractice') {
    const mountToken = ++urbanPracticeMountToken;
    const route = ROUTES.find(({ id }) => id === selectedGeographicRouteId) ?? ROUTES[0];
    Promise.all([
      import('./app/UrbanPracticeController.js'),
      import('./simulator/geography/GeographicWorldLoader.js'),
      import('./components/GeographicDrivingView.js'),
      import('./simulator/world/BuildingGenerator.js'),
      import('./simulator/driving/RoadSurface.js')
    ]).then(async ([{ UrbanPracticeController }, { loadGeographicWorld }, { GeographicDrivingView }, { pointInFootprint }, { isWithinRoadNetwork }]) => {
      if (currentScreen !== 'geographicPractice' || mountToken !== urbanPracticeMountToken) return;
      const world = await loadGeographicWorld({ mapUrl: route.geometry, expectedRouteId: route.id });
      if (currentScreen !== 'geographicPractice' || mountToken !== urbanPracticeMountToken) return;
      const routePath = world.routePath;
      // Place the practice start a short distance inside the same OSM candidate
      // route so the first view is beyond the junction mouth and the car begins
      // on a stable road segment. The source route geometry is left untouched.
      const startOffsetM = Math.min(16, routePath.lengthM * 0.08);
      const path = sliceRoutePathAtDistance(routePath.coordinatesLocalXZ, startOffsetM);
      const dx = path[1].x - path[0].x, dz = path[1].z - path[0].z;
      const xs = path.map(({ x }) => x), zs = path.map(({ z }) => z), margin = 45;
      const scenario = { id: `${route.id}-candidate`, routeName: route.name,
        startName: route.start, destinationName: route.destination,
        start: { ...path[0], heading: Math.atan2(dx, -dz) }, destination: { ...path.at(-1), radiusM: 4 },
        path, distanceM: Math.round(routePath.lengthM - startOffsetM),
        bounds: { minX: Math.min(...xs) - margin, maxX: Math.max(...xs) + margin,
          minZ: Math.min(...zs) - margin, maxZ: Math.max(...zs) + margin } };
      urbanPractice = new UrbanPracticeController(uiContainer.querySelector('[data-geographic-root]'), {
        routeId: route.id, scenario, viewFactory: (host) => new GeographicDrivingView(host, world, { quality: playerProfile.quality }),
        audioManager,
        onExit: (reason) => { if (reason === 'exit') showScreen('welcome'); },
        collisionTest: (state) => !isWithinRoadNetwork(state, world.roads) || world.buildings.some(({ footprint }) => pointInFootprint([state.x, state.z], footprint)),
        playHorn: () => audioManager.playSfx('horn')
      });
    }).catch((error) => console.error('No se pudo cargar el prototipo geográfico:', error));
  }

  if (screenName === 'quickRace') {
    const mode = uiContainer.querySelector('#raceSimulationMode');
    const threads = uiContainer.querySelector('#raceSimulationThreads');
    const processes = uiContainer.querySelector('#raceSimulationProcesses');
    const updateModeControls = () => {
      threads.disabled = mode.value !== 'openmp';
      processes.disabled = mode.value !== 'mpi';
    };
    mode.addEventListener('change', updateModeControls);
    updateModeControls();
    fillVehicleSelect(
      document.getElementById('raceVehicle'),
      playerProfile.vehicleId
    );
    document.getElementById('raceTrack').value = playerProfile.selectedTrack;
    updateRaceTrackSummary();
    document.getElementById('raceTrack')
      .addEventListener('change', updateRaceTrackSummary);
    for (const id of [
      'raceVehicle', 'raceDifficulty', 'raceRivals', 'raceLaps'
    ]) {
      document.getElementById(id).addEventListener(
        'change',
        updateRaceConfigurationSummary
      );
    }
  }

  if (screenName === 'multiplayer') {
    initializeMultiplayerScreen();
    renderMultiplayerRoom();
  }

  if (screenName === 'garage' || screenName === 'educationGarage') {
    const garageVehicleIds = screenName === 'educationGarage'
      ? VEHICLES.map(({ id }) => id)
      : getOwnedVehicleIds();
    fillVehicleSelect(
      document.getElementById('garageVehicle'),
      playerProfile.vehicleId,
      garageVehicleIds
    );
    fillCosmeticSelect(
      'garageBodyColor', 'paint', playerProfile.customization.bodyColor
    );
    fillCosmeticSelect(
      'garageNeonColor', 'neon', playerProfile.customization.neonColor
    );
    fillCosmeticSelect(
      'garageWheelStyle', 'wheels', playerProfile.customization.wheelStyle
    );
    fillCosmeticSelect(
      'garageLivery', 'liveries', playerProfile.customization.livery
    );
    fillCosmeticSelect(
      'garageSpoiler', 'spoilers', playerProfile.customization.spoiler
    );
    updateGarageStats();
    garageView = new GarageView(
      document.getElementById('garagePreview'),
      playerProfile,
      {
        availableVehicleIds: garageVehicleIds,
        onProfileChange: (profile) => {
          updatePlayerProfile(profile);
          updateGarageStats(profile.vehicleId);
        }
      }
    );
  }

  if (screenName === 'economy') {
    renderStore();
    garageView = new GarageView(
      document.getElementById('storePreviewCanvas'),
      {
        ...playerProfile,
        ...getWalletCustomization(playerWallet)
      },
      { availableVehicleIds: VEHICLES.map(({ id }) => id) }
    );
  }

  if (screenName === 'tracks') {
    renderTrackPreviews();
  }

  if (screenName === 'challenges') {
    renderChallenges();
  }

  if (screenName === 'championship') {
    renderChampionship();
  }

  if (screenName === 'stats') {
    renderPlayerProgression();
  }

  if (screenName === 'settings' || screenName === 'educationSettings') {
    const quality = document.getElementById('graphicsQuality');
    const master = document.getElementById('masterVolume');
    const music = document.getElementById('musicVolume');
    const effects = document.getElementById('effectsVolume');
    const engine = document.getElementById('engineVolume');
    const environment = document.getElementById('environmentVolume');
    const mute = document.getElementById('muteAudio');
    const shuffle = document.getElementById('shuffleMusic');

    quality.value = playerProfile.quality;
    master.value = audioManager.settings.master;
    music.value = audioManager.settings.music;
    effects.value = audioManager.settings.effects;
    if (engine) engine.value = audioManager.settings.engine;
    if (environment) environment.value = audioManager.settings.environment;
    mute.checked = audioManager.settings.muted;
    shuffle.checked = Boolean(audioManager.settings.shuffle);
    document.getElementById('graphicsQualityDescription').textContent =
      `${getQualityProfile(playerProfile.quality).label}: resolución, sombras, distancia de dibujado y decoración ajustadas.`;
  }
}

function renderDrivingSchool() {
  drivingSchoolProgress = loadDrivingSchoolProgress();
  const fundamentalsOpen = ['controls', 'stop', 'yield'].some((id) => drivingSchoolProgress.lessons[id]?.status === 'completed');
  const urbanOpen = ['turn', 'intersection', 'roundabout'].some((id) => drivingSchoolProgress.lessons[id]?.status === 'completed');
  for (const moduleId of ['fundamentals', 'urban', 'parking', 'practical']) {
    const progress = moduleProgress(drivingSchoolProgress, moduleId);
    const progressLabel = uiContainer.querySelector('[data-school-module-progress="' + moduleId + '"]');
    if (progressLabel) progressLabel.textContent = 'Progreso: ' + progress.done + '/' + progress.total + ' · ' + progress.percent + '%';
    const host = uiContainer.querySelector('[data-school-lessons="' + moduleId + '"]');
    if (!host) continue;
    host.replaceChildren();
    for (const lesson of SCHOOL_LESSONS.filter((entry) => entry.module === moduleId)) {
      const record = drivingSchoolProgress.lessons[lesson.id];
      const card = document.createElement('article');
      card.className = 'edu-school__lesson';
      const title = document.createElement('h3'); title.textContent = lesson.title;
      const description = document.createElement('p'); description.textContent = lesson.description;
      const status = document.createElement('small');
      status.textContent = record ? (record.status === 'completed' ? 'Completado' : record.status === 'needs-practice' ? 'Requiere práctica' : 'En progreso') : 'No iniciado';
      if (record?.attempts) status.textContent += ' · ' + record.attempts + ' intentos · último ' + (record.lastScore ?? '—') + '/100 · mejor ' + (record.bestScore ?? '—') + '/100';
      const button = document.createElement('button'); button.type = 'button'; button.className = 'edu-button edu-button--secondary';
      const unlocked = moduleId === 'fundamentals' || (moduleId === 'urban' && fundamentalsOpen) || (moduleId === 'parking' && urbanOpen) || moduleId === 'practical';
      button.dataset.schoolLesson = lesson.id; button.disabled = !unlocked;
      button.textContent = !unlocked ? 'Completa una lección anterior para desbloquear' : record?.attempts ? 'Repetir práctica' : 'Iniciar lección';
      card.append(title, description, status, button); host.append(card);
    }
  }
  const historyHost = uiContainer.querySelector('[data-school-history]');
  if (historyHost) {
    historyHost.replaceChildren();
    const entries = drivingSchoolProgress.history.slice(-8).reverse();
    if (!entries.length) { const empty = document.createElement('p'); empty.textContent = 'Aún no hay prácticas guardadas.'; historyHost.append(empty); }
    for (const entry of entries) {
      const lesson = SCHOOL_LESSONS.find((item) => item.id === entry.lessonId);
      const row = document.createElement('p');
      row.textContent = (lesson?.title ?? entry.lessonId) + ' · ' +
        (entry.conePractice?.status === 'failed' ? `Prueba reprobada · ${entry.conePractice.opportunitiesUsed}/2 oportunidades · ${entry.conePractice.contactCount} contactos` : entry.status === 'completed' ? entry.score + '/100' + (entry.exerciseCompleted ? '' : ' · Requiere práctica') : entry.status === 'failed' ? 'Reprobada' : 'Abandonada') +
        ' · ' + (entry.errors?.length ?? 0) + ' errores · ' + (entry.correctActions?.length ?? 0) + ' acciones correctas · ' +
        new Date(entry.at).toLocaleString();
      historyHost.append(row);
    }
  }
  const integralLabel = uiContainer.querySelector('[data-integral-progress]');
  const run = drivingSchoolProgress.integral;
  if (integralLabel && run?.results?.length) {
    const summary = integralSummary(run.results);
    integralLabel.textContent = run.active ? 'Secuencia en curso · ' + summary.completed + '/' + summary.total + ' · promedio global ' + summary.score + '/100' :
      run.completedAt ? 'Última secuencia · ' + summary.completed + '/' + summary.total + ' · resultado ' + summary.score + '/100' : integralLabel.textContent;
  }
}

function recordSchoolResult(context, summary, status = 'completed') {
  const lessonId = typeof context === 'string' ? context : context?.lessonId;
  if (!lessonId) return;
  const eventTypes = [...(summary?.events ?? []), ...(summary?.positive ?? [])].map((event) => event.type);
  const requiredEvents = {
    controls: ['stop-sign-stopped', 'stop-sign-completed'], stop: ['stop-sign-completed'],
    yield: ['yield-completed', 'yield-clear'], turn: ['turn-completed'],
    intersection: ['turn-completed'], roundabout: ['roundabout-exit'],
    parking: ['parking-completed'], parallel: ['parking-completed'], reverse: ['parking-completed'],
    'cone-parking-battery': ['cone-practice-completed'], 'cone-parking-parallel': ['cone-practice-completed'],
    'cone-parking-reverse': ['cone-practice-completed'], 'cone-slalom': ['cone-practice-completed'], 'cone-precision': ['cone-practice-completed']
  }[lessonId] ?? [];
  const exerciseCompleted = requiredEvents.some((type) => eventTypes.includes(type));
  const durationSeconds = urbanPractice?.session?.startedAt && urbanPractice?.session?.finishedAt
    ? (urbanPractice.session.finishedAt - urbanPractice.session.startedAt) / 1000 : 0;
  drivingSchoolProgress = recordDrivingSchoolResult(drivingSchoolProgress, {
    lessonId, id: urbanPractice?.session?.id, status, durationSeconds, exerciseCompleted,
    score: summary?.score ?? 0, verifiedRuleEvents: summary?.verifiedRuleEvents ?? 0,
    simulatedExerciseEvents: summary?.simulatedExerciseEvents ?? 0, positiveActions: summary?.positiveActions ?? 0,
    eventTypes: [...(summary?.events ?? []), ...(summary?.positive ?? [])].map((event) => event.type),
    errors: (summary?.events ?? []).filter((event) => event.points < 0).map((event) => event.type),
    correctActions: (summary?.positive ?? []).map((event) => event.type), conePractice: summary?.conePractice ?? null
  });
  saveDrivingSchoolProgress(drivingSchoolProgress);
  if (pendingSchoolLaunch?.integral) {
    const integral = drivingSchoolProgress.integral ?? { stageIndex: 0, results: [], active: true, completedAt: null };
    const stage = INTEGRAL_SEQUENCE[integral.stageIndex];
    if (stage === lessonId && status === 'completed') {
        integral.results.push({
          lessonId, score: summary?.score ?? 0, status, exerciseCompleted,
          errors: (summary?.events ?? []).filter((event) => event.points < 0).map((event) => event.type),
          correctActions: (summary?.positive ?? []).map((event) => event.type),
          observations: summary?.simulatedExerciseEvents ?? 0,
          verifiedRuleEvents: summary?.verifiedRuleEvents ?? 0
        });
      integral.stageIndex += 1;
      integral.active = status === 'completed' && integral.stageIndex < INTEGRAL_SEQUENCE.length;
      if (!integral.active) integral.completedAt = Date.now();
      drivingSchoolProgress.integral = integral;
      saveDrivingSchoolProgress(drivingSchoolProgress);
    }
  }
  const panel = uiContainer.querySelector('[data-evaluation-summary]');
  if (panel && pendingSchoolLaunch) {
    const message = document.createElement('p'); message.className = 'edu-school__saved';
    message.textContent = exerciseCompleted
      ? 'Resultado guardado: ejercicio realizado según los criterios educativos internos.'
      : 'Resultado guardado como práctica por revisar; la maniobra objetivo no quedó registrada.';
    panel.append(message);
    if (pendingSchoolLaunch.integral && drivingSchoolProgress.integral?.active) {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'edu-button edu-button--primary'; button.dataset.schoolContinue = 'true'; button.textContent = 'Guardar y continuar al siguiente ejercicio';
      panel.append(button);
    } else {
      if (pendingSchoolLaunch.integral && drivingSchoolProgress.integral?.completedAt) {
        const final = integralSummary(drivingSchoolProgress.integral.results);
        const report = document.createElement('section'); report.className = 'edu-school__final';
        const heading = document.createElement('h2'); heading.textContent = 'Resultado integral · ' + final.score + '/100';
        const advice = document.createElement('p');
        advice.textContent = final.needsPractice ? 'Recomendación: repite los ejercicios con menor puntuación antes de cerrar la secuencia.' : 'Buen recorrido: mantén estas prácticas seguras en el modo educativo.';
        const stages = document.createElement('p');
        stages.textContent = drivingSchoolProgress.integral.results.map((item) => {
          const lesson = SCHOOL_LESSONS.find((candidate) => candidate.id === item.lessonId);
          return (lesson?.title ?? item.lessonId) + ': ' + item.score + '/100' + (item.exerciseCompleted ? '' : ' (requiere práctica)');
        }).join(' · ');
        const errors = drivingSchoolProgress.integral.results.reduce((sum, item) => sum + (item.errors?.length ?? 0), 0);
        const positives = drivingSchoolProgress.integral.results.reduce((sum, item) => sum + (item.correctActions?.length ?? 0), 0);
        const detail = document.createElement('p');
        detail.textContent = errors + ' errores puntuables · ' + positives + ' acciones correctas reconocidas en los ejercicios.';
        report.append(heading, stages, detail, advice); panel.append(report);
        const repeat = document.createElement('button'); repeat.type = 'button'; repeat.className = 'edu-button edu-button--secondary'; repeat.dataset.screen = 'welcome'; repeat.textContent = 'INICIO';
        panel.append(repeat);
        return;
      }
      const button = document.createElement('button'); button.type = 'button'; button.className = 'edu-button edu-button--secondary'; button.dataset.screen = 'welcome'; button.textContent = 'INICIO';
      panel.append(button);
    }
  }
}

function showScreen(screenName) {
  screenName = SCREEN_ALIASES[screenName] ?? screenName;
  if (!screens[screenName]) {
    console.error(`Pantalla desconocida: ${screenName}`);
    return;
  }

  if (raceStartPending && screenName !== 'race') {
    raceStartPending = false;
  }
  renderScreen(screenName);
  if (screenName === 'urbanPractice' || screenName === 'geographicPractice') mountDrivingAudioControls();
}

function mountDrivingAudioControls() {
  const root = uiContainer.querySelector('[data-urban-root]');
  const panel = root?.querySelector('.edu-drive__panel');
  if (!root || !panel) return;
  const controls = document.createElement('details'); controls.className = 'edu-audio-controls'; controls.dataset.audioControls = 'true';
  controls.innerHTML = `<summary>Audio <span data-audio-status>Se activa al iniciar la conducción</span></summary>
    <div><label>Volumen general <input id="drivingMasterVolume" data-audio-setting="master" type="range" min="0" max="100"></label>
    <label>Motor <input id="drivingEngineVolume" data-audio-setting="engine" type="range" min="0" max="100"></label>
    <label>Efectos <input id="drivingEffectsVolume" data-audio-setting="effects" type="range" min="0" max="100"></label>
    <label>Tráfico y ambiente <input id="drivingEnvironmentVolume" data-audio-setting="environment" type="range" min="0" max="100"></label>
    <label><input id="drivingMuteAudio" type="checkbox"> Silenciar todo</label>
    <button type="button" data-audio-activate>Activar / reintentar sonido</button></div>`;
  controls.querySelector('[data-audio-status]').textContent = audioManager.context?.state === 'running' ? 'Audio activo' : 'Se activa al iniciar la conducción';
  for (const slider of controls.querySelectorAll('[data-audio-setting]')) slider.value = audioManager.settings[slider.dataset.audioSetting];
  controls.querySelector('#drivingMuteAudio').checked = audioManager.settings.muted;
  panel.append(controls);
}

function getMultiplayerProfile() {
  try {
    const stored = JSON.parse(
      globalThis.localStorage?.getItem(multiplayerProfileKey) ?? 'null'
    );
    return {
      name: typeof stored?.name === 'string'
        ? stored.name.slice(0, 16)
        : playerProgression?.profile.alias || 'NEON PILOT',
      avatar: typeof stored?.avatar === 'string' ? stored.avatar : '🚀'
    };
  } catch (error) {
    console.warn('Unable to load multiplayer profile.', error);
    return { name: 'NEON PILOT', avatar: '🚀' };
  }
}

function saveMultiplayerProfile(profile) {
  try {
    globalThis.localStorage?.setItem(
      multiplayerProfileKey,
      JSON.stringify({
        name: String(profile.name).trim().slice(0, 16),
        avatar: profile.avatar
      })
    );
    return true;
  } catch (error) {
    console.error('Unable to save multiplayer profile.', error);
    return false;
  }
}

function setMultiplayerMessage(message, success = false) {
  const element = document.getElementById('multiplayerMessage');
  if (!element) return;
  element.textContent = message;
  element.classList.toggle('is-success', success);
}

function initializeMultiplayerScreen() {
  const profile = getMultiplayerProfile();
  const name = document.getElementById('multiplayerName');
  const avatar = document.getElementById('multiplayerAvatar');
  if (name) name.value = profile.name;
  selectedMultiplayerAvatar = profile.avatar;
  if (avatar) {
    avatar.value = profile.avatar.startsWith('data:image/') ? '🚀' : profile.avatar;
  }
  renderAvatarPreview(
    document.getElementById('multiplayerAvatarPreview'),
    selectedMultiplayerAvatar
  );
  document.getElementById('newRoomTrack').value =
    playerProfile.selectedTrack;
}

function renderAvatarPreview(container, avatar) {
  if (!container) return;
  if (typeof avatar === 'string' &&
      /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(avatar) &&
      avatar.length <= 32_000) {
    const image = document.createElement('img');
    image.src = avatar;
    image.alt = 'Foto de perfil';
    container.replaceChildren(image);
  } else {
    container.textContent = avatar || '🚀';
  }
}

async function optimizeMultiplayerAvatar(file) {
  if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    throw new Error('Selecciona una imagen PNG, JPG o WebP.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('La imagen debe pesar menos de 5 MB.');
  }
  const bitmap = await createImageBitmap(file);
  try {
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 96;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No se pudo procesar la imagen.');
    context.drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      96,
      96
    );
    let optimized = canvas.toDataURL('image/webp', 0.72);
    if (optimized.length > 30_000) {
      optimized = canvas.toDataURL('image/jpeg', 0.5);
    }
    if (optimized.length > 32_000) {
      throw new Error('La imagen no se pudo reducir lo suficiente.');
    }
    return optimized;
  } finally {
    bitmap.close();
  }
}

function renderMultiplayerRoom() {
  if (currentScreen !== 'multiplayer') return;
  const room = multiplayerClient.room;
  const actions = document.getElementById('multiplayerActions');
  const lobby = document.getElementById('multiplayerLobby');
  if (!actions || !lobby) return;
  actions.hidden = Boolean(room);
  lobby.hidden = !room;
  if (!room) return;

  const isHost = room.hostId === multiplayerClient.playerId;
  const waiting = room.status === 'waiting';
  document.getElementById('multiplayerRoomCode').textContent = room.code;
  document.getElementById('roomTrack').value = room.settings.trackId;
  document.getElementById('roomBots').checked = room.settings.addBots;
  document.getElementById('roomTrack').disabled = !isHost || !waiting;
  document.getElementById('roomBots').disabled = !isHost || !waiting;
  document.getElementById('startOnlineRace').hidden = !isHost || !waiting;
  document.getElementById('roomPlayerCount').textContent =
    `${room.playerCount}/${room.maxPlayers} PILOTOS`;
  document.getElementById('roomBotSummary').textContent =
    room.botsToAdd > 0
      ? `Se añadirán ${room.botsToAdd} bots al iniciar para completar una parrilla de hasta ${room.maxPlayers}.`
      : room.settings.addBots
        ? 'La sala está llena; no se necesitan bots.'
        : 'Los bots están desactivados.';

  const players = document.getElementById('roomPlayers');
  players.replaceChildren();
  for (const participant of room.players) {
    const card = document.createElement('article');
    card.className = `room-player-card${participant.isBot ? ' is-bot' : ''}`;
    const avatar = document.createElement('span');
    avatar.className = 'room-player-avatar';
      renderAvatarPreview(avatar, participant.avatar);
    const info = document.createElement('span');
    info.className = 'room-player-info';
    const name = document.createElement('strong');
    name.textContent = participant.name;
    const role = document.createElement('small');
    role.textContent = participant.isBot
      ? 'BOT'
      : participant.isHost ? 'ANFITRIÓN' : 'PILOTO';
    info.append(name, role);
    card.append(avatar, info);
    players.append(card);
  }

  if (!waiting) {
    setMultiplayerMessage('Carrera iniciada: conectando con la parrilla.', true);
  }
}

function currentMultiplayerProfile() {
  const name = document.getElementById('multiplayerName')?.value.trim();
  const avatar = document.getElementById('multiplayerAvatar')?.value;
  if (!name || name.length > 16) {
    throw new Error('El nombre debe contener entre 1 y 16 caracteres.');
  }
  const profile = {
    name,
    avatar: selectedMultiplayerAvatar || avatar,
    vehicleId: playerProfile.vehicleId
  };
  saveMultiplayerProfile(profile);
  return profile;
}

multiplayerClient.on('room:state', () => renderMultiplayerRoom());
multiplayerClient.on('room:left', () => {
  renderMultiplayerRoom();
  setMultiplayerMessage('Saliste de la sala.', true);
});
multiplayerClient.on('error', (message) => {
  setMultiplayerMessage(message.message || 'Error en la sala.');
});
multiplayerClient.on('disconnected', () => {
  if (currentScreen === 'multiplayer' && !activeRace) {
    renderMultiplayerRoom();
    setMultiplayerMessage('Conexión interrumpida. Intentando reconectar…');
  }
});
multiplayerClient.on('reconnected', () => {
  if (currentScreen === 'multiplayer' && !activeRace) {
    renderMultiplayerRoom();
    setMultiplayerMessage(
      'Conexión restablecida. La sala anterior ya no está activa; crea una sala o vuelve a unirte.',
      true
    );
  }
});
multiplayerClient.on('reconnect_failed', () => {
  if (currentScreen === 'multiplayer' && !activeRace) {
    renderMultiplayerRoom();
    setMultiplayerMessage(
      'No se pudo restablecer la conexión. Comprueba que el servidor esté activo e inténtalo de nuevo.'
    );
  }
});
multiplayerClient.on('race:started', (message) => {
  const trackId = message.trackId;
  if (!TRACKS.some((track) => track.id === trackId)) {
    setMultiplayerMessage('El servidor envió un circuito no válido.');
    return;
  }
  onlineRaceStart = message;
  audioManager.unlock();
  startRace({
    trackId,
    rivalCount: 0,
    laps: 3,
    networked: true,
    networkSession: multiplayerClient,
    networkStartAt: message.startAt,
    networkServerNow: message.serverNow,
    networkPlayers: message.players,
    networkBots: message.bots
  });
});

uiContainer.addEventListener('change', (event) => {
  const { id, value, checked } = event.target;
  if (event.target.matches('input[name="menu-mode"]')) {
    try {
      globalThis.localStorage?.setItem(MENU_SETTINGS_KEY, JSON.stringify({
        ...readMenuSettings(), mode: event.target.value
      }));
    } catch (error) {
      console.warn('No se pudo guardar el modo seleccionado.', error);
    }
    return;
  }
  const quickRaceScreen = event.target.closest('.quick-race-screen');
  const quickRaceScrollTop = quickRaceScreen?.scrollTop;
  const pageScrollX = window.scrollX;
  const pageScrollY = window.scrollY;
  if (id === 'multiplayerAvatar') {
    selectedMultiplayerAvatar = value;
    renderAvatarPreview(
      document.getElementById('multiplayerAvatarPreview'),
      selectedMultiplayerAvatar
    );
    const name = document.getElementById('multiplayerName')?.value.trim() ||
      getMultiplayerProfile().name;
    saveMultiplayerProfile({ name, avatar: selectedMultiplayerAvatar });
  } else if (id === 'multiplayerAvatarFile') {
    const fileInput = event.target;
    if (!fileInput.files?.length) return;
    optimizeMultiplayerAvatar(fileInput.files?.[0])
      .then((avatar) => {
        selectedMultiplayerAvatar = avatar;
        renderAvatarPreview(
          document.getElementById('multiplayerAvatarPreview'),
          avatar
        );
        const name = document.getElementById('multiplayerName')?.value.trim() ||
          getMultiplayerProfile().name;
        saveMultiplayerProfile({ name, avatar });
        setMultiplayerMessage('Foto de perfil actualizada.', true);
      })
      .catch((error) => {
        setMultiplayerMessage(error.message || 'No se pudo procesar la foto.');
      })
      .finally(() => {
        fileInput.value = '';
      });
  } else if (id === 'storeCategory') {
    renderStore();
  } else if (id === 'raceVehicle') {
    updatePlayerProfile({ vehicleId: value });
  } else if (id === 'raceTrack') {
    updatePlayerProfile({ selectedTrack: value });
    updateRaceTrackSummary();
  } else if (id === 'garageVehicle') {
    updatePlayerProfile({ vehicleId: value });
    garageView?.selectVehicle(value, false);
    updateGarageStats(value);
  } else if (id === 'garageBodyColor' || id === 'garageNeonColor' ||
      id === 'garageWheelStyle' || id === 'garageLivery' ||
      id === 'garageSpoiler') {
    const customization = {
      ...playerProfile.customization,
      bodyColor: document.getElementById('garageBodyColor').value,
      neonColor: document.getElementById('garageNeonColor').value,
      wheelStyle: document.getElementById('garageWheelStyle').value,
      livery: document.getElementById('garageLivery').value,
      spoiler: document.getElementById('garageSpoiler').value
    };
    if (garageView) {
      garageView.updateCustomization(customization);
    } else {
      updatePlayerProfile({ customization });
    }
  } else if (id === 'graphicsQuality') {
    const profile = applyRendererQuality(renderer, value);
    updatePlayerProfile({ quality: value });
    keyLight.castShadow = profile.shadows;
    document.getElementById('graphicsQualityDescription').textContent =
      `${profile.label}: resolución, sombras, distancia de dibujado y decoración ajustadas.`;
  } else if (['masterVolume', 'musicVolume', 'effectsVolume', 'engineVolume', 'environmentVolume', 'drivingMasterVolume', 'drivingEffectsVolume', 'drivingEngineVolume', 'drivingEnvironmentVolume'].includes(id)) {
    audioManager.applySettings({
      master: Number(document.getElementById('masterVolume')?.value ?? document.getElementById('drivingMasterVolume')?.value ?? audioManager.settings.master),
      music: Number(document.getElementById('musicVolume')?.value ?? audioManager.settings.music),
      effects: Number(document.getElementById('effectsVolume')?.value ?? audioManager.settings.effects),
      engine: Number(document.getElementById('engineVolume')?.value ?? document.getElementById('drivingEngineVolume')?.value ?? audioManager.settings.engine),
      environment: Number(document.getElementById('environmentVolume')?.value ?? document.getElementById('drivingEnvironmentVolume')?.value ?? audioManager.settings.environment),
      muted: document.getElementById('muteAudio')?.checked ?? document.getElementById('drivingMuteAudio')?.checked ?? audioManager.settings.muted
    });
    if (!audioManager.settings.muted && urbanPractice?.session?.status === 'driving' && selectedGeographicRouteId) audioManager.setUrbanAmbience(selectedGeographicRouteId, true);
  } else if (id === 'muteAudio' || id === 'drivingMuteAudio') {
    audioManager.applySettings({
      muted: checked,
      master: Number(document.getElementById('masterVolume')?.value ?? document.getElementById('drivingMasterVolume')?.value ?? audioManager.settings.master),
      music: Number(document.getElementById('musicVolume')?.value ?? audioManager.settings.music),
      effects: Number(document.getElementById('effectsVolume')?.value ?? audioManager.settings.effects),
      engine: Number(document.getElementById('engineVolume')?.value ?? document.getElementById('drivingEngineVolume')?.value ?? audioManager.settings.engine),
      environment: Number(document.getElementById('environmentVolume')?.value ?? document.getElementById('drivingEnvironmentVolume')?.value ?? audioManager.settings.environment)
    });
    if (!checked) {
      audioManager.startMusic(
        audioManager.musicMode ?? (activeRace ? 'race' : 'menu')
      );
      if (urbanPractice?.session?.status === 'driving' && selectedGeographicRouteId) audioManager.setUrbanAmbience(selectedGeographicRouteId, true);
    }
  } else if (id === 'shuffleMusic') {
    audioManager.applySettings({ shuffle: checked });
    if (audioManager.musicMode) {
      audioManager.startMusic(audioManager.musicMode);
    }
  } else if (id === 'roomTrack' || id === 'roomBots') {
    if (multiplayerClient.room?.hostId !== multiplayerClient.playerId) return;
    multiplayerClient.updateRoom({
      trackId: document.getElementById('roomTrack').value,
      addBots: document.getElementById('roomBots').checked
    }).catch((error) => setMultiplayerMessage(error.message));
  }
  if (id.startsWith('race')) updateRaceConfigurationSummary();
  if (quickRaceScreen) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (quickRaceScreen.isConnected) {
          quickRaceScreen.scrollTop = quickRaceScrollTop;
        }
        window.scrollTo(pageScrollX, pageScrollY);
      });
    });
  }
});

function grantMilestoneExperience(rewardId, kind, description) {
  const granted = playerProgression.recordMilestone(
    rewardId,
    kind,
    kind === 'challenge'
      ? XP_REWARDS.challengeCompleted
      : kind === 'championship'
        ? XP_REWARDS.championshipWon
        : XP_REWARDS.missionCompleted,
    description
  );
  if (!granted &&
      !playerProgression.profile.rewardIds.includes(rewardId)) {
    console.error(`Unable to persist player progression reward "${rewardId}".`);
  }
}

function awardNewObjectiveExperience(previousState) {
  for (const challenge of CHALLENGES) {
    if (!previousState.challengeClaimed[challenge.id] &&
        progression.state.challengeClaimed[challenge.id]) {
      grantMilestoneExperience(
        `challenge:${challenge.id}`,
        'challenge',
        `Desafío: ${challenge.name}`
      );
    }
  }
  for (const mission of previousState.dailyMissions) {
    const current = progression.state.dailyMissions.find(
      ({ id }) => id === mission.id
    );
    if (!mission.claimed && current?.claimed) {
      const definition = DAILY_MISSION_POOL.find(
        ({ id }) => id === mission.id
      );
      grantMilestoneExperience(
        `daily:${progression.state.dailyDate}:${mission.id}`,
        'mission',
        `Misión diaria: ${definition?.name ?? mission.id}`
      );
    }
  }
}

function awardChampionshipExperience(cup) {
  if (cup?.status === 'completed' && cup.championIds.includes('player')) {
    grantMilestoneExperience(
      `championship:${cup.id}:champion`,
      'championship',
      'Campeón de NEON CUP'
    );
  }
}

function reconcileProgressionExperience() {
  for (const challenge of CHALLENGES) {
    if (progression.state.challengeClaimed[challenge.id]) {
      grantMilestoneExperience(
        `challenge:${challenge.id}`,
        'challenge',
        `Desafío: ${challenge.name}`
      );
    }
  }
  for (const mission of progression.state.dailyMissions) {
    if (!mission.claimed) continue;
    const definition = DAILY_MISSION_POOL.find(
      ({ id }) => id === mission.id
    );
    grantMilestoneExperience(
      `daily:${progression.state.dailyDate}:${mission.id}`,
      'mission',
      `Misión diaria: ${definition?.name ?? mission.id}`
    );
  }
  awardChampionshipExperience(progression.state.championship);
}

function handleGameEvent(event) {
  audioManager.handleRaceEvent(event);
  progression.wallet = playerWallet;
  const previousState = progression.state;
  const recorded = progression.recordEvent(event);
  if (recorded.duplicate) return;
  if (!recorded.accepted && !recorded.duplicate) {
    console.error('Rejected invalid race progression event.', event);
    return;
  }
  playerWallet = progression.wallet;

  if (!playerProgression.recordEvent(event)) {
    console.error('Unable to persist player progression event.', event);
    return;
  }
  if (recorded.recordImproved) {
    const rewardId = `record:${event.raceId}:${event.data.lap}`;
    if (!playerProgression.grantExperience(
      rewardId,
      XP_REWARDS.recordImproved,
      'Nuevo récord de vuelta'
    ) && !playerProgression.profile.rewardIds.includes(rewardId)) {
      console.error(`Unable to persist player progression reward "${rewardId}".`);
    }
  }
  awardNewObjectiveExperience(previousState);

  if (event.type === 'race_abandoned' && event.championshipId) {
    const result = progression.recordCupRace({
      raceId: event.raceId,
      trackId: event.trackId,
      championshipId: event.championshipId,
      abandoned: true
    });
    if (!result.accepted && !result.duplicate) {
      console.error('Unable to record the abandoned championship race.');
    }
    playerWallet = progression.wallet;
    awardChampionshipExperience(result.championship);
  }
}

function startChampionshipRace() {
  if (activeRace) return;
  if (progression.state.championship.status !== 'in_progress') {
    progression.beginChampionship();
  }
  const cup = progression.state.championship;
  const trackId = CHAMPIONSHIP_TRACKS[cup.roundIndex];
  if (!cup.id || !trackId) {
    console.error('The Neon Cup has no valid next round.');
    return;
  }
  startRace({
    trackId,
    laps: 1,
    rivalCount: 3,
    mode: 'local',
    championship: { id: cup.id, roundIndex: cup.roundIndex }
  });
}

async function startRace(overrides = {}) {
  if (activeRace || raceStartPending) return;

  const trackId = overrides.trackId ??
    document.getElementById('raceTrack')?.value ?? 'neon-city';
  const vehicleId = document.getElementById('raceVehicle')?.value ??
    playerProfile.vehicleId;
  const difficulty = document.getElementById('raceDifficulty')?.value ??
    'normal';
  const rivalCount = Number(overrides.rivalCount ??
    document.getElementById('raceRivals')?.value ?? 3);
  const laps = Number(overrides.laps ??
    document.getElementById('raceLaps')?.value ?? 3);
  if (!TRACKS.some((track) => track.id === trackId) ||
      !VEHICLES.some((vehicle) => vehicle.id === vehicleId) ||
      !isVehicleOwned(playerWallet, vehicleId) ||
      !['easy', 'normal', 'hard', 'expert'].includes(difficulty) ||
      ![0, 1, 2, 3].includes(rivalCount) ||
      ![1, 3, 5].includes(laps)) {
    console.error('Invalid quick-race configuration.');
    return;
  }

  updatePlayerProfile({
    vehicleId,
    selectedTrack: trackId
  });
  const simulationConfig = overrides.simulationConfig ?? {
    mode: overrides.networked ? 'local' : overrides.mode ??
      document.getElementById('raceSimulationMode')?.value ?? 'local',
    threads: Number(
      document.getElementById('raceSimulationThreads')?.value ?? 4
    ),
    processes: Number(
      document.getElementById('raceSimulationProcesses')?.value ?? 3
    ),
    laps,
    trackId,
    vehicleId,
    difficulty,
    rivalCount,
    quality: playerProfile.quality,
    customization: playerProfile.customization,
    upgrades: playerWallet.upgrades,
    championship: overrides.championship ?? null,
    networked: Boolean(overrides.networked),
    networkSession: overrides.networkSession ?? null,
    networkStartAt: overrides.networkStartAt ?? null,
    networkServerNow: overrides.networkServerNow ?? null,
    networkPlayers: overrides.networkPlayers ?? [],
    networkBots: overrides.networkBots ?? []
  };

  raceStartPending = true;
  sceneContainer.style.display = 'none';
  raceContainer.style.display = 'block';

  showScreen('race');

  const raceBounds = raceContainer.getBoundingClientRect();
  if (
    currentScreen !== 'race' ||
    !raceContainer.isConnected ||
    raceBounds.width <= 0 ||
    raceBounds.height <= 0
  ) {
    raceStartPending = false;
    if (currentScreen === 'race') {
      showRaceStartError(
        'El área del circuito no está disponible. Vuelve a intentarlo.'
      );
    }
    return;
  }

  audioManager.unlock();
  audioManager.startMusic('race');

  try {
    const { Race } = await import('./game/Race.js');
    if (currentScreen !== 'race' || !raceContainer.isConnected) {
      raceStartPending = false;
      return;
    }
    activeRace = new Race(
      raceContainer,
      simulationConfig,
      setBackendStatus,
      (raceResult) => {
        let reward = processRaceReward(playerWallet, raceResult);
        if (reward.ok && !reward.duplicate) {
          if (saveNeonWallet(reward.wallet)) {
            playerWallet = reward.wallet;
          } else {
            reward = {
              ...reward,
              ok: false,
              error: 'No se pudo guardar la recompensa en este navegador.'
            };
          }
        }
        let championship = null;
        if (raceResult.championship) {
          progression.wallet = playerWallet;
          const recorded = progression.recordCupRace({
            raceId: raceResult.raceId,
            trackId: raceResult.trackId,
            championshipId: raceResult.championship.id,
            completed: true,
            elapsedTime: raceResult.elapsedTime,
            participants: raceResult.participants
          });
          if (!recorded.accepted && !recorded.duplicate) {
            console.error('Unable to record the completed championship race.');
          }
          championship = recorded.championship;
          playerWallet = progression.wallet;
          awardChampionshipExperience(championship);
        }
        return { ...reward, championship };
      },
      handleGameEvent,
      audioManager
    );
  } catch (error) {
    console.error('Unable to initialize the Three.js race scene.', error);
    showRaceStartError(
      'No se pudo iniciar el circuito. Revisa el soporte WebGL e inténtalo de nuevo.'
    );
    return;
  }

  raceStartPending = false;
}

function showRaceStartError(messageText) {
  raceStartPending = false;
  audioManager.stopMusic();
  raceContainer.style.display = 'none';
  sceneContainer.style.display = 'block';
  showScreen('quickRace');

  const message = document.createElement('p');
  message.className = 'race-start-error';
  message.setAttribute('role', 'alert');
  message.textContent = messageText;
  uiContainer.querySelector('.quick-race-panel')?.prepend(message);
}

function exitRace() {
  const returnToChampionship = Boolean(
    activeRace?.simulationConfig.championship
  );
  const raceToDestroy = activeRace;
  activeRace = null;
  raceStartPending = false;

  raceContainer.style.display = 'none';
  sceneContainer.style.display = 'block';

  if (raceToDestroy?.isOnline) {
    try {
      multiplayerClient.leaveRoom();
    } catch (error) {
      console.error('Unable to leave the multiplayer room cleanly.', error);
    }
  }
  try {
    raceToDestroy?.destroy();
  } catch (error) {
    console.error('Unable to fully clean up the race scene.', error);
  } finally {
    onlineRaceStart = null;
    audioManager.stopEngine();
    audioManager.stopMusic();
    audioManager.startMusic('menu');
    showScreen(returnToChampionship ? 'championship' : 'arcadeHome');
  }
}

uiContainer.addEventListener('submit', (event) => {
  if (event.target.id !== 'playerAliasForm') return;
  event.preventDefault();
  const alias = new FormData(event.target).get('alias');
  if (!playerProgression.setAlias(alias)) {
    console.error('Unable to save player alias.');
    document.getElementById('playerAliasMessage').textContent =
      'No se pudo guardar el alias.';
    return;
  }
  renderPlayerProgression();
  document.getElementById('playerAliasMessage').textContent =
    'Alias guardado.';
});

uiContainer.addEventListener('input', (event) => {
  if (event.target.matches('[id^="menu-"][type="range"]')) {
    const setting = ({
      'menu-volume': 'master',
      'menu-music': 'music',
      'menu-effects': 'effects',
      'menu-engine': 'engine',
      'menu-environment': 'environment'
    })[event.target.id];
    const output = uiContainer.querySelector(`[data-menu-volume-output="${setting}"]`);
    if (output) {
      output.value = `${event.target.value}%`;
      output.textContent = output.value;
    }
    return;
  }
  if (event.target.id !== 'joinRoomCode') return;
  const normalized = event.target.value
    .replace(/[^a-z0-9]/gi, '')
    .slice(0, 5)
    .toUpperCase();
  if (event.target.value !== normalized) event.target.value = normalized;
});

uiContainer.addEventListener('keydown', (event) => {
  if (event.target.id !== 'joinRoomCode' || event.key !== 'Enter') return;
  event.preventDefault();
  document.getElementById('joinRoom')?.click();
});

uiContainer.addEventListener('click', (event) => {
  // The driving controller handles audio unlock itself so pause really suspends
  // the shared context and the held horn cannot be restarted by the UI click cue.
  const inUrbanDriving = Boolean(event.target.closest('[data-urban-root]'));
  const exitButton = event.target.closest('#exitRace, #btn-volver');
  if (exitButton) {
    event.preventDefault();
    event.stopPropagation();
    exitRace();
    return;
  }

  const startRaceButton = event.target.closest('#startRace');
  if (startRaceButton) {
    event.preventDefault();
    event.stopPropagation();
    void audioManager.unlock().then(() => audioManager.playUiSound('start'));
    startRace();
    return;
  }

  const clickedButton = event.target.closest('button, [role="button"], a[data-screen]');
  if (clickedButton && !inUrbanDriving) {
    const sound = [
      'startRace',
      'championshipAction',
      'startOnlineRace'
    ].includes(clickedButton.id) ? 'start' : 'click';
    void audioManager.unlock().then(() => audioManager.playUiSound(sound));
  }

  if (event.target.closest('[data-menu-settings-open]')) {
    syncMenuSettingsDialog();
    uiContainer.querySelector('[data-menu-dialog]')?.showModal();
    return;
  }

  if (event.target.closest('[data-menu-settings-cancel]')) {
    uiContainer.querySelector('[data-menu-dialog]')?.close();
    return;
  }

  if (event.target.closest('[data-menu-settings-save]')) {
    saveMenuSettings();
    return;
  }

  if (event.target.closest('#createRoom')) {
    try {
      const profile = currentMultiplayerProfile();
      setMultiplayerMessage('Conectando y creando sala…');
      multiplayerClient.createRoom({
        ...profile,
        trackId: document.getElementById('newRoomTrack').value,
        addBots: document.getElementById('newRoomBots').checked
      }).then(() => setMultiplayerMessage('Sala creada. Comparte el código con tus amigos.', true))
        .catch((error) => setMultiplayerMessage(error.message));
    } catch (error) {
      setMultiplayerMessage(error.message);
    }
    return;
  }

  if (event.target.closest('#joinRoom')) {
    try {
      const profile = currentMultiplayerProfile();
      const code = document.getElementById('joinRoomCode').value;
      if (!/^[a-z0-9]{5}$/i.test(code)) {
        throw new Error('El código de sala debe tener 5 caracteres alfanuméricos.');
      }
      setMultiplayerMessage('Conectando y buscando sala…');
      multiplayerClient.joinRoom({ ...profile, code })
        .then(() => setMultiplayerMessage('Te uniste a la sala.', true))
        .catch((error) => setMultiplayerMessage(error.message));
    } catch (error) {
      setMultiplayerMessage(error.message);
    }
    return;
  }

  if (event.target.closest('#startOnlineRace')) {
    multiplayerClient.startRace()
      .then(() => setMultiplayerMessage('Sincronizando la salida…', true))
      .catch((error) => setMultiplayerMessage(error.message));
    return;
  }

  if (event.target.closest('#leaveRoom')) {
    multiplayerClient.leaveRoom();
    return;
  }

  if (event.target.closest('#copyRoomCode')) {
    const code = multiplayerClient.room?.code;
    if (!code) return;
    navigator.clipboard.writeText(code)
      .then(() => setMultiplayerMessage('Código copiado.', true))
      .catch((error) => {
        console.error('Unable to copy the multiplayer room code.', error);
        setMultiplayerMessage('No se pudo copiar. Comparte el código manualmente.');
      });
    return;
  }

  const dialogTrigger = event.target.closest('[data-open-dialog]');
  if (dialogTrigger) {
    document.getElementById(dialogTrigger.dataset.openDialog)?.showModal();
    return;
  }

  const storeAction = event.target.closest('[data-shop-action]');
  if (storeAction) {
    handleStoreAction(
      storeAction.dataset.shopAction,
      storeAction.dataset.shopItemId
    );
    return;
  }

  const storeItem = event.target.closest('[data-shop-item]');
  if (storeItem) {
    const item = STORE_ITEMS.find(({ id }) =>
      id === storeItem.dataset.shopItem
    );
    if (item) previewStoreItem(item);
    return;
  }

  const garageSelection = event.target.closest('[data-garage-vehicle]');
  if (garageSelection && garageView) {
    const vehicleId = garageSelection.dataset.garageVehicle;
    document.getElementById('garageVehicle').value = vehicleId;
    garageView.selectVehicle(vehicleId);
    updateGarageStats(vehicleId);
    return;
  }

  const trackSelection = event.target.closest('[data-start-track]');
  if (trackSelection) {
    updatePlayerProfile({ selectedTrack: trackSelection.dataset.startTrack });
    showScreen('quickRace');
    return;
  }

  // #ui-container also carries data-screen for styling; only actual controls navigate.
  const schoolLessonButton = event.target.closest('[data-school-lesson]');
  if (schoolLessonButton) {
    const lesson = SCHOOL_LESSONS.find((item) => item.id === schoolLessonButton.dataset.schoolLesson);
    if (!lesson) return;
    pendingSchoolLaunch = { lessonId: lesson.id, mode: lesson.mode, integral: false };
    showScreen('urbanPractice');
    return;
  }
  if (event.target.closest('[data-school-integral], [data-school-repeat-integral]')) {
    drivingSchoolProgress = loadDrivingSchoolProgress();
    if (event.target.closest('[data-school-repeat-integral]') || !drivingSchoolProgress.integral?.active) {
      drivingSchoolProgress.integral = { stageIndex: 0, results: [], active: true, completedAt: null };
      saveDrivingSchoolProgress(drivingSchoolProgress);
    }
    const lesson = SCHOOL_LESSONS.find((item) => item.id === INTEGRAL_SEQUENCE[0]);
    pendingSchoolLaunch = { lessonId: lesson.id, mode: lesson.mode, integral: true };
    showScreen('urbanPractice');
    return;
  }
  if (event.target.closest('[data-school-continue]')) {
    const integral = drivingSchoolProgress.integral;
    const nextLesson = SCHOOL_LESSONS.find((item) => item.id === INTEGRAL_SEQUENCE[integral && integral.stageIndex]);
    if (!nextLesson) { showScreen('educationSchool'); return; }
    pendingSchoolLaunch = { lessonId: nextLesson.id, mode: nextLesson.mode, integral: true };
    showScreen('urbanPractice');
    return;
  }
  const studyTopicButton = event.target.closest('[data-study-topic]');
  if (studyTopicButton) {
    pendingStudyChapterId = studyTopicButton.dataset.studyTopic;
    showScreen('studyGuideEntry');
    return;
  }
  const navigationButton = event.target.closest('button[data-screen], a[data-screen]');

  if (navigationButton) {
    const destination = navigationButton.dataset.screen;
    if (destination === 'geographicPractice' && navigationButton.dataset.routeId) {
      selectedGeographicRouteId = navigationButton.dataset.routeId;
    }
    if (destination === 'urbanPractice' && currentScreen !== 'urbanPractice') pendingSchoolLaunch = null;
    showScreen(destination);
    if (currentScreen !== 'urbanPractice') pendingSchoolLaunch = null;
    return;
  }

  if (event.target.closest('[data-back]')) {
    showScreen(previousScreen);
    return;
  }

  if (event.target.closest('#championshipAction')) {
    audioManager.unlock();
    startChampionshipRace();
    return;
  }

  if (event.target.closest('#playAgain')) {
    if (activeRace) {
      activeRace.reset();
    }
    return;
  }

  if (event.target.closest('#resetRace')) {
    if (activeRace && !activeRace.isOnline) {
      activeRace.reset();
    }
    return;
  }

});

migrateLegacyGarageOwnership();
showScreen('welcome');
audioManager.startMusic('menu');
animate();
backendPollState.delay = 3000;
backendPollState.attempts = 0;
checkBackendConnection();
scheduleBackendHealthCheck();

function sliceRoutePathAtDistance(points, offsetM) {
  if (!Array.isArray(points) || points.length < 2 || offsetM <= 0) {
    return (points ?? []).map(([x, z]) => ({ x, z }));
  }
  let remaining = offsetM;
  for (let index = 0; index < points.length - 1; index += 1) {
    const [ax, az] = points[index], [bx, bz] = points[index + 1];
    const length = Math.hypot(bx - ax, bz - az);
    if (length < 1e-6) continue;
    if (remaining <= length) {
      const t = remaining / length;
      return [{ x: ax + (bx - ax) * t, z: az + (bz - az) * t },
        ...points.slice(index + 1).map(([x, z]) => ({ x, z }))];
    }
    remaining -= length;
  }
  return points.slice(-2).map(([x, z]) => ({ x, z }));
}
