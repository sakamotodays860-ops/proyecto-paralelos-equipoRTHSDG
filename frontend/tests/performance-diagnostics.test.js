import test from 'node:test';
import assert from 'node:assert/strict';
import { PerformanceDiagnostics } from '../src/simulator/diagnostics/PerformanceDiagnostics.js';

test('performance sampler reports average frame rate and low percentile over a rolling window', () => {
  const sampler = new PerformanceDiagnostics({ windowSize: 30 });
  let result;
  for (let index = 0; index <= 30; index += 1) result = sampler.sample(index * 20, { drawCalls: 12 });
  assert.equal(result.fpsAverage, 50);
  assert.equal(result.fpsLow, 50);
  assert.equal(result.frameTimeMs, 20);
  assert.equal(result.drawCalls, 12);
});

test('performance sampler resets its rolling history', () => {
  const sampler = new PerformanceDiagnostics();
  sampler.sample(0, {}); sampler.sample(10, {}); sampler.reset();
  assert.deepEqual(sampler.sample(50, {}), { fpsAverage: 0, fpsLow: 0, frameTimeMs: 0 });
});
