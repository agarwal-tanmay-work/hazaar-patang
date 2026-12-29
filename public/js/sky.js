// The whole app is this one picture: a sky, a rooftop, and a thousand kites that each know their own fate.
import { DESIGNS, MINE, RIVALS, drawKite, makeSprites } from './kites.js';
import { buildRoofs, drawPeople } from './roofs.js';
import { glyphPoints } from './glyph.js';
import { DAYS, luck } from './sim.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - (1 - t) ** 4;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// day, top, middle, horizon, daylight, cloud, rain. January is dawn, July is the monsoon, the last night of the year is dark.
const YEAR = [
  [0, '#31507c', '#b98f95', '#f7b773', 0.62, 0.1, 0],
  [14, '#5f8fb0', '#dcc9b2', '#f8c98a', 0.85, 0.1, 0],
  [45, '#72a5c0', '#e6d8bc', '#f8d69c', 0.95, 0.12, 0],
  [80, '#5a9cc6', '#bddbdd', '#f8e5b8', 1, 0.15, 0],
  [128, '#7bb4ce', '#ebe4c3', '#f4c779', 1, 0.05, 0],
  [165, '#68848f', '#b5b7a7', '#dfbf8d', 0.82, 0.6, 0.05],
  [182, '#4d6170', '#7f8e90', '#a8ac9d', 0.62, 1, 1],
  [225, '#5a7a8c', '#a2b3ae', '#cfc8a4', 0.76, 0.75, 0.5],
  [262, '#4989ae', '#bad2c9', '#f4d79f', 0.98, 0.3, 0],
  [288, '#3b5b8d', '#c28d88', '#f4aa5f', 0.74, 0.1, 0],
  [302, '#1c2750', '#6a4468', '#e27f48', 0.36, 0, 0],
  [328, '#474a62', '#a5897f', '#dd9d6b', 0.62, 0.25, 0],
  [350, '#212d55', '#6b597a', '#dc8f66', 0.4, 0.05, 0],
  [364, '#0f1838', '#30355f', '#93586c', 0.26, 0, 0],
].map(([d, a, b, c, ...n]) => [d, hex(a), hex(b), hex(c), ...n]);
const EVE = {
  top: hex('#142148'),
  mid: hex('#57466f'),
  low: hex('#f29a5e'),
  light: 0.4,
  cloud: 0.05,
  rain: 0,
};
const HOURS = {
  dawn: {
    top: hex('#27406c'),
    mid: hex('#a97f90'),
    low: hex('#f8b66e'),
    light: 0.6,
    cloud: 0.1,
    rain: 0,
  },
  night: {
    top: hex('#0c1434'),
    mid: hex('#2d315e'),
    low: hex('#87506b'),
    light: 0.24,
    cloud: 0,
    rain: 0,
  },
};

function skyOn(day) {
  let i = 0;
  while (i < YEAR.length - 2 && day > YEAR[i + 1][0]) i++;
  const a = YEAR[i], b = YEAR[i + 1], t = clamp((day - a[0]) / (b[0] - a[0]));
  return {
    top: blend(a[1], b[1], t),
    mid: blend(a[2], b[2], t),
    low: blend(a[3], b[3], t),
    light: mix(a[4], b[4], t),
    cloud: mix(a[5], b[5], t),
    rain: mix(a[6], b[6], t),
  };
}

const FLY = 0;
const FALL = 1;
const LAND = 2;
const GONE = 3;
const HEAP = 4;

