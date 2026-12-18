// Utilitas UI: escaping, format tanggal, sheet, toast, berbagi berkas.
import { icon } from './icons.js';
import { fromEpochDay } from './engine.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const HARI_PENDEK = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const dow = (ed) => (((ed + 4) % 7) + 7) % 7;

export function fmtDate(ed, { weekday = true, short = false, year = true } = {}) {
  const { y, m, d } = fromEpochDay(ed);
  const mon = short ? BULAN_PENDEK[m - 1] : BULAN[m - 1];
  return `${weekday ? (short ? HARI_PENDEK : HARI)[dow(ed)] + ', ' : ''}${d} ${mon}${year ? ' ' + y : ''}`;
}
export function relDays(ed, from) {
  const n = ed - from;
  if (n === 0) return 'Hari ini';
  if (n === 1) return 'Besok';
  if (n === -1) return 'Kemarin';
  return n > 0 ? `${n} hari lagi` : `${-n} hari lalu`;
}
export const hm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}.${String(min % 60).padStart(2, '0')}`;

export function toast(msg, ms = 2600) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = msg;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, ms);
}

// Bottom sheet modal. render(bodyEl, close) mengisi isi. Mengembalikan fungsi close.
let sheetStack = [];
export function sheet(title, html, { onMount, wide = false, full = false, from = null } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap';
  wrap.innerHTML = `<div class="sheet-backdrop"></div>
    <section class="sheet${wide ? ' wide' : ''}${full ? ' full' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="sheet-grip" aria-hidden="true"></div>
      <header class="sheet-head"><h2>${esc(title)}</h2><button class="icon-btn sheet-close" aria-label="Tutup">${icon('close')}</button></header>
      <div class="sheet-body">${html}</div>
    </section>`;
  document.body.appendChild(wrap);
  document.body.classList.add('no-scroll');
  const sh = wrap.querySelector('.sheet');
  const bd = wrap.querySelector('.sheet-backdrop');
  const body = wrap.querySelector('.sheet-body');
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    wrap.classList.add('closing');
    wrap.classList.remove('morph');
    sh.style.clipPath = ''; sh.style.background = ''; sh.style.transition = '';
    sh.style.transform = ''; bd.style.opacity = '';
    wrap.classList.remove('open');
    sheetStack = sheetStack.filter((c) => c !== close);
    if (!sheetStack.length) document.body.classList.remove('no-scroll');
    setTimeout(() => wrap.remove(), 340);
  };
  sheetStack.push(close);
  bd.addEventListener('click', close);
  wrap.querySelector('.sheet-close').addEventListener('click', (e) => { e.stopPropagation(); close(); });
  // Geser turun untuk menutup: lembar mengikuti jari (dari pegangan/judul, atau dari isi saat sudah di puncak).
  let y0 = null, t0 = 0, dy = 0, fromBody = false;
  const start = (e, isBody) => {
    if (e.target.closest('input, select, textarea, button.sheet-close')) return;
    if (isBody && body.scrollTop > 0) return;
    y0 = e.touches[0].clientY; t0 = performance.now(); dy = 0; fromBody = isBody;
  };
  sh.querySelector('.sheet-grip').addEventListener('touchstart', (e) => start(e, false), { passive: true });
  sh.querySelector('.sheet-head').addEventListener('touchstart', (e) => start(e, false), { passive: true });
  body.addEventListener('touchstart', (e) => start(e, true), { passive: true });
  sh.addEventListener('touchmove', (e) => {
    if (y0 == null) return;
    dy = e.touches[0].clientY - y0;
    if (fromBody && (dy < 0 || body.scrollTop > 0)) { y0 = null; sh.classList.remove('dragging'); sh.style.transform = ''; return; }
    const d = dy > 0 ? dy : dy / 6; // tahanan karet saat ditarik ke atas
    sh.classList.add('dragging');
    sh.style.transform = `translateY(${d}px)`;
    bd.style.opacity = String(Math.max(0, 1 - Math.max(d, 0) / (sh.offsetHeight || 600)));
    if (fromBody && dy > 0 && e.cancelable) e.preventDefault();
  }, { passive: false });
  const end = () => {
    if (y0 == null) return;
    const v = dy / Math.max(performance.now() - t0, 1);
    y0 = null;
    sh.classList.remove('dragging');
    if (dy > 110 || (dy > 30 && v > 0.55)) close();
    else { sh.style.transform = ''; bd.style.opacity = ''; }
  };
  sh.addEventListener('touchend', end);
  sh.addEventListener('touchcancel', end);
  const morph = from && from.isConnected && !matchMedia('(prefers-reduced-motion: reduce)').matches && from.getBoundingClientRect().width > 0;
  if (morph) morphFrom(from, wrap, sh);
  else requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('open')));
  if (onMount) onMount(body, close);
  return close;
}

// "Tanggal mengembang": lembar terbuka dari kotak sumber (sel tanggal / lencana) — clip-path melebar
// dari posisi sumber hingga penuh, warnanya berpindah dari warna sumber ke latar lembar.
function morphFrom(src, wrap, sh) {
  const r0 = src.getBoundingClientRect();
  let bg = getComputedStyle(src).backgroundColor;
  if (!bg || bg === 'transparent' || /rgba\(.*,\s*0\)$/.test(bg)) bg = getComputedStyle(document.documentElement).getPropertyValue('--surface');
  const rad = parseFloat(getComputedStyle(src).borderTopLeftRadius) || 14;
  wrap.classList.add('morph');
  const r1 = sh.getBoundingClientRect();
  const t = Math.max(0, r0.top - r1.top), l = Math.max(0, r0.left - r1.left);
  const r = Math.max(0, r1.right - r0.right), b = Math.max(0, r1.bottom - r0.bottom);
  sh.style.transition = 'none';
  sh.style.clipPath = `inset(${t}px ${r}px ${b}px ${l}px round ${rad}px)`;
  sh.style.background = bg;
  src.classList.add('morph-src');
  void sh.offsetWidth;
  requestAnimationFrame(() => {
    sh.style.transition = 'clip-path .56s var(--spring), background-color .45s ease .05s';
    sh.style.clipPath = 'inset(0px 0px 0px 0px round 26px 26px 0px 0px)';
    sh.style.background = '';
    wrap.classList.add('open');
    setTimeout(() => {
      src.classList.remove('morph-src');
      if (!wrap.classList.contains('closing')) { sh.style.transition = ''; sh.style.clipPath = ''; }
    }, 600);
  });
}
export const closeAllSheets = () => [...sheetStack].forEach((c) => c());

export function confirmDialog(message, { ok = 'Ya', cancel = 'Batal', danger = false } = {}) {
  return new Promise((resolve) => {
    sheet('Konfirmasi', `<p class="confirm-msg">${esc(message)}</p>
      <div class="btn-row"><button class="btn ghost" data-a="no">${esc(cancel)}</button><button class="btn ${danger ? 'danger' : 'primary'}" data-a="yes">${esc(ok)}</button></div>`, {
      onMount: (b, close) => b.addEventListener('click', (e) => {
        const a = e.target.closest('[data-a]')?.dataset.a;
        if (!a) return;
        close(); resolve(a === 'yes');
      }),
    });
  });
}

// Simpan / bagikan berkas. iOS: Web Share (files) → "Simpan ke File" / Kalender; fallback unduh.
export async function shareFile(name, content, type) {
  const blob = new Blob([content], { type });
  try {
    const file = new File([blob], name, { type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: name });
      return 'shared';
    }
  } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
// Buka .ics langsung (Safari menampilkan dialog "Tambahkan ke Kalender").
export function openIcs(content) {
  const url = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(content);
  window.location.href = url;
}
export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export const GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';

// Morph DOM: perbarui `from` agar sama dengan `to` dengan mempertahankan elemen yang sama
// (posisi gulir, fokus, transisi CSS tetap berjalan — tidak ada kedip saat render ulang).
const keyOf = (n) => (n.nodeType === 1 ? n.tagName + '#' + (n.getAttribute('data-key') || n.id || '') : '#' + n.nodeType);
const RUNTIME = ['ready'];
function syncAttrs(a, b) {
  const keep = a.classList.contains('segmented');
  for (const at of [...a.attributes]) if (!b.hasAttribute(at.name) && !(keep && at.name === 'style')) a.removeAttribute(at.name);
  for (const at of [...b.attributes]) {
    let v = at.value;
    if (at.name === 'class') { const run = RUNTIME.filter((c) => a.classList.contains(c)); if (run.length) v = [v, ...run].join(' '); }
    if (at.name === 'style' && keep) continue;
    if (a.getAttribute(at.name) !== v) a.setAttribute(at.name, v);
  }
  if (a.tagName === 'INPUT') {
    if (a.type === 'checkbox' || a.type === 'radio') a.checked = b.checked;
    else if (a.value !== b.value && document.activeElement !== a) a.value = b.value;
  } else if ((a.tagName === 'SELECT' || a.tagName === 'TEXTAREA') && a.value !== b.value && document.activeElement !== a) a.value = b.value;
}
export function morphChildren(from, to) {
  const a = [...from.childNodes], b = [...to.childNodes];
  let i = 0;
  for (; i < b.length; i++) {
    const na = a[i], nb = b[i];
    if (!na) { from.appendChild(nb); continue; }
    if (keyOf(na) !== keyOf(nb) || (na.nodeType === 1 && na.tagName === 'CANVAS' && na.dataset.fest !== nb.dataset.fest)) { from.replaceChild(nb, na); continue; }
    if (na.nodeType === 3 || na.nodeType === 8) { if (na.nodeValue !== nb.nodeValue) na.nodeValue = nb.nodeValue; continue; }
    if (na.nodeType === 1) {
      syncAttrs(na, nb);
      if (na.tagName !== 'CANVAS') morphChildren(na, nb);
    }
  }
  for (; i < a.length; i++) a[i].remove();
}

// Segmented control dengan "jempol" yang meluncur.
export function layoutSegmented(root = document) {
  for (const seg of root.querySelectorAll('.segmented')) {
    const on = seg.querySelector(':scope > button.on');
    if (!on) { seg.classList.remove('ready'); continue; }
    const x = on.offsetLeft, w = on.offsetWidth;
    if (!w) continue;
    const first = !seg.classList.contains('ready');
    if (first) seg.style.setProperty('--seg-d', '0s');
    seg.style.setProperty('--seg-x', x + 'px');
    seg.style.setProperty('--seg-w', w + 'px');
    if (first) { seg.classList.add('ready'); requestAnimationFrame(() => requestAnimationFrame(() => seg.style.removeProperty('--seg-d'))); }
  }
}
