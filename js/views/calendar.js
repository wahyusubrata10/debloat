// Kalender bulanan (tampilan Standar & Klasik Bali) + daftar rahinan/libur bulan ini.
import { dayInfo, today } from '../cal.js';
import { toEpochDay, daysInMonth, dayOfWeek } from '../engine.js';
import { settings, setSettings, data } from '../store.js';
import { CATEGORY } from '../rahinan.js';
import { esc, BULAN, HARI_PENDEK, fmtDate, GEAR } from '../ui.js';
import { openDay } from './day.js';

let ym = null;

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

  let grid = '';
  for (let i = 0; i < cells; i++) {
    const ed = first - lead + i;
    const info = dayInfo(ed);
    const out = info.m !== m;
    const cls = ['cell', out && 'out', info.isHoliday && 'hol', ed === t.civil && 'today'].filter(Boolean).join(' ');
    const dots = [...new Set(info.rahinan.filter((r) => r.type !== 'PURNAMA' && r.type !== 'TILEM').map((r) => CATEGORY[r.category].color))].slice(0, 3)
      .map((c) => `<i style="background:${c}"></i>`).join('') + (events.has(info.iso) || yearly.has(info.iso.slice(5)) ? '<i style="background:var(--gold)"></i>' : '');
    const moon = info.saka.purnama ? '<span class="moon p" title="Purnama"></span>' : info.saka.tilem ? '<span class="moon t" title="Tilem"></span>' : '';
    const p = info.pawukon;
    const ll = info.saka.lastLunar;
    const label = `${fmtDate(ed)}, ${p.saptawara.name} ${p.pancawara.name} ${p.wuku.name}${info.rahinan.length ? ', ' + info.rahinan.map((r) => r.title).join(', ') : ''}`;
    grid += `<button class="${cls}" data-ed="${ed}" aria-label="${esc(label)}">${moon}<span class="n">${info.d}</span>`
      + (klasik
        ? `<span class="w">${esc(p.pancawara.name)}</span><span class="w">${esc(p.wuku.name.slice(0, 6))}</span><span class="lun ${ll.phase === 'Penanggal' ? 'pen' : 'pang'}">${info.saka.lunar.map((l) => l.n).join('/')}</span>`
        : `<span class="w">${esc(p.pancawara.name)}</span>`)
      + `<span class="dots">${dots}</span></button>`;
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
      <div class="center"><h2>${BULAN[m - 1]} ${y}</h2><div class="sub2">${esc(wukus.join(' · '))}</div></div>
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
      <span><span class="moon p" style="position:static"></span> Purnama</span>
      <span><span class="moon t" style="position:static"></span> Tilem</span>
      <span><i class="dot" style="background:var(--holiday)"></i> Libur</span>
      <span><i class="dot" style="background:var(--gold)"></i> Acara pribadi</span>
      ${klasik ? '<span><b style="color:var(--holiday)">9</b> Penanggal · <b>9</b> Pangelong</span>' : ''}
    </div>
    <div class="section-title">Rahinan & Libur ${BULAN[m - 1]}</div>
    ${items.length ? `<ul class="list">${items.map(({ ed, info, rs }) => `<li><button class="row" data-ed="${ed}">
      <span class="date-badge${ed === t.civil ? ' today' : ''}"><span class="d">${info.d}</span><span class="m">${HARI_PENDEK[info.dow]}</span></span>
      <span class="grow">${rs.map((r) => `<div class="title" style="font-size:14.5px"><i class="dot" style="background:${CATEGORY[r.category].color}"></i> ${esc(r.title)}</div>`).join('')}
      ${info.holidays.map((h) => `<div class="meta"><span class="badge k-${h.kind}">${esc(h.title)}</span></div>`).join('')}</span>
      <span class="chev">›</span></button></li>`).join('')}</ul>` : '<div class="card"><div class="empty">Tidak ada rahinan.</div></div>'}
  `;
  const go = (delta) => {
    let nm = m + delta, ny = y;
    if (nm < 1) { nm = 12; ny--; } if (nm > 12) { nm = 1; ny++; }
    ym = { y: ny, m: nm };
    history.replaceState(null, '', `#/kalender?ym=${ny}-${String(nm).padStart(2, '0')}`);
    shell.rerender();
  };
  root.onclick = (e) => {
    const c = e.target.closest('[data-ed]');
    if (c) { openDay(+c.dataset.ed); return; }
    const nav = e.target.closest('[data-nav]')?.dataset.nav;
    if (nav === 'today') { const d = dayInfo(t.civil); ym = { y: d.y, m: d.m }; history.replaceState(null, '', '#/kalender'); shell.rerender(); return; }
    if (nav) { go(+nav); return; }
    const sty = e.target.closest('[data-style]')?.dataset.style;
    if (sty) { setSettings({ calendarStyle: sty }); shell.rerender(); }
  };
  // geser kiri/kanan untuk ganti bulan
  const cal = root.querySelector('#cal');
  let x0 = null, y0 = null;
  cal.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  cal.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  });
}