export function createSky(canvas, { onTap, still = false, fullDetail = false } = {}) {
  const c = canvas.getContext('2d', { alpha: false });
  const litter = document.createElement('canvas');
  const lc = litter.getContext('2d');
  const threads = document.createElement('canvas');
  const tc = threads.getContext('2d');
  let turn = 0;
  let w = 0;
  let h = 0;
  let dpr = 1;
  let detail = 1;
  let lag = 16;
  let roofs, sprites;
  let unitKite = 16;
  let t = 0;
  let last = 0;
  let raf = 0;
  let running = false;
  let mode = 'hover';
  let day = -1;
  let look = EVE;
  let lookTo = EVE;
  let avoid = null;
  let pointer = null;
  let lamp = 0;
  let year = null;
  let duel = null;
  let burst = [];
  let number = null;
  let heapList = null;
  let moon = true;
  let quietly = still;
  const kites = Array.from({ length: 1000 }, (_, i) => ({
      i,
      z: luck(77, i, 1),
      ph: luck(77, i, 2) * TAU,
      k: 11 + luck(77, i, 3) * 13,
      d: Math.floor(luck(77, i, 4) * DESIGNS.length),
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: 0,
      tx: 0,
      ty: 0,
      s: 10,
      a: 1,
      at: 1,
      st: FLY,
      wait: 0,
      cutAt: Infinity,
      spin: 0,
      flash: 0,
      gold: false,
    }));
  const order = [...kites].sort((a, b) => a.z - b.z);

  // How deep a point sits in the clear area: under 1 is inside. A soft, rounded shape, so the kites thin out around the words.
  const depth = (x, y) => {
    if (!avoid) return 9;
    const rx = avoid.w / 2 + unitKite * 1.6, ry = avoid.h / 2 + unitKite * 1.6;
    if (avoid.hard) {
      return Math.max(
        Math.abs((x - avoid.x - avoid.w / 2) / rx),
        Math.abs((y - avoid.y - avoid.h / 2) / ry),
      );
    }
    return (
      (Math.abs((x - avoid.x - avoid.w / 2) / rx) ** 4 +
        Math.abs((y - avoid.y - avoid.h / 2) / ry) ** 4) ** 0.25
    );
  };

  function place() {
    const floor = roofs.base - roofs.unit * 0.9;
    const top = w < 700 ? 58 : 74;
    const moved = [];
    const kept = [];
    for (const k of kites) {
      const j = k.i + 1;
      k.s = unitKite * (0.62 + 0.75 * k.z ** 1.5);
      k.tx = (j * 0.7548776662466927 % 1 * 1.04 - 0.02) * w;
      k.ty = top + j * 0.5698402909980532 % 1 * (floor - top);
      if (depth(k.tx, k.ty) < 1 + luck(55, k.i, 0) * 0.1) {
        moved.push(k);
      } else {
        kept.push(k);
      }
    }
    const cell = unitKite * 2.2;
    const grid = new Map();
    const key = (x, y) => `${Math.floor(x / cell)},${Math.floor(y / cell)}`;

    const add = (k) => {
      const q = key(k.tx, k.ty);
      if (!grid.has(q)) grid.set(q, []);
      grid.get(q).push(k);
    };

    kept.forEach(add);
    for (const k of moved) {
      let best = -1;
      // Nine good tries, and more if the clear area is so large that they all landed inside it.
      for (let n = 1; n <= 9 || best < 0 && n < 80; n++) {
        const x = (luck(55, k.i, n * 2) * 1.04 - 0.02) * w;
        const y = top + luck(55, k.i, n * 2 + 1) * (floor - top);
        if (depth(x, y) < 1.02) continue;
        let room = cell;
        const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
        for (let a = -1; a <= 1; a++) {
          for (let b = -1; b <= 1; b++) {
            for (const o of grid.get(`${gx + a},${gy + b}`) || []) {
              room = Math.min(room, Math.hypot(o.tx - x, o.ty - y));
            }
          }
        }
        if (room > best) {
          best = room;
          k.tx = x;
          k.ty = y;
        }
      }
      add(k);
    }
  }

  function pixels() {
    dpr = Math.min(window.devicePixelRatio || 1, w * h > 1_400_000 ? 1.5 : 2) * detail;
    canvas.width = litter.width = Math.round(w * dpr);
    canvas.height = litter.height = Math.round(h * dpr);
    lc.setTransform(dpr, 0, 0, dpr, 0, 0);
    sprites = makeSprites(Math.round(unitKite * 1.5 * dpr));
  }

  /** A device that cannot keep up gets a softer picture, because smooth kites matter more than sharp ones. */
  function keepUp(ms) {
    if (ms > 200 || fullDetail) return; // a gap that long is a hidden tab, not a slow phone
    lag += (ms - lag) * 0.03;
    if (lag < 27 || dpr < 0.95) return;
    detail *= 0.8;
    lag = 16;
    pixels();
    for (const k of kites) {
      if (k.st === LAND) stamp(k);
    }
  }

  function size() {
    const nw = canvas.clientWidth, nh = canvas.clientHeight;
    if (!nw || !nh || nw === w && nh === h) return;
    const first = !w, ox = w || nw, oy = h || nh;
    w = nw;
    h = nh;
    roofs = buildRoofs(w, h);
    unitKite = clamp(Math.sqrt(w * roofs.base / 1000) * 0.72, 8.5, 25);
    pixels();
    place();
    for (const k of kites) {
      if (first) {
        k.x = k.tx;
        k.y = k.ty;
      } else {
        k.x *= w / ox;
        k.y *= h / oy;
        if (k.st === LAND) {
          k.y = roofs.roofAt(k.x);
          stamp(k);
        }
      }
    }
    if (mode === 'number' && number) formNumber(number.n, number.rect(), true);
    if (mode === 'heaps' && heapList) formHeaps(heapList());
  }

  function stamp(k) {
    lc.save();
    lc.globalAlpha = 0.92;
    lc.translate(k.x, k.y + k.s * 0.1);
    lc.rotate(k.r);
    const s = k.s * 0.92 * sprites.scale;
    lc.drawImage(sprites.list[k.d], -s / 2, -s / 2, s, s);
    lc.restore();
  }

  const sweep = () => lc.clearRect(0, 0, w, h);

  /**
   * A string from the hand to every kite. A thousand long curves cost far more than the kites themselves, so they have
   * their own softer layer, drawn afresh in every second picture. The eye cannot tell, and the kites stay sharp.
   */
  function drawStrings() {
    if (mode === 'duel') return;
    const q = Math.min(dpr, 1.5), wide = Math.round(w * q), high = Math.round(h * q);
    const resized = threads.width !== wide || threads.height !== high;
    if (resized) {
      threads.width = wide;
      threads.height = high;
    }
    if (turn++ % 2 === 0 || resized) {
      const hand = roofs.hand;
      let up = 0;
      tc.setTransform(q, 0, 0, q, 0, 0);
      tc.clearRect(0, 0, w, h);
      tc.beginPath();
      for (const k of kites) {
        if (k.st !== FLY || k.a <= 0.05 || k.wait > 0) continue;
        up++;
        tc.moveTo(hand.x, hand.y);
        tc.quadraticCurveTo(
          (hand.x + k.x) / 2,
          (hand.y + k.y) / 2 + 26 + k.z * 26,
          k.x,
          k.y + k.s * 0.3,
        );
      }
      const few = clamp(1 - up / 420);
      tc.strokeStyle = look.light > 0.7
        ? css([64, 40, 52], 0.1 + few * 0.2)
        : css([255, 232, 196], 0.085 + few * 0.24);
      tc.lineWidth = 0.55 + few * 0.35;
      tc.stroke();
    }
    c.drawImage(threads, 0, 0, w, h);
  }

  function release(k) {
    k.st = FALL;
    k.spin = (luck(5, k.i, 9) - 0.5) * 9;
    k.vx = 26 + luck(5, k.i, 10) * 70;
    k.vy = -18 - luck(5, k.i, 11) * 30;
    k.flash = 1;
    if (quietly) {
      k.at = 0;
      k.st = GONE;
    }
  }

  // ---- the year ----
  function flight(result, days, { seconds = 18, before = null, onDay, onEvent, onCut, onEnd } = {}) {
    const cuts = Object.fromEntries(result.causes.map((x) => [x.id, x.count]));
    const weight = new Float64Array(DAYS + 1);
    for (let d = 0; d < DAYS; d++) {
      let v = 1;
      for (const e of days) {
        v += ((cuts[e.id] || 0) * 0.06 + 0.6) * Math.exp(-(((d - e.day) / 1.7) ** 2));
      }
      weight[d + 1] = weight[d] + v;
    }
    const lift = quietly ? 0.3 : 2.4;
    const when = (d) => lift + weight[clamp(Math.floor(d), 0, DAYS)] / weight[DAYS] * seconds;
    sweep();
    place();
    mode = 'year';
    duel = null;
    number = null;
    heapList = null;
    look = lookTo = skyOn(0);
    day = 0;
    for (const k of kites) {
      const f = result.fates[k.i];
      const jump = f.why === 'ordinary' ? 0.25 : 0.55;
      Object.assign(k, {
        st: FLY,
        a: 0,
        at: 1,
        gold: Boolean(before && f.cut === null && before.fates[k.i].cut !== null),
        flash: 0,
        cutAt: f.cut === null ? Infinity : when(f.cut) + (luck(9, k.i, 1) - 0.35) * jump * 2,
        saveAt: before && f.cut === null && before.fates[k.i].cut !== null
          ? when(before.fates[k.i].cut)
          : Infinity,
        wait: quietly ? 0 : luck(9, k.i, 2) * 1.3,
      });
      k.x = roofs.hand.x;
      k.y = roofs.hand.y;
      k.vx = k.vy = 0;
      if (quietly) {
        k.x = k.tx;
        k.y = k.ty;
      }
    }
    year = {
      t0: t,
      weight,
      seconds,
      lift,
      when,
      events: [...days].sort((a, b) => a.day - b.day).map((e) => ({ ...e, at: when(e.day) - 0.15 })),
      next: 0,
      cut: 0,
      total: 1000 - result.left,
      onDay,
      onEvent,
      onCut,
      onEnd,
    };
  }

  function yearStep() {
    const s = t - year.t0;
    const p = clamp((s - year.lift) / year.seconds) * year.weight[DAYS];
    let d = day;
    while (d < DAYS - 1 && year.weight[d + 1] <= p) d++;
    if (d !== day) {
      day = d;
      lookTo = skyOn(day);
      year.onDay?.(day);
    }
    while (year.next < year.events.length && s >= year.events[year.next].at) {
      const e = year.events[year.next++];
      year.onEvent?.(e);
    }
    let n = 0;
    for (const k of kites) {
      if (k.st === FLY && s >= k.cutAt) {
        release(k);
        n++;
      }
      if (s >= k.saveAt) {
        k.saveAt = Infinity;
        k.flash = 1.6;
        k.vy -= 60;
      }
    }
    if (n) {
      year.cut += n;
      year.onCut?.(n, 1000 - year.cut);
    }
    if (s > year.lift + year.seconds + (quietly ? 0.2 : 1.1)) {
      const end = year.onEnd;
      year = null;
      mode = 'hover';
      end?.();
    }
  }

  function skip() {
    if (!year) return;
    for (const k of kites) {
      if (k.st === FLY && k.cutAt < Infinity) {
        k.st = LAND;
        k.x = luck(3, k.i, 1) * w;
        k.y = roofs.roofAt(k.x);
        k.r = (luck(3, k.i, 2) - 0.5) * 3;
        stamp(k);
        year.cut++;
      }
    }
    day = DAYS - 1;
    look = lookTo = skyOn(day);
    const { onDay, onCut, onEnd } = year;
    onDay?.(day);
    onCut?.(0, 1000 - year.cut);
    year = null;
    mode = 'hover';
    onEnd?.();
  }

  // ---- the survivors spell their own number ----
  function formNumber(n, rect, again) {
    const up = kites.filter((k) => k.st === FLY);
    if (n < 24) return;
    const pts = glyphPoints(String(n), up.length, rect).sort((a, b) => a.x - b.x || a.y - b.y);
    if (!pts.length) return;
    up.sort((a, b) => a.x - b.x || a.y - b.y).forEach((k, i) => {
      const p = pts[i];
      k.tx = p.x;
      k.ty = p.y;
      k.s = clamp(p.cell * 1.16, 7, 34);
      k.k = 5 + luck(31, k.i, 1) * 5;
      if (!again) k.wait = quietly ? 0 : luck(31, k.i, 2) * 0.5;
    });
  }

  /** With fates, only the kites that lasted the year are in the sky: the number is always made of exactly that many. */
  function spell(n, rect, { moon: m = true, fates = null } = {}) {
    mode = 'number';
    moon = m;
    if (fates) {
      for (const k of kites) {
        if (fates[k.i].cut !== null) Object.assign(k, { st: GONE, a: 0, at: 0 });
      }
    }
    number = { n, rect };
    formNumber(n, rect());
  }

  // ---- the fallen gather by what cut them ----
  function formHeaps(list) {
    const at = Object.fromEntries(list.map((x) => [x.id, { ...x, n: 0 }]));
    const rest = list.find((x) => x.rest);
    for (const k of kites) {
      if (k.st !== HEAP) continue;
      const g = at[k.why] || rest && at[rest.id];
      if (!g) {
        k.at = 0;
        continue;
      }
      const cell = Math.min(24, Math.sqrt(g.w * g.h / Math.max(1, g.count)) * 0.985);
      const cols = Math.max(1, Math.floor(g.w / cell));
      const n = g.n++;
      k.tx = g.x + (n % cols + 0.5) * cell;
      k.ty = g.y + g.h - (Math.floor(n / cols) + 0.5) * cell;
      k.s = cell * 1.02;
      k.at = 1;
      k.k = 7 + luck(41, k.i, 1) * 8;
      k.rt = (luck(41, k.i, 3) - 0.5) * 0.5;
    }
  }

  function heaps(fates, list, clear, { hideRest = false } = {}) {
    mode = 'heaps';
    heapList = list;
    sweep();
    avoid = clear || avoid;
    place();
    for (const k of kites) {
      k.why = fates[k.i].why;
      if (hideRest && fates[k.i].cut === null) k.at = 0;
      if (fates[k.i].cut !== null) {
        k.st = HEAP;
        k.a = 1;
        k.vx = k.vy = 0;
        k.wait = quietly ? 0 : luck(41, k.i, 2) * 0.45;
      }
    }
    formHeaps(list());
  }

  // ---- the phone call is a kite fight ----
  function fight({ hour = 'night', who = '' } = {}) {
    const theirs = RIVALS[who] || RIVALS.other;
    mode = 'duel';
    number = null;
    lookTo = HOURS[hour];
    sweep();
    for (const k of kites) k.at = 0;
    duel = {
      bal: 0,
      to: 0,
      v: 0,
      mine: 0.6,
      level: [0, 0],
      shown: [0, 0],
      cut: null,
      t0: t,
      theirs,
      in: 0,
    };
  }

  const pull = (strength) => {
    if (duel) {
      duel.mine = strength;
      duel.to = clamp((strength - 0.5) * 1.9, -0.9, 0.9);
    }
  };
  const cutString = (iWon) => {
    if (duel) {
      duel.cut = { won: iWon, t: t, x: 0, y: 0, r: 0 };
      duel.to = iWon ? 1 : -1;
      if (iWon) celebrate(3);
    }
  };
  const level = (who, v) => {
    if (duel) duel.level[who === 'me' ? 0 : 1] = v;
  };

  function celebrate(n = 5) {
    if (!quietly) {
      for (let i = 0; i < n; i++) {
        burst.push({
          x: w * (0.2 + Math.random() * 0.6),
          y: h * (0.12 + Math.random() * 0.28),
          t: t + i * 0.34,
          hue: ['#ffd36b', '#ff7fae', '#9be8c8', '#ffe9c2'][i % 4],
          n: 26,
        });
      }
    }
  }

  /** atOnce: the kites are already there, instead of flying to their places. */
  function hover(clear = null, eve = false, atOnce = false) {
    mode = 'hover';
    moon = true;
    duel = null;
    avoid = clear;
    if (eve) {
      lookTo = EVE;
      day = -1;
    }
    sweep();
    place();
    for (const k of kites) {
      Object.assign(k, {
        st: FLY,
        at: 1,
        gold: false,
        cutAt: Infinity,
        saveAt: Infinity,
        k: 11 + luck(77, k.i, 3) * 13,
      });
      if (atOnce) Object.assign(k, { x: k.tx, y: k.ty, vx: 0, vy: 0, wait: 0 });
    }
  }

  // ---- one frame ----
  function step(dt) {
    const g = 0.5 * Math.sin(t * 0.37) + 0.3 * Math.sin(t * 0.83 + 1) + 0.2 * Math.sin(t * 1.7 + 2);
    const calm = mode === 'number' ? 0.22 : mode === 'heaps' ? 0.12 : 1;
    for (const k of kites) {
      if (k.wait > 0) {
        k.wait -= dt;
        continue;
      }
      k.a += (k.at - k.a) * Math.min(1, dt * 5);
      if (k.flash > 0) k.flash = Math.max(0, k.flash - dt * 1.4);
      if (k.st === FLY || k.st === HEAP) {
        const m = k.st === HEAP ? 0 : calm * (quietly ? 0.15 : 1);
        const lift = 0.5 + k.z;
        let ox = (g * 9 + Math.sin(t * 1.3 + k.ph) * 3.4) * lift * m;
        let oy = Math.cos(t * 1.1 + k.ph * 1.7) * 3 * lift * m;
        if (pointer && k.st === FLY) {
          const dx = k.x - pointer.x, dy = k.y - pointer.y, q = Math.hypot(dx, dy);
          if (q < 130 && q > 1) {
            const f = (1 - q / 130) ** 2 * 34 * calm;
            ox += dx / q * f;
            oy += dy / q * f;
          }
        }
        const damp = 2 * Math.sqrt(k.k) * 0.86;
        k.vx += (k.k * (k.tx + ox - k.x) - damp * k.vx) * dt;
        k.vy += (k.k * (k.ty + oy - k.y) - damp * k.vy) * dt;
        k.x += k.vx * dt;
        k.y += k.vy * dt;
        const lean = k.st === HEAP
          ? k.rt || 0
          : Math.atan2(k.x - roofs.hand.x, Math.max(60, roofs.hand.y - k.y)) * 0.34 +
            clamp(k.vx * 0.0035, -0.5, 0.5) +
            (0.07 * Math.sin(t * 1.9 + k.ph) + g * 0.08) * m;
        k.r += (lean - k.r) * Math.min(1, dt * 7);
      } else if (k.st === FALL) {
        k.vy = Math.min(k.vy + 130 * dt, 92 + k.z * 70);
        k.x += (k.vx + Math.sin(t * 3.1 + k.ph) * 62) * dt;
        k.y += (k.vy + Math.cos(t * 6.2 + k.ph) * 26) * dt;
        k.r += k.spin * (0.55 + 0.45 * Math.sin(t * 3.1 + k.ph)) * dt;
        if (k.x > w + 30) {
          k.st = GONE;
        } else if (k.y > roofs.roofAt(k.x)) {
          k.y = roofs.roofAt(k.x) + k.z * roofs.unit * 0.12;
          k.st = LAND;
          stamp(k);
        }
      }
    }
    const q = Math.min(1, dt * 2.6);
    look = {
      top: blend(look.top, lookTo.top, q),
      mid: blend(look.mid, lookTo.mid, q),
      low: blend(look.low, lookTo.low, q),
      light: mix(look.light, lookTo.light, q),
      cloud: mix(look.cloud, lookTo.cloud, q),
      rain: mix(look.rain, lookTo.rain, q),
    };
    const near = day < 0 ? 0 : Math.max(clamp(1 - Math.abs(day - 302) / 17), clamp((day - 354) / 8));
    lamp += (near - lamp) * q;
    if (year) yearStep();
    if (duel) {
      duel.in = Math.min(1, duel.in + dt * 1.3);
      duel.v += ((duel.to - duel.bal) * 26 - duel.v * 7.4) * dt;
      duel.bal += duel.v * dt;
      for (const i of [0, 1]) {
        duel.shown[i] += (duel.level[i] - duel.shown[i]) * Math.min(1, dt * 14);
      }
      if (duel.cut) {
        const e = duel.cut, a = t - e.t;
        e.x = a * w * 0.05 + a * a * w * 0.03;
        e.y = a * a * h * 0.17 + Math.sin(a * 5) * 8;
        e.r = Math.sin(a * 3.2) * 1.1 + a * 0.7;
      }
    }
  }

  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, roofs.base + roofs.unit);
    g.addColorStop(0, css(look.top));
    g.addColorStop(0.6, css(look.mid));
    g.addColorStop(1, css(look.low));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const dark = clamp((0.62 - look.light) / 0.36);
    const p = day < 0 ? 0.985 : day / DAYS;
    const u = roofs.unit;
    if (dark > 0.02) {
      c.fillStyle = css([255, 244, 220], dark * 0.75);
      for (let i = 0; i < 90; i++) {
        const r = 0.5 + luck(2, i, 3) * 0.9;
        c.globalAlpha = 0.45 + 0.55 * Math.sin(t * (0.6 + luck(2, i, 4)) + i);
        c.fillRect(luck(2, i, 1) * w, luck(2, i, 2) * roofs.base * 0.66, r, r);
      }
      c.globalAlpha = 1;
      if (w > 700 && moon && (mode === 'number' || day < 0)) {
        c.fillStyle = css([252, 240, 212], Math.min(1, dark * 1.6));
        c.beginPath();
        c.arc(w * 0.9, h * 0.17, u * 0.42, 0, TAU);
        c.fill();
      }
    }
    if (day >= 0 && look.light > 0.42 && mode !== 'duel') {
      c.fillStyle = css([255, 243, 209], clamp((look.light - 0.42) * 2.2) * (1 - look.cloud * 0.75));
      c.beginPath();
      c.arc(
        w * mix(0.1, 0.93, p),
        roofs.base * (0.96 - 0.82 * Math.sin(Math.PI * clamp(p * 1.12))),
        u * 0.5,
        0,
        TAU,
      );
      c.fill();
    }
    if (look.cloud > 0.03) {
      for (let i = 0; i < 9; i++) {
        const cx = ((luck(6, i, 1) * 1.4 + t * 0.004 * (1 + luck(6, i, 2))) % 1.4 - 0.2) * w;
        const cy = h * (0.04 + luck(6, i, 3) * 0.3);
        const r = w * (0.12 + luck(6, i, 4) * 0.12) + 60;
        c.save();
        c.translate(cx, cy);
        c.scale(1, 0.3);
        const cl = c.createRadialGradient(0, 0, 0, 0, 0, r);
        const tone = blend(look.mid, look.light > 0.8 ? [255, 255, 255] : [70, 82, 94], 0.5);
        cl.addColorStop(0, css(tone, look.cloud * 0.62));
        cl.addColorStop(1, css(tone, 0));
        c.fillStyle = cl;
        c.fillRect(-r, -r, r * 2, r * 2);
        c.restore();
      }
    }

    const ink = [34, 22, 40];
    const farC = blend(look.low, ink, 0.34);
    const midC = blend(blend(look.low, look.top, 0.35), ink, 0.62);
    const nearC = blend(look.top, ink, 0.86);
    c.fillStyle = css(farC);
    c.fill(roofs.far);
    c.fillStyle = css(midC);
    c.fill(roofs.mid);
    if (dark > 0.05) {
      c.save();
      c.clip(roofs.mid);
      c.fillStyle = css([255, 201, 110], dark * 0.8);
      c.fill(roofs.windows);
      c.restore();
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(litter, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    const lean = clamp(0.5 * Math.sin(t * 0.37), -1, 1);
    drawStrings();

    const put = (k) => {
      const s = k.s * sprites.scale;
      c.setTransform(
        dpr * Math.cos(k.r),
        dpr * Math.sin(k.r),
        -dpr * Math.sin(k.r),
        dpr * Math.cos(k.r),
        k.x * dpr,
        k.y * dpr,
      );
      c.globalAlpha = k.a;
      if (k.gold || k.flash > 0.01 && k.st !== FALL) {
        const a = Math.max(k.gold ? 0.5 : 0, Math.min(1, k.flash));
        c.fillStyle = `rgba(255,214,110,${a})`;
        const q = k.s * 0.72;
        c.beginPath();
        c.moveTo(0, -q);
        c.lineTo(q, 0);
        c.lineTo(0, q);
        c.lineTo(-q, 0);
        c.fill();
      }
      c.drawImage(sprites.list[k.d], -s / 2, -s / 2, s, s);
    };

    for (const k of order) {
      if ((k.st === FLY || k.st === HEAP) && k.a > 0.02 && k.wait <= 0 && k.st !== HEAP) put(k);
    }
    c.globalAlpha = 1;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    c.fillStyle = css(nearC);
    c.fill(roofs.near);
    const [lx, ly, lw] = roofs.line;
    c.strokeStyle = css(nearC);
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(lx, ly + 2);
    c.quadraticCurveTo(lx + lw / 2, ly + u * 0.24, lx + lw, ly + 2);
    c.stroke();
    roofs.cloth.forEach(([x, y, cw, ch], i) => {
      c.fillStyle = css(
        blend(nearC, hex(['#d81e6b', '#fbf4e4', '#0f8b8d', '#f7b718'][i]), 0.42 + look.light * 0.25),
      );
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + cw, y);
      c.lineTo(x + cw + lean * 5, y + ch);
      c.lineTo(x + lean * 7, y + ch);
      c.fill();
    });
    drawPeople(c, roofs.figure, css(blend(nearC, [10, 6, 18], 0.35)), lean);
    if (lamp > 0.02) {
      roofs.lamps.forEach(([x, y], i) => {
        c.globalAlpha = lamp * (0.6 + 0.4 * Math.sin(t * 5 + i * 1.9));
        c.fillStyle = i % 3 ? '#ffc861' : '#ff9a4d';
        c.beginPath();
        c.arc(x, y, 1.7, 0, TAU);
        c.fill();
      });
    }
    c.globalAlpha = 1;
    if (mode === 'heaps' && w < 900) {
      c.fillStyle = 'rgba(17,13,42,.72)';
      c.fillRect(0, 0, w, h);
    }
    for (const k of order) {
      if (k.st === HEAP && k.wait <= 0) put(k);
    }
    for (const k of kites) {
      if (k.st === FALL) put(k);
    }
    c.globalAlpha = 1;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (look.rain > 0.02 && !quietly) {
      c.strokeStyle = css([226, 236, 240], 0.34 * look.rain);
      c.lineWidth = 1;
      c.beginPath();
      for (let i = 0; i < 170; i++) {
        const x = ((luck(8, i, 1) * 1.2 + t * 0.11) % 1.2 - 0.1) * w;
        const y = (luck(8, i, 2) + t * (1.15 + luck(8, i, 3) * 0.6)) % 1 * h;
        const l = 11 + luck(8, i, 4) * 15;
        c.moveTo(x, y);
        c.lineTo(x - l * 0.22, y + l);
      }
      c.stroke();
    }
    if (duel) drawDuel();
    burst = burst.filter((b) => t - b.t < 1.7);
    for (const b of burst) {
      const a = t - b.t;
      if (a < 0) continue;
      const r = ease(clamp(a / 1.1)) * Math.min(w, h) * 0.13;
      c.globalAlpha = clamp(1.5 - a) * 0.95;
      c.fillStyle = b.hue;
      for (let i = 0; i < b.n; i++) {
        const q = i / b.n * TAU, rr = r * (0.62 + 0.38 * luck(4, i, 1));
        c.beginPath();
        c.arc(b.x + Math.cos(q) * rr, b.y + Math.sin(q) * rr + a * a * 15, 1.9, 0, TAU);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }

  function drawDuel() {
    const d = duel;
    const e = ease(d.in);
    const s = clamp(Math.min(w * 0.3, h * 0.25), 84, 210);
    const small = w < 700;
    const low = h < 520 && w > h; // a phone on its side, with the paper on the left
    const [mineX, theirX, theirHand] = small
      ? [0.3, 0.73, 0.05]
      : low
      ? [0.7, 0.9, 0.98]
      : [0.56, 0.81, 0.26];
    const b = d.bal;
    const sway = (i, a) => Math.sin(t * (1.1 + i * 0.23) + i * 2) * a;
    const A = {
      x: w * mineX + b * w * 0.05 + sway(1, 9) + d.shown[0] * sway(9, 26),
      y: mix(h * 0.7, h * (small ? 0.2 : 0.27), e) - b * h * 0.045 + sway(2, 7),
      from: roofs.hand,
    };
    const B = {
      x: w * theirX + b * w * 0.03 + sway(3, 9) + d.shown[1] * sway(8, 30),
      y: mix(-h * 0.2, h * (small ? 0.14 : 0.21), e) + b * h * 0.05 + sway(4, 7),
      from: { x: w * theirHand, y: h * 1.02 },
    };
    const top = (small ? 56 : 64) + s * 0.72; // keep both kites below the top bar
    A.y = Math.max(A.y, mix(h * 0.7, top, e));
    B.y = Math.max(B.y, mix(-h * 0.2, top, e));
    const cutMine = d.cut && !d.cut.won;
    const cutTheirs = d.cut?.won;

    const line = (k, wide, col) => {
      c.strokeStyle = col;
      c.lineWidth = wide;
      c.beginPath();
      c.moveTo(k.from.x, k.from.y);
      c.quadraticCurveTo((k.from.x + k.x) / 2, (k.from.y + k.y) / 2 + 14, k.x, k.y + s * 0.2);
      c.stroke();
    };

    if (!cutTheirs) line(B, 2, 'rgba(255,176,158,.9)');
    if (!cutMine) {
      line(A, 1.2 + d.mine * 3.4, d.mine < 0.5 ? 'rgba(255,170,150,.95)' : 'rgba(255,240,206,.98)');
    }
    if (!d.cut) {
      const hx = mix(roofs.hand.x, A.x, 0.5);
      const hy = mix(roofs.hand.y, A.y, 0.5) + 6;
      const frays = Math.round((1 - d.mine) * 12);
      c.strokeStyle = 'rgba(255,240,206,.95)';
      c.lineWidth = 1.4;
      c.beginPath();
      for (let i = 0; i < frays; i++) {
        const q = i * 2.4 + t * 0.7, l = 8 + i % 4 * 6;
        c.moveTo(hx + (i - frays / 2) * 3, hy + i % 3 * 5);
        c.lineTo(hx + (i - frays / 2) * 3 + Math.cos(q) * l, hy + i % 3 * 5 + Math.sin(q) * l);
      }
      c.stroke();
    }
    for (const [k, design, lost] of [[B, d.theirs, cutTheirs], [A, MINE, cutMine]]) {
      c.save();
      c.translate(k.x + (lost ? d.cut.x : 0), k.y + (lost ? d.cut.y : 0));
      c.rotate(
        (k === A ? -0.12 : 0.14) + Math.sin(t * 1.7 + (k === A ? 0 : 2)) * 0.07 + (lost ? d.cut.r : 0),
      );
      drawKite(c, design, s * (k === A ? 1 + b * 0.05 : 1 - b * 0.05));
      c.restore();
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    if (last) keepUp(now - last);
    last = now;
    t += dt;
    size();
    if (!w) return;
    step(dt);
    draw();
  }

  const start = () => {
    if (!running) {
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());

  const spot = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  };

  canvas.addEventListener('pointermove', (ev) => {
    if (ev.pointerType === 'mouse') pointer = spot(ev);
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = null;
  });
  canvas.addEventListener('click', (ev) => {
    const p = spot(ev);
    let best = null, bd = 26;
    for (const k of kites) {
      if ((k.st === FLY || k.st === HEAP) && k.a > 0.5) {
        const q = Math.hypot(k.x - p.x, k.y - p.y);
        if (q < bd) {
          bd = q;
          best = k;
        }
      }
    }
    if (best) {
      best.flash = 1;
      onTap?.(best.i, best.x, best.y);
    }
  });
  size();
  start();
  return {
    hover,
    flight,
    skip,
    spell,
    heaps,
    fight,
    pull,
    cutString,
    level,
    celebrate,
    stop,
    start,
    setStill: (v) => {
      quietly = v;
    },
    get roofs() {
      return roofs;
    },
    get light() {
      return look.light;
    },
    get size() {
      return { w, h };
    },
    debug: () => ({
      mode,
      day,
      flying: kites.filter((k) => k.st === FLY).length,
      landed: kites.filter((k) => k.st === LAND).length,
    }),
    advance: (sec) => {
      for (let i = 0; i < sec * 60; i++) {
        t += 1 / 60;
        step(1 / 60);
      }
      turn = 0;
      draw();
    },
  };
}
