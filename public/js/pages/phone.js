// The phone. Three rounds with whoever tempts you on that day, then one call from Tomorrow.
import {
  $,
  S,
  current,
  el,
  focusOn,
  instant,
  narrow,
  newRun,
  sayError,
  short,
  show,
  sky,
  spoken,
  wait,
  words,
} from '../core.js';
import { L, dateText, t } from '../i18n.js';
import { post } from '../api.js';
import { base64, micAllowed } from '../mic.js';
import { grip, judgeByRules, outcome } from '../duel.js';
import { liveCall } from '../live-call.js';
import { readable } from '../offline.js';
import { sound } from '../sound.js';
import { crisis } from './arrive.js';
import { plan } from './plan.js';
import { reasons } from './year.js';

const NIGHT = new Set(['latework', 'wedding', 'cricket', 'wedding2', 'parties']);
let stopRinging = () => {};

const hourOf = (d) =>
  NIGHT.has(d.id) || d.id.startsWith('wind') && /pm/i.test(d.when) ? 'night' : 'dawn'
;
const isDay = (c) => c.part === 'day';
const callerOf = (c) => isDay(c) ? c.day.caller : L().tomorrow.caller;
const linesOf = (c) => isDay(c) ? c.day : L().tomorrow;

/** part: 'day' for the risky day, 'tomorrow' for the morning after. then: { label, go } replaces the usual next step. */
export function ring(day, part = 'day', then = null) {
  newRun();
  const d = words(day);
  const same = S.call?.day.id === d.id ? S.call : null;
  S.call = {
    id: S.run,
    day: d,
    part,
    then,
    round: 0,
    turns: [],
    strength: [],
    said: [],
    held: same?.held || [],
    back: [],
    heardEnd: 0,
  };
  const c = S.call;

  show('call');
  $('talk').hidden = $('liveBox').hidden = true;
  $('ringing').hidden = false;
  $('callWho').textContent = callerOf(c);
  const when = dateText(d.day + (isDay(c) ? 0 : 1));
  $('callFrom').textContent = `${t('ringing')} ${when}${isDay(c) && d.when ? `, ${d.when}` : ''}`;
  $('callScene').textContent = isDay(c) ? d.scene : then ? '' : t('nextMorning');
  sky.fight({ hour: isDay(c) ? hourOf(d) : 'dawn', who: isDay(c) ? d.id : 'tomorrow' });
  stopRinging();
  stopRinging = sound.ring();
  focusOn($('answer'));
}

export function decline() {
  stopRinging();
  const { then } = S.call;
  S.call = null;
  (then?.go || reasons)();
}

export async function answer() {
  stopRinging();
  const c = S.call, line = linesOf(c).open;
  $('ringing').hidden = true;
  $('talk').hidden = false;
  for (const id of ['turn', 'after', 'said', 'measure']) $(id).hidden = true;
  c.turns.push({ who: 'caller', text: line });
  await speak(line, 'open');
  if (S.call === c) yourTurn();
}

// ---------- the caller speaks ----------
async function speak(text, slot, audio = null) {
  const c = S.call;
  const who = isDay(c) ? c.day.id : 'tomorrow';
  const spans = text.split(/(\s+)/).map((w) => el('span', { textContent: w, className: 'soon' }));
  $('line').replaceChildren(...spans);
  const showAll = () => spans.forEach((s) => s.classList.remove('soon'));
  const reveal = (seconds) => spans.forEach((s, i) => setTimeout(
    () => s.classList.remove('soon'),
    instant ? 0 : i / spans.length * seconds * 1000,
  ));
  const level = (v) => sky.level('them', v);
  const pace = Math.max(1.4, text.length / 15);

  try {
    const file = audio ? null : await recorded(who, slot, text);
    if (!audio && !file && S.can.live) {
      const gender = isDay(c) ? c.day.gender : undefined;
      ({ audio } = await post('say', { text, lang: spoken(), day: who, gender }, { timeout: 20_000 }));
    }
    if (S.call !== c) return;
    if (audio) {
      reveal(pace);
      await sound.play(audio, level);
    } else if (file) {
      reveal(pace);
      await sound.playBytes(file, level);
    } else {
      await murmur(text, who, reveal, level);
    }
  } catch {
    showAll();
    await wait(instant ? 30 : 900);
  }
  showAll();
  c.heardEnd = performance.now(); // the silence before your answer is counted from here
}

