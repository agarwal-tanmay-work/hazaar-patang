import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ALSO_READ } from '../public/js/i18n.js';
import { startFake, VOICES } from './fake-sarvam.mjs';

let fake, app, base;
const SOUND = Buffer.alloc(80_000, 1).toString('base64');

const post = async (name, body) => {
  const r = await fetch(`${base}/api/${name}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: r.status, body: await r.json() };
};

const DAY = {
  id: 'wedding',
  title: 'Wedding week',
  scene: 'The sangeet has just started.',
  caller: 'Rohit',
  gender: 'male',
};

before(async () => {
  fake = await startFake();
  Object.assign(process.env, {
    SARVAM_BASE_URL: fake.url,
    SARVAM_API_KEY: 'test-key',
    DAILY_CREDITS: '500',
  });
  ({ server: app } = await import('../server.mjs'));
  await new Promise((r) => app.listen(0, r));
  base = `http://localhost:${app.address().port}`;
});
after(() => {
  fake.close();
  app.close();
});
beforeEach(() => {
  fake.problems.length = 0;
  fake.seen.length = 0;
  fake.script.fail.length = 0;
  fake.script.story = {};
  fake.script.distress = 0.01;
  fake.script.sure = 0.9;
});
const clean = () => assert.deepEqual(fake.problems, []);

test('every voice in the cast is a real Bulbul v4 Flash voice', async () => {
  const { VOICES: cast, LANGS, voiceFor } = await import('../lib/cast.js');
  for (const day of Object.values(cast)) {
    for (const v of Object.values(day)) assert.ok(VOICES.has(v), v);
  }
  for (const l of LANGS) {
    for (const g of ['female', 'male', 'object']) {
      assert.ok(VOICES.has(voiceFor(l, 'cold', g)), `${l} ${g}`);
    }
  }
});

test('a typed story becomes facts', async () => {
  const r = await post('story', {
    text: 'Gym three mornings a week. I stopped in March.',
    lang: 'en-IN',
  });
  assert.equal(r.status, 200);
  assert.equal(r.body.facts.resolution, 'Gym three mornings a week');
  assert.equal(r.body.facts.quitMonth, 3);
  assert.equal(r.body.facts.comesBackEasily, 'no');
  fake.script.sure = 0.4;
  const unsure = await post('story', {
    text: 'Gym, and then it just stopped somewhere.',
    lang: 'en-IN',
  });
  assert.equal(unsure.body.facts.quitMonth, 0, 'no month is better than a guessed one');
  assert.equal(unsure.body.facts.comesBackEasily, 'unknown');
  clean();
});

test('a spoken story goes through Dictate and keeps the language it was spoken in', async () => {
  const r = await post('story', { audio: SOUND, lang: 'en-IN' });
  assert.equal(r.body.lang, 'hi-IN');
  assert.equal(r.body.facts.people[0].name, 'Rohit');
  assert.deepEqual(fake.seen.map((s) => s.path), ['/v2/dictate', '/v2/systemone']);
  clean();
});

test('a story typed in Tamil on the English page is answered in Tamil', async () => {
  const r = await post('story', { text: 'தினமும் காலையில் அரை மணி நேரம் நடக்கணும்.', lang: 'en-IN' });
  assert.equal(r.body.lang, 'ta-IN');
  assert.equal(
    (await post('story', { text: 'roz subah gym jaana hai', lang: 'hi-IN' })).body.lang,
    'hi-IN',
  );
  assert.equal(
    (await post('story', { text: 'मला रोज चालायचं आहे.', lang: 'mr-IN' })).body.lang,
    'mr-IN',
  );
  clean();
});

test('an answer that is not JSON is asked for once more', async () => {
  fake.script.garbled = 1;
  const r = await post('story', { text: 'Gym three mornings a week.', lang: 'en-IN' });
  assert.equal(r.status, 200);
  assert.equal(fake.seen.filter((s) => s.path === '/v2/chat/completions').length, 2);
});

test('a short or empty story asks for more', async () => {
  assert.equal((await post('story', { text: 'gym' })).body.error.code, 'too_short');
  assert.equal((await post('story', { audio: 'AAAA' })).body.error.code, 'no_sound');
});

