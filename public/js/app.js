// Starts the app and connects every button to its page.
import { $, S, el, show, sky } from './core.js';
import { L, LANGS, lettersReady, loadLang, t } from './i18n.js';
import { abilities } from './api.js';
import { fromLink } from './firki.js';
import { holdButton } from './hold.js';
import { sound } from './sound.js';
import { applyText, muteLabel } from './text.js';
import { arrive, ask, begin, readEvidence, sample, storyHeard } from './pages/arrive.js';
import { reasons, result, run, skip } from './pages/year.js';
import { answer, decline, endLive, reply, replyHeard, ring } from './pages/phone.js';
import { final, plan, refly, saveCalendar, saveCard, toggleVoice, voiceHeard } from './pages/plan.js';
import { copyLink, friend, friendAgain, friendDates, readIn, sendWhatsApp } from './pages/friend.js';
import {
  forgetAll,
  kept,
  leavePreview,
  missed,
  practise,
  previewAfter,
  previewing,
  restore,
} from './pages/kept.js';
import { checkWind, flyWind, wind } from './pages/wind.js';

const clicks = {
  home: arrive,
  howBtn: () => $('how').showModal(),
  mute() {
    sound.mute(!sound.muted);
    muteLabel();
  },
  // your story
  mine: ask,
  sample,
  askBack: arrive,
  flyMine: () => begin({ text: $('story').value.trim() }),
  // the year
  skip,
  toReasons: reasons,
  toFinal: final,
  reasonsDone: final,
  // the phone
  answer,
  decline,
  hangUp: endLive,
  // the plan
  refly,
  ownVoice: toggleVoice,
  calendar: saveCalendar,
  card: saveCard,
  whatsapp: sendWhatsApp,
  copy: copyLink,
  toWind: wind,
  seeAfter: previewAfter,
  restart: arrive,
  forgetNow: forgetAll,
  // coming back
  keptCall: practise,
  missed,
  keptYear: () => previewing() ? leavePreview() : result(),
  keptForget: forgetAll,
  // the friend who holds your string
  friendDates,
  friendOwn() {
    history.replaceState(null, '', '/');
    arrive();
  },
  // the wind
  flyWind,
  windBack: final,
};
for (const [id, go] of Object.entries(clicks)) $(id).addEventListener('click', () => go());

$('typed').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const text = $('reply').value.trim();
  if (text) reply({ text });
});
$('askWind').addEventListener('submit', (ev) => {
  ev.preventDefault();
  checkWind();
});
$('evidence').addEventListener('change', (ev) =>
  ev.target.files[0] && readEvidence(ev.target.files[0]));
$('readLang').addEventListener('change', (ev) => readIn(ev.target.value));

holdButton('holdStory', storyHeard);
holdButton('holdReply', replyHeard);
holdButton('holdVoice', voiceHeard);

/** Two pages are measured, so that the kites keep clear of the words. Measure again when the words change size. */
const settle = () => ({ arrive, reasons })[S.stage]?.();
let resized;
addEventListener('resize', () => {
  clearTimeout(resized);
  resized = setTimeout(settle, 220);
});

$('lang').addEventListener('change', async (ev) => {
  await loadLang(ev.target.value);
  applyText();
  if (S.sample) Object.assign(S, { resolution: t('sampleGoal'), story: t('sampleStory') });
  ({ arrive, ask, result, reasons, plan, final, kept, wind, friend: friendAgain })[S.stage]?.();
  lettersReady().then(settle);
});

// A friend's link opened in a tab that already has the app only changes the part after the #, so the page does not reload.
addEventListener('hashchange', async () => {
  const invited = await fromLink(location.hash);
  if (invited) friend(invited);
});

function firstLang(asked) {
  let saved = null;
  try {
    saved = localStorage.getItem('hp-lang');
  } catch {
    /* private window */
  }
  const wanted = asked.get('lang') || saved;
  const own = LANGS.find((l) => navigator.language?.toLowerCase().startsWith(l.file));
  return wanted || own?.code || 'en-IN';
}

async function start() {
  const asked = new URLSearchParams(location.search);
  const invited = await fromLink(location.hash);
  [S.can] = await Promise.all([abilities(), loadLang(firstLang(asked))]);
  $('lang').replaceChildren(...LANGS.map((l) => el('option', { value: l.code, textContent: l.name })));
  $('lang').value = L().code;
  applyText();
  $('demo').hidden = S.can.live;

  // The number the kites spell is measured from the font, so it has to be here before it is needed.
  for (const weight of [200, 400, 600, 800]) {
    document.fonts.load(`${weight} 60px "Anek Latin"`, '0123456789').catch(() => {});
  }
  Promise.all([document.fonts.ready, lettersReady()]).then(settle);

  const from = Number(asked.get('kites'));
  if (Number.isInteger(from) && from > 0 && from <= 1000) {
    $('greeting').textContent = t('friend', { n: from });
    $('greeting').hidden = false;
  }
  window.__hp = { S, sky, run, ring, show }; // for tests

  if (invited) return friend(invited);
  if (await restore()) return kept();
  arrive();
}

start();
