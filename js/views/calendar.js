// Kalender bulanan (tampilan Standar & Klasik Bali) + daftar rahinan/libur bulan ini.
import { PANCAWARA_DIR } from '../sky.js';
import { dayInfo, today } from '../cal.js';
import { toEpochDay, daysInMonth, dayOfWeek, pawukonIndex } from '../engine.js';
import { settings, setSettings, data } from '../store.js';
import { CATEGORY } from '../rahinan.js';
import { esc, BULAN, HARI_PENDEK, fmtDate, GEAR } from '../ui.js';
import { openDay } from './day.js';
import { FESTIVAL, festivalOf } from '../festival.js';
import { yearHtml } from './year.js';
import { wheelHtml, bindWheel, rotFor } from './wheel.js';
import { bindLongPress, closePeek } from '../peek.js';
import { patraMini } from '../patra.js';

let ym = null;
let enterDir = 0; // arah animasi masuk bulan baru (-1 / 1)
let view = 'bulan'; // 'bulan' | 'tahun' | 'pawukon'
let yy = null;
const wheel = { sel: null, rot: 0 };
let zoom = null; // animasi FLIP antar Bulan ⇄ Tahun
let lpConsumed = () => false;
let shellRef = null;
const VIEWS = [['bulan', 'Bulan'], ['tahun', 'Tahun'], ['pawukon', 'Pawukon']];

const PRINT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/></svg>';

const viewSeg = () => `<div class="segmented view-seg no-print" role="tablist" aria-label="Tampilan kalender">${VIEWS.map(([k, l]) => `<button data-view="${k}" role="tab" aria-selected="${view === k}" class="${view === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const setHash = () => {
  const q = view === 'tahun' ? `?v=tahun&y=${yy}` : view === 'pawukon' ? `?v=pawukon&w=${wheel.sel}` : ym ? `?ym=${ym.y}-${String(ym.m).padStart(2, '0')}` : '';
  history.replaceState(null, '', `#/kalender${q}`);
};

export function render(root, params, shell) {
  const t = today();
  shellRef = shell;
  if (params.v === 'tahun' || params.v === 'pawukon') view = params.v;
  else if (params.ym) view = 'bulan';
  if (params.ym) { const [y, m] = params.ym.split('-').map(Number); ym = { y, m }; }
  if (!ym) { const d = dayInfo(t.civil); ym = { y: d.y, m: d.m }; }
  if (params.y) yy = +params.y;
  if (yy == null) yy = ym.y;
  if (params.w != null && params.w !== '' && +params.w !== wheel.sel) { wheel.sel = ((+params.w % 30) + 30) % 30; wheel.rot = rotFor(wheel.sel); }
  if (wheel.sel == null) { wheel.sel = Math.floor(pawukonIndex(t.bali) / 7); wheel.rot = rotFor(wheel.sel); }
  lpConsumed = bindLongPress(root, '.cal-grid .cell[data-ed]');
  if (view === 'tahun') return renderYear(root, shell, t);
  if (view === 'pawukon') return renderWheel(root, shell, t);
  renderMonth(root, shell, t);
}

function topActions(shell) {
  shell.setActions(`<button class="icon-btn" data-top="print" aria-label="Cetak / Ekspor PDF">${PRINT}</button><a class="icon-btn" href="#/pengaturan" aria-label="Pengaturan">${GEAR}</a>`, (e) => {
    if (e.target.closest('[data-top=print]')) window.print();
  });
}

function switchView(v, shell) {
  if (v === view) return;
  closePeek();
  if (v === 'tahun' && view === 'bulan') { zoomToYear(shell); return; }
  if (v === 'bulan' && view === 'tahun') {
    const el = document.querySelector(`#view .ym[data-ym="${ym.y}-${ym.m}"]`) || document.querySelector('#view .ym.cur');
    if (el) { zoomToMonth(el, shell); return; }
  }
  view = v; setHash(); shell.rerender();
}
function zoomToYear(shell) {
  const cal = document.querySelector('#view .cal');
  zoom = cal ? { type: 'out', rect: cal.getBoundingClientRect(), key: `${ym.y}-${ym.m}` } : null;
  yy = ym.y; view = 'tahun'; setHash(); shell.rerender();
}
function zoomToMonth(el, shell) {
  const [y, m] = el.dataset.ym.split('-').map(Number);
  zoom = { type: 'in', rect: el.getBoundingClientRect() };
  ym = { y, m }; view = 'bulan'; setHash(); shell.rerender();
}

