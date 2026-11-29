import { axisAngleDifference, orientedRectangle, rectanglesOverlap, rectangleContains } from './ParkingGeometry.js';

/** Reproducible parking evaluation for explicitly configured training stalls. */
export class ParkingManeuverDetector {
  constructor({ sessionId = 'session', config } = {}) {
    if (!config?.slot || !config?.vehicleFootprint) throw new TypeError('Parking detector requires a slot and vehicle footprint.');
    this.config = config;
    this.reset(sessionId);
  }

  reset(sessionId = this.sessionId) {
    this.sessionId = sessionId;
    this.approachReported = false;
    this.slotReported = false;
    this.reverseReported = false;
    this.reverseEntryObserved = false;
    this.previousSlotOverlap = false;
    this.indicatorObserved = false;
    this.indicatorReported = false;
    this.speedReported = false;
    this.finalized = false;
    this.completed = false;
    this.contactSequence = 0;
    this.activeContacts = new Set();
    this.collisionCount = 0;
    this.maxSpeedMps = 0;
  }

  dispose() {
    this.activeContacts.clear();
    this.finalized = true;
    this.config = null;
  }

  update({ current, parkingBrake = false, collisionContacts = [] } = {}) {
    if (!current) return { events: [], guidance: 'Acércate a la plaza del ejercicio.', status: 'approach' };
    const events = [];
    const config = this.config;
    const slot = orientedRectangle(config.slot.center, config.slot.lengthM, config.slot.widthM, config.slot.heading);
    const vehicle = orientedRectangle([current.x, current.z], config.vehicleFootprint.lengthM,
      config.vehicleFootprint.widthM, current.heading ?? 0);
    const distanceM = Math.hypot(current.x - slot.center.x, current.z - slot.center.z);
    const intersectsSlot = rectanglesOverlap(vehicle, slot);
    const insideSlot = rectangleContains(slot, vehicle, config.positionMarginM ?? 0.12);
    const orientationErrorRad = axisAngleDifference(current.heading ?? 0, config.slot.heading);
    const stopped = Math.abs(current.speedMps ?? 0) <= (config.stopSpeedMps ?? 0.06);
    const aligned = orientationErrorRad <= (config.headingToleranceRad ?? 0.18);
    const position = this.positionQuality(current, slot, vehicle, insideSlot);
    this.maxSpeedMps = Math.max(this.maxSpeedMps, Math.abs(current.speedMps ?? 0));
    const movingInReverse = current.gear === 'R' && (current.speedMps ?? 0) < -0.02;

    if (!this.approachReported && distanceM <= (config.approachDistanceM ?? 24)) {
      this.approachReported = true;
      events.push(this.event('parking-approaching', 'approach', { distanceM: rounded(distanceM) }));
    }
    if (this.approachReported && movingInReverse && !this.reverseReported) {
      this.reverseReported = true;
      events.push(this.event('parking-reverse-used', 'reverse', { speedMps: rounded(Math.abs(current.speedMps)) }));
    }
    if (intersectsSlot && !this.previousSlotOverlap) {
      if (!this.slotReported) {
        this.slotReported = true;
        events.push(this.event('parking-slot-entered', 'slot', { centerInside: pointInside(slot, vehicle.center),
          gear: current.gear, movingInReverse }));
      }
      if (this.config.requireReverseEntry && movingInReverse && !this.reverseEntryObserved) {
        this.reverseEntryObserved = true;
        events.push(this.event('parking-reverse-entry', 'reverse-entry', { position: { x: rounded(current.x), z: rounded(current.z) } }));
      }
    }
    this.previousSlotOverlap = intersectsSlot;
    if (this.config.requireIndicator && current.signal === this.config.requireIndicator && !this.reverseReported) {
      this.indicatorObserved = true;
      if (!this.indicatorReported) {
        this.indicatorReported = true;
        events.push(this.event('parking-indicator-used', 'indicator', { signal: current.signal }));
      }
    }
    if (distanceM <= (config.speedCheckDistanceM ?? 8)
      && Math.abs(current.speedMps ?? 0) > (config.maxManeuverSpeedMps ?? 2.5) && !this.speedReported) {
      this.speedReported = true;
      events.push(this.event('parking-speed-high', 'speed', { speedMps: rounded(Math.abs(current.speedMps)),
        maxManeuverSpeedMps: config.maxManeuverSpeedMps ?? 2.5 }));
    }

    const nowContacts = new Set(collisionContacts.map((contact) => String(contact.id)));
    for (const contact of collisionContacts) {
      const id = String(contact.id);
      if (this.activeContacts.has(id)) continue;
      this.contactSequence += 1;
      this.collisionCount += 1;
      events.push(this.event('parking-collision', `${id}:${this.contactSequence}`, { obstacleId: id,
        contactType: contact.type ?? 'obstacle', totalContacts: this.collisionCount }));
    }
    this.activeContacts = nowContacts;

    const reverseValid = !config.requireReverseUse || this.reverseReported;
    const reverseEntryValid = !config.requireReverseEntry || this.reverseEntryObserved;
    const indicatorValid = !config.requireIndicator || this.indicatorObserved;
    const valid = position.positionValid && aligned && stopped && (!config.requireParkingBrake || parkingBrake)
      && reverseValid && reverseEntryValid && indicatorValid;
    if (valid && !this.completed) {
      this.completed = true;
      events.push(this.event('parking-completed', 'complete', this.resultData({ ...position, aligned, stopped,
        parkingBrake, orientationErrorRad, current })));
    }

    let guidance, status;
    if (this.completed) { status = 'completed'; guidance = 'Estacionamiento completado. Revisa el resultado educativo.'; }
    else if (distanceM > (config.approachDistanceM ?? 24)) { status = 'approach'; guidance = 'Acércate al área y reduce la velocidad antes de maniobrar.'; }
    else if (distanceM > (config.alignDistanceM ?? 8) && !intersectsSlot) { status = 'align'; guidance = 'Alinéate con la plaza y comprueba el espacio disponible.'; }
    else if (intersectsSlot && !position.positionValid) {
      status = position.curbValid === false ? 'curb-distance' : 'position';
      guidance = position.curbValid === false ? 'Ajusta la distancia lateral respecto del bordillo.'
        : position.longitudinalValid === false ? 'Ajusta la posición longitudinal entre los vehículos.'
          : 'Corrige la posición: parte de la carrocería queda fuera de la plaza.';
    }
    else if (config.requireReverseEntry && insideSlot && !this.reverseEntryObserved) {
      status = 'reverse-entry'; guidance = 'La plaza se completa entrando marcha atrás, no por el frente.';
    }
    else if (config.requireIndicator && !this.indicatorObserved) {
      status = 'signal'; guidance = 'Señaliza la maniobra con la direccional derecha.';
    }
    else if (insideSlot && !aligned) { status = 'orientation'; guidance = 'Corrige la dirección para quedar alineado con la plaza.'; }
    else if (insideSlot && !stopped) { status = 'stop'; guidance = 'Detén completamente el vehículo dentro de la plaza.'; }
    else if (insideSlot && stopped && config.requireParkingBrake && !parkingBrake) { status = 'secure'; guidance = 'Activa el freno de estacionamiento con P.'; }
    else if (current.gear === 'R' && Math.abs(current.speedMps ?? 0) < 0.02) { status = 'reverse'; guidance = 'Retrocede lentamente y observa los obstáculos.'; }
    else { status = 'position'; guidance = 'Comprueba el espacio y continúa la maniobra a baja velocidad.'; }

    return { events, guidance, status, insideSlot, aligned, stopped, parkingBrake: Boolean(parkingBrake),
      ...position, reverseUsed: this.reverseReported, reverseEntryObserved: this.reverseEntryObserved,
      indicatorObserved: this.indicatorObserved, distanceM: rounded(distanceM),
      orientationErrorRad: rounded(orientationErrorRad), collisionCount: this.collisionCount };
  }

