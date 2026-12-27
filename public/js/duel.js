// How firmly an answer holds the string, from 0 (cut) to 1 (tight). Used by the server, and by the page when there is no key.
const UMS =
  /(?<=^|[\s,.…।])(?:u+m+|u+h+|e+r+m*|h+m+|[अउ]+(?:म्)*म+|[अउ]+ं|अँ+|ह(?:म्)+म+)(?=$|[\s,.…।])/giu;
export const countUms = (text) => (String(text).match(UMS) || []).length;

/** waited is the silence before the answer, in milliseconds, measured on the phone so the network does not count. */
export function grip({ holds, concrete = 0, wavering = 0, waited = 0, ums = 0 }) {
  const slow = Math.min(0.18, Math.max(0, waited - 1500) / 20_000);
  const unsure = Math.min(0.12, ums * 0.04);
  return Math.min(1, Math.max(0, 0.78 * holds + 0.22 * concrete - 0.18 * wavering - slow - unsure));
}

const NO =
  /\b(no|nope|not today|can'?t|won'?t|going|leaving|i'?ll go|i am going|still|after)\b|नहीं|नही|जाना है|निकलना|जा रह|करूँगा|करूँगी|होगा|करना है|लौट/iu;
const YES =
  /\b(okay|ok|fine|just this once|sure|you'?re right|tomorrow|monday|next week|later|skip)\b|ठीक है|चलो|हाँ|कल से|सोमवार|बाद में|छोड़|रहने दो/iu;
// “Same time tomorrow too” keeps the habit, and “see you later” leaves the party. Neither one is putting it off.
const ALSO = /same time tomorrow|tomorrow (too|also|as well)|see you (later|after)|कल भी|बाद में मिल/iu;
const REAL =
  /\d|\b(ten|five|twenty|thirty|minutes?|am|pm|gate|shoes|walk|home|back by|early)\b|दस|पाँच|पांच|बीस|मिनट|बजे|गेट|जूते|जल्दी|वापस/iu;

/** Simple rules for when there is no key. The page says so. */
export function judgeByRules(text, part = 'day') {
  const also = ALSO.test(text);
  const no = also || NO.test(text);
  const yes = !also && YES.test(text);
  const real = also || REAL.test(text);
  let holds = no && !yes
    ? 0.9
    : no && yes
    ? 0.6
    : real && !yes
    ? 0.8
    : yes
    ? 0.1
    : 0.45;
  if (part === 'tomorrow' && /monday|next week|tomorrow|सोमवार|कल|पहली/iu.test(text)) {
    holds = 0.08;
  }
  return { holds, concrete: real ? 0.9 : 0.15, wavering: yes && !no ? 0.8 : 0.1 };
}

// The last thing you say counts the most. Tomorrow is beaten by a single firm answer.
const WEIGHT = [0.25, 0.3, 0.45];
/** How a whole call went, from the strength of each answer. The page and the server both ask this, so they always agree. */
export const outcome = (strengths, part = 'day') =>
  part === 'day'
    ? strengths.reduce((sum, s, i) => sum + s * (WEIGHT[i] ?? 0), 0)
    : strengths.at(-1) ?? 0
;
