// Halaman Petemon: membandingkan dua weton — urip, sisa bagi 5 (Sri · Dana · Laba · Tiwas · Pati),
// arah Pancawara, dan unsur Wariga masing-masing. Orang bisa dipilih dari profil, tanggal lahir, atau weton.
import { otonanIndex, pawukonByIndex, today, nextOtonan } from '../cal.js';
import { toEpochDay, pawukonIndex, WUKU, SAPTAWARA, fromEpochDay } from '../engine.js';
import { petemonUrip } from '../dewasa.js';
import { data, setSettings } from '../store.js';
import { esc, fmtDate, relDays, toast } from '../ui.js';
import { PANCAWARA_DIR } from '../sky.js';
import { avatar } from '../family.js';
import { patraRule } from '../patra.js';
import { icon } from '../icons.js';

// Urutan pada roda: sisa 1..4 lalu 0.
const WHEEL = [
  { r: 1, term: 'Sri', note: 'Sangat selaras' },
  { r: 2, term: 'Dana', note: 'Selaras' },
  { r: 3, term: 'Laba', note: 'Baik untuk usaha & karya' },
  { r: 4, term: 'Tiwas', note: 'Kurang selaras' },
  { r: 0, term: 'Pati', note: 'Kurang disarankan untuk karya besar' },
];
const slots = { a: null, b: null };
let lastKey = '';

function defaults(params) {
  const ot = data().otonan;
  const key = `${params.a || ''}|${params.b || ''}`;
  const mk = (uuid, fallback) => {
    if (uuid && ot.some((o) => o.uuid === uuid)) return { mode: 'profil', uuid };
    if (fallback) return { mode: 'profil', uuid: fallback.uuid };
    const t = fromEpochDay(today().civil);
    return { mode: 'tanggal', date: `${t.y - 25}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`, sapta: 0, wuku: 0 };
  };
  if (!slots.a || key !== lastKey) {
    slots.a = mk(params.a, !params.a ? ot[0] : null);
    slots.b = mk(params.b, !params.b ? ot.find((o) => o.uuid !== slots.a.uuid) : null);
    lastKey = key;
  }
}

function resolve(s) {
  const ot = data().otonan;
  if (s.mode === 'profil') {
    const o = ot.find((x) => x.uuid === s.uuid) || ot[0];
    if (o) return { idx: otonanIndex(o), name: o.name, o };
  }
  if (s.mode === 'weton') return { idx: (s.wuku ?? 0) * 7 + (s.sapta ?? 0), name: null };
  const [y, m, d] = (s.date || '').split('-').map(Number);
  if (!y || !m || !d) return null;
  return { idx: pawukonIndex(toEpochDay(y, m, d) - (s.bbs ? 1 : 0)), name: null };
}

