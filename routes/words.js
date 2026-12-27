// The friend who holds your string may read another language. Mayura puts your plan into everyday words in the app's own
// 11 languages. Sarvam Translate covers ten more.
import { api, charge, cut, UserError } from '../lib/http.js';
import { translate } from '../lib/sarvam.js';
import { isLang } from '../lib/prompts.js';
import { ALSO_READ } from '../public/js/i18n.js';

const kept = new Map();
const canRead = (l) => isLang(l) || ALSO_READ.some((x) => x.code === l);

const keyOf = (text, from, to) => `${from}|${to}|${text}`;

const keep = (key, value) => {
  kept.set(key, value);
  if (kept.size > 1000) kept.delete(kept.keys().next().value);
  return value;
};

async function one(text, from, to) {
  const key = keyOf(text, from, to);
  if (kept.has(key)) return kept.get(key);
  charge(text.length / 1000 * 2);
  return keep(key, await translate({ text, from, to }));
}

/** Sarvam Translate keeps one line per line, so a whole page goes in a request or two. Mayura runs lines together, so it does not. */
async function manyAtOnce(list, from, to) {
  const waiting = [...new Set(list)].filter((x) => x && !kept.has(keyOf(x, from, to)));
  while (waiting.length) {
    const some = [];
    let size = 0;
    while (waiting.length && size + waiting[0].length < 1800) {
      size += waiting[0].length + 1;
      some.push(waiting.shift());
    }
    charge(size / 1000 * 2);
    const lines = (await translate({ text: some.join('\n'), from, to })).split(
      '\n',
    ).map((x) => x.trim());
    if (lines.length === some.length) {
      some.forEach((x, i) => keep(keyOf(x, from, to), lines[i]));
    } else {
      for (const x of some) await one(x, from, to);
    }
  }
}

export default api(async ({ texts, from, to }) => {
  const list = (Array.isArray(texts) ? texts : []).slice(0, 64).map((x) => cut(x, 300));
  const size = list.reduce((sum, x) => sum + x.length, 0);
  if (!size || size > 8000 || !isLang(from) || !canRead(to)) {
    throw new UserError(400, 'bad_request', 'Nothing to translate.');
  }
  if (from === to) return { texts: list };
  const plain = list.map((x) => x.replace(/\s+/g, ' '));
  if (!isLang(to)) await manyAtOnce(plain, from, to);
  const out = [];
  for (let i = 0; i < plain.length; i += 6) {
    const some = plain.slice(i, i + 6).map((x) => x ? one(x, from, to) : '');
    out.push(...await Promise.all(some));
  }
  return { texts: out };
});
