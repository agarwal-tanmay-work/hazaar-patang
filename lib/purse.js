// What the app has spent today, and when to stop.
// Vercel may run several copies of the server and restart any of them, so memory alone would forget. There, all copies
// share one total in Vercel's runtime cache. Anywhere else, and if that cache is ever away, plain memory does the job.
const vercel = () => globalThis[Symbol.for('@vercel/request-context')]?.get?.()?.cache;
const purse = { day: '', spent: 0, untold: 0 }; // untold: spent here, not yet in the shared total
let writing = Promise.resolve();

const today = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(
  0,
  10,
); // the day turns at midnight in India
const name = () => `spent-${today()}`;
const limit = () => Number(process.env.DAILY_CREDITS || 40);

function turnPage() {
  if (purse.day !== today()) Object.assign(purse, { day: today(), spent: 0, untold: 0 });
}

/** Before a request: what have the other copies spent? */
export async function openPurse() {
  turnPage();
  const all = Number(await vercel()?.get(name()).catch(() => 0)) || 0;
  purse.spent = Math.max(purse.spent, all + purse.untold);
}

/** Today's estimate, in rupees, for anyone looking after this copy of the app. */
export async function spentToday() {
  await openPurse();
  return { spent: Number(purse.spent.toFixed(2)), limit: limit() };
}

/** Is there enough left today for this, with some to spare for everyone else? */
export function canSpend(credits, spare = 0) {
  turnPage();
  return purse.spent + credits + spare <= limit();
}

/** Takes an estimate before a call is made, so a burst cannot run past the limit. False when there is not enough left. */
export function take(credits, spare = 0) {
  if (!canSpend(credits, spare)) return false;
  purse.spent += credits;
  purse.untold += credits;
  return true;
}

/** After a request: tell the other copies. One at a time, so that two answers finishing together both count. */
export function closePurse() {
  writing = writing.then(async () => {
    const cache = vercel(), add = purse.untold;
    if (!cache || !add) return;
    purse.untold -= add;
    const all = (Number(await cache.get(name())) || 0) + add;
    await cache.set(name(), all, { ttl: 2 * 86400 });
    purse.spent = Math.max(purse.spent, all + purse.untold);
  }).catch(() => {});
  return writing;
}
