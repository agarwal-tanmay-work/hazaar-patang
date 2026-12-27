// How good is the judge? Answers in all eleven languages, labelled firm or giving in beforehand, are put to Prism.
// 48 of them were used while the questions were being written. 28 were not looked at until the questions were finished.
// The word rules used when there is no key are measured on the same answers. Run: npm run judge. Costs about ₹1.
import { needKey, pacer, readJson, report } from './lib.mjs';
import { duelQuestions } from '../lib/prompts.js';
import { grip, judgeByRules } from '../public/js/duel.js';

const { moment, resolution, replies } = readJson('test/replies.json');
const share = (list, ok) => `${list.filter(ok).length} of ${list.length}`;
const rules = replies.filter((r) => ['en-IN', 'hi-IN'].includes(r.lang)).map((r) => ({
  ...r,
  says: grip(judgeByRules(r.text)) >= 0.5,
}));
console.log(`Word rules (no key, English and Hindi): ${share(rules, (r) => r.says === r.firm)}`);
if (process.argv.includes('--rules')) process.exit(0);

needKey();
const { decide } = await import('../lib/sarvam.js');
// Prism sees what it sees in the app: the caller's line, then the answer to it.
const opening = (lang) =>
  readJson(`public/lang/${lang === 'od-IN' ? 'or' : lang.slice(0, 2)}.json`).days.wedding.open;
const queue = replies.map((r) => ({ ...r }));
const done = [];
const turn = pacer(110); // Prism takes 120 calls a minute on pay as you go
await Promise.all(
  [1, 2, 3, 4].map(async () => {
    while (queue.length) {
      const r = queue.shift();
      await turn();
      const state = {
        habit: resolution,
        moment,
        call_so_far: [{ who: 'caller', said: opening(r.lang) }],
        reply: r.text,
      };
      const a = await decide(state, duelQuestions('day'));
      const strength = grip({
        holds: a.holds.noul,
        concrete: a.concrete.noul,
        wavering: a.wavering.score / 3,
      });
      done.push({ ...r, holds: a.holds.noul, strength, says: strength >= 0.5 });
    }
  }),
);

const right = (r) => r.says === r.firm;
const fresh = done.filter((r) => r.fresh);
const used = done.filter((r) => !r.fresh);
const langs = [...new Set(replies.map((r) => r.lang))];
const brier = (list) => (list.reduce((sum, r) => sum + (r.holds - (r.firm ? 1 : 0)) ** 2, 0) /
  list.length).toFixed(3);
const lines = [
  `| **Prism, ${fresh.length} answers it was never tuned on** | **${share(fresh, right)}** |`,
  `| Prism, ${used.length} answers used while writing the questions | ${share(used, right)} |`,
  ...langs.map((l) => `| Prism, ${l}, both sets | ${share(done.filter((r) => r.lang === l), right)} |`),
  `| Word rules with no key, English and Hindi | ${share(rules, right)} |`,
];
const missed = done.filter((r) =>
  !right(
    r,
  )).map(
  (r) => `| ${r.lang} | ${r.text} | ${r.firm ? 'firm' : 'giving in'} | ${r.strength.toFixed(2)} | ${r.fresh ? 'fresh' : 'used'} |`,
);
const when = new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'long' });
report('docs/JUDGE.md', `# How good is the judge?

Run on ${when} by \`npm run judge\`. ${replies.length} answers in ${langs.length} languages, written for this project and labelled
firm or giving in by hand (\`test/replies.json\`). Prism is told the caller's opening line and the answer, as in the app.
An answer counts as firm when the grip on the string is 0.5 or more.

| Judge | Right |
| --- | --- |
${lines.join('\n')}

Brier score of Prism's "does it keep the habit alive?" probability: ${brier(fresh)} on the fresh answers, ${brier(used)} on the others
(0 is perfect, 0.25 is a coin toss).

${missed.length ? `## Where it disagreed with the labels\n\n| Language | Answer | Label | Grip | Set |\n| --- | --- | --- | --- | --- |\n${missed.join('\n')}` : 'It agreed with every label.'}
`);
console.log(
  `Prism, fresh: ${share(fresh, right)}, Brier ${brier(fresh)}. Used while writing: ${share(used, right)}, Brier ${brier(used)}`,
);
