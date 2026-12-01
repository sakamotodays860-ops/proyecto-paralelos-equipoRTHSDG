/** Learning catalogue. Legal status is deliberately separate from implementation state. */
export const TRAFFIC_RULES = Object.freeze([
  { id: 'speed-limit', title: 'Velocidad máxima aplicable', status: 'NORMATIVA VERIFICADA', norm: 'Reglamento del Código de Tránsito, arts. 112–116', implemented: 'resolver-only' },
  { id: 'reduce-for-hazard', title: 'Reducir ante riesgos e intersecciones', status: 'NORMATIVA VERIFICADA', norm: 'Reglamento, art. 115', implemented: 'instructor-observation' },
  { id: 'pedestrian-crossing', title: 'Proteger el paso peatonal', status: 'NORMATIVA VERIFICADA', norm: 'Código, art. 189; Reglamento, arts. 153, 156–158', implemented: 'simulation-event' },
  { id: 'red-light', title: 'Respetar semáforo', status: 'REGLA DE SIMULACIÓN', norm: 'Semáforos educativos B.2; sin localización OSM verificada', implemented: 'simulation-event' },
  { id: 'stop-sign', title: 'Detenerse antes de PARE', status: 'REGLA DE SIMULACIÓN', norm: 'Ejercicio sintético; ubicación no geográfica', implemented: 'technical-exercise' },
  { id: 'yield-sign', title: 'Ceder paso en señal CEDA', status: 'REGLA DE SIMULACIÓN', norm: 'Ejercicio técnico didáctico; lámina oficial y ubicación real pendientes de verificación', implemented: 'technical-exercise' },
  { id: 'turn-indicator', title: 'Anunciar virajes', status: 'NORMATIVA VERIFICADA', norm: 'Reglamento, arts. 46–47; los umbrales de anticipación son criterio del ejercicio', implemented: 'trajectory-evaluation' },
  { id: 'intersection-priority', title: 'Aproximación y giro en intersección', status: 'REGLA DE SIMULACIÓN', norm: 'Conflictos de actores sintéticos; no inferir prioridad local sin señales/verificación', implemented: 'technical-exercise' },
  { id: 'roundabout', title: 'Circular por zona giratoria', status: 'REGLA DE SIMULACIÓN', norm: 'Reglamento, art. 83: circular por la derecha dejando el obstáculo a la izquierda, salvo señal contraria; salida didáctica configurable', implemented: 'technical-exercise' },
  { id: 'parking', title: 'Estacionamiento de precisión', status: 'REGLA DE SIMULACIÓN', norm: 'Tolerancias geométricas del juego; Reglamento arts. 121–125 solo como referencia general', implemented: 'synthetic-parking-exercise' },
  { id: 'collision-risk', title: 'Prevención de colisiones', status: 'INTERPRETACIÓN EDUCATIVA', norm: 'Reglamento, arts. 75, 115; criterios del juego no equivalen a infracción', implemented: 'simulation-event' }
]);

export class TrafficRuleRegistry {
  constructor(rules = TRAFFIC_RULES) { this.rules = new Map(rules.map((rule) => [rule.id, Object.freeze({ ...rule })])); }
  get(id) { return this.rules.get(id) ?? null; }
  list() { return [...this.rules.values()]; }
  dispose() { this.rules.clear(); }
}
