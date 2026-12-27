// Shared by every function: reads the request, keeps spending in check, and turns failures into plain words.
import { closePurse, openPurse, take } from './purse.js';
import { hasKey, SarvamError } from './sarvam.js';

const MAX_BODY = 4_200_000; // Vercel stops a request at 4.5 MB
const WINDOW = 10 * 60_000, PER_VISITOR = 90;
const visitors = new Map();
export const cut = (s, n) => String(s ?? '').trim().slice(0, n);

// Bengali and Assamese share a block, and so do Hindi, Marathi and five more. Each block is 128 letters long.
const SCRIPT = {
  'hi-IN': 0x900,
  'mr-IN': 0x900,
  'bn-IN': 0x980,
  'pa-IN': 0xa00,
  'gu-IN': 0xa80,
  'od-IN': 0xb00,
  'ta-IN': 0xb80,
  'te-IN': 0xc00,
  'kn-IN': 0xc80,
  'ml-IN': 0xd00,
};
// Latin letters are welcome everywhere: people say "gym" and "office" in every one of these languages.
const inScript = (s, lang) =>
  ![...s].some((c) => {
    if (
      !/[\p{L}\p{M}]/u.test(c) || /[\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(c)
    ) {
      return false;
    }
    const at = c.codePointAt(0) - (SCRIPT[lang] ?? Infinity);
    return at < 0 || at >= 128;
  });

/** Typed words say which language they are in by their letters. Latin letters stay with the language of the page. */
export function langOf(text, page) {
  const seen = {};
  for (const c of text) {
    const block = c.codePointAt(0) & ~127;
    if (block >= 0x900 && block < 0xd80) seen[block] = (seen[block] || 0) + 1;
  }
  const [block, count] = Object.entries(seen).sort((a, b) => b[1] - a[1])[0] || [];
  if (!block || count < text.length / 5 || SCRIPT[page] === Number(block)) return page;
  return Object.keys(SCRIPT).find((l) => SCRIPT[l] === Number(block)) || page;
}

/** Now and then a model drops a word from another script into a line. That sentence goes, the rest stays. */
export function ownScript(text, lang) {
  if (inScript(text, lang)) return text;
  return (text.match(/[^.!?।॥…]+[.!?।॥…]*\s*/g) || []).filter((s) => inScript(s, lang)).join('').trim();
}

/** A line to say out loud: no "Rohit:" in front, no quotation marks around it, and never cut half way through a sentence. */
export function spokenLine(text, caller = '', most = 220) {
  let s = cut(text, 2000).replace(/\s+/g, ' ').replace(/^["“'‘]+|["”'’]+$/g, '');
  const colon = s.indexOf(':');
  if (
    colon > 0 && colon < 40 && caller && s.slice(0, colon).split(' ')[0] === caller.split(/[ ,]/)[0]
  ) {
    s = s.slice(colon + 1).trim().replace(/^["“'‘]+/, '');
  }
  if (s.length <= most) return s;
  const head = s.slice(0, most);
  const end = Math.max(...[...'.!?।॥…'].map((c) => head.lastIndexOf(c)));
  return end > 40 ? head.slice(0, end + 1) : `${head.slice(0, head.lastIndexOf(' '))}…`;
}

export class UserError extends Error {
  constructor(status, code, message) {
    super(message);
    Object.assign(this, { status, code });
  }
}

const WORDS = {
  no_key: 'This copy of the app has no Sarvam key yet, so it is running on the sample.',
  no_credits: 'The app has run out of Sarvam credits for now. The sample still works.',
  bad_key: 'Sarvam did not accept the key on this server.',
  busy: 'Sarvam is busy. Try again in a few seconds.',
  resting: 'The app has used up today’s budget. The sample still works, and live calls are back tomorrow.',
  slow_down: 'That was a lot of requests. Wait a minute and try again.',
  not_set_up: 'This part is not switched on for this copy of the app.',
  too_big: 'That file is too big. Try a smaller photo or a shorter recording.',
};
export const say = (status, code, message = WORDS[code]) => new UserError(status, code, message);

async function readBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const parts = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw say(413, 'too_big');
    parts.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString('utf8') || '{}');
  } catch {
    throw new UserError(400, 'bad_request', 'The request was not valid JSON.');
  }
}

function checkVisitor(req) {
  const who = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(
    ',',
  )[0].trim();
  const now = Date.now(), v = visitors.get(who);
  if (!v || now > v.until) {
    visitors.set(who, { until: now + WINDOW, used: 1 });
    if (visitors.size > 5000) {
      for (const [k, x] of visitors) {
        if (now > x.until) visitors.delete(k);
      }
    }
    return;
  }
  if (++v.used > PER_VISITOR) throw say(429, 'slow_down');
}

/** Every paid call says roughly what it will cost before it is made. */
export function charge(credits, spare = 0) {
  if (!take(credits, spare)) throw say(503, 'resting');
}

export const audioFrom = (b64, { min = 3000 } = {}) => {
  const buf = Buffer.from(String(b64 || ''), 'base64');
  if (buf.length < min) {
    throw new UserError(400, 'no_sound', 'I could not hear anything. Hold the button while you speak.');
  }
  return buf;
};

export const api = (work, { needsKey = true, method = 'POST' } = {}) => async (req, res) => {
  const send = (status, body) => {
    res.statusCode = status;
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.setHeader('cache-control', 'no-store');
    res.end(JSON.stringify(body));
  };

  try {
    if (req.method !== method && needsKey) {
      throw new UserError(405, 'bad_request', `Use ${method}.`);
    }
    if (needsKey && !hasKey()) throw say(503, 'no_key');
    if (needsKey) {
      checkVisitor(req);
      await openPurse();
    }
    const answer = await work(req.method === 'POST' ? await readBody(req) : {}, req);
    if (needsKey) await closePurse();
    send(200, answer);
  } catch (e) {
    if (needsKey) await closePurse(); // a call that failed may still have been paid for
    if (e instanceof UserError) {
      return send(e.status, { error: { code: e.code, message: e.message } });
    }
    if (e instanceof SarvamError) {
      console.error('[sarvam]', e.status, e.code, e.message, e.requestId || '');
      const code = e.status === 402
        ? 'no_credits'
        : e.status === 401 || e.status === 403
        ? 'bad_key'
        : e.status === 429 || e.status === 503 || e.status === 504
        ? 'busy'
        : e.code || 'failed';
      return send(e.status === 402 || e.status === 401 || e.status === 403 ? 503 : e.status, {
        error: { code, message: WORDS[code] || e.message },
      });
    }
    console.error('[app]', e);
    send(500, { error: { code: 'failed', message: 'Something broke on our side. Try again.' } });
  }
};
