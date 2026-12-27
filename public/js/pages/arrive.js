// The first screen, and telling it your story by voice, by typing, or with a photo of last year's records.
import {
  $,
  S,
  busy,
  current,
  focusOn,
  makeRoom,
  narrow,
  newRun,
  sayError,
  show,
  sky,
} from '../core.js';
import { L, LANGS, loadLang, monthName, t } from '../i18n.js';
import { post } from '../api.js';
import { base64, micAllowed } from '../mic.js';
import { sound } from '../sound.js';
import { SAMPLE } from '../sample.js';
import { daysFromStory, readable } from '../offline.js';
import { seedFrom } from '../sim.js';
import { applyText } from '../text.js';
import { run } from './year.js';

const fresh = () => Object.assign(S, {
  plans: {},
  first: null,
  prev: null,
  now: null,
  misses: 0,
  call: null,
  why: '',
});

export function arrive() {
  newRun();
  sound.quiet();
  fresh();
  show('arrive');
  const words = $('arrive').querySelector('.words');
  const go = $('arrive').querySelector('.go');
  makeRoom(true, words, ...narrow() ? [] : [go]);
}

const note = (text, bad = true) => {
  $('askNote').textContent = text;
  $('askNote').classList.toggle('bad', bad);
};

export function ask() {
  sound.wake();
  show('ask');
  note(S.can.live ? '' : t(readable(L().code) ? 'micOff' : 'typeOff'), false);
  $('holdStory').hidden = !(S.can.live && micAllowed());
  $('evidenceBox').hidden = !S.can.live;
  makeRoom(true, $('ask'));
  if (!narrow()) focusOn($('story'));
}

/** From what they said to a year they can fly. With a key: Dictate or 105B, then 105B and Prism. Without: word rules. */
export async function begin({ text = '', audio } = {}) {
  const mine = newRun();
  fresh();
  Object.assign(S, { sample: false, story: text });

  if (!S.can.live) {
    if (text.trim().length < 12) return note(t('tooShort'));
    S.days = daysFromStory(text, S.record).days;
    S.resolution = text.split(/[.\n।]/)[0].trim().slice(0, 70);
    S.speak = L().code;
    S.seed = seedFrom(text);
    return run();
  }

  show('waiting');
  sky.hover(null, true);
  busy(t('writing'));
  try {
    const story = await post('story', { text, audio, lang: L().code });
    if (!current(mine)) return;
    if (story.crisis) return crisis();
    if (story.lang !== L().code && LANGS.some((l) => l.code === story.lang)) {
      await loadLang(story.lang);
      $('lang').value = story.lang;
      applyText();
      busy(t('writing'));
    }
    if (S.record && !story.facts.quitMonth) story.facts.quitMonth = S.record;
    const later = setTimeout(() => busy(t('odds')), 4200);
    const year = await post('year', story).finally(() => clearTimeout(later));
    if (!current(mine)) return;
    Object.assign(S, {
      speak: story.lang,
      story: story.words,
      days: year.days,
      resolution: story.facts.resolution,
      life: story.facts.life,
      seed: seedFrom(story.words),
    });
    run();
  } catch (e) {
    if (!current(mine)) return;
    ask();
    $('story').value = S.story;
    note(sayError(e));
  }
}

export function sample() {
  newRun();
  sound.wake();
  fresh();
  Object.assign(S, {
    sample: true,
    days: SAMPLE.days,
    seed: SAMPLE.seed,
    resolution: t('sampleGoal'),
    story: t('sampleStory'),
  });
  run();
}

/** If someone sounds like they are in danger, the game stops and a free helpline takes its place. */
export function crisis() {
  newRun();
  sound.quiet();
  show('waiting');
  sky.hover(null, true);
  busy(t('crisis'));
}

/** Document AI reads the page. We keep one thing from it: the month the entries stop. */
export async function readEvidence(file) {
  const say = $('evidenceText');
  say.textContent = t('evidenceRead');
  try {
    const { data, type } = file.type.startsWith('image/')
      ? { data: await shrink(file), type: 'image/jpeg' }
      : { data: file, type: file.type };
    const bytes = new Uint8Array(await data.arrayBuffer());
    const r = await post('evidence', { file: base64(bytes), type, lang: L().code });
    S.record = r.quitMonth;
    if (r.resolutions.length && !$('story').value) $('story').value = r.resolutions[0];
    say.textContent = r.quitMonth
      ? t('evidenceMonth', { month: monthName(r.quitMonth) })
      : t('evidenceNone');
  } catch (e) {
    say.textContent = sayError(e);
  }
}

/** Phone photos are several megabytes. 1,800 pixels is plenty to read a page. */
async function shrink(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1800 / Math.max(img.width, img.height));
  const v = document.createElement('canvas');
  v.width = img.width * k;
  v.height = img.height * k;
  v.getContext('2d').drawImage(img, 0, 0, v.width, v.height);
  return new Promise((done) => v.toBlob(done, 'image/jpeg', 0.85));
}

export const storyHeard = {
  onStart: () => note('', false),
  onDone: (clip) => begin({ audio: base64(clip.wav) }),
  onFail: (text) => note(text),
};
