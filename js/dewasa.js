// Dewasa Ayu (Wariga) — evaluasi 4 lapis Wapatangsada & Alahing Dewasa.
// Port dari mesin aplikasi Android Kalender Bali; diverifikasi terhadap keluaran aslinya.
import { pawukonByIndex, SASIH } from './engine.js';

export const KEPERLUAN = [
  { id: 'PAWIWAHAN', label: 'Pawiwahan', desc: 'Upacara pernikahan / wiwaha menurut Wariga dan Sasih', icon: 'pawiwahan', tone: 'terra' },
  { id: 'DEWA_YADNYA', label: 'Dewa Yadnya', desc: 'Persembahyangan suci, piodalan, dan pembangunan pura/merajan', icon: 'meru', tone: 'gold' },
  { id: 'MANUSA_YADNYA', label: 'Manusa Yadnya', desc: 'Metatah / potong gigi, pebayuhan, dan upacara manusia lainnya', icon: 'jepun', tone: 'sage' },
  { id: 'MEMBANGUN', label: 'Membangun Rumah', desc: 'Memulai fondasi, bangun rumah, dapur, atau lumbung', icon: 'bale', tone: 'terra' },
  { id: 'USAHA_DAGANG', label: 'Usaha & Dagang', desc: 'Membuka usaha, mulai berdagang, dan transaksi rezeki', icon: 'kepeng', tone: 'gold' },
  { id: 'PERTANIAN_TERNAK', label: 'Pertanian & Ternak', desc: 'Menanam, mengolah lahan, serta memelihara ternak', icon: 'padi', tone: 'sage' },
  { id: 'PITRA_YADNYA', label: 'Pitra Yadnya', desc: 'Upacara atiwa-tiwa, penguburan, ngaben, dan nyekah', icon: 'dupa', tone: 'terra' },
];
export const PAKEM = {
  STANDAR: { label: 'Pakem Standar', desc: 'Mengikuti hirarki Alahing Dewasa; Pangelong dapat ditahan Sasih & Wuku ayu pada tingkat Madya, dan 7 hari jelang Galungan (Menjelang Uncal Balung) menjadi catatan peringatan.' },
  KETAT: { label: 'Pakem Ketat', desc: 'Pawiwahan khusus Sukla Paksa (Pangelong tidak dinaikkan ke Madya) dan Uncal Balung penuh 43 hari sejak Buda Pon Sungsang hingga Pegat Uwakan.' },
};
export const RATING = {
  SANGAT_BAIK: { label: 'Utama', tag: 'Sangat Disarankan AI', rank: 0 },
  BAIK: { label: 'Madya', tag: 'Disarankan AI', rank: 1 },
  KURANG_BAIK: { label: 'Nista', tag: null, rank: 2 },
  HINDARI: { label: 'Hindari', tag: null, rank: 3 },
};
export const PILLAR = {
  SASIH: { rank: 1, label: 'Sasih' },
  PENANGGAL: { rank: 2, label: 'Penanggal / Pangelong' },
  PAWUKON: { rank: 3, label: 'Wuku / Pawukon' },
  WEWARAN: { rank: 4, label: 'Wewaran' },
  PEMOHON: { rank: 5, label: 'Pemohon' },
};
export const PILLAR_STATE = { AYU: 'Ayu', CAMPURAN: 'Ayu & Ala', ALA: 'Catatan Ala', HARD_BLOCK: 'Pantangan Keras', NETRAL: 'Netral' };
export const POLARITY = { AYU: 'Ayu', ALA: 'Pantangan', CAMPURAN: 'Campuran' };

const P = 'PAWIWAHAN', DY = 'DEWA_YADNYA', MY = 'MANUSA_YADNYA', MB = 'MEMBANGUN', UD = 'USAHA_DAGANG', PT = 'PERTANIAN_TERNAK', PY = 'PITRA_YADNYA';
const ALL = [P, DY, MY, MB, UD, PT, PY];

const set = (...a) => new Set(a);
const RANGDA_TIGA = set('Wariga', 'Warigadean', 'Pujut', 'Pahang', 'Menail', 'Prangbakat');
const WAS_PENGANTEN = set('Tolu', 'Dungulan', 'Krulut', 'Menail', 'Dukut');
const CARIK_WALANGATI = set('Sinta', 'Gumbreg', 'Wariga', 'Sungsang', 'Kuningan', 'Prangbakat', 'Bala', 'Wayang', 'Klawu', 'Watugunung');
const SALAH_WADI = set('Sinta', 'Landep', 'Gumbreg', 'Sungsang', 'Dungulan', 'Pahang', 'Tambir', 'Medangkungan', 'Prangbakat', 'Bala', 'Wayang', 'Watugunung');
const SAMPAR_WANGKE = set('Sinta', 'Wariga', 'Langkir', 'Tambir', 'Bala');
const SASIH_AYU = set(2, 3, 4, 6, 9); // Katiga, Kapat, Kalima, Kapitu, Kadasa
const PENANGGAL_AYU = set(1, 2, 3, 5, 7, 10, 13);
const WUKU_AYU = set('Landep', 'Ukir', 'Kulantir', 'Julungwangi', 'Merakih', 'Matal', 'Uye', 'Ugu');
const SAPTA_AYU = set('Soma', 'Buda', 'Wraspati', 'Sukra');
const PANCASUDA_AYU = set('Wisesa Segara', 'Tunggak Semi', 'Satria Wibawa', 'Sumur Sinaba');
const PANCASUDA_ALA = set('Lebu Katiup Angin', 'Satria Wirang');
const ASTA_AYU = set('Sri', 'Indra', 'Guru', 'Uma');
const ASTA_ALA = set('Kala', 'Yama', 'Ludra');
const SANGA_AYU = set('Dadi', 'Tulus', 'Nohan');
const SANGA_ALA = set('Urungan', 'Erangan');
const DASA_AYU = set('Sri', 'Suka', 'Dewa', 'Raja', 'Pandita');
const DASA_ALA = set('Pati', 'Duka', 'Raksasa');
const SASIH_MAKNA = { 2: 'Bala Putra (keturunan baik)', 3: 'Sugih Rendah (sejahtera dan dihormati)', 4: 'Kasidhanan Amertha (kelimpahan rezeki)', 6: 'Rahayu Dirgayusa (keselamatan dan panjang umur)', 9: 'Sukawinaya (kebahagiaan dan harmoni)' };

