import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FIT,
  fly,
  LINE,
  monthOf,
  PLAN_SHIFT,
  seedFrom,
  shift,
  STUDY,
  studyCurve,
} from '../public/js/sim.js';
import { averageDays, dateOf, dayOf, LIBRARY } from '../public/js/days2027.js';
import { SAMPLE } from '../public/js/sample.js';
import { exactly, fitEase, fitLine } from '../scripts/calibrate.mjs';

const stillUp = (r, day) => r.fates.filter((f) => f.cut === null || f.cut >= day).length / 1000;
const mean = (f, n = 40) =>
  Array.from({ length: n }, (_, s) => f(s * 104729 + 11)).reduce((a, b) => a + b, 0) / n;

test('an average person stays close to every figure the study published', () => {
  const near = { 7: 0.1, 31: 0.08, 90: 0.03, 181: 0.06 }; // the biggest gap is in the first week
  for (const { day, kept } of STUDY.filter((p) => p.day < 365)) {
    const here = mean((seed) => stillUp(fly(averageDays(), { seed }), day));
    assert.ok(Math.abs(here - kept) < near[day], `day ${day}: ${here.toFixed(3)} against ${kept}`);
  }
  const end = mean((seed) => fly(averageDays(), { seed }).left / 1000);
  assert.ok(Math.abs(end - studyCurve(365)) < 0.02, `31 December: ${end.toFixed(3)}`);
});

test('the numbers in sim.js are the ones the calibration finds', () => {
  const { rate, shape } = fitLine();
  assert.ok(Math.abs(rate - LINE.rate) < 0.005 && Math.abs(shape - LINE.shape) < 0.005);
  assert.ok(Math.abs(fitEase() - FIT.ease) < 0.02);
});

test('a thousand kites agree with the exact odds', () => {
  for (const days of [averageDays(), SAMPLE.days]) {
    for (const day of [31, 181, 365]) {
      const flown = mean((seed) => stillUp(fly(days, { seed }), day));
      assert.ok(Math.abs(flown - exactly(days, day)) < 0.01, `day ${day}`);
    }
  }
});

test('the same person and seed always give the same thousand kites', () => {
  assert.deepEqual(fly(SAMPLE.days, { seed: 5 }), fly(SAMPLE.days, { seed: 5 }));
  assert.notEqual(fly(SAMPLE.days, { seed: 5 }).left, fly(SAMPLE.days, { seed: 6 }).left);
});

test('a plan never cuts a kite that would have survived', () => {
  const before = fly(SAMPLE.days, SAMPLE);
  for (const id of ['wedding', 'trip', 'diwali']) {
    const days = SAMPLE.days.map((d) => d.id === id ? { ...d, plan: { hold: 'x', back: 'y' } } : d);
    const after = fly(days, SAMPLE);
    before.fates.forEach((f, i) => {
      if (f.cut === null) assert.equal(after.fates[i].cut, null);
    });
    assert.ok(after.left >= before.left);
  }
});

test('missing a day and coming back does not cut a kite', () => {
  const days = averageDays().map((d) => ({ ...d, hold: 0.03, back: 0.97 }));
  const r = fly(days, { seed: 1, fit: { ordinary: 0, early: 0, ease: 0 } });
  assert.ok(r.left > 600, `only ${r.left} left`);
  assert.ok(r.missesPerSurvivor > 10);
});

test('every fallen kite has exactly one reason and a date in 2027', () => {
  const r = fly(SAMPLE.days, SAMPLE);
  assert.equal(r.causes.reduce((a, c) => a + c.count, 0) + r.left, 1000);
  for (const f of r.fates) {
    if (f.cut !== null) {
      assert.ok(f.cut >= 0 && f.cut < 365);
      assert.ok(f.why);
      assert.ok(monthOf(f.cut) >= 0);
    }
  }
});

test('plan effect matches the size found in the research', () => {
  assert.ok(Math.abs(PLAN_SHIFT - 1.179) < 0.01);
  assert.ok(Math.abs(shift(0.5, PLAN_SHIFT) - 0.765) < 0.01);
});

test('festival dates are the 2027 ones', () => {
  const on = (id) => dateOf(LIBRARY.find((d) => d.id === id).day).toISOString().slice(0, 10);
  assert.equal(on('sankranti'), '2027-01-15');
  assert.equal(on('holi'), '2027-03-22');
  assert.equal(on('festive'), '2027-09-04');
  assert.equal(on('diwali'), '2027-10-29');
  assert.equal(dayOf(12, 31), 364);
});

test('a seed can come from any language', () => {
  assert.notEqual(seedFrom('रोज़ चलना'), seedFrom('रोज़ दौड़ना'));
  assert.equal(seedFrom('gym'), seedFrom('gym'));
});
