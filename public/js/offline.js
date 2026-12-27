// With no key we still read the story, with plain word rules instead of a model. The page says that this is what is happening.
import { averageDays, byId, dayOf } from './days2027.js';
import { shift } from './sim.js';

/** The word rules only know English and Hindi. Every other language needs the key. */
export const readable = (code) => ['en-IN', 'hi-IN'].includes(code);

const CLUES = [
  [/cousin|brother|sister|wedding|sangeet|shaadi|भाई|बहन|शादी|संगीत/iu, ['wedding', 'wedding2'], 1.1],
  [/friend|party|parties|weekend|drinks|दोस्त|यार|पार्टी/iu, ['holi', 'parties', 'sankranti'], 0.9],
  [
    /office|work|boss|meeting|deadline|client|exam|college|ऑफ़िस|ऑफिस|काम|बॉस|परीक्षा|कॉलेज/iu,
    ['latework', 'yearend'],
    1,
  ],
  [/cold|winter|quilt|blanket|sleep|snooze|wake|ठंड|सर्दी|रज़ाई|नींद|उठ/iu, ['cold'], 1],
  [/rain|monsoon|बारिश|बरसात/iu, ['rain'], 1],
  [/travel|trip|village|hometown|native|सफ़र|गाँव|घर जा/iu, ['trip'], 1],
  [/sweet|festival|diwali|guests|मिठाई|त्योहार|दिवाली|मेहमान/iu, ['festive', 'diwali'], 1],
  [/fever|sick|ill\b|injur|बुख़ार|बुखार|बीमार|चोट/iu, ['fever'], 0.9],
  [/cricket|match|ipl|netflix|series|क्रिकेट|मैच/iu, ['cricket'], 1],
];
const GONE =
  /whole week|never (go|went) back|gave up|give up|stopped|quit|one miss|streak|छूट|छोड़|पूरा हफ़्ता|बंद/iu;
const MONTHS = [
  /\bjan(uary)?\b|जनवरी/iu, /\bfeb(ruary)?\b|फ़रवरी|फरवरी/iu, /\bmarch\b|मार्च/iu, /\bapril\b|अप्रैल/iu,
  /\bmay\b(?! be)|मई/iu, /\bjune\b|जून/iu, /\bjuly\b|जुलाई/iu, /\baugust\b|अगस्त/iu,
  /\bsept(ember)?\b|सितंबर/iu, /\boct(ober)?\b|अक्टूबर/iu, /\bnov(ember)?\b|नवंबर/iu,
  /\bdec(ember)?\b|दिसंबर/iu,
];

export function daysFromStory(text, quitMonth = 0) {
  const days = Object.fromEntries(averageDays().map((d) => [d.id, d]));
  for (const [re, ids, by] of CLUES) {
    if (re.test(text)) {
      for (const id of ids) {
        days[id] ||= { ...byId[id] };
        days[id].hold = shift(days[id].hold, -by);
        days[id].back = shift(days[id].back, -by * 0.7);
      }
    }
  }
  const month = quitMonth || (GONE.test(text) ? MONTHS.findIndex((re) => re.test(text)) + 1 : 0);
  const list = Object.values(days).sort((a, b) => a.day - b.day);
  while (list.length > 13) {
    list.splice(
      list.findIndex((d) => d.id === 'heat' || d.id === 'festive') >= 0
        ? list.findIndex((d) => d.id === 'heat' || d.id === 'festive')
        : 1,
      1,
    );
  }
  for (const d of list) {
    if (GONE.test(text)) d.back = shift(d.back, -0.55);
    if (month && Math.abs(d.day - dayOf(month, 15)) < 32) {
      d.hold = shift(d.hold, -0.5);
      d.back = shift(d.back, -0.5);
    }
  }
  return { days: list, quitMonth: month };
}