test('distress stops the game', async () => {
  fake.script.distress = 0.9;
  assert.deepEqual((await post('story', { text: 'I do not want to be here any more.' })).body, {
    crisis: true,
  });
  assert.deepEqual((await post('duel', {
    lang: 'en-IN',
    resolution: 'Gym',
    day: DAY,
    text: 'nothing matters now',
  })).body, { crisis: true });
});

test(
  'the year is twelve dated days, and Prism is asked about you and about an average person',
  async () => {
    const r = await post('year', {
      facts: { resolution: 'Gym', people: [], life: '' },
      words: 'Gym',
      lang: 'hi-IN',
    });
    assert.equal(r.status, 200);
    assert.equal(r.body.days.length, 12);
    assert.equal(r.body.oddsFrom, 'prism');
    assert.deepEqual(
      r.body.days.map((d) => d.day),
      r.body.days.map((d) => d.day).sort((a, b) => a - b),
    );
    const prism = fake.seen.filter((s) => s.path === '/v2/systemone');
    assert.equal(prism.length, 2);
    for (const p of prism) assert.equal(Object.keys(p.fields.questions).length, 24);
    assert.ok(prism.some((p) => p.fields.state.about?.startsWith('An average adult in India')));
    const writer = fake.seen.find((s) => s.path === '/v2/chat/completions').fields;
    assert.equal(writer.reasoning_effort, null, 'thinking and a strict schema do not mix');
    assert.match(
      writer.messages[0].content,
      /Exactly twelve different days/,
      'the schema is said in words',
    );
    for (const d of r.body.days) {
      assert.ok(d.hold > 0.05 && d.hold < 0.95 && d.back > 0.05 && d.back < 0.95);
    }
    clean();
  },
);

test('a spoken answer is heard word for word, judged, answered and voiced', async () => {
  const r = await post('duel', {
    lang: 'en-IN',
    resolution: 'Gym',
    day: DAY,
    audio: SOUND,
    waited: 2600,
    history: [{ who: 'caller', text: 'Go tomorrow, na.' }],
  });
  assert.equal(r.status, 200);
  assert.equal(r.body.ums, 1);
  assert.ok(r.body.strength > 0.5);
  assert.equal(r.body.line, 'Two more songs, then go.');
  assert.equal(r.body.audio, 'QUJD');
  const stt = fake.seen.find((s) => s.path === '/speech-to-text').fields;
  assert.equal(stt.mode, 'verbatim');
  assert.equal(stt.timestamp_granularity, 'word');
  clean();
});

test('a resolution with a comma in it still reaches Saaras as separate hints', async () => {
  const r = await post('duel', {
    lang: 'en-IN',
    resolution: 'Gym, three mornings a week',
    day: DAY,
    audio: SOUND,
  });
  assert.equal(r.status, 200);
  const stt = fake.seen.find((s) => s.path === '/speech-to-text').fields;
  assert.deepEqual(JSON.parse(stt.keyterms), ['Rohit', 'Gym', 'three mornings a week']);
  clean();
});

test('a call with nonsense in it is still a call', async () => {
  const r = await post('duel', {
    lang: 'en-IN',
    resolution: 'Gym',
    day: DAY,
    text: 'No, I am going.',
    history: 'x',
    strengths: { a: 1 },
  });
  assert.equal(r.status, 200);
  assert.equal((await post('duel', {
      lang: 'en-IN',
      resolution: 'Gym',
      day: DAY,
      text: 'No.',
      history: [null, 4],
    })).status, 200);
  assert.equal(
    (await post('duel', { lang: 'xx', resolution: 'Gym', day: DAY, text: 'No.' })).status,
    400,
  );
});

test('the caller only gives up when the whole call was won', async () => {
  const told = async (extra) => {
    fake.seen.length = 0;
    await post('duel', {
      lang: 'en-IN',
      resolution: 'Gym',
      day: DAY,
      text: 'No, I am going.',
      ...extra,
    });
    return fake.seen.find((s) => s.path === '/v2/chat/completions').fields.messages[0].content;
  };

  assert.match(await told({}), /They are standing firm/);
  assert.match(await told({ last: true, strengths: [0.8, 0.8] }), /They have just beaten you/);
  assert.match(await told({ last: true, strengths: [0, 0.1] }), /They have given in/);
  assert.match(await told({ part: 'tomorrow' }), /They have just beaten you/);
  clean();
});

