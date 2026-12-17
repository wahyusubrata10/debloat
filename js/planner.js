// Perencana long weekend / saran cuti (port algoritma aplikasi asli).
// holidaysFn(y,m,d) -> daftar libur (dari holidaysOf). maxLeave 0..2.
import { toEpochDay, fromEpochDay } from './engine.js';

export function longWeekendPlans(year, holidaysFn, fromEd = null) {
  const start = toEpochDay(year, 1, 1) - 7, end = toEpochDay(year, 12, 31) + 7;
  const n = end - start + 1;
  const days = [], hol = [], off = [];
  for (let i = 0; i < n; i++) {
    const ed = start + i, { y, m, d } = fromEpochDay(ed);
    const h = holidaysFn(y, m, d);
    const dow = (((ed + 3) % 7) + 7) % 7 + 1; // 1=Senin..7=Minggu
    days.push(ed); hol.push(h); off.push(dow >= 6 || h.length > 0);
  }
  const plans = [];
  for (let k = 0; k <= 2; k++) {
    let used = 0, lo = 0;
    for (let hi = 0; hi < n; hi++) {
      if (!off[hi]) used++;
      while (used > k && lo <= hi) { if (!off[lo]) used--; lo++; }
      const rightEdge = hi === n - 1 || !off[hi + 1];
      const leftEdge = lo === 0 || !off[lo - 1];
      const len = hi - lo + 1;
      if (!(rightEdge && leftEdge && len >= 3 && used === k)) continue;
      const leave = [];
      const hs = [];
      for (let i = lo; i <= hi; i++) { if (!off[i]) leave.push(days[i]); hs.push(...hol[i].map((h) => ({ ...h, ed: days[i] }))); }
      if (!hs.length) continue;
      if (fromEpochDay(days[hi]).y < year || fromEpochDay(days[lo]).y > year) continue;
      if (leave.some((e) => e === days[lo] || e === days[hi])) continue;
      plans.push({ start: days[lo], end: days[hi], totalDaysOff: len, leave, holidays: hs });
    }
  }
  const seen = new Set();
  return plans
    .filter((p) => { const key = p.start + ':' + p.end; if (seen.has(key)) return false; seen.add(key); return true; })
    .filter((p) => fromEd === null || p.end >= fromEd)
    .sort((a, b) => a.start - b.start || a.leave.length - b.leave.length);
}
