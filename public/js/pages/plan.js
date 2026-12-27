// Your own words become the string for that day. Then the whole year, tied up and ready to take with you.
import {
  $,
  S,
  current,
  download,
  el,
  makeRoom,
  newRun,
  numberBox,
  planList,
  sayError,
  short,
  show,
  sky,
  spoken,
} from '../core.js';
import { L, dateText, t } from '../i18n.js';
import { post } from '../api.js';
import { base64, micAllowed } from '../mic.js';
import { makeCalendar } from '../calendar.js';
import { makeCard } from '../card.js';
import { sound } from '../sound.js';
import { run } from './year.js';

const best = (said) => [...said].sort((a, b) => b.strength - a.strength)[0]?.text || '';

/** The plan is built from the answers that held. A "maybe later" from the first round has no place in it. */
const firmOnes = (said) => {
  const firm = said.filter((x) => x.strength >= 0.5);
  return (firm.length ? firm : said).map((x) => x.text);
};

/** If you held the string on the phone, your words are already in the box. If it was cut, the box is empty until you write it. */
export async function plan() {
  const { day, held, back } = S.call;
  const mine = newRun();
  show('plan');
  makeRoom(false, $('plan'));
  $('planDay').textContent = `${dateText(day.day)}. ${day.title}`;
  $('planHoldLabel').textContent = t('planHold', { who: short(day.caller) });
  const old = S.plans[day.id];
  $('planHold').value = best(held) || old?.hold || '';
  $('planBack').value = best(back) || old?.back || '';
  $('planHold').placeholder = L().quick.rounds[0][0];
  $('planBack').placeholder = L().tomorrow.quick[0];
  $('ownVoice').hidden = !(S.can.live && micAllowed());
  $('voiceBox').hidden = true;
  $('voiceNote').textContent = '';

  if (!S.can.live || !(held.length || back.length)) return;
  try {
    const p = await post('plan', {
      lang: spoken(),
      resolution: S.resolution,
      day,
      said: firmOnes(held),
      saidNextDay: firmOnes(back),
    });
    const typing = [$('planHold'), $('planBack')].includes(document.activeElement);
    if (!current(mine) || typing) return;
    if (held.length) $('planHold').value = p.hold;
    if (back.length) $('planBack').value = p.back;
  } catch {
    /* their own words are already there */
  }
}

export function refly() {
  const hold = $('planHold').value.trim(), back = $('planBack').value.trim();
  if (!hold && !back) return $('planHold').focus();
  S.plans[S.call.day.id] = { hold: hold || null, back: back || null };
  S.why = 'plan';
  run();
}

// ---------- everything you take home ----------
export function planItem(p) {
  const li = el(
    'li',
    {},
    el('b', { textContent: p.title }),
    el('small', { textContent: dateText(p.day) }),
  );
  if (p.hold) {
    li.append(el('p', { textContent: `${t('planHold', { who: short(p.caller) })}: ${p.hold}` }));
  }
  if (p.back) li.append(el('p', { textContent: `${t('planBack')}: ${p.back}` }));
  return li;
}

export function final() {
  newRun();
  show('final');
  sky.spell(S.now.left, numberBox, { moon: false });
  $('finalLine').textContent = t('startEnd', { a: S.first.left, b: S.now.left });
  $('plans').replaceChildren(...planList().map(planItem));
  $('toWind').hidden = !S.can.wind;
  $('keptNote').hidden = S.sample;
}

export const saveCalendar = () => download(
  'hazaar-patang-2027.ics',
  makeCalendar(planList(), t),
  'text/calendar',
);

/** On a phone this opens the share sheet. On a computer it saves the picture. */
export async function saveCard() {
  const { left } = S.now;
  const site = location.host.replace(/^www\./, '');
  $('card').disabled = true; // drawing takes a second on an older phone
  const blob = await makeCard({ left, resolution: S.sample ? '' : S.resolution, t, site }).finally(
    () => {
      $('card').disabled = false;
    },
  );
  const file = new File([blob], `hazaar-patang-${left}.png`, { type: 'image/png' });
  const text = `${t('shareText', { left })} ${location.origin}/?kites=${left}`;
  if (!navigator.canShare?.({ files: [file] }) || matchMedia('(pointer: fine)').matches) {
    return download(file.name, blob);
  }
  try {
    await navigator.share({ files: [file], text });
  } catch {
    /* they closed the share sheet */
  }
}

// ---------- a note in your own voice ----------
export const toggleVoice = () => {
  $('voiceBox').hidden = !$('voiceBox').hidden;
};

export const voiceHeard = {
  onStart: () => {
    $('voiceNote').textContent = '';
  },
  onFail: (text) => {
    $('voiceNote').textContent = text;
  },
  async onDone(clip) {
    const note = $('voiceNote');
    note.textContent = t('thinking', { who: L().tomorrow.caller });
    const text = t('ownVoiceText', {
      hold: $('planHold').value.trim(),
      back: $('planBack').value.trim(),
    });
    try {
      const { audio } = await post('note', {
        clip: base64(clip.wav),
        yes: true,
        // they pressed the button and read the sentence of consent aloud
        lang: spoken(),
        text: text.slice(0, 320),
      });
      const save = el('button', { type: 'button', className: 'link', textContent: t('ownVoiceSave') });
      const bytes = Uint8Array.from(atob(audio), (ch) => ch.charCodeAt(0));
      save.addEventListener('click', () => download('note-from-december.mp3', bytes, 'audio/mpeg'));
      note.replaceChildren(t('ownVoiceKept'), ' ', save);
      await sound.play(audio);
    } catch (e) {
      note.textContent = sayError(e);
    }
  },
};
