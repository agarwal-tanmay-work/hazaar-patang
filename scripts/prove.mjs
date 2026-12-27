// Proves every Sarvam product this app uses, through the app's own endpoints, with your key.
// Run: npm run prove                       every product, about ₹8
//      npm run prove -- "Voice Agents"     only that one; the other rows keep their last result and its time
// It writes what happened to docs/LIVE-CHECK.md and to the README, failures included.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { needKey, report, root, startApp, wordErrors } from './lib.mjs';

needKey();
process.env.DAILY_CREDITS = '500';
const { speak } = await import('../lib/sarvam.js');
const { voiceFor } = await import('../lib/cast.js');
const app = await startApp();

const STORY =
  'मैं हफ़्ते में तीन दिन gym जाना चाहती हूँ। पिछले साल March में छूट गया। मेरा cousin Rohit देर रात तक रोक लेता है, और एक दिन छूटा तो पूरा हफ़्ता गया।';
const TYPED =
  'Gym three mornings a week. Last year I stopped in March. My cousin Rohit keeps me out late, I miss one morning and the whole week is gone.';
const REPLY = 'No. I am leaving now, and I will be back by nine.';
const DAY = {
  id: 'wedding',
  title: 'Your cousin’s wedding week',
  scene: 'The sangeet has only just started.',
  caller: 'Rohit',
  gender: 'male',
};
const RESOLUTION = 'Gym, three mornings a week';
const LINES = {
  'en-IN': 'Ten minutes today. That still counts.',
  'hi-IN': 'आज दस मिनट। वह भी गिना जाएगा।',
  'bn-IN': 'আজ দশ মিনিট। সেটাও গোনা হবে।',
  'ta-IN': 'இன்று பத்து நிமிடம். அதுவும் கணக்கில் வரும்.',
  'te-IN': 'ఈరోజు పది నిమిషాలు. అది కూడా లెక్కే.',
  'mr-IN': 'आज दहा मिनिटं. तेही मोजलं जाईल.',
  'gu-IN': 'આજે દસ મિનિટ. એ પણ ગણાશે.',
  'kn-IN': 'ಇವತ್ತು ಹತ್ತು ನಿಮಿಷ. ಅದೂ ಲೆಕ್ಕಕ್ಕೆ ಬರುತ್ತದೆ.',
  'ml-IN': 'ഇന്ന് പത്ത് മിനിറ്റ്. അതും കണക്കിൽ വരും.',
  'pa-IN': 'ਅੱਜ ਦਸ ਮਿੰਟ। ਉਹ ਵੀ ਗਿਣੇ ਜਾਣਗੇ।',
  'od-IN': 'ଆଜି ଦଶ ମିନିଟ୍। ସେଇଟା ବି ଗଣାଯିବ।',
};
const wav = (text, lang, gender = 'female') => speak({
  text,
  lang,
  speaker: voiceFor(lang, '', gender),
  codec: 'wav',
  rate: 16000,
});

const time = () => new Date().toLocaleString('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
});
const wanted = process.argv.slice(2).map((x) => x.toLowerCase());
const asked = (product) => !wanted.length || wanted.some((x) => product.toLowerCase().includes(x));
// The last report, so that checking one product again does not mean paying for all of them.
const kept = new URL('docs/live-check.json', root);
const last = existsSync(kept) ? JSON.parse(readFileSync(kept, 'utf8')) : { results: [], spoken: [] };

const results = [];

async function prove(product, what, work) {
  if (!asked(product)) {
    const old = last.results.find((r) => r.product === product);
    if (old) results.push(old);
    return;
  }
  const began = performance.now();
  let state = 'works', seen;
  try {
    seen = await work();
  } catch (e) {
    seen = e.message;
    state = /^not set up/.test(seen) ? 'not set up yet' : 'failed';
  }
  const r = {
    product,
    what,
    state,
    seconds: Number(((performance.now() - began) / 1000).toFixed(1)),
    seen,
    when: time(),
  };
  results.push(r);
  console.log(`${state.padEnd(14)}  ${product.padEnd(28)} ${r.seconds} s  ${seen.slice(0, 110)}`);
}

const need = (ok, why) => {
  if (!ok) throw new Error(why);
};

