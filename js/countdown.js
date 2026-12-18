// Hitung mundur hari raya + rangkaiannya (Galungan → Kuningan, Nyepi).
// Galungan: tampil 5 hari sebelum Tumpek Wariga (G-30) s/d sehari sebelum Kuningan (G+9). Penjor "tumbuh" sampai Penampahan.
// Nyepi: tampil 30 hari sebelumnya s/d sehari sebelum Nyepi.
import { dayInfo } from './cal.js';
import { FESTIVAL } from './festival.js';
import { esc, fmtDate, relDays, sheet } from './ui.js';
import { icon } from './icons.js';
import { patraCorner } from './patra.js';

const GAL_TYPES = ['TUMPEK_WARIGA', 'SUGIHAN_JAWA', 'SUGIHAN_BALI', 'PENYEKEBAN', 'PENYAJAN', 'PENAMPAHAN_GALUNGAN', 'GALUNGAN',
  'UMANIS_GALUNGAN', 'PEMARIDAN_GURU', 'ULIHAN', 'PEMACEKAN_AGUNG', 'PENAMPAHAN_KUNINGAN', 'KUNINGAN'];
const NOTES = {
  TUMPEK_WARIGA: 'Awal rangkaian, 25 hari sebelum Galungan',
  PENAMPAHAN_GALUNGAN: 'Penjor dipasang',
  GALUNGAN: 'Kemenangan Dharma',
  KUNINGAN: 'Tamiang & endongan',
  PENGERUPUKAN: 'Tawur Kesanga · ogoh-ogoh',
  NYEPI: 'Catur Brata Penyepian',
  NGEMBAK_GENI: 'Dharma Shanti',
};
const SHORT = { PENAMPAHAN_GALUNGAN: 'Penampahan', PENAMPAHAN_KUNINGAN: 'Penampahan Kuningan', GALUNGAN: 'Galungan', KUNINGAN: 'Kuningan', TUMPEK_WARIGA: 'Tumpek Wariga', NYEPI: 'Nyepi', PENGERUPUKAN: 'Pengerupukan' };

function findType(from, to, type) {
  for (let ed = from; ed <= to; ed++) if (dayInfo(ed).rahinan.some((r) => r.type === type)) return ed;
  return null;
}
function collect(from, to, types) {
  const out = [];
  for (let ed = from; ed <= to; ed++) {
    for (const r of dayInfo(ed).rahinan) if (types.includes(r.type)) out.push({ ed, type: r.type, title: r.title, short: SHORT[r.type] || r.title, note: NOTES[r.type] || '' });
  }
  return out;
}

/** Data hitung mundur untuk hari Bali `today`, atau null bila tidak dalam masa rangkaian. */
export function festivalCountdown(today) {
  const g = findType(today - 9, today + 30, 'GALUNGAN');
  if (g != null && today >= g - 30 && today <= g + 9) {
    const steps = collect(g - 25, g + 10, GAL_TYPES);
    const k = g + 10;
    const toKuningan = today >= g;
    const target = toKuningan ? k : g;
    return {
      kind: toKuningan ? 'KUNINGAN' : 'GALUNGAN',
      label: toKuningan ? 'Menuju Kuningan' : 'Menuju Galungan',
      title: 'Rangkaian Galungan & Kuningan',
      target, days: target - today, steps,
      grow: toKuningan ? 1 : Math.min(1, Math.max(0.06, (today - (g - 25)) / 24)),
    };
  }
  const n = findType(today + 1, today + 30, 'NYEPI');
  if (n != null) {
    const steps = collect(n - 1, n + 1, ['PENGERUPUKAN', 'NYEPI', 'NGEMBAK_GENI']);
    steps.unshift({ ed: null, type: 'MELASTI', short: 'Melasti', title: 'Melasti', note: 'Beberapa hari sebelum Nyepi · tanggalnya menurut desa masing-masing' });
    return { kind: 'NYEPI', label: 'Menuju Nyepi', title: 'Rangkaian Nyepi', target: n, days: n - today, steps, grow: 1, saka: dayInfo(n).saka.year };
  }
  return null;
}

