// A thousand kites. Each is one version of your 2027.
//
// A kite is cut in one of two ways:
//   1. On a risky day you miss it, and then you never come back.
//   2. In some ordinary week it quietly stops.
// One missed day never cuts a kite by itself.
export const N = 1000;
export const DAYS = 365;

// Norcross and Vangarelli followed 200 people who made New Year's resolutions (docs/SOURCES.md).
// This is the share who were still keeping theirs when they were phoned.
export const STUDY = [
  { day: 7, kept: 0.77 },
  { day: 31, kept: 0.55 },
  { day: 90, kept: 0.43 },
  { day: 181, kept: 0.40 },
  { day: 730, kept: 0.19 },
];

// One smooth line through those five figures, fitted by scripts/calibrate.mjs.
export const LINE = { rate: 1.315, shape: 0.38 };
export const studyCurve = (day) => Math.exp(-LINE.rate * (day / DAYS) ** LINE.shape);

// "If this happens, I will do that" plans: d = .65 across 94 tests (Gollwitzer & Sheeran, 2006), as a shift in log-odds.
export const PLAN_SHIFT = 0.65 * Math.PI / Math.sqrt(3);

// ordinary: half of the usual quitting has no special day behind it, so no plan can save those kites. An assumption.
// early: coming back is hardest in January, before the habit has settled. An assumption.
// ease: how readily people come back. Fitted by scripts/calibrate.mjs, so that an average person follows the study.
export const FIT = { ordinary: 0.5, early: 3, ease: 1.74 };
// A new habit took 66 days to settle for the middle person in a study of 96 (Lally and others, 2010).
const SETTLE_DAYS = 66;

const logit = (p) => Math.log(p / (1 - p));
const unlogit = (x) => 1 / (1 + Math.exp(-x));
const clamp = (p) => Math.min(0.97, Math.max(0.03, p));
export const shift = (p, by) => clamp(unlogit(logit(clamp(p)) + by));

// The same kite always meets the same luck, so a second flight differs only because of your plan.
export function luck(seed, kite, slot) {
  let h = (seed | 0) ^ Math.imul(kite + 1, 0x9e3779b1) ^ Math.imul(slot + 1, 0x85ebca6b);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function seedFrom(text) {
  let h = 2166136261;
  for (const c of String(text)) {
    h ^= c.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h | 0;
}

/** The day an ordinary week quietly ends it, from one draw. Past the end of the year means that it never does. */
const quietDay = (u, share) => Math.floor(
  DAYS * (-Math.log(u) / (LINE.rate * share)) ** (1 / LINE.shape),
);

/** Odds for one day after any plan is applied. */
export function oddsOn(day, fit = FIT) {
  let hold = clamp(day.hold);
  let back = clamp(
    unlogit(logit(clamp(day.back)) + fit.ease - fit.early * Math.exp(-day.day / SETTLE_DAYS)),
  );
  if (day.plan?.hold) hold = shift(hold, PLAN_SHIFT);
  if (day.plan?.back) back = shift(back, PLAN_SHIFT);
  return { hold, back };
}

/**
 * Fly the kites through the year.
 * days: [{ id, slot, day, hold, back, plan?: { hold?: string, back?: string } }]
 */
export function fly(days, { seed = 2027, n = N, fit = FIT } = {}) {
  const list = [...days].sort((a, b) => a.day - b.day).map((d) => ({ ...d, ...oddsOn(d, fit) }));
  const fates = new Array(n);
  const causes = {};
  let left = 0, missesOfSurvivors = 0;

  for (let i = 0; i < n; i++) {
    const quiet = quietDay(luck(seed, i, 0), fit.ordinary);
    let cut = quiet < DAYS ? quiet : null;
    let why = cut === null ? null : 'ordinary';
    const missed = [];
    for (const d of list) {
      if (cut !== null && d.day >= cut) break;
      if (luck(seed, i, 100 + d.slot * 2) < d.hold) continue;
      if (luck(seed, i, 101 + d.slot * 2) < d.back) {
        missed.push(d.id);
        continue;
      }
      cut = d.day;
      why = d.id;
      break;
    }
    fates[i] = { cut, why, missed };
    if (cut === null) {
      left++;
      missesOfSurvivors += missed.length;
    } else {
      causes[why] = (causes[why] || 0) + 1;
    }
  }

  return {
    n,
    seed,
    left,
    fates,
    causes: Object.entries(causes)
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count),
    missesPerSurvivor: left ? missesOfSurvivors / left : 0,
  };
}

/** 0 for January to 11 for December. */
export const monthOf = (day) => new Date(Date.UTC(2027, 0, 1 + day)).getUTCMonth();
