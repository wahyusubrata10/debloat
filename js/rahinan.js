// Rahinan (hari suci) — port dari mesin asli.
import { S, SASIH } from './engine.js';

export const CATEGORY = {
  MAJOR_HOLIDAY: { label: 'Hari Raya Besar', color: '#b3261e' },
  PURNAMA_TILEM: { label: 'Purnama & Tilem', color: '#7a5af5' },
  TUMPEK: { label: 'Tumpek', color: '#2e7d32' },
  GALUNGAN_SERIES: { label: 'Rangkaian Galungan', color: '#c77700' },
  NYEPI_SERIES: { label: 'Rangkaian Nyepi', color: '#455a64' },
  PAWUKON_ROUTINE: { label: 'Kajeng Kliwon, Anggara Kasih, Buda Kliwon & Buda Cemeng', color: '#00838f' },
};

const ev = (type, title, subtitle, category, national = false, optional = false) => ({ type, title, subtitle, category, national, optional });

// pawukon: hasil pawukonOf(ed); sakaFn(ed) -> sakaOf(ed, mode)
export function rahinanOf(ed, p, sakaFn) {
  const s = sakaFn(ed), prev = sakaFn(ed - 1), next = sakaFn(ed + 1);
  const out = [];
  const sasihLabel = (k) => (k.mala ? 'Mala ' : '') + SASIH[k.sasih];
  if (s.sasih === S.KADASA && !s.mala && s.firstDay) out.push(ev('NYEPI', 'Hari Suci Nyepi', `Tahun Baru Saka ${s.year}`, 'MAJOR_HOLIDAY', true, true));
  if (s.sasih === S.KASANGA && !s.mala && s.tilem) out.push(ev('PENGERUPUKAN', 'Pengerupukan (Tawur Kesanga)', 'Tilem Sasih Kasanga', 'NYEPI_SERIES', false, true));
  if (prev.sasih === S.KADASA && !prev.mala && prev.firstDay) out.push(ev('NGEMBAK_GENI', 'Ngembak Geni', `Dharma Shanti Tahun Baru Saka ${s.year}`, 'NYEPI_SERIES', false, true));
  if (s.sasih === S.KAPITU && !s.mala && next.tilem) out.push(ev('SIWARATRI', 'Hari Suci Siwaratri', 'Purwaning Tilem Sasih Kapitu', 'MAJOR_HOLIDAY', false, true));
  if (s.purnama) out.push(ev('PURNAMA', `Purnama ${sasihLabel(s)}`, `Purnama Sasih ${sasihLabel(s)} Saka ${s.year}`, 'PURNAMA_TILEM'));
  if (s.tilem) out.push(ev('TILEM', `Tilem ${sasihLabel(s)}`, `Tilem Sasih ${sasihLabel(s)} Saka ${s.year}`, 'PURNAMA_TILEM'));
  const PW = {
    0: ev('BANYU_PINARUH', 'Banyu Pinaruh', 'Redite Paing Sinta', 'MAJOR_HOLIDAY'),
    1: ev('SOMA_RIBEK', 'Soma Ribek', 'Soma Pon Sinta', 'MAJOR_HOLIDAY'),
    2: ev('SABUH_MAS', 'Sabuh Mas', 'Anggara Wage Sinta', 'MAJOR_HOLIDAY'),
    3: ev('PAGERWESI', 'Hari Raya Pagerwesi', 'Buda Kliwon Sinta', 'MAJOR_HOLIDAY', false, true),
    13: ev('TUMPEK_LANDEP', 'Tumpek Landep', 'Saniscara Kliwon Landep', 'TUMPEK'),
    48: ev('TUMPEK_WARIGA', 'Tumpek Wariga (Uduh)', 'Saniscara Kliwon Wariga', 'TUMPEK'),
    67: ev('SUGIHAN_JAWA', 'Sugihan Jawa', 'Wraspati Wage Sungsang', 'GALUNGAN_SERIES'),
    68: ev('SUGIHAN_BALI', 'Sugihan Bali', 'Sukra Kliwon Sungsang', 'GALUNGAN_SERIES'),
    70: ev('PENYEKEBAN', 'Penyekeban', 'Redite Paing Dungulan', 'GALUNGAN_SERIES'),
    71: ev('PENYAJAN', 'Penyajan', 'Soma Pon Dungulan', 'GALUNGAN_SERIES'),
    72: ev('PENAMPAHAN_GALUNGAN', 'Penampahan Galungan', 'Anggara Wage Dungulan', 'GALUNGAN_SERIES', false, true),
    73: ev('GALUNGAN', 'Hari Raya Galungan', 'Buda Kliwon Dungulan', 'MAJOR_HOLIDAY', false, true),
    74: ev('UMANIS_GALUNGAN', 'Umanis Galungan', 'Wraspati Umanis Dungulan', 'GALUNGAN_SERIES', false, true),
    76: ev('PEMARIDAN_GURU', 'Pemaridan Guru', 'Saniscara Pon Dungulan', 'GALUNGAN_SERIES'),
    77: ev('ULIHAN', 'Ulihan', 'Redite Wage Kuningan', 'GALUNGAN_SERIES'),
    78: ev('PEMACEKAN_AGUNG', 'Pemacekan Agung', 'Soma Kliwon Kuningan', 'GALUNGAN_SERIES'),
    82: ev('PENAMPAHAN_KUNINGAN', 'Penampahan Kuningan', 'Sukra Wage Kuningan', 'GALUNGAN_SERIES', false, true),
    83: ev('KUNINGAN', 'Hari Raya Kuningan', 'Saniscara Kliwon Kuningan (Tumpek Kuningan)', 'MAJOR_HOLIDAY', false, true),
    108: ev('PEGAT_UWAKAN', 'Pegat Uwakan', 'Buda Kliwon Pahang', 'GALUNGAN_SERIES'),
    118: ev('TUMPEK_KRULUT', 'Tumpek Krulut', 'Saniscara Kliwon Krulut', 'TUMPEK'),
    153: ev('TUMPEK_UYE', 'Tumpek Uye (Kandang)', 'Saniscara Kliwon Uye', 'TUMPEK'),
    188: ev('TUMPEK_WAYANG', 'Tumpek Wayang', 'Saniscara Kliwon Wayang', 'TUMPEK'),
    209: ev('SARASWATI', 'Hari Raya Saraswati', 'Saniscara Umanis Watugunung', 'MAJOR_HOLIDAY', false, true),
  };
  if (PW[p.index]) out.push({ ...PW[p.index] });
  const kliwon = p.pancawara.name === 'Kliwon';
  if (p.triwara === 'Kajeng' && kliwon) out.push(ev('KAJENG_KLIWON', 'Kajeng Kliwon', `Kajeng Kliwon ${s.lastLunar.phase === 'Penanggal' ? 'Enyitan' : 'Uwudan'}`, 'PAWUKON_ROUTINE'));
  if (p.saptawara.name === 'Anggara' && kliwon) out.push(ev('ANGGARA_KASIH', 'Anggara Kasih', `Anggara Kliwon ${p.wuku.name}`, 'PAWUKON_ROUTINE'));
  if (p.saptawara.name === 'Buda' && kliwon) out.push(ev('BUDA_KLIWON', 'Buda Kliwon', `Buda Kliwon ${p.wuku.name}`, 'PAWUKON_ROUTINE'));
  if (p.saptawara.name === 'Buda' && p.pancawara.name === 'Wage') out.push(ev('BUDA_CEMENG', 'Buda Cemeng', `Buda Wage ${p.wuku.name}`, 'PAWUKON_ROUTINE'));
  return out;
}
