// Before you fly, check the wind. A Cowork agent searches the web for what is coming to your city in the next two weeks.
import {
  $,
  S,
  current,
  el,
  focusOn,
  narrow,
  makeRoom, newRun,
  sayError,
  show,
  sky,
  spoken,
  wait,
  words,
} from '../core.js';
import { dateText, t } from '../i18n.js';
import { post } from '../api.js';
import { run } from './year.js';

let gusts = [];

export function wind() {
  newRun();
  gusts = [];
  show('wind');
  $('gusts').replaceChildren();
  $('windNote').textContent = '';
  $('flyWind').hidden = true;
  $('askWind').hidden = false;
  makeRoom(false, $('wind'));
  if (!narrow()) focusOn($('city'));
}

export async function checkWind() {
  const mine = newRun(), city = $('city').value.trim(), note = $('windNote');
  const ask = {
    city,
    lang: spoken(),
    resolution: S.resolution,
    person: S.life,
    planned: S.days.map((d) => ({ day: d.day, title: words(d).title })),
  };
  $('goWind').disabled = true;
  note.textContent = t('windBusy', { city });
  try {
    const { ticket } = await post('wind', ask);
    let r = { working: true };
    for (let i = 0; r.working && i < 50; i++) {
      // a web search takes the agent about a minute
      await wait(3000);
      if (!current(mine)) return;
      r = await post('wind', { ...ask, ticket });
    }
    if (!current(mine)) return;
    gusts = r.gusts || [];
    note.textContent = r.working
      ? t('failed')
      : gusts.length
      ? t('windFound', { n: gusts.length })
      : t('windNone');
    $('gusts').replaceChildren(
      ...gusts.map((g) => el(
        'li',
        {},
        el('b', { textContent: g.title }),
        el('small', { textContent: dateText(g.day) }),
        el('p', { textContent: g.why }),
        el('a', {
          href: g.source,
          target: '_blank',
          rel: 'noopener noreferrer',
          textContent: new URL(g.source).hostname,
        }),
      )),
    );
    $('flyWind').hidden = !gusts.length;
    $('askWind').hidden = gusts.length > 0;
  } catch (e) {
    if (current(mine)) note.textContent = sayError(e);
  } finally {
    $('goWind').disabled = false;
  }
}

/** The new days join the year, and the same thousand kites fly it again. */
export function flyWind() {
  S.days = [...S.days.filter((d) => !d.id.startsWith('wind')), ...gusts].sort((a, b) => a.day - b.day);
  S.why = 'wind';
  run();
}
