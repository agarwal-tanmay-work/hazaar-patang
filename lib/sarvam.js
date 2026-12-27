// Every call this app makes to Sarvam AI, in one place.
// Field names were checked against https://docs.sarvam.ai/openapi/apis.json (see test/sarvam.test.mjs).
import { randomUUID } from 'node:crypto';

// Sarvam has three front doors, and each one takes the same key in its own header.
const DOORS = {
  api: {
    url: 'https://api.sarvam.ai',
    headers: (key) => ({ 'api-subscription-key': key }),
  },
  // Cowork agents. The docs call them Managed Agents.
  cowork: {
    url: 'https://chat.sarvamclaw.sarvam.ai',
    headers: (key) => ({ authorization: `Bearer ${key}`, 'x-panja-origin': 'managed_agents' }),
  },
  // Voice Agents.
  calls: {
    url: 'https://apps.sarvam.ai/api/app-runtime',
    // Voice Agents has keys of its own, made in its own settings. The main key is refused here.
    headers: () => ({ 'x-api-key': process.env.VOICE_AGENT_KEY }),
  },
};
export const hasKey = () => Boolean(process.env.SARVAM_API_KEY);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

export class SarvamError extends Error {
  constructor(status, code, message, requestId) {
    super(message || `Sarvam answered ${status}`);
    Object.assign(this, { name: 'SarvamError', status, code, requestId });
  }
}

async function request(
  path,
  { door = 'api', method = 'POST', json, form, timeout = 25_000, tries = 3 } = {}
) {
  const { url, headers } = DOORS[door];
  for (let attempt = 1;; attempt++) {
    let res;
    try {
      res = await fetch((process.env.SARVAM_BASE_URL || url) + path, {
        method,
        headers: {
          ...headers(process.env.SARVAM_API_KEY),
          ...json ? { 'content-type': 'application/json' } : {},
        },
        body: json ? JSON.stringify(json) : form,
        signal: AbortSignal.timeout(timeout),
      });
    } catch (e) {
      if (attempt < tries && e.name !== 'TimeoutError') {
        await pause(300 * attempt);
        continue;
      }
      throw new SarvamError(
        504,
        'unreachable',
        e.name === 'TimeoutError' ? 'Sarvam took too long to answer' : 'Could not reach Sarvam',
      );
    }
    if (res.ok) return res.json();
    const body = await res.json().catch(() => ({}));
    if ((res.status === 429 || res.status === 503) && attempt < tries) {
      await pause(Math.min(4000, Number(res.headers.get('retry-after')) * 1000 || 400 * 2 ** attempt));
      continue;
    }
    const err = body.error || body;
    throw new SarvamError(res.status, err.code, err.message, err.request_id || body.request_id);
  }
}

const wav = (buf) => new Blob([buf], { type: 'audio/wav' });

const formOf = (fields) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null) continue;
    if (v instanceof Blob) {
      f.append(k, v, v.name || `${k}.wav`);
    } else {
      f.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
    }
  }
  return f;
};

export function parseLoose(text) {
  if (text && typeof text === 'object') return text;
  const s = String(text ?? '');
  try {
    return JSON.parse(s);
  } catch {
    /* models sometimes wrap JSON in words */
  }
  const from = s.indexOf('{'), to = s.lastIndexOf('}');
  if (from >= 0 && to > from) {
    try {
      return JSON.parse(s.slice(from, to + 1));
    } catch {
      /* fall through */
    }
  }
  return null;
}

/** A JSON schema in plain words. The schema only limits what can be written: the model never sees its descriptions. */
export function inWords(schema, name = '', pad = '') {
  const about = schema.description ? ` ${schema.description}` : '';
  if (schema.type === 'object') {
    const inside = Object.entries(schema.properties).map(([k, v]) => inWords(
      v,
      k,
      name ? `${pad}  ` : pad,
    ));
    return [...name ? [`${pad}- ${name}:${about}`] : [], ...inside].join('\n');
  }
  if (schema.type === 'array') {
    const each = schema.items.type === 'object'
      ? ` Each one has:\n${inWords(schema.items, '', `${pad}  `)}`
      : '';
    return `${pad}- ${name}: a list.${about}${each}`;
  }
  const kind = schema.enum ? ` One of: ${schema.enum.join(', ')}.` : ({
      integer: ' A whole number.',
      number: ' A number.',
      boolean: ' true or false.',
    })[schema.type] || '';
  return `${pad}- ${name}:${kind}${about}`;
}