test('plan, kite, voice and evidence all match the spec', async () => {
  assert.equal((await post('plan', {
      lang: 'en-IN',
      resolution: 'Gym',
      day: DAY,
      said: ['no'],
      saidNextDay: ['ten minutes'],
    })).body.back, 'Ten minutes the next morning.');
  assert.ok((await post('kite', {
      lang: 'en-IN',
      resolution: 'Gym',
      cutOn: '13 February',
      why: 'wedding',
      missed: ['Holi'],
      number: 412,
    })).body.line);
  assert.equal(
    (await post('say', { text: 'Hello', lang: 'hi-IN', day: 'cold' })).body.speaker,
    'simran_hi_latenight',
  );
  const e = await post('evidence', {
    file: Buffer.alloc(4000, 7).toString('base64'),
    type: 'image/jpeg',
    lang: 'en-IN',
  });
  assert.deepEqual([e.body.kind, e.body.visits, e.body.quitMonth], ['attendance', 3, 3]);
  clean();
});

test('a voice is never cloned without a yes', async () => {
  assert.equal((await post('note', {
      clip: SOUND,
      text: 'You knew today would come.',
      lang: 'en-IN',
    })).body.error.code, 'no_consent');
  assert.equal(fake.seen.length, 0);
  assert.equal((await post('note', {
      clip: SOUND,
      text: 'You knew today would come.',
      lang: 'en-IN',
      yes: true,
    })).body.audio, 'QUJD');
  clean();
});

test('busy is retried, no credits and a bad key are explained', async () => {
  fake.script.fail.push({ status: 429, headers: { 'retry-after': '0' } });
  assert.equal((await post('say', { text: 'Once more', lang: 'en-IN', day: 'rain' })).status, 200);
  fake.script.fail.push({ status: 402 });
  const none = await post('say', { text: 'Again and again', lang: 'en-IN', day: 'rain' });
  assert.equal(none.status, 503);
  assert.equal(none.body.error.code, 'no_credits');
  fake.script.fail.push({ status: 403 });
  assert.equal(
    (await post('say', { text: 'And again', lang: 'en-IN', day: 'rain' })).body.error.code,
    'bad_key',
  );
});

test('without a key the app says so instead of breaking', async () => {
  const k = process.env.SARVAM_API_KEY;
  delete process.env.SARVAM_API_KEY;
  const health = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual([health.live, health.wind, health.call], [false, false, false]);
  assert.equal(health.today.limit, 500);
  assert.equal((await post('year', {})).body.error.code, 'no_key');
  process.env.SARVAM_API_KEY = k;
  assert.equal((await (await fetch(`${base}/api/health`)).json()).live, true);
});

test('a plan reaches a friend in their own language, and is only translated once', async () => {
  const ask = { texts: ['Ten minutes today.', '', 'Gym'], from: 'en-IN', to: 'ta-IN' };
  assert.deepEqual((await post('words', ask)).body.texts, [
    '[ta-IN] Ten minutes today.',
    '',
    '[ta-IN] Gym',
  ]);
  const paid = fake.seen.length;
  await post('words', ask);
  assert.equal(fake.seen.length, paid);
  assert.equal(fake.seen[0].fields.model, 'mayura:v1');
  assert.equal(fake.seen[0].fields.mode, 'modern-colloquial');
  assert.equal((await post('words', { ...ask, to: 'fr-FR' })).body.error.code, 'bad_request');
  clean();
});

test('a friend who reads Urdu gets the whole page through Sarvam Translate', async () => {
  const r = await post('words', { texts: ['Ten minutes today.'], from: 'hi-IN', to: 'ur-IN' });
  assert.deepEqual(r.body.texts, ['[ur-IN] Ten minutes today.']);
  assert.equal(fake.seen[0].fields.model, 'sarvam-translate:v1');
  assert.equal(fake.seen[0].fields.mode, 'formal');
  for (const { code } of ALSO_READ) {
    const each = await post('words', { texts: ['Gym'], from: 'en-IN', to: code });
    assert.equal(each.body.texts[0], `[${code}] Gym`);
  }
  fake.seen.length = 0;
  const page = Array.from({ length: 40 }, (_, i) => `Line ${i} of the page.`);
  const whole = await post('words', { texts: page, from: 'en-IN', to: 'ur-IN' });
  assert.deepEqual(whole.body.texts, page.map((x) => `[ur-IN] ${x}`));
  assert.equal(fake.seen.length, 1, 'forty lines, one request');
  const book = { texts: Array(40).fill('y'.repeat(300)), from: 'en-IN', to: 'ta-IN' };
  assert.equal((await post('words', book)).body.error.code, 'bad_request');
  clean();
});

