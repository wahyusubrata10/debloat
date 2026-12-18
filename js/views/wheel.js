// Roda Pawukon: 30 wuku × 7 hari = 210 hari dalam satu lingkaran yang bisa diputar.
// Cincin luar: nama wuku. Cincin dalam: 210 hari (rahinan pawukon diwarnai). Jarum: hari ini.
// Penanda keluarga: otonan anggota keluarga. Wuku terpilih selalu di puncak (di bawah penunjuk).
import { dayInfo, today, otonanIndex, wetonLabel, pawukonByIndex } from '../cal.js';
import { WUKU, pawukonIndex } from '../engine.js';
import { data } from '../store.js';
import { esc, fmtDate, relDays } from '../ui.js';
import { CATEGORY } from '../rahinan.js';

const SEG = 12; // derajat per wuku
const DAY = 360 / 210;
const SAKA_TYPES = new Set(['NYEPI', 'SIWARATRI', 'PENGERUPUKAN', 'NGEMBAK_GENI', 'PURNAMA', 'TILEM']);
const rad = (d) => (d * Math.PI) / 180;
const pt = (r, a) => [r * Math.sin(rad(a)), -r * Math.cos(rad(a))];
const f = (n) => n.toFixed(2);
function arc(r0, r1, a0, a1) {
  const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0);
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M${f(x0)} ${f(y0)}A${r1} ${r1} 0 ${big} 1 ${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}A${r0} ${r0} 0 ${big} 0 ${f(x3)} ${f(y3)}Z`;
}
export const rotFor = (w) => -(w * SEG + SEG / 2);

// Rahinan pawukon (tidak bergantung sasih) untuk indeks 0..209, dihitung dari siklus berjalan.
let pwCache = null, pwKey = -1;
function pawukonRahinan(t) {
  const start = t - pawukonIndex(t);
  if (pwCache && pwKey === start) return pwCache;
  pwCache = Array.from({ length: 210 }, (_, i) => dayInfo(start + i).rahinan.filter((r) => !SAKA_TYPES.has(r.type)));
  pwKey = start;
  return pwCache;
}
const tone = (rs) => {
  if (rs.some((r) => r.category === 'MAJOR_HOLIDAY')) return 'maj';
  if (rs.some((r) => r.category === 'GALUNGAN_SERIES')) return 'gal';
  if (rs.some((r) => r.category === 'TUMPEK')) return 'tum';
  if (rs.some((r) => r.type === 'KAJENG_KLIWON' || r.type === 'BUDA_KLIWON' || r.type === 'ANGGARA_KASIH')) return 'kk';
  return '';
};

function labelAttrs(i, rot) {
  const a = (((i * SEG + SEG / 2 + rot) % 360) + 360) % 360;
  const flip = a > 180;
  return { transform: `rotate(${f(flip ? a + 90 : a - 90)})`, x: flip ? -124 : 124, anchor: flip ? 'end' : 'start' };
}
function family() {
  return data().otonan.map((o) => ({ o, idx: otonanIndex(o), ini: (o.name.trim()[0] || '?').toUpperCase() }));
}
function famAttrs(idx, rot) {
  const a = idx * DAY + DAY / 2 + rot;
  const [x, y] = pt(84, a);
  return { x: f(x), y: f(y) };
}

export function wheelHtml(sel, rot) {
  const t = today().bali;
  const ti = pawukonIndex(t);
  const pr = pawukonRahinan(t);
  let segs = '', days = '', labels = '', fam = '';
  for (let w = 0; w < 30; w++) {
    segs += `<path class="ws${w === sel ? ' on' : ''}${w === Math.floor(ti / 7) ? ' now' : ''}${w % 2 ? ' alt' : ''}" d="${arc(118, 174, w * SEG + 0.35, (w + 1) * SEG - 0.35)}" data-w="${w}"/>`;
    const L = labelAttrs(w, rot);
    const name = WUKU[w].name;
    labels += `<text class="wl${w === sel ? ' on' : ''}" data-l="${w}" transform="${L.transform}" x="${L.x}" y="3.2" text-anchor="${L.anchor}"${name.length > 9 ? ' textLength="47" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(name)}</text>`;
  }
  for (let i = 0; i < 210; i++) {
    const tn = tone(pr[i]);
    days += `<path class="wd${tn ? ' ' + tn : ''}${i === ti ? ' today' : ''}${Math.floor(i / 7) === sel ? ' sel' : ''}" d="${arc(i % 7 === 0 ? 96 : 99, 114, i * DAY + 0.12, (i + 1) * DAY - 0.12)}"/>`;
  }
  const fm = family();
  for (const { idx, ini, o } of fm) {
    const A = famAttrs(idx, rot);
    fam += `<g class="wf" data-f="${idx}" transform="translate(${A.x} ${A.y})"><circle r="7.2"/><text y="3.1" text-anchor="middle">${esc(ini)}</text><title>Otonan ${esc(o.name)}</title></g>`;
  }
  const [nx, ny] = pt(92, ti * DAY + DAY / 2);
  const [ox, oy] = pt(117, ti * DAY + DAY / 2);
  const wk = WUKU[sel];
  const tw = Math.floor(ti / 7);
  return `<div class="wheel-wrap">
    <svg class="wheel" viewBox="-182 -182 364 364" role="img" aria-label="Roda Pawukon. Wuku terpilih ${esc(wk.name)}. Seret untuk memutar.">
      <g class="wheel-rot" transform="rotate(${f(rot)})">
        ${segs}${days}
        <line class="wn" x1="${f(nx)}" y1="${f(ny)}" x2="${f(ox)}" y2="${f(oy)}"/><circle class="wn-dot" cx="${f(nx)}" cy="${f(ny)}" r="3.4"/>
      </g>
      <g class="wheel-labels">${labels}${fam}</g>
      <circle class="wc" r="78"/>
      <text class="wc-k" y="-34" text-anchor="middle">WUKU KE-${sel + 1} / 30</text>
      <text class="wc-n" y="-6" text-anchor="middle"${wk.name.length > 9 ? ' textLength="128" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(wk.name)}</text>
      <text class="wc-s" y="16" text-anchor="middle">${esc(wk.dewa)}</text>
      <text class="wc-s" y="33" text-anchor="middle">Urip ${wk.urip}</text>
      <text class="wc-t" y="54" text-anchor="middle">${sel === tw ? 'Minggu ini' : `Hari ini: hari ke-${ti + 1}`}</text>
      <path class="wp" d="M-8 -182 L8 -182 L0 -168 Z"/>
    </svg>
    <button class="icon-btn wheel-prev" data-wstep="-1" aria-label="Wuku sebelumnya">‹</button>
    <button class="icon-btn wheel-next" data-wstep="1" aria-label="Wuku berikutnya">›</button>
  </div>
  <div class="wheel-legend">
    <span><i class="wd-sw maj"></i>Hari raya</span><span><i class="wd-sw gal"></i>Rangkaian Galungan</span><span><i class="wd-sw tum"></i>Tumpek</span><span><i class="wd-sw kk"></i>Kliwon suci</span>${fm.length ? '<span><i class="wd-sw fam"></i>Otonan keluarga</span>' : ''}<span><i class="wd-sw now"></i>Hari ini</span>
  </div>
  ${wukuPanel(sel, t, ti, pr, fm)}`;
}

