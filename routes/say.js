// Bulbul v4 Flash speaks a line. The same line is only paid for once per server.
import { api, charge, UserError } from '../lib/http.js';
import { speak } from '../lib/sarvam.js';
import { voiceFor } from '../lib/cast.js';
import { isLang } from '../lib/prompts.js';

const kept = new Map();

export async function voice({ text, lang, day, gender }) {
  const speaker = voiceFor(lang, day, gender);
  const key = `${speaker}|${lang}|${text}`;
  if (!kept.has(key)) {
    charge(text.length / 1000 * 2);
    kept.set(key, await speak({ text, lang, speaker }));
    if (kept.size > 400) kept.delete(kept.keys().next().value);
  }
  return { audio: kept.get(key), speaker };
}

export default api(async ({ text, lang, day, gender }) => {
  const line = String(text ?? '').trim();
  if (!line || line.length > 400 || !isLang(lang)) {
    throw new UserError(400, 'bad_request', 'Nothing to say.');
  }
  return voice({ text: line, lang, day: String(day || ''), gender });
});
