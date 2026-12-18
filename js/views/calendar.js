// Kalender bulanan (tampilan Standar & Klasik Bali) + daftar rahinan/libur bulan ini.
import { PANCAWARA_DIR } from '../sky.js';
import { dayInfo, today } from '../cal.js';
import { toEpochDay, daysInMonth, dayOfWeek } from '../engine.js';
import { settings, setSettings, data } from '../store.js';
import { CATEGORY } from '../rahinan.js';
import { esc, BULAN, HARI_PENDEK, fmtDate, GEAR } from '../ui.js';
import { openDay } from './day.js';
import { FESTIVAL, festivalOf } from '../festival.js';

let ym = null;
let enterDir = 0; // arah animasi masuk bulan baru (-1 / 1)

const PRINT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/></svg>';

export function render(root, params, shell) {
  const t = today();
  const st = settings();
  if (params.ym) { const [y, m] = params.ym.split('-').map(Number); ym = { y, m }; }
  if (!ym) { const d = dayInfo(t.civil); ym = { y: d.y, m: d.m }; }
  const { y, m } = ym;
  const first = toEpochDay(y, m, 1);
  const n = daysInMonth(y, m);
  const ws = st.weekStart || 0;
  const lead = (dayOfWeek(first) - ws + 7) % 7;
  const cells = Math.ceil((lead + n) / 7) * 7;
  const klasik = st.calendarStyle === 'KLASIK';
  const events = new Set(data().personalEvents.map((e) => e.dateIso));
  const yearly = new Set(data().personalEvents.filter((e) => e.isRecurringYearly).map((e) => e.dateIso.slice(5)));
  const fInfo = dayInfo(first), lInfo = dayInfo(first + n - 1);
  const sasihRange = fInfo.saka.sasihLabel === lInfo.saka.sasihLabel ? `Sasih ${fInfo.saka.sasihLabel}` : `Sasih ${fInfo.saka.sasihLabel} – ${lInfo.saka.sasihLabel}`;
  shell.setTitle('Kalender', `Saka ${fInfo.saka.year}${lInfo.saka.year !== fInfo.saka.year ? '/' + lInfo.saka.year : ''} · ${sasihRange}`);
  shell.setActions(`<button class="icon-btn" data-top="print" aria-label="Cetak / Ekspor PDF">${PRINT}</button><a class="icon-btn" href="#/pengaturan" aria-label="Pengaturan">${GEAR}</a>`, (e) => {
    if (e.target.closest('[data-top=print]')) window.print();
  });

  const dark = document.documentElement.dataset.theme === 'dark';
  let grid = '';
  for (let i = 0; i < cells; i++) {
    const ed = first - lead + i;
    const info = dayInfo(ed);
    const out = info.m !== m;
    const fest = out ? null : festivalOf(info.rahinan);
    const major = !fest && info.rahinan.some((r) => r.category === 'MAJOR_HOLIDAY');
    const isToday = ed === t.civil;
    const cls = ['cell', out && 'out', info.dow === 0 && 'sun', info.isHoliday && 'hol', isToday && 'today', fest && 'fest', major && !out && 'major'].filter(Boolean).join(' ');
    // Penanda di bawah tanggal (seperti aplikasi asli): Purnama ●merah, Tilem ●gelap, Hari Suci ◆, Rahinan ◇, Acara pribadi ●hijau
    const rs = info.rahinan.filter((r) => r.type !== 'PURNAMA' && r.type !== 'TILEM');
    const mk = [
      info.saka.purnama && '<i class="purnama"></i>',
      info.saka.tilem && '<i class="tilem"></i>',
      rs.some((r) => r.category === 'MAJOR_HOLIDAY' || r.national) ? '<i class="suci"></i>' : rs.length ? '<i class="rahinan"></i>' : '',
      (events.has(info.iso) || yearly.has(info.iso.slice(5))) && '<i class="personal"></i>',
    ].filter(Boolean).join('');
    const p = info.pawukon;
    const ll = info.saka.lastLunar;
    const label = `${fmtDate(ed)}, ${p.saptawara.name} ${p.pancawara.name} ${p.wuku.name}${info.rahinan.length ? ', ' + info.rahinan.map((r) => r.title).join(', ') : ''}`;
    const fv = fest ? FESTIVAL[fest].cell[dark ? 'dark' : 'light'] : null;
    grid += `<button class="${cls}" data-ed="${ed}" data-key="${ed}" aria-label="${esc(label)}"${fv ? ` style="--fbg:${fv[0]};--fb:${fv[1]}"` : ''}>`
      + (fest ? `<canvas class="fx" data-fest="${fest}" data-mini${isToday ? ' data-sel' : ''} aria-hidden="true"></canvas>` : '')
      + `<span class="n">${info.d}</span>`
      + (klasik
        ? `<span class="w pw" style="--pw:${PANCAWARA_DIR[p.pancawara.i].bar}">${esc(p.pancawara.name)}</span><span class="w">${esc(p.wuku.name.slice(0, 6))}</span><span class="lun ${ll.phase === 'Penanggal' ? 'pen' : 'pang'}">${info.saka.lunar.map((l) => l.n).join('/')}</span>`
        : `<span class="w pw" style="--pw:${PANCAWARA_DIR[p.pancawara.i].bar}">${esc(p.pancawara.name)}</span>`)
      + `<span class="mk">${mk}</span></button>`;
  }
  const head = Array.from({ length: 7 }, (_, i) => (i + ws) % 7).map((d) => `<div class="${d === 0 ? 'sun' : ''}">${HARI_PENDEK[d]}</div>`).join('');

  // daftar bulan ini
  const items = [];
  for (let ed = first; ed < first + n; ed++) {
    const info = dayInfo(ed);
    const rs = info.rahinan.filter((r) => r.category !== 'PAWUKON_ROUTINE' || r.type === 'KAJENG_KLIWON');
    if (rs.length || info.holidays.length) items.push({ ed, info, rs });
  }
  const wukus = [...new Set(Array.from({ length: n }, (_, i) => dayInfo(first + i).pawukon.wuku.name))];

  root.innerHTML = `
    <div class="month-nav">
      <button class="icon-btn" data-nav="-1" aria-label="Bulan sebelumnya">‹</button>
      <div class="center" data-key="title-${y}-${m}"><h2>${BULAN[m - 1]} ${y}</h2><div class="sub2">${esc(wukus.join(' · '))}</div></div>
      <button class="icon-btn" data-nav="1" aria-label="Bulan berikutnya">›</button>
    </div>
    <div class="flex between no-print" style="margin-bottom:10px">
      <div class="segmented" style="flex:1;max-width:230px">
        <button data-style="STANDAR" class="${!klasik ? 'on' : ''}">Standar</button>
        <button data-style="KLASIK" class="${klasik ? 'on' : ''}">Klasik Bali</button>
      </div>
      <button class="btn small" data-nav="today">Hari Ini</button>
    </div>
    <div class="cal${klasik ? ' klasik' : ''}" id="cal">
      <div class="cal-head">${head}</div>
      <div class="cal-grid">${grid}</div>
    </div>
    <div class="legend">
      <span><span class="mk"><i class="purnama"></i></span> Purnama</span>
      <span><span class="mk"><i class="tilem"></i></span> Tilem</span>
      <span><span class="mk"><i class="suci"></i></span> Hari Suci</span>
      <span><span class="mk"><i class="rahinan"></i></span> Rahinan</span>
      <span><span class="mk"><i class="personal"></i></span> Acara pribadi</span>
      <span><b style="color:var(--holiday)">12</b> Libur / Minggu</span>
      <span><i class="sw" style="background:${FESTIVAL.GALUNGAN.cell[dark ? 'dark' : 'light'][0]};box-shadow:0 0 0 1.5px ${FESTIVAL.GALUNGAN.cell[dark ? 'dark' : 'light'][1]} inset"></i> Galungan · Kuningan · Nyepi</span>
      <span class="pw-leg">Pancawara:${PANCAWARA_DIR.map((x) => ` <i style="background:${x.bar}"></i>${x.name}`).join('')}</span>
      ${klasik ? '<span><b style="color:var(--holiday)">9</b> Penanggal · <b>9</b> Pangelong</span>' : ''}
    </div>
    <div class="section-title">Rahinan & Libur ${BULAN[m - 1]}</div>
    ${items.length ? `<ul class="list">${items.map(({ ed, info, rs }) => `<li><button class="row" data-ed="${ed}">
      <span class="date-badge${ed === t.civil ? ' today' : ''}${festivalOf(info.rahinan) ? ' f-' + festivalOf(info.rahinan) : ''}"${festivalOf(info.rahinan) ? ` style="--fbg:${FESTIVAL[festivalOf(info.rahinan)].cell[dark ? 'dark' : 'light'][0]};--fb:${FESTIVAL[festivalOf(info.rahinan)].cell[dark ? 'dark' : 'light'][1]}"` : ''}><span class="d">${info.d}</span><span class="m">${HARI_PENDEK[info.dow]}</span></span>
      <span class="grow">${rs.map((r) => `<div class="title" style="font-size:14.5px"><i class="dot" style="background:${CATEGORY[r.category].color}"></i> ${esc(r.title)}</div>`).join('')}
      ${info.holidays.map((h) => `<div class="meta"><span class="badge k-${h.kind}">${esc(h.title)}</span></div>`).join('')}</span>
      <span class="chev">›</span></button></li>`).join('')}</ul>` : '<div class="card"><div class="empty">Tidak ada rahinan.</div></div>'}
  `;
  const go = (delta) => {
    let nm = m + delta, ny = y;
    if (nm < 1) { nm = 12; ny--; } if (nm > 12) { nm = 1; ny++; }
    ym = { y: ny, m: nm };
    enterDir = delta;
    history.replaceState(null, '', `#/kalender?ym=${ny}-${String(nm).padStart(2, '0')}`);
    shell.rerender();
  };
  // Animasi keluar singkat, lalu ganti bulan (bulan baru masuk dari arah yang sama).
  const slideTo = (delta) => {
    const g = document.querySelector('#view .cal-grid');
    if (!g || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { go(delta); return; }
    g.classList.remove('drag'); g.classList.add('slide');
    g.style.transform = `translateX(${delta > 0 ? -38 : 38}%)`; g.style.opacity = '0';
    setTimeout(() => go(delta), 150);
  };
  root.onclick = (e) => {
    const c = e.target.closest('[data-ed]');
    if (c) { if (!swiped) openDay(+c.dataset.ed); return; }
    const nav = e.target.closest('[data-nav]')?.dataset.nav;
    if (nav === 'today') {
      const d = dayInfo(t.civil);
      if (d.y === y && d.m === m) return;
      const dir = d.y * 12 + d.m > y * 12 + m ? 1 : -1;
      ym = { y: d.y, m: d.m }; enterDir = dir;
      history.replaceState(null, '', '#/kalender'); shell.rerender(); return;
    }
    if (nav) { slideTo(+nav); return; }
    const sty = e.target.closest('[data-style]')?.dataset.style;
    if (sty) { setSettings({ calendarStyle: sty }); shell.rerender(); }
  };
  // Geser kiri/kanan: grid mengikuti jari, lalu meluncur ke bulan berikutnya.
  let x0 = null, y0 = null, axis = null, dx = 0, tStart = 0, swiped = false;
  const grid$ = () => document.querySelector('#view .cal-grid');
  root.ontouchstart = (e) => {
    if (!e.target.closest('#cal')) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; axis = null; dx = 0; tStart = performance.now(); swiped = false;
  };
  root.ontouchmove = (e) => {
    if (x0 == null) return;
    const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
    if (!axis) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; axis = Math.abs(mx) > Math.abs(my) * 1.2 ? 'x' : 'y'; }
    if (axis !== 'x') return;
    dx = mx;
    const g = grid$(); if (!g) return;
    g.classList.remove('slide'); g.classList.add('drag');
    const w = g.offsetWidth || 1;
    g.style.transform = `translateX(${dx}px)`;
    g.style.opacity = String(1 - Math.min(Math.abs(dx) / w, 1) * 0.6);
  };
  root.ontouchend = root.ontouchcancel = () => {
    if (x0 == null) return;
    x0 = null;
    if (axis !== 'x') return;
    const g = grid$(); if (!g) return;
    const v = Math.abs(dx) / Math.max(performance.now() - tStart, 1);
    swiped = true; setTimeout(() => { swiped = false; }, 60);
    if (Math.abs(dx) > 70 || (Math.abs(dx) > 24 && v > 0.45)) slideTo(dx < 0 ? 1 : -1);
    else { g.classList.remove('drag'); g.classList.add('slide'); g.style.transform = ''; g.style.opacity = ''; }
  };
}

// Setelah DOM diperbarui: bulan baru meluncur masuk.
export function afterRender(root) {
  const g = root.querySelector('.cal-grid');
  if (!g) return;
  if (!enterDir) { g.classList.remove('slide', 'drag'); g.style.transform = ''; g.style.opacity = ''; return; }
  const dir = enterDir; enterDir = 0;
  g.classList.remove('slide', 'drag');
  g.style.transform = `translateX(${dir > 0 ? 34 : -34}%)`; g.style.opacity = '0';
  void g.offsetWidth;
  g.classList.add('slide');
  g.style.transform = ''; g.style.opacity = '';
  const h = root.querySelector('.month-nav .center');
  if (h) { h.classList.remove('swap'); void h.offsetWidth; h.classList.add('swap'); }
}
