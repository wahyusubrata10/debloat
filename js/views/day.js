// Lembar detail satu hari: Wariga lengkap, rahinan, libur, Dewasa Ayu, Dauh Ayu.
import { icon, tile, moonDot } from '../icons.js';
import { dayInfo, region, wetonLabel } from '../cal.js';
import { CATEGORY } from '../rahinan.js';
import { KEPERLUAN, RATING, evaluate, DAUH_AYU } from '../dewasa.js';
import { sunriseMinutes, hhmm } from '../sun.js';
import { settings, data } from '../store.js';
import { esc, fmtDate, sheet, shareFile } from '../ui.js';
import { buildIcs } from '../ics.js';
import { PENGALANTAKA_LABEL } from '../engine.js';
import { openDewasaDetail } from './dewasa.js';
import { applicantsFor } from './dewasa.js';
import { openEventForm } from './agenda.js';

export function rahinanChip(r) {
  const c = CATEGORY[r.category];
  return `<span class="chip tag"><i class="dot" style="background:${c.color}"></i>${esc(r.title)}</span>`;
}
export function holidayChip(h) {
  return `<span class="badge k-${h.kind}">${esc(h.title)}</span>`;
}

export function balineseLine(info) {
  const s = info.saka;
  return `${s.lunarText} · Sasih ${s.sasihLabel} · Saka ${s.year}`;
}

