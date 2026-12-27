// npm run calibrate: finds the numbers in public/js/sim.js, and shows how an average person compares with the study.
//   1. LINE is one smooth line through the five figures the study published.
//   2. FIT.ease is how readily people come back, chosen so that an average person stays close to those figures.
import { pathToFileURL } from 'node:url';
import { FIT, fly, LINE, oddsOn, STUDY, studyCurve } from '../public/js/sim.js';
import { averageDays } from '../public/js/days2027.js';

/** Least squares on log(-log(kept)) against log(time), which is a straight line for this kind of curve. */
export function fitLine(points = STUDY) {
  const x = points.map((p) => Math.log(p.day / 365));
  const y = points.map((p) => Math.log(-Math.log(p.kept)));
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  const mx = mean(x), my = mean(y);
  const shape =
    x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / x.reduce((s, v) => s + (v - mx) ** 2, 0);
  return { rate: Math.exp(my - shape * mx), shape };
}

/** The exact share still flying at the start of a day. The thousand kites are a sample of this. */
export const exactly = (days, day, fit = FIT) => days.filter((d) => d.day < day).reduce((share, d) => {
  const { hold, back } = oddsOn(d, fit);
  return share * (hold + (1 - hold) * back);
}, studyCurve(day) ** fit.ordinary);

// Four of the figures fall inside the year. The fifth goal is where the line stands on 31 December.
export const goals = [...STUDY.filter((p) => p.day < 365), { day: 365, kept: studyCurve(365) }];

export function fitEase(fit = FIT) {
  const days = averageDays();
  const off = (ease) => goals.reduce(
    (s, g) => s + (exactly(days, g.day, { ...fit, ease }) - g.kept) ** 2,
    0,
  );
  let best = 0;
  for (let ease = 0; ease <= 5; ease += 0.01) {
    if (off(ease) < off(best)) best = ease;
  }
  return best;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const { rate, shape } = fitLine();
  console.log(
    `line: rate ${rate.toFixed(3)}, shape ${shape.toFixed(3)}   in sim.js: ${LINE.rate}, ${LINE.shape}`,
  );
  console.log(`ease: ${fitEase().toFixed(2)}   in sim.js: ${FIT.ease}\n`);

  const pct = (x) => `${(100 * x).toFixed(0)}%`.padStart(6);
  const flights = Array.from({ length: 40 }, (_, s) => fly(averageDays(), { seed: s * 7919 + 1 }));
  const flying = (day) =>
    flights.reduce((sum, r) => sum + r.fates.filter((f) => f.cut === null || f.cut >= day).length, 0) /
      flights.length /
      1000;
  console.log('still going      study   line  exact  40 flights of 1,000');
  for (const [name, day] of [
    ['one week', 7],
    ['one month', 31],
    ['three months', 90],
    ['six months', 181],
    ['31 December', 365],
  ]) {
    const seen = STUDY.find((p) => p.day === day);
    console.log(
      name.padEnd(15),
      seen ? pct(seen.kept) : '     -',
      pct(studyCurve(day)),
      pct(exactly(averageDays(), day)),
      pct(flying(day)),
    );
  }
  const misses = flights.reduce((sum, r) => sum + r.missesPerSurvivor, 0) / flights.length;
  console.log(
    `\nA kite that lasts the year misses ${misses.toFixed(1)} risky days on the way and comes back from each.`,
  );
  console.log(
    'In the study, the people who made it slipped 14 times in two years on average. This was not fitted.',
  );
}