const pen = (l) => l.phase === 'Penanggal';
const anyL = (lunar, f) => lunar.some(f);
// Tabel per saptawara (0=Redite..6=Saniscara)
const AMERTA_DEWA = [(l) => !pen(l) && l.n === 6, (l) => pen(l) && l.n === 7, (l) => pen(l) && l.n === 3, (l) => pen(l) && l.n === 2,
  (l) => pen(l) && l.n === 5, (l) => pen(l) && (l.n === 1 || l.n === 12), (l) => l.n === 4];
const penIn = (tbl) => tbl.map((ns) => (l) => pen(l) && ns.includes(l.n));
const anyIn = (tbl) => tbl.map((ns) => (l) => ns.includes(l.n));
const AYU_BADRA = penIn([[3], [7, 10], [3], [12], [10], [], [11]]);
const AYU_NULUS = penIn([[6], [3], [7], [12, 13], [5], [5], []]);
const DEWA_NGELAYANG = penIn([[6], [3], [3, 7], [3, 13, 15], [4, 5], [1, 15], [4]]);
const SEDANA_YOGA = anyIn([[8, 15], [3], [7], [2, 3], [4, 5, 15], [1, 6], [5]]);
const SUBACARA = penIn([[3, 15], [3], [2, 7, 8], [2, 3], [5], [1, 2, 3], [4, 5]]);
const LEBUR_AWU = ['Indra', 'Uma', 'Ludra', 'Brahma', 'Guru', 'Sri', 'Yama'];
const TALI_WANGKE = { Landep: 3, Wariga: 4, Kuningan: 5, Krulut: 6, Uye: 1, Wayang: 2 };

function rule(id, name, polarity, summary, goodFor, avoidFor, hard, sourceRef, pillar, primary = false) {
  return { id, name, polarity, summary, goodFor: new Set(goodFor), avoidFor: new Set(avoidFor), hard, sourceRef, pillar, primary };
}

