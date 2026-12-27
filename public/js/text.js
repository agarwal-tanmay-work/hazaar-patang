// Puts the chosen language into the page.
import { $, S, el } from './core.js';
import { L, t } from './i18n.js';
import { micAllowed } from './mic.js';
import { sound } from './sound.js';

export function applyText() {
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  for (const e of document.querySelectorAll('[data-hint]')) e.placeholder = t(e.dataset.hint);
  $('howBody').replaceChildren(...L().ui.howBody.map((text) => el('p', { textContent: text })));
  document.title = `${t('title')}: ${t('lead')}`;
  muteLabel();
}

export function muteLabel() {
  const text = t(sound.muted ? 'unmute' : 'mute');
  $('mute').setAttribute('aria-pressed', sound.muted);
  $('mute').title = text;
  $('mute').querySelector('span').textContent = text;
}
