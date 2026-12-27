// Records the sample's callers once with Bulbul, so everyone who tries it hears real voices and nobody pays for them again.
// Run: npm run record            (English and Hindi, about ₹20)
//      npm run record -- ta kn   (any languages, by file name, about ₹10 each)
//      npm run record -- all     (all eleven, about ₹107)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { needKey, pacer, readJson, root } from './lib.mjs';
import { SAMPLE } from '../public/js/sample.js';
import { LANGS } from '../public/js/i18n.js';

needKey();
const { speak } = await import('../lib/sarvam.js');
const { voiceFor } = await import('../lib/cast.js');
const wanted = process.argv.slice(2).filter((x) => !x.startsWith('-'));
const files = wanted[0] === 'all'
  ? LANGS.map((l) => l.file)
  : wanted.length
  ? wanted
  : ['en', 'hi'];
const at = (path) => new URL(`public/voice/${path}`, root);
const shelf = existsSync(at('manifest.json'))
  ? JSON.parse(readFileSync(at('manifest.json'), 'utf8'))
  : {};
const SLOTS = ['open', 'weak', 'firm', 'lastWeak', 'lastFirm', 'win', 'lose'];

const jobs = files.flatMap((file) => {
  const { code } = LANGS.find((l) => l.file === file) || {};
  if (!code) throw new Error(`no language file called ${file}`);
  const pack = readJson(`public/lang/${file}.json`);
  const days = SAMPLE.days.map((d) => [d.id, pack.days[d.id]]);
  return [...days, ['tomorrow', pack.tomorrow]].flatMap(([id, lines]) => SLOTS.filter((slot) =>
    lines[slot])
    .map((slot) => ({
      name: `${file}/${id}-${slot}`,
      text: lines[slot],
      lang: code,
      speaker: voiceFor(code, id),
    }))
    .filter((j) => shelf[j.name] !== j.text || !existsSync(at(`${j.name}.mp3`))));
});
const cost = jobs.reduce((sum, j) => sum + j.text.length, 0) / 1000 * 2;
console.log(`${jobs.length} lines to record, about ₹${cost.toFixed(0)}`);

/** With ffmpeg on the computer, every line is brought to the same loudness and made three times smaller. Without it, nothing is lost. */
const ffmpeg = spawnSync('ffmpeg', ['-version']).status === 0;

function polish(file) {
  if (!ffmpeg) return;
  const from = fileURLToPath(file), to = `${from}.tmp.mp3`;
  const how = ['-af', 'loudnorm=I=-17:TP=-1.5:LRA=11', '-ac', '1', '-ar', '16000', '-b:a', '40k'];
  if (spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', from, ...how, to]).status === 0) {
    renameSync(to, from);
  }
}

for (const file of files) mkdirSync(at(file), { recursive: true });
let made = 0;
const turn = pacer(135); // the pay-as-you-go limit is 150 a minute
await Promise.all(
  [1, 2, 3, 4].map(async () => {
    while (jobs.length) {
      const j = jobs.shift();
      await turn();
      // The app plays callers through a phone line, which carries nothing above 5 kHz, so 16 kHz is plenty.
      const audio = await speak({ text: j.text, lang: j.lang, speaker: j.speaker, rate: 16000 });
      writeFileSync(at(`${j.name}.mp3`), Buffer.from(audio, 'base64'));
      polish(at(`${j.name}.mp3`));
      shelf[j.name] = j.text;
      writeFileSync(at('manifest.json'), `${JSON.stringify(shelf, null, 1)}\n`);
      if (++made % 50 === 0) console.log(`${made} done`);
    }
  }),
);
console.log(`${made} lines recorded in public/voice`);
