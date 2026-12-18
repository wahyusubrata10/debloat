// Tampilan Setahun: 12 bulan mini dengan warna hari raya, libur, Purnama & Tilem.
// Cubit (pinch) di kalender bulanan → setahun; ketuk bulan mini → kembali memperbesar ke bulan itu.
import { dayInfo, today } from '../cal.js';
import { toEpochDay, daysInMonth, dayOfWeek } from '../engine.js';
import { settings } from '../store.js';
import { esc, BULAN } from '../ui.js';
import { FESTIVAL, festivalOf } from '../festival.js';

const INIT = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
const BIG = new Set(['NYEPI', 'SIWARATRI', 'PAGERWESI', 'GALUNGAN', 'KUNINGAN', 'SARASWATI']);

export function yearHtml(y) {
  const t = today();
  const ws = settings().weekStart || 0;
  const dark = document.documentElement.dataset.theme === 'dark';
  const head = Array.from({ length: 7 }, (_, i) => (i + ws) % 7).map((d) => `<b class="${d === 0 ? 's' : ''}">${INIT[d]}</b>`).join('');
  const now = dayInfo(t.civil);
  let months = '';
  const big = [];
  for (let m = 1; m <= 12; m++) {
    const first = toEpochDay(y, m, 1), n = daysInMonth(y, m);
    const lead = (dayOfWeek(first) - ws + 7) % 7;
    let cells = '<i class="o"></i>'.repeat(lead);
    for (let d = 1; d <= n; d++) {
      const ed = first + d - 1;
      const info = dayInfo(ed);
      const fest = festivalOf(info.rahinan);
      const major = !fest && info.rahinan.some((r) => r.category === 'MAJOR_HOLIDAY' && r.type !== 'BANYU_PINARUH' && r.type !== 'SOMA_RIBEK' && r.type !== 'SABUH_MAS');
      const cls = [info.isHoliday && 's', ed === t.civil && 't', fest && 'f', major && 'mj', info.saka.purnama && 'pu', info.saka.tilem && 'ti'].filter(Boolean).join(' ');
      const fv = fest ? FESTIVAL[fest].cell[dark ? 'dark' : 'light'] : null;
      cells += `<i${cls ? ` class="${cls}"` : ''}${fv ? ` style="--fbg:${fv[0]};--fb:${fv[1]}"` : ''}>${d}</i>`;
      for (const r of info.rahinan) if (BIG.has(r.type)) big.push({ ed, r, fest });
    }
    const cur = now.y === y && now.m === m;
    months += `<button class="ym${cur ? ' cur' : ''}" data-ym="${y}-${m}" data-key="ym-${y}-${m}" aria-label="${BULAN[m - 1]} ${y}">
      <span class="ym-t">${BULAN[m - 1]}</span><span class="ym-h">${head}</span><span class="ym-g">${cells}</span></button>`;
  }
  const libur = [];
  for (let ed = toEpochDay(y, 1, 1), end = toEpochDay(y, 12, 31); ed <= end; ed++) if (dayInfo(ed).holidays.some((h) => h.kind === 'NASIONAL')) libur.push(ed);
  return `<div class="year-wrap"><div class="year-grid" data-key="yg-${y}">${months}</div></div>
    <div class="legend">
      <span><i class="sw" style="background:${FESTIVAL.GALUNGAN.cell[dark ? 'dark' : 'light'][0]};box-shadow:0 0 0 1.5px ${FESTIVAL.GALUNGAN.cell[dark ? 'dark' : 'light'][1]} inset"></i> Galungan · Kuningan · Nyepi</span>
      <span><i class="sw" style="background:var(--pastel-gold);box-shadow:0 0 0 1px var(--line) inset"></i> Hari raya</span>
      <span><b style="color:var(--holiday)">12</b> Libur / Minggu</span>
      <span><span class="mk"><i class="purnama"></i></span> Purnama</span><span><span class="mk"><i class="tilem"></i></span> Tilem</span>
    </div>
    <div class="section-title">Hari Raya ${y} <span class="muted" style="text-transform:none;letter-spacing:0">· ${libur.length} hari libur nasional</span></div>
    <div class="yr-big">${big.map(({ ed, r, fest }) => {
      const i = dayInfo(ed);
      return `<button class="yb${fest ? ' f' : ''}" data-ed="${ed}"${fest ? ` style="--fbg:${FESTIVAL[fest].cell[dark ? 'dark' : 'light'][0]};--fb:${FESTIVAL[fest].cell[dark ? 'dark' : 'light'][1]}"` : ''}>
        <span class="yb-d">${i.d} ${esc(BULAN[i.m - 1].slice(0, 3))}</span><span class="yb-t">${esc(r.title.replace('Hari Raya ', '').replace('Hari Suci ', ''))}</span></button>`;
    }).join('')}</div>
    <p class="small muted center mt12">Ketuk bulan untuk memperbesar · cubit kalender bulanan untuk kembali ke tampilan setahun.</p>`;
}
