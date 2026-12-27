// What every page shares: the sky, the state of this visit, and a few small helpers.
import { createSky } from './sky.js';
import { L, t } from './i18n.js';

export const $ = (id) => document.getElementById(id);
export const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};

const asked = new URLSearchParams(location.search);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const instant = calm || asked.has('quick'); // ?quick skips spoken pauses, for tests
export const narrow = () => innerWidth < 900;

/** One visit. Nothing in here leaves the page unless a call to the server needs it. */
export const S = {
  can: { live: false, wind: false, call: false }, // what this copy of the app is set up for
  stage: 'loading',
  run: 0, // goes up each time the person moves on, so a late answer can be dropped
  sample: false,
  speak: '', // the language they told their story in
  resolution: '',
  story: '',
  record: 0, // the month their old records go quiet
  days: [],
  seed: 2027,
  plans: {}, // day id: { hold, back }
  first: null, // the flight before any plan
  prev: null,
  now: null,
  misses: 0,
  call: null,
  why: '', // what changed before this flight: '', 'plan' or 'wind'
};

export const newRun = () => ++S.run;
export const current = (run) => run === S.run;
/** The language for voices and replies. The sample always speaks the language of the page. */
export const spoken = () => S.sample || !S.speak ? L().code : S.speak;

export const sky = createSky($('sky'), {
  still: calm,
  fullDetail: asked.has('quick'),
  onTap: (i, x, y) => document.dispatchEvent(new CustomEvent('kite', { detail: { i, x, y } })),
});

// ---------- focus: a ring for people on a keyboard, none for a tap ----------
let keyed = false;
addEventListener(
  'keydown',
  () => {
    keyed = true;
  },
  true,
);
addEventListener(
  'pointerdown',
  () => {
    keyed = false;
  },
  true,
);
export const focusOn = (e) => e?.focus({ preventScroll: true, focusVisible: keyed });

// ---------- pages ----------
export function show(name) {
  S.stage = name;
  document.body.dataset.stage = name;
  if (name !== 'flight') document.body.dataset.light = '0';
  for (const s of document.querySelectorAll('#main > section')) s.hidden = s.id !== name;
  $('tip').hidden = $('shout').hidden = true;
  busy('');
  // Keyboards and screen readers start each page at its heading. A page may then pick something better.
  const title = $(name).querySelector('h2');
  if (title) {
    title.tabIndex = -1;
    focusOn(title);
  }
}

export function busy(text) {
  $('busy').textContent = text;
  $('busy').hidden = !text;
}

export function box(...els) {
  const r = els.map((e) => e.getBoundingClientRect()).filter((b) => b.width);
  const x = Math.min(...r.map((b) => b.left));
  const y = Math.min(...r.map((b) => b.top));
  return {
    x,
    y,
    w: Math.max(...r.map((b) => b.right)) - x,
    h: Math.max(...r.map((b) => b.bottom)) - y,
  };
}

let opening = true, opened; // the page has only just loaded, and its letters may still be arriving

/** Once the page has been laid out, the kites move aside for these words. Only if the person is still on that page. */
export function makeRoom(eve, ...els) {
  const page = S.stage;
  requestAnimationFrame(() => {
    if (S.stage !== page) return;
    const words = box(...els);
    if (page !== 'arrive') return sky.hover(words, eve);
    // The opening words must be readable from the first moment, so the kites start out of their way. On a phone the
    // words fill the width, and the whole band they stand in is kept clear.
    const band = narrow() ? { x: -80, y: -80, w: sky.size.w + 160, h: words.y + words.h + 84, hard: true } : words;
    sky.hover(band, eve, opening);
    clearTimeout(opened);
    opened = setTimeout(() => {
      opening = false;
    }, 4000);
  });
}

/** Where the surviving kites write their number, so it never sits behind the words. */
export function numberBox() {
  const { w, h } = sky.size;
  const beside = ['final', 'kept'].includes(S.stage);
  if (h < 520 && w > h) return {
    x: w * 0.63,
    y: h * 0.16,
    w: w * 0.34,
    h: h * 0.44,
  }; // a phone on its side
  if (narrow()) {
    return beside
      ? { x: w * 0.18, y: 64, w: w * 0.64, h: h * 0.28 - 82 }
      : { x: w * 0.07, y: 74, w: w * 0.86, h: Math.min(h * 0.33, w * 0.62) };
  }
  return beside
    ? { x: w * 0.51, y: h * 0.14, w: w * 0.42, h: h * 0.4 }
    : { x: w * 0.2, y: h * 0.1, w: w * 0.6, h: h * 0.43 };
}

let tipTimer;

export function tip(text, x = innerWidth / 2, y = innerHeight / 2) {
  const e = $('tip');
  e.textContent = text;
  e.hidden = false;
  const r = e.getBoundingClientRect();
  e.style.left = `${Math.min(innerWidth - r.width - 12, Math.max(12, x - r.width / 2))}px`;
  e.style.top = `${y - r.height - 20 > 60 ? y - r.height - 20 : y + 24}px`;
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => {
    e.hidden = true;
  }, 5200);
}

// ---------- words ----------
/** A day with its words. Days written for you carry their own; library days take them from the language file. */
export const words = (d) => d.open ? d : { ...d, ...L().days[d.id] };
/** “Rohit, your cousin” is just Rohit once you are talking about him. */
export const short = (who) => who.split(',')[0].replace(/^Your /, 'your ');
export const planned = () => S.days.map((d) => S.plans[d.id] ? { ...d, plan: S.plans[d.id] } : d);
export const planList = () => S.days.filter((d) => S.plans[d.id]).map((d) => ({
  ...words(d),
  ...S.plans[d.id],
}));

export function sayError(e) {
  const own = ({
    offline: 'offline',
    too_short: 'tooShort',
    no_sound: 'noSound',
    no_city: 'noCity',
  })[e.code];
  return own ? t(own) : e.message || t('failed');
}

export function download(name, data, type) {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
  const a = el('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