let story;
await prove('Sarvam 105B', 'Reads a typed story into facts', async () => {
  story = await app.post('story', { text: TYPED, lang: 'en-IN' });
  need(story.facts.quitMonth === 3, `expected March, got month ${story.facts.quitMonth}`);
  return `${story.facts.resolution}; stopped in month ${story.facts.quitMonth}; pulled away by ${story.facts.people.map((p) => p.name).join(', ')}`;
});

await Promise.all([
  prove('Sarvam 105B + Prism', 'Writes the risky days and sets the odds for all of them', async () => {
    const year = await app.post('year', story);
    need(year.oddsFrom === 'prism', 'Prism did not answer, so the odds came from the study');
    const d = year.days[0];
    return `${year.days.length} days. ${d.title}: “${d.open}” holds ${d.hold.toFixed(2)}, comes back ${d.back.toFixed(2)}`;
  }),
  prove('Bulbul v4 Flash', 'A quilt speaks', async () => {
    const { audio, speaker } = await app.post('say', {
      text: 'पाँच मिनट और। बाहर बहुत ठंड है।',
      lang: 'hi-IN',
      day: 'cold',
    });
    return `${speaker}, ${Math.round(audio.length * 0.75 / 1024)} KB of mp3`;
  }),
  prove('Dictate', 'Hears a story in Hindi with English words mixed in', async () => {
    const r = await app.post('story', { audio: await wav(STORY, 'hi-IN'), lang: 'en-IN' });
    return `(${r.lang}) ${r.words}`;
  }),
]);

await Promise.all([
  prove('Saaras v4', 'Hears a spoken answer, which Prism then judges and 105B replies to', async () => {
    const r = await app.post('duel', {
      lang: 'en-IN',
      resolution: RESOLUTION,
      day: DAY,
      audio: await wav(REPLY, 'en-IN'),
      waited: 900,
      history: [{ who: 'caller', text: 'Go tomorrow, na.' }],
    });
    return `heard “${r.reply}” (${Math.round(wordErrors(REPLY, r.reply) * 100)}% of words wrong), grip ${r.strength.toFixed(2)}, reply “${r.line}”`;
  }),
  prove('Token Factory', 'DeepSeek writes one kite’s diary line', async () => (await app.post('kite', {
      lang: 'en-IN',
      resolution: RESOLUTION,
      cutOn: '13 February',
      why: DAY.title,
      missed: ['Holi weekend'],
      number: 412,
    })).line),
  prove('Mayura and Sarvam Translate', 'Put a plan into Tamil and into Urdu for a friend', async () => {
    const say = async (to) => (await app.post('words', {
        texts: ['Ten minutes today. That still counts.'],
        from: 'en-IN',
        to,
      })).texts[0];
    return `${await say('ta-IN')} / ${await say('ur-IN')}`;
  }),
]);

await Promise.all([
  prove('Document AI', 'Reads a made-up gym card and finds the month it went quiet', async () => {
    const file = readFileSync(new URL('test/fixtures/gym-card.png', root)).toString('base64');
    const r = await app.post('evidence', { file, type: 'image/png', lang: 'en-IN' });
    return `${r.kind}, ${r.visits} visits found, quiet after month ${r.quitMonth}`;
  }),
  prove(
    'Content Studio (cloning)',
    'Speaks a note in the voice of a clip. Here the clip is itself a Bulbul voice',
    async () => {
      const clip = await wav(
        'This is my own voice. Yes, use it for one note to myself, for the day I will need it most.',
        'en-IN',
      );
      const { audio } = await app.post('note', {
        clip,
        yes: true,
        lang: 'en-IN',
        text: 'You knew this day would come. Ten minutes today.',
      });
      return `${Math.round(audio.length * 0.75 / 1024)} KB of audio`;
    },
  ),
  prove('Cowork', 'An agent searches the web for the next two weeks in Pune', async () => {
    need(process.env.COWORK_AGENT_ID, 'not set up yet: run npm run setup:cowork');
    const ask = { city: 'Pune', lang: 'en-IN', resolution: RESOLUTION };
    const { ticket } = await app.post('wind', ask);
    for (let i = 0; i < 60; i++) {
      await new Promise((done) => setTimeout(done, 3000));
      const r = await app.post('wind', { ...ask, ticket });
      if (!r.working) {
        return (
          r.gusts.map((g) => `${g.title} (${g.why}) ${g.source}`).join('; ') ||
            'calm skies, nothing found'
        );
      }
    }
    throw new Error('no answer after three minutes');
  }),
  prove('Voice Agents', 'Opens a one-time line for a live call', async () => {
    const { live, call } = await app.get('health');
    need(live && call, 'not set up yet: see docs/SETUP.md');
    const { url } = await app.get('live/orgs/-/workspaces/-/apps/-/url?interaction_type=call');
    return `line ready at ${new URL(url).host}`;
  }),
]);

