// Kalender Bali — mesin perhitungan (port dari aplikasi Android id.kalenderbali.app v0.4.2).
// Seluruh perhitungan deterministik & offline.

// ---------- Tanggal (epoch day, 1970-01-01 = 0) ----------
export function toEpochDay(y, m, d) {
  const yy = y - (m <= 2 ? 1 : 0);
  const era = Math.floor((yy >= 0 ? yy : yy - 399) / 400);
  const yoe = yy - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
export function fromEpochDay(z) {
  z += 719468;
  const era = Math.floor((z >= 0 ? z : z - 146096) / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  return { y: yoe + era * 400 + (m <= 2 ? 1 : 0), m, d };
}
export const mod = (a, n) => ((a % n) + n) % n;
export function isoOf(ed) { const { y, m, d } = fromEpochDay(ed); return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; }
export function parseIso(s) { const [y, m, d] = s.split('-').map(Number); return toEpochDay(y, m, d); }
export function daysInMonth(y, m) { return [31, (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }
// 0 = Minggu ... 6 = Sabtu
export const dayOfWeek = (ed) => mod(ed + 4, 7);

// ---------- Tabel Wewaran ----------
export const WUKU = [
  ['Sinta', 7, 'Sanghyang Yamadipati'], ['Landep', 1, 'Sanghyang Mahadewa'], ['Ukir', 4, 'Sanghyang Mahayekti'],
  ['Kulantir', 6, 'Sanghyang Langsur'], ['Tolu', 5, 'Sanghyang Bayu'], ['Gumbreg', 8, 'Sanghyang Candra'],
  ['Wariga', 9, 'Sanghyang Asmara'], ['Warigadean', 3, 'Sanghyang Maharesi'], ['Julungwangi', 7, 'Sanghyang Sambhu'],
  ['Sungsang', 1, 'Sanghyang Gana'], ['Dungulan', 4, 'Sanghyang Kamajaya'], ['Kuningan', 6, 'Sanghyang Indra'],
  ['Langkir', 5, 'Sanghyang Kala'], ['Medangsia', 8, 'Sanghyang Brahma'], ['Pujut', 9, 'Sanghyang Guritna'],
  ['Pahang', 3, 'Sanghyang Tantra'], ['Krulut', 7, 'Sanghyang Wisnu'], ['Merakih', 1, 'Sanghyang Surenggana'],
  ['Tambir', 4, 'Sanghyang Siwa'], ['Medangkungan', 6, 'Sanghyang Basuki'], ['Matal', 5, 'Sanghyang Sakri'],
  ['Uye', 8, 'Sanghyang Kuwera'], ['Menail', 9, 'Sanghyang Citragotra'], ['Prangbakat', 3, 'Sanghyang Bisma'],
  ['Bala', 7, 'Sanghyang Durga'], ['Ugu', 1, 'Sanghyang Singajalma'], ['Wayang', 4, 'Sanghyang Sri'],
  ['Klawu', 6, 'Sanghyang Sadana'], ['Dukut', 5, 'Sanghyang Baruna'], ['Watugunung', 8, 'Sanghyang Antaboga'],
].map(([name, urip, dewa], i) => ({ i, name, urip, dewa }));

// [nama Bali, nama Indonesia, urip, (urip pancasuda), (urip rakam)]
export const SAPTAWARA = [
  ['Redite', 'Minggu', 5, 6, 3], ['Soma', 'Senin', 4, 4, 4], ['Anggara', 'Selasa', 3, 3, 5], ['Buda', 'Rabu', 7, 6, 6],
  ['Wraspati', 'Kamis', 8, 5, 7], ['Sukra', 'Jumat', 6, 7, 1], ['Saniscara', 'Sabtu', 9, 8, 2],
].map(([name, indo, urip, ps, rk], i) => ({ i, name, indo, urip, ps, rk }));
export const PANCAWARA = [['Umanis', 5, 2], ['Paing', 9, 3], ['Pon', 7, 4], ['Wage', 4, 5], ['Kliwon', 8, 1]]
  .map(([name, urip, rk], i) => ({ i, name, urip, rk }));
export const TRIWARA = ['Pasah', 'Beteng', 'Kajeng'];
export const CATURWARA = ['Sri', 'Laba', 'Jaya', 'Menala'];
export const SADWARA = ['Tungleh', 'Aryang', 'Urukung', 'Paniron', 'Was', 'Maulu'];
export const ASTAWARA = ['Sri', 'Indra', 'Guru', 'Yama', 'Ludra', 'Brahma', 'Kala', 'Uma'];
export const SANGAWARA = ['Dangu', 'Jangur', 'Gigis', 'Nohan', 'Ogan', 'Erangan', 'Urungan', 'Tulus', 'Dadi'];
export const DASAWARA = ['Pandita', 'Pati', 'Suka', 'Duka', 'Sri', 'Manuh', 'Manusa', 'Raja', 'Dewa', 'Raksasa'];
export const INGKEL = [
  ['Wong', 'Pantangan terkait manusia / upacara Manusa Yadnya'], ['Sato', 'Pantangan terkait hewan berkaki empat'],
  ['Mina', 'Pantangan terkait ikan / hewan air'], ['Manuk', 'Pantangan terkait unggas / burung'],
  ['Taru', 'Pantangan menebang / menanam pohon berkayu'], ['Buku', 'Pantangan menebang / menanam tumbuhan beruas (bambu, tebu)'],
].map(([name, desc]) => ({ name, desc }));
export const JEJEPAN = ['Mina', 'Taru', 'Sato', 'Patra', 'Wong', 'Paksi'];
export const WATEK_ALIT = ['Lintah', 'Uler', 'Gajah', 'Lembu'];
export const WATEK_MADYA = ['Wong', 'Gajah', 'Watu', 'Buta', 'Suku'];
export const LINTANG = ['Gajah', 'Kiriman', 'Perahu Sarat', 'Tiwa-Tiwa', 'Sangka Tikel', 'Bubu Bolong', 'Sungenge', 'Uluku',
  'Pedati', 'Kuda', 'Gajah Mina', 'Bade', 'Magelut', 'Pagelangan', 'Kala Sungsang', 'Kukus', 'Asu', 'Kartika', 'Naga',
  'Angsa Angrem', 'Panah', 'Patrem', 'Lembu', 'Depat', 'Tangis', 'Salah Ukur', 'Perahu Pegat', 'Puwuh Atarung', 'Lawean',
  'Kelapa', 'Yuyu', 'Lumbung', 'Kumba', 'Udang', 'Begong'];
export const PANCASUDA = ['Lebu Katiup Angin', 'Wisesa Segara', 'Tunggak Semi', 'Satria Wibawa', 'Sumur Sinaba', 'Satria Wirang', 'Bumi Kapetak'];
export const RAKAM = ['Nuju Pati', 'Kala Tinantang', 'Demang Kandhuruwan', 'Sanggar Waringin', 'Mantri Sinaroja', 'Macan Katawan'];
export const PARARASAN = { 7: 'Laku Bumi', 17: 'Laku Bumi', 8: 'Laku Api', 18: 'Laku Api', 9: 'Laku Angin', 10: 'Laku Pandita Sakti',
  11: 'Aras Tuding', 12: 'Aras Kembang', 13: 'Laku Bintang', 14: 'Laku Bulan', 15: 'Laku Surya', 16: 'Laku Air' };
// [nama, ayu?]
export const EKA_JALA_RSI = [['Bagna Mapasah', false], ['Bahu Putra', true], ['Buat Astawa', true], ['Buat Kingking', false],
  ['Buat Lara', false], ['Buat Merang', false], ['Buat Sebet', false], ['Buat Suka', true], ['Dahat Kingking', false],
  ['Kameranan', false], ['Kamertaan', true], ['Kasobagian', true], ['Kinasihan Amerta', true], ['Kinasihan Jana', true],
  ['Langgeng Kayohanaan', true], ['Luwih Bagia', true], ['Manggih Bagia', true], ['Manggih Suka', true],
  ['Patining Amerta', false], ['Rahayu', true], ['Sidha Kasobagian', true], ['Subagia', true], ['Suka Kapanggih', true],
  ['Suka Pinanggih', true], ['Suka Rahayu', true], ['Tininggaling Suka', false], ['Werdhi Putra', true], ['Werdhi Sarwa Mule', true]]
  .map(([name, ayu]) => ({ name, ayu }));
const EKA_JALA_RSI_TABLE = [23, 7, 17, 7, 23, 23, 17, 9, 7, 13, 26, 24, 23, 20, 13, 7, 13, 25, 19, 6, 2, 14, 26, 17, 20, 25, 22, 0, 10, 6, 15, 23, 7, 17, 23, 17, 25, 5, 23, 2, 2, 2, 12, 12, 5, 14, 12, 26, 26, 1, 23, 23, 15, 25, 15, 6, 9, 25, 18, 25, 11, 15, 21, 25, 25, 12, 0, 17, 13, 0, 15, 23, 12, 7, 16, 25, 18, 24, 12, 12, 6, 7, 6, 26, 7, 6, 12, 7, 25, 2, 12, 25, 25, 14, 15, 26, 7, 12, 20, 7, 6, 25, 25, 6, 13, 25, 17, 13, 23, 6, 26, 20, 25, 25, 23, 7, 18, 18, 17, 7, 17, 7, 5, 26, 17, 6, 9, 12, 12, 13, 25, 18, 18, 6, 2, 25, 25, 2, 25, 17, 20, 14, 27, 23, 17, 8, 25, 17, 6, 17, 7, 3, 15, 18, 25, 2, 7, 13, 25, 20, 7, 15, 15, 23, 7, 8, 24, 2, 12, 9, 24, 24, 17, 24, 20, 7, 12, 12, 14, 18, 25, 20, 5, 18, 5, 20, 26, 12, 23, 18, 17, 17, 25, 15, 2, 24, 4, 2, 23, 25, 18, 25, 20, 14, 4, 2, 25, 7, 25, 17];

export const SASIH = ['Kasa', 'Karo', 'Katiga', 'Kapat', 'Kalima', 'Kanem', 'Kapitu', 'Kawulu', 'Kasanga', 'Kadasa', 'Jiyestha', 'Sadha'];
export const SASIH_ENUM = ['KASA', 'KARO', 'KATIGA', 'KAPAT', 'KALIMA', 'KANEM', 'KAPITU', 'KAWULU', 'KASANGA', 'KADASA', 'DESTA', 'SADHA'];
export const S = { KASA: 0, KARO: 1, KATIGA: 2, KAPAT: 3, KALIMA: 4, KANEM: 5, KAPITU: 6, KAWULU: 7, KASANGA: 8, KADASA: 9, DESTA: 10, SADHA: 11 };
export const PRATITI = [
  ['Tresna', 'Keinginan dan kasih sayang; baik untuk membina ikatan'], ['Upadana', 'Kemelekatan; perlu pengendalian diri dalam karya'],
  ['Bhawa', 'Pertumbuhan dan keberadaan; mendukung usaha berkembang'], ['Jati', 'Kelahiran dan awal baru; baik untuk memulai karya atau bangunan'],
  ['Jaramarana', 'Kelapukan dan kelelahan; kurang baik untuk pernikahan'], ['Awidya', 'Kegelapan batin; perlu kehati-hatian mengambil keputusan'],
  ['Saskara', 'Pembentukan karma; baik untuk yadnya dan penyucian'], ['Widnyana', 'Kesadaran dan kebijaksanaan; baik untuk belajar dan rapat'],
  ['Namarupa', 'Wujud dan rupa; mendukung karya seni dan wujud usaha'], ['Sadayatana', 'Enam indra; baik untuk aktivitas sosial dan perdagangan'],
  ['Separsa', 'Sentuhan dan pertemuan; mendukung negosiasi dan upacara'], ['Wedana', 'Perasaan batin; jaga ketenangan pikiran'],
].map(([name, desc]) => ({ name, desc }));

// ---------- Pawukon ----------
const PAWUKON_REF = toEpochDay(2025, 4, 23); // + 73 hari dalam siklus 210

export function pawukonIndex(ed) { return mod(73 + (ed - PAWUKON_REF), 210); }

export function pawukonOf(ed) { return pawukonByIndex(pawukonIndex(ed)); }

export function pawukonByIndex(i) {
  const wuku = WUKU[Math.floor(i / 7)];
  const sapta = SAPTAWARA[i % 7];
  const panca = PANCAWARA[(i + 1) % 5];
  const urip = sapta.urip + panca.urip;
  const odd = urip % 2;
  const caturwara = i < 70 ? i % 4 : i <= 72 ? 2 : (i - 2) % 4;
  const astawara = i < 70 ? i % 8 : i <= 72 ? 6 : (i - 2) % 8;
  const sangawara = i <= 3 ? 0 : (i - 3) % 9;
  const dz = (urip + 1) % 10;
  return {
    index: i, wuku, saptawara: sapta, pancawara: panca, urip,
    ekawara: odd === 1 ? 'Luang' : '-',
    dwiwara: odd === 0 ? 'Menga' : 'Pepet',
    triwara: TRIWARA[i % 3],
    caturwara: CATURWARA[caturwara],
    sadwara: SADWARA[i % 6],
    astawara: ASTAWARA[astawara],
    sangawara: SANGAWARA[sangawara],
    dasawara: DASAWARA[dz === 0 ? 9 : dz - 1],
    ingkel: INGKEL[wuku.i % 6],
    jejepan: JEJEPAN[i % 6],
    watekAlit: WATEK_ALIT[urip % 4],
    watekMadya: WATEK_MADYA[urip % 5],
    lintang: LINTANG[i % 35],
    pancasuda: PANCASUDA[(sapta.ps + panca.urip) % 7],
    pararasan: PARARASAN[urip],
    rakam: RAKAM[(sapta.rk + panca.rk) % 6],
    ekaJalaRsi: EKA_JALA_RSI[EKA_JALA_RSI_TABLE[i]],
  };
}

// ---------- Saka (Pengalantaka Eka Sungsang, Nampih Sasih) ----------
const E2000 = toEpochDay(2000, 1, 1);
export const PENGALANTAKA = { AUTO_2000: 'AUTO_2000', PAING: 'PAING', PON: 'PON' };
export const PENGALANTAKA_LABEL = {
  AUTO_2000: 'Otomatis (≥ 2000 Paing, < 2000 Pon)', PAING: 'Eka Sungsang ka Paing', PON: 'Eka Sungsang ka Pon',
};
const NAMPIH_OVERRIDES = { 1917: null, 1918: S.SADHA, 1919: null, 1920: null, 1921: S.SADHA, 1922: null, 1923: null, 1924: null };

function isNgunaratriDay(ed, paing) { return mod(ed - E2000, 63) === (paing ? 17 : 18); }
function offsetToNgunaratri(ed, paing) { return mod((paing ? 17 : 18) - mod(ed - E2000, 63), 63); }
function nextStart(startTithi, startDay, paing) {
  const remain = 30 - startTithi;
  const off = offsetToNgunaratri(startDay, paing);
  if (off < remain) {
    return startTithi + off === 29 ? [startDay + remain, 1] : [startDay + remain - 1, 0];
  }
  return [startDay + remain, 0];
}
export function nampihSasih(sakaYear) {
  if (Object.prototype.hasOwnProperty.call(NAMPIH_OVERRIDES, sakaYear)) return NAMPIH_OVERRIDES[sakaYear];
  const r = mod(sakaYear, 19);
  if (r === 0 || r === 6 || r === 11) return S.DESTA;
  if ([3, 8, 14, 16].includes(r)) return S.SADHA;
  return null;
}
function makeSpan(start, startTithi, year, sasih, mala, paing) {
  const [ns, nt] = nextStart(startTithi, start, paing);
  return { start, startTithi, next: ns, nextTithi: nt, year, sasih, mala };
}
const SEED = {
  true: () => makeSpan(toEpochDay(2003, 3, 3), 0, 1925, S.KADASA, false, true),
  false: () => makeSpan(toEpochDay(1999, 3, 18), 0, 1921, S.KADASA, false, false),
};
const spanCache = { true: null, false: null };

function tithi(t) { return t < 15 ? { phase: 'Penanggal', n: t + 1 } : { phase: 'Pangelong', n: t - 14 }; }
export function lunarLabel(ld) {
  if (ld.phase === 'Penanggal' && ld.n === 15) return 'Purnama';
  if (ld.phase === 'Pangelong' && ld.n === 15) return 'Tilem';
  return `${ld.phase} ${ld.n}`;
}

export function sakaOf(ed, mode = 'AUTO_2000') {
  const paing = mode === 'PAING' ? true : mode === 'PON' ? false : ed >= E2000;
  let sp = spanCache[paing] || SEED[paing]();
  while (ed >= sp.next) {
    let { year, sasih } = sp; let mala;
    if (sp.mala || nampihSasih(year) !== sasih) {
      sasih = (sasih + 1) % 12; if (sasih === S.KADASA) year++; mala = false;
    } else mala = true;
    sp = makeSpan(sp.next, sp.nextTithi, year, sasih, mala, paing);
  }
  while (ed < sp.start) {
    let { year, sasih } = sp; let mala;
    if (sp.mala) mala = false;
    else {
      const prev = (sasih + 11) % 12;
      if (sasih === S.KADASA) year--;
      sasih = prev; mala = nampihSasih(year) === prev;
    }
    let j6 = sp.start, t = sp.startTithi, ns;
    for (;;) {
      const j7 = j6 - 1;
      t -= isNgunaratriDay(j7, paing) ? 2 : 1;
      if (t < 0) t += 30;
      if (t === 0) { ns = { start: j7, startTithi: 0 }; break; }
      if (t === 1 && isNgunaratriDay(j6 - 2, paing)) { ns = { start: j7, startTithi: 1 }; break; }
      j6 = j7;
    }
    sp = { start: ns.start, startTithi: ns.startTithi, next: sp.start, nextTithi: sp.startTithi, year, sasih, mala };
  }
  spanCache[paing] = sp;

  const days = ed - sp.start;
  let ngCount = 0;
  if (ed > sp.start) {
    const first = sp.start + offsetToNgunaratri(sp.start, paing);
    if (first < ed) ngCount = Math.floor((ed - 1 - first) / 63) + 1;
  }
  const t = sp.startTithi + days + ngCount;
  const ngunaratri = isNgunaratriDay(ed, paing);
  let lunar, purnama, tilem;
  if (!ngunaratri) {
    lunar = [tithi(t)]; purnama = t === 14; tilem = t === 29;
  } else if (t < 29) {
    lunar = [tithi(t), tithi(t + 1)]; purnama = t === 13 || t === 14; tilem = t === 28;
  } else {
    lunar = [{ phase: 'Pangelong', n: 15 }]; purnama = false; tilem = true;
  }
  const notLast = ed + 1 < sp.next;
  const pratiti = PRATITI[pratitiIndex(sp.sasih, lunar, ngunaratri, notLast)];
  const last = lunar[lunar.length - 1];
  return {
    year: sp.year, sasih: sp.sasih, sasihName: SASIH[sp.sasih], mala: sp.mala,
    sasihLabel: (sp.mala ? 'Mala ' : '') + SASIH[sp.sasih],
    lunar, ngunaratri, purnama, tilem, firstDay: ed === sp.start, pratiti,
    lastLunar: last,
    lunarText: purnama ? 'Purnama' : tilem ? 'Tilem'
      : lunar.length === 2 && lunar[0].phase === lunar[1].phase ? `${lunar[0].phase} ${lunar[0].n}/${lunar[1].n}`
        : lunar.length === 2 ? `${lunarLabel(lunar[0])} / ${lunarLabel(lunar[1])}` : lunarLabel(last),
  };
}

function pratitiIndex(sasih, lunar, ngunaratri, notLast) {
  const n = lunar[lunar.length - 1].n;
  let k;
  if (lunar[0].phase === 'Penanggal') {
    if (n < 9) k = n - 1;
    else if (n < 14) k = n - 2;
    else if (n === 14) k = 11;
    else k = 0;
  } else if (ngunaratri && n === 15) k = -1;
  else if (n >= 13) k = (n - 1) % 12;
  else k = n - 1;
  return mod(sasih - k, 12);
}
