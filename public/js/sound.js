// Wind, a tanpura that thins out as kites fall, a snip when a string goes, and an old telephone. All made here, no files.
let ctx, out, wind;
let voice = null; // whoever is speaking right now
let muted = false;
let pluckAt = 0;
let note = 0;
let timer = 0;
let strings = 1;
let noise;
const now = () => ctx.currentTime;
const TANPURA = [98, 130.81, 130.81, 65.41]; // its four strings, always in this order

function begin() {
  if (ctx || !globalThis.AudioContext) return; // a browser with no sound still gets the whole app
  ctx = new AudioContext();
  out = ctx.createGain();
  out.gain.value = muted ? 0 : 0.8;
  const soft = ctx.createDynamicsCompressor();
  out.connect(soft).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 420;
  band.Q.value = 0.5;
  wind = ctx.createGain();
  wind.gain.value = 0;
  const sway = ctx.createOscillator(), depth = ctx.createGain();
  sway.frequency.value = 0.13;
  depth.gain.value = 170;
  sway.connect(depth).connect(band.frequency);
  sway.start();
  src.connect(band).connect(wind).connect(out);
  src.start();
}

export const sound = {
  wake() {
    begin();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    wind.gain.setTargetAtTime(0.05, now(), 1.2);
  },
  get muted() {
    return muted;
  },
  mute(v) {
    muted = v;
    if (ctx) out.gain.setTargetAtTime(v ? 0 : 0.8, now(), 0.05);
  },
  /** Everything stops: the tanpura, and anyone in the middle of a sentence. */
  quiet() {
    this.drone(false);
    this.hush();
  },
  hush() {
    try {
      voice?.stop();
    } catch {
      /* it had already finished */
    }
    voice = null;
  },
  drone(on, share = 1) {
    strings = share;
    clearInterval(timer);
    if (!on || !ctx) return;
    pluckAt = now() + 0.05;
    timer = setInterval(() => {
      while (pluckAt < now() + 0.5) {
        pluck(TANPURA[note++ % 4], pluckAt, 0.02 + 0.06 * strings);
        pluckAt += 0.7;
      }
    }, 180);
  },
  share(v) {
    strings = v;
  },
  snip(n = 1) {
    if (!ctx) return;
    const v = Math.min(0.16, 0.025 + n * 0.012);
    hit(v, 0.045, 'highpass', 3200);
    tone(760 - Math.min(300, n * 9), 210, 0.1, v * 0.6, 'triangle');
  },
  dhol(v = 0.5) {
    if (!ctx) return;
    tone(118, 52, 0.26, v, 'sine');
    hit(v * 0.3, 0.05, 'bandpass', 900);
  },
  win() {
    [0, 0.16, 0.32, 0.56].forEach((d, i) => setTimeout(() => this.dhol(0.42 + i * 0.06), d * 1000));
  },
  lose() {
    if (ctx) tone(260, 88, 0.7, 0.12, 'triangle');
  },
  ring() {
    if (!ctx) {
      return () => {};
    }
    let on = true;
    const one = (at) => {
      for (const f of [400, 450]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const am = ctx.createOscillator();
        const a = ctx.createGain();
        o.frequency.value = f;
        am.frequency.value = 25;
        a.gain.value = 0.02;
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(0.04, at + 0.02);
        g.gain.setValueAtTime(0.04, at + 0.38);
        g.gain.linearRampToValueAtTime(0, at + 0.42);
        am.connect(a).connect(g.gain);
        o.connect(g).connect(out);
        o.start(at);
        am.start(at);
        o.stop(at + 0.45);
        am.stop(at + 0.45);
      }
    };
    const go = () => {
      if (on) {
        one(now() + 0.02);
        one(now() + 0.62);
      }
    };
    go();
    const id = setInterval(go, 2600);
    return () => {
      on = false;
      clearInterval(id);
    };
  },
  // Without a key the callers have no voice. A soft murmur keeps time with the words instead of pretending.
  murmur(text, pitch = 180) {
    if (!ctx) return 0;
    const n = Math.min(46, Math.ceil(text.length / 3.1));
    let at = now() + 0.05;
    for (let i = 0; i < n; i++) {
      const f = pitch * (1 + 0.16 * Math.sin(i * 1.7) + (i === n - 1 ? -0.14 : 0));
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const q = ctx.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, at);
      q.type = 'lowpass';
      q.frequency.value = 520 + 260 * Math.sin(i * 2.3);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.035, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, at + 0.1);
      o.connect(q).connect(g).connect(out);
      o.start(at);
      o.stop(at + 0.12);
      at += i % 7 === 6 ? 0.17 : 0.082;
    }
    return at - now();
  },
  async play(b64, onLevel) {
    begin();
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    return this.playBytes(bytes.buffer, onLevel);
  },
  // A phone line: narrow, a little gritty. It also makes twelve different voices sit in the same room.
  async playBytes(buffer, onLevel) {
    begin();
    if (ctx.state === 'suspended') await ctx.resume();
    const audio = await ctx.decodeAudioData(buffer.slice(0));
    const s = ctx.createBufferSource();
    const hi = ctx.createBiquadFilter();
    const lo = ctx.createBiquadFilter();
    const g = ctx.createGain();
    const an = ctx.createAnalyser();
    const d = new Uint8Array(256);
    s.buffer = audio;
    hi.type = 'highpass';
    hi.frequency.value = 210;
    lo.type = 'lowpass';
    lo.frequency.value = 5200;
    g.gain.value = 1.15;
    an.fftSize = 256;
    s.connect(hi).connect(lo).connect(g).connect(out);
    g.connect(an);
    this.hush();
    voice = s;
    s.start();
    const id = setInterval(() => {
      an.getByteTimeDomainData(d);
      let m = 0;
      for (const v of d) m = Math.max(m, Math.abs(v - 128));
      onLevel?.(m / 90);
    }, 50);
    return new Promise((r) => {
      s.onended = () => {
        clearInterval(id);
        onLevel?.(0);
        r(audio.duration);
      };
    });
  },
};