  finalize(current, parkingBrake = false) {
    if (this.finalized || this.completed) return null;
    if (!current) return null;
    this.finalized = true;
    const slot = orientedRectangle(this.config.slot.center, this.config.slot.lengthM, this.config.slot.widthM, this.config.slot.heading);
    const vehicle = orientedRectangle([current.x, current.z], this.config.vehicleFootprint.lengthM,
      this.config.vehicleFootprint.widthM, current.heading ?? 0);
    const insideSlot = rectangleContains(slot, vehicle, this.config.positionMarginM ?? 0.12);
    const orientationErrorRad = axisAngleDifference(current.heading ?? 0, this.config.slot.heading);
    const position = this.positionQuality(current, slot, vehicle, insideSlot);
    return this.event('parking-attempt-failed', 'failed', this.resultData({ ...position,
      aligned: orientationErrorRad <= (this.config.headingToleranceRad ?? 0.18),
      stopped: Math.abs(current.speedMps ?? 0) <= (this.config.stopSpeedMps ?? 0.06),
      parkingBrake, orientationErrorRad, current }));
  }

  positionQuality(current, slot, vehicle, insideSlot) {
    const config = this.config;
    const offset = { x: current.x - slot.center.x, z: current.z - slot.center.z };
    const longitudinalOffsetM = Math.abs(offset.x * slot.forward.x + offset.z * slot.forward.z);
    const longitudinalValid = longitudinalOffsetM <= (config.longitudinalCenterToleranceM ?? Infinity);
    let curbGapM = null, curbValid = true;
    if (config.curbEdge?.axis === 'x') {
      const radiusX = vehicle.halfLength * Math.abs(vehicle.forward.x) + vehicle.halfWidth * Math.abs(vehicle.lateral.x);
      curbGapM = config.curbEdge.side === 'negative'
        ? current.x - radiusX - config.curbEdge.edgeM
        : config.curbEdge.edgeM - (current.x + radiusX);
      curbValid = curbGapM >= config.curbEdge.minGapM && curbGapM <= config.curbEdge.maxGapM;
    }
    return { positionValid: insideSlot && longitudinalValid && curbValid,
      longitudinalValid, longitudinalOffsetM: rounded(longitudinalOffsetM), curbValid,
      curbGapM: curbGapM == null ? null : rounded(curbGapM) };
  }