// Cubit dua jari: Bulan → (perkecil) Tahun; Tahun → (perbesar) Bulan di bawah jari.
let pinch = null;
function pinchStart(e) {
  if (e.touches.length !== 2) return false;
  const [a, b] = e.touches;
  const el = view === 'tahun' ? document.querySelector('#view .year-grid') : document.querySelector('#view .cal');
  if (!el) return false;
  pinch = { d0: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), s: 1, el, cx: (a.clientX + b.clientX) / 2, cy: (a.clientY + b.clientY) / 2 };
  const r = el.getBoundingClientRect();
  el.style.transformOrigin = `${pinch.cx - r.left}px ${pinch.cy - r.top}px`;
  el.style.transition = 'none';
  return true;
}
function pinchMove(e) {
  if (!pinch || e.touches.length !== 2) return;
  const [a, b] = e.touches;
  pinch.s = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d0;
  const s = view === 'tahun' ? Math.min(Math.max(pinch.s, 0.9), 1.6) : Math.min(Math.max(pinch.s, 0.55), 1.08);
  pinch.el.style.transform = `scale(${s})`;
  pinch.el.style.opacity = view === 'tahun' ? '1' : String(Math.min(1, 0.35 + s * 0.65));
  if (e.cancelable) e.preventDefault();
}
function pinchEnd(shell) {
  if (!pinch) return;
  const p = pinch; pinch = null;
  const reset = () => { p.el.style.transition = 'transform .4s var(--spring), opacity .3s'; p.el.style.transform = ''; p.el.style.opacity = ''; };
  if (view === 'bulan' && p.s < 0.82) { p.el.style.transform = ''; p.el.style.opacity = ''; p.el.style.transformOrigin = ''; zoomToYear(shell); return; }
  if (view === 'tahun' && p.s > 1.22) {
    const hit = document.elementFromPoint(p.cx, p.cy)?.closest('.ym');
    p.el.style.transform = ''; p.el.style.transformOrigin = '';
    if (hit) { zoomToMonth(hit, shell); return; }
  }
  reset();
}

function renderYear(root, shell, t) {
  const y = yy;
  const a = dayInfo(toEpochDay(y, 1, 1)).saka.year, b = dayInfo(toEpochDay(y, 12, 31)).saka.year;
  shell.setTitle('Kalender', `Tahun ${y} · Saka ${a}${b !== a ? '/' + b : ''}`);
  topActions(shell);
  root.innerHTML = `${viewSeg()}
    <div class="month-nav">
      <button class="icon-btn" data-nav="-1" aria-label="Tahun sebelumnya">‹</button>
      <div class="center" data-key="ytitle-${y}"><h2>${y}</h2><div class="sub2">Saka ${a}${b !== a ? ' – ' + b : ''}</div></div>
      <button class="icon-btn" data-nav="1" aria-label="Tahun berikutnya">›</button>
    </div>
    <div class="flex between no-print" style="margin-bottom:10px"><span class="small muted">Ketuk bulan untuk membuka</span><button class="btn small" data-nav="today">Tahun Ini</button></div>
    ${yearHtml(y)}`;
  bindCommon(root, shell, t, {
    grid: () => document.querySelector('#view .year-grid'),
    go: (d) => { yy += d; enterDir = d; setHash(); shell.rerender(); },
    today: () => { const d = dayInfo(t.civil); if (d.y === yy) return; enterDir = d.y > yy ? 1 : -1; yy = d.y; setHash(); shell.rerender(); },
  });
}