// Daftar aturan yang berlaku pada satu hari. day = { pawukon, saka, rahinan }
export function rulesFor(day, applicants, pakem) {
  const p = day.pawukon, s = day.saka;
  const types = new Set(day.rahinan.map((r) => r.type));
  const out = [];
  const sapta = p.saptawara.i, panca = p.pancawara.name, wuku = p.wuku.name;
  const lunar = s.lunar, last = s.lastLunar;
  if (types.has('NYEPI')) out.push(rule('HARI_SUCI_NYEPI', 'Hari Suci Nyepi', 'ALA', 'Hari raya Catur Brata Penyepian (amati geni, karya, lelungan, lelanguan); mutlak pantangan untuk segala kegiatan dan upacara luar.', [], ALL, true, 'Lontar Sundarigama / PHDI', 'SASIH'));
  if (types.has('PENGERUPUKAN')) out.push(rule('HARI_PENGERUPUKAN', 'Tilem Kasanga (Pengerupukan)', 'CAMPURAN', 'Hari Tawur Kesanga menjelang Nyepi; diutamakan untuk Bhuta/Dewa Yadnya dan pantangan untuk pawiwahan, membangun, usaha, maupun upacara lainnya.', [DY], [P, MY, MB, UD, PT, PY], true, 'Lontar Sundarigama / PHDI', 'SASIH'));
  if (types.has('SIWARATRI')) out.push(rule('HARI_SIWARATRI', 'Hari Suci Siwaratri', 'CAMPURAN', 'Malam perenungan suci (brata mona, upawasa, jagra); utama untuk Dewa Yadnya, namun dihindari untuk pawiwahan dan kegiatan duniawi besar.', [DY], [P, MY, MB, UD], true, 'Lontar Siwaratrikalpa / PHDI', 'SASIH'));

  const apps = (applicants || []).filter((v) => v >= 0 && v < 210);
  if (apps.length) {
    if (apps.includes(p.index)) {
      out.push(rule('OTONAN_PEMOHON', 'Otonan Pemohon', 'AYU', 'Bertepatan dengan otonan pemohon; baik untuk otonan atau pebayuhan pribadi.', [MY], [], false, 'Pakem Otonan', 'PEMOHON', true));
      out.push(rule('KONFLIK_OTONAN_PEMOHON', 'Benturan Otonan Pemohon', 'ALA', 'Bertepatan dengan otonan pemohon; upacara besar seperti pawiwahan atau pitra yadnya umumnya dihindari.', [], [P, PY], true, 'Pakem Otonan', 'PEMOHON'));
    } else if (apps.every((a) => { const r = (p.urip + pawukonByIndex(a).urip) % 5; return r === 1 || r === 2; })) {
      out.push(rule('HARMONI_URIP_PEMOHON', 'Selaras Urip Pemohon (Sri/Dana)', 'AYU', 'Jumlah urip hari ini selaras dengan oton pemohon (hitungan Sri/Dana).', [P, MY, UD], [], false, 'Wariga Petemon Urip', 'PEMOHON'));
    }
  }
  if (anyL(lunar, AMERTA_DEWA[sapta])) out.push(rule('AMERTA_DEWA', 'Amerta Dewa', 'AYU', 'Baik untuk Panca Yadnya, khususnya Dewa Yadnya, Manusa Yadnya, serta membangun tempat suci atau rumah.', [DY, MY, P, MB], [], false, 'Lontar Wariga Dewasa', 'PENANGGAL', true));
  if (anyL(lunar, SUBACARA[sapta])) out.push(rule('SUBACARA', 'Subacara', 'AYU', 'Hari suci yang baik untuk memulai yadnya, menyusun rencana/awig-awig, melantik petugas, dan mulai belajar.', [DY, MY, PY, UD], [], false, 'Lontar Sundarigama', 'PENANGGAL', true));
  if (anyL(lunar, SEDANA_YOGA[sapta])) out.push(rule('SEDANA_YOGA', 'Sedana Yoga', 'AYU', 'Baik sekali untuk membuat alat berdagang, membuka usaha, atau memulai perniagaan agar murah rezeki.', [UD], [], false, 'Lontar Wariga Dewasa', 'PENANGGAL', true));
  if ((sapta === 5 && s.purnama) || ((wuku === 'Tolu' || wuku === 'Gumbreg') && anyL(lunar, (l) => pen(l) && [1, 5, 10].includes(l.n))))
    out.push(rule('AYU_DANA', 'Ayu Dana', 'AYU', 'Baik untuk berdana punia, melaksanakan yadnya, mengajukan permohonan, dan bercocok tanam.', [DY, MY, PT, UD], [], false, 'Lontar Wariga Dewasa', 'PENANGGAL', true));
  if (anyL(lunar, DEWA_NGELAYANG[sapta])) out.push(rule('DEWA_NGELAYANG', 'Dewa Ngelayang', 'AYU', 'Hari suci yang baik untuk membangun tempat suci atau rumah, melaksanakan Dewa Yadnya, serta upacara Pitra Yadnya.', [DY, MB, PY], [], false, 'Lontar Wariga Dewasa', 'PENANGGAL', true));
  if (anyL(lunar, AYU_NULUS[sapta])) out.push(rule('AYU_NULUS', 'Ayu Nulus', 'AYU', 'Hari baik agar segala usaha, karya, dan yadnya berjalan tulus dan lancar tanpa hambatan.', [UD, MY, DY], [], false, 'Lontar Wariga Dewasa', 'PENANGGAL', true));
  if (anyL(lunar, AYU_BADRA[sapta])) out.push(rule('AYU_BADRA', 'Ayu Badra', 'AYU', 'Baik untuk memulai usaha, perdagangan, pertanian, dan pembangunan agar membawa hasil yang subur.', [UD, PT, MB], [], false, 'Lontar Wariga Dewasa', 'PENANGGAL', true));
  if ((sapta === 0 && panca === 'Umanis') || (sapta === 1 && panca === 'Wage') || (sapta === 3 && panca === 'Pon') || (sapta === 6 && panca === 'Paing'))
    out.push(rule('CATUR_LABA', 'Catur Laba', 'AYU', 'Hari baik untuk memulai usaha, mencari rezeki, perjalanan, Manusa Yadnya, maupun Pitra Yadnya.', [MY, UD, PY], [], false, 'Lontar Wariga Gemet', 'WEWARAN', true));
  if (p.triwara === 'Pasah' && p.sadwara === 'Paniron')
    out.push(rule('KALA_UPA', 'Kala Upa', 'AYU', 'Sangat baik untuk mengambil, memulai, atau memelihara ternak dan aktivitas pertanian.', [PT], [], false, 'Lontar Wariga', 'WEWARAN', true));
  if (s.purnama) {
    out.push(rule('PURNAMA', 'Purnama', 'AYU', 'Hari suci purnama yang utama untuk Dewa Yadnya, pemujaan, dan Manusa Yadnya.', [DY, MY], [], false, 'Lontar Sundarigama', 'PENANGGAL', true));
    out.push(rule('SUKLA_PAKSA', 'Sukla Paksa (Purnama)', 'AYU', 'Puncak fase bulan terang yang baik untuk pertumbuhan, memulai usaha, pertanian, dan membangun.', [MB, UD, PT], [], false, 'Lontar Wariga Dewasa', 'PENANGGAL'));
  } else if (pen(last)) {
    const ayuP = !s.ngunaratri && PENANGGAL_AYU.has(last.n);
    if (ayuP) out.push(rule('PENANGGAL_AYU_PAWIWAHAN', `Penanggal ${last.n} (Ayu Pawiwahan)`, 'AYU', `Sukla Paksa Penanggal ${last.n} termasuk tujuh penanggal baik (1, 2, 3, 5, 7, 10, 13) untuk pawiwahan dan manusa yadnya.`, [P, MY], [], false, 'Lontar Wariga Dewasa', 'PENANGGAL', true));
    out.push(rule('SUKLA_PAKSA', 'Sukla Paksa (Penanggal)', 'AYU', 'Fase bulan terang yang baik untuk pertumbuhan, yadnya, memulai usaha, dan membangun.', ayuP ? [DY, MB, UD, PT] : [DY, MY, MB, UD, PT], [], false, 'Lontar Wariga Dewasa', 'PENANGGAL'));
  }
  const sasihName = SASIH[s.sasih];
  if (SASIH_AYU.has(s.sasih) && !s.mala)
    out.push(rule('SASIH_AYU_PAWIWAHAN', `Sasih ${sasihName}`, 'AYU', `Sasih ${sasihName} bermakna ${SASIH_MAKNA[s.sasih] || 'Sasih Ayu'}; tergolong Sasih Ayu untuk pawiwahan dan Manusa Yadnya.`, [P, MY], [], false, 'Lontar Penuntun Indik Padewasan', 'SASIH', true));
  if (WUKU_AYU.has(wuku))
    out.push(rule('WUKU_AYU_PAWIWAHAN', `Wuku ${wuku} (Ayu)`, 'AYU', `Wuku ${wuku} termasuk delapan Wuku Ayu (Landep, Ukir, Kulantir, Julungwangi, Merakih, Matal, Uye, Ugu) untuk pawiwahan.`, [P, MY], [], false, 'Lontar Wariga Dewasa', 'PAWUKON', true));
  if (SAPTA_AYU.has(p.saptawara.name))
    out.push(rule('SAPTAWARA_AYU_PAWIWAHAN', `Saptawara ${p.saptawara.name}`, 'AYU', `Hari ${p.saptawara.name} tergolong empat Saptawara Ayu (Soma, Buda, Wraspati, Sukra) untuk pawiwahan dan Manusa Yadnya.`, [P, MY], [], false, 'Lontar Wariga Dewasa', 'WEWARAN', true));
  const ejr = p.ekaJalaRsi;
  if (!ejr.ayu) out.push(rule('EKA_JALA_RSI_ALA', `Eka Jala Rsi: ${ejr.name}`, 'ALA', `Pengaruh Eka Jala Rsi ${ejr.name} bernilai kurang baik (ala) bagi kelancaran pawiwahan, Manusa Yadnya, dan usaha.`, [], [P, MY, UD], false, 'Lontar Wariga (Eka Jala Rsi)', 'WEWARAN'));
  else out.push(rule('EKA_JALA_RSI_AYU', `Eka Jala Rsi: ${ejr.name}`, 'AYU', `Pengaruh Eka Jala Rsi ${ejr.name} bernilai ayu untuk yadnya, usaha, dan kegiatan baik.`, [P, DY, MY, MB, UD, PT], [], false, 'Lontar Wariga (Eka Jala Rsi)', 'WEWARAN'));
  if (p.rakam === 'Sanggar Waringin' || p.rakam === 'Mantri Sinaroja')
    out.push(rule('RAKAM_AYU', `Rakam ${p.rakam}`, 'AYU', `Sifat hari ${p.rakam} membawa kesejukan, kemuliaan, dan kelancaran kegiatan.`, [P, DY, MY, MB, UD], [], false, 'Pokok-Pokok Wariga (Ardhana)', 'WEWARAN'));
  if (PANCASUDA_AYU.has(p.pancasuda))
    out.push(rule('PANCASUDA_AYU', `Pancasuda ${p.pancasuda}`, 'AYU', 'Pancasuda bernilai baik untuk rezeki, wibawa, usaha, dan kesejahteraan.', [P, MY, UD, PT, PY], [], false, 'Pokok-Pokok Wariga (Ardhana)', 'WEWARAN'));
  if (ASTA_AYU.has(p.astawara))
    out.push(rule('ASTAWARA_AYU', `Astawara ${p.astawara}`, 'AYU', `Astawara ${p.astawara} mendukung kesucian upacara, keharmonisan, dan pembangunan.`, [DY, MY, P, MB], [], false, 'Lontar Wariga', 'WEWARAN'));
  if (SANGA_AYU.has(p.sangawara))
    out.push(rule('SANGAWARA_AYU', `Sangawara ${p.sangawara}`, 'AYU', `Sangawara ${p.sangawara} mendukung kelancaran usaha, bangunan, dan karya.`, [MB, UD, PT, PY], [], false, 'Lontar Wariga', 'WEWARAN'));
  if (DASA_AYU.has(p.dasawara))
    out.push(rule('DASAWARA_AYU', `Dasawara ${p.dasawara}`, 'AYU', `Dasawara ${p.dasawara} bermakna mulia dan penuh kebaikan bagi pelaksanaan yadnya.`, [DY, MY, P, UD, PY], [], false, 'Lontar Wariga', 'WEWARAN'));
  const pr = s.pratiti.name;
  const PRAT = {
    Tresna: ['PRATITI_AYU', 'AYU', 'mendukung pawiwahan dan Manusa Yadnya.', [P, MY], []],
    Bhawa: ['PRATITI_AYU', 'AYU', 'mendukung pertumbuhan usaha dan pertanian.', [UD, PT], []],
    Jati: ['PRATITI_AYU', 'AYU', 'baik untuk memulai pembangunan, usaha, dan upacara.', [MB, UD, MY], []],
    Jaramarana: ['PRATITI_ALA', 'ALA', 'kurang baik untuk pawiwahan, membangun rumah, dan usaha.', [], [P, MB, UD]],
    Awidya: ['PRATITI_ALA', 'ALA', 'perlu kehati-hatian untuk pawiwahan dan keputusan usaha.', [], [P, UD]],
    Saskara: ['PRATITI_AYU', 'AYU', 'mendukung pelaksanaan yadnya dan penyucian.', [DY, MY, PY], []],
  }[pr];
  if (PRAT) out.push(rule(PRAT[0], `Pratiti ${pr}`, PRAT[1], `Pratiti ${pr} (${s.pratiti.desc}); ${PRAT[2]}`, PRAT[3], PRAT[4], false, 'Lontar Wariga (Pratiti)', 'PENANGGAL'));
  if (s.mala) out.push(rule('MALA_SASIH', 'Mala / Nampih Sasih', 'ALA', 'Bulan sisipan (Nampih Sasih); pantangan keras menggelar Panca Yadnya besar dan pawiwahan.', [], [P, DY, MY, PY], true, 'Keputusan PHDI / Wariga', 'SASIH'));
  const ketat = pakem === 'KETAT';
  if (p.index >= (ketat ? 66 : 73) && p.index <= 108)
    out.push(rule('UNCAL_BALUNG', 'Uncal Balung', 'ALA', ketat ? 'Rentang 43 hari (Buda Pon Sungsang hingga Buda Kliwon Pahang, Pakem Ketat); dihindari untuk pawiwahan dan karya besar.' : 'Rentang 36 hari (Buda Kliwon Dungulan hingga Buda Kliwon Pahang); dihindari untuk pawiwahan dan karya besar.', [], [P, MY, MB, PY], true, 'Lontar Wariga Gemet', 'PAWUKON'));
  else if (!ketat && p.index >= 66 && p.index < 73)
    out.push(rule('MENJELANG_UNCAL_BALUNG', 'Menjelang Uncal Balung', 'ALA', 'Rentang 7 hari jelang Galungan (Buda Pon Sungsang–Anggara Dungulan); sebagian pakem memasukkannya ke Uncal Balung 43 hari.', [], [P, MY, MB, PY], false, 'Lontar Wariga Gemet', 'PAWUKON'));
  if (RANGDA_TIGA.has(wuku)) out.push(rule('RANGDA_TIGA', `Rangda Tiga (${wuku})`, 'ALA', `Wuku ${wuku} termasuk Rangda Tiga; pantangan keras untuk upacara pawiwahan.`, [], [P], true, 'Lontar Wariga Dewasa', 'PAWUKON'));
  if (WAS_PENGANTEN.has(wuku)) out.push(rule('WAS_PENGANTEN', `Was Penganten (${wuku})`, 'CAMPURAN', 'Wuku memiliki dua hari Was (puncak pada Redite dan Saniscara); secara konservatif pantang untuk pawiwahan, namun baik untuk membuat pagar, tembok, atau fondasi.', [MB], [P], true, 'Lontar Wariga Dewasa', 'PAWUKON'));
  if (wuku === 'Wayang') out.push(rule('WUKU_WAYANG', 'Wuku Wayang (Cemer)', 'ALA', 'Wuku Wayang bersifat cemer/pingit dan merupakan pantangan keras untuk menggelar pawiwahan maupun manusa yadnya besar.', [], [P, MY], true, 'Lontar Wariga Dewasa', 'PAWUKON'));
  if ((sapta === 5 && panca === 'Kliwon') || (sapta === 6 && panca === 'Umanis') || (sapta === 0 && panca === 'Paing'))
    out.push(rule('KALA_GOTONGAN', 'Kala Gotongan', 'CAMPURAN', 'Tiga hari berturut-turut berurip 14; baik untuk usaha perkumpulan, namun pantang untuk ngaben atau mengubur jenazah.', [UD], [PY], true, 'Lontar Wariga Gemet', 'WEWARAN'));
  const ing = p.ingkel.name;
  if (ing === 'Wong') out.push(rule('INGKEL_WONG', 'Ingkel Wong', 'ALA', p.ingkel.desc, [], [P, MY], true, 'Lontar Wariga', 'PAWUKON'));
  else if (ing === 'Sato' || ing === 'Mina' || ing === 'Manuk') out.push(rule(`INGKEL_${ing.toUpperCase()}`, `Ingkel ${ing}`, 'ALA', p.ingkel.desc, [], [PT], false, 'Lontar Wariga', 'PAWUKON'));
  else out.push(rule(`INGKEL_${ing.toUpperCase()}`, `Ingkel ${ing}`, 'ALA', p.ingkel.desc, [], [MB, PT], false, 'Lontar Wariga', 'PAWUKON'));
  if (p.rakam === 'Nuju Pati') out.push(rule('RAKAM_NUJU_PATI', 'Rakam Nuju Pati', 'ALA', 'Pantangan untuk pekerjaan penting, pawiwahan, membangun rumah, maupun membuka usaha.', [], [P, MY, MB, UD], true, 'Pokok-Pokok Wariga (Ardhana)', 'WEWARAN'));
  if (s.sasih === 0 || s.sasih === 1) out.push(rule('SASIH_KASA_KARO', `Sasih ${sasihName}`, 'ALA', `Sasih ${sasihName} tergolong sasih kawon untuk pawiwahan; tidak dapat dikalahkan oleh pilar lebih rendah menurut kaidah Alahing Dewasa.`, [], [P], false, 'Lontar Penuntun Indik Padewasan', 'SASIH'));
  else if (s.sasih === 5 || s.sasih === 7) out.push(rule('SASIH_KANEM_KAULU', `Sasih ${sasihName}`, 'ALA', `Sasih ${sasihName} tergolong kurang baik untuk pawiwahan; tidak dapat dikalahkan oleh pilar lebih rendah menurut Alahing Dewasa.`, [], [P], false, 'Lontar Penuntun Indik Padewasan', 'SASIH'));
  else if (s.sasih === 8) out.push(rule('SASIH_KASANGA', 'Sasih Kasanga', 'ALA', 'Sasih penyucian menuju Nyepi; pantangan keras untuk pawiwahan atau membangun rumah.', [], [P, MB], true, 'Lontar Penuntun Indik Padewasan', 'SASIH'));
  else if (s.sasih === 10 || s.sasih === 11) out.push(rule('MALANING_SASIH', `Malaning Sasih (${sasihName})`, 'ALA', `Sasih ${sasihName} tergolong Malaning Sasih / sasih sebel; pantangan keras untuk pawiwahan dan upacara Manusa Yadnya besar.`, [], [P, MY], true, 'Lontar Penuntun Indik Padewasan', 'SASIH'));
  if (s.ngunaratri) out.push(rule('NGUNARATRI', 'Ngunaratri', 'ALA', 'Hari pemadatan tithi lunar; kurang disarankan untuk pawiwahan atau Manusa Yadnya besar.', [], [P, MY], false, 'Lontar Pengalantaka', 'PENANGGAL'));
  if (s.tilem) out.push(rule('TILEM', 'Tilem', 'CAMPURAN', 'Bulan mati yang baik untuk Pitra Yadnya dan penyucian, namun pantangan keras untuk upacara pawiwahan.', [PY], [P], true, 'Lontar Sundarigama', 'PENANGGAL'));
  else if (!pen(last)) out.push(rule('KRSNA_PAKSA', 'Krsna Paksa (Pangelong)', 'CAMPURAN', 'Fase bulan susut; baik untuk Pitra Yadnya, namun dihindari untuk pawiwahan.', [PY], [P], false, 'Lontar Wariga Dewasa', 'PENANGGAL'));
  if (CARIK_WALANGATI.has(wuku)) out.push(rule('CARIK_WALANGATI', 'Carik Walangati', 'ALA', 'Wuku berunsur Carik Walangati; kurang baik untuk pawiwahan, membangun rumah, dan pitra yadnya.', [], [P, MB, PY], false, 'Lontar Tikeh Dewasa', 'PAWUKON'));
  if (SALAH_WADI.has(wuku)) out.push(rule('SALAH_WADI', 'Salah Wadi', 'ALA', 'Wuku Salah Wadi; perlu dihindari atau dikonsultasikan untuk Manusa Yadnya dan Pitra Yadnya.', [], [P, MY, PY], false, 'Lontar Wariga Gemet', 'PAWUKON'));
  if (sapta === 1 && SAMPAR_WANGKE.has(wuku)) out.push(rule('SAMPAR_WANGKE', 'Sampar Wangke', 'ALA', 'Hari pantangan untuk memulai usaha penting serta pawiwahan karena bermakna kurang membawa keberuntungan.', [], [P, UD], false, 'Lontar Wariga', 'PAWUKON'));
  if (lunar.some((l) => l.n === 6 || l.n === 8 || l.n === 14)) out.push(rule('PANCA_PRAWANI', 'Panca Prawani', 'ALA', 'Penanggal/Pangelong ke-6, 8, atau 14; dihindari untuk memulai upacara yadnya utama.', [], [P, DY, MY], false, 'Lontar Wariga Dewasa', 'PENANGGAL'));
  if (lunar.some((l) => (pen(l) && [2, 4, 8, 11].includes(l.n)) || (!pen(l) && [3, 4, 9, 13].includes(l.n))))
    out.push(rule('GENI_RAWANA', 'Geni Rawana', 'CAMPURAN', 'Baik untuk usaha yang memakai api/pande, namun tidak baik mengatapi rumah, melaspas, atau menanam.', [UD], [MB, PT], false, 'Lontar Wariga Dewasa', 'PENANGGAL'));
  if (p.lintang === 'Kala Sungsang') out.push(rule('KALA_SUNGSANG', 'Kala Sungsang', 'ALA', 'Pengaruh Lintang Kala Sungsang bernuansa berlawanan; kurang baik untuk pawiwahan dan mendirikan bangunan utama.', [], [P, MB], false, 'Lontar Wariga', 'WEWARAN'));
  if (['Sinta', 'Landep', 'Sungsang'].includes(wuku) && lunar.some((l) => !pen(l) && [1, 5, 10].includes(l.n)))
    out.push(rule('BANYU_URUG', 'Banyu Urug', 'CAMPURAN', 'Baik untuk membuat bendungan, kolam, atau saluran air, namun kurang baik untuk menggali sumur.', [PT], [MB], false, 'Lontar Wariga Dewasa', 'PAWUKON'));
  if (p.triwara === 'Kajeng' && panca === 'Kliwon') out.push(rule('KAJENG_KLIWON', 'Kajeng Kliwon', 'CAMPURAN', 'Baik untuk persembahyangan Dewa Yadnya / Bhuta Yadnya, namun kurang baik untuk pawiwahan atau membangun rumah.', [DY], [P, MB], false, 'Lontar Sundarigama', 'WEWARAN'));
  if (TALI_WANGKE[wuku] === sapta) out.push(rule('TALI_WANGKE', 'Tali Wangke', 'CAMPURAN', 'Baik untuk memasang pengikat benda mati, pagar, atau atap, namun tidak baik untuk mengikat hewan ternak.', [MB], [PT], false, 'Lontar Wariga', 'PAWUKON'));
  if (LEBUR_AWU[sapta] === p.astawara) out.push(rule('LEBUR_AWU', 'Lebur Awu', 'CAMPURAN', 'Baik untuk membuat irigasi, bendungan, atau mengolah lahan pertanian, namun tidak baik untuk pawiwahan, membangun/melaspas rumah, dan memulai usaha.', [PT], [P, MB, UD], false, 'Lontar Wariga Dewasa', 'WEWARAN'));
  if (p.rakam === 'Kala Tinantang') out.push(rule('RAKAM_KALA_TINANTANG', 'Rakam Kala Tinantang', 'ALA', 'Hari bernuansa keras; kurang serasi untuk pawiwahan atau negosiasi usaha.', [], [P, UD], false, 'Pokok-Pokok Wariga (Ardhana)', 'WEWARAN'));
  if (PANCASUDA_ALA.has(p.pancasuda)) out.push(rule('PANCASUDA_ALA', `Pancasuda ${p.pancasuda}`, 'ALA', 'Pancasuda kurang mendukung untuk keteguhan usaha, membangun, maupun pawiwahan.', [], [P, UD, MB], false, 'Pokok-Pokok Wariga (Ardhana)', 'WEWARAN'));
  if (ASTA_ALA.has(p.astawara)) out.push(rule('ASTAWARA_ALA', `Astawara ${p.astawara}`, 'ALA', `Astawara ${p.astawara} kurang serasi untuk upacara utama dan pawiwahan.`, [], [P, DY, MY], false, 'Lontar Wariga', 'WEWARAN'));
  if (DASA_ALA.has(p.dasawara)) out.push(rule('DASAWARA_ALA', `Dasawara ${p.dasawara}`, 'ALA', `Dasawara ${p.dasawara} membawa kehati-hatian pada pawiwahan, Manusa Yadnya, dan usaha.`, [], [P, MY, UD], false, 'Lontar Wariga', 'WEWARAN'));
  if (SANGA_ALA.has(p.sangawara)) out.push(rule('SANGAWARA_ALA', `Sangawara ${p.sangawara}`, 'ALA', `Sangawara ${p.sangawara} kurang baik untuk memulai bangunan dan usaha dagang.`, [], [MB, UD], false, 'Lontar Wariga', 'WEWARAN'));
  const rk = (r) => (r.polarity === 'ALA' && r.hard ? 0 : r.polarity === 'CAMPURAN' && r.hard ? 1 : r.primary ? 2 : r.polarity === 'AYU' ? 3 : r.polarity === 'CAMPURAN' ? 4 : 5);
  return stableSort(out, (a, b) => rk(a) - rk(b));
}

