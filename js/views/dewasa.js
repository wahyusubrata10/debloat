// Pencari Dewasa Ayu (hari baik) & lembar detail evaluasi Alahing Dewasa.
import { icon, tile } from '../icons.js';
import { dayInfo, today, otonanIndex, wetonLabel } from '../cal.js';
import { KEPERLUAN, RATING, PAKEM, PILLAR, PILLAR_STATE, POLARITY, evaluate, explain } from '../dewasa.js';
import { settings, setSettings, data } from '../store.js';
import { esc, fmtDate, sheet, BULAN, HARI_PENDEK, relDays } from '../ui.js';
import { toEpochDay, daysInMonth, dayOfWeek } from '../engine.js';

let kep = 'PAWIWAHAN';
let range = 3;
let showAll = false;
let mode = 'daftar'; // 'daftar' | 'peta'
let pm = null; // bulan peta {y, m}
let mapDir = 0;

export function applicantsFor() {
  const ids = settings().dewasaApplicants || [];
  return data().otonan.filter((o) => ids.includes(o.uuid)).slice(0, 2).map((o) => ({ uuid: o.uuid, name: o.name, otonIndex: otonanIndex(o) }));
}

function evalDay(ed, k) {
  const info = dayInfo(ed);
  const apps = applicantsFor();
  return { info, ev: evaluate(info, k, apps.map((a) => a.otonIndex), settings().pakem) };
}

