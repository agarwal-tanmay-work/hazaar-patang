// A calendar file with two reminders for each planned day: the evening before, and the morning after, which is the one that matters.
const pad = (n) => String(n).padStart(2, '0');

const ymd = (day) => {
  const d = new Date(Date.UTC(2027, 0, 1 + day));
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
};

const safe = (s) => String(s).replace(/\\n/g, '\n')
  .replace(/[\\;,]/g, (c) => `\\${c}`)
  .replace(/\n/g, '\\n');

/** Calendar lines may not pass 75 bytes, and an Indian letter takes three, so fold by bytes and never inside a letter. */
export function fold(line) {
  const enc = new TextEncoder(), out = [];
  let cur = '', size = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (size + n > 73) {
      out.push(cur);
      cur = ' ';
      size = 1;
    }
    cur += ch;
    size += n;
  }
  out.push(cur);
  return out.join('\r\n');
}

function event({ day, id, title, body, alarm }, now) {
  return [
    'BEGIN:VEVENT',
    `UID:${id}-${day}@hazaar-patang`,
    `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${ymd(day)}`,
    `DTEND;VALUE=DATE:${ymd(day + 1)}`,
    `SUMMARY:${safe(title)}`,
    `DESCRIPTION:${safe(body)}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${safe(title)}`,
    `TRIGGER:${alarm}`,
    'END:VALARM',
    'END:VEVENT',
  ];
}

const calendar = (events, stamp) => {
  const now = `${stamp.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hazaar Patang//2027//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events.flatMap((e) => event(e, now)),
    'END:VCALENDAR',
  ];
  return `${lines.map(fold).join('\r\n')}\r\n`;
};

/** For you: the evening before each planned day, and the morning after it. */
export function makeCalendar(plans, t, stamp = new Date()) {
  return calendar(plans.flatMap((p) => [p.hold && {
          day: p.day,
          id: `${p.id}-day`,
          title: t('calTitle', { title: p.title }),
          body: t('calBody', { who: p.caller, hold: p.hold, back: p.back || '' }),
          alarm: '-PT3H',
        }, p.back && {
          day: p.day + 1,
          id: `${p.id}-after`,
          title: t('calNext', { title: p.title }),
          body: t('calNextBody', { back: p.back }),
          alarm: 'PT7H',
        }].filter(Boolean)), stamp);
}

/** For the friend who holds your string: one question, on the morning it matters. */
export function friendCalendar(plans, name, t, stamp = new Date()) {
  return calendar(plans.map((p) => ({
      day: p.day + 1,
      id: `ask-${p.day}`,
      title: t('friendCalTitle', { name }),
      body: t('friendCalBody', { title: p.title, back: p.back || p.hold || '' }),
      alarm: 'PT9H',
    })), stamp);
}