function stableSort(arr, cmp) {
  return arr.map((v, i) => [v, i]).sort((a, b) => cmp(a[0], b[0]) || a[1] - b[1]).map((x) => x[0]);
}
const pr = (r) => PILLAR[r.pillar].rank;
const names = (l) => l.map((r) => r.name).join(', ');

export function evaluate(day, category, applicants = [], pakem = 'STANDAR') {
  const rules = rulesFor(day, applicants, pakem);
  const ayu = stableSort(rules.filter((r) => r.goodFor.has(category)), (a, b) => pr(a) - pr(b) || (a.primary ? 0 : 1) - (b.primary ? 0 : 1));
  const ala = stableSort(rules.filter((r) => r.avoidFor.has(category)), (a, b) => (a.hard ? 0 : 1) - (b.hard ? 0 : 1) || pr(a) - pr(b));
  const other = rules.filter((r) => !r.goodFor.has(category) && !r.avoidFor.has(category));
  const s = day.saka, p = day.pawukon;
  const pillars = ['SASIH', 'PENANGGAL', 'PAWUKON', 'WEWARAN'].map((pl) => {
    const a = ayu.filter((r) => r.pillar === pl);
    const minor = ala.filter((r) => r.pillar === pl && !r.hard);
    const hard = ala.filter((r) => r.pillar === pl && r.hard);
    let state, highlight;
    if (hard.length) { state = 'HARD_BLOCK'; highlight = names(hard); }
    else if (a.length && minor.length) { state = 'CAMPURAN'; highlight = `${a[0].name}; catatan: ${minor[0].name}`; }
    else if (minor.length) { state = 'ALA'; highlight = names(minor.slice(0, 2)); }
    else if (a.length) { state = 'AYU'; highlight = names(a.slice(0, 2)); }
    else {
      state = 'NETRAL';
      highlight = pl === 'SASIH' ? `Sasih ${s.sasihLabel} (netral)` : pl === 'PENANGGAL' ? `${s.lunarText} (netral)`
        : pl === 'PAWUKON' ? `Wuku ${p.wuku.name} (netral)` : `${p.saptawara.name} ${p.pancawara.name}`;
    }
    return { pillar: pl, state, ayuCount: a.length, minorAlaCount: minor.length, hardBlockCount: hard.length, highlight };
  });
  const ayuPillars = pillars.filter((x) => x.state === 'AYU').length;
  const top3AyuCount = pillars.filter((x) => PILLAR[x.pillar].rank <= 3 && x.state === 'AYU').length;
  const top3Ayu = pillars.slice(0, 3).every((x) => x.state === 'AYU');
  const penPrimary = ayu.some((r) => r.pillar === 'PENANGGAL' && r.primary);
  const wewPrimary = ayu.some((r) => r.pillar === 'WEWARAN' && r.primary);
  const ayuCore = ayu.filter((r) => r.pillar !== 'PEMOHON');
  const hasPrimary = ayuCore.some((r) => r.primary);
  const hard = ala.filter((r) => r.hard), minor = ala.filter((r) => !r.hard);
  const minorPen = minor.filter((r) => r.pillar === 'PENANGGAL'), minorWew = minor.filter((r) => r.pillar === 'WEWARAN');
  const minAyuRank = ayuCore.length ? Math.min(...ayuCore.map(pr)) : Infinity;
  const minAlaRank = minor.length ? Math.min(...minor.map(pr)) : Infinity;
  const ketatPangelong = pakem === 'KETAT' && category === P && minor.some((r) => r.id === 'KRSNA_PAKSA');
  const alahTop3 = top3Ayu && penPrimary && minor.length > 0 && minor.every((r) => r.pillar === 'WEWARAN');
  const sasihAyu = pillars[0].state === 'AYU', wukuAyu = pillars[2].state === 'AYU';
  const pangelongHeld = pakem === 'STANDAR' && sasihAyu && wukuAyu && wewPrimary && minorPen.length > 0
    && minorPen.every((r) => r.id === 'KRSNA_PAKSA') && minorWew.length >= 1 && minorWew.length < 3 && minor.length === minorPen.length + minorWew.length;
  let lowerDefeated = pangelongHeld;
  if (!pangelongHeld && !ketatPangelong && hasPrimary && !minor.some((r) => r.pillar === 'SASIH')) {
    if (minor.length === 1 && minAyuRank < minAlaRank) lowerDefeated = true;
    else if (minor.length === 2 && minor.every((r) => r.pillar === 'WEWARAN') && top3AyuCount >= 2) lowerDefeated = true;
  }
  let rating;
  if (hard.length) rating = 'HINDARI';
  else if ((ala.length === 0 && hasPrimary && ayuPillars >= 2) || alahTop3) rating = 'SANGAT_BAIK';
  else if ((ala.length === 0 && ayuCore.length > 0) || lowerDefeated) rating = 'BAIK';
  else if (minor.length >= 3 && !hasPrimary) rating = 'HINDARI';
  else rating = 'KURANG_BAIK';

  let note;
  if (hard.length) note = `Pantangan keras aktif di lapis ${PILLAR[hard[0].pillar].label} (${hard[0].name}); tidak dapat dikalahkan oleh pilar yang lebih rendah menurut Alahing Dewasa.`;
  else if (ketatPangelong) note = 'Pakem Ketat aktif: Pawiwahan mensyaratkan Sukla Paksa (Penanggal), sehingga fase Krsna Paksa (Pangelong) tidak dinaikkan ke tingkat Madya.';
  else if (alahTop3) note = `Alahing Dewasa: ketiga pilar atas (Sasih, Penanggal, Wuku) selaras ayu sehingga catatan ringan di lapis Wewaran (${names(minor)}) kalah (alah) dan tetap mencapai Tingkat Utama.`;
  else if (pangelongHeld) {
    const sa = ayuCore.find((r) => r.pillar === 'SASIH'), wu = ayuCore.find((r) => r.pillar === 'PAWUKON');
    note = `Alahing Dewasa: Pangelong tertahan oleh ${sa.name}, dan catatan ringan Wewaran (${names(minorWew)}) tertahan oleh ${wu.name} — layak di tingkat Madya (sempurnakan dengan Dauh Ayu).`;
  } else if (lowerDefeated) {
    const best = ayuCore.reduce((a, b) => (pr(b) < pr(a) ? b : a));
    note = `Alahing Dewasa: catatan ala di lapis ${PILLAR[minor[0].pillar].label} (${names(minor)}) dikalahkan oleh ayu di lapis ${PILLAR[best.pillar].label} (${best.name}), sehingga layak pada tingkat Madya.`;
  } else if (minor.length) {
    if (minor[0].pillar === 'SASIH') note = `Ala pada lapis ${PILLAR.SASIH.label} (${minor[0].name}) menempati puncak hirarki Sasih dan tidak terkalahkan oleh Penanggal/Wuku/Wewaran (Penanggal-Pangelong alah dening Sasih).`;
    else note = `Terdapat ${minor.length} catatan ala tanpa kemenangan Alahing Dewasa penuh; hari berada di tingkat ${RATING[rating].label}.`;
  } else if (rating === 'SANGAT_BAIK') note = `${ayuPillars}/4 pilar kalender Wapatangsada selaras dengan ayu pokok dan bersih dari catatan ala (Tingkat Utama).`;
  else if (rating === 'BAIK') note = `Bebas pantangan keras dengan dukungan ${ayuPillars}/4 pilar kalender pada tingkat Madya.`;
  else note = 'Belum ada penopang ayu kalender yang cukup kuat untuk kategori ini (Tingkat Nista).';

  return { category, rating, ayu, ala, other, pillars, note, pakem };
}

