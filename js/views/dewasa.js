// Pencari Dewasa Ayu (hari baik) & lembar detail evaluasi Alahing Dewasa.
import { icon, tile } from '../icons.js';
import { dayInfo, today, otonanIndex, wetonLabel } from '../cal.js';
import { KEPERLUAN, RATING, PAKEM, PILLAR, PILLAR_STATE, POLARITY, evaluate, explain } from '../dewasa.js';
import { settings, setSettings, data } from '../store.js';
import { esc, fmtDate, sheet, BULAN, HARI_PENDEK, relDays } from '../ui.js';

let kep = 'PAWIWAHAN';
let range = 3;
let showAll = false;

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
  const st = settings();
  const t = today();
  const apps = applicantsFor();
  const k = KEPERLUAN.find((x) => x.id === kep);
  const days = Math.round(range * 30.44);
  const results = [];
  const counts = { SANGAT_BAIK: 0, BAIK: 0, KURANG_BAIK: 0, HINDARI: 0 };
  for (let ed = t.bali; ed < t.bali + days; ed++) {
    const r = evalDay(ed, kep);
    counts[r.ev.rating]++;
    if (showAll || r.ev.rating === 'SANGAT_BAIK' || r.ev.rating === 'BAIK') results.push({ ed, ...r });
  }
  shell.setTitle('Dewasa Ayu', `${k.label} · ${PAKEM[st.pakem].label}`);
  const otonan = data().otonan;
  let html = `
    <div class="kep-grid">${KEPERLUAN.map((x) => `<button class="kep ${x.id === kep ? 'on' : ''}" data-k="${x.id}" aria-pressed="${x.id === kep}">${tile(x.icon, x.tone, 'ic')}<span><span class="t">${esc(x.label)}</span><div class="d">${esc(x.desc)}</div></span></button>`).join('')}</div>
    <div class="section-title">Opsi</div>
    <div class="card pad stack">
      <div class="segmented">${[1, 3, 6, 12].map((r) => `<button data-r="${r}" class="${range === r ? 'on' : ''}">${r} bulan</button>`).join('')}</div>
      <div class="segmented">${Object.entries(PAKEM).map(([id, p]) => `<button data-pakem="${id}" class="${st.pakem === id ? 'on' : ''}">${esc(p.label)}</button>`).join('')}</div>
      <p class="small muted" style="margin:0">${esc(PAKEM[st.pakem].desc)}</p>
      <div>
        <div class="small muted" style="font-weight:600;margin-bottom:6px">Pemohon (maks. 2) — Otonan Pemohon & Petemon Urip</div>
        ${otonan.length ? `<div class="chips">${otonan.map((o) => `<button class="chip ${apps.some((a) => a.uuid === o.uuid) ? 'on' : ''}" data-app="${o.uuid}">${esc(o.name)}</button>`).join('')}</div>`
          : '<div class="small muted">Belum ada profil. <a href="#/agenda?tab=otonan">Catat Otonan</a> untuk memperhitungkan otonan pemohon.</div>'}
      </div>
    </div>
    <div class="res-summary">
      ${Object.entries(counts).map(([r, c]) => `<div><b class="badge r-${r}" style="font-size:18px;background:none;padding:0">${c}</b><span>${RATING[r].label}</span></div>`).join('')}
    </div>
    <div class="flex between" style="margin:14px 4px 4px">
      <span class="small muted">${showAll ? 'Semua hari' : 'Hanya Utama & Madya (Disarankan AI)'}</span>
      <button class="btn small" data-act="all">${showAll ? 'Saring' : 'Tampilkan Semua'}</button>
    </div>`;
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
  if (!results.length) html += `<div class="card mt12"><div class="empty">${tile('cari', 'terra', 'big')}Tidak ada hari Utama/Madya dalam rentang ini. Coba perpanjang rentang atau tampilkan semua.</div></div>`;
  html += '<p class="small muted center mt16">Panduan Awal: Label dirangkum otomatis dari Lontar Wariga; selaraskan dengan Dauh Ayu, otonan pemohon, dan petunjuk Sulinggih/Pemangku setempat.</p>';
  root.innerHTML = html;
  root.onclick = (e) => {
    const kb = e.target.closest('[data-k]');
    if (kb) { kep = kb.dataset.k; history.replaceState(null, '', `#/dewasa?k=${kep}`); shell.rerender(); return; }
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
    if (d) openDewasaDetail(+d.dataset.ed, kep);
  };
}

function ruleHtml(r) {
  return `<div class="rule"><div class="rn">${esc(r.name)}
      ${r.hard ? '<span class="mini hard">Pantangan Keras</span>' : ''}${r.primary ? '<span class="mini primary">Ayu Pokok</span>' : ''}
      <span class="mini">${esc(PILLAR[r.pillar].label)}</span>${r.polarity === 'CAMPURAN' ? `<span class="mini">${POLARITY.CAMPURAN}</span>` : ''}</div>
    <div class="rs">${esc(r.summary)}</div><div class="src">${esc(r.sourceRef)}</div></div>`;
}

export function openDewasaDetail(ed, k) {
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
