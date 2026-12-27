// This week's wind. A Cowork agent looks up what the next two weeks hold for one city:
// weather, festivals, matches, exams. Prism then sets the odds, the same way it does for the rest of the year.
import { createHmac } from 'node:crypto';
import { api, charge, cut, say, spokenLine, UserError } from '../lib/http.js';
import { checkJob, giveJob } from '../lib/sarvam.js';
import { isLang, LANGUAGE_NAMES } from '../lib/prompts.js';
import { setOdds } from './year.js';

const START = Date.UTC(2027, 0, 1);
const DAY = 864e5;
const iso = (day) => new Date(START + day * DAY).toISOString().slice(0, 10);

/** The next two weeks, counted from today in India, or from 1 January if the year has not started. */
export function nextTwoWeeks(now = Date.now()) {
  const today = Math.floor((now + 5.5 * 3600_000 - START) / DAY);
  const from = Math.min(364, Math.max(0, today));
  return { from, to: Math.min(364, from + 13) };
}

// The ticket names one job on our agent. It is signed, so nobody can use it to read another person's.
const sign = (s) => createHmac('sha256', process.env.SARVAM_API_KEY)
  .update(s)
  .digest('base64url')
  .slice(0, 27);

const seal = (job) => {
  const body = Buffer.from(JSON.stringify([job.session, job.turn])).toString('base64url');
  return `${body}.${sign(body)}`;
};

function unseal(ticket) {
  const [body, mark] = String(ticket).split('.');
  if (!body || mark !== sign(body)) throw new UserError(400, 'bad_request', 'Ask again.');
  const [session, turn] = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  return { session, turn };
}

const link = (s) => {
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
};

/** Keep only what is dated inside the window and says where it came from. */
export function tidyGusts(list, { from, to }) {
  const seen = new Set();
  return (Array.isArray(list) ? list : [])
    .flatMap((g) => {
      const day = Math.round((Date.parse(`${g.date}T00:00:00Z`) - START) / DAY);
      const source = link(g.source);
      if (!(day >= from && day <= to) || seen.has(day) || !g.title || !g.open || !g.caller || !source) {
        return [];
      }
      seen.add(day);
      return [{
          day,
          title: cut(g.title, 60),
          when: cut(g.when, 20),
          scene: spokenLine(g.scene, '', 140),
          caller: cut(g.caller, 40),
          gender: ['female', 'male', 'object'].includes(g.gender) ? g.gender : 'object',
          open: spokenLine(g.open, g.caller),
          why: spokenLine(g.why, '', 260),
          source,
        }];
    })
    .slice(0, 3)
    .map((g, i) => ({ ...g, id: `wind${i}`, slot: 20 + i }));
}

export default api(async ({ city, lang, resolution, person, planned = [], ticket }) => {
  if (!process.env.COWORK_AGENT_ID) throw say(503, 'not_set_up');
  if (!isLang(lang) || !resolution) throw new UserError(400, 'bad_request', 'Whose wind?');
  const span = nextTwoWeeks();

  if (!ticket) {
    const place = cut(city, 40);
    if (!/^[\p{L}\p{M} .'-]{2,40}$/u.test(place)) {
      throw new UserError(422, 'no_city', 'Write the name of your city.');
    }
    charge(2);
    const job = await giveJob(process.env.COWORK_AGENT_ID, JSON.stringify({
        city: place,
        from: iso(span.from),
        to: iso(span.to),
        language: LANGUAGE_NAMES[lang],
        resolution: cut(resolution, 80),
        already_planned: planned.slice(0, 16).map((p) => ({
          date: iso(Number(p.day) || 0),
          what: cut(p.title, 60),
        })),
      }));
    return { ticket: seal(job) };
  }

  const answer = await checkJob(unseal(ticket));
  if (!answer) return { working: true };
  const gusts = tidyGusts(answer.gusts, span);
  if (!gusts.length) return { gusts: [] };
  const about = { resolution: cut(resolution, 80), life: cut(person, 240) };
  const { days } = await setOdds(gusts.map((g) => ({ ...g, hold: 0.6, back: 0.8 })), about);
  return { gusts: days };
});
