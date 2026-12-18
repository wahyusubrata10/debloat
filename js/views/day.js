// Lembar detail satu hari: Wariga lengkap, rahinan, libur, Dewasa Ayu, Dauh Ayu.
import { icon, tile, moonDot } from '../icons.js';
import { dayInfo, region, wetonLabel } from '../cal.js';
import { CATEGORY } from '../rahinan.js';
import { KEPERLUAN, RATING, evaluate, DAUH_AYU } from '../dewasa.js';
import { sunriseMinutes, hhmm } from '../sun.js';
import { settings, data } from '../store.js';
import { esc, fmtDate, sheet, shareFile, HARI_PENDEK, BULAN } from '../ui.js';
import { PANCAWARA_DIR } from '../sky.js';
import { buildIcs } from '../ics.js';
import { PENGALANTAKA_LABEL } from '../engine.js';
import { openDewasaDetail } from './dewasa.js';
import { applicantsFor } from './dewasa.js';
import { openEventForm } from './agenda.js';
import { cardKindFor } from '../card.js';
import { patraRule } from '../patra.js';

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

// Isi lembar untuk satu hari (dipakai ulang saat menggeser ke hari lain).
function dayContent(ed) {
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
      ${kv('Pancawara', p.pancawara.name, `urip ${p.pancawara.urip} · ${PANCAWARA_DIR[p.pancawara.i].arah} · ${PANCAWARA_DIR[p.pancawara.i].dewa} · ${PANCAWARA_DIR[p.pancawara.i].warna}`)}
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
    ${cardKindFor(info) ? `<button class="btn block mt12 card-cta no-print" data-act="card">${icon('jepun')} Kirim Kartu Ucapan</button>` : ''}
    ${patraRule('mt16 no-print')}
    <div class="btn-row no-print">
      <button class="btn" data-act="ics">Simpan ke Kalender</button>
      <button class="btn primary" data-act="add">Tambah Acara</button>
    </div>`;
  return html;
}

const navLabel = (ed) => { const i = dayInfo(ed); return `${HARI_PENDEK[i.dow]} ${i.d} ${BULAN[i.m - 1].slice(0, 3)}`; };
const navHtml = (ed) => `<div class="day-nav no-print">
    <button class="dn-btn" data-nav="-1" aria-label="Hari sebelumnya, ${esc(navLabel(ed - 1))}">‹ ${esc(navLabel(ed - 1))}</button>
    <span class="dn-hint" aria-hidden="true">geser untuk pindah hari</span>
    <button class="dn-btn" data-nav="1" aria-label="Hari berikutnya, ${esc(navLabel(ed + 1))}">${esc(navLabel(ed + 1))} ›</button></div>`;

export function openDay(ed0, { from = null } = {}) {
  let ed = ed0;
  const title = (e) => fmtDate(e, { short: true });
  sheet(title(ed), `<div class="day-navwrap">${navHtml(ed)}</div><div class="day-page">${dayContent(ed)}</div>`, {
    from,
    onMount(body, close) {
      const sh = body.closest('.sheet');
      const h2 = sh.querySelector('.sheet-head h2');
      const page = body.querySelector('.day-page');
      const navWrap = body.querySelector('.day-navwrap');
      const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
      let busy = false;
      // Pindah hari: halaman lama meluncur keluar, halaman baru masuk dari sisi berlawanan (pegas).
      const go = (dir) => {
        if (busy) return;
        busy = true;
        const w = Math.max(body.clientWidth, 280) * 0.4;
        const swap = () => {
          ed += dir;
          page.innerHTML = dayContent(ed);
          navWrap.innerHTML = navHtml(ed);
          h2.textContent = title(ed);
          sh.setAttribute('aria-label', title(ed));
          body.scrollTop = 0;
        };
        if (reduce()) { swap(); busy = false; return; }
        page.style.transition = 'transform .16s ease-in, opacity .16s ease-in';
        page.style.transform = `translateX(${-dir * w}px)`;
        page.style.opacity = '0';
        setTimeout(() => {
          swap();
          page.style.transition = 'none';
          page.style.transform = `translateX(${dir * w}px)`;
          void page.offsetWidth;
          page.style.transition = 'transform .42s var(--spring), opacity .28s ease-out';
          page.style.transform = '';
          page.style.opacity = '';
          setTimeout(() => { busy = false; }, 200);
        }, 160);
      };
      // Geser horizontal: kunci sumbu agar tidak bentrok dengan gulir/tarik-tutup lembar.
      let sx = null, sy = 0, lock = null, dx = 0, t0 = 0;
      body.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1 || busy) { sx = null; return; }
        sx = e.touches[0].clientX; sy = e.touches[0].clientY; lock = null; dx = 0; t0 = performance.now();
      }, { passive: true });
      body.addEventListener('touchmove', (e) => {
        if (sx == null) return;
        const ddx = e.touches[0].clientX - sx, ddy = e.touches[0].clientY - sy;
        if (!lock) {
          if (Math.abs(ddx) > 10 && Math.abs(ddx) > Math.abs(ddy) * 1.2) lock = 'x';
          else if (Math.abs(ddy) > 10) lock = 'y';
        }
        if (lock !== 'x') return;
        dx = ddx;
        page.style.transition = 'none';
        page.style.transform = `translateX(${dx}px)`;
        page.style.opacity = String(1 - Math.min(Math.abs(dx) / 500, 0.45));
        e.stopPropagation();
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
      const end = () => {
        if (lock === 'x') {
          const v = Math.abs(dx) / Math.max(performance.now() - t0, 1);
          if (Math.abs(dx) > 70 || (Math.abs(dx) > 25 && v > 0.5)) go(dx < 0 ? 1 : -1);
          else { page.style.transition = 'transform .38s var(--spring), opacity .2s'; page.style.transform = ''; page.style.opacity = ''; }
        }
        sx = null; lock = null;
      };
      body.addEventListener('touchend', end);
      body.addEventListener('touchcancel', end);

      body.addEventListener('click', async (e) => {
        const nav = e.target.closest('[data-nav]');
        if (nav) { go(+nav.dataset.nav); return; }
        const info = dayInfo(ed);
        const p = info.pawukon;
        const kepEl = e.target.closest('[data-kep]');
        if (kepEl) { openDewasaDetail(ed, kepEl.dataset.kep, { from: kepEl.querySelector('.tile, .badge') || kepEl }); return; }
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (act === 'add') { close(); openEventForm(null, info.iso); }
        if (act === 'card') { (await import('../card.js')).openCard({ kind: cardKindFor(info), ed }); }
        if (act === 'ics') {
          const events = info.rahinan.length ? info.rahinan.map((r, i) => ({ uid: `${info.iso}-${r.type}-${i}@kalenderbali`, date: info.iso, title: r.title, description: `${r.subtitle || ''}\n${wetonLabel(p)} · ${balineseLine(info)}`.trim(), reminders: [0], hour: 6 }))
            : [{ uid: `${info.iso}-wariga@kalenderbali`, date: info.iso, title: wetonLabel(p), description: balineseLine(info), reminders: [] }];
          await shareFile(`kalender-bali-${info.iso}.ics`, buildIcs(`Kalender Bali ${info.iso}`, events), 'text/calendar');
        }
      });
    },
  });
}
