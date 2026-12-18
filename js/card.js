// Kartu Ucapan siap kirim (Galungan & Kuningan, Nyepi, Otonan) — digambar di kanvas 1080×1350
// memakai lukisan penjor / tamiang / bulan yang sama dengan animasi hari raya, lalu dibagikan
// sebagai gambar lewat lembar Bagikan iOS (WhatsApp, Simpan Gambar, dsb.).
import { FESTIVAL, drawHero } from './festival.js';
import { dayInfo, today, wetonLabel } from './cal.js';
import { esc, sheet, shareFile, toast, BULAN } from './ui.js';
import { icon } from './icons.js';

const W = 1080, H = 1350;
const UI_KEY = 'kalenderbali.ui';
export const uiPref = (k, v) => {
  let o = {};
  try { o = JSON.parse(localStorage.getItem(UI_KEY) || '{}'); } catch { /* abaikan */ }
  if (v === undefined) return o[k];
  o[k] = v;
  try { localStorage.setItem(UI_KEY, JSON.stringify(o)); } catch { /* abaikan */ }
  return v;
};

const OTONAN_STYLE = { grad: ['#7A3320', '#5A2416', '#341409'], accent: '#F7C9A4', border: 'rgba(247,201,164,.6)' };

// Teks ucapan. Frasa berbahasa Bali umum dipakai; tetap layak ditinjau penutur asli.
const KINDS = {
  GALUNGAN_KUNINGAN: { label: 'Galungan & Kuningan', fest: 'GALUNGAN', title: 'Rahajeng Rahina Galungan lan Kuningan',
    msg: 'Semoga kemenangan Dharma atas Adharma senantiasa menuntun pikiran, perkataan, dan perbuatan kita.' },
  GALUNGAN: { label: 'Galungan', fest: 'GALUNGAN', title: 'Rahajeng Rahina Galungan',
    msg: 'Semoga kemenangan Dharma menuntun langkah kita sekeluarga. Dumogi rahayu.' },
  KUNINGAN: { label: 'Kuningan', fest: 'KUNINGAN', title: 'Rahajeng Rahina Kuningan',
    msg: 'Semoga berkah dan tuntunan para leluhur senantiasa menyertai keluarga kita. Dumogi rahayu.' },
  NYEPI: { label: 'Nyepi', fest: 'NYEPI', title: 'Rahajeng Nyanggra Rahina Suci Nyepi',
    msg: 'Mari mulat sarira dalam hening Catur Brata Penyepian. Semoga damai dan rahayu senantiasa.' },
  OTONAN: { label: 'Otonan', fest: null, title: 'Rahajeng Otonan',
    msg: 'Semoga panjang umur, sehat, dan senantiasa dalam lindungan Ida Sang Hyang Widhi Wasa. Dumogi rahayu.' },
};

function nextType(type, from) {
  for (let ed = from; ed < from + 420; ed++) if (dayInfo(ed).rahinan.some((r) => r.type === type)) return ed;
  return null;
}
const dShort = (ed) => { const i = dayInfo(ed); return `${i.d} ${BULAN[i.m - 1]} ${i.y}`; };

// Tanggal & baris kecil di atas judul untuk jenis kartu terpilih.
function context(kind, opts) {
  const t = today().bali;
  const near = (type) => (opts.ed != null && dayInfo(opts.ed).rahinan.some((r) => r.type === type) ? opts.ed : nextType(type, t - 9));
  if (kind === 'OTONAN') {
    const ed = opts.name && opts.ed != null ? opts.ed : t;
    return { ed, kicker: `${wetonLabel(dayInfo(ed).pawukon)} · ${dShort(ed)}`, sub: opts.name ? `untuk ${opts.name}${opts.n ? ` · Otonan ke-${opts.n}` : ''}` : '' };
  }
  if (kind === 'NYEPI') {
    const ed = near('NYEPI');
    return { ed, kicker: `Hari Suci Nyepi · ${dShort(ed)}`, sub: `Tahun Baru Saka ${dayInfo(ed).saka.year}` };
  }
  if (kind === 'KUNINGAN') { const ed = near('KUNINGAN'); return { ed, kicker: `${wetonLabel(dayInfo(ed).pawukon)} · ${dShort(ed)}`, sub: '' }; }
  const g = near('GALUNGAN');
  if (kind === 'GALUNGAN') return { ed: g, kicker: `${wetonLabel(dayInfo(g).pawukon)} · ${dShort(g)}`, sub: '' };
  const k = g + 10, gi = dayInfo(g), ki = dayInfo(k);
  const kick = gi.m === ki.m ? `Galungan ${gi.d} · Kuningan ${ki.d} ${BULAN[ki.m - 1]} ${ki.y}` : `Galungan ${gi.d} ${BULAN[gi.m - 1].slice(0, 3)} · Kuningan ${ki.d} ${BULAN[ki.m - 1].slice(0, 3)} ${ki.y}`;
  return { ed: g, kicker: kick, sub: '' };
}

