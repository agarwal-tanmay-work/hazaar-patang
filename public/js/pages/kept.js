// Coming back in January. Your year is still on this phone, with the next hard day and the days you missed.
import { $, S, el, newRun, numberBox, planned, show, sky, words } from '../core.js';
import { L, dateText, inDays, loadLang, t } from '../i18n.js';
import { fly } from '../sim.js';
import { sound } from '../sound.js';
import { today } from '../days2027.js';
import { forget, keep, kept as saved } from '../store.js';
import { applyText } from '../text.js';
import { arrive } from './arrive.js';
import { final } from './plan.js';
import { ring } from './phone.js';

let pretend = null; // the date a preview is showing

const now = () => pretend ?? today();
const nextHard = () => S.days.find((d) => d.day >= now());

/** Puts a saved year back into this visit. The same days, seed and plans always give the same sky. */
export async function restore() {
  const y = saved();
  if (!y) return false;
  if (y.lang !== L().code) {
    await loadLang(y.lang);
    $('lang').value = L().code;
    applyText();
  }
  Object.assign(S, {
    sample: false,
    speak: y.speak,
    resolution: y.resolution,
    story: y.story,
    days: y.days,
    seed: y.seed,
    plans: y.plans || {},
    misses: y.misses || 0,
  });
  S.now = fly(planned(), { seed: S.seed });
  S.first = { left: y.first };
  return true;
}

export function kept({ cameBack = false } = {}) {
  newRun();
  sound.quiet();
  show('kept');
  sky.hover(null);
  sky.spell(S.now.left, numberBox, { moon: false, fates: S.now.fates });
  const day = now(), next = nextHard();

  $('preview').hidden = pretend === null;
  $('preview').textContent = pretend === null ? '' : t('preview', { date: dateText(pretend) });
  $('keptTitle').textContent = t(cameBack ? 'keptBack' : 'keptTitle');
  $('keptLine').textContent = [
    t('keptLine', { left: S.now.left, resolution: S.resolution }),
    day < 0 && t('keptSoon', { in: inDays(-day) }),
  ].filter(Boolean).join(' ');

  $('keptNext').hidden = !next;
  if (next) {
    const d = words(next), plan = S.plans[next.id];
    $('keptNext').replaceChildren(
      el('b', { textContent: d.title }),
      el('small', { textContent: `${dateText(next.day)}, ${inDays(next.day - day)}` }),
      el('p', { textContent: plan?.hold || plan?.back || t('keptNoPlan') }),
    );
  }
  $('keptCall').hidden = !next;
  $('missed').hidden = day < 0;
  $('keptMisses').hidden = day < 0;
  const usual = Math.round(S.now.missesPerSurvivor);
  $('keptMisses').textContent = t(S.misses ? 'keptMisses' : 'keptNone', { n: S.misses, m: usual });
}

export const practise = () => ring(nextHard());

/** A real missed day. Tomorrow phones, and you answer with whatever you will do today. */
export function missed() {
  S.misses++;
  if (pretend === null) keep();
  const yesterday = Math.max(0, now() - 1);
  ring({
      id: 'missed',
      day: yesterday,
      title: t('missedTitle'),
      scene: '',
      caller: L().tomorrow.caller,
      open: L().tomorrow.open,
    }, 'tomorrow', { label: t('keptGo'), go: () => kept({ cameBack: true }) });
}

export function forgetAll() {
  pretend = null;
  forget();
  arrive();
}

/** From the last page: what this looks like the morning after a planned day. Nothing here is saved. */
export function previewAfter() {
  const first = S.days.find((d) => S.plans[d.id]) || S.days[0];
  pretend = first.day + 1;
  S.misses = 0;
  kept();
}

export function leavePreview() {
  pretend = null;
  S.misses = 0;
  final();
}

export const previewing = () => pretend !== null;