export function render(root, params, shell) {
  if (params.k && KEPERLUAN.some((k) => k.id === params.k)) kep = params.k;
  if (params.v === 'peta' || params.v === 'daftar') mode = params.v;
  const st = settings();
  const t = today();
  if (!pm) { const d = dayInfo(t.civil); pm = { y: d.y, m: d.m }; }
  const apps = applicantsFor();
  const k = KEPERLUAN.find((x) => x.id === kep);
  const days = Math.round(range * 30.44);
  const results = [];
  const counts = { SANGAT_BAIK: 0, BAIK: 0, KURANG_BAIK: 0, HINDARI: 0 };
  for (let ed = t.bali; mode === 'daftar' && ed < t.bali + days; ed++) {
    const r = evalDay(ed, kep);
    counts[r.ev.rating]++;
    if (showAll || r.ev.rating === 'SANGAT_BAIK' || r.ev.rating === 'BAIK') results.push({ ed, ...r });
  }
  shell.setTitle('Dewasa Ayu', `${k.label} · ${PAKEM[st.pakem].label}`);
  const otonan = data().otonan;
  let html = `
    <div class="kep-grid">${KEPERLUAN.map((x) => `<button class="kep ${x.id === kep ? 'on' : ''}" data-k="${x.id}" aria-pressed="${x.id === kep}">${tile(x.icon, x.tone, 'ic')}<span><span class="t">${esc(x.label)}</span><div class="d">${esc(x.desc)}</div></span></button>`).join('')}</div>
    <div class="segmented view-seg mt12" role="tablist" aria-label="Tampilan hasil">
      <button data-mode="daftar" role="tab" aria-selected="${mode === 'daftar'}" class="${mode === 'daftar' ? 'on' : ''}">Daftar Hari Baik</button>
      <button data-mode="peta" role="tab" aria-selected="${mode === 'peta'}" class="${mode === 'peta' ? 'on' : ''}">Peta Sebulan</button>
    </div>
    <div class="section-title">Opsi</div>
    <div class="card pad stack">
      ${mode === 'daftar' ? `<div class="segmented">${[1, 3, 6, 12].map((r) => `<button data-r="${r}" class="${range === r ? 'on' : ''}">${r} bulan</button>`).join('')}</div>` : ''}
      <div class="segmented">${Object.entries(PAKEM).map(([id, p]) => `<button data-pakem="${id}" class="${st.pakem === id ? 'on' : ''}">${esc(p.label)}</button>`).join('')}</div>
      <p class="small muted" style="margin:0">${esc(PAKEM[st.pakem].desc)}</p>
      <div>
        <div class="flex between" style="margin-bottom:6px"><span class="small muted" style="font-weight:600">Pemohon (maks. 2) — Otonan Pemohon & Petemon Urip</span><a class="small" style="font-weight:700;white-space:nowrap" href="#/petemon${apps.length === 2 ? `?a=${apps[0].uuid}&b=${apps[1].uuid}` : ''}">Petemon ›</a></div>
        ${otonan.length ? `<div class="chips">${otonan.map((o) => `<button class="chip ${apps.some((a) => a.uuid === o.uuid) ? 'on' : ''}" data-app="${o.uuid}">${esc(o.name)}</button>`).join('')}</div>`
          : '<div class="small muted">Belum ada profil. <a href="#/agenda?tab=otonan">Catat Otonan</a> untuk memperhitungkan otonan pemohon.</div>'}
      </div>
    </div>
    ${mode === 'peta' ? mapHtml(t, apps) : `<div class="res-summary">
      ${Object.entries(counts).map(([r, c]) => `<div><b class="badge r-${r}" style="font-size:18px;background:none;padding:0">${c}</b><span>${RATING[r].label}</span></div>`).join('')}
    </div>
    <div class="flex between" style="margin:14px 4px 4px">
      <span class="small muted">${showAll ? 'Semua hari' : 'Hanya Utama & Madya (Disarankan AI)'}</span>
      <button class="btn small" data-act="all">${showAll ? 'Saring' : 'Tampilkan Semua'}</button>
    </div>`}`;
  let month = '', open = false;
  for (const { ed, info, ev } of results) {
    const key = `${info.y}-${info.m}`;
    if (key !== month) { if (open) html += '</ul>'; html += `<div class="section-title">${BULAN[info.m - 1]} ${info.y}</div><ul class="list">`; month = key; open = true; }
    const top = ev.ayu.slice(0, 2).map((r) => r.name).join(', ');
    html += `<li><button class="row" data-ed="${ed}">
      <span class="date-badge${ed === t.civil ? ' today' : ''}"><span class="d">${info.d}</span><span class="m">${HARI_PENDEK[info.dow]}</span></span>
      <span class="grow"><span class="title" style="font-size:15px">${esc(wetonLabel(info.pawukon))}</span>
        <div class="meta">${esc(info.saka.lunarText)} · ${esc(info.saka.sasihLabel)}${top ? ' · ' + esc(top) : ''}</div>
        ${RATING[ev.rating].tag ? `<div class="meta" style="color:var(--good);font-weight:600">${icon('sparkle')} ${esc(RATING[ev.rating].tag)}</div>` : ''}</span>
      <span class="badge r-${ev.rating}">${RATING[ev.rating].label}</span></button></li>`;
  }
  if (open) html += '</ul>';
  if (mode === 'daftar' && !results.length) html += `<div class="card mt12"><div class="empty">${tile('cari', 'terra', 'big')}Tidak ada hari Utama/Madya dalam rentang ini. Coba perpanjang rentang atau tampilkan semua.</div></div>`;
  html += '<p class="small muted center mt16">Panduan Awal: Label dirangkum otomatis dari Lontar Wariga; selaraskan dengan Dauh Ayu, otonan pemohon, dan petunjuk Sulinggih/Pemangku setempat.</p>';
  root.innerHTML = html;
  root.onclick = (e) => {
    const kb = e.target.closest('[data-k]');
    if (kb) { kep = kb.dataset.k; history.replaceState(null, '', `#/dewasa?k=${kep}&v=${mode}`); shell.rerender(); return; }
    const md = e.target.closest('[data-mode]');
    if (md) { mode = md.dataset.mode; history.replaceState(null, '', `#/dewasa?k=${kep}&v=${mode}`); shell.rerender(); return; }
    const mn = e.target.closest('[data-pm]');
    if (mn) {
      const dlt = +mn.dataset.pm;
      if (dlt === 0) { const d = dayInfo(t.civil); mapDir = d.y * 12 + d.m > pm.y * 12 + pm.m ? 1 : -1; pm = { y: d.y, m: d.m }; }
      else { let m2 = pm.m + dlt, y2 = pm.y; if (m2 < 1) { m2 = 12; y2--; } if (m2 > 12) { m2 = 1; y2++; } pm = { y: y2, m: m2 }; mapDir = dlt; }
      shell.rerender(); return;
    }
    const r = e.target.closest('[data-r]');
    if (r) { range = +r.dataset.r; shell.rerender(); return; }
    const pk = e.target.closest('[data-pakem]');
    if (pk) { setSettings({ pakem: pk.dataset.pakem }); shell.rerender(); return; }
    const ap = e.target.closest('[data-app]');
    if (ap) {
      let ids = [...(settings().dewasaApplicants || [])].filter((id) => otonan.some((o) => o.uuid === id));
      ids = ids.includes(ap.dataset.app) ? ids.filter((x) => x !== ap.dataset.app) : [...ids, ap.dataset.app].slice(-2);
      setSettings({ dewasaApplicants: ids }); shell.rerender(); return;
    }
    if (e.target.closest('[data-act=all]')) { showAll = !showAll; shell.rerender(); return; }
    const d = e.target.closest('[data-ed]');
    if (d) openDewasaDetail(+d.dataset.ed, kep, { from: d.classList.contains('row') ? d.querySelector('.date-badge') : d });
  };
  // Peta: geser kiri/kanan untuk pindah bulan.
  let sx = null, sy = 0;
  root.ontouchstart = (e) => { if (mode !== 'peta' || !e.target.closest('.dmap')) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; };
  root.ontouchend = (e) => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) root.querySelector(`[data-pm="${dx < 0 ? 1 : -1}"]`)?.click();
  };
}

