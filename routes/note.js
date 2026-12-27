// A note to yourself in your own voice, for the day you will need it. The clip is sent once, used once, and never saved.
import { api, audioFrom, charge, UserError } from '../lib/http.js';
import { speakAsMe } from '../lib/sarvam.js';
import { isLang } from '../lib/prompts.js';
export default api(async ({ clip, text, lang, yes }) => {
  if (yes !== true) {
    throw new UserError(403, 'no_consent', 'Say yes first. Only your own voice can be used.');
  }
  const line = String(text ?? '').trim();
  if (!line || line.length > 320 || !isLang(lang)) {
    throw new UserError(400, 'bad_request', 'The note is empty or too long.');
  }
  charge(line.length / 1000 * 2 + 0.1);
  return { audio: await speakAsMe({ clip: audioFrom(clip, { min: 60_000 }), text: line, lang }) };
});
