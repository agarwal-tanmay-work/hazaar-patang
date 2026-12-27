// Shared by the scripts: reads .env, starts the real server on a spare port, and calls it the way the page does.
import { readFileSync, writeFileSync } from 'node:fs';

export const root = new URL('../', import.meta.url);
export const readJson = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));

export function needKey() {
  try {
    process.loadEnvFile(new URL('.env', root));
  } catch {
    /* the message below says what to do */
  }
  if (!process.env.SARVAM_API_KEY) {
    console.error('No SARVAM_API_KEY yet. Copy .env.example to .env and put your key in it.');
    process.exit(1);
  }
}

/** Sarvam counts calls per minute for the whole account. A script waits its turn, so the live app is never crowded out. */
export function pacer(perMinute) {
  let next = 0;
  return async () => {
    const now = Date.now(), at = Math.max(now, next);
    next = at + 60_000 / perMinute;
    if (at > now) await new Promise((done) => setTimeout(done, at - now));
  };
}

export async function startApp() {
  const { server } = await import('../server.mjs');
  await new Promise((done) => server.listen(0, done));
  const base = `http://localhost:${server.address().port}`;

  const read = async (r) => {
    const body = await r.json();
    if (!r.ok) throw new Error(`${body.error?.code}: ${body.error?.message}`);
    return body;
  };

  return {
    post: (name, body) => fetch(`${base}/api/${name}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }).then(read),
    get: (name) => fetch(`${base}/api/${name}`).then(read),
    close: () => server.close(),
  };
}

/** How many words went wrong, as a share of the words that were said. Punctuation and case do not count. */
export function wordErrors(said, heard) {
  const words = (s) => s.toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const a = words(said), b = words(heard);
  let row = b.map((_, j) => j + 1);
  row.unshift(0);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length] / Math.max(1, a.length);
}

/** Reports only ever describe the real Sarvam. A run against the test stand-in prints what it saw and writes nothing. */
export function report(path, text) {
  if (process.env.SARVAM_BASE_URL) {
    return console.log(`\nThis was the test stand-in, so ${path} was not written.`);
  }
  writeFileSync(new URL(path, root), text);
  console.log(`\nWritten to ${path}`);
}
