// "Langit Bali": warna langit kartu Hari Ini mengikuti waktu (galang kangin → wengi),
// matahari di busur Tri Sandya, fase bulan dari penanggal/pangelong, dan arah Pancawara (Nawa Sanga).
import { sunsetMinutes } from './sun.js';
import { fromEpochDay } from './engine.js';
import { hm } from './ui.js';

// Pancawara → arah, dewa, warna menurut Dewata Nawa Sanga.
export const PANCAWARA_DIR = [
  { name: 'Umanis', bar: '#FFFFFF', arah: 'Kangin', dewa: 'Iswara', warna: 'Putih', color: '#FFFFFF' },
  { name: 'Paing', bar: '#D23A2E', arah: 'Kelod', dewa: 'Brahma', warna: 'Merah', color: '#D23A2E' },
  { name: 'Pon', bar: '#E8B21E', arah: 'Kauh', dewa: 'Mahadewa', warna: 'Kuning', color: '#E8B21E' },
  { name: 'Wage', bar: '#17151A', arah: 'Kaja', dewa: 'Wisnu', warna: 'Hitam', color: '#17151A' },
  { name: 'Kliwon', bar: 'linear-gradient(90deg,#fff 0 25%,#D23A2E 0 50%,#E8B21E 0 75%,#17151A 0)', arah: 'Madya', dewa: 'Siwa', warna: 'Manca warna', color: 'conic-gradient(#fff 0 25%, #D23A2E 0 50%, #E8B21E 0 75%, #17151A 0)' },
];
export const pancawaraDot = (i, cls = '') => `<i class="pw-dot${cls ? ' ' + cls : ''}" style="background:${PANCAWARA_DIR[i].color}" aria-hidden="true"></i>`;

const PHASES = {
  galang: { label: 'Galang Kangin', grad: ['#27345F', '#7E5384', '#E28E68'], stars: 0.5 },
  semeng: { label: 'Semeng', grad: ['#2D5E9E', '#4C82C1', '#7AA8D6'], clouds: true },
  tengai: { label: 'Tengai', grad: ['#235C9C', '#3B7CC0', '#6BA3D8'], clouds: true },
  sanja: { label: 'Sanja', grad: ['#3D5E94', '#A9776F', '#E3A36E'], clouds: true },
  sandya: { label: 'Sandyakala', grad: ['#2B2856', '#8E4A6C', '#DE7A55'], stars: 0.35 },
  wengi: { label: 'Wengi', grad: ['#0A1330', '#13214A', '#1D2C56'], stars: 1 },
};

export function skyPhase(m, sr, ss) {
  if (m >= sr - 45 && m < sr + 30) return 'galang';
  if (m >= sr + 30 && m < 660) return 'semeng';
  if (m >= 660 && m < 900) return 'tengai';
  if (m >= 900 && m < ss - 30) return 'sanja';
  if (m >= ss - 30 && m < ss + 40) return 'sandya';
  return 'wengi';
}

// Fase bulan: menurut langit Bali (belahan selatan) bulan muda terang di sisi kiri.
export function moonSvg(saka, size = 54) {
  const c = 30, r = 19;
  const lun = saka.lastLunar || saka.lunar[saka.lunar.length - 1];
  let body;
  if (saka.purnama) {
    body = `<circle cx="${c}" cy="${c}" r="${r + 9}" fill="rgba(255,240,200,.22)"/><circle cx="${c}" cy="${c}" r="${r}" fill="#FFF4D6"/>`;
  } else if (saka.tilem) {
    body = `<circle cx="${c}" cy="${c}" r="${r}" fill="rgba(10,16,36,.7)" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>`;
  } else {
    const waning = lun.phase === 'Pangelong';
    const f = waning ? 1 - lun.n / 15 : lun.n / 15;
    const rx = (Math.abs(1 - 2 * f) * r).toFixed(2);
    const s1 = waning ? 1 : 0;
    const s2 = (f < 0.5) === waning ? 0 : 1;
    body = `<circle cx="${c}" cy="${c}" r="${r}" fill="rgba(10,18,40,.45)"/>
      <path d="M${c} ${c - r}A${r} ${r} 0 0 ${s1} ${c} ${c + r}A${rx} ${r} 0 0 ${s2} ${c} ${c - r}Z" fill="#FFF4D6"/>`;
  }
  return `<svg class="moon-ph" viewBox="0 0 60 60" width="${size}" height="${size}" role="img" aria-label="${saka.purnama ? 'Purnama' : saka.tilem ? 'Tilem' : lun.phase + ' ' + lun.n}">
    <circle cx="30" cy="30" r="28" fill="rgba(255,255,255,.12)"/>${body}</svg>`;
}