function renderWheel(root, shell, t) {
  shell.setTitle('Kalender', 'Pawukon · siklus 210 hari');
  topActions(shell);
  root.innerHTML = `${viewSeg()}${wheelHtml(wheel.sel, wheel.rot)}`;
  root.onclick = (e) => {
    const v = e.target.closest('[data-view]')?.dataset.view;
    if (v) { switchView(v, shell); return; }
    const st = e.target.closest('[data-wstep]');
    if (st) { wheel.goTo?.(((wheel.sel + +st.dataset.wstep) % 30 + 30) % 30); return; }
    const c = e.target.closest('[data-ed]');
    if (c) openDay(+c.dataset.ed, { from: c.querySelector('.date-badge') || c });
  };
  root.ontouchstart = root.ontouchmove = root.ontouchend = root.ontouchcancel = null;
  root.onkeydown = (e) => {
    if (!e.target.closest('svg.wheel, .wheel-wrap')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); wheel.goTo?.((wheel.sel + 1) % 30); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); wheel.goTo?.((wheel.sel + 29) % 30); }
  };
}

function renderMonth(root, shell, t) {
  const st = settings();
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
  topActions(shell);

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

  root.innerHTML = `${viewSeg()}
    <div class="month-nav">
      <button class="icon-btn" data-nav="-1" aria-label="Bulan sebelumnya">‹</button>
      <div class="center" data-key="title-${y}-${m}"><h2>${BULAN[m - 1]} ${y}</h2>${patraMini()}<div class="sub2">${esc(wukus.join(' · '))}</div></div>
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
  bindCommon(root, shell, t, {
    grid: () => document.querySelector('#view .cal-grid'),
    go: (delta) => {
      let nm = ym.m + delta, ny = ym.y;
      if (nm < 1) { nm = 12; ny--; } if (nm > 12) { nm = 1; ny++; }
      ym = { y: ny, m: nm }; enterDir = delta; setHash(); shell.rerender();
    },
    today: () => {
      const d = dayInfo(t.civil);
      if (d.y === ym.y && d.m === ym.m) return;
      enterDir = d.y * 12 + d.m > ym.y * 12 + ym.m ? 1 : -1;
      ym = { y: d.y, m: d.m }; setHash(); shell.rerender();
    },
  });
}

// Navigasi, geser kiri/kanan, cubit & ketukan — dipakai tampilan Bulan dan Tahun.
function bindCommon(root, shell, t, { grid, go, today: goToday }) {
  const slideTo = (delta) => {
    const g = grid();
    if (!g || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { go(delta); return; }
    g.classList.remove('drag'); g.classList.add('slide');
    g.style.transform = `translateX(${delta > 0 ? -38 : 38}%)`; g.style.opacity = '0';
    setTimeout(() => go(delta), 150);
  };
  root.onkeydown = null;
  root.onclick = (e) => {
    const v = e.target.closest('[data-view]')?.dataset.view;
    if (v) { switchView(v, shell); return; }
    const mm = e.target.closest('[data-ym]');
    if (mm) { if (!swiped) zoomToMonth(mm, shell); return; }
    const c = e.target.closest('[data-ed]');
    if (c) { if (!swiped && !lpConsumed()) openDay(+c.dataset.ed, { from: c.classList.contains('row') ? c.querySelector('.date-badge') : c }); return; }
    const nav = e.target.closest('[data-nav]')?.dataset.nav;
    if (nav === 'today') { goToday(); return; }
    if (nav) { slideTo(+nav); return; }
    const sty = e.target.closest('[data-style]')?.dataset.style;
    if (sty) { setSettings({ calendarStyle: sty }); shell.rerender(); }
  };
  // Geser kiri/kanan: grid mengikuti jari, lalu meluncur ke bulan/tahun berikutnya.
  let x0 = null, y0 = null, axis = null, dx = 0, tStart = 0, swiped = false;
  root.ontouchstart = (e) => {
    if (e.touches.length === 2 && e.target.closest('#cal, .year-wrap')) { x0 = null; pinchStart(e); return; }
    if (!e.target.closest('#cal, .year-wrap')) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; axis = null; dx = 0; tStart = performance.now(); swiped = false;
  };
  root.ontouchmove = (e) => {
    if (pinch) { pinchMove(e); return; }
    if (x0 == null) return;
    const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
    if (!axis) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; axis = Math.abs(mx) > Math.abs(my) * 1.2 ? 'x' : 'y'; }
    if (axis !== 'x') return;
    dx = mx;
    const g = grid(); if (!g) return;
    g.classList.remove('slide'); g.classList.add('drag');
    const w = g.offsetWidth || 1;
    g.style.transform = `translateX(${dx}px)`;
    g.style.opacity = String(1 - Math.min(Math.abs(dx) / w, 1) * 0.6);
  };
  root.ontouchend = root.ontouchcancel = (e) => {
    if (pinch) { if (!e.touches || e.touches.length < 2) { swiped = true; setTimeout(() => { swiped = false; }, 350); pinchEnd(shell); } return; }
    if (x0 == null) return;
    x0 = null;
    if (axis !== 'x') return;
    const g = grid(); if (!g) return;
    const v = Math.abs(dx) / Math.max(performance.now() - tStart, 1);
    swiped = true; setTimeout(() => { swiped = false; }, 60);
    if (Math.abs(dx) > 70 || (Math.abs(dx) > 24 && v > 0.45)) slideTo(dx < 0 ? 1 : -1);
    else { g.classList.remove('drag'); g.classList.add('slide'); g.style.transform = ''; g.style.opacity = ''; }
  };
}

// Setelah DOM diperbarui: bulan baru meluncur masuk.
export function afterRender(root) {
  if (view === 'pawukon') {
    bindWheel(root, wheel, (w) => {
      if (w === wheel.sel) return;
      wheel.sel = w; setHash();
      shellRef?.rerender();
    });
    return;
  }
  if (zoom) { runZoom(root); return; }
  const g = root.querySelector(view === 'tahun' ? '.year-grid' : '.cal-grid');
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

// Animasi FLIP: bulan mengecil menjadi kotak mini di tampilan setahun, atau sebaliknya.
function runZoom(root) {
  const z = zoom; zoom = null; enterDir = 0;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ease = 'transform .58s var(--spring), opacity .4s ease';
  if (z.type === 'out') {
    const yg = root.querySelector('.year-grid');
    const mini = root.querySelector(`.ym[data-ym="${z.key}"]`);
    if (!yg || !mini) return;
    const cr = yg.getBoundingClientRect(), r1 = mini.getBoundingClientRect();
    const k = z.rect.width / r1.width;
    const tx = z.rect.left - cr.left - (r1.left - cr.left) * k, ty = z.rect.top - cr.top - (r1.top - cr.top) * k;
    yg.style.transition = 'none'; yg.style.transformOrigin = '0 0';
    yg.style.transform = `translate(${tx}px, ${ty}px) scale(${k})`;
    yg.classList.add('zooming');
    mini.classList.add('zoom-focus');
    void yg.offsetWidth;
    yg.style.transition = ease; yg.style.transform = '';
    yg.classList.remove('zooming');
    setTimeout(() => { yg.style.transition = ''; yg.style.transformOrigin = ''; mini.classList.remove('zoom-focus'); }, 620);
  } else {
    const cal = root.querySelector('.cal');
    if (!cal) return;
    const r1 = cal.getBoundingClientRect();
    cal.style.transition = 'none'; cal.style.transformOrigin = '0 0';
    cal.style.transform = `translate(${z.rect.left - r1.left}px, ${z.rect.top - r1.top}px) scale(${z.rect.width / r1.width}, ${z.rect.height / r1.height})`;
    cal.style.opacity = '.4';
    void cal.offsetWidth;
    cal.style.transition = ease; cal.style.transform = ''; cal.style.opacity = '';
    setTimeout(() => { cal.style.transition = ''; cal.style.transformOrigin = ''; }, 620);
    const h = root.querySelector('.month-nav .center');
    if (h) { h.classList.remove('swap'); void h.offsetWidth; h.classList.add('swap'); }
  }
}
