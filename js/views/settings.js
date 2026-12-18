// Pengaturan: kalender & wariga, tema, pengingat (Tri Sandya & Rahinan via .ics), backup JSON, tentang.
import { icon } from '../icons.js';
import { settings, setSettings, exportBackup, importBackup, resetAll, data } from '../store.js';
import { REGIONS, sunriseMinutes } from '../sun.js';
import { PENGALANTAKA_LABEL } from '../engine.js';
import { PAKEM } from '../dewasa.js';
import { CATEGORY } from '../rahinan.js';
import { today, dayInfo } from '../cal.js';
import { FESTIVAL, mountFestivals } from '../festival.js';
import { icsEscape } from '../ics.js';
import { esc, toast, shareFile, confirmDialog, isIOS, isStandalone, hm, fmtDate, sheet, relDays } from '../ui.js';
import { rahinanIcs } from './rahinan.js';
import { agendaIcs } from './agenda.js';

export const APP_VERSION = '1.5.0';

export function triSandyaIcs(times) {
  const names = ['Pagi', 'Siang', 'Sore'];
  const start = new Date();
  const ymd = `${start.getFullYear()}${String(start.getMonth() + 1).padStart(2, '0')}${String(start.getDate()).padStart(2, '0')}`;
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KalenderBali//CoreEngine//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Puja Tri Sandya'];
  times.forEach((t, i) => {
    const [h, m] = t.split(':');
    const end = new Date(2000, 0, 1, +h, +m + 15);
    L.push('BEGIN:VEVENT', `UID:trisandya-${i}-${h}${m}@kalenderbali.pwa`, `DTSTAMP:${ymd}T000000Z`, `DTSTART:${ymd}T${h}${m}00`,
      `DTEND:${ymd}T${String(end.getHours()).padStart(2, '0')}${String(end.getMinutes()).padStart(2, '0')}00`, 'RRULE:FREQ=DAILY',
      `SUMMARY:${icsEscape(`Puja Tri Sandya ${names[i] || ''}`.trim())}`, `DESCRIPTION:${icsEscape('Waktunya Puja Tri Sandya. Om Swastyastu.')}`, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape('Waktunya Puja Tri Sandya')}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}

const sel = (name, options, cur) => `<select name="${name}" data-set="${name}">${Object.entries(options).map(([k, v]) => `<option value="${esc(k)}" ${String(cur) === String(k) ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`;
const swRow = (name, label, checked, sub = '') => `<li><label class="switch-row"><span class="grow"><span style="font-weight:600">${esc(label)}</span>${sub ? `<div class="small muted">${sub}</div>` : ''}</span><span class="switch"><input type="checkbox" data-set="${name}" ${checked ? 'checked' : ''}><span></span></span></label></li>`;
const selRow = (label, inner, sub = '') => `<li><div class="switch-row"><span class="grow"><span style="font-weight:600">${esc(label)}</span>${sub ? `<div class="small muted">${sub}</div>` : ''}</span><span class="field" style="width:56%;max-width:260px">${inner}</span></div></li>`;

export function render(root, _params, shell) {
  const st = settings();
  const t = today();
  const reg = REGIONS[st.region];
  const d = data();
  shell.setTitle('Pengaturan', `Versi ${APP_VERSION}`);
  shell.setActions('');
  const rr = st.rahinanReminder;
  root.innerHTML = `
    <div class="section-title">Kalender & Wariga</div>
    <ul class="list">
      ${selRow('Zona waktu', sel('region', Object.fromEntries(Object.entries(REGIONS).map(([k, v]) => [k, v.label])), st.region))}
      ${swRow('endagSurya', 'Endag Surya', st.endagSurya, `Hari Bali berganti saat matahari terbit (hari ini ${hm(sunriseMinutes(...dateParts(t.civil), reg))} ${esc(reg.tz)}), bukan tengah malam.`)}
      ${selRow('Pengalantaka', sel('pengalantaka', PENGALANTAKA_LABEL, st.pengalantaka), 'Penentuan Ngunaratri & Purnama/Tilem')}
      ${selRow('Pakem Dewasa', sel('pakem', Object.fromEntries(Object.entries(PAKEM).map(([k, v]) => [k, v.label])), st.pakem))}
      ${selRow('Awal minggu', sel('weekStart', { 0: 'Minggu', 1: 'Senin' }, st.weekStart))}
      ${selRow('Tampilan kalender', sel('calendarStyle', { STANDAR: 'Standar', KLASIK: 'Klasik Bali' }, st.calendarStyle))}
    </ul>
    <p class="small muted" style="margin:6px 4px 0">${esc(PAKEM[st.pakem].desc)}</p>

    <div class="section-title">Libur & Cuti</div>
    <ul class="list">
      ${swRow('showCuti', 'Tampilkan Cuti Bersama', st.showCuti)}
      ${swRow('showDispensasi', 'Dispensasi Bali', st.showDispensasi, 'Hari raya Hindu yang lazim diberi dispensasi kerja di Bali')}
    </ul>

    <div class="section-title">Tampilan & Tema</div>
    <div class="card pad"><div class="segmented">${Object.entries({ system: 'Ikuti Sistem', light: 'Terang', dark: 'Gelap' }).map(([k, v]) => `<button data-th="${k}" class="${st.theme === k ? 'on' : ''}">${v}</button>`).join('')}</div></div>
    <ul class="list mt8">
      ${Object.keys(FESTIVAL).filter((k) => k !== 'NYEPI').concat('NYEPI').map((k) => `<li><button class="row" data-fest-preview="${k}"><span class="grow"><span class="title">Pratinjau Tema ${esc(k[0] + k.slice(1).toLowerCase())}</span><div class="meta">${esc(nextFestival(k, t.bali))}</div></span><span class="chev">›</span></button></li>`).join('')}
    </ul>

    <div class="section-title">Pengingat & Tri Sandya</div>
    <div class="callout small">Di iPhone, PWA tidak dapat menjadwalkan notifikasi sendiri. Pengingat dikirim lewat aplikasi <b>Kalender iPhone</b>: ekspor .ics di bawah, lalu ketuk <b>Tambahkan Semua</b>. Alarm akan berbunyi walau aplikasi ini tertutup.</div>
    <ul class="list mt8">
      ${swRow('tsEnabled', 'Puja Tri Sandya', st.triSandya.enabled, 'Tampilkan jadwal di Hari Ini')}
      <li><div class="switch-row"><span class="grow small muted">Pagi · Siang · Sore</span>
        <span class="flex" style="gap:6px">${st.triSandya.times.map((tm, i) => `<span class="field" style="width:96px"><input type="time" value="${tm}" data-ts="${i}" aria-label="Waktu Tri Sandya ${i + 1}"></span>`).join('')}</span></div></li>
      <li><button class="row" data-act="ts-ics"><span class="grow"><span class="title">Pasang Alarm Tri Sandya</span><div class="meta">Acara harian berulang dengan alarm (.ics)</div></span><span class="chev">›</span></button></li>
    </ul>
    <div class="section-title">Pengingat Rahinan</div>
    <div class="card pad stack">
      <div><div class="small muted" style="font-weight:600;margin-bottom:6px">Ingatkan</div>
        <div class="chips">${[7, 3, 1, 0].map((x) => `<button class="chip ${rr.days.includes(x) ? 'on' : ''}" data-rd="${x}">${x === 0 ? 'Hari H' : 'H-' + x}</button>`).join('')}</div></div>
      <div class="field"><label>Jam pengingat</label><input type="time" value="${String(rr.hour).padStart(2, '0')}:00" step="3600" data-rh></div>
      <div><div class="small muted" style="font-weight:600;margin-bottom:6px">Jenis rahinan</div>
        <div class="chips">${Object.entries(CATEGORY).map(([k, c]) => `<button class="chip ${rr.categories.includes(k) ? 'on' : ''}" data-rc="${k}"><i class="dot" style="background:${c.color}"></i>${esc(k === 'PAWUKON_ROUTINE' ? 'Kajeng Kliwon dkk.' : c.label)}</button>`).join('')}</div></div>
      <button class="btn block" data-act="rah-ics">Ekspor Rahinan 12 Bulan (.ics)</button>
      <button class="btn block" data-act="all-ics">Ekspor Otonan, Piodalan & Acara (.ics)</button>
    </div>

    <div class="section-title">Data & Backup</div>
    <ul class="list">
      <li><button class="row" data-act="export"><span class="grow"><span class="title">Ekspor JSON (Backup v3)</span><div class="meta">${d.otonan.length} otonan · ${d.piodalan.length} piodalan · ${d.personalEvents.length} acara</div></span><span class="chev">›</span></button></li>
      <li><label class="row" style="cursor:pointer"><span class="grow"><span class="title">Impor JSON</span><div class="meta">Gabungkan dari backup (termasuk dari aplikasi Android)</div></span><span class="chev">›</span><input type="file" accept="application/json,.json" data-import class="sr-only"></label></li>
      <li><button class="row" data-act="welcome"><span class="grow"><span class="title">Lihat Sambutan Lagi</span><div class="meta">Zona waktu, otonan Anda & panduan pasang di iPhone</div></span><span class="chev">›</span></button></li>
      <li><button class="row" data-act="reset"><span class="grow"><span class="title" style="color:var(--bad)">Hapus Semua Data</span></span></button></li>
    </ul>
    <p class="small muted" style="margin:6px 4px 0">Semua data tersimpan lokal di perangkat ini (offline). Simpan backup secara berkala — iOS dapat menghapus data situs yang lama tidak dibuka bila aplikasi tidak dipasang di Layar Utama.</p>

    <div class="section-title">Tentang Kalender Bali</div>
    <div class="card pad small stack">
      <p style="margin:0">Pawukon, Sasih (Pengalantaka Eka Sungsang), Rahinan, Dewasa Ayu (Wapatangsada & Alahing Dewasa), Otonan, Piodalan, Dauh Ayu dan Endag Surya dihitung sepenuhnya di perangkat — hasilnya identik dengan mesin aplikasi Android Kalender Bali v0.4.2.</p>
      <p style="margin:0"><b>Status:</b> ${isStandalone() ? `Terpasang di Layar Utama ${icon('check', 't-sage')}` : isIOS() ? 'Dibuka di Safari — ketuk Bagikan › Tambah ke Layar Utama untuk memasang.' : 'Dibuka di browser.'}</p>
      <p style="margin:0"><b>Perbedaan versi iPhone:</b> widget layar utama, sinkronisasi Google Calendar dan Grup Keluarga (E2EE) tidak tersedia di PWA; gantinya gunakan ekspor/impor .ics & backup JSON. Notifikasi pengingat memakai alarm aplikasi Kalender iPhone.</p>
      <p style="margin:0" class="muted">Panduan Awal: label dirangkum otomatis dari Lontar Wariga; selaraskan dengan petunjuk Sulinggih/Pemangku setempat.</p>
    </div>
  `;
  const save = (patch) => { setSettings(patch); shell.rerender(); };
  root.onchange = async (e) => {
    const el = e.target;
    if (el.dataset.import !== undefined && el.files?.[0]) {
      try {
        const json = JSON.parse(await el.files[0].text());
        const r = importBackup(json);
        toast(`Diimpor: ${r.otonan} otonan, ${r.piodalan} piodalan, ${r.personalEvents} acara`);
        shell.rerender();
      } catch (err) { toast('Gagal impor backup: ' + err.message, 4000); }
      el.value = '';
      return;
    }
    if (el.dataset.ts !== undefined) {
      const times = [...st.triSandya.times]; times[+el.dataset.ts] = el.value || times[+el.dataset.ts];
      save({ triSandya: { ...st.triSandya, times } }); return;
    }
    if (el.dataset.rh !== undefined) { save({ rahinanReminder: { ...rr, hour: parseInt(el.value, 10) || 0 } }); return; }
    const k = el.dataset.set;
    if (!k) return;
    if (k === 'tsEnabled') { save({ triSandya: { ...st.triSandya, enabled: el.checked } }); return; }
    const v = el.type === 'checkbox' ? el.checked : k === 'weekStart' ? +el.value : el.value;
    save({ [k]: v });
  };
  root.onclick = async (e) => {
    const fp = e.target.closest('[data-fest-preview]');
    if (fp) { previewFestival(fp.dataset.festPreview, t, st); return; }
    const th = e.target.closest("[data-th]");
    if (th) { save({ theme: th.dataset.th }); return; }
    const rd = e.target.closest('[data-rd]');
    if (rd) { const x = +rd.dataset.rd; const days = rr.days.includes(x) ? rr.days.filter((y) => y !== x) : [...rr.days, x].sort((a, b) => b - a); save({ rahinanReminder: { ...rr, days } }); return; }
    const rc = e.target.closest('[data-rc]');
    if (rc) { const c = rc.dataset.rc; const categories = rr.categories.includes(c) ? rr.categories.filter((y) => y !== c) : [...rr.categories, c]; save({ rahinanReminder: { ...rr, categories } }); return; }
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'ts-ics') await shareFile('tri-sandya.ics', triSandyaIcs(st.triSandya.times), 'text/calendar');
    if (a === 'rah-ics') { const { ics, count } = rahinanIcs(t.bali, 366); const r = await shareFile('rahinan-12-bulan.ics', ics, 'text/calendar'); if (r !== 'cancelled') toast(`${count} rahinan diekspor`); }
    if (a === 'all-ics') { const { ics, count } = agendaIcs(null); if (!count) { toast('Belum ada otonan, piodalan, atau acara'); return; } const r = await shareFile('agenda-kalender-bali.ics', ics, 'text/calendar'); if (r !== 'cancelled') toast(`${count} jadwal diekspor`); }
    if (a === 'export') {
      const r = await shareFile(`kalender-bali-backup-${fmtDate(t.civil, { weekday: false, short: true }).replaceAll(' ', '-')}.json`, JSON.stringify(exportBackup(), null, 2), 'application/json');
      if (r !== 'cancelled') toast('Backup JSON v3 berhasil disimpan');
    }
    if (a === 'welcome') { (await import('../welcome.js')).openWelcome(() => shell.rerender()); return; }
    if (a === 'reset' && await confirmDialog('Hapus semua profil otonan, piodalan, acara dan pengaturan di perangkat ini?', { ok: 'Hapus Semua', danger: true })) { resetAll(); toast('Semua data dihapus'); shell.rerender(); }
  };
}

function dateParts(ed) {
  const dt = new Date(ed * 86400000);
  return [dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()];
}

// Tanggal hari raya berikutnya (untuk keterangan pratinjau).
function findFestival(kind, fromEd) {
  for (let ed = fromEd; ed < fromEd + 420; ed++) if (dayInfo(ed).rahinan.some((r) => r.type === kind)) return ed;
  return null;
}
function nextFestival(kind, fromEd) {
  const ed = findFestival(kind, fromEd);
  return ed == null ? 'Animasi otomatis tampil saat hari raya' : `Berikutnya ${fmtDate(ed)} · ${relDays(ed, fromEd)}`;
}
// Pratinjau kartu hero & sel kalender bertema hari raya.
async function previewFestival(kind, t, st) {
  const { heroHtml } = await import('./today.js');
  const ed = findFestival(kind, t.bali) ?? t.bali;
  const info = dayInfo(ed);
  const dark = document.documentElement.dataset.theme === 'dark';
  const c = FESTIVAL[kind].cell[dark ? 'dark' : 'light'];
  const fake = { ...t, bali: ed, civil: ed, beforeSunrise: false };
  sheet(`Tema ${kind[0] + kind.slice(1).toLowerCase()}`, `
    ${heroHtml(info, fake, { ...st, endagSurya: false }, null, kind)}
    <div class="section-title">Sel Kalender</div>
    <div class="card pad flex" style="gap:10px;justify-content:center">
      <div class="cal" style="box-shadow:none;padding:0;background:none"><div class="cal-grid" style="grid-template-columns:repeat(2,58px);gap:10px">
        <div class="cell fest" style="--fbg:${c[0]};--fb:${c[1]}"><canvas class="fx" data-fest="${kind}" data-mini></canvas><span class="n">${info.d}</span><span class="w">${esc(info.pawukon.pancawara.name)}</span><span class="mk"><i class="suci"></i></span></div>
        <div class="cell fest today" style="--fbg:${c[0]};--fb:${c[1]}"><canvas class="fx" data-fest="${kind}" data-mini data-sel></canvas><span class="n">${info.d}</span><span class="w">${esc(info.pawukon.pancawara.name)}</span><span class="mk"><i class="suci"></i></span></div>
      </div></div>
      <div class="small muted" style="flex:1">Kiri: tampilan di kalender. Kanan: saat hari raya jatuh pada hari ini.</div>
    </div>
    <p class="small muted center mt12">${esc(nextFestival(kind, t.bali))}</p>`, { onMount: (b) => mountFestivals(b) });
}
