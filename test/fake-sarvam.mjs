// A stand-in for api.sarvam.ai. It checks every request against the official spec and answers in the documented shape.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { answerCalls } from './fake-call.mjs';
const spec = JSON.parse(readFileSync(new URL('./fixtures/sarvam-spec.json', import.meta.url)));
export const VOICES = new Set(spec.voices);

const gust = (date, more) => ({
  date,
  title: 'Fog till nine',
  when: '6:30 am',
  why: 'Dense fog is expected.',
  scene: 'You cannot see the gate.',
  caller: 'The fog',
  gender: 'object',
  open: 'Stay in. There is nothing to see out here.',
  source: 'https://example.com/fog',
  ...more,
});
const GUSTS = [gust('2027-01-05'), gust('2027-01-09', {
    title: 'India plays at seven',
    caller: 'Imran',
    gender: 'male',
    source: 'https://example.com/cricket',
  }), gust('2027-06-01', { title: 'Too far away' }), gust('2027-01-10', { title: 'No source', source: 'javascript:alert(1)' })];

export async function startFake() {
  const seen = [];
  const problems = [];
  const script = { fail: [], story: {}, distress: 0.01, sure: 0.9, garbled: 0, looks: 0, gusts: null };
  const call = {};

  const check = (path, type, fields) => {
    const rule = spec.paths[path]?.[type];
    if (!rule) {
      problems.push(`${path}: ${type} is not accepted`);
      return;
    }
    for (const r of rule.required) {
      if (!(r in fields)) problems.push(`${path}: missing ${r}`);
    }
    for (const [k, v] of Object.entries(fields)) {
      if (!(k in rule.fields)) {
        problems.push(`${path}: unknown field ${k}`);
      } else if (rule.fields[k] && !rule.fields[k].includes(v)) {
        problems.push(`${path}: ${k}=${v} is not allowed`);
      }
    }
  };

  const chatAnswer = (b) => {
    const name = b.response_format?.json_schema?.name;
    if (name === 'story') {
      return JSON.stringify({
        understood: true,
        resolution: 'Gym three mornings a week',
        lastTime: 'Stopped in March',
        people: [{ name: 'Rohit', relation: 'cousin', gender: 'male' }],
        life: 'Works in Pune',
        ...script.story,
      });
    }
    if (name === 'year') {
      const ids = b.response_format.json_schema.schema.properties.days.items.properties.id.enum;
      return JSON.stringify({
        days: ids.slice(0, 13).map((id) => ({
          id,
          title: `Day ${id}`,
          when: '9:40 pm',
          scene: 'The sangeet has just started.',
          caller: 'Rohit',
          gender: 'male',
          open: 'Go tomorrow, na.',
        })),
      });
    }
    if (name === 'plan') {
      return JSON.stringify({ hold: 'I am leaving at ten.', back: 'Ten minutes the next morning.' });
    }
    if (name === 'review') {
      return JSON.stringify({ odd: [{ key: 'ui.fly', problem: 'too formal', better: 'x' }] });
    }
    return '"Two more songs, then go."';
  };

  const server = createServer(async (req, res) => {
    const parts = [];
    for await (const c of req) parts.push(c);
    const body = Buffer.concat(parts);
    const path = req.url;
    const type = (req.headers['content-type'] || '').split(';')[0];

    const send = (s, j, h = {}) => {
      res.writeHead(s, { 'content-type': 'application/json', ...h });
      res.end(JSON.stringify(j));
    };

    const key = path.startsWith('/orgs/')
      ? req.headers['x-api-key']
      : /^\/v[12]\/(agents|conversations|responses)/.test(path)
      ? req.headers['x-panja-origin'] === 'managed_agents' && req.headers.authorization?.slice(7)
      : req.headers['api-subscription-key'];
    if (key !== (path.startsWith('/orgs/') ? 'voice-key' : 'test-key')) {
      return send(403, { error: { message: 'Invalid key', code: 'invalid_api_key_error' } });
    }
    const f = script.fail.shift();
    if (f) {
      return send(f.status, { error: { message: f.message || 'no', code: f.code || 'x' } }, f.headers);
    }
    let fields = {};
    if (type === 'application/json') {
      fields = JSON.parse(body);
    } else if (type === 'multipart/form-data') {
      for (const [k, v] of await new Response(body, {
        headers: { 'content-type': req.headers['content-type'] },
      }).formData()) fields[k] = typeof v === 'string' ? v : v;
    }
    seen.push({ path, fields });
    if (path === '/v2/agents') return send(200, { id: 'agent1' });
    if (/^\/v2\/agents\/agent1\/(versions|deploy)$/.test(path)) {
      return send(200, { version: 1 });
    }
    if (path === '/v1/conversations') return send(200, { id: 'conv1' });
    if (path === '/v1/responses') {
      script.looks = 0;
      return send(200, { responseId: 'turn1', status: 'in_progress' });
    }
    if (path === '/v1/conversations/conv1/responses/turn1/status') {
      return send(200, { status: script.looks++ < 2 ? 'in_progress' : 'completed' });
    }
    if (path === '/v1/conversations/conv1/responses/turn1') {
      return send(200, { status: 'completed', structuredOutput: { gusts: script.gusts || GUSTS } });
    }
    if (path === '/orgs/o1/workspaces/w1/apps/a1/url?interaction_type=call') {
      return send(200, {
        url: `ws://localhost:${server.address().port}/call?sig=1`,
        reference_id: 'ref1',
      });
    }
    if (req.method === 'POST') check(path, type, fields);
    if (path === '/v2/chat/completions') {
      if (script.garbled-- > 0) {
        return send(200, { choices: [{ message: { content: '{"understood": true,  \n \n' } }] });
      }
      return send(200, { choices: [{ message: { content: chatAnswer(fields) } }] });
    }
    if (path === '/v2/systemone') {
      const answers = {};
      for (const [id, q] of Object.entries(fields.questions)) {
        const extra = Object.keys(q).filter((k) => !['type', 'instructions', 'criteria'].includes(k));
        if (extra.length) problems.push(`prism: ${id} has ${extra}`);
        const pick = ({ stopped: 'march', returns: 'no' })[id];
        answers[id] = q.type === 'choice'
          ? { type: 'choice', choice: pick, confidence: 0.9, probabilities: { [pick]: script.sure } }
          : q.type === 'score'
          ? { type: 'score', score: 0.3, confidence: 0.9, probabilities: {}, legend: {} }
          : { type: 'noul', noul: id === 'distress'
              ? script.distress
              : id.startsWith('back_')
              ? 0.3
              : 0.8 };
      }
      return send(200, {
        model: 'sarvam-prism',
        answers,
        usage: { input_tokens: 10, output_tokens: 0 },
      });
    }
    if (path === '/text-to-speech') {
      if (!VOICES.has(fields.speaker)) problems.push(`tts: no voice ${fields.speaker}`);
      const sound = fields.output_audio_codec === 'wav'
        ? Buffer.alloc(90_000, 1).toString('base64')
        : 'QUJD';
      return send(200, { request_id: 'r', audios: [sound] });
    }
    if (path === '/speech-to-text') {
      if (JSON.parse(fields.keyterms || '[]').some((k) => /[,;]/.test(k) || k.length > 64)) {
        return send(400, {
          error: {
            code: 'invalid_request_error',
            message: 'Send each keyterm as a separate array item',
          },
        });
      }
      return send(200, {
        request_id: 'r',
        transcript: 'umm, no, I am going, back by nine',
        words: [{ text: 'umm', start: 0.4, end: 0.8 }],
        language_code: 'en-IN',
      });
    }
    if (path === '/v2/dictate') {
      return send(200, {
        request_id: 'r',
        transcript: 'gym',
        text: 'Gym three mornings a week, my cousin Rohit keeps me out late.',
        language_code: 'hi-IN',
        degraded: null,
        output: { text: chatAnswer({ response_format: { json_schema: { name: 'story' } } }) },
      });
    }
    if (path === '/voices/clone') {
      return send(200, { audio_b64: 'QUJD', audio: 'QUJD', request_id: 'r' });
    }
    if (path === '/translate') {
      return send(200, {
        request_id: 'r',
        // the real Mayura runs lines together, and the real Sarvam Translate keeps them
        translated_text: fields.model === 'mayura:v1'
          ? `[${fields.target_language_code}] ${fields.input.replaceAll('\n', ' ')}`
          : fields.input.split('\n').map((x) => `[${fields.target_language_code}] ${x}`).join('\n'),
        source_language_code: fields.source_language_code,
      });
    }
    if (path === '/doc-ai/v1/job/extract') {
      return send(202, { job_id: 'j1', status: 'pending' });
    }
    if (path === '/doc-ai/v1/job/j1/status') {
      return send(200, { job_id: 'j1', status: 'completed' });
    }
    if (path === '/doc-ai/v1/job/j1/results') {
      return send(200, {
        result: {
          kind: 'attendance',
          resolutions: [],
          dates: [
            { date: '2026-01-05', what: 'Gym' },
            { date: '2026-02-11', what: 'Gym' },
            { date: '2026-03-02', what: 'Gym' },
          ],
        },
      });
    }
    send(404, { error: { message: `no ${path}` } });
  });
  answerCalls(server, call);
  await new Promise((r) => server.listen(0, r));
  return {
    call,
    url: `http://localhost:${server.address().port}`,
    seen,
    problems,
    script,
    close: () => server.close(),
  };
}