export function afterRender(root) {
  const g = root.querySelector('.dmap-grid');
  if (!g || !mapDir || matchMedia('(prefers-reduced-motion: reduce)').matches) { mapDir = 0; return; }
  const dir = mapDir; mapDir = 0;
  g.style.transition = 'none'; g.style.transform = `translateX(${dir * 30}%)`; g.style.opacity = '0';
  void g.offsetWidth;
  g.style.transition = 'transform .4s var(--spring), opacity .28s ease'; g.style.transform = ''; g.style.opacity = '';
}

// Peta Dewasa sebulan: setiap tanggal diwarnai tingkat Dewasa untuk keperluan terpilih.
function mapHtml(t, apps) {
  const { y, m } = pm;
  const first = toEpochDay(y, m, 1), n = daysInMonth(y, m);
  const ws = settings().weekStart || 0;
  const lead = (dayOfWeek(first) - ws + 7) % 7;
  const counts = { SANGAT_BAIK: 0, BAIK: 0, KURANG_BAIK: 0, HINDARI: 0 };
  const best = [];
  let cells = '<span class="dm o"></span>'.repeat(lead);
  for (let d = 1; d <= n; d++) {
    const ed = first + d - 1;
    const info = dayInfo(ed);
    const ev = evaluate(info, kep, apps.map((a) => a.otonIndex), settings().pakem);
    counts[ev.rating]++;
    if (ev.rating === 'SANGAT_BAIK' && ed >= t.bali) best.push(ed);
    const lbl = `${fmtDate(ed)}: ${RATING[ev.rating].label}`;
    cells += `<button class="dm r-${ev.rating}${ed === t.civil ? ' today' : ''}${ed < t.bali ? ' past' : ''}" data-ed="${ed}" data-key="dm-${ed}" aria-label="${esc(lbl)}">
      <span class="n">${d}</span><span class="rl">${RATING[ev.rating].label}</span></button>`;
  }
  const head = Array.from({ length: 7 }, (_, i) => (i + ws) % 7).map((d) => `<div class="${d === 0 ? 'sun' : ''}">${HARI_PENDEK[d]}</div>`).join('');
  return `<div class="month-nav mt12">
      <button class="icon-btn" data-pm="-1" aria-label="Bulan sebelumnya">‹</button>
      <div class="center"><h2>${BULAN[m - 1]} ${y}</h2><div class="sub2">${esc(KEPERLUAN.find((k) => k.id === kep).label)} · ${esc(PAKEM[settings().pakem].label)}</div></div>
      <button class="icon-btn" data-pm="1" aria-label="Bulan berikutnya">›</button>
    </div>
    <div class="dmap"><div class="cal-head">${head}</div><div class="dmap-grid" data-key="dmg-${y}-${m}">${cells}</div></div>
    <div class="dmap-legend">${Object.entries(counts).map(([r, c]) => `<span><i class="dm-sw r-${r}"></i>${RATING[r].label} <b>${c}</b></span>`).join('')}</div>
    ${best.length ? `<div class="section-title">Utama tersisa bulan ini</div><div class="chips">${best.map((ed) => `<button class="chip" data-ed="${ed}">${esc(fmtDate(ed, { short: true, year: false }))}</button>`).join('')}</div>` : ''}
    <div class="flex between mt12"><span class="small muted">Geser kiri/kanan untuk pindah bulan</span><button class="btn small" data-pm="0">Bulan Ini</button></div>`;
}

function ruleHtml(r) {
  return `<div class="rule"><div class="rn">${esc(r.name)}
      ${r.hard ? '<span class="mini hard">Pantangan Keras</span>' : ''}${r.primary ? '<span class="mini primary">Ayu Pokok</span>' : ''}
      <span class="mini">${esc(PILLAR[r.pillar].label)}</span>${r.polarity === 'CAMPURAN' ? `<span class="mini">${POLARITY.CAMPURAN}</span>` : ''}</div>
    <div class="rs">${esc(r.summary)}</div><div class="src">${esc(r.sourceRef)}</div></div>`;
}