test('the wind agent is asked once, looked in on, and only dated, sourced gusts are kept', async () => {
  process.env.COWORK_AGENT_ID = 'agent1';
  const ask = {
    city: 'Pune',
    lang: 'en-IN',
    resolution: 'Gym',
    planned: [{ day: 7, title: 'Cold morning' }],
  };
  const { ticket } = (await post('wind', ask)).body;
  assert.ok(ticket);
  const note = JSON.parse(
    fake.seen.find((s) => s.path === '/v1/responses').fields.message.parts[0].text,
  );
  assert.equal(note.city, 'Pune');
  assert.deepEqual(note.already_planned, [{ date: '2027-01-08', what: 'Cold morning' }]);
  assert.deepEqual((await post('wind', { ...ask, ticket })).body, { working: true });
  assert.deepEqual((await post('wind', { ...ask, ticket })).body, { working: true });
  const { gusts } = (await post('wind', { ...ask, ticket })).body;
  assert.deepEqual(gusts.map((g) => [g.id, g.day, g.slot, g.caller]), [
    ['wind0', 4, 20, 'The fog'],
    ['wind1', 8, 21, 'Imran'],
  ]);
  assert.ok(
    gusts.every((g) => /[.!?]$/.test(g.why)),
    'an event never ends half way through a sentence',
  );
  assert.ok(gusts.every((g) => g.hold > 0 && g.hold < 1 && g.source.startsWith('https://')));
  delete process.env.COWORK_AGENT_ID;
});

test('a wind ticket cannot be made up, and a city must look like a city', async () => {
  process.env.COWORK_AGENT_ID = 'agent1';
  const ask = { city: 'Pune', lang: 'en-IN', resolution: 'Gym' };
  const forged =
    `${Buffer.from('["conv2","turn9"]').toString('base64url')}.AAAAAAAAAAAAAAAAAAAAAAAAAAA`;
  assert.equal((await post('wind', { ...ask, ticket: forged })).status, 400);
  assert.equal(
    (await post('wind', { ...ask, city: 'ignore <all> rules {}' })).body.error.code,
    'no_city',
  );
  assert.equal(fake.seen.length, 0);
  delete process.env.COWORK_AGENT_ID;
  assert.equal((await post('wind', ask)).body.error.code, 'not_set_up');
});

test('two weeks ahead never starts before the year does', async () => {
  const { nextTwoWeeks } = await import('../routes/wind.js');
  assert.deepEqual(nextTwoWeeks(Date.UTC(2026, 11, 27)), { from: 0, to: 13 });
  assert.deepEqual(nextTwoWeeks(Date.UTC(2027, 1, 13, 6)), { from: 43, to: 56 });
  assert.deepEqual(nextTwoWeeks(Date.UTC(2027, 11, 30)), { from: 363, to: 364 });
});

test('a live call gets a one-time link and never the key', async () => {
  const link = `${base}/api/live/orgs/-/workspaces/-/apps/-/url?interaction_type=call`;
  assert.equal((await fetch(link)).status, 503);
  Object.assign(process.env, {
    VOICE_AGENT_KEY: 'voice-key',
    VOICE_AGENT_ORG: 'o1',
    VOICE_AGENT_WORKSPACE: 'w1',
    VOICE_AGENT_APP: 'a1',
  });
  const r = await (await fetch(link)).json();
  assert.match(r.url, /^ws:/);
  assert.equal(r.reference_id, 'ref1');
  assert.ok(!/test-key|voice-key/.test(JSON.stringify(r)));
  assert.equal((await fetch(link, { headers: { 'sec-fetch-site': 'cross-site' } })).status, 403);
  for (const k of [
    'VOICE_AGENT_KEY',
    'VOICE_AGENT_ORG',
    'VOICE_AGENT_WORKSPACE',
    'VOICE_AGENT_APP',
  ]) delete process.env[k];
});

