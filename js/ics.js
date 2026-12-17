// Penulis iCalendar (.ics) — format sama dengan aplikasi asli (acara seharian + VALARM).
const enc = new TextEncoder();
function line(out, s) {
  let cur = 0, cont = false, buf = '';
  for (const ch of s) {
    const n = enc.encode(ch).length;
    if (cur + n > (cont ? 74 : 75) && cur > 0) { buf += '\r\n '; cur = 0; cont = true; }
    buf += ch; cur += n;
  }
  out.push(buf + '\r\n');
}
export const icsEscape = (t) => t.replaceAll('\\', '\\\\').replaceAll('\r\n', '\\n').replaceAll('\n', '\\n').replaceAll('\r', '\\n').replaceAll(';', '\\;').replaceAll(',', '\\,');
const ymd = (iso) => iso.replaceAll('-', '');
const nextIso = (iso) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };

export function alarmTrigger(daysBefore, hour) {
  const h = Math.min(23, Math.max(0, hour | 0));
  if (daysBefore === 0 && h === 0) return 'PT0S';
  if (daysBefore === 0) return `PT${h}H`;
  if (h === 0) return `-P${daysBefore}D`;
  if (daysBefore === 1) return `-PT${24 - h}H`;
  return `-P${daysBefore - 1}DT${24 - h}H`;
}

// events: [{ uid, date:'YYYY-MM-DD', title, description, location, reminders:[hariSebelum], hour }]
export function buildIcs(calendarName, events) {
  const out = [];
  for (const s of ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KalenderBali//CoreEngine//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH']) line(out, s);
  line(out, 'X-WR-CALNAME:' + icsEscape(calendarName));
  for (const e of events) {
    line(out, 'BEGIN:VEVENT');
    line(out, 'UID:' + icsEscape(e.uid));
    line(out, 'DTSTAMP:' + ymd(e.date) + 'T000000Z');
    line(out, 'DTSTART;VALUE=DATE:' + ymd(e.date));
    line(out, 'DTEND;VALUE=DATE:' + ymd(nextIso(e.date)));
    line(out, 'SUMMARY:' + icsEscape(e.title));
    if (e.description && e.description.trim()) line(out, 'DESCRIPTION:' + icsEscape(e.description));
    if (e.location && e.location.trim()) line(out, 'LOCATION:' + icsEscape(e.location));
    line(out, 'TRANSP:TRANSPARENT');
    for (const d of [...new Set(e.reminders || [])].filter((x) => x >= 0)) {
      line(out, 'BEGIN:VALARM');
      line(out, 'ACTION:DISPLAY');
      line(out, 'DESCRIPTION:' + icsEscape(e.title));
      line(out, 'TRIGGER:' + alarmTrigger(d, e.hour || 0));
      line(out, 'END:VALARM');
    }
    line(out, 'END:VEVENT');
  }
  line(out, 'END:VCALENDAR');
  return out.join('');
}
export function slugify(s) {
  const r = s.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  return r || 'item';
}
