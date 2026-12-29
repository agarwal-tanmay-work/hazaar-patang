// The parts of the page that can be checked without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { friendCalendar, makeCalendar } from '../public/js/calendar.js';
import { averageDays, today } from '../public/js/days2027.js';
import { grip, judgeByRules } from '../public/js/duel.js';
import { fromLink, toLink } from '../public/js/firki.js';
import { LANGS } from '../public/js/i18n.js';
import { resample, toWav } from '../public/js/mic.js';
import { daysFromStory } from '../public/js/offline.js';
import { fly } from '../public/js/sim.js';
import { sound } from '../public/js/sound.js';

const read = (path) => readFileSync(new URL(`../public/${path}`, import.meta.url), 'utf8');
const packs = Object.fromEntries(LANGS.map((l) => [l.file, JSON.parse(read(`lang/${l.file}.json`))]));
const teller = (pack) => (key, vars = {}) => String(pack.ui[key]).replace(/\{(\w+)\}/g, (_, k) =>
  vars[k] ?? '');
const HINDI = {
  id: 'wedding',
  day: 43,
  title: 'भाई की शादी वाला हफ़्ता',
  caller: 'आपका भाई रोहित',
  hold: 'नहीं। अभी निकलना है; नौ बजे तक, वापसी।',
  back: 'आज दस मिनट। वह भी गिना जाएगा।',
};

/** Undo folding and escaping the way a calendar app does. */
const parse = (text) => text
  .replace(/\r\n[ \t]/g, '')
  .split('\r\n')
  .filter(Boolean)
  .map((line) => {
    const at = line.indexOf(':');
    const value = line.slice(at + 1).replace(/\\n/g, '\n').replace(/\\([\\;,])/g, '$1');
    return [line.slice(0, at), value];
  });

