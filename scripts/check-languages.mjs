// Reads every line of every language file through Prism, with two plain questions about each one:
// would a native speaker say it this way, and does it still mean what the English means?
// The doubtful lines are listed in docs/LANGUAGES.md. Run: npm run languages. Costs about ₹1 a language.
import { needKey, pacer, readJson, report } from './lib.mjs';
import { LANGS } from '../public/js/i18n.js';
import { LANGUAGE_NAMES } from '../lib/prompts.js';

needKey();
const { decide } = await import('../lib/sarvam.js');
const DOUBT = 0.35;
const flat = (o, at = '') => Object.entries(o).flatMap(([k, v]) =>
  typeof v === 'object' ? flat(v, `${at}${k}.`) : [[at + k, String(v)]]
);
const english = new Map(flat(readJson('public/lang/en.json')));
const turn = pacer(110); // Prism takes 120 calls a minute on pay as you go

const jobs = [];
const found = LANGS.filter((l) =>
  l.file !== 'en' && (process.argv.length < 3 || process.argv.includes(l.file))).map((l) => {
  const lines = flat(readJson(`public/lang/${l.file}.json`)).filter(([key, text]) =>
    english.has(key) && text.length > 3 && key !== 'name');
  const seen = { l, lines: lines.length, answers: [] };
  for (let i = 0; i < lines.length; i += 12) jobs.push({ seen, part: lines.slice(i, i + 12) });
  return seen;
});

async function read({ seen, part }) {
  const language = LANGUAGE_NAMES[seen.l.code];
  const lines = {};
  const questions = {};
  part.forEach(([key, text], i) => {
    lines[`line_${i + 1}`] = {
      text,
      english: english.get(key),
      where: key.startsWith('days.') || key.startsWith('tomorrow')
        ? 'said on the phone'
        : 'on the page',
    };
    questions[`natural_${i}`] = {
      type: 'noul',
      instructions: `Look only at line_${i + 1}. Would a native speaker of ${language} say or write it this way in everyday life?`,
      criteria: {
        true: 'Yes, it is correct and sounds natural',
        false: 'No, it is wrong, clumsy or reads like a machine translation',
      },
    };
    questions[`same_${i}`] = {
      type: 'noul',
      instructions: `Look only at line_${i + 1}. Does it do the same job as its English, allowing a free and local version of the joke?`,
      criteria: {
        true: 'Yes, same sense and same job',
        false: 'No, it says something else or leaves out what matters',
      },
    };
  });
  await turn();
  const a = await decide({
      language,
      about: 'A playful app about New Year resolutions, told with kites. Callers such as a cousin, a quilt or the rain tempt people to skip the gym.',
      lines,
    }, questions);
  part.forEach(([key, text], i) => seen.answers.push({
    key,
    text,
    natural: a[`natural_${i}`].noul,
    same: a[`same_${i}`].noul,
  }));
}

let left = jobs.length;
console.log(`${left} requests`);
await Promise.all(
  [1, 2, 3, 4, 5].map(async () => {
    while (jobs.length) {
      await read(jobs.shift());
      if (--left % 50 === 0) console.log(`${left} to go`);
    }
  }),
);

const cell = (s) => String(s).replaceAll('|', '/').replaceAll('\n', ' ');
const share = (list, ok) => `${Math.round(100 * list.filter(ok).length / list.length)}%`;
for (const r of found) {
  r.doubt = r.answers.filter((x) => x.natural < DOUBT || x.same < DOUBT).sort((x, y) =>
    Math.min(x.natural, x.same) - Math.min(y.natural, y.same));
}
for (const r of found) {
  console.log(
    `${r.l.name}: natural ${share(r.answers, (x) => x.natural >= 0.5)}, same sense ${share(r.answers, (x) => x.same >= 0.5)}, doubtful ${r.doubt.length} of ${r.answers.length}`,
  );
}
report('docs/LANGUAGES.md', `# Language check

Written by \`npm run languages\`. Prism read every line of every language file and answered two questions about each:
would a native speaker say it this way, and does it do the same job as the English? This is a second opinion from a model.
It is not a native speaker, and it judges puns and slang harshly.

| Language | Lines | Sounds natural | Same sense | Doubtful |
| --- | --- | --- | --- | --- |
${found.map((r) => `| ${r.l.name} | ${r.answers.length} | ${share(r.answers, (x) => x.natural >= 0.5)} | ${share(r.answers, (x) => x.same >= 0.5)} | ${r.doubt.length} |`).join('\n')}

A line is doubtful when Prism gives either answer less than ${DOUBT}.

${found.filter((r) => r.doubt.length).map((r) => `## ${r.l.name}

| Line | Text | English | Natural | Same sense |
| --- | --- | --- | --- | --- |
${r.doubt.map((o) => `| ${o.key} | ${cell(o.text)} | ${cell(english.get(o.key))} | ${o.natural.toFixed(2)} | ${o.same.toFixed(2)} |`).join('\n')}`).join('\n\n')}
`);
