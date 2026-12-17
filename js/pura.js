// Direktori pura & aturan piodalan (data aplikasi asli).
import { pawukonIndex, toEpochDay, fromEpochDay, sakaOf } from './engine.js';

export const PURA_FILTERS = ['Semua', 'Bali', 'Nusantara', 'Sad Kahyangan', 'Kahyangan Jagat', 'Dang Kahyangan', 'Pura Daerah'];
export const PURA = [
 {
  "slug": "besakih",
  "name": "Pura Agung Besakih",
  "location": "Rendang, Karangasem",
  "regency": "Karangasem",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PURNAMA",
   "sasih": 9,
   "includeMala": false
  },
  "notes": "Karya Ida Bhatara Turun Kabeh pada Purnama Sasih Kadasa."
 },
 {
  "slug": "ulun_danu_batur",
  "name": "Pura Ulun Danu Batur",
  "location": "Kintamani, Bangli",
  "regency": "Bangli",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PURNAMA",
   "sasih": 9,
   "includeMala": false
  },
  "notes": "Karya Ngusaba Kadasa pada Purnama Sasih Kadasa."
 },
 {
  "slug": "tirta_empul",
  "name": "Pura Tirta Empul",
  "location": "Tampaksiring, Gianyar",
  "regency": "Gianyar",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PURNAMA",
   "sasih": 3,
   "includeMala": false
  },
  "notes": "Pujawali jatuh pada Purnama Sasih Kapat."
 },
 {
  "slug": "pulaki",
  "name": "Pura Agung Pulaki",
  "location": "Gerokgak, Buleleng",
  "regency": "Buleleng",
  "category": "Dang Kahyangan",
  "rule": {
   "type": "PURNAMA",
   "sasih": 3,
   "includeMala": false
  },
  "notes": "Pujawali pada Purnama Sasih Kapat."
 },
 {
  "slug": "uluwatu",
  "name": "Pura Luhur Uluwatu",
  "location": "Kuta Selatan, Badung",
  "regency": "Badung",
  "category": "Sad Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 13,
   "sapta": 2
  },
  "notes": "Piodalan setiap 210 hari pada Anggara Kliwon Medangsia."
 },
 {
  "slug": "goa_lawah",
  "name": "Pura Goa Lawah",
  "location": "Dawan, Klungkung",
  "regency": "Klungkung",
  "category": "Sad Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 13,
   "sapta": 2
  },
  "notes": "Piodalan setiap 210 hari pada Anggara Kasih Medangsia."
 },
 {
  "slug": "taman_ayun",
  "name": "Pura Taman Ayun",
  "location": "Mengwi, Badung",
  "regency": "Badung",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PAWUKON",
   "wuku": 13,
   "sapta": 2
  },
  "notes": "Piodalan pada Anggara Kliwon Medangsia."
 },
 {
  "slug": "andakasa",
  "name": "Pura Andakasa",
  "location": "Manggis, Karangasem",
  "regency": "Karangasem",
  "category": "Sad Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 13,
   "sapta": 2
  },
  "notes": "Piodalan pada Anggara Kliwon Medangsia."
 },
 {
  "slug": "lempuyang",
  "name": "Pura Penataran Agung Lempuyang",
  "location": "Abang, Karangasem",
  "regency": "Karangasem",
  "category": "Sad Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 10,
   "sapta": 4
  },
  "notes": "Piodalan setiap 210 hari pada Wraspati Umanis Dungulan (Umanis Galungan)."
 },
 {
  "slug": "batukaru",
  "name": "Pura Luhur Batukaru",
  "location": "Penebel, Tabanan",
  "regency": "Tabanan",
  "category": "Sad Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 10,
   "sapta": 4
  },
  "notes": "Piodalan pada Wraspati Umanis Dungulan (Umanis Galungan)."
 },
 {
  "slug": "tanah_lot",
  "name": "Pura Luhur Tanah Lot",
  "location": "Kediri, Tabanan",
  "regency": "Tabanan",
  "category": "Dang Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 12,
   "sapta": 3
  },
  "notes": "Piodalan setiap 210 hari pada Buda Wage Langkir (Buda Cemeng Langkir)."
 },
 {
  "slug": "ulun_danu_beratan",
  "name": "Pura Ulun Danu Beratan",
  "location": "Baturiti, Tabanan",
  "regency": "Tabanan",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PAWUKON",
   "wuku": 8,
   "sapta": 2
  },
  "notes": "Piodalan setiap 210 hari pada Anggara Kliwon Julungwangi."
 },
 {
  "slug": "sakenan",
  "name": "Pura Dalem Sakenan",
  "location": "Serangan, Denpasar",
  "regency": "Denpasar",
  "category": "Dang Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 11,
   "sapta": 6
  },
  "notes": "Piodalan jatuh bertepatan dengan Hari Raya Kuningan (Saniscara Kliwon Kuningan)."
 },
 {
  "slug": "silayukti",
  "name": "Pura Silayukti",
  "location": "Manggis, Karangasem",
  "regency": "Karangasem",
  "category": "Dang Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 15,
   "sapta": 3
  },
  "notes": "Piodalan pada Buda Kliwon Pahang (Pegat Uwakan)."
 },
 {
  "slug": "kehen",
  "name": "Pura Kehen",
  "location": "Bangli, Bangli",
  "regency": "Bangli",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PAWUKON",
   "wuku": 0,
   "sapta": 3
  },
  "notes": "Piodalan utama jatuh pada Buda Kliwon Sinta (Hari Raya Pagerwesi)."
 },
 {
  "slug": "ponjok_batu",
  "name": "Pura Ponjok Batu",
  "location": "Tejakula, Buleleng",
  "regency": "Buleleng",
  "category": "Dang Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 3,
   "sapta": 2
  },
  "notes": "Pujawali setiap 210 hari pada Anggara Kliwon Kulantir (Anggara Kasih Kulantir)."
 },
 {
  "slug": "rambut_siwi",
  "name": "Pura Luhur Rambut Siwi",
  "location": "Mendoyo, Jembrana",
  "regency": "Jembrana",
  "category": "Dang Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 23,
   "sapta": 3
  },
  "notes": "Piodalan setiap 210 hari pada Buda Wage Prangbakat (Buda Cemeng)."
 },
 {
  "slug": "melanting",
  "name": "Pura Melanting",
  "location": "Gerokgak, Buleleng",
  "regency": "Buleleng",
  "category": "Dang Kahyangan",
  "rule": {
   "type": "PURNAMA",
   "sasih": 3,
   "includeMala": false
  },
  "notes": "Pujawali jatuh pada Purnama Sasih Kapat."
 },
 {
  "slug": "masceti",
  "name": "Pura Masceti",
  "location": "Blahbatuh, Gianyar",
  "regency": "Gianyar",
  "category": "Dang Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 19,
   "sapta": 2
  },
  "notes": "Piodalan setiap 210 hari pada Anggara Kasih Medangkungan."
 },
 {
  "slug": "goa_gajah",
  "name": "Pura Goa Gajah",
  "location": "Bedulu, Gianyar",
  "regency": "Gianyar",
  "category": "Pura Daerah",
  "rule": {
   "type": "PURNAMA",
   "sasih": 6,
   "includeMala": false
  },
  "notes": "Piodalan jatuh pada Purnama Sasih Kapitu."
 },
 {
  "slug": "gunung_kawi_sebatu",
  "name": "Pura Gunung Kawi Sebatu",
  "location": "Tegallalang, Gianyar",
  "regency": "Gianyar",
  "category": "Pura Daerah",
  "rule": {
   "type": "PURNAMA",
   "sasih": 2,
   "includeMala": false
  },
  "notes": "Piodalan setiap tahun Saka pada Purnama Sasih Katiga."
 },
 {
  "slug": "samuan_tiga",
  "name": "Pura Samuan Tiga",
  "location": "Bedulu, Gianyar",
  "regency": "Gianyar",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PURNAMA",
   "sasih": 9,
   "includeMala": false
  },
  "notes": "Pujawali ageng pada Purnama Sasih Kadasa (rangkaian Ngusaba)."
 },
 {
  "slug": "dasar_bhuana_gelgel",
  "name": "Pura Dasar Bhuana Gelgel",
  "location": "Gelgel, Klungkung",
  "regency": "Klungkung",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PURNAMA",
   "sasih": 3,
   "includeMala": false
  },
  "notes": "Karya piodalan ageng pada Purnama Sasih Kapat."
 },
 {
  "slug": "jagatnatha_denpasar",
  "name": "Pura Agung Jagatnatha",
  "location": "Dangin Puri, Denpasar",
  "regency": "Denpasar",
  "category": "Pura Daerah",
  "rule": {
   "type": "PURNAMA",
   "sasih": 4,
   "includeMala": false
  },
  "notes": "Pujawali utama pada Purnama Sasih Kalima serta bakti rutin Purnama & Tilem."
 },
 {
  "slug": "petitenget",
  "name": "Pura Petitenget",
  "location": "Kuta Utara, Badung",
  "regency": "Badung",
  "category": "Dang Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 17,
   "sapta": 3
  },
  "notes": "Piodalan setiap 210 hari pada Buda Wage Merakih."
 },
 {
  "slug": "kentel_gumi",
  "name": "Pura Kentel Gumi",
  "location": "Banjarangkan, Klungkung",
  "regency": "Klungkung",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PAWUKON",
   "wuku": 18,
   "sapta": 2
  },
  "notes": "Piodalan setiap 210 hari pada Anggara Kliwon Tambir."
 },
 {
  "slug": "pasar_agung_sebudi",
  "name": "Pura Pasar Agung Sebudi",
  "location": "Selat, Karangasem",
  "regency": "Karangasem",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PURNAMA",
   "sasih": 4,
   "includeMala": false
  },
  "notes": "Karya Agung pada Purnama Sasih Kalima."
 },
 {
  "slug": "pucak_mangu",
  "name": "Pura Pucak Mangu",
  "location": "Petang, Badung",
  "regency": "Badung",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PURNAMA",
   "sasih": 4,
   "includeMala": false
  },
  "notes": "Pujawali jatuh pada Purnama Sasih Kalima."
 },
 {
  "slug": "pucak_penulisan",
  "name": "Pura Pucak Penulisan",
  "location": "Kintamani, Bangli",
  "regency": "Bangli",
  "category": "Kahyangan Jagat",
  "rule": {
   "type": "PURNAMA",
   "sasih": 3,
   "includeMala": false
  },
  "notes": "Pujawali pada Purnama Sasih Kapat."
 },
 {
  "slug": "lempuyang_madya",
  "name": "Pura Lempuyang Madya",
  "location": "Abang, Karangasem",
  "regency": "Karangasem",
  "category": "Dang Kahyangan",
  "rule": {
   "type": "PAWUKON",
   "wuku": 10,
   "sapta": 4
  },
  "notes": "Piodalan pada Wraspati Umanis Dungulan."
 },
 {
  "slug": "aditya_jaya_rawamangun",
  "name": "Pura Aditya Jaya Rawamangun",
  "location": "Rawamangun, Jakarta Timur",
  "regency": "DKI Jakarta",
  "category": "Nusantara",
  "rule": {
   "type": "PAWUKON",
   "wuku": 29,
   "sapta": 6
  },
  "notes": "Pujawali jatuh pada Saniscara Umanis Watugunung (Hari Suci Saraswati)."
 },
 {
  "slug": "parahyangan_jagatkartta",
  "name": "Pura Parahyangan Agung Jagatkartta",
  "location": "Tamansari, Bogor",
  "regency": "Jawa Barat",
  "category": "Nusantara",
  "rule": {
   "type": "PURNAMA",
   "sasih": 2,
   "includeMala": false
  },
  "notes": "Pujawali utama dilaksanakan setiap Purnama Sasih Katiga."
 },
 {
  "slug": "tirta_bhuana_bekasi",
  "name": "Pura Agung Tirta Bhuana",
  "location": "Bekasi Barat, Bekasi",
  "regency": "Jawa Barat",
  "category": "Nusantara",
  "rule": {
   "type": "PAWUKON",
   "wuku": 1,
   "sapta": 6
  },
  "notes": "Piodalan jatuh setiap 210 hari pada Saniscara Kliwon Landep (Tumpek Landep)."
 },
 {
  "slug": "wira_loka_natha_cimahi",
  "name": "Pura Agung Wira Loka Natha",
  "location": "Cimahi",
  "regency": "Jawa Barat",
  "category": "Nusantara",
  "rule": {
   "type": "PAWUKON",
   "wuku": 29,
   "sapta": 6
  },
  "notes": "Pujawali diperingati pada Saniscara Umanis Watugunung (Hari Saraswati)."
 },
 {
  "slug": "giri_natha_semarang",
  "name": "Pura Agung Giri Natha",
  "location": "Gajahmungkur, Semarang",
  "regency": "Jawa Tengah",
  "category": "Nusantara",
  "rule": {
   "type": "PURNAMA",
   "sasih": 9,
   "includeMala": false
  },
  "notes": "Pujawali ageng jatuh setiap Purnama Sasih Kadasa."
 },
 {
  "slug": "jagatnatha_banguntapan",
  "name": "Pura Jagatnatha Banguntapan",
  "location": "Banguntapan, Bantul",
  "regency": "DI Yogyakarta",
  "category": "Nusantara",
  "rule": {
   "type": "PURNAMA",
   "sasih": 3,
   "includeMala": false
  },
  "notes": "Pujawali diperingati pada Purnama Sasih Kapat."
 },
 {
  "slug": "jagat_karana_surabaya",
  "name": "Pura Agung Jagat Karana",
  "location": "Krembangan, Surabaya",
  "regency": "Jawa Timur",
  "category": "Nusantara",
  "rule": {
   "type": "PAWUKON",
   "wuku": 29,
   "sapta": 6
  },
  "notes": "Piodalan jatuh pada Saniscara Umanis Watugunung (Hari Saraswati)."
 },
 {
  "slug": "mandara_giri_semeru",
  "name": "Pura Agung Mandara Giri Semeru Agung",
  "location": "Senduro, Lumajang",
  "regency": "Jawa Timur",
  "category": "Nusantara",
  "rule": {
   "type": "PURNAMA",
   "sasih": 0,
   "includeMala": false
  },
  "notes": "Karya Tawur & Pujawali dilaksanakan pada Purnama Sasih Kasa."
 },
 {
  "slug": "kerta_bhuwana_wilis",
  "name": "Pura Kerta Bhuwana Giri Wilis",
  "location": "Bajulan, Nganjuk",
  "regency": "Jawa Timur",
  "category": "Nusantara",
  "rule": {
   "type": "PURNAMA",
   "sasih": 4,
   "includeMala": false
  },
  "notes": "Pujawali dilaksanakan setiap Purnama Sasih Kalima."
 },
 {
  "slug": "blambangan_banyuwangi",
  "name": "Pura Agung Blambangan",
  "location": "Muncar, Banyuwangi",
  "regency": "Jawa Timur",
  "category": "Nusantara",
  "rule": {
   "type": "PAWUKON",
   "wuku": 11,
   "sapta": 6
  },
  "notes": "Piodalan bertepatan pada Saniscara Kliwon Kuningan."
 },
 {
  "slug": "pura_lingsar_lombok",
  "name": "Pura Lingsar",
  "location": "Lingsar, Lombok Barat",
  "regency": "Nusa Tenggara Barat",
  "category": "Nusantara",
  "rule": {
   "type": "PURNAMA",
   "sasih": 5,
   "includeMala": false
  },
  "notes": "Pujawali & Pujakarya pada Purnama Sasih Kanem."
 },
 {
  "slug": "giri_natha_makassar",
  "name": "Pura Agung Giri Natha Makassar",
  "location": "Manggala, Makassar",
  "regency": "Sulawesi Selatan",
  "category": "Nusantara",
  "rule": {
   "type": "PURNAMA",
   "sasih": 3,
   "includeMala": false
  },
  "notes": "Pujawali jatuh pada Purnama Sasih Kapat."
 },
 {
  "slug": "giri_jagatnatha_balikpapan",
  "name": "Pura Agung Giri Jagatnatha",
  "location": "Balikpapan Tengah",
  "regency": "Kalimantan Timur",
  "category": "Nusantara",
  "rule": {
   "type": "PAWUKON",
   "wuku": 29,
   "sapta": 6
  },
  "notes": "Piodalan dilaksanakan pada Saniscara Umanis Watugunung (Hari Saraswati)."
 },
 {
  "slug": "surya_bhuvana_jayapura",
  "name": "Pura Agung Surya Bhuvana",
  "location": "Abepura, Jayapura",
  "regency": "Papua",
  "category": "Nusantara",
  "rule": {
   "type": "PURNAMA",
   "sasih": 3,
   "includeMala": false
  },
  "notes": "Pujawali jatuh pada Purnama Sasih Kapat."
 }
];

