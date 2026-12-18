// Tekan lama tanggal → kartu pratinjau cepat (seperti "peek" iOS) dengan aksi:
// Detail · Tambah Acara · Cek Dewasa · Bagikan (+ Kartu Ucapan pada hari raya).
import { dayInfo, today, wetonLabel } from './cal.js';
import { esc, fmtDate, relDays, sheet, toast } from './ui.js';
import { icon, tile } from './icons.js';
import { CATEGORY } from './rahinan.js';
import { KEPERLUAN, RATING, evaluate } from './dewasa.js';
import { settings } from './store.js';
import { cardKindFor } from './card.js';
import { PANCAWARA_DIR, pancawaraDot } from './sky.js';

let open = null;
// Waktu sentuhan terakhir: event mouse "tiruan" setelah sentuhan tidak boleh dianggap ketukan baru.
let lastTouch = 0;
document.addEventListener('touchend', () => { lastTouch = performance.now(); }, { capture: true, passive: true });
document.addEventListener('touchstart', () => { lastTouch = performance.now(); }, { capture: true, passive: true });
export const closePeek = () => open?.();

function summary(info) {
  const p = info.pawukon;
  return [fmtDate(info.ed), wetonLabel(p), `${info.saka.lunarText} · Sasih ${info.saka.sasihLabel} · Saka ${info.saka.year}`,
    ...info.rahinan.map((r) => `• ${r.title}`), ...info.holidays.map((h) => `• ${h.title}`)].join('\n');
}

/** Semua keperluan Dewasa Ayu untuk satu hari. */
export async function openDewasaAll(ed, from = null) {
  const info = dayInfo(ed);
  const apps = (await import('./views/dewasa.js')).applicantsFor().map((a) => a.otonIndex);
  const rows = KEPERLUAN.map((k) => ({ k, ev: evaluate(info, k.id, apps, settings().pakem) }));
  sheet(`Dewasa · ${fmtDate(ed, { short: true })}`, `
    <div class="small muted" style="margin:0 2px 10px">${esc(wetonLabel(info.pawukon))} · ${esc(info.saka.lunarText)} · Sasih ${esc(info.saka.sasihLabel)}</div>
    <ul class="list">${rows.map(({ k, ev }) => `<li><button class="row" data-kep="${k.id}">${tile(k.icon, k.tone, 'ic')}
      <span class="grow"><span class="title">${esc(k.label)}</span><div class="meta">${esc(ev.ayu.slice(0, 2).map((r) => r.name).join(', ') || '—')}</div></span>
      <span class="badge r-${ev.rating}">${RATING[ev.rating].label}</span></button></li>`).join('')}</ul>
    <p class="small muted center mt12">Ketuk keperluan untuk rincian Alahing Dewasa.</p>`, {
    from,
    onMount(body) {
      body.addEventListener('click', async (e) => {
        const k = e.target.closest('[data-kep]');
        if (k) (await import('./views/dewasa.js')).openDewasaDetail(ed, k.dataset.kep, { from: k.querySelector('.tile') });
      });
    },
  });
}

