// A photo of last year's list, a gym card or a statement. Document AI reads it, and plain code finds the month it all stopped.
import { api, charge, UserError } from '../lib/http.js';
import { extract } from '../lib/sarvam.js';
import { evidenceSchema } from '../lib/prompts.js';
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'application/pdf': 'pdf' };

/** The month after which a year of entries goes quiet, or 0 if we cannot tell. */
export function quitMonth(dates, year = 2026) {
  const months = new Array(12).fill(0);
  for (const d of dates || []) {
    const m = /^(\d{4})-(\d{2})/.exec(d?.date || '');
    if (m && Number(m[1]) === year && +m[2] >= 1 && +m[2] <= 12) months[+m[2] - 1]++;
  }
  const last = months.findLastIndex((n) => n > 0);
  return last < 0 || last >= 10 ? 0 : last + 1;
}

export default api(async ({ file, type, lang }) => {
  if (!TYPES[type]) throw new UserError(400, 'bad_file', 'Send a photo or a PDF.');
  const buf = Buffer.from(String(file || ''), 'base64');
  if (buf.length < 1000) throw new UserError(400, 'bad_file', 'That file looks empty.');
  charge(2);
  const r = await extract({
      file: buf,
      type,
      name: `page.${TYPES[type]}`,
      schema: evidenceSchema,
      lang,
      instructions: 'Write dates as YYYY-MM-DD. Ignore account numbers, balances, phone numbers and names of people.',
    }) || {};
  return {
    kind: r.kind || 'other',
    resolutions: (r.resolutions || []).slice(0, 6),
    visits: (r.dates || []).length,
    quitMonth: quitMonth(r.dates),
  };
});
