// Zona/lokasi & perhitungan matahari terbit (NOAA) untuk pergantian hari Endag Surya.
export const REGIONS = {
  DENPASAR_BALI: { label: 'Bali (WITA)', tz: 'WITA', lat: -8.6705, lon: 115.2126, offset: 480 },
  JAKARTA_WIB: { label: 'Jakarta / Jawa (WIB)', tz: 'WIB', lat: -6.2088, lon: 106.8456, offset: 420 },
  JAYAPURA_WIT: { label: 'Papua / Maluku (WIT)', tz: 'WIT', lat: -2.5916, lon: 140.669, offset: 540 },
};

// Menit sejak tengah malam (waktu lokal zona) saat matahari terbit.
export function sunriseMinutes(y, m, d, region) {
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const doy = (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000;
  const g = doy * (2 * Math.PI / (leap ? 366 : 365));
  const g2 = 2 * g, g3 = 3 * g;
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(g2) - 0.040849 * Math.sin(g2));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(g2) + 0.000907 * Math.sin(g2) - 0.002697 * Math.cos(g3) + 0.00148 * Math.sin(g3);
  const lat = Math.min(66, Math.max(-66, region.lat)) * Math.PI / 180;
  const x = Math.min(1, Math.max(-1, Math.cos(1.5853349194640092) / (Math.cos(decl) * Math.cos(lat)) - Math.tan(decl) * Math.tan(lat)));
  const ha = Math.acos(x) * 180 / Math.PI;
  let t = Math.round(720 - 4 * (region.lon + ha) - eqt + region.offset) % 1440;
  if (t < 0) t += 1440;
  return t;
}
export const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

// Waktu "sekarang" di zona tsb → { y, m, d, minutes }
export function nowIn(region, now = new Date()) {
  const t = new Date(now.getTime() + region.offset * 60000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), minutes: t.getUTCHours() * 60 + t.getUTCMinutes() };
}

// Menit sejak tengah malam saat matahari terbenam (rumus sama dengan sunriseMinutes).
export function sunsetMinutes(y, m, d, region) {
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const doy = (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000;
  const g = doy * (2 * Math.PI / (leap ? 366 : 365));
  const g2 = 2 * g, g3 = 3 * g;
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(g2) - 0.040849 * Math.sin(g2));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(g2) + 0.000907 * Math.sin(g2) - 0.002697 * Math.cos(g3) + 0.00148 * Math.sin(g3);
  const lat = Math.min(66, Math.max(-66, region.lat)) * Math.PI / 180;
  const x = Math.min(1, Math.max(-1, Math.cos(1.5853349194640092) / (Math.cos(decl) * Math.cos(lat)) - Math.tan(decl) * Math.tan(lat)));
  const ha = Math.acos(x) * 180 / Math.PI;
  let t = Math.round(720 - 4 * (region.lon - ha) - eqt + region.offset) % 1440;
  if (t < 0) t += 1440;
  return t;
}
