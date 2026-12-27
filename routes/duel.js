// One exchange on the phone. Saaras hears every "umm", Prism judges the answer, Sarvam 105B replies as the caller, Bulbul speaks it.
import { api, audioFrom, charge, cut, spokenLine, UserError } from '../lib/http.js';
import { chat, decide, hear } from '../lib/sarvam.js';
import { callerSystem, duelQuestions, isLang, planSchema, planSystem } from '../lib/prompts.js';
import { countUms, grip, outcome } from '../public/js/duel.js';
import { voice } from './say.js';

export default api(async ({
  lang,
  resolution,
  day,
  part = 'day',
  history = [],
  strengths = [],
  audio,
  text,
  waited = 0,
  last = false,
}) => {
  if (!isLang(lang) || !day?.caller || !resolution) {
    throw new UserError(400, 'bad_request', 'The call is missing.');
  }
  const list = (x) => Array.isArray(x) ? x : [];
  const turns = list(history).slice(-6).map((t) => ({
    who: t?.who === 'you' ? 'you' : 'caller',
    text: cut(t?.text, 300),
  }));
  let reply = cut(text, 400), ums = 0;
  if (audio) {
    charge(0.3);
    const h = await hear({
      audio: audioFrom(audio),
      lang,
      keyterms: [day.caller, resolution].map((x) => cut(x, 60)).filter(Boolean),
    });
    reply = cut(h.transcript, 400);
    ums = countUms(reply);
  }
  if (!reply) {
    throw new UserError(422, 'no_sound', 'I could not hear anything. Hold the button while you speak.');
  }
  const said = turns.map((t) => ({ who: t.who === 'you' ? 'person' : 'caller', said: t.text }));
  charge(0.05);
  const a = await decide({
      habit: cut(resolution, 80),
      moment: `${cut(day.title, 60)}. ${cut(day.scene, 140)}`,
      call_so_far: said,
      reply,
    }, duelQuestions(part));
  if ((a.distress?.noul ?? 0) > 0.75) return { crisis: true };
  const judged = { holds: a.holds.noul, concrete: a.concrete.noul, wavering: a.wavering.score / 3 };
  const strength = grip({ ...judged, waited: audio ? Number(waited) || 0 : 0, ums });
  charge(0.1);
  const firm = strength >= 0.5;
  const over = last || part === 'tomorrow' && firm;
  const all = [...list(strengths).slice(0, 2).map((x) => Number(x) || 0), strength];
  const aim = over
    ? (outcome(all, part) >= 0.5 ? 'beaten' : 'won')
    : firm
    ? 'firm'
    : 'weak';
  const line = spokenLine(await chat({
      model: 'sarvam-105b-conversations',
      temperature: 0.8,
      maxTokens: 120,
      messages: [{
          role: 'system',
          content: callerSystem({
            lang,
            caller: cut(day.caller, 40),
            title: cut(day.title, 60),
            scene: cut(day.scene, 140),
            resolution: cut(resolution, 80),
            part,
            aim,
          }),
        }, ...turns.map((t) => ({
          role: t.who === 'you' ? 'user' : 'assistant',
          content: t.text,
        })), { role: 'user', content: reply }],
    }), day.caller);
  const spoken = await voice({
    text: line,
    lang,
    day: part === 'tomorrow' ? 'tomorrow' : day.id,
    gender: part === 'tomorrow' ? undefined : day.gender,
  }).catch(() => ({ audio: null }));
  return { reply, ums, judged, strength, line, audio: spoken.audio };
});

/** Turns what they said on both calls into two short lines they can keep. */
export const plan = api(async ({ lang, resolution, day, said = [], saidNextDay = [] }) => {
  if (!isLang(lang) || !day?.caller) {
    throw new UserError(400, 'bad_request', 'The call is missing.');
  }
  charge(0.1);
  const p = await chat({
    system: planSystem(lang),
    user: JSON.stringify({
      habit: cut(resolution, 80),
      caller: cut(day.caller, 40),
      moment: cut(day.title, 60),
      said_to_caller: said.slice(-4).map((x) => cut(x, 300)),
      said_the_next_morning: saidNextDay.slice(-2).map((x) => cut(x, 300)),
    }),
    schema: planSchema,
    name: 'plan',
    temperature: 0.2,
    maxTokens: 220,
  });
  return { hold: cut(p.hold, 140), back: cut(p.back, 140) };
});

/** A live call has no turns to judge one by one, so Prism reads the whole of it once, after the line drops. */
export const verdict = api(async ({ resolution, day, part = 'day', turns = [] }) => {
  const mine = turns.filter((t) => t.who === 'you').map((t) => cut(t.text, 300)).filter(Boolean);
  if (!resolution || !day?.caller || !mine.length) {
    throw new UserError(422, 'no_sound', 'I did not hear you on that call.');
  }
  charge(0.05);
  const a = await decide({
      habit: cut(resolution, 80),
      moment: `${cut(day.title, 60)}. ${cut(day.scene, 140)}`,
      call_so_far: turns.slice(-14).map((t) => ({
        who: t.who === 'you' ? 'person' : 'caller',
        said: cut(t.text, 300),
      })),
      reply: mine.slice(-4).join(' '),
    }, duelQuestions(part));
  if ((a.distress?.noul ?? 0) > 0.75) return { crisis: true };
  return {
    strength: grip({
      holds: a.holds.noul,
      concrete: a.concrete.noul,
      wavering: a.wavering.score / 3,
    }),
  };
});