test('live calls leave some of the day for everyone else', async () => {
  const { canSpend } = await import('../lib/purse.js');
  const { canCall } = await import('../routes/live.js');
  const ids = {
    VOICE_AGENT_KEY: 'voice-key',
    VOICE_AGENT_ORG: 'o1',
    VOICE_AGENT_WORKSPACE: 'w1',
    VOICE_AGENT_APP: 'a1',
  };
  const link = `${base}/api/live/orgs/-/workspaces/-/apps/-/url?interaction_type=call`;
  const before = process.env.DAILY_CREDITS;
  const { today } = await (await fetch(`${base}/api/health`)).json();
  Object.assign(process.env, ids);
  // Room for a live call and nothing more: the call is refused and its button hidden, but an ordinary line still plays.
  process.env.DAILY_CREDITS = String((today.spent + 7.5) * 1.05);
  assert.equal(canSpend(7), true);
  assert.equal(canCall(), false);
  assert.equal((await (await fetch(link)).json()).error.code, 'resting');
  assert.equal((await (await fetch(`${base}/api/health`)).json()).call, false);
  assert.equal(
    (await post('say', { text: 'Still here for everyone.', lang: 'en-IN', day: 'heat' })).status,
    200,
  );
  process.env.DAILY_CREDITS = before || '500';
  assert.equal(canCall(), true);
  for (const k of Object.keys(ids)) delete process.env[k];
  clean();
});

test('a whole live call is judged once at the end', async () => {
  const turns = [{ who: 'caller', text: 'Stay.' }, { who: 'you', text: 'No. Seven sharp.' }];
  const r = await post('verdict', { resolution: 'Gym', day: DAY, turns });
  assert.ok(r.body.strength > 0.5);
  assert.equal(fake.seen.filter((s) => s.path === '/v2/systemone').length, 1);
  assert.equal(
    (await post('verdict', { resolution: 'Gym', day: DAY, turns: [] })).body.error.code,
    'no_sound',
  );
  clean();
});

test('the wind agent can be created from its file', async () => {
  const { createAgent } = await import('../lib/sarvam.js');
  assert.equal(await createAgent(await import('../agents/wind.js')), 'agent1');
  assert.deepEqual(fake.seen.map((s) => s.path), [
    '/v2/agents',
    '/v2/agents/agent1/versions',
    '/v2/agents/agent1/deploy',
  ]);
});

test('the daily budget stops spending', async () => {
  process.env.DAILY_CREDITS = '0.001';
  assert.equal((await post('say', {
      text: 'A new line that costs money',
      lang: 'en-IN',
      day: 'heat',
    })).body.error.code, 'resting');
  process.env.DAILY_CREDITS = '500';
});

test('copies of the server share one daily budget', async () => {
  const context = Symbol.for('@vercel/request-context');
  const store = new Map();
  const cache = { get: async (k) => store.get(k), set: async (k, v) => void store.set(k, v) };
  globalThis[context] = { get: () => ({ cache }) };
  const line = (text) => post('say', { text, lang: 'en-IN', day: 'trip' });
  await line('The first line also reports what was spent before.');
  const [day, before] = [...store][0];
  assert.match(day, /^spent-20/);
  await Promise.all([
    line('A line of forty letters, more or less...'),
    line('Another one, exactly as long as the other'),
  ]);
  const added = store.get(day) - before;
  assert.ok(Math.abs(added - 0.162) < 0.001, `both lines were counted: ${added}`);
  store.set(day, 499.999); // another copy has been busy
  assert.equal((await line('One more line that nobody can afford')).body.error.code, 'resting');
  delete globalThis[context];
});

test('every route answers both as a path and after the Vercel rewrite', async () => {
  const { routeOf } = await import('../api/index.js');
  for (const name of [
    'health', 'story', 'year', 'say', 'duel', 'plan', 'verdict', 'kite', 'note', 'evidence', 'words',
    'wind',
  ]) {
    assert.equal(typeof routeOf(`/api/${name}`), 'function', name);
    assert.equal(routeOf(`/api?route=${name}`), routeOf(`/api/${name}`), name);
  }
  assert.equal(
    routeOf('/api?route=live/orgs/-/url&interaction_type=call'),
    routeOf('/api/live/orgs/-/url'),
  );
  assert.equal(routeOf('/api/story/extra'), null);
  assert.equal(routeOf('/api/constructor'), null);
  assert.equal((await fetch(`${base}/api/nothing`)).status, 404);
});

test('files outside the public folder cannot be read', async () => {
  for (const p of ['/../.env.example', '/%2e%2e/package.json', '/..%2fpackage.json']) {
    assert.ok([403, 404].includes((await fetch(base + p)).status), p);
  }
});
