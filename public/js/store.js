// Your year stays on this phone, so you can come back to it in January. It is never sent anywhere from here.
import { S } from './core.js';
import { L } from './i18n.js';

const KEY = 'hazaar-patang-2027';

export function keep() {
  if (S.sample || !S.now) return;
  const { speak, resolution, story, days, seed, plans, misses } = S;
  const year = {
    v: 1,
    lang: L().code,
    speak,
    resolution,
    story,
    days,
    seed,
    plans,
    misses,
    first: S.first.left,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(year));
  } catch {
    /* private window: the year simply is not kept */
  }
}

export function kept() {
  try {
    const y = JSON.parse(localStorage.getItem(KEY));
    return y?.v === 1 && Array.isArray(y.days) && y.days.length ? y : null;
  } catch {
    return null;
  }
}

export function forget() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing was kept */
  }
}
