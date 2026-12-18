// Pencarian serba bisa: "Galungan 2028", "Purnama Kasa", "otonan Made", "Pura Besakih", "Wuku Sinta",
// "17 Agustus 2027", "2027-08-17". Mencari rahinan (±1 thn ke belakang, 3 thn ke depan), libur nasional,
// wuku, profil otonan, piodalan & direktori pura, dan acara pribadi.
import { dayInfo, today, wetonLabel, nextOtonan, pawukonByIndex } from './cal.js';
import { WUKU, SASIH, toEpochDay, pawukonIndex, daysInMonth } from './engine.js';
import { PURA, nextOccurrences } from './pura.js';
import { CATEGORY } from './rahinan.js';
import { settings, data } from './store.js';
import { esc, fmtDate, relDays, sheet, BULAN } from './ui.js';
import { icon, tile, AGENDA_ICON } from './icons.js';
import { uiPref } from './card.js';

const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s/.-]/g, ' ');
const BULAN_ID = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
const BULAN_ALIAS = { jan: 1, feb: 2, peb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, agt: 8, ags: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, nop: 11, des: 12, dec: 12 };
const monthOf = (w) => { const i = BULAN_ID.indexOf(w); if (i >= 0) return i + 1; return BULAN_ALIAS[w.slice(0, 3)] && w.length >= 3 && (BULAN_ID[BULAN_ALIAS[w.slice(0, 3)] - 1].startsWith(w) || w.length === 3) ? BULAN_ALIAS[w.slice(0, 3)] : 0; };
const GENERIC = new Set(['hari', 'raya', 'rahinan', 'tanggal', 'kapan', 'rahina', 'suci']);

let index = null, indexKey = '';
function buildIndex() {
  const t = today().bali;
  const st = settings();
  const key = `${t}|${st.pengalantaka}|${st.showCuti}|${st.showDispensasi}`;
  if (index && key === indexKey) return index;
  const items = [];
  for (let ed = t - 400; ed <= t + 3 * 366; ed++) {
    const info = dayInfo(ed);
    for (const r of info.rahinan) items.push({ ed, title: r.title, sub: r.subtitle, cat: r.category, text: norm(r.title), text2: norm(`${r.title} ${r.subtitle || ''}`), major: r.category === 'MAJOR_HOLIDAY' });
    for (const h of info.holidays) if (h.kind !== 'DISPENSASI') { const tx = norm(h.title + (h.kind === 'CUTI' ? ' cuti bersama libur' : ' libur nasional')); items.push({ ed, title: h.title, sub: h.kind === 'CUTI' ? 'Cuti bersama' : 'Libur nasional', hol: true, text: tx, text2: tx }); }
  }
  index = items; indexKey = key;
  return items;
}

function ruleText(r) {
  if (r.type === 'PAWUKON') { const pw = pawukonByIndex(r.wuku * 7 + r.sapta); return `${pw.saptawara.name} ${pw.pancawara.name} ${pw.wuku.name}`; }
  if (r.type === 'TILEM') return `Tilem Sasih ${SASIH[r.sasih]}`;
  if (r.type === 'LUNAR') return `${r.phase} ${r.n} Sasih ${SASIH[r.sasih]}`;
  return `Purnama Sasih ${SASIH[r.sasih]}`;
}

// Kenali tanggal: 2027-08-17 · 17/8/2027 · 17-8 · 17 agustus 2027 · 17 agu · agustus 2027 (awal bulan)
function parseDate(q, t) {
  const s = norm(q).trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const ok = (y, mo, d) => mo >= 1 && mo <= 12 && d >= 1 && d <= daysInMonth(y, mo);
  const nearYear = (mo, d) => { const now = dayInfo(t); let y = now.y; if (toEpochDay(y, mo, Math.min(d, daysInMonth(y, mo))) < t) y++; return y; };
  if (m) { const [y, mo, d] = [+m[1], +m[2], +m[3]]; return ok(y, mo, d) ? toEpochDay(y, mo, d) : null; }
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?$/);
  if (m) { const d = +m[1], mo = +m[2]; let y = m[3] ? +m[3] : nearYear(mo, d); if (y < 100) y += 2000; return ok(y, mo, d) ? toEpochDay(y, mo, d) : null; }
  m = s.match(/^(\d{1,2})\s+([a-z]+)(?:\s+(\d{4}))?$/);
  if (m) { const mo = monthOf(m[2]); if (!mo) return null; const d = +m[1]; const y = m[3] ? +m[3] : nearYear(mo, d); return ok(y, mo, d) ? toEpochDay(y, mo, d) : null; }
  return null;
}

