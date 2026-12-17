// Template checklist banten (persiapan upakara) per tingkat — dari aplikasi asli.
export const BANTEN_TIER = {
  NISTA: { label: 'Nista (Sederhana)', desc: 'Banten inti sederhana untuk persiapan rumah tangga' },
  MADYA: { label: 'Madya (Menengah)', desc: 'Kelengkapan banten menengah dengan pejati/banten dapetan' },
  UTAMA: { label: 'Utama (Lengkap)', desc: 'Persiapan upakara lengkap bersama keluarga besar' },
};
const it = (label, leadDay) => ({ label, leadDay });
const byLead = (l) => l.map((x, i) => [x, i]).sort((a, b) => b[0].leadDay - a[0].leadDay || a[1] - b[1]).map((x) => x[0]);

const OTONAN = {
  base: [it('Siapkan perlengkapan janur, busung, & bunga segar', 7), it('Buat jejaitan taledan, canang sari, & segehan', 3), it('Siapkan Banten Byakala, Prayascita, & Dapetan', 1), it('Haturning Canang & Banyu Cokor sebelum sembahyang', 0)],
  madya: [it('Rangkai Pejati, Soda, & Tipat Kelanan', 3), it('Siapkan buah, jajan Bali, & sarana Tirtha Penglukatan', 1)],
  utama: [it('Koordinasi keluarga besar & pesan ulam/sarana utama', 7), it('Siapkan Banten Guru Piduka / Pulegembal & Pengambian', 1)],
};
const PIODALAN = {
  base: [it('Bersihkan pelinggih / halaman merajan atau pura', 7), it('Buat jejaitan ceniga, lamak, & canang sari', 3), it('Siapkan Banten Pejati, Soda, & Daksina', 1), it('Pasang wastra/tedung & haturkan Segehan piodalan', 0)],
  madya: [it('Pasang penjor / sampian gantung & siapkan buah lokal', 3), it('Siapkan Caru / Pangresikan, Peras, & Pengulapan', 1)],
  utama: [it('Rapat keluarga / pengempon pura & jadwalkan Pemangku', 7), it('Siapkan Banten Pulagembal / Sorohan Agung & gong', 3)],
};
const tiered = (t, tier) => (tier === 'NISTA' ? t.base : tier === 'MADYA' ? byLead([...t.base, ...t.madya]) : byLead([...t.base, ...t.madya, ...t.utama]));

export const EVENT_CATEGORY = {
  PAWIWAHAN: 'Pawiwahan', METATAH: 'Metatah', MANUSA_YADNYA: 'Manusa Yadnya', MELASPAS: 'Melaspas', NGABEN: 'Ngaben', LAINNYA: 'Acara',
};

// parentType: 'OTONAN' | 'PIODALAN' | 'EVENT'
export function bantenTemplate(parentType, tier, eventCategory = 'LAINNYA') {
  if (parentType === 'PIODALAN') return tiered(PIODALAN, tier);
  if (parentType === 'EVENT') {
    const n = EVENT_CATEGORY[eventCategory] || 'Acara';
    if (tier === 'NISTA') return [it(`Siapkan perlengkapan & canang ${n}`, 1), it(`Haturkan banten pejati / pengambean ${n}`, 0)];
    if (tier === 'MADYA') return [it(`Konfirmasi waktu & undangan keluarga ${n}`, 3), it('Siapkan banten ayaban, suci, & daksina', 1), it(`Koordinasikan kelengkapan upacara ${n}`, 0)];
    return [it('Matur piuning & koordinasi pemangku/sulinggih', 7), it('Persiapkan wewangunan, sesajen, & tetandingan utama', 3), it('Cek ulang seluruh sarana & tetabuhan', 1), it(`Pelaksanaan upacara ${n}`, 0)];
  }
  return tiered(OTONAN, tier);
}
