// A button you hold while you speak: finger, mouse, Space or Enter.
import { $, sky } from './core.js';
import { t } from './i18n.js';
import { record } from './mic.js';
import { sound } from './sound.js';

export function holdButton(id, { onStart, onDone, onFail }) {
  const btn = $(id);
  const label = btn.querySelector('b');
  let stop = null, starting = false, wanted = false;

  const level = (v) => {
    btn.style.setProperty('--level', v);
    sky.level('me', v);
  };

  const rest = () => {
    btn.dataset.on = '0';
    label.textContent = t('speakShort');
    level(0);
  };

  async function down(ev) {
    ev.preventDefault();
    if (stop || starting || btn.disabled) return;
    starting = wanted = true;
    btn.dataset.on = '1';
    label.textContent = t('listening');
    sound.wake();
    onStart?.();
    try {
      stop = await record({ onLevel: level, onFull: () => up() });
    } catch {
      rest();
      onFail?.(t('noMic'));
      return;
    } finally {
      starting = false;
    }
    if (!wanted) up(); // they let go while the microphone was still opening
  }

  async function up() {
    wanted = false;
    if (starting || !stop) return;
    const end = stop;
    stop = null;
    const clip = await end();
    rest();
    if (clip.seconds < 0.5 || clip.voiceAt === null) {
      onFail?.(t('noSound'));
    } else {
      onDone(clip);
    }
  }

  const isKey = (ev) => ev.key === ' ' || ev.key === 'Enter';
  btn.addEventListener('pointerdown', (ev) => {
    btn.setPointerCapture?.(ev.pointerId);
    down(ev);
  });
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointercancel', up);
  btn.addEventListener('contextmenu', (ev) => ev.preventDefault());
  btn.addEventListener('keydown', (ev) => {
    if (isKey(ev) && !ev.repeat) down(ev);
  });
  btn.addEventListener('keyup', (ev) => {
    if (isKey(ev)) up();
  });
}