function slotHtml(k, s, who) {
  const ot = data().otonan;
  const modes = [ot.length && ['profil', 'Profil'], ['tanggal', 'Tanggal Lahir'], ['weton', 'Weton']].filter(Boolean);
  const r = resolve(s);
  const pw = r ? pawukonByIndex(r.idx) : null;
  let inner = '';
  if (s.mode === 'profil' && ot.length) inner = `<div class="chips">${ot.map((o) => `<button class="chip${o.uuid === s.uuid ? ' on' : ''}" data-pick="${k}" data-uuid="${o.uuid}">${esc(o.name)}</button>`).join('')}</div>`;
  else if (s.mode === 'weton') inner = `<div class="two"><div class="field"><label for="pm-s-${k}">Saptawara</label><select id="pm-s-${k}" data-f="${k}" data-k="sapta">${SAPTAWARA.map((x) => `<option value="${x.i}" ${x.i === +s.sapta ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="field"><label for="pm-w-${k}">Wuku</label><select id="pm-w-${k}" data-f="${k}" data-k="wuku">${WUKU.map((x) => `<option value="${x.i}" ${x.i === +s.wuku ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div></div>`;
  else inner = `<div class="field"><label for="pm-d-${k}">Tanggal lahir</label><input id="pm-d-${k}" type="date" data-f="${k}" data-k="date" value="${esc(s.date || '')}" min="1900-01-01" max="2150-12-31"></div>
      <label class="check mt8"><input type="checkbox" data-f="${k}" data-k="bbs" ${s.bbs ? 'checked' : ''}><span class="small">Lahir sebelum matahari terbit</span></label>`;
  const pwd = pw ? PANCAWARA_DIR[pw.pancawara.i] : null;
  const av = r?.o ? avatar(r.o, { size: 44 }) : pw ? `<span class="av pw${pw.pancawara.i}" style="--av:44px;--avbg:${pwd.color}"><span class="av-in">${who}</span></span>` : '';
  return `<div class="card pad pm-slot" data-key="slot-${k}">
    <div class="segmented pm-mode">${modes.map(([m, l]) => `<button data-mode="${k}:${m}" class="${s.mode === m ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="mt8">${inner}</div>
    ${pw ? `<div class="pm-weton">${av}<span class="grow"><span class="pm-name">${esc(r.name || 'Orang ' + who)}</span>
      <b>${esc(`${pw.saptawara.name} ${pw.pancawara.name} ${pw.wuku.name}`)}</b>
      <small>${esc(pw.saptawara.name)} ${pw.saptawara.urip} + ${esc(pw.pancawara.name)} ${pw.pancawara.urip} = urip <b>${pw.urip}</b></small></span></div>` : '<div class="small muted mt8">Isi tanggal lahir yang valid.</div>'}
  </div>`;
}

function dial(result) {
  const seg = 72;
  const k = WHEEL.findIndex((w) => w.r === result.remainder);
  const arcs = WHEEL.map((w, i) => {
    const a0 = (i * seg - 90 - seg / 2 + 1) * Math.PI / 180, a1 = ((i + 1) * seg - 90 - seg / 2 - 1) * Math.PI / 180;
    const R = 86, r = 60;
    const p = (rr, a) => `${(rr * Math.cos(a)).toFixed(2)} ${(rr * Math.sin(a)).toFixed(2)}`;
    const mid = (i * seg - 90) * Math.PI / 180;
    return `<path class="pd-seg${i === k ? ' on' : ''}${w.r === 4 || w.r === 0 ? ' warn' : ''}" d="M${p(R, a0)}A${R} ${R} 0 0 1 ${p(R, a1)}L${p(r, a1)}A${r} ${r} 0 0 0 ${p(r, a0)}Z"/>
      <text class="pd-t${i === k ? ' on' : ''}" x="${(73 * Math.cos(mid)).toFixed(1)}" y="${(73 * Math.sin(mid) + 3.5).toFixed(1)}" text-anchor="middle">${w.term}</text>`;
  }).join('');
  return `<svg class="pdial" viewBox="-100 -100 200 200" role="img" aria-label="Hasil petemon: ${result.term}">
    ${arcs}<g class="pd-needle" style="transform:rotate(${k * seg}deg)"><path d="M0 -56 L5 -40 L-5 -40Z"/></g>
    <circle r="40" class="pd-c"/><text class="pd-big" y="6" text-anchor="middle">${result.term}</text>
    <text class="pd-small" y="22" text-anchor="middle">sisa ${result.remainder}</text></svg>`;
}

export function render(root, params, shell) {
  defaults(params);
  shell.setTitle('Petemon', 'Dua weton · urip & sisa bagi lima');
  const A = resolve(slots.a), B = resolve(slots.b);
  const pa = A ? pawukonByIndex(A.idx) : null, pb = B ? pawukonByIndex(B.idx) : null;
  let res = '';
  if (pa && pb) {
    const pet = petemonUrip(pa.urip, pb.urip);
    const sum = pa.urip + pb.urip;
    const da = PANCAWARA_DIR[pa.pancawara.i], db = PANCAWARA_DIR[pb.pancawara.i];
    const row = (label, x, y) => `<tr><th>${esc(label)}</th><td>${esc(String(x))}</td><td>${esc(String(y))}</td></tr>`;
    const nameA = A.name || 'Orang A', nameB = B.name || 'Orang B';
    const t = today().bali;
    const both = A.o && B.o;
    const nxA = A.o ? nextOtonan(A.o, t, 1)[0].ed : null, nxB = B.o ? nextOtonan(B.o, t, 1)[0].ed : null;
    res = `<div class="card pad pm-result ${pet.favorable ? 'good' : 'warn'}" data-key="res">
      ${dial(pet)}
      <div class="pm-sum"><span>${pa.urip}</span><i>+</i><span>${pb.urip}</span><i>=</i><span>${sum}</span></div>
      <div class="pm-verdict"><b>${esc(pet.term)}</b> — ${esc(pet.summary)}</div>
      <p class="small muted center" style="margin:6px 0 0">${sum} dibagi 5 bersisa ${pet.remainder}: 1 Sri · 2 Dana · 3 Laba · 4 Tiwas · 0 Pati</p>
    </div>
    <div class="section-title">Perbandingan Weton</div>
    <div class="card pm-table-wrap"><table class="pm-table">
      <thead><tr><th></th><th>${esc(nameA)}</th><th>${esc(nameB)}</th></tr></thead><tbody>
      ${row('Saptawara', `${pa.saptawara.name} (${pa.saptawara.urip})`, `${pb.saptawara.name} (${pb.saptawara.urip})`)}
      ${row('Pancawara', `${pa.pancawara.name} (${pa.pancawara.urip})`, `${pb.pancawara.name} (${pb.pancawara.urip})`)}
      ${row('Wuku', pa.wuku.name, pb.wuku.name)}
      ${row('Arah · Dewa', `${da.arah} · ${da.dewa}`, `${db.arah} · ${db.dewa}`)}
      ${row('Ingkel', pa.ingkel.name, pb.ingkel.name)}
      ${row('Pancasuda', pa.pancasuda, pb.pancasuda)}
      ${row('Watek Madya', pa.watekMadya, pb.watekMadya)}
      ${row('Watek Alit', pa.watekAlit, pb.watekAlit)}
      ${row('Lintang', pa.lintang, pb.lintang)}
      ${both ? row('Otonan berikutnya', fmtDate(nxA, { short: true }), fmtDate(nxB, { short: true })) : ''}
      </tbody></table></div>
    ${A.idx === B.idx ? '<div class="callout info mt12">Weton keduanya sama persis — otonan selalu jatuh pada hari yang sama.</div>' : pa.pancawara.i === pb.pancawara.i ? `<div class="callout info mt12">Pancawara sama (${esc(pa.pancawara.name)}): searah ${esc(da.arah)}.</div>` : ''}
    ${both && nxA === nxB ? `<div class="callout info mt8">Otonan berikutnya bersamaan: ${esc(fmtDate(nxA))} (${esc(relDays(nxA, t))}).</div>` : ''}
    <div class="btn-row">
      <button class="btn" data-act="share">Bagikan</button>
      ${both ? `<button class="btn primary" data-act="dewasa">${icon('pawiwahan')} Dewasa untuk berdua</button>` : ''}
    </div>
    <p class="small muted center mt12">Petemon urip adalah panduan awal dari perhitungan Wariga. Untuk keputusan penting seperti pawiwahan, mohon petunjuk Sulinggih atau Pemangku setempat.</p>
    ${patraRule('mt16')}`;
  }
  root.innerHTML = `
    <div class="pm-pair">
      <div><div class="section-title" style="margin-top:4px">Orang pertama</div>${slotHtml('a', slots.a, 'A')}</div>
      <div><div class="section-title" style="margin-top:4px">Orang kedua</div>${slotHtml('b', slots.b, 'B')}</div>
    </div>
    ${res}`;
  const set = (k, patch) => { slots[k] = { ...slots[k], ...patch }; shell.rerender(); };
  root.onclick = async (e) => {
    const md = e.target.closest('[data-mode]');
    if (md) { const [k, m] = md.dataset.mode.split(':'); const ot = data().otonan; set(k, { mode: m, uuid: slots[k].uuid || ot[0]?.uuid }); return; }
    const pk = e.target.closest('[data-pick]');
    if (pk) { set(pk.dataset.pick, { uuid: pk.dataset.uuid }); return; }
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'dewasa') { setSettings({ dewasaApplicants: [A.o.uuid, B.o.uuid] }); location.hash = '#/dewasa?k=PAWIWAHAN'; }
    if (a === 'share') {
      const pet = petemonUrip(pa.urip, pb.urip);
      const text = `Petemon ${A.name || 'A'} & ${B.name || 'B'}\n${pa.saptawara.name} ${pa.pancawara.name} ${pa.wuku.name} (urip ${pa.urip}) + ${pb.saptawara.name} ${pb.pancawara.name} ${pb.wuku.name} (urip ${pb.urip}) = ${pa.urip + pb.urip}\nSisa ${pet.remainder}: ${pet.term} — ${pet.summary}`;
      try { if (navigator.share) await navigator.share({ title: 'Petemon', text }); else { await navigator.clipboard.writeText(text); toast('Hasil disalin'); } } catch { /* dibatalkan */ }
    }
  };
  const onField = (e) => {
    const k = e.target.dataset.f; if (!k) return;
    const key = e.target.dataset.k;
    set(k, { [key]: key === 'bbs' ? e.target.checked : key === 'date' ? e.target.value : +e.target.value });
  };
  root.onchange = onField;
  root.oninput = (e) => { if (e.target.type === 'date') onField(e); };
}
