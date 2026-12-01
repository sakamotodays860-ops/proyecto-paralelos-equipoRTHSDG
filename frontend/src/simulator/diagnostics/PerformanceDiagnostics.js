/** Small rolling performance sampler for an active Three.js driving view. */
export class PerformanceDiagnostics {
  constructor({ windowSize = 120 } = {}) {
    this.windowSize = Math.max(30, windowSize);
    this.samples = [];
    this.lastAt = null;
  }

  reset() { this.samples.length = 0; this.lastAt = null; }

  sample(now, stats) {
    if (this.lastAt !== null && now > this.lastAt) {
      this.samples.push(now - this.lastAt);
      if (this.samples.length > this.windowSize) this.samples.shift();
    }
    this.lastAt = now;
    if (!this.samples.length) return { fpsAverage: 0, fpsLow: 0, frameTimeMs: 0, ...stats };
    const sorted = [...this.samples].sort((a, b) => a - b);
    const averageMs = this.samples.reduce((sum, value) => sum + value, 0) / this.samples.length;
    const lowIndex = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9));
    return {
      fpsAverage: Math.round(1000 / averageMs),
      fpsLow: Math.round(1000 / sorted[lowIndex]),
      frameTimeMs: Number(averageMs.toFixed(1)),
      ...stats
    };
  }
}