// rule: { type:'PAWUKON', wuku, sapta } | { type:'PURNAMA'|'TILEM', sasih, includeMala } | { type:'LUNAR', sasih, phase, n, includeMala }
export function matchesRule(rule, ed, mode) {
  if (rule.type === 'PAWUKON') return pawukonIndex(ed) === rule.wuku * 7 + rule.sapta;
  const s = sakaOf(ed, mode);
  if (s.sasih !== rule.sasih) return false;
  if (!rule.includeMala && s.mala) return false;
  if (rule.type === 'PURNAMA') return s.purnama;
  if (rule.type === 'TILEM') return s.tilem;
  if (rule.type === 'LUNAR') {
    if (s.lunar.some((l) => l.phase === rule.phase && l.n === rule.n)) return true;
    return rule.phase === 'Penanggal' && rule.n === 1 && s.firstDay && s.lastLunar.phase === 'Penanggal' && s.lastLunar.n === 2;
  }
  return false;
}

// Kejadian berikutnya (mulai ed, inklusif)
export function nextOccurrences(rule, fromEd, count = 3, mode) {
  const out = [];
  if (rule.type === 'PAWUKON') {
    const start = fromEd + ((rule.wuku * 7 + rule.sapta - pawukonIndex(fromEd)) % 210 + 210) % 210;
    for (let i = 0; i < count; i++) out.push(start + i * 210);
    return out;
  }
  const max = Math.max(count * 500, 900);
  for (let i = 0, ed = fromEd; out.length < count && i < max; i++, ed++) if (matchesRule(rule, ed, mode)) out.push(ed);
  return out;
}


export function filterPura(list, filter) {
  if (filter === 'Semua') return list;
  if (filter === 'Bali') return list.filter((p) => p.category !== 'Nusantara');
  return list.filter((p) => p.category === filter);
}