export function openPeek(ed, src) {
  closePeek();
  const info = dayInfo(ed);
  const t = today();
  const p = info.pawukon;
  const pw = PANCAWARA_DIR[p.pancawara.i];
  const card = cardKindFor(info);
  const r0 = src.getBoundingClientRect();
  const wrap = document.createElement('div');
  wrap.className = 'peek-wrap';
  wrap.innerHTML = `<div class="peek-bd"></div>
    <div class="peek" role="dialog" aria-modal="true" aria-label="Pratinjau ${esc(fmtDate(ed))}">
      <div class="peek-head">
        <div class="peek-n${info.isHoliday ? ' hol' : ''}">${info.d}</div>
        <div class="grow"><div class="peek-d">${esc(fmtDate(ed))}</div>
          <div class="peek-w">${esc(wetonLabel(p))}</div>
          <div class="peek-s">${esc(info.saka.lunarText)} · Sasih ${esc(info.saka.sasihLabel)} · ${esc(relDays(ed, t.bali))}</div></div>
      </div>
      <div class="peek-tags">
        <span class="chip tag">${pancawaraDot(p.pancawara.i)}${esc(pw.name)} · ${esc(pw.arah)}</span>
        <span class="chip tag">Urip ${p.urip}</span>
        ${info.rahinan.slice(0, 4).map((r) => `<span class="chip tag"><i class="dot" style="background:${CATEGORY[r.category].color}"></i>${esc(r.title)}</span>`).join('')}
        ${info.holidays.slice(0, 2).map((h) => `<span class="chip tag hol">${esc(h.title)}</span>`).join('')}
      </div>
      <div class="peek-acts">
        <button data-pk="detail">${icon('sparkle')}<span>Detail</span></button>
        <button data-pk="add">${icon('acara')}<span>Tambah Acara</span></button>
        <button data-pk="dewasa">${icon('pawiwahan')}<span>Cek Dewasa</span></button>
        <button data-pk="${card ? 'card' : 'share'}">${icon(card ? 'jepun' : 'kepeng')}<span>${card ? 'Kartu Ucapan' : 'Bagikan'}</span></button>
      </div>
    </div>`;
  document.body.appendChild(wrap);
  const pk = wrap.querySelector('.peek');
  // Letakkan di bawah sel (atau di atas bila tidak muat), lalu "meletup" dari sel.
  const vw = innerWidth, vh = innerHeight;
  const w = Math.min(vw - 24, 380);
  const h = pk.offsetHeight;
  const left = Math.min(Math.max(12, r0.left + r0.width / 2 - w / 2), vw - w - 12);
  let top = r0.bottom + 10;
  if (top + h > vh - 16) top = Math.max(12 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-top')) || 0), r0.top - h - 10);
  pk.style.cssText = `left:${left}px;top:${top}px;width:${w}px;transform-origin:${r0.left + r0.width / 2 - left}px ${r0.top + r0.height / 2 - top}px`;
  src.classList.add('peeked');
  requestAnimationFrame(() => wrap.classList.add('open'));
  const close = () => {
    if (!wrap.isConnected) return;
    open = null;
    src.classList.remove('peeked');
    wrap.classList.remove('open'); wrap.classList.add('closing');
    document.removeEventListener('keydown', onKey);
    setTimeout(() => wrap.remove(), 260);
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  open = close;
  // Latar hanya menutup bila ketukan BARU dimulai di atasnya (bukan klik sintetis dari jari yang baru diangkat).
  const bd = wrap.querySelector('.peek-bd');
  let armed = false;
  bd.addEventListener('touchstart', () => { armed = true; }, { passive: true });
  bd.addEventListener('mousedown', () => { if (performance.now() - lastTouch > 700) armed = true; });
  bd.addEventListener('click', () => { if (armed) close(); });
  bd.addEventListener('touchmove', (e) => { e.preventDefault(); if (armed) close(); }, { passive: false });
  pk.querySelector('[data-pk]').focus({ preventScroll: true });
  pk.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-pk]')?.dataset.pk;
    if (!a) return;
    close();
    if (a === 'detail') (await import('./views/day.js')).openDay(ed, { from: src });
    if (a === 'add') (await import('./views/agenda.js')).openEventForm(null, info.iso);
    if (a === 'dewasa') openDewasaAll(ed, src);
    if (a === 'card') (await import('./card.js')).openCard({ kind: card, ed });
    if (a === 'share') {
      const text = summary(info);
      try {
        if (navigator.share) await navigator.share({ title: fmtDate(ed), text });
        else { await navigator.clipboard.writeText(text); toast('Ringkasan hari disalin'); }
      } catch (err) { if (err?.name !== 'AbortError') { try { await navigator.clipboard.writeText(text); toast('Ringkasan hari disalin'); } catch { /* abaikan */ } } }
    }
  });
}

/**
 * Pasang deteksi tekan-lama pada root (delegasi): elemen `selector` dengan data-ed.
 * Mengembalikan fungsi `consumed()` → true bila klik berikutnya harus diabaikan.
 */
export function bindLongPress(root, selector) {
  root._lp = root._lp || {};
  if (root._lp[selector]) return root._lp[selector];
  let timer = 0, sx = 0, sy = 0, el = null, fired = 0, pending = false;
  const clear = () => { clearTimeout(timer); timer = 0; el?.classList.remove('pressing'); el = null; };
  root.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { clear(); return; }
    const c = e.target.closest(selector);
    if (!c || !root.contains(c)) return;
    clear();
    el = c; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    c.classList.add('pressing');
    timer = setTimeout(() => {
      timer = 0;
      if (!el) return;
      const target = el; clear();
      fired = performance.now(); pending = true;
      if (navigator.vibrate) navigator.vibrate(8);
      openPeek(+target.dataset.ed, target);
    }, 430);
  }, { passive: true });
  root.addEventListener('touchmove', (e) => {
    if (!el) return;
    const t = e.touches[0];
    if (Math.abs(t.clientX - sx) > 9 || Math.abs(t.clientY - sy) > 9 || e.touches.length > 1) clear();
  }, { passive: true });
  // Klik sintetis setelah jari diangkat tidak boleh membuka detail.
  const release = () => { clear(); if (pending) { pending = false; fired = performance.now(); } };
  root.addEventListener('touchend', release);
  root.addEventListener('touchcancel', release);
  root.addEventListener('contextmenu', (e) => {
    const c = e.target.closest(selector);
    if (!c) return;
    e.preventDefault();
    if (performance.now() - fired < 800) return;
    fired = performance.now();
    openPeek(+c.dataset.ed, c);
  });
  root._lp[selector] = () => performance.now() - fired < 700;
  return root._lp[selector];
}