// Bintang & awan: posisi tetap (deterministik) supaya tidak "lompat" tiap render.
const STARS = [[8, 14], [18, 30], [27, 9], [38, 22], [47, 12], [56, 31], [63, 8], [71, 24], [79, 15], [88, 28], [14, 46], [92, 44], [33, 40], [60, 48]];
function decor(ph) {
  let h = '';
  if (ph.stars) h += STARS.map(([x, y], i) => `<i class="star" style="left:${x}%;top:${y}%;opacity:${(0.35 + (i % 3) * 0.22) * ph.stars};animation-delay:${(i * 0.73) % 4}s"></i>`).join('');
  if (ph.clouds) h += '<i class="cloud c1"></i><i class="cloud c2"></i>';
  return `<div class="sky-decor" aria-hidden="true">${h}</div>`;
}

// Busur Tri Sandya: sumbu waktu dari sebelum terbit s/d setelah terbenam; titik Tri Sandya + matahari.
function sunArc(m, sr, ss, ts) {
  const a0 = Math.min(sr, ts[0]) - 20, a1 = Math.max(ss, ts[ts.length - 1]) + 20;
  const W = 320, H = 70, x0 = 14, x1 = W - 14, base = H - 8, top = 10;
  const pos = (min) => {
    const u = Math.min(1, Math.max(0, (min - a0) / (a1 - a0)));
    return [x0 + (x1 - x0) * u, base - (base - top) * Math.sin(Math.PI * u)];
  };
  let full = '', done = '';
  for (let k = 0; k <= 48; k++) {
    const min = a0 + (a1 - a0) * (k / 48);
    const [x, y] = pos(min);
    const seg = `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    full += seg;
    if (min <= m && m <= ss + 40) done += seg;
  }
  const day = m >= sr && m <= ss;
  const [sx, sy] = pos(Math.min(Math.max(m, sr), ss));
  const ticks = ts.map((t) => { const [x, y] = pos(t); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" class="tk${m >= t ? ' past' : ''}"/>`; }).join('');
  const labels = ts.map((t, i) => { const [x] = pos(t); return `<span style="left:${((x / W) * 100).toFixed(2)}%">${['Pagi', 'Siang', 'Sore'][i] || ''} ${hm(t)}</span>`; }).join('');
  return `<div class="sun-arc">
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${full}" class="track"/>${done ? `<path d="${done}" class="done"/>` : ''}${ticks}
      ${day ? `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="15" class="halo"/><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="7.5" class="sun"/>` : ''}
    </svg><div class="arc-labels">${labels}</div></div>`;
}

export function skyData(t, reg) {
  const { y, m, d } = fromEpochDay(t.civil);
  const ss = sunsetMinutes(y, m, d, reg);
  const key = skyPhase(t.minutes, t.sunrise, ss);
  return { key, ph: PHASES[key], sunset: ss };
}

export function skyParts(t, reg, tsTimes) {
  const s = skyData(t, reg);
  const [g1, g2, g3] = s.ph.grad;
  return {
    ...s,
    style: `--s1:${g1};--s2:${g2};--s3:${g3}`,
    decor: decor(s.ph),
    arc: sunArc(t.minutes, t.sunrise, s.sunset, tsTimes),
  };
}
