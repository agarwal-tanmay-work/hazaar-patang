// Tap any of the thousand kites. An open model on Token Factory writes the diary line for that one version of the year.
import { api, charge, cut, ownScript, UserError } from '../lib/http.js';
import { chat } from '../lib/sarvam.js';
import { isLang, kiteSystem } from '../lib/prompts.js';

// Told as a sentence, not as data: with bare fields the model sometimes brought a cut kite back to life.
const whatHappened = ({ resolution, cutOn, why, missed }) => {
  const came = missed.length
    ? `It missed "${missed.join('", "')}" and came back each time.`
    : 'It never missed a hard day.';
  return cutOn
    ? `This version of the year kept up "${resolution}" until ${cutOn}, then stopped for good. ${why ? `What ended it: "${why}".` : 'Nothing special ended it. It just faded.'} ${missed.length ? `Before that: ${came}` : ''}`
    : `This version of the year is still keeping up "${resolution}" on 31 December 2027. ${came}`;
};

export default api(async ({ lang, resolution, cutOn, why, missed = [] }) => {
  if (!isLang(lang) || !resolution) throw new UserError(400, 'bad_request', 'Which kite?');
  charge(0.05);
  const line = await chat({
    model: 'deepseekv4.1-flash-1214',
    effort: 'none',
    temperature: 0.9,
    maxTokens: 160,
    system: kiteSystem(lang),
    user: whatHappened({
      resolution: cut(resolution, 80),
      cutOn: cut(cutOn, 40),
      why: cut(why, 80),
      missed: (Array.isArray(missed) ? missed : []).slice(0, 12).map((x) => cut(x, 60)),
    }),
  });
  return { line: ownScript(cut(line, 320), lang) || cut(line, 320) };
});
