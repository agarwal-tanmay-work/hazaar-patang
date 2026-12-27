// The risky days of 2027. Festival dates were checked against two calendars (see docs/SOURCES.md).
// hold: chance an average person still does it on that day.
// back: chance they start again within a few days if they miss it.
// Both are starting guesses. sim.js scales them so an average person matches a published study.
const YEAR_START = Date.UTC(2027, 0, 1);
export const dayOf = (month, date) => Math.round(
  (Date.UTC(2027, month - 1, date) - YEAR_START) / 864e5,
);
export const dateOf = (day) => new Date(YEAR_START + day * 864e5);

/** Days since 1 January 2027 on this person's own calendar. Negative while it is still 2026. ?on=2027-02-14 pretends. */
export function today(search = location.search, now = new Date()) {
  const on = /^\d{4}-\d{2}-\d{2}$/.exec(new URLSearchParams(search).get('on') || '')?.[0];
  const at = on
    ? Date.parse(`${on}T00:00:00Z`)
    : Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((at - YEAR_START) / 864e5);
}

export const LIBRARY = [
  { id: 'cold', day: dayOf(1, 8), hold: 0.72, back: 0.80, who: 'self' },
  { id: 'sankranti', day: dayOf(1, 15), hold: 0.55, back: 0.88, who: 'friend' },
  { id: 'latework', day: dayOf(1, 28), hold: 0.62, back: 0.78, who: 'boss' },
  { id: 'wedding', day: dayOf(2, 13), hold: 0.45, back: 0.74, who: 'cousin' },
  { id: 'yearend', day: dayOf(3, 18), hold: 0.58, back: 0.76, who: 'boss' },
  { id: 'holi', day: dayOf(3, 22), hold: 0.58, back: 0.86, who: 'friend' },
  { id: 'cricket', day: dayOf(4, 20), hold: 0.64, back: 0.82, who: 'friend' },
  { id: 'heat', day: dayOf(5, 12), hold: 0.62, back: 0.80, who: 'self' },
  { id: 'trip', day: dayOf(5, 29), hold: 0.40, back: 0.74, who: 'aunt' },
  { id: 'rain', day: dayOf(6, 24), hold: 0.52, back: 0.76, who: 'self' },
  { id: 'fever', day: dayOf(8, 9), hold: 0.25, back: 0.72, who: 'self' },
  { id: 'festive', day: dayOf(9, 4), hold: 0.58, back: 0.82, who: 'aunt' },
  { id: 'diwali', day: dayOf(10, 29), hold: 0.38, back: 0.74, who: 'aunt' },
  { id: 'wedding2', day: dayOf(11, 24), hold: 0.50, back: 0.78, who: 'cousin' },
  { id: 'parties', day: dayOf(12, 24), hold: 0.55, back: 0.82, who: 'friend' },
];

export const byId = Object.fromEntries(LIBRARY.map((d, i) => [d.id, { ...d, slot: i }]));

// The twelve days an average year is built from. Used to calibrate, and when we know nothing about you.
export const AVERAGE_IDS = [
  'cold', 'latework', 'wedding', 'yearend', 'holi', 'heat', 'trip', 'rain', 'fever', 'festive',
  'diwali', 'parties',
];
export const averageDays = () => AVERAGE_IDS.map((id) => ({ ...byId[id] }));
