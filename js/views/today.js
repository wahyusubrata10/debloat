// Beranda "Hari Ini": tanggal Bali efektif (Endag Surya), rahinan, pengingat & agenda terdekat.
import { icon, moonDot } from '../icons.js';
import { dayInfo, today, region, wetonLabel } from '../cal.js';
import { settings, setSettings } from '../store.js';
import { esc, fmtDate, relDays, hm, isIOS, isStandalone } from '../ui.js';
import { openDay, rahinanChip, holidayChip, balineseLine } from './day.js';
import { upcomingAgenda, agendaRow, remindersDue } from './agenda.js';
import { CATEGORY } from '../rahinan.js';
import { FESTIVAL, festivalOf } from '../festival.js';

let timer = null;

export function upcomingRahinan(fromEd, days, filter = null) {
  const out = [];
  for (let ed = fromEd; ed < fromEd + days; ed++) {
    const info = dayInfo(ed);
    for (const r of info.rahinan) if (!filter || filter(r)) out.push({ ed, r, info });
  }
  return out;
}

function nextTriSandya(minutes) {
  const st = settings().triSandya;
  if (!st.enabled) return null;
  const ts = st.times.map((t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; }).sort((a, b) => a - b);
  const names = ['Pagi', 'Siang', 'Sore'];
  const i = ts.findIndex((t) => t >= minutes);
  return i >= 0 ? { label: names[i] || '', t: ts[i], tomorrow: false, all: ts } : { label: names[0], t: ts[0], tomorrow: true, all: ts };
}

// Kartu hero: hari Bali efektif. Pada Nyepi/Galungan/Kuningan tampil banner hari raya dengan animasi.
export function heroHtml(info, t, st, reg, forceKind = null) {
  const p = info.pawukon;
  const kind = forceKind || festivalOf(info.rahinan);
  const f = kind ? FESTIVAL[kind] : null;
  const style = f ? ` style="--g1:${f.grad[0]};--g2:${f.grad[1]};--g3:${f.grad[2]};--fb:${f.border};--fa:${f.accent}"` : '';
  return `<section class="hero${f ? ' fest' : ''}"${style}>
      ${f ? `<canvas class="fx" data-fest="${kind}" aria-hidden="true"></canvas>
      <div class="fest-copy"><div class="kicker">${icon('sparkle')} Rahajeng ${esc(kind[0] + kind.slice(1).toLowerCase())}</div>
      <div class="banner">${esc(f.title)}</div>
      <div class="banner-note">${esc(f.sub(info.saka.year))} · ${esc(f.note)}</div></div>` : '<div class="kicker">Rahina Ring Bali</div>'}
      <div class="greg">${esc(fmtDate(t.bali))}${t.bali !== t.civil ? ' · hari Bali' : ''}</div>
      <div class="weton">${esc(wetonLabel(p))}</div>
      <div class="saka">${esc(balineseLine(info))}</div>
      <div class="pills">
        <span class="pill">Urip ${p.urip}</span>
        <span class="pill">${esc(p.triwara)} · ${esc(p.sadwara)}</span>
        <span class="pill">Ingkel ${esc(p.ingkel.name)}</span>
        ${info.saka.purnama ? `<span class="pill">${moonDot('purnama')}Purnama</span>` : ''}${info.saka.tilem ? `<span class="pill">${moonDot('tilem')}Tilem</span>` : ''}
      </div>
      ${st.endagSurya && reg ? `<div class="note">${t.beforeSunrise
        ? `Sebelum matahari terbit (${hm(t.sunrise)} ${esc(reg.tz)}) — menurut Endag Surya masih terhitung hari ${esc(wetonLabel(info.pawukon))}.`
        : `Matahari terbit ${hm(t.sunrise)} ${esc(reg.tz)} · pergantian hari Bali mengikuti Endag Surya.`}</div>` : ''}
      <button class="more" data-day="${t.bali}">Detail ›</button>
    </section>`;
}