// Petemon urip (dua orang / weton)
export function petemonUrip(uripA, uripB) {
  const r = (uripA + uripB) % 5;
  if (r === 1) return { remainder: 1, term: 'Sri', favorable: true, summary: 'Sangat selaras' };
  if (r === 2) return { remainder: 2, term: 'Dana', favorable: true, summary: 'Selaras' };
  if (r === 3) return { remainder: 3, term: 'Laba', favorable: true, summary: 'Baik untuk usaha & karya' };
  if (r === 4) return { remainder: 4, term: 'Tiwas', favorable: false, summary: 'Kurang selaras' };
  return { remainder: r, term: 'Pati', favorable: false, summary: 'Kurang disarankan untuk karya besar' };
}

// Dauh Ayu (waktu baik) per Saptawara, dalam WITA.
export const DAUH_AYU = [
  [['Pagi', '07.00–07.54 WITA'], ['Siang', '10.18–12.42 WITA']],
  [['Pagi', '07.54–10.18 WITA']],
  [['Pagi', '10.00–11.30 WITA'], ['Siang', '13.00–15.06 WITA']],
  [['Pagi', '07.54–08.30 WITA'], ['Siang', '11.30–12.42 WITA']],
  [['Pagi', '05.30–07.54 WITA'], ['Siang', '12.42–14.30 WITA']],
  [['Pagi', '08.30–10.18 WITA'], ['Sore', '16.00–17.30 WITA']],
  [['Siang', '11.30–12.42 WITA']],
].map((l) => l.map(([period, range]) => ({ period, range })));