function pluck(f, at, v) {
  const len = Math.floor(ctx.sampleRate / f);
  const s = ctx.createBufferSource();
  const b = ctx.createBuffer(1, ctx.sampleRate * 2.6, ctx.sampleRate);
  const x = b.getChannelData(0);
  const ring = Float32Array.from({ length: len }, () => Math.random() * 2 - 1);
  let p = 0, last = 0;
  for (let i = 0; i < x.length; i++) {
    const y = ring[p];
    last = 0.996 * (y * 0.52 + ring[(p + 1) % len] * 0.48);
    ring[p] = last;
    x[i] = y;
    p = (p + 1) % len;
  }
  s.buffer = b;
  const g = ctx.createGain();
  g.gain.setValueAtTime(v, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 2.5);
  s.connect(g).connect(out);
  s.start(at);
}

function tone(a, b, len, v, type) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(a, now());
  o.frequency.exponentialRampToValueAtTime(b, now() + len);
  g.gain.setValueAtTime(v, now());
  g.gain.exponentialRampToValueAtTime(0.0001, now() + len);
  o.connect(g).connect(out);
  o.start();
  o.stop(now() + len + 0.02);
}

function hit(v, len, type, f) {
  const s = ctx.createBufferSource();
  const q = ctx.createBiquadFilter();
  const g = ctx.createGain();
  s.buffer = noise;
  q.type = type;
  q.frequency.value = f;
  g.gain.setValueAtTime(v, now());
  g.gain.exponentialRampToValueAtTime(0.0001, now() + len);
  s.connect(q).connect(g).connect(out);
  s.start(0, Math.random());
  s.stop(now() + len + 0.02);
}
