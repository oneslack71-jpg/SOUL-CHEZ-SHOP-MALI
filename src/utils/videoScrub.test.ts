import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeScrollProgress,
  stepSmoothTime,
  mapProgressToVideoTime,
  shouldUpdateVideoTime,
} from './videoScrub';

test('computeScrollProgress maps sticky section scroll smoothly from 0 to 1', () => {
  // Section height = 3000, viewport = 1000 -> scrollable = 2000
  assert.equal(computeScrollProgress(200, 3000, 1000), 0);
  assert.equal(computeScrollProgress(0, 3000, 1000), 0);
  assert.equal(computeScrollProgress(-1000, 3000, 1000), 0.5);
  assert.equal(computeScrollProgress(-2000, 3000, 1000), 1);
  assert.equal(computeScrollProgress(-2500, 3000, 1000), 1);
});

test('stepSmoothTime uses exact exponential smoothing formula forward and backward', () => {
  const dt = 0.016;
  const expectedForward = 0 + (5 - 0) * (1 - Math.exp(-dt * 8));
  assert.ok(Math.abs(stepSmoothTime(0, 5, dt) - expectedForward) < 1e-9);

  // Reverse direction when scrolling UP
  const nextReverse = stepSmoothTime(4, 1, dt);
  assert.ok(nextReverse < 4 && nextReverse > 1);
});

test('mapProgressToVideoTime clamps duration safely', () => {
  assert.equal(mapProgressToVideoTime(0.5, 10), 5);
  assert.equal(mapProgressToVideoTime(1.4, 10), 10);
  assert.equal(mapProgressToVideoTime(-0.2, 10), 0);
  assert.equal(mapProgressToVideoTime(0.5, 0), 0);
});

test('shouldUpdateVideoTime skips negligible jitter', () => {
  assert.equal(shouldUpdateVideoTime(2.0, 2.002), false);
  assert.equal(shouldUpdateVideoTime(2.0, 2.05), true);
});