function highlight(text, tokens) {
  let out = esc(text);
  for (const tk of tokens) {
    if (tk.length < 2) continue;
    const re = new RegExp(`(${tk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
    out = out.replace(re, '<mark>$1</mark>');
  }
  return out;
}

export function runSearch(q) {
  const t = today().bali;
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const year = words.map(Number).find((n) => n >= 1900 && n <= 2100 && String(n).length === 4);
  const tokens = words.filter((w) => !(+w === year));
  const groups = [];
  const date = parseDate(q, t);
  if (date != null) {
    const info = dayInfo(date);
    groups.push({ id: 'date', title: 'Tanggal', rows: [{ act: { day: date }, ed: date, title: fmtDate(date), sub: `${wetonLabel(info.pawukon)} · ${info.saka.lunarText} · Sasih ${info.saka.sasihLabel}${info.rahinan.length ? ' · ' + info.rahinan.map((r) => r.title).join(', ') : ''}`, end: relDays(date, t) }] });
  }
  // Bulan + tahun ("agustus 2027") → buka kalender bulan itu.
  if (date == null && words.length <= 2) {
    const mo = words.length && monthOf(words[0]) && !/^\d/.test(words[0]) ? monthOf(words[0]) : 0;
    if (mo && (words.length === 1 || year)) {
      const y = year || dayInfo(t).y;
      groups.push({ id: 'month', title: 'Bulan', rows: [{ act: { href: `#/kalender?ym=${y}-${String(mo).padStart(2, '0')}` }, icon: ['acara', 'terra'], title: `${BULAN[mo - 1]} ${y}`, sub: 'Buka di Kalender' }] });
    }
  }
  const textTokens = tokens.filter((w) => !GENERIC.has(w) && !(date != null && (/^\d/.test(w) || monthOf(w))));
  const match = (text) => textTokens.length && textTokens.every((tk) => text.includes(tk));

  // Rahinan & libur
  if (textTokens.length && !textTokens.includes('otonan') && !(textTokens.includes('wuku') && textTokens.length <= 2)) {
    const idx = buildIndex().filter((it) => !year || dayInfo(it.ed).y === year);
    // Cocokkan judul dulu; bila tak ada, sertakan keterangan (mis. nama wuku). Kata utuh didahulukan
    // ("Purnama Kasa" tidak tertukar dengan "Purnama Kasanga").
    let hits = idx.filter((it) => match(it.text));
    if (!hits.length) hits = idx.filter((it) => match(it.text2));
    const whole = (it) => textTokens.every((tk) => ` ${it.text} `.includes(` ${tk} `));
    if (hits.some(whole)) hits = hits.filter(whole);
    const raw = hits.filter((h) => !h.hol), hol = hits.filter((h) => h.hol);
    const order = (arr) => {
      const byMajor = (a, b) => (b.major ? 1 : 0) - (a.major ? 1 : 0);
      if (year) return arr.sort((a, b) => byMajor(a, b) || a.ed - b.ed);
      const up = arr.filter((h) => h.ed >= t).sort((a, b) => byMajor(a, b) || a.ed - b.ed);
      const past = arr.filter((h) => h.ed < t).sort((a, b) => b.ed - a.ed);
      return [...up, ...past];
    };
    if (raw.length) groups.push({ id: 'rahinan', title: year ? `Rahinan ${year}` : 'Rahinan & Hari Suci', rows: order(raw).map((h) => ({ act: { day: h.ed }, ed: h.ed, dot: CATEGORY[h.cat]?.color, title: h.title, sub: `${fmtDate(h.ed)}${h.sub ? ' · ' + h.sub : ''}`, end: relDays(h.ed, t), past: h.ed < t })) });
    if (hol.length) groups.push({ id: 'libur', title: 'Libur Nasional & Cuti', rows: order(hol).map((h) => ({ act: { day: h.ed }, ed: h.ed, title: h.title, sub: `${fmtDate(h.ed)} · ${h.sub}`, end: relDays(h.ed, t), past: h.ed < t, hol: true })) });
  }
  // Wuku
  const wTok = tokens.filter((w) => w !== 'wuku');
  if (wTok.length === 1 && wTok[0].length >= 3) {
    const ws = WUKU.filter((w) => norm(w.name).startsWith(wTok[0]) || (wTok[0].length >= 4 && norm(w.name).includes(wTok[0])));
    if (ws.length) groups.push({ id: 'wuku', title: 'Wuku', rows: ws.map((w) => {
      const start = t + ((w.i * 7 - pawukonIndex(t)) % 210 + 210) % 210;
      const inNow = Math.floor(pawukonIndex(t) / 7) === w.i;
      return { act: { href: `#/kalender?v=pawukon&w=${w.i}` }, icon: ['candi', 'sage'], title: `Wuku ${w.name}`, sub: `${w.dewa} · Urip ${w.urip} · ${inNow ? 'minggu ini' : 'mulai ' + fmtDate(start, { short: true })}`, end: inNow ? 'Sekarang' : relDays(start, t) };
    }) });
  }
  // Halaman: Petemon
  if (tokens.some((w) => ['petemon', 'jodoh', 'weton', 'urip'].includes(w))) groups.push({ id: 'page', title: 'Halaman', rows: [{ act: { href: '#/petemon' }, icon: ['pawiwahan', 'terra'], title: 'Petemon Dua Weton', sub: 'Bandingkan urip & sisa bagi lima (Sri, Dana, Laba, Tiwas, Pati)' }] });
  // Otonan
  const d = data();
  const oTok = tokens.filter((w) => w !== 'otonan' && w !== 'oton');
  const wantOton = tokens.includes('otonan') || tokens.includes('oton');
  const ot = d.otonan.filter((o) => (oTok.length ? oTok.every((tk) => norm(o.name).includes(tk)) : wantOton));
  if (ot.length && (wantOton || oTok.length)) groups.push({ id: 'otonan', title: 'Otonan Keluarga', rows: ot.map((o) => {
    const nx = nextOtonan(o, t, 1)[0];
    return { act: { agenda: 'OTONAN', id: o.uuid, ed: nx.ed }, icon: AGENDA_ICON.OTONAN, title: `Otonan ${o.name}`, sub: `${fmtDate(nx.ed)}${nx.n != null ? ` · ke-${nx.n}` : ''} · ${wetonLabel(dayInfo(nx.ed).pawukon)}`, end: relDays(nx.ed, t) };
  }) });
  // Pura: piodalan milik pengguna + direktori
  const pTok = tokens.filter((w) => w !== 'pura' && w !== 'piodalan' && w !== 'odalan');
  const wantPura = tokens.some((w) => ['pura', 'piodalan', 'odalan'].includes(w));
  if (pTok.length || wantPura) {
    const mode = settings().pengalantaka;
    const mine = d.piodalan.filter((p) => pTok.every((tk) => norm(`${p.templeName} ${p.location || ''}`).includes(tk)));
    const dir = PURA.filter((p) => pTok.length && pTok.every((tk) => norm(`${p.name} ${p.location} ${p.regency}`).includes(tk)) && !mine.some((m) => m.directorySlug === p.slug));
    const rows = [];
    for (const p of mine.slice(0, 8)) {
      rows.push({ act: { agenda: 'PIODALAN', id: p.uuid }, icon: AGENDA_ICON.PIODALAN, title: p.templeName, sub: p.location || 'Piodalan tersimpan', end: '' });
    }
    for (const p of dir.slice(0, 10)) {
      const nx = p.rule?.type ? nextOccurrences(p.rule, t, 1, mode)[0] : null;
      rows.push({ act: nx != null ? { day: nx } : null, icon: ['candi', 'gold'], title: p.name, sub: `${p.location}${p.rule?.type ? ' · ' + ruleText(p.rule) : ''}${nx != null ? ' · ' + fmtDate(nx, { short: true }) : ''}`, end: nx != null ? relDays(nx, t) : '' });
    }
    if (rows.length) groups.push({ id: 'pura', title: 'Pura & Piodalan', rows });
  }
  // Acara pribadi
  if (textTokens.length) {
    const ev = d.personalEvents.filter((e) => textTokens.every((tk) => norm(`${e.title} ${e.notes || ''} ${e.location || ''}`).includes(tk)));
    if (ev.length) groups.push({ id: 'acara', title: 'Acara Pribadi', rows: ev.map((e) => {
      const [y, m, dd] = e.dateIso.split('-').map(Number);
      const ed = toEpochDay(y, m, dd);
      return { act: { agenda: 'EVENT', id: e.uuid, ed }, icon: AGENDA_ICON.EVENT, title: e.title, sub: fmtDate(ed), end: relDays(ed, t) };
    }) });
  }
  return groups.map((g) => ({ ...g, tokens: [...textTokens, ...wTok, ...oTok, ...pTok] }));
}