const when = (ed, today) => (ed == null ? 'Tanggal menurut desa' : ed === today ? 'Hari ini' : relDays(ed, today));

/** Kartu ringkas untuk beranda. */
export function countdownCard(cd, today) {
  const f = FESTIVAL[cd.kind];
  const upcoming = cd.steps.filter((s) => s.ed == null || s.ed >= today);
  const main = upcoming.find((s) => s.ed === cd.target);
  let list = upcoming.filter((s) => s !== main).slice(0, 3);
  if (main) list = [...list.filter((s) => s.ed == null || s.ed < main.ed), main];
  const after = upcoming.find((s) => s.type === 'KUNINGAN' && s !== main);
  if (after && !list.includes(after)) list.push(after);
  const big = cd.days === 1 ? 'Besok' : String(cd.days);
  return `<section class="countdown" style="--g1:${f.grad[0]};--g2:${f.grad[1]};--g3:${f.grad[2]};--fa:${f.accent};--fb:${f.border}" data-countdown role="button" tabindex="0" aria-label="${esc(cd.label)}, ${cd.days} hari lagi. Buka rangkaian.">
    <canvas class="fx" data-fest="${cd.kind}" data-grow="${cd.grow.toFixed(3)}" aria-hidden="true"></canvas>${patraCorner('bl', 'on-dark')}
    <div class="cd-k">${esc(cd.label)}${cd.saka ? ` · Saka ${cd.saka}` : ''}</div>
    <div class="cd-n"><b>${big}</b>${cd.days === 1 ? '' : '<span>hari lagi</span>'}</div>
    <ol class="cd-steps">${list.map((s) => `<li class="${s.ed === cd.target || s.type === 'KUNINGAN' || s.type === 'NYEPI' ? 'main' : ''}${s.ed === today ? ' now' : ''}">
      <span class="dot"></span><span><b>${esc(s.short)}</b><small>${s.ed != null ? esc(fmtDate(s.ed, { short: true, year: false })) + ' · ' : ''}${esc(when(s.ed, today))}</small></span></li>`).join('')}</ol>
    <span class="cd-more">Rangkaian lengkap ›</span>
  </section>`;
}

/** Lembar lini masa rangkaian lengkap. */
export function openCountdown(cd, today, openDay) {
  const rows = cd.steps.map((s) => {
    const st = s.ed == null ? 'info' : s.ed < today ? 'past' : s.ed === today ? 'now' : 'next';
    const inner = `<span class="tl-dot"></span><span class="grow"><span class="title">${esc(s.title)}</span>
      <div class="meta">${s.ed != null ? esc(fmtDate(s.ed, { year: false })) : ''}${s.note ? `${s.ed != null ? ' · ' : ''}${esc(s.note)}` : ''}</div></span>
      <span class="end">${esc(st === 'past' ? 'Lewat' : when(s.ed, today))}</span>`;
    return `<li class="tl-row ${st}${['GALUNGAN', 'KUNINGAN', 'NYEPI'].includes(s.type) ? ' main' : ''}">${s.ed != null ? `<button class="row" data-day="${s.ed}">${inner}</button>` : `<div class="row static">${inner}</div>`}</li>`;
  }).join('');
  sheet(cd.title, `<ul class="list timeline">${rows}</ul>
    <button class="btn block mt12 card-cta" data-card>${icon('jepun')} Kirim Kartu Ucapan ${cd.kind === 'NYEPI' ? 'Nyepi' : 'Galungan & Kuningan'}</button>
    <p class="small muted center mt12">Ketuk tahap untuk melihat rincian harinya.</p>`, {
    onMount(body, close) {
      body.addEventListener('click', async (e) => {
        if (e.target.closest('[data-card]')) { (await import('./card.js')).openCard({ kind: cd.kind === 'NYEPI' ? 'NYEPI' : 'GALUNGAN_KUNINGAN', ed: cd.target }); return; }
        const d = e.target.closest('[data-day]');
        if (d) openDay(+d.dataset.day, { from: d });
      });
    },
  });
}
