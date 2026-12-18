// Daftar Rahinan mendatang dengan filter jenis + ekspor .ics (dengan alarm pengingat).
import { dayInfo, today, wetonLabel } from '../cal.js';
import { FESTIVAL, festivalOf } from '../festival.js';
import { CATEGORY } from '../rahinan.js';
import { settings } from '../store.js';
import { esc, fmtDate, relDays, BULAN, HARI_PENDEK, shareFile, toast } from '../ui.js';
import { buildIcs } from '../ics.js';
import { openDay, balineseLine } from './day.js';

let filter = null; // null = semua
let range = 6;     // bulan
let showLibur = true;

export function collectRahinan(fromEd, toEd, cats) {
  const out = [];
  for (let ed = fromEd; ed <= toEd; ed++) {
    const info = dayInfo(ed);
    const rs = info.rahinan.filter((r) => !cats || cats.includes(r.category));
    if (rs.length) out.push({ ed, info, rs });
  }
  return out;
}

export function rahinanIcs(fromEd, days) {
  const st = settings().rahinanReminder;
  const list = collectRahinan(fromEd, fromEd + days - 1, st.categories);
  const events = [];
  for (const { info, rs } of list) for (const r of rs) {
    events.push({ uid: `${info.iso}-${r.type}@kalenderbali.pwa`, date: info.iso, title: r.title,
      description: [r.subtitle, `${wetonLabel(info.pawukon)} · ${balineseLine(info)}`].filter(Boolean).join('\n'), reminders: st.days, hour: st.hour });
  }
  return { ics: buildIcs('Rahinan Kalender Bali', events), count: events.length };
}

export function render(root, _params, shell) {
  const t = today();
  const from = t.bali;
  const to = from + Math.round(range * 30.44);
  const cats = filter ? [filter] : null;
  const list = collectRahinan(from, to, cats);
  const libur = [];
  if (showLibur && !filter) for (let ed = from; ed <= to; ed++) { const i = dayInfo(ed); if (i.holidays.some((h) => h.kind !== 'DISPENSASI')) libur.push(ed); }
  const rows = new Map();
  for (const x of list) rows.set(x.ed, x);
  for (const ed of libur) if (!rows.has(ed)) rows.set(ed, { ed, info: dayInfo(ed), rs: [] });
  const sorted = [...rows.values()].sort((a, b) => a.ed - b.ed);
  shell.setTitle('Rahinan', `${sorted.length} hari dalam ${range} bulan ke depan`);

  let html = `
    <div class="scroll-x" role="tablist" aria-label="Filter Jenis Rahinan">
      <button class="chip ${!filter ? 'on' : ''}" data-f="">Semua</button>
      ${Object.entries(CATEGORY).map(([k, c]) => `<button class="chip ${filter === k ? 'on' : ''}" data-f="${k}"><i class="dot" style="background:${filter === k ? '#fff' : c.color}"></i>${esc(k === 'PAWUKON_ROUTINE' ? 'Kajeng Kliwon dkk.' : c.label)}</button>`).join('')}
    </div>
    <div class="flex between mt8">
      <div class="segmented" style="flex:1">${[1, 3, 6, 12].map((r) => `<button data-r="${r}" class="${range === r ? 'on' : ''}">${r} bln</button>`).join('')}</div>
      <button class="btn small" data-act="ics">Ekspor .ics</button>
    </div>`;
  const dark = document.documentElement.dataset.theme === 'dark';
  let month = '';
  let open = false;
  for (const { ed, info, rs } of sorted) {
    const key = `${info.y}-${info.m}`;
    if (key !== month) {
      if (open) html += '</ul>';
      html += `<div class="section-title">${BULAN[info.m - 1]} ${info.y}</div><ul class="list">`;
      month = key; open = true;
    }
    const weton = wetonLabel(info.pawukon);
    const fk = festivalOf(info.rahinan);
    html += `<li><button class="row" data-ed="${ed}">
      <span class="date-badge${ed === t.civil ? ' today' : ''}${fk ? ' f-' + fk : ''}"${fk ? ` style="--fbg:${FESTIVAL[fk].cell[dark ? 'dark' : 'light'][0]};--fb:${FESTIVAL[fk].cell[dark ? 'dark' : 'light'][1]}"` : ''}><span class="d">${info.d}</span><span class="m">${HARI_PENDEK[info.dow]}</span></span>
      <span class="grow">
        ${rs.map((r) => `<div class="title" style="font-size:15px"><i class="dot" style="background:${CATEGORY[r.category].color}"></i> ${esc(r.title)}</div>${r.subtitle && r.subtitle !== weton ? `<div class="meta">${esc(r.subtitle)}</div>` : ''}`).join('')}
        ${info.holidays.filter((h) => h.kind !== 'DISPENSASI' || rs.length).map((h) => `<div class="meta"><span class="badge k-${h.kind}">${esc(h.title)}</span></div>`).join('')}
        <div class="meta">${esc(weton)}</div>
      </span>
      <span class="end">${esc(relDays(ed, t.bali))}</span></button></li>`;
  }
  if (open) html += '</ul>';
  if (!sorted.length) html += '<div class="card mt12"><div class="empty">Tidak ada rahinan untuk filter ini.</div></div>';
  html += `<p class="small muted center mt16">Ekspor .ics menambahkan rahinan ke aplikasi Kalender iPhone beserta alarm pengingat (H-${settings().rahinanReminder.days.join(', H-')}).</p>`;
  root.innerHTML = html;
  root.onclick = async (e) => {
    const f = e.target.closest('[data-f]');
    if (f) {
      filter = f.dataset.f || null; shell.rerender();
      const on = document.querySelector('#view .scroll-x .chip.on');
      on?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      return;
    }
    const r = e.target.closest('[data-r]');
    if (r) { range = +r.dataset.r; shell.rerender(); return; }
    const d = e.target.closest('[data-ed]');
    if (d) { openDay(+d.dataset.ed, { from: d.querySelector('.date-badge') || d }); return; }
    if (e.target.closest('[data-act=ics]')) {
      const { ics, count } = rahinanIcs(from, Math.round(range * 30.44) + 1);
      const res = await shareFile(`rahinan-kalender-bali-${fmtDate(from, { weekday: false, short: true }).replaceAll(' ', '-')}.ics`, ics, 'text/calendar');
      if (res !== 'cancelled') toast(`${count} rahinan diekspor`);
    }
  };
}