const SUGGEST = ['Galungan 2027', 'Nyepi', 'Purnama Kasa', 'Tumpek Landep', 'Saraswati', 'Wuku Sinta', '17 Agustus 2027', 'Pura Besakih', 'Kajeng Kliwon'];

function rowHtml(r, tokens, gi, ri) {
  const lead = r.ed != null && !r.icon
    ? `<span class="date-badge${r.hol ? ' hol' : ''}"><span class="d">${dayInfo(r.ed).d}</span><span class="m">${esc(BULAN[dayInfo(r.ed).m - 1].slice(0, 3))} ${String(dayInfo(r.ed).y).slice(2)}</span></span>`
    : r.icon ? tile(r.icon[0], r.icon[1], 'ic') : '';
  return `<li><button class="row${r.past ? ' past' : ''}" data-g="${gi}" data-r="${ri}">${lead}
    <span class="grow"><span class="title">${r.dot ? `<i class="dot" style="background:${r.dot}"></i> ` : ''}${highlight(r.title, tokens)}</span><div class="meta">${esc(r.sub || '')}</div></span>
    ${r.end ? `<span class="end">${esc(r.end)}</span>` : ''}</button></li>`;
}

export function openSearch(initial = '') {
  const recent = () => (uiPref('recentSearch') || []).slice(0, 6);
  const otonSug = data().otonan.slice(0, 2).map((o) => `otonan ${o.name.split(' ')[0]}`);
  sheet('Cari', `
    <div class="field search sticky-search"><input type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Hari raya, wuku, tanggal, otonan, pura…" aria-label="Cari" data-q value="${esc(initial)}"></div>
    <div class="search-res" aria-live="polite"></div>`, {
    full: true,
    onMount(body, close) {
      const input = body.querySelector('[data-q]');
      const res = body.querySelector('.search-res');
      let groups = [], expanded = new Set(), tmr = 0;
      const empty = () => {
        const rc = recent();
        res.innerHTML = `${rc.length ? `<div class="section-title">Terakhir dicari<button class="link-btn" data-clear>Hapus</button></div><div class="chips">${rc.map((s) => `<button class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
          <div class="section-title">Coba cari</div>
          <div class="chips">${[...otonSug, ...SUGGEST].map((s) => `<button class="chip" data-s="${esc(s)}">${icon('cari')} ${esc(s)}</button>`).join('')}</div>
          <p class="small muted mt16">Bisa mencari nama hari raya & rahinan (dengan tahun), Purnama/Tilem per sasih, wuku, tanggal (17 Agustus 2027, 17/8, 2027-08-17), nama di Otonan keluarga, pura & piodalan, serta acara pribadi.</p>`;
      };
      const draw = () => {
        const q = input.value.trim();
        if (!q) { groups = []; empty(); return; }
        groups = runSearch(q);
        if (!groups.length) { res.innerHTML = `<div class="card mt12"><div class="empty">${tile('cari', 'terra', 'big')}Tidak ditemukan “${esc(q)}”.<br><span class="small">Coba ejaan lain atau tambahkan tahun, mis. “Kuningan 2028”.</span></div></div>`; return; }
        res.innerHTML = groups.map((g, gi) => {
          const lim = expanded.has(g.id) ? 60 : g.id === 'rahinan' || g.id === 'libur' ? 6 : 8;
          return `<div class="section-title">${esc(g.title)} <span class="muted" style="text-transform:none;letter-spacing:0">${g.rows.length > 1 ? g.rows.length : ''}</span></div>
            <ul class="list">${g.rows.slice(0, lim).map((r, ri) => rowHtml(r, g.tokens, gi, ri)).join('')}</ul>
            ${g.rows.length > lim ? `<button class="btn small block mt8" data-more="${g.id}">Tampilkan ${Math.min(g.rows.length, 60) - lim} lagi</button>` : ''}`;
        }).join('');
      };
      const remember = () => {
        const q = input.value.trim(); if (!q) return;
        uiPref('recentSearch', [q, ...recent().filter((x) => norm(x) !== norm(q))].slice(0, 6));
      };
      const act = async (r) => {
        if (!r?.act) return;
        remember();
        const a = r.act;
        if (a.href) { close(); location.hash = a.href; return; }
        if (a.day != null) { (await import('./views/day.js')).openDay(a.day); return; }
        if (a.agenda) (await import('./views/agenda.js')).openAgendaItem(a.agenda, a.id, a.ed);
      };
      input.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(draw, 90); });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); input.blur(); draw(); act(groups[0]?.rows[0]); } });
      body.addEventListener('click', (e) => {
        const s = e.target.closest('[data-s]');
        if (s) { input.value = s.dataset.s; draw(); return; }
        if (e.target.closest('[data-clear]')) { uiPref('recentSearch', []); empty(); return; }
        const m = e.target.closest('[data-more]');
        if (m) { expanded.add(m.dataset.more); draw(); return; }
        const row = e.target.closest('[data-g]');
        if (row) act(groups[+row.dataset.g]?.rows[+row.dataset.r]);
      });
      // Gulir hasil → tutup papan ketik agar daftar terlihat penuh.
      body.addEventListener('touchmove', () => { if (document.activeElement === input) input.blur(); }, { passive: true });
      draw();
      input.focus({ preventScroll: true });
    },
  });
}
