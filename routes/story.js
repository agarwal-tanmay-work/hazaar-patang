// Your story in, by voice (Dictate) or by typing (Sarvam 105B). Out come the few facts the year is built from.
// Prism reads it at the same moment: is this person safe, when did it stop last time, and does one miss end it?
import { api, audioFrom, charge, cut, langOf, UserError } from '../lib/http.js';
import { chat, decide, dictate, parseLoose } from '../lib/sarvam.js';
import {
  factsFrom,
  isLang,
  storyQuestions,
  storyRules,
  storySchema,
  storySystem,
} from '../lib/prompts.js';

const CODES = { 'or-IN': 'od-IN' };

export default api(async ({ audio, text, lang }) => {
  let words = cut(text, 1500);
  let facts = null;
  let heard = langOf(words, isLang(lang) ? lang : 'en-IN');
  if (audio) {
    charge(0.6);
    const r = await dictate({ audio: audioFrom(audio), rules: storyRules });
    words = cut(r.text || r.transcript, 1500);
    heard = CODES[r.language_code] || r.language_code || heard;
    if (!isLang(heard)) heard = isLang(lang) ? lang : 'en-IN';
    facts = parseLoose(r.output?.text);
  }
  if (words.length < 8) {
    throw new UserError(422, 'too_short', 'Tell me a little more, so the kites are yours.');
  }
  charge(0.15);
  const [prism, written] = await Promise.all([
    decide({ what_they_said: words }, storyQuestions),
    facts?.resolution ? facts : chat({
        system: storySystem(heard),
        user: words,
        schema: storySchema(heard),
        name: 'story',
        temperature: 0.1,
        maxTokens: 700,
      }),
  ]);
  if (prism.distress.noul > 0.75) return { crisis: true };
  facts = written;
  if (facts.understood === false || !facts.resolution) {
    throw new UserError(
      422,
      'too_short',
      'Tell me what you want to keep doing in 2027, and how it ended last time.',
    );
  }
  return {
    words,
    lang: heard,
    facts: {
      resolution: cut(facts.resolution, 80),
      lastTime: cut(facts.lastTime, 160),
      ...factsFrom(prism),
      people: (Array.isArray(facts.people) ? facts.people : []).slice(0, 4).map((p) => ({
        name: cut(p.name, 40),
        relation: cut(p.relation, 30),
        gender: ['female', 'male'].includes(p.gender) ? p.gender : 'unknown',
      })).filter((p) => p.name),
      life: cut(facts.life, 240),
    },
  };
});
