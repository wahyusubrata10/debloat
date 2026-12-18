// Set ikon garis bermotif Bali (pengganti emoji). Semua 24×24, stroke mengikuti currentColor.
const P = {
  pawiwahan: '<circle cx="9" cy="14.5" r="5.5"/><circle cx="15" cy="14.5" r="5.5"/><path d="M12.6 3.2 14 4.6 12.6 6 11.2 4.6Z" fill="currentColor" stroke-width="1.2"/>',
  meru: '<path d="M12 2.2v1.6"/><path d="M9.2 7h5.6L12 4z"/><path d="M7 10.5h10L14.8 7H9.2z"/><path d="M4.8 14h14.4L17 10.5H7z"/><path d="M7.5 14v6.5h9V14"/><path d="M11 20.5v-3h2v3"/><path d="M4 20.5h16"/>',
  jepun: [0, 72, 144, 216, 288].map((a) => `<path d="M12 12C10.1 9.6 10 5.3 12.7 3.4c1.9 2.3 1.5 6.4-.7 8.6z" transform="rotate(${a} 12 12)"/>`).join('') + '<circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
  bale: '<path d="M2.8 11 8 4.8h8l5.2 6.2z"/><path d="M9.6 4.8 7.4 11M14.4 4.8l2.2 6.2"/><path d="M6.3 11v7M17.7 11v7M12 11v7"/><path d="M3.5 18h17v2.5h-17z"/>',
  kepeng: '<circle cx="12" cy="12" r="8.6"/><rect x="9.6" y="9.6" width="4.8" height="4.8" rx=".4"/><path d="M12 5.2v1.4M12 17.4v1.4M5.2 12h1.4M17.4 12h1.4"/>',
  padi: '<path d="M12 21V6.8"/>' + [9.4, 13.4, 17.4].map((y) => `<path d="M11.4 ${y}c-2 0-3.4-1.3-3.6-3.2 2 0 3.4 1.3 3.6 3.2z"/><path d="M12.6 ${y}c2 0 3.4-1.3 3.6-3.2-2 0-3.4 1.3-3.6 3.2z"/>`).join('') + '<path d="M12 6.6c-1-.9-1-2.6 0-3.6 1 1 1 2.7 0 3.6z"/>',
  dupa: '<path d="M5.5 18.5h13l-1.8 2.7H7.3z"/><path d="M9 18.5v-8M12 18.5V9M15 18.5v-8"/><path d="M12 6.8c-1.1-1 1.1-2 0-3.6M9 8.3c-.9-.8.9-1.7 0-3M15 8.3c-.9-.8.9-1.7 0-3"/>',
  canang: '<path d="M3.8 15.2h16.4l-2.2 4.8H6z"/><path d="M5.2 15.2a2.6 2.6 0 0 1 5.2 0M13.6 15.2a2.6 2.6 0 0 1 5.2 0"/><path d="M9.4 15.2a2.6 2.6 0 0 1 5.2 0"/><path d="M12 12.6c-1.6-1.2-1.6-3.6 0-5 1.6 1.4 1.6 3.8 0 5z"/><path d="M12 7.6V4.2"/>',
  candi: '<path d="M3 21V12h1.6V9h1.6V6h1.6V3H10v18"/><path d="M21 21V12h-1.6V9h-1.6V6h-1.6V3H14v18"/><path d="M10 17.5h4M10 14.5h4"/><path d="M2 21h20"/>',
  acara: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M12 12.3 14 14.5 12 16.7 10 14.5Z" fill="currentColor" stroke-width="1.2"/>',
  cari: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  sparkle: '<path d="M12 4.5c.6 4.4 1.6 5.4 6 6-4.4.6-5.4 1.6-6 6-.6-4.4-1.6-5.4-6-6 4.4-.6 5.4-1.6 6-6z" fill="currentColor" stroke="none"/>',
};

/** Ikon sebaris (ukuran mengikuti font). */
export const icon = (name, cls = '') => `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${P[name] || ''}</svg>`;
/** Ikon di dalam kotak pastel (tone: terra | gold | sage). */
export const tile = (name, tone = 'terra', cls = '') => `<span class="tile t-${tone}${cls ? ' ' + cls : ''}">${icon(name)}</span>`;
/** Titik Purnama/Tilem, sama dengan penanda kalender. */
export const moonDot = (kind) => `<span class="moon-dot ${kind}" aria-hidden="true"></span>`;

export const AGENDA_ICON = { OTONAN: ['canang', 'gold'], PIODALAN: ['candi', 'sage'], EVENT: ['acara', 'terra'] };