// ---------- Gambar ----------
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
function wrapLines(ctx, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const tryL = line ? line + ' ' + word : word;
      if (ctx.measureText(tryL).width > maxW && line) { out.push(line); line = word; } else line = tryL;
    }
    out.push(line);
  }
  return out;
}
function rgbaHex(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }

// Bunga jepun (kamboja) lima kelopak.
function jepun(ctx, x, y, r, rot, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
  for (let i = 0; i < 5; i++) {
    ctx.save(); ctx.rotate((i * Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(r * 0.55, -r * 0.18, r * 1.05, -r * 0.32, r * 1.02, -r * 0.02);
    ctx.bezierCurveTo(r * 0.98, r * 0.3, r * 0.45, r * 0.26, 0, 0);
    const g = ctx.createLinearGradient(0, 0, r, 0);
    g.addColorStop(0, '#FFD35C'); g.addColorStop(0.42, '#FFF6E2'); g.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(160,90,40,.25)'; ctx.lineWidth = r * 0.02; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function leaf(ctx, x, y, len, rot, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -len * 0.22, len, 0); ctx.quadraticCurveTo(len * 0.5, len * 0.22, 0, 0);
  ctx.fillStyle = color; ctx.fill(); ctx.restore();
}
function otonanArt(ctx) {
  const glowG = ctx.createRadialGradient(840, 300, 0, 840, 300, 520);
  glowG.addColorStop(0, 'rgba(255,190,120,.28)'); glowG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowG; ctx.fillRect(0, 0, W, 700);
  leaf(ctx, 780, 300, 260, -0.5, 'rgba(84,140,92,.85)'); leaf(ctx, 860, 360, 230, 0.35, 'rgba(64,120,76,.85)'); leaf(ctx, 700, 420, 200, 2.7, 'rgba(84,140,92,.7)');
  jepun(ctx, 840, 300, 118, 0.2); jepun(ctx, 690, 430, 84, 1.1, 0.95); jepun(ctx, 960, 480, 70, 0.6, 0.92);
  for (const [x, y, s] of [[560, 210, 5], [620, 120, 3.5], [990, 190, 4], [500, 360, 3]]) { ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,230,180,.7)'; ctx.fill(); }
}
// Ukiran sudut sederhana (lengkung pakis / punggel).
function corner(ctx, x, y, sx, sy, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 110); ctx.lineTo(0, 22); ctx.quadraticCurveTo(0, 0, 22, 0); ctx.lineTo(110, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, 70); ctx.bezierCurveTo(18, 30, 70, 18, 70, 46); ctx.bezierCurveTo(70, 62, 46, 64, 44, 50); ctx.bezierCurveTo(43, 42, 54, 40, 55, 47); ctx.stroke();
  ctx.restore();
}

export function drawCard(cv, kind, opts) {
  const K = KINDS[kind];
  const st = K.fest ? FESTIVAL[K.fest] : OTONAN_STYLE;
  const ctx = cv.getContext('2d');
  cv.width = W; cv.height = H;
  const bg = ctx.createLinearGradient(0, 0, W * 0.3, H);
  bg.addColorStop(0, st.grad[0]); bg.addColorStop(0.55, st.grad[1]); bg.addColorStop(1, st.grad[2]);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // Lukisan hari raya di sepertiga atas.
  if (K.fest === 'GALUNGAN') {
    // Penjor menjulang dari kaki kartu hingga ujungnya melengkung di atas.
    ctx.save(); ctx.scale(3, 3);
    drawHero('GALUNGAN', ctx, 350, 400, 0.1, 1);
    ctx.restore();
    if (kind === 'GALUNGAN_KUNINGAN') { ctx.save(); ctx.translate(W, 0); ctx.scale(-3.2, 3.2); drawHero('KUNINGAN', ctx, 330, 200, 0.18); ctx.restore(); }
  } else if (K.fest === 'KUNINGAN') {
    ctx.save(); ctx.translate(40, 0); ctx.scale(4.2, 4.2); drawHero('KUNINGAN', ctx, 240, 210, 0.18); ctx.restore();
  } else if (K.fest === 'NYEPI') {
    ctx.save(); ctx.translate(-20, 40); ctx.scale(4.4, 4.4); drawHero('NYEPI', ctx, 245, 140, 0.2); ctx.restore();
  } else otonanArt(ctx);
  // Bingkai.
  ctx.strokeStyle = st.border; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(36, 36, W - 72, H - 72, 34); ctx.stroke();
  ctx.strokeStyle = rgbaHex(st.accent, 0.22); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(54, 54, W - 108, H - 108, 24); ctx.stroke();
  const cc = rgbaHex(st.accent, 0.7);
  corner(ctx, 74, 74, 1, 1, cc); corner(ctx, W - 74, 74, -1, 1, cc); corner(ctx, 74, H - 74, 1, -1, cc); corner(ctx, W - 74, H - 74, -1, -1, cc);

  const c = context(kind, opts);
  const title = opts.title || K.title;
  const msg = opts.msg ?? K.msg;
  const sender = (opts.sender || '').trim();
  const maxW = W - 240;
  let scale = 1, blocks;
  for (let pass = 0; pass < 4; pass++) {
    const tF = 92 * scale, mF = 40 * scale;
    ctx.font = `800 ${tF}px ${FONT}`;
    const tl = wrapLines(ctx, title, maxW);
    ctx.font = `400 ${mF}px ${FONT}`;
    const ml = msg.trim() ? wrapLines(ctx, msg.trim(), maxW) : [];
    const h = 56 + tl.length * tF * 1.06 + (c.sub ? 64 * scale : 0) + 34 + ml.length * mF * 1.36 + (sender ? 90 * scale : 0);
    blocks = { tF, mF, tl, ml, h };
    if (H - 170 - h >= 610 || pass === 3) break;
    scale *= 0.88;
  }
  let y = Math.max(610, H - 170 - blocks.h);
  const x = 120;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = st.accent;
  ctx.font = `700 29px ${FONT}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
  ctx.fillText(c.kicker.toUpperCase(), x, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  y += 34;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${blocks.tF}px ${FONT}`;
  ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 18;
  for (const l of blocks.tl) { y += blocks.tF * 1.06; ctx.fillText(l, x - 3, y); }
  ctx.shadowBlur = 0;
  if (c.sub) { y += 64 * scale; ctx.fillStyle = st.accent; ctx.font = `600 ${38 * scale}px ${FONT}`; ctx.fillText(c.sub, x, y); }
  y += 34;
  ctx.fillStyle = 'rgba(255,255,255,.86)';
  ctx.font = `400 ${blocks.mF}px ${FONT}`;
  for (const l of blocks.ml) { y += blocks.mF * 1.36; ctx.fillText(l, x, y); }
  if (sender) { y += 90 * scale; ctx.fillStyle = st.accent; ctx.font = `700 ${42 * scale}px ${FONT}`; ctx.fillText(`— ${sender}`, x, y); }
  // Kaki kartu (di tengah, di antara ukiran sudut).
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.font = `600 24px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText(`Kalender Bali · Saka ${dayInfo(c.ed ?? today().bali).saka.year}`, W / 2, H - 82);
  ctx.textAlign = 'left';
  return c;
}

/** Lembar pembuat kartu. opts: { kind, ed, name, n } */
export function openCard(opts = {}) {
  let kind = opts.kind && KINDS[opts.kind] ? opts.kind : 'GALUNGAN_KUNINGAN';
  let msg = KINDS[kind].msg, edited = false;
  let sender = uiPref('cardSender') || '';
  let name = opts.name || '';
  let blob = null, ctxInfo = null;
  const chips = Object.entries(KINDS).map(([k, v]) => `<button class="chip${k === kind ? ' on' : ''}" data-kind="${k}">${esc(v.label)}</button>`).join('');
  const html = `
    <div class="card-prev-wrap"><canvas class="card-prev" width="1080" height="1350" role="img" aria-label="Pratinjau kartu ucapan"></canvas></div>
    <div class="chips card-kinds" role="group" aria-label="Jenis kartu">${chips}</div>
    <div class="card pad stack mt12">
      <div class="field card-name"${kind === 'OTONAN' ? '' : ' hidden'}><label for="cf-name">Untuk</label><input id="cf-name" type="text" data-f="name" maxlength="40" placeholder="Nama yang berotonan" value="${esc(name)}"></div>
      <div class="field"><label for="cf-sender">Dari</label><input id="cf-sender" type="text" data-f="sender" maxlength="48" placeholder="mis. Keluarga Made Wirawan" value="${esc(sender)}"></div>
      <div class="field"><label for="cf-msg">Pesan</label><textarea id="cf-msg" data-f="msg" rows="3" maxlength="240">${esc(msg)}</textarea></div>
    </div>
    <div class="btn-row">
      <button class="btn" data-act="copy">Salin Teks</button>
      <button class="btn primary" data-act="share">${icon('acara')} Bagikan Gambar</button>
    </div>
    <p class="small muted center mt8">Ucapan berbahasa Bali memakai frasa yang lazim; silakan sesuaikan dengan kebiasaan keluarga.</p>`;
  sheet('Kartu Ucapan', html, {
    onMount(body) {
      const cv = body.querySelector('canvas');
      let raf = 0, tb = 0;
      const redraw = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          ctxInfo = drawCard(cv, kind, { ...opts, name, n: name === opts.name ? opts.n : null, msg, sender });
          blob = null;
          clearTimeout(tb);
          tb = setTimeout(() => cv.toBlob((b) => { blob = b; }, 'image/png'), 120);
        });
      };
      redraw();
      body.addEventListener('input', (e) => {
        const f = e.target.dataset.f;
        if (f === 'msg') { msg = e.target.value; edited = true; }
        if (f === 'sender') { sender = e.target.value; uiPref('cardSender', sender); }
        if (f === 'name') name = e.target.value;
        redraw();
      });
      body.addEventListener('click', async (e) => {
        const k = e.target.closest('[data-kind]')?.dataset.kind;
        if (k) {
          kind = k;
          body.querySelectorAll('[data-kind]').forEach((b) => b.classList.toggle('on', b.dataset.kind === k));
          body.querySelector('.card-name').hidden = k !== 'OTONAN';
          if (!edited) { msg = KINDS[k].msg; body.querySelector('[data-f=msg]').value = msg; }
          redraw(); return;
        }
        const a = e.target.closest('[data-act]')?.dataset.act;
        const text = () => [KINDS[kind].title + (ctxInfo?.sub ? ` — ${ctxInfo.sub}` : ''), ctxInfo?.kicker ? ctxInfo.kicker : '', msg.trim(), sender.trim() ? `— ${sender.trim()}` : ''].filter(Boolean).join('\n\n');
        if (a === 'copy') {
          try { await navigator.clipboard.writeText(text()); toast('Teks ucapan disalin'); } catch { toast('Tidak bisa menyalin'); }
        }
        if (a === 'share') {
          // Gambar sudah disiapkan saat pratinjau berubah, agar lembar Bagikan iOS terbuka langsung dari ketukan.
          const b = blob || await new Promise((r) => cv.toBlob(r, 'image/png'));
          const iso = ctxInfo?.ed != null ? dayInfo(ctxInfo.ed).iso : 'kartu';
          const r = await shareFile(`kartu-${kind.toLowerCase().replace('_', '-')}-${iso}.png`, b, 'image/png');
          if (r === 'downloaded') toast('Gambar disimpan');
        }
      });
    },
  });
}

/** Jenis kartu yang cocok untuk sebuah hari (null bila tidak ada). */
export function cardKindFor(info) {
  const t = info.rahinan.map((r) => r.type);
  if (t.includes('NYEPI') || t.includes('PENGERUPUKAN') || t.includes('NGEMBAK_GENI')) return 'NYEPI';
  if (t.includes('KUNINGAN') || t.includes('PENAMPAHAN_KUNINGAN')) return 'KUNINGAN';
  if (t.some((x) => ['GALUNGAN', 'PENAMPAHAN_GALUNGAN', 'UMANIS_GALUNGAN'].includes(x))) return 'GALUNGAN_KUNINGAN';
  return null;
}
