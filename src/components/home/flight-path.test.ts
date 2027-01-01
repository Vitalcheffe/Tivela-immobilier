import assert from 'node:assert/strict';
import test from 'node:test';
import { cameraAt, scrollProgress, stopAt } from './flight-path';

test('flight opens on the Atlantic coast and ends over the emirates', () => {
  const start = cameraAt(0);
  const end = cameraAt(1);
  assert.ok(start.lng < -7.8 && start.lat > 33 && start.lat < 34);
  assert.ok(start.pitch >= 55);
  assert.ok(end.lng > 53 && end.lng < 56);
  assert.equal(stopAt(0.02), 'coast');
  assert.equal(stopAt(0.3), 'casablanca');
  assert.equal(stopAt(0.78), 'dubai');
  assert.equal(stopAt(0.96), 'emirates');
});

test('camera holds the residential stops before the corridor climb', () => {
  const casa = cameraAt(0.3);
  const held = cameraAt(0.36);
  assert.ok(Math.abs(casa.lng - held.lng) < 0.001);
  assert.ok(casa.zoom > 14.5);
  assert.ok(cameraAt(0.46).zoom < 8);
  assert.ok(cameraAt(0.78).zoom > 13);
});

test('camera interpolation stays continuous across the corridor arc', () => {
  const a = cameraAt(0.55);
  const b = cameraAt(0.57);
  assert.ok(Math.abs(a.lng - b.lng) < 8);
  assert.ok(cameraAt(0.26).zoom > 13);
  assert.ok(cameraAt(0.74).zoom > 13);
});

test('scroll progress clamps to the pinned section', () => {
  assert.equal(scrollProgress(0, 4000, 800, -20), 0);
  assert.equal(scrollProgress(0, 4000, 800, 3200), 1);
  assert.ok(scrollProgress(0, 4000, 800, 1600) > 0.4);
});
