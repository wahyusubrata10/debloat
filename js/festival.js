// Tema & animasi hari raya (Nyepi, Galungan, Kuningan) — porting gambar kanvas aplikasi asli:
// penjor bergoyang + percikan (Galungan), tamiang berayun (Kuningan), bulan sabit & bintang (Nyepi).
// Satu siklus animasi = 12 detik, sama seperti aplikasi asli ("sacredBaliHoliday").

export const FESTIVAL = {
  NYEPI: {
    title: 'HARI SUCI NYEPI', sub: (saka) => `Tahun Baru Saka ${saka}`, note: 'Catur Brata Penyepian • Sipeng',
    border: 'rgba(158,186,255,.58)', grad: ['#27386A', '#1E2C56', '#171E38'], accent: '#E9D28F',
    cell: { light: ['#DCE6FA', 'rgba(62,95,168,.65)'], dark: ['#14203C', 'rgba(141,176,255,.72)'] },
  },
  GALUNGAN: {
    title: 'HARI RAYA GALUNGAN', sub: () => 'Kemenangan Dharma', note: 'Buda Kliwon Dungulan • Penjor & Dharma',
    border: 'rgba(255,155,82,.62)', grad: ['#6E3B22', '#5C311C', '#3E2215'], accent: '#F6CB72',
    cell: { light: ['#FDE9CE', 'rgba(208,107,30,.68)'], dark: ['#3B2113', 'rgba(245,166,75,.74)'] },
  },
  KUNINGAN: {
    title: 'HARI RAYA KUNINGAN', sub: () => 'Rahina Kuningan', note: 'Tumpek Kuningan • Tamiang & Endongan',
    border: 'rgba(255,218,92,.64)', grad: ['#684E1D', '#554016', '#3B2D12'], accent: '#FFD86A',
    cell: { light: ['#FFF0B8', 'rgba(212,148,0,.72)'], dark: ['#382B0C', 'rgba(255,210,77,.76)'] },
  },
};

// Urutan prioritas sama dengan aplikasi asli: Nyepi, Galungan, lalu Kuningan.
export function festivalOf(rahinan) {
  for (const k of ['NYEPI', 'GALUNGAN', 'KUNINGAN']) if (rahinan.some((r) => r.type === k)) return k;
  return null;
}

