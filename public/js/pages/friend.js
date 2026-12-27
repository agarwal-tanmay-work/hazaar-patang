// Kites need two people. This page is for the second one: the friend who holds the spool.
import { $, S, download, el, newRun, planList, sayError, short, show, sky, tip } from '../core.js';
import { ALSO_READ, L, LANGS, dateText, loadLang, t } from '../i18n.js';
import { post } from '../api.js';
import { friendCalendar } from '../calendar.js';
import { toLink } from '../firki.js';
import { sound } from '../sound.js';
import { applyText } from '../text.js';

const friendLink = () => toLink({
    name: $('myName').value.trim(),
    resolution: S.resolution,
    lang: L().code,
    plans: planList(),
  }, location.origin);

const message = async () => `${t('friendMessage')} ${await friendLink()}`;

/** Opens WhatsApp with the message written. You choose who gets it, and you press send. */
export async function sendWhatsApp() {
  const page = window.open('about:blank', '_blank');
  const url = `https://wa.me/?text=${encodeURIComponent(await message())}`;
  if (page) {
    page.opener = null;
    page.location.replace(url);
  } else {
    location.href = url;
  }
}

export async function copyLink() {
  try {
    await navigator.clipboard.writeText(await message());
    tip(t('copied'));
  } catch {
    tip(t('failed'));
  }
}

// ---------- what the friend sees ----------
let shown = null; // { data, resolution, plans }

export function friend(data) {
  newRun();
  sound.quiet();
  show('friend');
  shown = { data, plans: data.plans, resolution: data.resolution };
  sky.hover(null);
  $('readIn').hidden = !S.can.live;
  $('readLang').replaceChildren(
    ...[...LANGS, ...ALSO_READ].map((l) => el('option', { value: l.code, textContent: l.name })),
  );
  $('readLang').value = data.lang;
  draw(sentences());
}

/** Everything the page says, in the language the app is in. */
function sentences() {
  const { data, plans, resolution } = shown;
  const name = data.name || t('friendSomeone');
  return {
    title: t('friendTitle', { name }),
    line: t('friendLine', { resolution }),
    ask: t('friendAsk', { name }),
    days: plans.map((p) => ({
      title: p.title,
      when: dateText(p.day),
      hold: p.hold && t('friendHold', { who: short(p.caller), hold: p.hold }),
      back: p.back && t('friendBack', { back: p.back }),
    })),
  };
}

/** The language at the top of the page was changed. */
export const friendAgain = () => draw(sentences());

function draw(page) {
  $('friendTitle').textContent = page.title;
  $('friendLine').textContent = page.line;
  $('friendAsk').textContent = page.ask;
  $('friendDays').replaceChildren(
    ...page.days.map((d) => el(
      'li',
      { dir: 'auto' },
      el('b', { textContent: d.title }),
      el('small', { textContent: d.when }),
      ...[d.hold, d.back].filter(Boolean).map((text) => el('p', { textContent: text })),
    )),
  );
}

const translate = async (texts, from, to) =>
  (await post('words', { texts, from, to }, { timeout: 40_000 })).texts;

/** The plan itself, in one of the app's own languages. */
async function planIn(to) {
  const { data } = shown;
  if (data.lang === to) return { resolution: data.resolution, plans: data.plans };
  const flat = data.plans.flatMap((p) => [p.title, p.caller, p.hold, p.back]);
  const [resolution, ...rest] = await translate([data.resolution, ...flat], data.lang, to);
  const plans = data.plans.map((p, i) => {
    const [title, caller, hold, back] = rest.slice(i * 4, i * 4 + 4);
    return { ...p, title, caller, hold, back };
  });
  return { resolution, plans };
}

/** The app's own languages: the page changes over, and Mayura turns the plan into everyday words. */
async function readHere(to) {
  Object.assign(shown, await planIn(to));
  if (to !== L().code) {
    await loadLang(to);
    $('lang').value = to;
    applyText();
  }
  draw(sentences());
}

/** Any other language: Sarvam Translate takes the finished page, sentence by sentence. */
async function readElsewhere(to) {
  Object.assign(shown, await planIn(L().code));
  const { title, line, ask, days } = sentences();
  const flat = [title, line, ask, ...days.flatMap((d) => [d.title, d.when, d.hold, d.back])];
  const [newTitle, newLine, newAsk, ...rest] = await translate(flat, L().code, to);
  draw({
    title: newTitle,
    line: newLine,
    ask: newAsk,
    days: days.map((_, i) => {
      const [name, when, hold, back] = rest.slice(i * 4, i * 4 + 4);
      return { title: name, when, hold, back };
    }),
  });
}

export async function readIn(to) {
  $('friendNote').textContent = '';
  try {
    await (LANGS.some((l) => l.code === to) ? readHere(to) : readElsewhere(to));
  } catch (e) {
    $('friendNote').textContent = sayError(e);
  }
}

export function friendDates() {
  const name = shown.data.name || t('friendSomeone');
  download('hazaar-patang-friend.ics', friendCalendar(shown.plans, name, t), 'text/calendar');
}