/** No key and no recording: a soft hum keeps time with the words. */
async function murmur(text, who, reveal, level) {
  const pitch = ({
      cold: 150,
      wedding: 165,
      trip: 235,
      rain: 220,
      diwali: 205,
      latework: 215,
      tomorrow: 135,
    })[who] || 175;
  const seconds = sound.murmur(text, pitch) || text.length / 26;
  const beat = setInterval(() => level(0.3 + Math.random() * 0.6), 90);
  reveal(seconds);
  await wait(instant ? 30 : seconds * 1000 + 150);
  clearInterval(beat);
  level(0);
}

// The sample's lines can be recorded once with Bulbul (npm run record) and shipped with the app, so they cost nothing to replay.
let shelf;

async function recorded(who, slot, text) {
  shelf ??= fetch('/voice/manifest.json').then((r) => r.ok ? r.json() : {}).catch(() => ({}));
  const name = `${L().file}/${who}-${slot}`;
  if ((await shelf)[name] !== text) return null; // a changed line must not play the old recording
  const r = await fetch(`/voice/${name}.mp3`);
  return r.ok ? r.arrayBuffer() : null;
}

// ---------- you answer ----------
function yourTurn(hint = t('yourTurn')) {
  const c = S.call;
  const list = isDay(c) ? L().quick.rounds[c.round] : L().tomorrow.quick;
  $('turn').hidden = false;
  $('turnHint').textContent = hint;
  $('holdReply').hidden = !(S.can.live && micAllowed());
  $('typed').hidden = !S.can.live && !readable(L().code);
  $('reply').value = '';
  $('quick').setAttribute('aria-label', t('quick'));
  $('quick').replaceChildren(
    ...list.map((text, i) => {
      const b = el('button', { type: 'button', textContent: text });
      b.addEventListener('click', () => reply({ text, firm: i < 2 }));
      return b;
    }),
  );
  if (!narrow()) focusOn($('holdReply').hidden ? $('quick').firstChild : $('holdReply'));
}

export async function reply({ text, clip, firm }) {
  const c = S.call;
  if (!c || $('turn').hidden) return;
  const last = c.round === (isDay(c) ? 2 : 1);
  const waited = clip
    ? Math.max(0, clip.voiceAt - c.heardEnd)
    : 0; // timed on this phone, so the network does not count
  $('turn').hidden = $('measure').hidden = true;
  if (text) {
    $('said').textContent = text;
    $('said').hidden = false;
  }
  $('line').textContent = t('thinking', { who: short(callerOf(c)).replace(/^y/, 'Y') });

  let r;
  try {
    r = S.can.live ? await judged(c, { text, clip, waited, last }) : await ruled(c, text, firm);
  } catch (e) {
    if (S.call !== c) return;
    $('line').textContent = c.turns.at(-1)?.text || '';
    return yourTurn(sayError(e));
  }
  if (S.call !== c) return;
  if (r.crisis) return crisis();
  await respond(c, r, { clip, waited, last });
}

const judged = (c, { text, clip, waited, last }) => post('duel', {
    lang: spoken(),
    resolution: S.resolution,
    day: c.day,
    part: c.part,
    history: c.turns,
    strengths: c.strength,
    text,
    audio: clip ? base64(clip.wav) : undefined,
    waited,
    last,
  }, { timeout: 45_000 });

/** No key: ready-made answers have known strengths, and typed ones are read with simple word rules. */
async function ruled(c, text, firm) {
  await wait(instant ? 0 : 420);
  const known = firm === undefined
    ? judgeByRules(text, c.part)
    : { holds: firm ? 0.95 : 0.08, concrete: firm ? 0.8 : 0 };
  return { reply: text, ums: 0, strength: grip(known) };
}

async function respond(c, r, { clip, waited, last }) {
  const firm = r.strength >= 0.5;
  c.strength.push(r.strength);
  c.said.push({ text: r.reply, strength: r.strength });
  c.turns.push({ who: 'you', text: r.reply });
  $('said').textContent = r.reply;
  $('measure').textContent = [
    t(firm ? 'holding' : 'fraying'),
    clip && t('waited', { s: (waited / 1000).toFixed(1) }),
    clip && r.ums > 0 && t('ums', { n: r.ums }),
  ].filter(Boolean).join(' ');
  $('said').hidden = $('measure').hidden = false;
  sky.pull(r.strength);

  const over = last || !isDay(c) && firm;
  const won = over && outcome(c.strength, c.part) >= 0.5;
  const slot = over
    ? (won ? 'win' : 'lose')
    : isDay(c) && c.round === 1
    ? firm ? 'lastFirm' : 'lastWeak'
    : firm
    ? 'firm'
    : 'weak';
  const line = r.line || linesOf(c)[slot] || L().days[c.day.id]?.[slot] || L().tomorrow[slot];
  c.round++;
  c.turns.push({ who: 'caller', text: line });
  await speak(line, slot, r.audio);
  if (S.call !== c) return;
  if (over) {
    finish(won);
  } else {
    yourTurn();
  }
}