// Ringkasan penjelasan (badge, judul, alasan, catatan AI) untuk hasil evaluate().
// applicants: [{ name, otonIndex }]
export function explain(ev, day, applicants = []) {
  const p = day.pawukon;
  const appInfo = applicants.map((a) => {
    const u = pawukonByIndex(a.otonIndex).urip;
    const pet = petemonUrip(u, p.urip);
    const same = a.otonIndex === p.index;
    return { name: a.name, pet, harmony: pet.remainder === 1 ? 'Sri' : pet.remainder === 2 ? 'Dana' : null, same };
  });
  const conflict = ev.ala.some((r) => r.id === 'KONFLIK_OTONAN_PEMOHON') && appInfo.some((a) => a.same);
  const harmonious = appInfo.filter((a) => a.harmony);
  const needsThought = appInfo.filter((a) => !a.same && !a.pet.favorable);
  const otonanHit = ev.ayu.some((r) => r.id === 'OTONAN_PEMOHON');
  const selaras = harmonious.length > 0 || otonanHit;
  const hard = ev.ala.filter((r) => r.hard);
  let badge, verdict;
  switch (ev.rating) {
    case 'SANGAT_BAIK':
      if (applicants.length >= 2 && selaras) [badge, verdict] = ['Utama • Pasangan', 'Tingkat Utama • Pasangan'];
      else if (applicants.length === 1 && selaras) [badge, verdict] = ['Utama • Selaras', 'Tingkat Utama • Pemohon'];
      else [badge, verdict] = ['Utama', 'Tingkat Utama'];
      break;
    case 'BAIK':
      if (applicants.length && selaras) [badge, verdict] = ['Madya • Selaras', applicants.length >= 2 ? 'Tingkat Madya • Pasangan' : 'Tingkat Madya • Pemohon'];
      else [badge, verdict] = ['Madya', 'Tingkat Madya'];
      break;
    case 'KURANG_BAIK': [badge, verdict] = ['Nista', 'Tingkat Nista • Perlu Pertimbangan']; break;
    default: [badge, verdict] = ['Hindari', hard.length ? 'Hindari • Pantangan Keras' : 'Hindari'];
  }
  const core = ev.ayu.filter((r) => r.id !== 'HARMONI_URIP_PEMOHON' && r.id !== 'OTONAN_PEMOHON');
  let topAyu = names(core.slice(0, 3));
  if (!topAyu) topAyu = names(ev.ayu.slice(0, 2));
  const join = (l) => l.map((a) => a.name).join(' & ');
  let applicantLine = '';
  if (applicants.length) {
    if (conflict) { const c = join(appInfo.filter((a) => a.same)); applicantLine = c ? `Benturan otonan pemohon terdeteksi (${c}).` : 'Benturan otonan pemohon terdeteksi.'; }
    else if (harmonious.length) applicantLine = `Selaras Petemon Urip (${harmonious.map((a) => `${a.name}: ${a.harmony}`).join(' & ')}).`;
    else if (otonanHit) applicantLine = `Bertepatan dengan otonan ${join(appInfo)}.`;
    else if (needsThought.length) applicantLine = `Weton pemohon perlu pertimbangan (${needsThought.map((a) => `${a.name}: ${a.pet.term}`).join(' & ')}).`;
    else applicantLine = 'Bebas benturan otonan pemohon.';
  }
  const pl = ev.pillars;
  const held = pl[0].state === 'AYU' && pl[2].state === 'AYU' && ev.ala.some((r) => r.id === 'KRSNA_PAKSA');
  const wewCount = ev.ala.filter((r) => r.pillar === 'WEWARAN').length;
  const ayuPillars = pl.filter((x) => x.state === 'AYU').length;
  const alaNames = names(ev.ala);
  let reason, aiNote;
  if (ev.rating === 'SANGAT_BAIK') {
    reason = ev.ala.length ? `Sasih, Penanggal & Wuku ayu; catatan ringan Wewaran (${alaNames}) kalah oleh Alahing Dewasa.` : `Bersih dari pantangan; ${ayuPillars}/4 pilar kalender selaras (${topAyu || 'Ayuning Dewasa'}).`;
    aiNote = ev.ala.length ? 'Sangat Disarankan AI (Utama): 3 pilar atas (Sasih, Penanggal, Wuku) utuh ayu tanpa pantangan keras, sehingga catatan ringan Wewaran kalah menurut Alahing Dewasa.' : `Sangat Disarankan AI (Utama): bersih dari seluruh pantangan dan didukung ${ayuPillars}/4 pilar Wapatangsada beserta faktor ayu pokok.`;
  } else if (ev.rating === 'BAIK') {
    if (held) {
      reason = `Sasih & Wuku ayu menahan Pangelong${wewCount > 0 ? ` + ${wewCount} catatan Wewaran` : ''} (Alahing Dewasa).`;
      aiNote = 'Disarankan AI (Madya): bebas pantangan keras; kekuatan Sasih & Wuku ayu menahan Pangelong serta catatan ringan Wewaran menurut Alahing Dewasa. Sempurnakan dengan Dauh Ayu dan otonan pemohon.';
    } else if (ev.ala.length) {
      reason = `Bebas pantangan keras; ${ev.ala.length} catatan ringan (${alaNames}) kalah oleh pilar lebih tinggi (Alahing Dewasa).`;
      aiNote = `Disarankan AI (Madya): bebas pantangan keras; ${ev.ala.length} catatan ringan (${alaNames}) kalah oleh pilar kalender lebih tinggi (Alahing Dewasa).`;
    } else {
      reason = `Bebas pantangan dengan dukungan ${ayuPillars}/4 pilar kalender (${topAyu || 'Ayuning Dewasa'}).`;
      aiNote = 'Disarankan AI (Madya): bebas pantangan, namun dukungan pilar kalender atau faktor ayu pokoknya belum selengkap tingkat Utama.';
    }
  } else if (ev.rating === 'KURANG_BAIK') {
    reason = ev.ala.length ? `Perlu pertimbangan karena ${alaNames} belum terkalahkan pilar lebih tinggi.` : 'Dukungan pilar kalender Wariga masih terbatas.';
    aiNote = ev.pakem === 'KETAT' && ev.category === P && ev.ala.some((r) => r.id === 'KRSNA_PAKSA')
      ? 'Tidak diberi label Disarankan AI karena Pakem Ketat aktif (Pawiwahan khusus Sukla Paksa). Ubah ke Pakem Standar di Pengaturan → Kalender & Wariga bila ingin memakai kelonggaran Alahing Dewasa.'
      : 'Tidak diberi label Disarankan AI karena catatan ala belum tertahan pilar lebih tinggi atau dukungan pilar masih terbatas. Pilih alternatif Madya/Utama bila memungkinkan.';
  } else {
    reason = hard.length ? `Terdapat pantangan keras: ${names(hard)}.` : ev.ala.length ? `Banyak catatan ala tanpa penopang ayu pokok (${ev.ala[0].name}).` : 'Dukungan Wariga belum memadai untuk keperluan ini.';
    aiNote = `Tidak disarankan karena terdapat pantangan keras${hard.length ? ` (${names(hard)})` : ''} yang tidak dapat ditutup oleh pilar baik lainnya.`;
  }
  const summary = [applicantLine, reason].filter((x) => x).join(' ');
  return { badge, verdict, aiTag: RATING[ev.rating].tag, aiNote, summary, applicants: appInfo, dauhAyu: DAUH_AYU[p.saptawara.i] };
}
