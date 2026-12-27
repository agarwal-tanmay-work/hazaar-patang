// The year flies, the survivors spell their number, and the fallen gather by what cut them.
import {
  $,
  S,
  box,
  el,
  focusOn,
  narrow,
  newRun,
  numberBox,
  planned,
  show,
  sky,
  spoken,
  tip,
  words,
} from '../core.js';
import { L, dateText, num, t } from '../i18n.js';
import { fly, monthOf } from '../sim.js';
import { sound } from '../sound.js';
import { post } from '../api.js';
import { keep } from '../store.js';
import { ring } from './phone.js';

// ---------- the flight ----------
export function run() {
  newRun();
  S.prev = S.now;
  S.now = fly(planned(), { seed: S.seed });
  S.first ||= S.now;
  const again = Boolean(S.prev);
  show('flight');
  $('tag').hidden = true;
  $('alive').textContent = t('count', { n: num(1000) });
  opening(t(S.why === 'wind' ? 'windAgain' : again ? 'second' : 'goingUp'), again);
  drawMonths(S.days);
  focusOn($('skip'));
  sound.drone(true, 1);
  let snipAt = 0, lit = -1;

  sky.flight(S.now, planned(), {
    seconds: again ? 10 : 17,
    before: S.prev,
    onDay(day) {
      $('months').style.setProperty('--at', day / 365);
      if (monthOf(day) !== lit) {
        lit = monthOf(day);
        [...$('months').querySelectorAll('li')].forEach((m, i) => m.classList.toggle('now', i === lit));
      }
      document.body.dataset.light = sky.light > 0.7 ? '1' : '0';
    },
    onEvent(day) {
      const n = S.now.causes.find((c) => c.id === day.id)?.count || 0;
      label(
        dateText(day.day, { day: 'numeric', month: 'short' }),
        words(day).title,
        n && t('cutNow', { n }),
      );
      if (n > 60) sound.dhol(0.3 + n / 700);
    },
    onCut(n, left) {
      $('alive').textContent = t('count', { n: left });
      sound.share(left / 1000);
      if (n && performance.now() > snipAt) {
        sound.snip(n);
        snipAt = performance.now() + 70;
      }
    },
    onEnd: result,
  });
}

function opening(text, brief) {
  const e = $('opening');
  e.textContent = text;
  e.hidden = false;
  setTimeout(
    () => {
      e.hidden = true;
    },
    brief ? 2700 : 2300,
  );
}

function label(date, title, cut) {
  const tag = $('tag');
  $('opening').hidden = true;
  tag.hidden = true;
  void tag.offsetWidth; // lets the little arrival play again
  tag.replaceChildren(el('b', { textContent: date }), el('span', { textContent: title }));
  if (cut) tag.append(el('i', { textContent: cut }));
  tag.hidden = false;
}

function drawMonths(days) {
  const list = $('months');
  list.replaceChildren(
    ...L().ui.months.map((m) => el('li', { textContent: m })),
    ...days.map((d) => {
      const dot = el('em');
      dot.style.left = `${d.day / 365 * 100}%`;
      return dot;
    }),
  );
  list.style.setProperty('--at', 0);
}

// ---------- 31 December ----------
export function result() {
  show('result');
  const { left, missesPerSurvivor } = S.now;
  const more = S.prev ? left - S.prev.left : 0;
  sky.spell(left, numberBox);
  sound.share(left / 1000);
  $('resultLine').textContent = t(S.sample ? 'stillSample' : 'still', { left });
  $('resultSub').textContent = !S.prev
    ? t('came', { m: Math.round(missesPerSurvivor) })
    : S.why === 'wind'
    ? t(more < 0 ? 'windCost' : 'windFree', { n: -more })
    : more > 0
    ? t('savedLine', { n: more })
    : t('savedNone');
  $('toReasons').textContent = t(S.prev && S.why !== 'wind' ? 'nextDay' : 'why');
  $('toFinal').hidden = !Object.keys(S.plans).length;
  if (more > 0) {
    sky.celebrate(3);
    sound.win();
  }
  keep();
}

// ---------- what cut the rest ----------
const PHONE =
  'M6.4 3.5 9 4.2l1.3 4-2 1.6c1 2.4 3.4 4.8 5.9 5.9l1.6-2 4 1.3.7 2.6c-.6 1.8-2 2.9-3.9 2.9C10 20.5 3.5 14 3.5 7.4c0-1.9 1.1-3.3 2.9-3.9z';

