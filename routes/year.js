// Sarvam 105B writes the twelve risky days. Prism then says how this person compares with an average one on each of them.
import { api, charge, cut, ownScript, spokenLine, UserError } from '../lib/http.js';
import { chat, decide } from '../lib/sarvam.js';
import {
  averagePerson,
  isLang,
  oddsQuestions,
  packOf,
  yearSchema,
  yearSystem,
} from '../lib/prompts.js';
import { byId } from '../public/js/days2027.js';
import { PLAN_SHIFT } from '../public/js/sim.js';

const clamp = (p) => Math.min(0.95, Math.max(0.05, p));
const logit = (p) => Math.log(clamp(p) / (1 - clamp(p)));

/**
 * The study gives the odds of an average person. Prism is asked about you and about that average person, on the same day,
 * and only the difference moves them. A story can move a day about as far as a good plan can, and no further.
 */
export function compare(base, you, average) {
  if (!Number.isFinite(you) || !Number.isFinite(average)) return base;
  const by = PLAN_SHIFT * Math.tanh((logit(you) - logit(average)) / (2 * PLAN_SHIFT));
  return clamp(1 / (1 + Math.exp(-(logit(base) + by))));
}

/** Both people, side by side, in two requests. Without Prism every day keeps the study's odds. */
export async function setOdds(days, person) {
  const ask = oddsQuestions(days, person.resolution);
  charge(0.2);
  const [you, average] = await Promise.all([
    decide(person, ask),
    decide(averagePerson(person.resolution), ask),
  ]).catch((e) => {
    console.error('[prism]', e.message);
    return [{}, {}];
  });
  return {
    from: Object.keys(you).length ? 'prism' : 'study',
    days: days.map((d) => ({
      ...d,
      hold: compare(d.hold, you[`hold_${d.id}`]?.noul, average[`hold_${d.id}`]?.noul),
      back: compare(d.back, you[`back_${d.id}`]?.noul, average[`back_${d.id}`]?.noul),
    })),
  };
}

export default api(async ({ facts, words, lang }) => {
  if (!facts?.resolution || !isLang(lang)) {
    throw new UserError(400, 'bad_request', 'The story is missing.');
  }
  const person = {
    resolution: cut(facts.resolution, 80),
    last_time: cut(facts.lastTime, 160),
    quit_month_last_time: facts.quitMonth || 'not said',
    comes_back_easily_after_missing: facts.comesBackEasily,
    people_who_pull_them_away: facts.people,
    life: cut(facts.life, 240),
    in_their_words: cut(words, 900),
  };
  charge(0.3);
  const { days: written } = await chat({
    model: 'sarvam-105b-conversations', // the same 105B, tuned to talk the way people do
    system: yearSystem(lang),
    user: JSON.stringify(person),
    schema: yearSchema,
    name: 'year',
    temperature: 0.8,
    maxTokens: 3200,
    timeout: 60_000,
  });
  const seen = new Set();
  const days = (written || [])
    .filter((d) => byId[d.id] && !seen.has(d.id) && seen.add(d.id))
    .slice(0, 12)
    .map((d) => ({
      ...byId[d.id],
      title: ownScript(cut(d.title, 60), lang) || packOf(lang).days[d.id].title,
      when: cut(d.when, 20),
      scene: ownScript(spokenLine(d.scene, '', 140), lang),
      caller: cut(d.caller, 40).replace(/^\p{Ll}/u, (c) => c.toUpperCase()),
      gender: d.gender,
      open: ownScript(spokenLine(d.open, d.caller), lang),
    }))
    .filter((d) => d.title && d.open && d.caller)
    .sort((a, b) => a.day - b.day);
  if (days.length < 8) {
    throw new UserError(502, 'unreadable', 'The year came back half written. Try again.');
  }
  const odds = await setOdds(days, person);
  return { days: odds.days, oddsFrom: odds.from };
});
