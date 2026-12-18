// Sambutan pertama kali: Om Swastyastu → zona waktu & Endag Surya → otonan sendiri → pasang di iPhone.
import { settings, setSettings, upsert, uuid } from './store.js';
import { REGIONS, sunriseMinutes, nowIn } from './sun.js';
import { esc, hm, isIOS, isStandalone, fmtDate } from './ui.js';
import { toEpochDay, pawukonIndex } from './engine.js';
import { pawukonByIndex, nextOtonan, today } from './cal.js';
import { patraRule } from './patra.js';
import { icon } from './icons.js';

const SHARE = '<svg class="share-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4"/><path d="M5 11v9h14v-9"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';

export function openWelcome(onDone) {
  if (document.querySelector('.welcome')) return;
  let region = settings().region || 'DENPASAR_BALI';
  let endag = settings().endagSurya !== false;
  const showInstall = isIOS() && !isStandalone();
  const total = showInstall ? 4 : 3;
  let i = 0;
  const wrap = document.createElement('div');
  wrap.className = 'welcome';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', 'Selamat datang di Kalender Bali');
  const sunrise = (k) => { const r = REGIONS[k]; const n = nowIn(r); return hm(sunriseMinutes(n.y, n.m, n.d, r)); };
  const regionBtns = () => Object.entries(REGIONS).map(([k, r]) => `<button class="wl-opt${k === region ? ' on' : ''}" data-region="${k}" aria-pressed="${k === region}">
      <span class="grow"><b>${esc(r.label)}</b><small>Matahari terbit hari ini ${sunrise(k)} ${esc(r.tz)}</small></span><span class="wl-check">${icon('check')}</span></button>`).join('');
  wrap.innerHTML = `
    <div class="wl-top"><span class="wl-dots">${Array.from({ length: total }, (_, k) => `<i data-dot="${k}"></i>`).join('')}</span><button class="wl-skip" data-wl="skip">Lewati</button></div>
    <div class="wl-track">
      <section class="wl-slide wl-hello">
        <div class="wl-mark">${patraRule('big')}</div>
        <h1>Om Swastyastu</h1>
        <p class="wl-lead">Rahajeng rauh ring <b>Kalender Bali</b>.</p>
        <p>Wariga harian, rahinan, Dewasa Ayu, dan otonan keluarga — dihitung di perangkat Anda dan tetap bisa dipakai tanpa internet.</p>
        <ul class="wl-feats">
          <li>${icon('canang')}<span>Pawukon, Sasih & Penanggal/Pangelong</span></li>
          <li>${icon('meru')}<span>Rahinan & rangkaian hari raya</span></li>
          <li>${icon('pawiwahan')}<span>Dewasa Ayu & Petemon</span></li>
        </ul>
      </section>
      <section class="wl-slide">
        <h2>Di mana Anda berada?</h2>
        <p>Dipakai untuk jam matahari terbit — pergantian hari Bali menurut <b>Endag Surya</b>.</p>
        <div class="wl-opts" data-regions>${regionBtns()}</div>
        <label class="wl-switch"><span class="grow"><b>Endag Surya</b><small>Hari Bali berganti saat matahari terbit, bukan tengah malam.</small></span>
          <span class="switch"><input type="checkbox" data-endag ${endag ? 'checked' : ''}><span></span></span></label>
      </section>
      <section class="wl-slide">
        <h2>Catat otonan Anda</h2>
        <p>Agar pengingat otonan dan Dewasa Ayu bisa menyesuaikan weton Anda. Bisa ditambah atau diubah nanti di Agenda.</p>
        <div class="field"><label for="wl-name">Nama</label><input id="wl-name" type="text" data-name placeholder="mis. Made Wirawan" autocomplete="off"></div>
        <div class="field mt8"><label for="wl-birth">Tanggal lahir</label><input id="wl-birth" type="date" data-birth min="1900-01-01" max="2150-12-31"></div>
        <label class="wl-switch mt8"><span class="grow"><b>Lahir sebelum matahari terbit</b><small>Dihitung hari sebelumnya.</small></span>
          <span class="switch"><input type="checkbox" data-bbs><span></span></span></label>
        <div class="wl-weton" data-weton aria-live="polite"></div>
      </section>
      ${showInstall ? `<section class="wl-slide">
        <h2>Pasang di iPhone</h2>
        <p>Supaya terbuka seperti aplikasi, layar penuh, dan bisa dipakai offline.</p>
        <ol class="wl-steps">
          <li><span class="wl-n">1</span><span>Ketuk tombol <b>Bagikan</b> ${SHARE} di bilah Safari.</span></li>
          <li><span class="wl-n">2</span><span>Pilih <b>Tambah ke Layar Utama</b> <span class="wl-plus">${PLUS}</span>.</span></li>
          <li><span class="wl-n">3</span><span>Ketuk <b>Tambah</b>, lalu buka dari ikon Kalender Bali.</span></li>
        </ol>
      </section>` : ''}
    </div>
    <div class="wl-bottom"><button class="btn ghost" data-wl="back">Kembali</button><button class="btn primary" data-wl="next">Lanjut</button></div>`;
  document.body.appendChild(wrap);
  document.body.classList.add('no-scroll');
  const track = wrap.querySelector('.wl-track');
  const next = wrap.querySelector('[data-wl=next]');
  const back = wrap.querySelector('[data-wl=back]');
  const name = wrap.querySelector('[data-name]'), birth = wrap.querySelector('[data-birth]'), bbs = wrap.querySelector('[data-bbs]');
  const otonan = () => {
    if (!name.value.trim() || !birth.value) return null;
    const [y, m, d] = birth.value.split('-').map(Number);
    if (!y || !m || !d) return null;
    return { uuid: uuid(), name: name.value.trim(), inputMode: 'GREGORIAN', birthYear: y, birthMonth: m, birthDay: d, bornBeforeSunrise: bbs.checked, notes: '', reminderEnabled: true, reminderDaysCsv: '7,1,0', bantenTier: '' };
  };
  const weton = () => {
    const box = wrap.querySelector('[data-weton]');
    if (!birth.value) { box.innerHTML = ''; return; }
    const [y, m, d] = birth.value.split('-').map(Number);
    if (!y || !m || !d) { box.innerHTML = ''; return; }
    const ed = toEpochDay(y, m, d) - (bbs.checked ? 1 : 0);
    const pw = pawukonByIndex(pawukonIndex(ed));
    const o = otonan() || { inputMode: 'GREGORIAN', birthYear: y, birthMonth: m, birthDay: d, bornBeforeSunrise: bbs.checked };
    const nx = nextOtonan(o, today().bali, 1)[0];
    box.innerHTML = `<div class="small muted">Weton</div><b>${esc(`${pw.saptawara.name} ${pw.pancawara.name} ${pw.wuku.name}`)}</b>
      <div class="small">Urip ${pw.urip} · Otonan berikutnya ${esc(fmtDate(nx.ed))}${nx.n != null ? ` (ke-${nx.n})` : ''}</div>`;
  };
  const go = (k) => {
    i = Math.max(0, Math.min(total - 1, k));
    track.style.transform = `translateX(${-i * 100}%)`;
    wrap.querySelectorAll('[data-dot]').forEach((d) => d.classList.toggle('on', +d.dataset.dot === i));
    back.style.visibility = i ? 'visible' : 'hidden';
    next.textContent = i === total - 1 ? 'Mulai' : i === 2 ? (otonan() ? 'Simpan & Lanjut' : 'Nanti Saja') : 'Lanjut';
    wrap.querySelectorAll('.wl-slide').forEach((s, k2) => { s.inert = k2 !== i; s.setAttribute('aria-hidden', String(k2 !== i)); });
  };
  const finish = () => {
    const o = otonan();
    if (o) upsert('otonan', o);
    // Panduan pasang sudah dilihat: spanduk serupa di Hari Ini tidak perlu muncul lagi.
    setSettings({ onboarded: true, region, endagSurya: endag, ...(showInstall && i === total - 1 ? { installDismissed: true } : {}) });
    wrap.classList.add('closing');
    document.body.classList.remove('no-scroll');
    setTimeout(() => wrap.remove(), 420);
    onDone?.();
  };
  wrap.addEventListener('click', (e) => {
    const r = e.target.closest('[data-region]');
    if (r) { region = r.dataset.region; wrap.querySelector('[data-regions]').innerHTML = regionBtns(); return; }
    const a = e.target.closest('[data-wl]')?.dataset.wl;
    if (a === 'skip') finish();
    if (a === 'back') go(i - 1);
    if (a === 'next') { if (i === total - 1) finish(); else go(i + 1); }
  });
  wrap.addEventListener('change', (e) => { if (e.target.matches('[data-endag]')) endag = e.target.checked; weton(); go(i); });
  wrap.addEventListener('input', () => { weton(); go(i); });
  // Geser kiri/kanan antar halaman.
  let sx = null, sy = 0;
  track.addEventListener('touchstart', (e) => { if (e.target.closest('input')) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) go(i + (dx < 0 ? 1 : -1));
  });
  go(0);
  requestAnimationFrame(() => wrap.classList.add('open'));
  wrap.tabIndex = -1;
  wrap.focus({ preventScroll: true });
}
