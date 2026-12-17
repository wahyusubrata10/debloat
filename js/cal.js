// Fasad data harian: menggabungkan pawukon, saka, rahinan & libur dengan cache.
import { toEpochDay, fromEpochDay, isoOf, pawukonOf, pawukonIndex, pawukonByIndex, sakaOf, dayOfWeek } from './engine.js';
import { rahinanOf } from './rahinan.js';
import { holidaysOf } from './holidays.js';
import { sunriseMinutes, nowIn, REGIONS } from './sun.js';
import { settings } from './store.js';

const cache = new Map();
let cacheKey = '';
export function resetCache() { cache.clear(); }

export function dayInfo(ed) {
  const st = settings();
  const key = `${st.pengalantaka}|${st.showCuti}|${st.showDispensasi}`;
  if (key !== cacheKey) { cache.clear(); cacheKey = key; }
  let d = cache.get(ed);
  if (d) return d;
  const mode = st.pengalantaka;
  const sakaFn = (e) => sakaOf(e, mode);
  const { y, m, d: dd } = fromEpochDay(ed);
  const pawukon = pawukonOf(ed);
  const saka = sakaFn(ed);
  const rahinan = rahinanOf(ed, pawukon, sakaFn);
  const holidays = holidaysOf(y, m, dd, rahinan, { cuti: st.showCuti, dispensasi: st.showDispensasi });
  d = { ed, iso: isoOf(ed), y, m, d: dd, dow: dayOfWeek(ed), pawukon, saka, rahinan, holidays,
    isHoliday: holidays.some((h) => h.kind === 'NASIONAL') || dayOfWeek(ed) === 0 };
  if (cache.size > 4000) cache.clear();
  cache.set(ed, d);
  return d;
}

export function region() { return REGIONS[settings().region] || REGIONS.DENPASAR_BALI; }

// Hari ini (tanggal sipil zona terpilih) & hari Bali efektif (Endag Surya).
export function today(now = new Date()) {
  const r = region();
  const t = nowIn(r, now);
  const civil = toEpochDay(t.y, t.m, t.d);
  const sunrise = sunriseMinutes(t.y, t.m, t.d, r);
  const beforeSunrise = t.minutes < sunrise;
  const bali = settings().endagSurya && beforeSunrise ? civil - 1 : civil;
  return { civil, bali, minutes: t.minutes, sunrise, beforeSunrise };
}

export function wetonLabel(p) { return `${p.saptawara.name} ${p.pancawara.name} ${p.wuku.name}`; }

// Otonan: indeks pawukon dari profil
export function otonanIndex(o) {
  if (o.inputMode === 'WETON') return (o.wukuIndex ?? 0) * 7 + (o.saptawaraIndex ?? 0);
  return pawukonIndex(otonanBirthEd(o));
}
export function otonanBirthEd(o) {
  if (o.inputMode === 'WETON') return null;
  const ed = toEpochDay(o.birthYear, o.birthMonth, o.birthDay);
  return o.bornBeforeSunrise ? ed - 1 : ed;
}
export function nextOtonan(o, fromEd, count = 3) {
  const idx = otonanIndex(o);
  const first = fromEd + ((idx - pawukonIndex(fromEd)) % 210 + 210) % 210;
  const birth = otonanBirthEd(o);
  return Array.from({ length: count }, (_, i) => {
    const ed = first + i * 210;
    return { ed, n: birth != null ? Math.round((ed - birth) / 210) : null };
  });
}
export { pawukonByIndex };