// ---------- the string is cut ----------
function shout() {
  const e = $('shout');
  e.textContent = t('shout');
  e.hidden = true;
  void e.offsetWidth;
  e.hidden = false;
  setTimeout(() => {
    e.hidden = true;
  }, 2100);
}

function finish(won) {
  const c = S.call, who = short(callerOf(c));
  sky.cutString(won);
  if (won) {
    sound.win();
    shout();
  } else {
    sound.lose();
  }
  if (isDay(c)) {
    c.held = won ? c.said : [];
  } else {
    c.back = won ? c.said : [];
  }

  const button = (className, text, go) => {
    const b = el('button', { type: 'button', className, textContent: text });
    b.addEventListener('click', go);
    return b;
  };

  const next = isDay(c)
    ? button('btn main', t('goOn'), () => ring(c.day, 'tomorrow'))
    : button('btn main', c.then?.label || t('seePlan'), c.then?.go || plan);
  const row = el('div', { className: 'row wrap' }, next);
  if (!won) row.append(button('link', t('again'), () => ring(c.day, c.part, c.then)));
  if (isDay(c) && S.can.call && micAllowed()) {
    row.append(button('link', t('liveAsk'), goLive));
  }
  const loser = who.replace(/^your/, 'Your');
  $('after').replaceChildren(
    el('p', { textContent: t(won ? 'wonLine' : 'lostLine', { who: won ? who : loser }) }),
    row,
  );
  $('after').hidden = false;
  focusOn(next);
}

// ---------- the hard version: a live call with no turns ----------
let hangUp = () => {};
export const endLive = () => hangUp();

async function goLive() {
  const run = newRun(), c = S.call, talk = $('liveTalk');
  c.id = run;
  $('talk').hidden = true;
  $('liveBox').hidden = false;
  $('liveState').textContent = t('liveWait');
  talk.replaceChildren();
  sky.fight({ hour: hourOf(c.day), who: c.day.id });
  focusOn($('hangUp'));

  let turns = [];
  try {
    turns = await liveCall({
      lang: spoken(),
      day: c.day,
      resolution: S.resolution,
      onOpen: () => {
        $('liveState').textContent = t('liveOn');
      },
      onLevel: (v) => sky.level('them', v),
      onLine(turn) {
        if (!current(run)) return;
        talk.append(el('li', { className: turn.who, textContent: turn.text }));
        while (talk.children.length > 5) talk.firstChild.remove();
        if (turn.who === 'you') sky.level('me', 0.8);
        setTimeout(() => sky.level('me', 0), 400);
      },
      onHangUp: (stop) => {
        hangUp = stop;
      },
    });
  } catch (e) {
    if (!current(run)) return;
    $('liveBox').hidden = true;
    $('talk').hidden = false;
    $('after').querySelector('p').textContent = e.name === 'NotAllowedError'
      ? t('noMic')
      : t('liveFail');
    return;
  }
  if (!current(run)) return;
  if (!turns.some((x) => x.who === 'you')) {
    $('liveBox').hidden = true;
    $('talk').hidden = false;
    $('after').querySelector('p').textContent = t('liveQuiet');
    return;
  }
  $('liveState').textContent = t('thinking', { who: short(c.day.caller).replace(/^y/, 'Y') });
  const v = await post('verdict', { resolution: S.resolution, day: c.day, turns }).catch(() => null);
  if (!current(run)) return;
  if (v?.crisis) return crisis();
  $('liveBox').hidden = true;
  $('talk').hidden = false;
  if (!v) {
    $('after').querySelector('p').textContent = t('liveFail');
    return;
  }
  const mine = turns.filter((x) => x.who === 'you');
  $('line').textContent = turns.findLast((x) => x.who === 'caller')?.text || '';
  $('said').textContent = mine.at(-1)?.text || '';
  $('measure').textContent = t(v.strength >= 0.5 ? 'holding' : 'fraying');
  c.said = mine.map((x) => ({ text: x.text, strength: v.strength }));
  finish(v.strength >= 0.5);
}

export const replyHeard = {
  onDone: (clip) => reply({ clip }),
  onFail: (text) => {
    $('turnHint').textContent = text;
  },
};