/** Sarvam 105B, its conversational twin, or an open model on Token Factory. With a schema you get an object back. */
export async function chat({
  model = 'sarvam-105b',
  system,
  user,
  messages,
  schema,
  name = 'answer',
  maxTokens = 1200,
  temperature = 0.6,
  effort,
  timeout,
}) {
  const task = schema
    ? `${system}\n\nAnswer with one JSON object and nothing else. It has:\n${inWords(schema)}`
    : system;
  const body = {
    model,
    temperature,
    max_tokens: maxTokens,
    messages: messages || [{ role: 'system', content: task }, { role: 'user', content: user }],
  };
  if (effort) body.reasoning_effort = effort;
  if (schema) {
    // Thinking and a strict schema do not mix on 105B: it wrote one day of the year instead of twelve.
    body.reasoning_effort = effort || null;
    body.response_format = { type: 'json_schema', json_schema: { name, strict: true, schema } };
    // Now and then an answer runs on in blank lines and never closes. Stop it there and ask once more.
    body.stop = ['\n\n\n', '\n \n \n', '\n  \n  \n', '\n    \n    \n'];
  }
  for (let attempt = 1;; attempt++) {
    const r = await request('/v2/chat/completions', { json: body, timeout });
    const text = r.choices?.[0]?.message?.content ?? '';
    if (!schema) return text.trim();
    const out = parseLoose(text);
    if (out) return out;
    if (attempt === 2) {
      throw new SarvamError(502, 'unreadable', 'The model did not return usable JSON');
    }
    body.temperature = temperature + 0.3;
  }
}

/** Sarvam Prism: many typed questions about one state, each answered with a calibrated probability. */
export async function decide(state, questions) {
  const r = await request('/v2/systemone', {
    json: { model: 'sarvam-prism', state, questions },
    timeout: 30_000,
  });
  return r.answers;
}

/** Bulbul v4 Flash. Returns base64 audio. */
export async function speak({ text, lang, speaker, pace = 1, codec = 'mp3', rate = 24000 }) {
  const r = await request('/text-to-speech', {
    json: {
      text: text.slice(0, 2500),
      language_code: lang,
      model: 'bulbul:v4-flash',
      speaker,
      pace,
      output_audio_codec: codec,
      speech_sample_rate: rate,
    },
  });
  return r.audios[0];
}

/** Saaras refuses a hint with a comma in it, so "Gym, three mornings a week" goes as two hints. */
export const hints = (terms = []) => [
  ...new Set(
    terms.flatMap((t) => String(t).split(/[,;،、\n]/)).map((t) => t.trim().slice(0, 64)).filter(Boolean),
  ),
].slice(0, 50);

/** Saaras v4 in verbatim mode with a time for every word, so "umm" and pauses are kept. */
export const hear = ({ audio, lang = 'unknown', keyterms }) => request('/speech-to-text', {
  form: formOf({
    file: wav(audio),
    model: 'saaras:v4',
    mode: 'verbatim',
    language_code: lang,
    timestamp_granularity: 'word',
    keyterms: keyterms?.length ? hints(keyterms) : undefined,
  }),
});

/** Dictate: one spoken story in, clean text and the facts we asked for out. Dictate writes Odia as or-IN. */
export const dictate = ({ audio, lang = 'auto', rules, vocabulary }) => request('/v2/dictate', {
  form: formOf({
    file: wav(audio),
    language_code: lang === 'od-IN' ? 'or-IN' : lang,
    mode: 'codemix',
    output_rules: rules,
    vocabulary: vocabulary?.map((word) => ({ word })),
  }),
  timeout: 40_000,
});

const MAYURA = new Set([
  'en-IN', 'hi-IN', 'bn-IN', 'ta-IN', 'te-IN', 'mr-IN', 'gu-IN', 'kn-IN', 'ml-IN', 'pa-IN', 'od-IN',
]);