function wukuPanel(w, t, ti, pr, fm) {
  const wk = WUKU[w];
  const start = t + ((w * 7 - ti) % 210 + 210) % 210;
  const thisWeek = Math.floor(ti / 7) === w;
  const s0 = thisWeek ? t - (ti - w * 7) : start;
  const rows = Array.from({ length: 7 }, (_, i) => {
    const idx = w * 7 + i;
    const p = pawukonByIndex(idx);
    let ed = s0 + i;
    if (ed < t) ed += 210;
    const rs = pr[idx];
    const ot = fm.filter((x) => x.idx === idx);
    return `<li><button class="row" data-ed="${ed}"><span class="date-badge${ed === t ? ' today' : ''}"><span class="d">${dayInfo(ed).d}</span><span class="m">${esc(fmtDate(ed, { weekday: false, short: true, year: false }).split(' ')[1])}</span></span>
      <span class="grow"><span class="title" style="font-size:15px">${esc(p.saptawara.name)} ${esc(p.pancawara.name)}</span>
      <div class="meta">${rs.length ? rs.map((r) => `<i class="dot" style="background:${CATEGORY[r.category].color}"></i> ${esc(r.title)}`).join(' · ') : `Urip ${p.urip} · ${esc(p.triwara)}`}${ot.length ? ` · Otonan ${ot.map((x) => esc(x.o.name)).join(', ')}` : ''}</div></span>
      <span class="end">${esc(relDays(ed, t))}</span></button></li>`;
  }).join('');
  return `<div class="section-title">Wuku ${esc(wk.name)} <span class="muted" style="text-transform:none;letter-spacing:0">${thisWeek ? 'minggu ini' : 'mulai ' + esc(fmtDate(start, { short: true }))}</span></div>
    <ul class="list">${rows}</ul>
    <p class="small muted center mt12">Putar roda dengan jari atau ketuk nama wuku. Satu putaran = 210 hari (6 bulan Bali).</p>`;
}

