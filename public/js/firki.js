// The link you send to the friend who holds your string. The whole plan is squeezed into the part after the #,
// which browsers never send to a server, so nobody but the two of you ever has it.
import { LANGS } from './i18n.js';

const MARK = '#firki=';
const cut = (s, n) => String(s ?? '').trim().slice(0, n);

async function squeeze(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/** plan: { name, resolution, lang, plans: [{ day, title, caller, hold, back }] } */
export async function toLink(plan, origin) {
  const small = {
    n: plan.name,
    r: plan.resolution,
    l: plan.lang,
    p: plan.plans.map((p) => ({ d: p.day, t: p.title, c: p.caller, h: p.hold || '', b: p.back || '' })),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(small));
  const text = btoa(String.fromCharCode(...await squeeze(bytes, new CompressionStream('deflate-raw'))));
  return `${origin}/${MARK}${text.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')}`;
}

/** Anyone can edit a link, so everything in it is checked and trimmed. Null if it is not one of ours. */
export async function fromLink(hash) {
  if (!hash.startsWith(MARK)) return null;
  try {
    const raw = atob(hash.slice(MARK.length).replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = await squeeze(
      Uint8Array.from(raw, (c) => c.charCodeAt(0)),
      new DecompressionStream('deflate-raw'),
    );
    if (bytes.length > 20_000) return null;
    const d = JSON.parse(new TextDecoder().decode(bytes));
    const plans = (Array.isArray(d.p) ? d.p : []).slice(0, 15).flatMap((p) => {
      const day = Number(p.d);
      if (!Number.isInteger(day) || day < 0 || day > 363) return [];
      return [
        { day, title: cut(p.t, 60), caller: cut(p.c, 40), hold: cut(p.h, 160), back: cut(p.b, 160) },
      ];
    });
    const lang = LANGS.some((l) => l.code === d.l) ? d.l : 'en-IN';
    return plans.length ? { name: cut(d.n, 30), resolution: cut(d.r, 80), lang, plans } : null;
  } catch {
    return null;
  }
}
