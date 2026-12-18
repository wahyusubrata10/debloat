// Ornamen patra punggel (ukiran lengkung pakis muda khas Bali) — garis tipis, memakai currentColor.
// Dipakai sangat hemat: pembatas halaman, sudut kartu, di bawah judul bulan, dan layar sambutan.

// Setengah kanan pembatas (dicerminkan untuk sisi kiri). Pusat di x=60.
const HALF = `
  <path d="M66 12H90" />
  <path d="M90 12c7 0 11.5-4.6 9.4-8.4-1.6-2.9-6-2.4-6.2.7-.2 2.3 2.7 3 3.4 1.2" />
  <path d="M75 12c2.6 4.2 7.6 6 11.6 4.6-3.6-.3-6.6-2-8.4-4.6" class="pf" />
  <path d="M82 12c1.6-3 4.8-4.6 7.8-4" />
  <circle cx="104" cy="12" r="1.1" class="pf" />`;

/** Pembatas horizontal: kuncup di tengah, punggel melengkung di kedua sisi. */
export const patraRule = (cls = '') => `<div class="patra-rule${cls ? ' ' + cls : ''}" aria-hidden="true"><svg viewBox="0 0 120 24">
  <path d="M60 5.5l4 6.5-4 6.5-4-6.5z" class="pf" /><circle cx="60" cy="12" r="1.3" class="hole" />
  <g>${HALF}</g><g transform="matrix(-1 0 0 1 120 0)">${HALF}</g></svg></div>`;

/** Ornamen sudut (kiri atas); putar lewat kelas .tr/.bl/.br. */
export const patraCorner = (pos = 'tl', cls = '') => `<svg class="patra-corner ${pos}${cls ? ' ' + cls : ''}" viewBox="0 0 48 48" aria-hidden="true">
  <path d="M3 34V10q0-7 7-7h24" />
  <path d="M10 26c0-9 12-11.5 13-4.6.5 3.6-3.8 4.8-5 2.3-.9-1.8 1.2-3 2.2-1.6" />
  <path d="M26 10c-6 0-9.5 3.2-10 7.5" />
  <circle cx="38" cy="3" r="1.2" class="pf" /><circle cx="3" cy="38" r="1.2" class="pf" /></svg>`;

/** Tanda kecil (untuk judul bulan). */
export const patraMini = () => `<svg class="patra-mini" viewBox="0 0 60 10" aria-hidden="true">
  <path d="M30 2l2.6 3-2.6 3-2.6-3z" class="pf" />
  <path d="M35 5h12c4 0 6-3 4.4-4.4-1.2-1-3 0-2.4 1.4M25 5H13C9 5 7 2 8.6.6c1.2-1 3 0 2.4 1.4" /></svg>`;