export function reasons() {
  show('reasons');
  $('reasonsDone').hidden = !Object.keys(S.plans).length;

  // Some languages need more lines than English. When space runs out, one more day joins "every other day".
  let rows, heaps, fit;
  for (let most = narrow() ? 4 : 5; most > 1 && !fit?.fits; most--) {
    rows = groups(S.now.causes, most);
    $('causes').replaceChildren(...rows.map(row));
    heaps = [...$('causes').querySelectorAll('.heap')];
    fit = fitHeaps(rows, heaps);
  }
  const { cell, tall } = fit;
  heaps.forEach((h, i) => {
    h.style.height = `${tall(rows[i])}px`;
  });
  const places = () => rows.map((c, i) => {
    const r = heaps[i].getBoundingClientRect();
    const cols = Math.floor(r.width / cell);
    const h = Math.ceil(c.count / cols) * cell;
    return {
      id: c.id,
      rest: c.rest,
      count: c.count,
      x: r.left,
      y: r.top + (r.height - h) / 2,
      w: cols * cell,
      h,
    };
  });
  const list = box($('reasons'));
  const clear = { x: -80, y: -80, w: list.w + list.x + 100, h: sky.size.h + 160, hard: true };
  sky.heaps(S.now.fates, places, clear, { hideRest: narrow() });
}

/** The days that cut the most, then ordinary weeks, then everything else together. */
function groups(causes, most) {
  const named = causes.filter((c) => c.id !== 'ordinary');
  const quiet = causes.filter((c) => c.id === 'ordinary');
  const rest = named.slice(most).reduce((sum, c) => sum + c.count, 0);
  return [...named.slice(0, most), ...quiet, ...rest ? [{ id: 'rest', count: rest, rest: true }] : []];
}

function row(c) {
  const day = S.days.find((d) => d.id === c.id);
  const cut = t('cutNow', { n: c.count });
  const title = el('b', { textContent: day ? words(day).title : t(c.rest ? 'otherDays' : 'ordinary') });
  const when = day ? `${dateText(day.day, { day: 'numeric', month: 'short' })}, ${cut}` : cut;
  const button = el(
    'button',
    { type: 'button', disabled: !day },
    el('span', {}, title, el('small', { textContent: when })),
    el('span', { className: 'heap' }),
  );
  if (day) {
    title.insertAdjacentHTML(
      'afterbegin',
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PHONE}"/></svg>`,
    );
    button.addEventListener('click', () => ring(day));
    if (S.plans[c.id]) {
      button.classList.add('done');
      button.title = t('planned');
    }
  }
  return el('li', {}, button);
}

/** Every heap uses the same size of kite, as large as the page allows, so the heaps can be compared by eye. */
function fitHeaps(rows, heaps) {
  const small = narrow();
  heaps.forEach((h) => {
    h.style.cssText = `display:block;height:0;margin-bottom:${small ? 7 : 2}px`;
  });
  const height = (e) => e.getBoundingClientRect().height;
  const wide = heaps[0].getBoundingClientRect().width;
  const empty = heaps.map((h) => height(h.closest('li'))); // a row with its words and no kites yet
  const words = heaps.map((h) => height(h.previousElementSibling));
  const bottom = small
    ? sky.size.h * 0.985 - (height($('reasonsDone')) || 12)
    : sky.roofs.hand.y + 4; // above the two people
  const room = bottom - $('causes').getBoundingClientRect().top;

  let cell = small ? 13 : 16;
  const lowest = small ? 14 : sky.size.h < 780 ? 22 : 34;
  const tall = (c) => Math.max(lowest, Math.ceil(c.count / Math.floor(wide / cell)) * cell);
  // On a phone a heap sits under its words. On a wide screen it sits beside them.
  const more = (c, i) => small ? tall(c) : Math.max(0, tall(c) + 2 - words[i]);
  const whole = () => rows.reduce((sum, c, i) => sum + empty[i] + more(c, i), 0);
  const least = small && rows.length > 4 ? 8 : 6;
  while (cell > least && whole() > room) cell -= 0.5;
  return { cell, tall, fits: whole() <= room };
}

// ---------- touch a kite ----------
document.addEventListener('kite', async ({ detail: { i, x, y } }) => {
  if (!S.now || !['result', 'reasons', 'final', 'kept'].includes(S.stage)) return;
  const f = S.now.fates[i];
  const name = (id) => words(S.days.find((d) => d.id === id)).title;
  const why = f.why === 'ordinary' ? t('ordinary') : f.why && name(f.why);
  const date = f.cut !== null && dateText(f.cut, { day: 'numeric', month: 'long' });
  const facts = f.cut === null ? t('kiteAlive', { n: f.missed.length }) : t('kiteCut', { date, why });
  tip(facts, x, y);
  if (!S.can.live) return;
  try {
    const { line } = await post('kite', {
        lang: spoken(),
        resolution: S.resolution,
        cutOn: date || null,
        why,
        missed: f.missed.map(name),
        number: i + 1,
      }, { timeout: 15_000 });
    if (!$('tip').hidden && $('tip').textContent === facts) tip(`${facts} ${line}`, x, y);
  } catch {
    /* the plain facts are enough */
  }
});

export const skip = () => sky.skip();