const { hear } = await import('../lib/sarvam.js');
const spoken = wanted.length ? last.spoken : [];
const queue = wanted.length ? [] : Object.entries(LINES);
if (queue.length) {
  console.log('\nEleven languages, spoken by Bulbul and heard back by Saaras');
}
await Promise.all(
  [1, 2, 3].map(async () => {
    while (queue.length) {
      const [lang, text] = queue.shift();
      try {
        const r = await hear({ audio: Buffer.from(await wav(text, lang), 'base64'), lang });
        spoken.push({ lang, text, heard: r.transcript, wrong: wordErrors(text, r.transcript) });
      } catch (e) {
        spoken.push({ lang, text, heard: `failed: ${e.message}`, wrong: 1 });
      }
      const s = spoken.at(-1);
      console.log(`${s.lang}  ${Math.round(s.wrong * 100)}% wrong  ${s.heard}`);
    }
  }),
);
app.close();

const when = new Date().toLocaleString('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'long',
  timeStyle: 'short',
});
const cell = (s) => String(s).replaceAll('|', '/').replace(/\s+/g, ' ').slice(0, 260);
const good = results.filter((r) => r.state === 'works').length;
const told = (r) => r.state === 'failed' ? '**failed**' : r.state;
if (!process.env.SARVAM_BASE_URL) {
  writeFileSync(kept, `${JSON.stringify({ results, spoken }, null, 1)}\n`);
}
report('docs/LIVE-CHECK.md', `# Live check

Run with a real Sarvam key, through the app's own endpoints, by \`npm run prove\`. Last run on ${when} IST.
Nothing here is edited by hand. ${good} of ${results.length} worked.

| Product | What it did | Result | Took | Checked | What came back |
| --- | --- | --- | --- | --- | --- |
${results.map((r) => `| ${r.product} | ${cell(r.what)} | ${told(r)} | ${r.seconds} s | ${r.when} | ${cell(r.seen)} |`).join('\n')}

## Eleven languages, out loud and back

Bulbul speaks one line in each language and Saaras writes down what it hears. "Words wrong" counts spelling variants as wrong.

| Language | Said | Heard | Words wrong |
| --- | --- | --- | --- |
${spoken.sort((a, b) => a.lang.localeCompare(b.lang)).map((s) => `| ${s.lang} | ${s.text} | ${cell(s.heard)} | ${Math.round(s.wrong * 100)}% |`).join('\n')}
`);

// The README says how far the proof has got. This is the only thing that writes that part.
if (!process.env.SARVAM_BASE_URL) {
  const file = new URL('README.md', root);
  const readme = readFileSync(file, 'utf8');
  const heard = spoken.filter((s) => s.wrong < 1);
  const middle = spoken.map((s) => s.wrong).sort((a, b) => a - b)[Math.floor(spoken.length / 2)];
  const proof = `<!-- proof:start -->
**${good} of ${results.length} worked with a real Sarvam key. Last run: ${when} IST.**

| Product | What it did | Result | Took |
| --- | --- | --- | --- |
${results.map((r) => `| ${r.product} | ${cell(r.what)} | ${told(r)} | ${r.seconds} s |`).join('\n')}

Bulbul also spoke one line in each of ${spoken.length} languages, and Saaras wrote down what it heard in ${heard.length} of them. In the middle language, ${Math.round(middle * 100)}% of words came back wrong, counting every spelling variant as wrong.

This block is written by \`npm run prove\` and never by hand. What each product answered is in [docs/LIVE-CHECK.md](docs/LIVE-CHECK.md). Before any key was involved, every request was already checked in the tests against [Sarvam's published API spec](https://docs.sarvam.ai/openapi/apis.json).
<!-- proof:end -->`;
  writeFileSync(file, readme.replace(/<!-- proof:start -->[\s\S]*?<!-- proof:end -->/, () => proof));
}
console.log(`\n${good} of ${results.length} worked`);
process.exitCode = results.some((r) => r.state === 'failed') ? 1 : 0;