export function openDay(ed) {
  const info = dayInfo(ed);
  const p = info.pawukon, s = info.saka;
  const st = settings();
  const reg = region();
  const sunrise = sunriseMinutes(info.y, info.m, info.d, reg);
  const apps = applicantsFor();
  const dauh = DAUH_AYU[p.saptawara.i];
  const kv = (k, v, sm = '') => `<div class="k">${esc(k)}</div><div class="v">${esc(v)}${sm ? `<small>${esc(sm)}</small>` : ''}</div>`;
  const dewasaRows = KEPERLUAN.map((k) => {
    const ev = evaluate(info, k.id, apps.map((a) => a.otonIndex), st.pakem);
    return `<li><button class="row" data-kep="${k.id}">${tile(k.icon, k.tone, 'sm')}<span class="grow"><span class="title">${esc(k.label)}</span></span><span class="badge r-${ev.rating}">${RATING[ev.rating].label}</span><span class="chev">›</span></button></li>`;
  }).join('');
  const lunarFlags = [s.purnama && ['Purnama', 'purnama'], s.tilem && ['Tilem', 'tilem'], s.ngunaratri && ['Ngunaratri'], s.mala && ['Mala/Nampih Sasih']].filter(Boolean);
  const ev = data().personalEvents.filter((e) => e.dateIso === info.iso || (e.isRecurringYearly && e.dateIso.slice(5) === info.iso.slice(5) && e.dateIso <= info.iso));
  const html = `
    <div class="card pad">
      <div class="small muted">${esc(fmtDate(ed))}</div>
      <div style="font-family:var(--font-display);font-size:25px;font-weight:700;margin:4px 0 2px">${esc(wetonLabel(p))}</div>
      <div class="small">${esc(balineseLine(info))}</div>
      ${lunarFlags.length ? `<div class="chips mt8">${lunarFlags.map(([f, m]) => `<span class="chip tag">${m ? moonDot(m) : ''}${esc(f)}</span>`).join('')}</div>` : ''}
    </div>
    ${info.rahinan.length || info.holidays.length ? `<div class="section-title">Rahinan & Libur</div>
      <div class="card pad stack">
        ${info.rahinan.length ? `<div class="chips">${info.rahinan.map(rahinanChip).join('')}</div>` : ''}
        ${info.rahinan.filter((r) => r.subtitle).map((r) => `<div class="small muted">${esc(r.title)} — ${esc(r.subtitle)}</div>`).join('')}
        ${info.holidays.length ? `<div class="chips">${info.holidays.map(holidayChip).join('')}</div>` : ''}
      </div>` : ''}
    ${ev.length ? `<div class="section-title">Acara Pribadi</div><ul class="list">${ev.map((e) => `<li><div class="row static"><span class="grow"><span class="title">${esc(e.title)}</span><div class="meta">${esc(e.notes || '')}</div></span></div></li>`).join('')}</ul>` : ''}
    <div class="section-title">Dewasa Ayu${apps.length ? ` · ${apps.length} pemohon` : ''}</div>
    <ul class="list">${dewasaRows}</ul>
    <div class="section-title">Dauh Ayu (Waktu Baik)</div>
    <div class="card pad">
      <div class="chips">${dauh.map((d) => `<span class="chip tag">${esc(d.period)} · ${esc(d.range)}</span>`).join('')}</div>
      <p class="small muted mt8" style="margin-bottom:0">Panca Dauh • ${esc(p.saptawara.name)}. Matahari terbit (Endag Surya) ${hhmm(sunrise)} ${esc(reg.tz)}.</p>
    </div>
    <div class="section-title">Pawukon & Wewaran</div>
    <div class="card pad"><div class="kv">
      ${kv('Wuku', `${p.wuku.name} (${p.wuku.i + 1}/30)`, `${p.wuku.dewa} · urip ${p.wuku.urip}`)}
      ${kv('Saptawara', `${p.saptawara.name} (${p.saptawara.indo})`, `urip ${p.saptawara.urip}`)}
      ${kv('Pancawara', p.pancawara.name, `urip ${p.pancawara.urip}`)}
      ${kv('Urip / Neptu', String(p.urip), p.pararasan ? `Pararasan ${p.pararasan}` : '')}
      ${kv('Ekawara', p.ekawara)}
      ${kv('Dwiwara', p.dwiwara)}
      ${kv('Triwara', p.triwara)}
      ${kv('Caturwara', p.caturwara)}
      ${kv('Sadwara', p.sadwara)}
      ${kv('Astawara', p.astawara)}
      ${kv('Sangawara', p.sangawara)}
      ${kv('Dasawara', p.dasawara)}
      ${kv('Hari ke-', `${p.index + 1} dari 210`)}
    </div></div>
    <div class="section-title">Wariga</div>
    <div class="card pad"><div class="kv">
      ${kv('Ingkel', p.ingkel.name, p.ingkel.desc)}
      ${kv('Jejepan', p.jejepan)}
      ${kv('Watek Alit', p.watekAlit)}
      ${kv('Watek Madya', p.watekMadya)}
      ${kv('Lintang', p.lintang)}
      ${kv('Pancasuda', p.pancasuda)}
      ${kv('Rakam', p.rakam)}
      ${kv('Eka Jala Rsi', p.ekaJalaRsi.name, p.ekaJalaRsi.ayu ? 'Ayu' : 'Ala')}
      ${kv('Pratiti', s.pratiti.name, s.pratiti.desc)}
    </div></div>
    <div class="section-title">Sasih & Penanggal</div>
    <div class="card pad"><div class="kv">
      ${kv('Tahun Saka', String(s.year))}
      ${kv('Sasih', s.sasihLabel, s.mala ? 'Nampih (bulan sisipan)' : '')}
      ${kv('Penanggal / Pangelong', s.lunarText)}
      ${kv('Ngunaratri', s.ngunaratri ? 'Ya' : 'Tidak')}
      ${kv('Pengalantaka', PENGALANTAKA_LABEL[st.pengalantaka])}
    </div></div>
    <div class="btn-row no-print">
      <button class="btn" data-act="ics">Simpan ke Kalender</button>
      <button class="btn primary" data-act="add">Tambah Acara</button>
    </div>`;
  sheet(fmtDate(ed, { short: true }), html, {
    onMount(body, close) {
      body.addEventListener('click', async (e) => {
        const kep = e.target.closest('[data-kep]')?.dataset.kep;
        if (kep) { openDewasaDetail(ed, kep); return; }
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (act === 'add') { close(); openEventForm(null, info.iso); }
        if (act === 'ics') {
          const events = info.rahinan.length ? info.rahinan.map((r, i) => ({ uid: `${info.iso}-${r.type}-${i}@kalenderbali`, date: info.iso, title: r.title, description: `${r.subtitle || ''}\n${wetonLabel(p)} · ${balineseLine(info)}`.trim(), reminders: [0], hour: 6 }))
            : [{ uid: `${info.iso}-wariga@kalenderbali`, date: info.iso, title: wetonLabel(p), description: balineseLine(info), reminders: [] }];
          await shareFile(`kalender-bali-${info.iso}.ics`, buildIcs(`Kalender Bali ${info.iso}`, events), 'text/calendar');
        }
      });
    },
  });
}
