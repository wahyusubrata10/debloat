// Ruang Keluarga: avatar inisial (warna Pancawara weton), cincin siklus otonan 210 hari,
// pengelompokan profil per keluarga, dan garis waktu otonan satu siklus ke depan.
import { otonanIndex, nextOtonan, pawukonByIndex, dayInfo } from './cal.js';
import { data } from './store.js';
import { esc, BULAN, relDays, fmtDate } from './ui.js';
import { PANCAWARA_DIR } from './sky.js';

export const initials = (name) => {
  const w = String(name || '?').trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] || '?') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
};
export const familyName = (o) => (o.family || '').trim() || 'Keluarga';

/** Avatar bulat: warna = warna Pancawara weton; frac (0..1) = cincin perjalanan menuju otonan. */
export function avatar(o, { size = 46, frac = null, cls = '' } = {}) {
  const pw = pawukonByIndex(otonanIndex(o));
  const pi = pw.pancawara.i;
  const r = size / 2 - 2, c = 2 * Math.PI * r;
  const ring = frac == null ? '' : `<svg class="av-ring" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="fg" style="stroke-dasharray:${(c * frac).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`;
  return `<span class="av pw${pi}${cls ? ' ' + cls : ''}" style="--av:${size}px;--avbg:${PANCAWARA_DIR[pi].color}" aria-hidden="true">${ring}<span class="av-in">${esc(initials(o.name))}</span></span>`;
}

export function members(fromEd) {
  return data().otonan.map((o) => {
    const nx = nextOtonan(o, fromEd, 1)[0];
    const days = nx.ed - fromEd;
    return { o, nx, days, frac: days === 0 ? 1 : (210 - days) / 210, pw: pawukonByIndex(otonanIndex(o)) };
  });
}

export function groups(fromEd) {
  const map = new Map();
  for (const m of members(fromEd)) {
    const k = familyName(m.o);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(m);
  }
  for (const arr of map.values()) arr.sort((a, b) => a.days - b.days);
  return [...map.entries()].sort((a, b) => a[1][0].days - b[1][0].days);
}

/** Garis waktu satu siklus (210 hari): setiap anggota tepat muncul sekali. */
export function timelineHtml(fromEd) {
  const ms = members(fromEd).sort((a, b) => a.days - b.days);
  if (!ms.length) return '';
  const pct = (d) => (d / 210) * 100;
  // Penanda bulan.
  let ticks = '';
  for (let d = 1; d < 210; d++) {
    const i = dayInfo(fromEd + d);
    if (i.d === 1) ticks += `<span class="ft-tick" style="left:${pct(d).toFixed(2)}%"><b>${BULAN[i.m - 1].slice(0, 3)}</b></span>`;
  }
  // Tumpuk avatar yang berdekatan.
  const lanes = [];
  const pins = ms.map((m) => {
    let lane = 0;
    while (lanes[lane] != null && pct(m.days) - lanes[lane] < 9) lane++;
    lanes[lane] = pct(m.days);
    return `<button class="ft-pin${m.days <= 7 ? ' soon' : ''}" style="left:${pct(m.days).toFixed(2)}%;--lane:${lane}" data-agenda="OTONAN" data-id="${m.o.uuid}" data-ed="${m.nx.ed}"
      aria-label="Otonan ${esc(m.o.name)}, ${esc(fmtDate(m.nx.ed))}, ${esc(relDays(m.nx.ed, fromEd))}">${avatar(m.o, { size: 30 })}<span class="ft-d">${dayInfo(m.nx.ed).d}/${dayInfo(m.nx.ed).m}</span></button>`;
  }).join('');
  const h = 64 + Math.max(0, lanes.length - 1) * 40;
  return `<div class="card pad ftl">
    <div class="ftl-h"><b>Satu siklus otonan</b><span class="small muted">210 hari ke depan · setiap orang tepat sekali</span></div>
    <div class="ft" style="height:${h}px"><span class="ft-line"></span><span class="ft-now">Hari ini</span>${ticks}${pins}</div></div>`;
}