export function openDewasaDetail(ed, k, { from = null } = {}) {
  const { info, ev } = evalDay(ed, k);
  const apps = applicantsFor();
  const x = explain(ev, info, apps);
  const kp = KEPERLUAN.find((q) => q.id === k);
  const t = today();
  const html = `
    <div class="card pad">
      <div class="flex between"><span class="small muted">${icon(kp.icon, 't-' + kp.tone)} ${esc(kp.label)} · ${esc(relDays(ed, t.bali))}</span><span class="badge r-${ev.rating}">${esc(x.badge)}</span></div>
      <div style="font-family:var(--font-display);font-size:22px;font-weight:700;margin:6px 0 2px">${esc(x.verdict)}</div>
      <div class="small">${esc(wetonLabel(info.pawukon))} · ${esc(info.saka.lunarText)} · Sasih ${esc(info.saka.sasihLabel)}</div>
      <p style="margin:10px 0 0;font-size:14.5px">${esc(x.summary)}</p>
    </div>
    <div class="callout ${ev.rating === 'HINDARI' ? 'bad' : ev.rating === 'SANGAT_BAIK' ? 'good' : ''} mt12">${x.aiTag ? `<b>${icon('sparkle')} ${esc(x.aiTag)}</b><br>` : ''}${esc(x.aiNote)}</div>
    <div class="callout info mt8"><b>Alahing Dewasa:</b> ${esc(ev.note)}</div>
    <div class="section-title">Wapatangsada (4 Pilar)</div>
    <div class="pillars">${ev.pillars.map((p) => `<div class="pillar s-${p.state}"><div class="pl">${esc(PILLAR[p.pillar].label)}</div><div class="ps">${esc(PILLAR_STATE[p.state])}</div><div class="ph">${esc(p.highlight)}</div></div>`).join('')}</div>
    <div class="section-title">Dauh Ayu</div>
    <div class="card pad"><div class="chips">${x.dauhAyu.map((d) => `<span class="chip tag">${esc(d.period)} · ${esc(d.range)}</span>`).join('')}</div></div>
    ${x.applicants.length ? `<div class="section-title">Pemohon</div><ul class="list">${x.applicants.map((a) => `<li><div class="row static"><span class="grow"><span class="title">${esc(a.name)}</span><div class="meta">Petemon urip: ${esc(a.pet.term)} — ${esc(a.pet.summary)}${a.same ? ' · bertepatan otonan' : ''}</div></span></div></li>`).join('')}</ul>` : ''}
    <div class="section-title">Ayu (${ev.ayu.length})</div>
    <div class="card pad">${ev.ayu.length ? ev.ayu.map(ruleHtml).join('') : '<div class="muted small">Tidak ada.</div>'}</div>
    <div class="section-title">Ala / Pantangan (${ev.ala.length})</div>
    <div class="card pad">${ev.ala.length ? ev.ala.map(ruleHtml).join('') : '<div class="muted small">Bersih dari pantangan.</div>'}</div>
    <details class="mt12"><summary class="section-title" style="display:list-item;cursor:pointer">Faktor lain (${ev.other.length})</summary>
      <div class="card pad">${ev.other.map(ruleHtml).join('')}</div></details>
    <div class="btn-row">
      <button class="btn" data-act="day">Detail Hari</button>
      <button class="btn primary" data-act="save">Simpan sebagai Acara</button>
    </div>`;
  sheet(fmtDate(ed, { short: true }), html, {
    from,
    onMount(body, close) {
      body.addEventListener('click', async (e) => {
        const a = e.target.closest('[data-act]')?.dataset.act;
        if (a === 'day') { const m = await import('./day.js'); m.openDay(ed); }
        if (a === 'save') {
          close();
          const cat = { PAWIWAHAN: 'PAWIWAHAN', MANUSA_YADNYA: 'MANUSA_YADNYA', MEMBANGUN: 'MELASPAS', PITRA_YADNYA: 'NGABEN' }[k] || 'LAINNYA';
          const m = await import('./agenda.js');
          m.openEventForm(null, info.iso, { title: kp.label, category: cat, notes: `Dewasa Ayu: ${x.verdict}. ${x.summary}` });
        }
      });
    },
  });
}