export function render(root, _params, shell) {
  const t = today();
  const info = dayInfo(t.bali);
  const civil = dayInfo(t.civil);
  const reg = region();
  const st = settings();
  shell.setTitle('Hari Ini', fmtDate(t.civil));
  const p = info.pawukon;
  const holy = [...info.rahinan];
  const showInstall = isIOS() && !isStandalone() && !st.installDismissed;
  const ts = nextTriSandya(t.minutes);
  const due = remindersDue(t.bali);
  const rah = upcomingRahinan(t.bali + 1, 45, (r) => r.category !== 'PAWUKON_ROUTINE' || r.type === 'KAJENG_KLIWON').slice(0, 6);
  const agenda = upcomingAgenda(t.bali, 120);
  const group = (type) => agenda.filter((a) => a.type === type).slice(0, 3);
  const section = (title, items, empty, link) => `<div class="section-title">${title}${link ? `<a href="${link}">Semua</a>` : ''}</div>
    ${items.length ? `<ul class="list">${items.map((a) => agendaRow(a, t.bali)).join('')}</ul>` : `<div class="card"><div class="empty">${empty}</div></div>`}`;

  root.innerHTML = `
    ${showInstall ? `<div class="install-banner"><img src="icons/apple-touch-icon.png" alt=""><div class="grow"><b>Pasang di iPhone</b>Ketuk <svg class="share-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M5 11v9h14v-9"/></svg> Bagikan lalu <b style="display:inline;font-size:inherit">Tambah ke Layar Utama</b> agar bisa dipakai offline seperti aplikasi.</div><button class="icon-btn" data-act="dismiss" aria-label="Tutup">${icon('close')}</button></div>` : ''}
    ${heroHtml(info, t, st, reg)}

    ${holy.length || civil.holidays.length ? `<div class="section-title">Hari Suci Hari Ini</div>
      <div class="card pad stack">
        ${holy.length ? `<div class="chips">${holy.map(rahinanChip).join('')}</div>` : ''}
        ${civil.holidays.length ? `<div class="chips">${civil.holidays.map(holidayChip).join('')}</div>` : ''}
      </div>` : ''}

    ${due.length ? `<div class="section-title">Pengingat</div><ul class="list">${due.map((a) => agendaRow(a, t.bali, true)).join('')}</ul>` : ''}

    ${ts ? `<div class="section-title">Puja Tri Sandya</div>
      <div class="card pad flex between">
        <div><div style="font-weight:700;font-size:17px">${ts.tomorrow ? 'Besok ' : ''}${esc(ts.label)} · ${hm(ts.t)}</div>
        <div class="small muted">${ts.all.map(hm).join(' · ')} ${esc(reg.tz)}</div></div>
        <a class="btn small" href="#/pengaturan">Atur</a>
      </div>` : ''}

    <div class="section-title">Rahinan Terdekat<a href="#/rahinan">Semua</a></div>
    ${rah.length ? `<ul class="list">${rah.map(({ ed, r }) => `<li><button class="row" data-day="${ed}">
        <span class="date-badge"><span class="d">${fmtDate(ed, { weekday: false, year: false }).split(' ')[0]}</span><span class="m">${fmtDate(ed, { weekday: false, short: true, year: false }).split(' ')[1]}</span></span>
        <span class="grow"><span class="title">${esc(r.title)}</span><div class="meta"><i class="dot" style="background:${CATEGORY[r.category].color}"></i> ${esc(r.subtitle || CATEGORY[r.category].label)}</div></span>
        <span class="end">${esc(relDays(ed, t.bali))}</span></button></li>`).join('')}</ul>` : '<div class="card"><div class="empty">Tidak ada rahinan dalam 45 hari.</div></div>'}

    ${section('Otonan Terdekat', group('OTONAN'), 'Belum ada profil Otonan. <a href="#/agenda?tab=otonan">Catat Otonan</a>', '#/agenda?tab=otonan')}
    ${section('Piodalan Terdekat', group('PIODALAN'), 'Belum ada jadwal Piodalan. <a href="#/agenda?tab=piodalan">Tambah</a>', '#/agenda?tab=piodalan')}
    ${section('Acara Terdekat', group('EVENT'), 'Belum ada Acara Pribadi. <a href="#/agenda?tab=acara">Tambah</a>', '#/agenda?tab=acara')}
    <div class="btn-row"><a class="btn block" href="#/dewasa">Cari Dewasa Ayu ›</a></div>
  `;
  root.onclick = (e) => {
    const d = e.target.closest('[data-day]');
    if (d) { openDay(+d.dataset.day); return; }
    if (e.target.closest('[data-act=dismiss]')) { setSettings({ installDismissed: true }); shell.rerender(); return; }
    const ag = e.target.closest('[data-agenda]');
    if (ag) import('./agenda.js').then((m) => m.openAgendaItem(ag.dataset.agenda, ag.dataset.id, +ag.dataset.ed));
  };
  // Segarkan setiap menit agar pergantian Endag Surya / Tri Sandya terlihat.
  clearInterval(timer);
  timer = setInterval(() => { const n = today(); if (n.bali !== t.bali || n.civil !== t.civil || (ts && n.minutes > ts.t && !ts.tomorrow)) shell.rerender(); }, 60000);
}
export function unmount() { clearInterval(timer); }
