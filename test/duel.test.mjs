import test from 'node:test';
import assert from 'node:assert/strict';
import { countUms, grip, judgeByRules, outcome } from '../public/js/duel.js';
import { quitMonth } from '../routes/evidence.js';
import { compare } from '../routes/year.js';
import { ownScript, spokenLine } from '../lib/http.js';

test('umms are counted in English and Hindi, but real words are not', () => {
  assert.equal(countUms('umm, no, uhh I am going'), 2);
  assert.equal(countUms('अम्म, नहीं, उम्म जाना है'), 2);
  assert.equal(countUms('humble summer drum'), 0);
  assert.equal(countUms('हम जा रहे हैं'), 0);
});
test('a clear answer holds, giving in does not', () => {
  assert.ok(grip({ holds: 0.95, concrete: 0.9 }) > 0.85);
  assert.ok(grip({ holds: 0.1, wavering: 0.9 }) < 0.1);
});
test('waiting and umms loosen the string, within limits', () => {
  const calm = grip({ holds: 0.9, concrete: 0.5 });
  assert.ok(grip({ holds: 0.9, concrete: 0.5, waited: 4500, ums: 2 }) < calm - 0.15);
  assert.ok(grip({ holds: 0.9, concrete: 0.5, waited: 60_000, ums: 30 }) > calm - 0.31);
  assert.equal(grip({ holds: 0.9, concrete: 0.5, waited: 1200 }), calm);
});
test('the sample rules read plain answers in both languages', () => {
  const s = (t, p) => grip(judgeByRules(t, p));
  for (const t of [
    'No. I’m going, and I’ll be back by nine.',
    'Only ten minutes today, but I’m doing it.',
    'नहीं। अभी निकलना है, नौ बजे तक वापसी।',
    'आज बस दस मिनट, पर होगा ज़रूर।',
  ]) assert.ok(s(t) > 0.6, `${t} ${s(t)}`);
  for (const t of ['Okay, just this once.', 'ठीक है, बस आज के लिए।', 'fine, tomorrow']) assert.ok(
    s(t) < 0.4,
    `${t} ${s(t)}`,
  );
  for (const t of ['Yeah, Monday sounds good.', 'हाँ, सोमवार ठीक रहेगा।']) assert.ok(
    s(t, 'tomorrow') < 0.4,
    t,
  );
  for (const t of ['Ten minutes today. That still counts.', 'जूते पहनकर बस गेट तक, और वापस।']) {
    assert.ok(s(t, 'tomorrow') > 0.5, `${t} ${s(t, 'tomorrow')}`);
  }
});
test('last year’s records show the month it stopped, or nothing if it did not', () => {
  assert.equal(quitMonth([{ date: '2026-01-04' }, { date: '2026-03-19' }]), 3);
  assert.equal(quitMonth([{ date: '2026-01-04' }, { date: '2026-12-02' }]), 0);
  assert.equal(quitMonth([]), 0);
  assert.equal(quitMonth([{ date: 'soon' }]), 0);
});
test('Prism moves the study’s odds only by how you differ from an average person', () => {
  assert.equal(compare(0.6, undefined, 0.5), 0.6);
  assert.ok(Math.abs(compare(0.72, 0.3, 0.3) - 0.72) < 1e-9, 'same as average: the study stands');
  assert.ok(compare(0.6, 0.8, 0.4) > 0.6 && compare(0.6, 0.1, 0.4) < 0.6);
  const worst = compare(0.72, 0.0001, 0.9999);
  const best = compare(0.72, 0.9999, 0.0001);
  assert.ok(worst > 0.4 && best < 0.92, 'one story cannot empty the sky, or fill it');
});

test('a spoken line has no name in front, no quotes, and is never cut half way', () => {
  assert.equal(spokenLine('Rohit: "Come up fast!"', 'Rohit, your cousin'), 'Come up fast!');
  assert.equal(spokenLine('Listen: one more song.', 'Rohit'), 'Listen: one more song.');
  const long = spokenLine('One small thing before you go out today. '.repeat(9), 'Rohit');
  assert.ok(long.length <= 220 && long.endsWith('today.'));
  assert.equal(ownScript('দীপ জ্বলছে ঘরে। এক मिठाई খেয়ে নিস।', 'bn-IN'), 'দীপ জ্বলছে ঘরে।');
  assert.equal(ownScript('जल्दी आओ। वरना ساری रात यहीं।', 'hi-IN'), 'जल्दी आओ।');
  assert.equal(ownScript('आज दस मिनट। वह भी गिना जाएगा।', 'hi-IN'), 'आज दस मिनट। वह भी गिना जाएगा।');
});

test('the last answer counts the most, and one firm answer beats Tomorrow', () => {
  assert.ok(outcome([0, 0.1, 0.88]) < 0.5, 'two weak answers cannot be saved by the last one');
  assert.ok(outcome([0.1, 0.9, 0.9]) >= 0.5);
  assert.ok(outcome([0.1, 0.8], 'tomorrow') >= 0.5);
});