/**
 * Interaksi roda: seret memutar (dengan kelembaman), lepas → berhenti tepat di wuku terdekat.
 * state: { sel, rot } (diubah langsung). onSelect(w) dipanggil setelah roda berhenti.
 */
export function bindWheel(root, state, onSelect) {
  const svg = root.querySelector('svg.wheel');
  if (!svg || svg._bound) return;
  svg._bound = true;
  const g = () => svg.querySelector('.wheel-rot');
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const apply = (r) => {
    g()?.setAttribute('transform', `rotate(${f(r)})`);
    for (const el of svg.querySelectorAll('[data-l]')) {
      const L = labelAttrs(+el.dataset.l, r);
      el.setAttribute('transform', L.transform); el.setAttribute('x', L.x); el.setAttribute('text-anchor', L.anchor);
    }
    for (const el of svg.querySelectorAll('[data-f]')) { const A = famAttrs(+el.dataset.f, r); el.setAttribute('transform', `translate(${A.x} ${A.y})`); }
  };
  let anim = 0;
  const animateTo = (target, done) => {
    cancelAnimationFrame(anim);
    const from = state.rot, d = target - from;
    if (reduce() || Math.abs(d) < 0.01) { state.rot = target; apply(target); done(); return; }
    const t0 = performance.now(), dur = Math.min(900, 380 + Math.abs(d) * 2.2);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3) * (1 - 1.15 * k * (1 - k)); // keluar halus dengan sedikit lentingan
      state.rot = from + d * e; apply(state.rot);
      if (k < 1) anim = requestAnimationFrame(step); else { state.rot = target; apply(target); done(); }
    };
    anim = requestAnimationFrame(step);
  };
  const snap = (rotGuess) => {
    const w = ((Math.round((-rotGuess - SEG / 2) / SEG) % 30) + 30) % 30;
    let target = rotFor(w);
    target += Math.round((rotGuess - target) / 360) * 360;
    animateTo(target, () => onSelect(w));
  };
  state.goTo = (w) => {
    let target = rotFor(w);
    target += Math.round((state.rot - target) / 360) * 360;
    animateTo(target, () => onSelect(w));
  };
  const angleOf = (e) => {
    const r = svg.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    return { a: (Math.atan2(x, -y) * 180) / Math.PI, d: Math.hypot(x, y) / (r.width / 364) };
  };
  let drag = null;
  svg.addEventListener('pointerdown', (e) => {
    cancelAnimationFrame(anim);
    const p = angleOf(e);
    if (p.d < 70) return;
    drag = { a0: p.a, last: p.a, rot0: state.rot, t: performance.now(), v: 0, moved: 0, d: p.d };
    svg.setPointerCapture?.(e.pointerId);
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = angleOf(e);
    let da = p.a - drag.last;
    if (da > 180) da -= 360; if (da < -180) da += 360;
    const now = performance.now();
    drag.v = 0.7 * drag.v + 0.3 * (da / Math.max(now - drag.t, 1));
    drag.t = now; drag.last = p.a; drag.moved += Math.abs(da);
    state.rot += da; apply(state.rot);
  });
  const up = (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.moved < 3) {
      // Ketuk: pilih wuku/hari di bawah jari.
      const p = angleOf(e);
      const rel = ((p.a - state.rot) % 360 + 360) % 360;
      if (p.d >= 96) state.goTo(Math.floor(rel / SEG) % 30);
      return;
    }
    snap(state.rot + Math.max(-72, Math.min(72, d.v * 180)));
  };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', () => { if (drag) { drag = null; snap(state.rot); } });
}