  resultData({ positionValid, longitudinalValid = true, longitudinalOffsetM = 0,
    curbValid = true, curbGapM = null, aligned, stopped, parkingBrake, orientationErrorRad, current }) {
    return { mode: this.config.mode ?? 'battery', positionValid, longitudinalValid, longitudinalOffsetM,
      curbValid, curbGapM, orientationValid: aligned, stopped,
      parkingBrake: Boolean(parkingBrake), gear: current.gear, speedMps: rounded(Math.abs(current.speedMps ?? 0)),
      orientationErrorRad: rounded(orientationErrorRad), collisionCount: this.collisionCount,
      maximumSpeedMps: rounded(this.maxSpeedMps), reverseUsed: this.reverseReported,
      reverseEntryValid: !this.config.requireReverseEntry || this.reverseEntryObserved,
      reverseEntryObserved: this.reverseEntryObserved,
      reverseUseValid: !this.config.requireReverseUse || this.reverseReported,
      indicatorValid: !this.config.requireIndicator || this.indicatorObserved,
      source: 'simulated-educational', verified: false };
  }

  event(type, key, data) {
    return { id: `${type}:${this.sessionId}:${key}`, type, ruleId: 'parking', at: Date.now(),
      data: { mode: this.config?.mode ?? 'battery', ...data, source: 'simulated-educational', verified: false } };
  }
}

function pointInside(rectangle, point) {
  const dx = point.x - rectangle.center.x, dz = point.z - rectangle.center.z;
  return Math.abs(dx * rectangle.forward.x + dz * rectangle.forward.z) <= rectangle.halfLength
    && Math.abs(dx * rectangle.lateral.x + dz * rectangle.lateral.z) <= rectangle.halfWidth;
}
function rounded(value) { return Math.round((Number(value) || 0) * 1000) / 1000; }
