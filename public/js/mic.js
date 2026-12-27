// Hold to speak. Records plain 16 kHz WAV, which every Sarvam endpoint accepts, and notes when the voice actually began.
const TAP =
  `registerProcessor('tap', class extends AudioWorkletProcessor { process(i) { const x = i[0][0]; if (x) this.port.postMessage(x.slice(0)); return true; } })`;
let ctx, stream;
export const micAllowed = () => Boolean(
  navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode,
);

export async function record({ onLevel, maxSeconds = 28, onFull } = {}) {
  stream = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });
  ctx = new AudioContext();
  if (ctx.state === 'suspended') await ctx.resume();
  const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }));
  await ctx.audioWorklet.addModule(url);
  URL.revokeObjectURL(url);
  const src = ctx.createMediaStreamSource(stream);
  const tap = new AudioWorkletNode(ctx, 'tap');
  const chunks = [];
  const began = performance.now();
  let frames = 0;
  let floor = 0.004;
  let voiceAt = null;
  let loud = 0;
  tap.port.onmessage = ({ data }) => {
    chunks.push(data);
    frames += data.length;
    let e = 0;
    for (const v of data) e += v * v;
    const rms = Math.sqrt(e / data.length);
    if (voiceAt === null) {
      if (rms > Math.max(0.014, floor * 3.2)) {
        if (++loud > 7) voiceAt = performance.now() - 8 * data.length * 1000 / ctx.sampleRate;
      } else {
        loud = 0;
        floor = floor * 0.97 + rms * 0.03;
      }
    }
    onLevel?.(Math.min(1, rms * 9));
    if (frames / ctx.sampleRate > maxSeconds) onFull?.();
  };
  src.connect(tap);
  const rate = ctx.sampleRate;
  return async () => {
    src.disconnect();
    stream.getTracks().forEach((x) => x.stop());
    await ctx.close();
    const all = new Float32Array(frames);
    let o = 0;
    for (const x of chunks) {
      all.set(x, o);
      o += x.length;
    }
    return { wav: toWav(resample(all, rate, 16000), 16000), seconds: frames / rate, voiceAt, began };
  };
}

export function resample(x, from, to) {
  if (from === to) return x;
  const step = from / to, out = new Float32Array(Math.floor(x.length / step));
  for (let i = 0; i < out.length; i++) {
    const a = Math.floor(i * step);
    const b = Math.max(a + 1, Math.floor((i + 1) * step));
    let s = 0;
    for (let j = a; j < b && j < x.length; j++) s += x[j];
    out[i] = s / (b - a);
  }
  return out;
}

export function toWav(x, rate) {
  const b = new DataView(new ArrayBuffer(44 + x.length * 2));
  const s = (o, v) => [...v].forEach((ch, i) => b.setUint8(o + i, ch.charCodeAt(0)));
  s(0, 'RIFF');
  b.setUint32(4, 36 + x.length * 2, true);
  s(8, 'WAVEfmt ');
  b.setUint32(16, 16, true);
  b.setUint16(20, 1, true);
  b.setUint16(22, 1, true);
  b.setUint32(24, rate, true);
  b.setUint32(28, rate * 2, true);
  b.setUint16(32, 2, true);
  b.setUint16(34, 16, true);
  s(36, 'data');
  b.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) {
    b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
  }
  return new Uint8Array(b.buffer);
}

export function base64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 32768) {
    s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  }
  return btoa(s);
}