test('the calendar has the day itself and the morning after, and survives a strict reader', () => {
  const text = makeCalendar([HINDI], teller(packs.hi), new Date(Date.UTC(2026, 11, 28)));
  for (const line of text.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(!text.replaceAll('\r\n', '').includes('\n'));
  const lines = parse(text);
  const all = (name) => lines.filter(([k]) => k === name).map(([, v]) => v);
  assert.deepEqual(all('DTSTART;VALUE=DATE'), ['20270213', '20270214']);
  assert.deepEqual(all('DTEND;VALUE=DATE'), ['20270214', '20270215']);
  assert.ok(all('DESCRIPTION').some((d) => d.includes(HINDI.hold)));
  assert.equal(new Set(all('UID')).size, 2);
});

test('your friend gets one question on the morning after', () => {
  const lines = parse(friendCalendar([HINDI], 'Riya', teller(packs.en)));
  const starts = lines.filter(([k]) => k.startsWith('DTSTART')).map(([, v]) => v);
  assert.deepEqual(starts, ['20270214']);
  assert.ok(lines.some(([k, v]) => k === 'SUMMARY' && v === 'Ask Riya: did you go back?'));
});

test('a plan fits in a link and comes out the same', async () => {
  const plan = {
    name: 'रिया',
    resolution: 'हफ़्ते में तीन सुबह जिम',
    lang: 'hi-IN',
    plans: [HINDI, { ...HINDI, day: 148 }, { ...HINDI, day: 301 }],
  };
  const link = await toLink(plan, 'https://example.com');
  assert.ok(link.length < 900, `${link.length} characters`);
  const back = await fromLink(new URL(link).hash);
  assert.deepEqual([back.name, back.resolution, back.lang], [plan.name, plan.resolution, plan.lang]);
  assert.deepEqual(back.plans.map((p) => [p.day, p.hold]), plan.plans.map((p) => [p.day, p.hold]));
});

test('a broken or edited link is refused or trimmed, never trusted', async () => {
  for (const bad of ['', '#firki=', '#firki=%%%', '#firki=AAAA', '#other=1']) {
    assert.equal(await fromLink(bad), null, bad);
  }
  const long = {
    name: 'x'.repeat(500),
    resolution: 'y'.repeat(500),
    lang: 'xx',
    plans: [{ ...HINDI, title: 'z'.repeat(900) }, { ...HINDI, day: 9999 }],
  };
  const back = await fromLink(new URL(await toLink(long, 'https://example.com')).hash);
  assert.equal(back.name.length, 30);
  assert.equal(back.resolution.length, 80);
  assert.equal(back.lang, 'en-IN');
  assert.deepEqual(back.plans.map((p) => p.title.length), [60]);
});

test('today is counted from 1 January 2027, and can be pretended', () => {
  assert.equal(today('', new Date(2026, 11, 27, 23, 50)), -5);
  assert.equal(today('', new Date(2027, 0, 1, 0, 5)), 0);
  assert.equal(today('?on=2027-02-14'), 44);
  assert.equal(today('?on=nonsense', new Date(2027, 0, 2)), 1);
});

test('without a key, the days you name get harder and the month you stopped is found', () => {
  const plain = Object.fromEntries(averageDays().map((d) => [d.id, d]));
  const story =
    'Gym three mornings a week. I stopped in March. My cousin keeps me out late and then the whole week is gone.';
  const { days, quitMonth } = daysFromStory(story);
  const mine = Object.fromEntries(days.map((d) => [d.id, d]));
  assert.equal(quitMonth, 3);
  assert.ok(mine.wedding.hold < plain.wedding.hold && mine.wedding.back < plain.wedding.back);
  assert.ok(mine.yearend.back < plain.yearend.back);
  assert.ok(days.length <= 13);
  assert.equal(daysFromStory('मैं हर साल मार्च में जिम छोड़ देता हूँ।').quitMonth, 3);
  assert.ok(fly(days).left < fly(averageDays()).left);
});

test('recordings are plain 16 kHz WAV', () => {
  const wav = toWav(resample(new Float32Array(48000).fill(0.5), 48000, 16000), 16000);
  const v = new DataView(wav.buffer);
  assert.equal(new TextDecoder().decode(wav.subarray(0, 4)), 'RIFF');
  assert.equal(v.getUint32(24, true), 16000);
  assert.equal(v.getUint32(40, true), 32000);
  assert.equal(v.getInt16(44 + 100, true), 16383);
});

// ---------- languages ----------
const flat = (o, at = '') => Object.entries(o).flatMap(([k, v]) =>
  typeof v === 'object' ? flat(v, `${at}${k}.`) : [[at + k, String(v)]]
);
const holes = (s) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join();

test('every language has every line, with the same blanks to fill', () => {
  const en = new Map(flat(packs.en));
  for (const [file, { dates, ...pack }] of Object.entries(packs)) {
    const mine = new Map(flat(pack));
    // Only the two languages Chrome has no dates for bring their own.
    assert.equal(Boolean(dates), ['pa', 'or'].includes(file), file);
    if (dates) {
      assert.deepEqual([dates.weekdays.length, dates.months.length], [7, 12]);
      assert.ok(dates.today && dates.tomorrow && dates.inDays.includes('{n}'));
    }
    assert.deepEqual([...mine.keys()].sort(), [...en.keys()].sort(), file);
    for (const [key, text] of mine) {
      assert.ok(text.trim(), `${file} ${key} is empty`);
      const may = [holes(en.get(key)), key === 'ui.kiteAlive' ? '{n},{n}' : null];
      assert.ok(may.includes(holes(text)), `${file} ${key}: ${text}`);
    }
  }
  assert.deepEqual(
    readdirSync(new URL('../public/lang/', import.meta.url)).sort(),
    LANGS.map((l) => `${l.file}.json`).sort(),
  );
});

test('every word the page asks for exists', () => {
  const page = read('index.html');
  for (const [, key] of page.matchAll(/data-(?:t|hint)="(\w+)"/g)) assert.ok(packs.en.ui[key], key);
  const code = readdirSync(new URL('../public/js/', import.meta.url), { recursive: true })
    .filter((f) => f.endsWith('.js'))
    .map((f) => read(`js/${f.replaceAll('\\', '/')}`))
    .join('\n');
  for (const [, key] of code.matchAll(/\bt\('(\w+)'/g)) assert.ok(packs.en.ui[key], key);
  for (const [, id] of code.matchAll(/\$\('(\w+)'\)/g)) {
    assert.ok(page.includes(`id="${id}"`), `#${id}`);
  }
});

test('ready-made answers are judged the way they read, in both languages the rules know', () => {
  for (const file of ['en', 'hi']) {
    const rounds = [
      ...packs[file].quick.rounds.map((r) => [r, 'day']),
      [packs[file].tomorrow.quick, 'tomorrow'],
    ];
    for (const [answers, part] of rounds) {
      const strength = answers.map((a) => grip(judgeByRules(a, part)));
      assert.ok(
        strength[0] >= 0.5 && strength[1] >= 0.5 && strength[2] < 0.5,
        `${file}: ${answers} ${strength}`,
      );
    }
  }
});

test('what the app says about an average person is what the simulation does', () => {
  const left = fly(averageDays(), { n: 20_000 }).left / 20;
  for (const pack of Object.values(packs)) assert.match(pack.ui.howBody[1], /\b270/);
  assert.ok(Math.abs(left - 270) < 8, `${left} of 1,000`);
});

test('every script is asked for at once, so weak internet waits for one round trip and not five', () => {
  const page = read('index.html');
  const asked = [...page.matchAll(/(?:modulepreload" href|script type="module" src)="\/js\/([^"]+)"/g)].map((m) => m[1]);
  const files = readdirSync(new URL('../public/js/', import.meta.url), { recursive: true })
    .filter((f) => f.endsWith('.js'))
    .map((f) => f.replaceAll('\\', '/'));
  assert.deepEqual(asked.sort(), files.sort());
});

test('a browser with no sound can still use every sound call', () => {
  assert.equal(globalThis.AudioContext, undefined);
  sound.wake();
  sound.drone(true, 1);
  sound.snip(4);
  sound.dhol();
  sound.lose();
  sound.ring()();
  sound.mute(true);
  sound.quiet();
  assert.equal(sound.murmur('hello'), 0);
});
