const AUDIO_SETTINGS_KEY = 'neon-rush-audio-settings';

export const DEFAULT_AUDIO_SETTINGS = Object.freeze({
  master: 70,
  music: 70,
  effects: 80,
  engine: 55,
  environment: 38,
  muted: false,
  shuffle: false
});

const MUSIC_PLAYLIST = Object.freeze({
  menu: [
    [164.81, 196, 246.94, 293.66, 220, 261.63, 196, 246.94],
    [146.83, 174.61, 220, 261.63, 196, 233.08, 174.61, 220],
    [174.61, 207.65, 261.63, 311.13, 233.08, 277.18, 207.65, 261.63]
  ],
  race: [
    [220, 329.63, 164.81, 293.66, 196, 392, 246.94, 329.63],
    [196, 293.66, 146.83, 261.63, 220, 349.23, 174.61, 293.66],
    [246.94, 369.99, 185, 329.63, 220, 440, 196, 349.23]
  ]
});

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}

function normalizePercent(value, fallback = 0) {
  const numeric = Number.isFinite(Number(value)) ? Number(value) : Number(fallback);
  return clamp(numeric, 0, 100);
}

export function loadAudioSettings(storage = globalThis.localStorage) {
  if (!storage || typeof storage.getItem !== 'function') {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }

  try {
    const raw = storage.getItem(AUDIO_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_AUDIO_SETTINGS,
      ...parsed,
      master: normalizePercent(parsed?.master, DEFAULT_AUDIO_SETTINGS.master),
      music: normalizePercent(parsed?.music, DEFAULT_AUDIO_SETTINGS.music),
      effects: normalizePercent(parsed?.effects, DEFAULT_AUDIO_SETTINGS.effects),
      engine: normalizePercent(parsed?.engine, DEFAULT_AUDIO_SETTINGS.engine),
      environment: normalizePercent(parsed?.environment, DEFAULT_AUDIO_SETTINGS.environment),
      muted: Boolean(parsed?.muted),
      shuffle: Boolean(parsed?.shuffle)
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

export function saveAudioSettings(settings, storage = globalThis.localStorage) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  const normalized = {
    ...DEFAULT_AUDIO_SETTINGS,
    ...settings,
    master: normalizePercent(settings?.master, DEFAULT_AUDIO_SETTINGS.master),
    music: normalizePercent(settings?.music, DEFAULT_AUDIO_SETTINGS.music),
    effects: normalizePercent(settings?.effects, DEFAULT_AUDIO_SETTINGS.effects),
    engine: normalizePercent(settings?.engine, DEFAULT_AUDIO_SETTINGS.engine),
    environment: normalizePercent(settings?.environment, DEFAULT_AUDIO_SETTINGS.environment),
    muted: Boolean(settings?.muted),
    shuffle: Boolean(settings?.shuffle)
  };

  try {
    storage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}

export class AudioManager {
  constructor(storage = globalThis.localStorage) {
    this.storage = storage;
    this.settings = {
      ...DEFAULT_AUDIO_SETTINGS,
      ...loadAudioSettings(storage)
    };
    this.context = null;
    this.masterGain = null;
    this.musicGain = null;
    this.effectsGain = null;
    this.engineBus = null;
    this.environmentGain = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.engineFilter = null;
    this.trafficOsc = null; this.trafficGain = null; this.trafficFilter = null;
    this.ambientOsc = null; this.ambientGain = null; this.ambientFilter = null;
    this.hornOscillators = null; this.hornGain = null; this.hornFilter = null;
    this.audioState = { hornActive: false, engineActive: false, trafficSources: 0, ambientProfile: null };
    this.musicTimer = null;
    this.musicMode = null;
    this.musicPlaylistIndex = { menu: 0, race: 0 };
    this.lastSoundAt = new Map();
  }

  get masterVolume() {
    return this.settings.muted ? 0 : this.settings.master / 100;
  }

  get musicVolume() {
    return this.settings.muted ? 0 : this.settings.music / 100;
  }

  get effectsVolume() {
    return this.settings.muted ? 0 : this.settings.effects / 100;
  }

  get engineVolume() { return this.settings.muted ? 0 : this.settings.engine / 100; }
  get environmentVolume() { return this.settings.muted ? 0 : this.settings.environment / 100; }

  ensureContext() {
    const AudioCtor = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!this.context) {
      this.context = new AudioCtor();
      this.masterGain = this.context.createGain();
      this.musicGain = this.context.createGain();
      this.effectsGain = this.context.createGain();
      this.engineBus = this.context.createGain();
      this.environmentGain = this.context.createGain();
      this.masterGain.gain.value = this.masterVolume;
      this.musicGain.gain.value = this.musicVolume;
      this.effectsGain.gain.value = this.effectsVolume;
      this.engineBus.gain.value = this.engineVolume;
      this.environmentGain.gain.value = this.environmentVolume;
      this.musicGain.connect(this.masterGain);
      this.effectsGain.connect(this.masterGain);
      this.engineBus.connect(this.masterGain);
      this.environmentGain.connect(this.masterGain);
      this.masterGain.connect(this.context.destination);
    }
    return this.context;
  }

  async unlock() {
    const context = this.ensureContext();
    if (!context) return false;
    if (context.state === 'suspended') {
      try {
        await context.resume();
      } catch {
        return false;
      }
    }
    return true;
  }

  async suspend() {
    if (!this.context || this.context.state !== 'running' || typeof this.context.suspend !== 'function') return false;
    try { await this.context.suspend(); return this.context.state === 'suspended'; } catch { return false; }
  }

  applySettings(nextSettings = {}) {
    const resolved = {
      ...DEFAULT_AUDIO_SETTINGS,
      ...this.settings,
      ...nextSettings,
      master: normalizePercent(nextSettings.master ?? this.settings.master, DEFAULT_AUDIO_SETTINGS.master),
      music: normalizePercent(nextSettings.music ?? this.settings.music, DEFAULT_AUDIO_SETTINGS.music),
      effects: normalizePercent(nextSettings.effects ?? this.settings.effects, DEFAULT_AUDIO_SETTINGS.effects),
      engine: normalizePercent(nextSettings.engine ?? this.settings.engine, DEFAULT_AUDIO_SETTINGS.engine),
      environment: normalizePercent(nextSettings.environment ?? this.settings.environment, DEFAULT_AUDIO_SETTINGS.environment),
      muted: Boolean(nextSettings.muted ?? this.settings.muted),
      shuffle: Boolean(nextSettings.shuffle ?? this.settings.shuffle)
    };

    this.settings = resolved;
    saveAudioSettings(this.settings, this.storage);

    if (this.masterGain && this.context) {
      const now = this.context.currentTime;
      this.masterGain.gain.setTargetAtTime(this.masterVolume, now, 0.08);
      this.musicGain.gain.setTargetAtTime(this.musicVolume, now, 0.08);
      this.effectsGain.gain.setTargetAtTime(this.effectsVolume, now, 0.08);
      this.engineBus.gain.setTargetAtTime(this.engineVolume, now, 0.08);
      this.environmentGain.gain.setTargetAtTime(this.environmentVolume, now, 0.08);
    }

    return { ...this.settings };
  }

  _safePlay() {
    const context = this.ensureContext();
    if (!context || this.settings.muted) return null;
    return { context };
  }

  _triggerCooldown(key, delayMs = 180) {
    const now = performance.now();
    const previous = this.lastSoundAt.get(key) ?? 0;
    if (now - previous < delayMs) return true;
    this.lastSoundAt.set(key, now);
    return false;
  }

  playTone({
    type = 'sine',
    frequency = 220,
    duration = 0.12,
    volume = 0.08,
    sweep = 0,
    attack = 0.01,
    release = 0.12,
    filterFrequency = 1200,
    pan = 0,
    bus = 'effects'
  } = {}) {
    const state = this._safePlay();
    if (!state) return null;

    const { context } = state;
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    const filterNode = context.createBiquadFilter();
    const pannerNode = context.createStereoPanner();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    if (sweep) {
      oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(30, frequency + sweep),
        context.currentTime + duration
      );
    }

    filterNode.type = 'lowpass';
    filterNode.frequency.value = filterFrequency;
    filterNode.Q.value = 0.8;

    gainNode.gain.setValueAtTime(0.0001, context.currentTime);
    gainNode.gain.linearRampToValueAtTime(
      volume,
      context.currentTime + attack
    );
    gainNode.gain.exponentialRampToValueAtTime(
      0.0001,
      context.currentTime + duration + release
    );

    pannerNode.pan.value = clamp(pan, -1, 1);

    oscillator.connect(filterNode);
    filterNode.connect(gainNode);
    gainNode.connect(pannerNode);
    const output = bus === 'music' ? this.musicGain ?? this.masterGain
      : bus === 'engine' ? this.engineBus ?? this.masterGain
        : bus === 'environment' ? this.environmentGain ?? this.masterGain
          : this.effectsGain ?? this.masterGain;
    pannerNode.connect(output);

    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + duration + release + 0.05);
    return oscillator;
  }

  playUiSound(kind = 'click') {
    if (this.settings.muted) return;
    const cooldownKey = `ui:${kind}`;
    if (this._triggerCooldown(cooldownKey, 80)) return;

    if (kind === 'start') {
      this.playTone({
        type: 'sawtooth',
        frequency: 92,
        duration: 0.16,
        volume: 0.055,
        sweep: 150,
        attack: 0.008,
        release: 0.14,
        filterFrequency: 950
      });
      this.playTone({
        type: 'triangle',
        frequency: 390,
        duration: 0.1,
        volume: 0.035,
        sweep: 200,
        attack: 0.006,
        release: 0.11,
        filterFrequency: 2100
      });
      return;
    }

    const patterns = {
      click: { frequency: 620, duration: 0.06, volume: 0.045, sweep: 90 },
      reward: { frequency: 760, duration: 0.16, volume: 0.08, sweep: 300 },
      warning: { frequency: 240, duration: 0.18, volume: 0.06, sweep: -40 }
    };
    const config = patterns[kind] ?? patterns.click;
    this.playTone({
      type: 'triangle',
      ...config,
      filterFrequency: 1800
    });
  }

  playCountdown(number) {
    const notes = {
      3: { frequency: 440, sweep: 90 },
      2: { frequency: 554.37, sweep: 110 },
      1: { frequency: 659.25, sweep: 130 }
    };
    const note = notes[number];
    if (!note || this.settings.muted) return;
    this.playTone({
      type: 'triangle',
      ...note,
      duration: 0.18,
      volume: 0.16,
      attack: 0.006,
      release: 0.16,
      filterFrequency: 2600
    });
  }

  playGoSound() {
    if (this.settings.muted) return;
    this.playTone({
      type: 'sawtooth',
      frequency: 440,
      sweep: 520,
      duration: 0.32,
      volume: 0.28,
      attack: 0.004,
      release: 0.36,
      filterFrequency: 3200
    });
    this.playTone({
      type: 'triangle',
      frequency: 659.25,
      sweep: 330,
      duration: 0.28,
      volume: 0.19,
      attack: 0.004,
      release: 0.3,
      filterFrequency: 3800
    });
  }

  playSfx(kind = 'collision') {
    if (this.settings.muted) return;
    const configMap = {
      collision: {
        type: 'sawtooth',
        frequency: 180,
        duration: 0.16,
        volume: 0.12,
        sweep: -120,
        filterFrequency: 900
      },
      jump: {
        type: 'triangle',
        frequency: 420,
        duration: 0.18,
        volume: 0.09,
        sweep: 230,
        filterFrequency: 1400
      },
      landing: {
        type: 'sine',
        frequency: 150,
        duration: 0.22,
        volume: 0.11,
        sweep: -60,
        filterFrequency: 800
      },
      nitro: {
        type: 'square',
        frequency: 620,
        duration: 0.08,
        volume: 0.11,
        sweep: 260,
        filterFrequency: 2000
      },
      obstacle: {
        type: 'sawtooth',
        frequency: 250,
        duration: 0.12,
        volume: 0.08,
        sweep: -90,
        filterFrequency: 1100
      },
      horn: {
        type: 'triangle', frequency: 392, duration: 0.32, volume: 0.11,
        sweep: 0, filterFrequency: 720
      },
      brake: { type: 'sawtooth', frequency: 148, duration: 0.12, volume: 0.035, sweep: -38, filterFrequency: 420 },
      indicator: { type: 'sine', frequency: 1030, duration: 0.035, volume: 0.022, sweep: -180, filterFrequency: 1450 },
      educational: { type: 'triangle', frequency: 680, duration: 0.11, volume: 0.045, sweep: 145, filterFrequency: 1800 }
    };
    const config = configMap[kind] ?? configMap.collision;
    const cooldown = kind === 'collision' ? 650 : kind === 'brake' ? 1150 : kind === 'indicator' ? 0 : 160;
    if (cooldown && this._triggerCooldown(`sfx:${kind}`, cooldown)) return;
    this.playTone(config);
  }

  startHorn() {
    const context = this.ensureContext();
    if (!context || this.settings.muted || this.hornOscillators) return false;
    const filter = context.createBiquadFilter(), gain = context.createGain();
    const oscillators = [context.createOscillator(), context.createOscillator()];
    filter.type = 'bandpass'; filter.frequency.value = 410; filter.Q.value = 1.1;
    gain.gain.setValueAtTime(0.0001, context.currentTime); gain.gain.setTargetAtTime(0.09, context.currentTime, 0.025);
    oscillators[0].type = 'triangle'; oscillators[0].frequency.value = 392;
    oscillators[1].type = 'triangle'; oscillators[1].frequency.value = 493.88;
    oscillators.forEach((oscillator) => oscillator.connect(filter)); filter.connect(gain);
    gain.connect(this.effectsGain ?? this.masterGain); oscillators.forEach((oscillator) => oscillator.start());
    this.hornOscillators = oscillators; this.hornGain = gain; this.hornFilter = filter; this.audioState.hornActive = true;
    return true;
  }

  stopHorn() {
    if (!this.hornOscillators) return;
    if (this.context && this.hornGain) {
      this.hornGain.gain.setTargetAtTime(0.0001, this.context.currentTime, 0.035);
      const stopAt = this.context.currentTime + 0.16;
      this.hornOscillators.forEach((oscillator) => { try { oscillator.stop(stopAt); } catch { /* stopped already */ } });
    }
    this.hornOscillators = null; this.hornGain = null; this.hornFilter = null; this.audioState.hornActive = false;
  }

  updateDrivingEngine({ speedMps = 0, accelerate = false, gear = 'D', active = true } = {}) {
    if (!active || this.settings.muted) { this.stopEngine(); return; }
    const context = this.ensureContext(); if (!context) return;
    const speed = Math.abs(Number(speedMps) || 0);
    // Approximation: this prototype exposes neither RPM nor engine load telemetry.
    const estimatedLoad = accelerate ? 1 : Math.min(0.38, speed / 13);
    const frequency = (gear === 'R' ? 56 : 48) + estimatedLoad * 72 + Math.min(speed, 15) * 6.2;
    if (!this.engineOsc) {
      this.engineOsc = context.createOscillator(); this.engineOsc.type = 'sawtooth';
      this.engineFilter = context.createBiquadFilter(); this.engineFilter.type = 'lowpass';
      this.engineGain = context.createGain(); this.engineGain.gain.value = 0.0001;
      this.engineOsc.connect(this.engineFilter); this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.engineBus ?? this.masterGain); this.engineOsc.start();
    }
    const now = context.currentTime;
    const level = 0.022 + estimatedLoad * 0.04 + Math.min(speed / 18, 0.5) * 0.025;
    this.engineOsc.frequency.setTargetAtTime(frequency, now, 0.14);
    this.engineFilter.frequency.setTargetAtTime(360 + estimatedLoad * 620 + Math.min(speed, 15) * 34, now, 0.2);
    this.engineGain.gain.setTargetAtTime(level, now, 0.18);
    this.audioState.engineActive = true; this.audioState.engineFrequency = Math.round(frequency);
  }

  updateTrafficAudio({ player = null, vehicles = [], enabled = true } = {}) {
    const context = this.ensureContext(); if (!context) return;
    let nearest = null, nearestDistance = Infinity;
    if (enabled && player) for (const vehicle of vehicles) {
      const distance = Math.hypot((vehicle.x ?? 0) - player.x, (vehicle.z ?? 0) - player.z);
      if (distance < nearestDistance) { nearest = vehicle; nearestDistance = distance; }
    }
    if (!nearest || nearestDistance > 42 || this.settings.muted) {
      if (this.trafficGain) this.trafficGain.gain.setTargetAtTime(0.0001, context.currentTime, 0.28);
      this.audioState.trafficSources = 0; this.audioState.trafficNearestMeters = Number.isFinite(nearestDistance) ? Math.round(nearestDistance) : null; return;
    }
    if (!this.trafficOsc) {
      this.trafficOsc = context.createOscillator(); this.trafficFilter = context.createBiquadFilter(); this.trafficGain = context.createGain();
      this.trafficOsc.type = 'sawtooth'; this.trafficFilter.type = 'lowpass'; this.trafficGain.gain.value = 0.0001;
      this.trafficOsc.connect(this.trafficFilter); this.trafficFilter.connect(this.trafficGain);
      this.trafficGain.connect(this.environmentGain ?? this.masterGain); this.trafficOsc.start();
    }
    const normalized = Math.max(0, 1 - nearestDistance / 42), speed = Math.abs(nearest.speedMps ?? 3.2);
    this.trafficOsc.frequency.setTargetAtTime(42 + speed * 5, context.currentTime, 0.25);
    this.trafficFilter.frequency.setTargetAtTime(180 + speed * 85, context.currentTime, 0.3);
    this.trafficGain.gain.setTargetAtTime(0.004 + normalized * 0.042, context.currentTime, 0.24);
    this.audioState.trafficSources = 1; this.audioState.trafficNearestMeters = Math.round(nearestDistance);
  }

  setUrbanAmbience(routeId, active = true) {
    const context = this.ensureContext(); if (!context) return;
    const profile = ({ 'ruta-9': { frequency: 58, level: 0.012 }, 'mercado-petrolero': { frequency: 72, level: 0.017 },
      'centro-yacuiba': { frequency: 66, level: 0.015 } })[routeId] ?? { frequency: 62, level: 0.012 };
    if (!active || this.settings.muted) {
      if (this.ambientGain) this.ambientGain.gain.setTargetAtTime(0.0001, context.currentTime, 0.32);
      this.audioState.ambientProfile = null; return;
    }
    if (!this.ambientOsc) {
      this.ambientOsc = context.createOscillator(); this.ambientFilter = context.createBiquadFilter(); this.ambientGain = context.createGain();
      this.ambientOsc.type = 'triangle'; this.ambientFilter.type = 'lowpass'; this.ambientFilter.frequency.value = 175;
      this.ambientGain.gain.value = 0.0001;
      this.ambientOsc.connect(this.ambientFilter); this.ambientFilter.connect(this.ambientGain);
      this.ambientGain.connect(this.environmentGain ?? this.masterGain); this.ambientOsc.start();
    }
    this.ambientOsc.frequency.setTargetAtTime(profile.frequency, context.currentTime, 0.8);
    this.ambientGain.gain.setTargetAtTime(profile.level, context.currentTime, 0.55);
    this.audioState.ambientProfile = routeId ?? 'urban-synthetic';
  }

  playIndicatorTick(blinkTime = 0) {
    const bucket = Math.floor(Math.max(0, Number(blinkTime) || 0));
    const phase = (Math.max(0, Number(blinkTime) || 0) % 1);
    if (phase < 0.08 && this.audioState.lastIndicatorPhase !== bucket) {
      this.playSfx('indicator'); this.audioState.indicatorTickCount = (this.audioState.indicatorTickCount ?? 0) + 1;
    }
    this.audioState.lastIndicatorPhase = bucket;
  }

  getDiagnostics() {
    return { ...this.audioState, supported: Boolean(globalThis.AudioContext || globalThis.webkitAudioContext),
      contextState: this.context?.state ?? 'not-created', settings: { ...this.settings } };
  }

  handleRaceEvent(event) {
    if (!event || !event.type) return;
    const { type } = event;

    if (type === 'race_started') {
      this.startMusic('race');
      return;
    }

    if (type === 'collision') {
      this.playSfx('collision');
      return;
    }

    if (type === 'obstacle_avoided') {
      this.playSfx('obstacle');
      return;
    }

    if (type === 'jump_landed') {
      this.playSfx('landing');
      return;
    }

    if (type === 'nitro_second') {
      this.playSfx('nitro');
      return;
    }

    if (type === 'race_finished' || type === 'race_abandoned') {
      this.stopEngine();
      this.stopMusic();
      this.startMusic('menu');
      return;
    }

    if (type === 'speed_sample' && event.data?.milestone >= 180) {
      this.playSfx('nitro');
    }
  }

  updateEngine(speed = 0, acceleration = 0, nitroActive = false) {
    const context = this.ensureContext();
    if (!context) return;
    if (this.settings.muted) {
      if (this.engineGain) {
        this.engineGain.gain.setTargetAtTime(0.0001, context.currentTime, 0.08);
      }
      return;
    }

    if (!this.engineOsc) {
      this.engineOsc = context.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineFilter = context.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 650;
      this.engineGain = context.createGain();
      this.engineOsc.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.engineBus ?? this.masterGain);
      this.engineOsc.start();
    }

    const clampSpeed = clamp(Math.abs(speed), 0, 1.6);
    const driveBoost = nitroActive ? 80 : 0;
    const targetFrequency = 42 + clampSpeed * 120 + Math.max(0, acceleration * 30) + driveBoost;
    const targetLevel = clampSpeed * 0.12 + (nitroActive ? 0.06 : 0.01);

    this.engineOsc.frequency.setTargetAtTime(
      targetFrequency,
      context.currentTime,
      0.08
    );
    this.engineGain.gain.setTargetAtTime(
      targetLevel,
      context.currentTime,
      0.08
    );
    this.engineFilter.frequency.setTargetAtTime(
      600 + clampSpeed * 1000 + (nitroActive ? 600 : 0),
      context.currentTime,
      0.12
    );
  }

  stopEngine() {
    if (!this.context || !this.engineGain) return;
    this.engineGain.gain.setTargetAtTime(0.0001, this.context.currentTime, 0.08);
    this.audioState.engineActive = false;
  }

  startMusic(mode = 'menu') {
    if (this.musicTimer) {
      globalThis.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicMode = mode;
    if (this.settings.muted) return;
    const context = this.ensureContext();
    if (!context || !this.musicGain) return;

    const playlist = MUSIC_PLAYLIST[mode] ?? MUSIC_PLAYLIST.menu;
    const trackIndex = this.settings.shuffle
      ? Math.floor(Math.random() * playlist.length)
      : this.musicPlaylistIndex[mode] % playlist.length;
    if (!this.settings.shuffle) {
      this.musicPlaylistIndex[mode] += 1;
    }
    const pattern = playlist[trackIndex];

    let step = 0;
    this.musicTimer = globalThis.setInterval(() => {
      if (!this.context || this.settings.muted) return;
      const note = pattern[step % pattern.length];
      this.playTone({
        type: 'triangle',
        frequency: note,
        duration: mode === 'race' ? 0.18 : 0.24,
        volume: mode === 'race' ? 0.032 : 0.028,
        sweep: mode === 'race' ? 24 : 8,
        filterFrequency: mode === 'race' ? 1800 : 1300,
        attack: 0.012,
        release: 0.12,
        bus: 'music'
      });
      if (step % 2 === 0) {
        this.playTone({
          type: 'sawtooth',
          frequency: note / 2,
          duration: mode === 'race' ? 0.24 : 0.34,
          volume: mode === 'race' ? 0.022 : 0.018,
          filterFrequency: 520,
          attack: 0.015,
          release: 0.2,
          bus: 'music'
        });
      }
      step += 1;
    }, mode === 'race' ? 320 : 480);
  }

  stopMusic() {
    if (this.musicTimer) {
      globalThis.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  destroy() {
    this.stopMusic();
    this.stopHorn(); this.stopEngine();
    for (const oscillator of [this.trafficOsc, this.ambientOsc]) if (oscillator) { try { oscillator.stop(); } catch { /* already stopped */ } }
    if (this.engineOsc) {
      try {
        this.engineOsc.stop();
      } catch {
        // no-op
      }
    }
    if (this.context && typeof this.context.close === 'function') {
      this.context.close().catch(() => {});
    }
    this.context = null;
    this.masterGain = null;
    this.musicGain = null;
    this.effectsGain = null;
    this.engineBus = null; this.environmentGain = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.engineFilter = null;
    this.trafficOsc = null; this.trafficGain = null; this.trafficFilter = null;
    this.ambientOsc = null; this.ambientGain = null; this.ambientFilter = null;
  }
}