// ---------- utilitas warna & geometri ----------
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${clamp(a, 0, 1).toFixed(3)})`;
}
function bez(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const pt = {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
  const d = {
    x: 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x),
    y: 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y),
  };
  return { pt, d };
}
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
const stroke = (ctx, color, w, cap = 'round') => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = cap; ctx.stroke(); };
const fill = (ctx, color) => { ctx.fillStyle = color; ctx.fill(); };

// ---------- Penjor ----------
// base: kaki penjor, h: tinggi, cw: lengkung ujung, pw: tebal bambu, sway: goyangan ujung, tip: goyangan sampian
function penjor(ctx, base, h, cw, pw, sway, tip, cPole, cJanur, cSampian, u) {
  const f9 = -cw;
  const a5 = { x: sway.x * 0.22 + f9 * 0.16 + base.x, y: base.y - 0.56 * h };
  const a6 = { x: base.x - 0.04 * f9, y: base.y - 0.22 * h };
  const a7 = { x: base.x + 0.04 * f9, y: base.y - 0.4 * h };
  const a8 = { x: sway.x + base.x + f9, y: sway.y + base.y - 0.8 * h };
  const a9 = { x: f9 * 0.18 + a5.x, y: sway.y * 0.2 + base.y - 0.94 * h };
  const a10 = { x: a8.x - f9 * 0.22, y: sway.y * 0.7 + base.y - 1.03 * h };
  // dudukan
  ctx.beginPath();
  ctx.moveTo(base.x - 1.75 * pw, base.y + 0.5); ctx.lineTo(base.x + 1.75 * pw, base.y + 0.5);
  ctx.lineTo(base.x + 1.25 * pw, base.y - 1.6 * pw); ctx.lineTo(base.x - 1.25 * pw, base.y - 1.6 * pw); ctx.closePath();
  fill(ctx, cSampian);
  // batang bambu
  ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.bezierCurveTo(a6.x, a6.y, a7.x, a7.y, a5.x, a5.y); stroke(ctx, cPole, pw);
  ctx.beginPath(); ctx.moveTo(a5.x, a5.y); ctx.bezierCurveTo(a9.x, a9.y, a10.x, a10.y, a8.x, a8.y); stroke(ctx, cPole, Math.max(pw * 0.62, 1));
  // sanggah penjor
  const f16 = u * 4.2, f17 = u * 3.8;
  const j10 = bez(base, a6, a7, a5, 0.58).pt;
  const d5 = -(pw * 0.5 + f17 * 0.45) + j10.x, e5 = j10.y, f20 = e5 - f16 * 0.15, f22 = f16 * 0.42 + e5;
  ctx.beginPath(); ctx.moveTo(d5 - f17 * 0.65, f20); ctx.lineTo(d5, e5 - 0.72 * f16); ctx.lineTo(d5 + f17 * 0.65, f20); ctx.closePath(); fill(ctx, cSampian);
  ctx.beginPath(); ctx.moveTo(d5 - f17 * 0.45, f20); ctx.lineTo(d5 + f17 * 0.45, f20); ctx.lineTo(d5 + f17 * 0.42, f22); ctx.lineTo(d5 - f17 * 0.42, f22); ctx.closePath(); fill(ctx, cPole);
  const f23 = tip * 0.25 + d5, f24 = f16 * 1.15 + e5;
  ctx.beginPath(); ctx.moveTo(d5 - f17 * 0.18, f22); ctx.lineTo(d5 + f17 * 0.18, f22); ctx.lineTo(f23 + f17 * 0.14, f24); ctx.lineTo(f23 - f17 * 0.14, f24); ctx.closePath(); fill(ctx, cJanur);
  // hiasan janur sepanjang lengkung
  const f14 = pw * 0.62;
  for (const [i, t] of [0.18, 0.34, 0.5, 0.66, 0.8, 0.92].entries()) {
    const { pt: P, d: T } = bez(a5, a9, a10, a8, t);
    const len = Math.max(Math.hypot(T.x, T.y), 1);
    const dx = T.x / len;
    let nx = T.y / len, ny = -dx;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const L = (3.8 - 1.4 * t) * u;
    const f31 = nx * L, f32 = dx * L, f33 = ny * L;
    ctx.beginPath(); ctx.moveTo(P.x, P.y);
    ctx.quadraticCurveTo(f32 * 0.35 + f31 * 0.6 + P.x, f33 * 0.7 + P.y - L * 0.15, f31 * 1.15 + P.x - f32 * 0.2, 0.35 * L + f33 * 0.95 + P.y);
    stroke(ctx, cJanur, Math.max(u, 1));
    if (i % 2 === 0 || t > 0.6) {
      ctx.beginPath(); ctx.moveTo(P.x, P.y);
      ctx.quadraticCurveTo(f32 * 0.15 + P.x, L * 0.4 + P.y, tip * 0.2 + P.x - f31 * 0.4, L * 0.75 + P.y);
      ctx.globalAlpha = 0.86; stroke(ctx, cJanur, Math.max(u * 0.85, 1)); ctx.globalAlpha = 1;
    }
    ctx.beginPath(); ctx.moveTo(P.x - nx * f14, P.y - ny * f14); ctx.lineTo(P.x + nx * f14, P.y + ny * f14);
    stroke(ctx, cSampian, Math.max(u * 0.85, 1), 'butt');
  }
  // sampian gantung di ujung
  const a12 = { x: tip * 0.55 + a8.x, y: a8.y + 2.6 * u };
  ctx.beginPath(); ctx.moveTo(a8.x, a8.y); ctx.lineTo(a12.x, a12.y); stroke(ctx, cJanur, Math.max(u, 1));
  const f36 = 3.1 * u, f37 = 5 * u;
  const a13 = { x: a8.x + tip, y: a12.y + f37 };
  ctx.beginPath(); ctx.moveTo(a12.x, a12.y); ctx.lineTo(a13.x + 0.52 * f36, a12.y + 0.42 * f37); ctx.lineTo(a13.x, a13.y); ctx.lineTo(a13.x - 0.52 * f36, a12.y + 0.42 * f37); ctx.closePath();
  fill(ctx, cJanur); stroke(ctx, cSampian, Math.max(u * 0.65, 0.8), 'butt');
  const f40 = u * 4.2, e6 = a13.y - f37 * 0.1;
  ctx.beginPath();
  ctx.moveTo(a13.x - 0.16 * f36, e6); ctx.quadraticCurveTo(tip * 0.4 + a13.x - 0.25 * f36, 0.5 * f40 + a13.y, tip * 0.7 + a13.x - 0.1 * f36, a13.y + f40);
  ctx.moveTo(a13.x + 0.16 * f36, e6); ctx.quadraticCurveTo(tip * 0.45 + a13.x + 0.25 * f36, 0.55 * f40 + a13.y, tip * 0.8 + f36 * 0.18 + a13.x, f40 * 0.92 + a13.y);
  stroke(ctx, cJanur, Math.max(0.88 * u, 0.9));
}

// ---------- Tamiang ----------
function tamiang(ctx, anchor, string, r, swing, sway, maxDeg, c, w1, w2) {
  ctx.save();
  ctx.translate(anchor.x, anchor.y); ctx.rotate((swing * maxDeg * Math.PI) / 180); ctx.translate(-anchor.x, -anchor.y);
  const cx = anchor.x, cy = anchor.y + string + r;
  ctx.beginPath(); ctx.moveTo(anchor.x, anchor.y); ctx.lineTo(anchor.x, anchor.y + string); stroke(ctx, c.string, Math.max(0.85 * w1, 1));
  const sx = clamp(1 - Math.abs(swing) * 0.14, 0.8, 1);
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(sx, 1); ctx.translate(-cx, -cy);
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12 - Math.PI / 2, rr = r * (i % 2 === 0 ? 1.15 : 0.94);
    const x = Math.cos(a) * rr + cx, y = Math.sin(a) * rr + cy;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.closePath(); stroke(ctx, c.edge, Math.max(w1 * 0.78, 0.8), 'butt');
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); fill(ctx, c.fill); stroke(ctx, c.ring, w1, 'butt');
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.6, 0, TAU); ctx.globalAlpha = 0.78; stroke(ctx, c.spoke, Math.max(w1 * 0.65, 0.8), 'butt'); ctx.globalAlpha = 1;
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 * Math.PI) / 180, cs = Math.cos(a), sn = Math.sin(a);
    ctx.beginPath(); ctx.moveTo(cs * r * 0.25 + cx, sn * r * 0.25 + cy); ctx.lineTo(cs * r * 0.92 + cx, sn * r * 0.92 + cy);
    ctx.globalAlpha = i % 2 === 0 ? 0.94 : 0.65; stroke(ctx, c.spoke, w2, 'butt'); ctx.globalAlpha = 1;
  }
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.23, 0, TAU); fill(ctx, c.edge);
  ctx.restore();
  // rumbai
  const f19 = 0.68 * r, f20 = sway * r * 0.56;
  for (const [ox, ln, cv] of [[-0.34, 0.88, -0.1], [0, 1.06, 0], [0.34, 0.88, 0.1]]) {
    const x = ox * r * sx + cx, y = Math.sqrt(Math.max(1 - ox * ox, 0.2)) * r + cy, L = ln * f19, k = cv * r;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(0.3 * k + 0.35 * f20 + x, 0.45 * L + y, k * 0.6 + f20 * 1.15 + x, y + L);
    stroke(ctx, c.string, Math.max(0.85 * w1, 0.9));
  }
  ctx.restore();
}

// ---------- Bulan sabit & bintang (Nyepi) ----------
function crescent(ctx, c, s, color) {
  const d5 = c.x + 0.25 * s;
  ctx.beginPath(); ctx.moveTo(d5, c.y + 0.97 * s);
  ctx.bezierCurveTo(c.x - 1.42 * s, c.y + 0.75 * s, c.x - 1.42 * s, c.y - 0.75 * s, d5, c.y - 0.97 * s);
  ctx.bezierCurveTo(c.x - 0.51 * s, c.y - 0.55 * s, c.x - 0.51 * s, c.y + 0.55 * s, d5, c.y + 0.97 * s);
  ctx.closePath(); fill(ctx, color);
}
function sparkle(ctx, c, s, color) {
  const k = 0.24 * s;
  ctx.beginPath(); ctx.moveTo(c.x, c.y - s);
  ctx.quadraticCurveTo(c.x + k, c.y - k, c.x + s, c.y); ctx.quadraticCurveTo(c.x + k, c.y + k, c.x, c.y + s);
  ctx.quadraticCurveTo(c.x - k, c.y + k, c.x - s, c.y); ctx.quadraticCurveTo(c.x - k, c.y - k, c.x, c.y - s);
  ctx.closePath(); fill(ctx, color);
}

// ---------- Adegan besar (kartu hero) ----------
const waves = (t) => {
  const r0 = 3 * t * TAU, f6 = 6 * t * TAU;
  return {
    a: Math.sin(0.5 + f6) * 0.25 + Math.sin(r0) * 0.75,
    b: Math.sin(f6 - 0.05) * 0.22 + Math.sin(r0 - 0.55) * 0.78,
    c: Math.sin(1.35 + f6) * 0.25 + Math.sin(0.85 + r0) * 0.75,
    d: Math.sin(f6 + 0.8) * 0.22 + Math.sin(r0 + 0.3) * 0.78,
  };
};
// grow (0..1): penjor "tumbuh" selama hitung mundur Galungan (1 = penuh, seperti aslinya).
function heroGalungan(ctx, w, h, t, grow = 1) {
  const f5 = t * 2, cos = Math.cos(f5 * TAU) * 0.5 + 0.5;
  const pole = '#F39C74', janur = '#FFD86B', samp = '#E36E3A';
  const hs = 0.24 + 0.76 * grow, cs = 0.3 + 0.7 * grow;
  glow(ctx, w - 36, h * 0.56, h * 0.8, rgba('#D65E22', (cos * 0.12 + 0.28) * (0.5 + 0.5 * grow)));
  const s = waves(t);
  if (grow > 0.45) {
    const a = clamp((grow - 0.45) / 0.3, 0, 1);
    penjor(ctx, { x: w - 32, y: h - 14 }, Math.max(h * 0.72, 46) * hs, 42 * cs, 2.2, { x: 3.6 * s.c, y: 1.1 * s.c }, 4.4 * s.d,
      rgba(pole, 0.56 * a), rgba(janur, 0.66 * a), rgba(samp, 0.56 * a), 1.25);
  }
  penjor(ctx, { x: w - 12, y: h - 12 }, Math.max(h * 0.82, 52) * hs, 48 * cs, 2.8, { x: 4.2 * s.a * grow, y: 1.3 * s.a * grow }, 5.2 * s.b,
    pole, janur, samp, 1.5);
  for (const [ph, off] of [[0, 92], [0.26, 66], [0.52, 42], [0.78, 22]]) {
    const r = (f5 + ph) % 1;
    ctx.beginPath();
    ctx.arc(3 * Math.sin((ph + r) * TAU) + (w - off), (0.7 - 0.45 * r) * h, 1.65, 0, TAU);
    fill(ctx, rgba(janur, clamp(Math.sin(r * Math.PI), 0, 1) * 0.68 * grow));
  }
}
function heroKuningan(ctx, w, h, t) {
  const sin = Math.sin(2 * t * TAU) * 0.5 + 0.5;
  const gold = '#FFD859', deep = '#EDA312', amber = '#E5A422', pale = '#FFEAA0';
  const r0 = 3 * t * TAU, f5 = 6 * t * TAU;
  const s2 = Math.sin(f5 + 0.7) * 0.28 + Math.sin(r0) * 0.72, s3 = Math.sin(f5 + 0.05) * 0.25 + Math.sin(r0 - 0.65) * 0.75;
  const s4 = Math.sin(f5 + 1.6) * 0.28 + Math.sin(r0 + 0.9) * 0.72, s5 = Math.sin(f5 + 0.95) * 0.25 + Math.sin(r0 + 0.25) * 0.75;
  const R = Math.max(Math.min(20, h * 0.21), 10), str = clamp(h * 0.18, 5, 20);
  const a6 = { x: w - 34, y: 0 };
  glow(ctx, a6.x, str + R, h * 0.78, rgba(deep, sin * 0.14 + 0.3));
  const S4 = 4 * Math.sin(r0);
  for (let i = 0; i < 2; i++) {
    const b5 = (i * 0.32 + 0.28) * h, x0 = w - 114, x1 = w - 18;
    ctx.beginPath(); ctx.moveTo(x0, 0.4 * S4 + b5); ctx.quadraticCurveTo((x0 + x1) / 2, b5 - 6 + S4, x1, b5 + 2 - S4 * 0.3);
    stroke(ctx, rgba(pale, (0.1 * sin + 0.14) * (i === 0 ? 1 : 0.75)), 1);
  }
  const f9 = sin * 0.08;
  tamiang(ctx, { x: w - 76, y: 0 }, clamp(h * 0.11, 4, 13), Math.max(Math.min(13.5, h * 0.15), 7.5), s4, s5, 13,
    { ring: rgba(gold, 0.7 + f9), fill: rgba(amber, 0.18 + f9), spoke: rgba(pale, 0.7), edge: rgba(pale, 0.6), string: rgba(gold, 0.78) }, 1.2, 1);
  tamiang(ctx, a6, str, R, s2, s3, 15,
    { ring: rgba(gold, 0.9 + f9), fill: rgba(amber, 0.24 + f9), spoke: rgba(pale, 0.88), edge: rgba(pale, 0.78), string: rgba(gold, 0.94) }, 1.45, 1.15);
}
function heroNyepi(ctx, w, h, t) {
  const f5 = 2 * t, sin = Math.sin(f5 * TAU) * 0.5 + 0.5;
  const blue = '#335499', moon = '#DFEAFF';
  const c = { x: w - 42, y: h * 0.44 };
  glow(ctx, c.x, c.y, h * 0.78, rgba(blue, sin * 0.16 + 0.42));
  for (const p of [f5 % 1, (f5 + 0.5) % 1]) {
    const a = (1 - p) * (1 - p) * 0.3;
    if (a > 0.01) { ctx.beginPath(); ctx.arc(c.x, c.y, 26 * p + 14, 0, TAU); stroke(ctx, rgba(moon, a), 1.05); }
  }
  const m = { x: c.x, y: c.y + 1.8 * Math.sin(f5 * TAU) };
  ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(((Math.sin(t * TAU) * 3 - 18) * Math.PI) / 180); ctx.translate(-m.x, -m.y);
  crescent(ctx, m, 12.5, rgba(moon, sin * 0.16 + 0.82));
  ctx.restore();
  const r11 = 2 * t * TAU;
  for (const [x, y, s, off] of [[w - 82, h * 0.28, 2.7, 0.4], [w - 18, h * 0.2, 2.2, 1.9], [w - 70, h * 0.72, 2.0, 3.3], [w - 112, h * 0.5, 1.6, 4.6]]) {
    const k = (Math.sin(off + r11) * 0.5 + 0.5) * 0.62 + 0.38;
    sparkle(ctx, { x, y }, s * (k * 0.3 + 0.8), rgba(moon, k * 0.58 + 0.38));
  }
}

// ---------- Adegan kecil (sel kalender) ----------
function cellGalungan(ctx, w, h, t, dark, sel) {
  const s = waves(t), f6 = t * 2, cos = Math.cos(f6 * TAU) * 0.5 + 0.5;
  const pole = sel ? (dark ? '#331503' : '#FEEFE4') : dark ? '#F39F6E' : '#B84726';
  const janur = sel ? (dark ? '#4D2300' : '#FFF4C7') : dark ? '#FFD86F' : '#CE8400';
  const samp = sel ? (dark ? '#2B1000' : '#FFFFFF') : dark ? '#E36E3A' : '#C85A29';
  glow(ctx, w - 7.5, h - 10, 24, rgba(janur, cos * 0.12 + 0.15));
  penjor(ctx, { x: w - 3.2, y: h - 4.2 }, Math.max(h - 9, 24), 14.5, 1.75, { x: 2 * s.a, y: 0.55 * s.a }, 2.4 * s.b,
    rgba(pole, 0.92), rgba(janur, 0.96), rgba(samp, 0.92), 0.62);
  const r = f6 % 1;
  ctx.beginPath(); ctx.arc(1.4 * Math.sin(r * TAU) + 7.5, (0.72 - r * 0.36) * h, 1.15, 0, TAU);
  fill(ctx, rgba(janur, clamp(Math.sin(Math.PI * r), 0, 1) * 0.65));
}
function cellKuningan(ctx, w, h, t, dark, sel) {
  const sin = Math.sin(2 * t * TAU) * 0.5 + 0.5, f5 = 6 * t * TAU, r4 = 3 * t * TAU;
  const s2 = Math.sin(r4) * 0.72 + Math.sin(0.7 + f5) * 0.28, s3 = Math.sin(f5 + 0.05) * 0.25 + Math.sin(r4 - 0.65) * 0.75;
  const c = sel ? (dark ? '#3A1A00' : '#FFF7D1') : dark ? '#FFD859' : '#C48000';
  const a = { x: w - 9, y: 0 }, R = 6.8, str = 6.8;
  glow(ctx, a.x, a.y + R + str, 24, rgba(c, 0.18 + 0.16 * sin));
  const f9 = 0.1 * sin;
  tamiang(ctx, a, str, R, s2, s3, 14,
    { ring: rgba(c, 0.12 * sin + 0.88), fill: rgba(c, 0.2 + f9), spoke: rgba(c, sin * 0.14 + 0.82), edge: rgba(c, 0.16 * sin + 0.72), string: rgba(c, f9 + 0.9) }, 1.1, 0.85);
}
function cellNyepi(ctx, w, h, t, dark, sel) {
  const f5 = 2 * t, sin = Math.sin(f5 * TAU) * 0.5 + 0.5;
  const c = sel ? (dark ? '#14203C' : '#F2F6FF') : dark ? '#C9D8FF' : '#3E5FA8';
  const m = { x: w - 9, y: 10 + 1.2 * Math.sin(f5 * TAU) };
  glow(ctx, m.x, m.y, 20, rgba(c, 0.14 + 0.12 * sin));
  ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(((Math.sin(t * TAU) * 3 - 18) * Math.PI) / 180); ctx.translate(-m.x, -m.y);
  crescent(ctx, m, 6.2, rgba(c, 0.82 + 0.16 * sin));
  ctx.restore();
  const r11 = 2 * t * TAU;
  for (const [x, y, s, off] of [[6, h * 0.3, 1.6, 0.4], [w - 20, h * 0.62, 1.3, 2.2]]) {
    const k = (Math.sin(off + r11) * 0.5 + 0.5) * 0.62 + 0.38;
    sparkle(ctx, { x, y }, s * (k * 0.3 + 0.8), rgba(c, k * 0.58 + 0.3));
  }
}

const HERO = { GALUNGAN: heroGalungan, KUNINGAN: heroKuningan, NYEPI: heroNyepi };
const CELL = { GALUNGAN: cellGalungan, KUNINGAN: cellKuningan, NYEPI: cellNyepi };

// ---------- Mesin animasi: satu loop untuk semua kanvas ----------
const scenes = new Set();
let raf = 0;
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDark = () => document.documentElement.dataset.theme === 'dark';

function draw(sc, now) {
  const { cv } = sc;
  const w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const t = reduce() ? 0.12 : ((now - sc.t0) % 12000) / 12000;
  if (sc.mini) CELL[sc.kind](ctx, w, h, t, isDark(), sc.sel);
  else HERO[sc.kind](ctx, w, h, t, sc.grow);
}
function loop(now) {
  raf = 0;
  for (const sc of scenes) {
    if (!sc.cv.isConnected) { scenes.delete(sc); continue; }
    if (sc.visible) draw(sc, now);
  }
  if (scenes.size && !document.hidden && !reduce()) raf = requestAnimationFrame(loop);
}
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((es) => { for (const e of es) { const sc = e.target._fest; if (sc) sc.visible = e.isIntersecting; } kick(); })
  : null;
function kick() { if (!raf && scenes.size && !document.hidden) raf = requestAnimationFrame(loop); }
document.addEventListener('visibilitychange', kick);

// Pasang animasi pada semua <canvas data-fest="KIND" [data-mini] [data-sel]> di dalam root.
export function mountFestivals(root) {
  for (const cv of root.querySelectorAll('canvas[data-fest]')) {
    const kind = cv.dataset.fest;
    const sel = cv.hasAttribute('data-sel');
    const grow = cv.dataset.grow != null ? Math.min(1, Math.max(0, +cv.dataset.grow)) : 1;
    if (cv._fest && cv._fest.kind === kind && cv._fest.sel === sel) { cv._fest.grow = grow; continue; }
    if (cv._fest) scenes.delete(cv._fest);
    const sc = { cv, kind, grow, mini: cv.hasAttribute('data-mini'), sel, t0: performance.now() - (cv.hasAttribute('data-mini') ? 0 : 1500), visible: !io };
    cv._fest = sc; scenes.add(sc);
    if (io) io.observe(cv); else sc.visible = true;
    requestAnimationFrame((n) => draw(sc, n));
  }
  kick();
}

// Gambar adegan hero ke konteks apa pun (dipakai Kartu Ucapan).
export function drawHero(kind, ctx, w, h, t = 0.15, grow = 1) { HERO[kind]?.(ctx, w, h, t, grow); }