/** Mayura for everyday speech between its 11 languages, Sarvam-Translate for the other Indian languages. */
export async function translate({ text, from = 'auto', to }) {
  const everyday = MAYURA.has(to) && (from === 'auto' || MAYURA.has(from));
  const r = await request('/translate', {
    json: {
      input: text.slice(0, everyday ? 1000 : 2000),
      source_language_code: from,
      target_language_code: to,
      model: everyday ? 'mayura:v1' : 'sarvam-translate:v1',
      mode: everyday ? 'modern-colloquial' : 'formal',
    },
  });
  return r.translated_text;
}

/** Instant Voice Cloning with the clip sent inline, so no voice is saved on Sarvam or here. */
export async function speakAsMe({ clip, text, lang }) {
  const r = await request('/voices/clone', {
    form: formOf({
      ref_audio: wav(clip),
      text: text.slice(0, 1000),
      language_code: lang,
      output_audio_codec: 'mp3',
    }),
    timeout: 45_000,
  });
  return r.audio_b64 || r.audio;
}

/** Document AI Extract: named fields out of a photo or PDF, in 23 languages. */
export async function extract({ file, type, name, schema, lang, instructions, wait = 50_000 }) {
  const blob = new File([file], name || 'page', { type });
  const job = await request('/doc-ai/v1/job/extract', {
    form: formOf({ file: blob, schema, language: lang, mode: 'basic', instructions }),
    timeout: 40_000,
  });
  const until = Date.now() + wait;
  while (Date.now() < until) {
    const s = await request(`/doc-ai/v1/job/${job.job_id}/status`, { method: 'GET' });
    if (s.status === 'completed' || s.status === 'partially_completed') {
      const r = await request(`/doc-ai/v1/job/${job.job_id}/results`, { method: 'GET' });
      return r.result;
    }
    if (s.status === 'failed' || s.status === 'rejected') {
      throw new SarvamError(422, 'unreadable_page', 'Document AI could not read that page');
    }
    await pause(2000);
  }
  throw new SarvamError(504, 'slow_page', 'That page is taking too long to read');
}

/** Cowork: hand a job to a hosted agent. It can take a minute, so this only starts it. */
export async function giveJob(agentId, text) {
  const session = await request('/v1/conversations', { door: 'cowork', json: { agentId } });
  const turn = await request('/v1/responses', {
    door: 'cowork',
    json: {
      id: session.id,
      agentId,
      stream: false,
      message: { id: randomUUID(), role: 'user', parts: [{ type: 'text', text }] },
    },
  });
  return { session: session.id, turn: turn.responseId };
}

/** Look in on a job. Null while the agent is still working, then the answer in the shape we asked for. */
export async function checkJob({ session, turn }) {
  const at = `/v1/conversations/${encodeURIComponent(session)}/responses/${encodeURIComponent(turn)}`;
  const look = { door: 'cowork', method: 'GET' };
  const { status } = await request(`${at}/status`, look);
  if (status === 'in_progress') return null;
  const answer = await request(at, look);
  if (status !== 'completed' || !answer.structuredOutput) {
    throw new SarvamError(502, 'agent_failed', 'The agent could not finish that job');
  }
  return answer.structuredOutput;
}

/** Voice Agents: a link that opens one live call and then stops working. The key never leaves the server. */
export const callLink = ({ org, workspace, app }) => {
  const at = [org, 'workspaces', workspace, 'apps', app].map(encodeURIComponent).join('/');
  return request(`/orgs/${at}/url?interaction_type=call`, { door: 'calls', method: 'GET' });
};

/** Cowork: create an agent, save it as its first version and put that version live. */
export async function createAgent({ name, instructions, settings }) {
  const { id } = await request('/v2/agents', {
    door: 'cowork',
    json: { name, instructions, settings },
  });
  await request(`/v2/agents/${id}/versions`, { door: 'cowork', json: { note: 'First version' } });
  await request(`/v2/agents/${id}/deploy`, { door: 'cowork', json: {} });
  return id;
}
