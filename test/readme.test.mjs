// The README makes promises. These tests keep them in step with the code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { routeNames } from '../api/index.js';
import { LANGS as SPOKEN, voiceFor } from '../lib/cast.js';
import { averageDays, LIBRARY } from '../public/js/days2027.js';
import { LANGS } from '../public/js/i18n.js';
import { SAMPLE } from '../public/js/sample.js';
import { fly, STUDY, studyCurve } from '../public/js/sim.js';
import { exactly } from '../scripts/calibrate.mjs';

const root = new URL('../', import.meta.url);
const text = (path) => readFileSync(new URL(path, root), 'utf8');
const readme = text('README.md');
const says = (words) => assert.ok(readme.includes(words), `the README should say: ${words}`);

test('the sample ends where the README says it does', () => {
  const after = (...ids) => fly(
    SAMPLE.days.map((d) => ids.includes(d.id) ? { ...d, plan: { hold: 'x', back: 'y' } } : d),
    SAMPLE,
  );
  says(`| Nothing | ${after().left} |`);
  says(`| The wedding | ${after('wedding').left} |`);
  says(`| The wedding and the summer trip | ${after('wedding', 'trip').left} |`);
  says(`| The wedding, the trip and Diwali | ${after('wedding', 'trip', 'diwali').left} |`);
  const before = after();
  const january =
    before.fates.filter((f) => f.cut !== null && f.cut < 31).length / (1000 - before.left);
  assert.ok(january > 0.42 && january < 0.5, `${january} of the falling is in January`);
});

test('the README compares an average person with the study the way the code does', () => {
  const pct = (x) => `${Math.round(100 * x)}%`;
  const days = averageDays();
  for (const [name, day] of [
    ['One week', 7],
    ['One month', 31],
    ['Three months', 90],
    ['Six months', 181],
  ]) {
    says(`| ${name} | ${pct(STUDY.find((p) => p.day === day).kept)} | ${pct(exactly(days, day))} |`);
  }
  says(
    `| 31 December | not measured (the curve says ${pct(studyCurve(365))}) | ${pct(exactly(days, 365))} |`,
  );
  const wedding = LIBRARY.find((d) => d.id === 'wedding');
  says(`A wedding week starts at ${wedding.hold} and ${wedding.back}`);
});

test('the counts in the README are the real ones', () => {
  const parts = ['object', 'female', 'male'];
  const days = [...LIBRARY.map((d) => d.id), 'tomorrow'];
  const voices = new Set(
    SPOKEN.flatMap((l) => days.flatMap((d) => parts.map((g) => voiceFor(l, d, g)))),
  );
  says(`${voices.size} different voices`);
  says(`${routeNames.length} small routes`);
  says(`${SPOKEN.length} languages`);
  const words = { 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'all eleven' };
  says(`The pages themselves are written in ${words[LANGS.length]}`);
  const { replies } = JSON.parse(text('test/replies.json'));
  assert.equal(new Set(replies.map((r) => r.lang)).size, 11);
  says(`${replies.length} answers in all eleven languages`);
  says(`on ${replies.filter((r) => r.fresh).length} answers kept aside`);
  const recorded = new Set(
    SPOKEN.flatMap((l) => [...SAMPLE.days.map((d) => d.id), 'tomorrow'].map((d) => voiceFor(l, d))),
  );
  says(
    `${Object.keys(JSON.parse(text('public/voice/manifest.json'))).length} lines, in ${recorded.size} different voices`,
  );

  const tests = readdirSync(new URL('test/', root)).filter((f) => f.endsWith('.test.mjs')).reduce(
    (sum, f) => sum + text(`test/${f}`).match(/^test\(/gm).length,
    0,
  );
  says(`${tests} tests run in`);

  const code = [
    'index.html',
    'styles.css',
    ...readdirSync(new URL('public/js/', root), { recursive: true }).filter((f) => f.endsWith(
      '.js',
    )).map((f) => `js/${f}`),
  ];
  const kb = code.reduce((sum, f) => sum + gzipSync(text(`public/${f}`)).length, 0) / 1000;
  const claim = Number(/about (\d+) KB compressed/.exec(readme)[1]);
  assert.ok(Math.abs(kb - claim) < 3, `${kb.toFixed(1)} KB`);
});

test('every link and picture in the documents leads somewhere', () => {
  for (const file of [
    'README.md',
    'DESIGN.md',
    'docs/SETUP.md',
    'docs/SOURCES.md',
    'docs/DECISIONS.md',
    'agents/live-caller.md',
  ]) {
    const at = new URL(file, root);
    const body = text(file).replace(/```[\s\S]*?```/g, '');
    const heads = [...body.matchAll(/^#+ (.+)$/gm)].map((m) => m[1].toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, '')
      .trim()
      .replace(/\s/g, '-'));
    for (const [, link] of body.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^https?:/.test(link)) continue;
      if (link.startsWith('#')) {
        assert.ok(heads.includes(link.slice(1)), `${file}: ${link}`);
      } else {
        assert.ok(existsSync(new URL(link, at)), `${file}: ${link}`);
      }
    }
  }
});
