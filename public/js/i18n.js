// The language pack in use. Every word on the page, and every line the sample's callers say, comes from /lang.
let pack = null;

/** file is also the html lang code. font is the member of the Anek family that draws this script. */
export const LANGS = [
  { code: 'en-IN', name: 'English', file: 'en' },
  { code: 'hi-IN', name: 'हिन्दी', file: 'hi' },
  { code: 'mr-IN', name: 'मराठी', file: 'mr' },
  { code: 'gu-IN', name: 'ગુજરાતી', file: 'gu', font: 'Anek Gujarati' },
  { code: 'bn-IN', name: 'বাংলা', file: 'bn', font: 'Anek Bangla' },
  { code: 'ta-IN', name: 'தமிழ்', file: 'ta', font: 'Anek Tamil' },
  { code: 'te-IN', name: 'తెలుగు', file: 'te', font: 'Anek Telugu' },
  { code: 'kn-IN', name: 'ಕನ್ನಡ', file: 'kn', font: 'Anek Kannada' },
  { code: 'ml-IN', name: 'മലയാളം', file: 'ml', font: 'Anek Malayalam' },
  { code: 'pa-IN', name: 'ਪੰਜਾਬੀ', file: 'pa', font: 'Anek Gurmukhi' },
  { code: 'od-IN', locale: 'or-IN', name: 'ଓଡ଼ିଆ', file: 'or', font: 'Anek Odia' },
];

/** A friend can also read the plan in these. The app is not written in them, so Sarvam Translate does the whole page. */
export const ALSO_READ = [
  { code: 'ur-IN', name: 'اردو' },
  { code: 'as-IN', name: 'অসমীয়া' },
  { code: 'ne-IN', name: 'नेपाली' },
  { code: 'kok-IN', name: 'कोंकणी' },
  { code: 'mai-IN', name: 'मैथिली' },
  { code: 'sd-IN', name: 'سنڌي' },
  { code: 'ks-IN', name: 'کٲشُر' },
  { code: 'doi-IN', name: 'डोगरी' },
  { code: 'brx-IN', name: 'बड़ो' },
  { code: 'sa-IN', name: 'संस्कृतम्' },
];

export async function loadLang(code) {
  const l = LANGS.find((x) => x.code === code) || LANGS[0];
  const r = await fetch(`/lang/${l.file}.json`);
  if (!r.ok) throw new Error('language file missing');
  pack = { ...await r.json(), code: l.code, file: l.file, locale: `${l.locale || l.code}-u-nu-latn` };
  letters = l.font ? loadFont(l.font, pack.ui.lead) : Promise.resolve();
  document.documentElement.lang = l.file;
  document.documentElement.dataset.lang = l.file;
  document.documentElement.style.setProperty('--script', l.font ? `"${l.font}"` : '');
  try {
    localStorage.setItem('hp-lang', l.code);
  } catch {
    /* private window */
  }
  return pack;
}

const fonts = new Map();
let letters = Promise.resolve();
/** Settles once this language's own letters can be drawn, because only then do the words have their real size. */
export const lettersReady = () => letters;

function loadFont(name, sample) {
  if (!fonts.has(name)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href =
      `https://fonts.googleapis.com/css2?family=${name.replaceAll(' ', '+')}:wdth,wght@75..125,100..800&display=swap`;
    const listed = new Promise((done) => {
      link.onload = link.onerror = done;
    });
    const drawn = () => Promise.all(
      [400, 700].map((w) => document.fonts.load(`${w} 20px "${name}"`, sample)),
    );
    fonts.set(name, listed.then(drawn).catch(() => {}));
    document.head.append(link);
  }
  return fonts.get(name);
}

export const L = () => pack;

export function t(key, vars = {}) {
  const text = pack.ui[key] ?? key;
  return String(text).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
}

export const num = (n) => new Intl.NumberFormat(pack.locale).format(n);

// Chrome cannot write dates in Punjabi or Odia, so those two language files bring their own names in "dates".
export function dateText(day, how = { weekday: 'long', day: 'numeric', month: 'long' }) {
  const date = new Date(Date.UTC(2027, 0, 1 + day));
  const own = pack.dates;
  if (!own) {
    return new Intl.DateTimeFormat(pack.locale, { ...how, timeZone: 'UTC' }).format(date);
  }
  const month = (how.month === 'short' ? pack.ui.months : own.months)[date.getUTCMonth()];
  const text = `${date.getUTCDate()} ${month}`;
  return how.weekday ? `${own.weekdays[date.getUTCDay()]}, ${text}` : text;
}

/** month: 1 to 12. */
export const monthName = (month) =>
  pack.dates?.months[month - 1] ??
    new Intl.DateTimeFormat(pack.locale, { month: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2027, month - 1, 15)),
    );

export function inDays(n) {
  const own = pack.dates;
  if (!own) {
    return new Intl.RelativeTimeFormat(pack.locale, { numeric: 'auto' }).format(n, 'day');
  }
  return n === 0
    ? own.today
    : n === 1
    ? own.tomorrow
    : own.inDays.replace('{n}', n);
}
