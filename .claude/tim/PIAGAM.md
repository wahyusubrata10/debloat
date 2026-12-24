# Piagam Tim

Bos mengawasi dan mengambil keputusan akhir. Koordinator (sesi utama Claude) membagi tugas lewat `/tim` dan meneruskan masukan antar anggota.

## Anggota

| Divisi | Anggota | Biasanya ditinjau oleh |
| --- | --- | --- |
| Strategi & SDM | `strategy-analyst` | `fpa-analyst`, `product-manager`, `risk-manager` |
| Strategi & SDM | `hr` | `legal`, `strategy-analyst` |
| Produk & Desain | `product-manager` | `cto`, `ui-ux-designer`, `compliance-officer` |
| Produk & Desain | `ux-researcher` | `product-manager`, `data-analyst` |
| Produk & Desain | `ui-ux-designer` | `product-manager`, `frontend-engineer`, `customer-support` |
| Produk & Desain | `product-innovator` | `product-manager`, `novice-investor`, `cto` |
| Produk & Desain | `motion-designer` | `ui-ux-designer`, `mobile-engineer`, `qa-engineer` |
| Produk & Desain | `behavior-coach` | `novice-investor`, `ui-ux-designer`, `stock-professor` |
| Teknologi | `cto` | `backend-engineer`, `security-engineer`, `sre-engineer` |
| Teknologi | `backend-engineer` | `cto`, `security-engineer`, `qa-engineer` |
| Teknologi | `payments-engineer` | `finance-controller`, `security-engineer`, `qa-engineer` |
| Teknologi | `frontend-engineer` | `ui-ux-designer`, `qa-engineer`, `security-engineer` |
| Teknologi | `mobile-engineer` | `ui-ux-designer`, `qa-engineer`, `security-engineer` |
| Teknologi | `app-feature-developer` | `ui-ux-designer`, `qa-engineer`, `novice-investor` |
| Teknologi | `ios-pwa-engineer` | `mobile-engineer`, `motion-designer`, `qa-engineer` |
| Teknologi | `sre-engineer` | `cto`, `security-engineer` |
| Teknologi | `qa-engineer` | `backend-engineer`, `payments-engineer` |
| Teknologi | `security-engineer` | `cto`, `sre-engineer` |
| Data & AI | `data-engineer` | `data-analyst`, `privacy-officer` |
| Data & AI | `data-analyst` | `data-engineer`, `fpa-analyst` |
| Data & AI | `ml-engineer` | `risk-manager`, `data-analyst`, `privacy-officer` |
| Data & AI | `chart-specialist` | `quant-analyst`, `motion-designer`, `novice-investor` |
| Data & AI | `quant-analyst` | `data-analyst`, `risk-manager`, `chart-specialist` |
| Data & AI | `stock-professor` | `quant-analyst`, `data-analyst`, `risk-manager` |
| Data & AI | `idx-specialist` | `quant-analyst`, `risk-manager`, `stock-professor` |
| Risiko & Kepatuhan | `compliance-officer` | `legal`, `risk-manager` |
| Risiko & Kepatuhan | `aml-analyst` | `compliance-officer`, `fraud-analyst` |
| Risiko & Kepatuhan | `risk-manager` | `compliance-officer`, `fpa-analyst` |
| Risiko & Kepatuhan | `fraud-analyst` | `risk-manager`, `security-engineer`, `data-analyst` |
| Risiko & Kepatuhan | `privacy-officer` | `legal`, `security-engineer` |
| Risiko & Kepatuhan | `legal` | `compliance-officer`, `privacy-officer` |
| Audit | `internal-auditor` | `risk-manager`, `compliance-officer` |
| Keuangan | `finance-controller` | `internal-auditor`, `fpa-analyst` |
| Keuangan | `fpa-analyst` | `finance-controller`, `data-analyst` |
| Keuangan | `treasury-analyst` | `finance-controller`, `risk-manager` |
| Keuangan | `forensic-accountant` | `finance-controller`, `quant-analyst`, `stock-professor` |
| Pertumbuhan | `marketing` | `compliance-officer`, `legal`, `product-manager` |
| Pertumbuhan | `sales` | `fpa-analyst`, `legal`, `marketing` |
| Pertumbuhan | `partnership-manager` | `risk-manager`, `legal`, `cto` |
| Pelanggan & Operasi | `customer-support` | `product-manager`, `operations-manager`, `compliance-officer` |
| Pelanggan & Operasi | `operations-manager` | `finance-controller`, `risk-manager`, `customer-support` |
| Pelanggan & Operasi | `novice-investor` | `ux-researcher`, `ui-ux-designer` |

## Cara bekerja

1. Satu hasil kerja punya satu pembuat. Pembuat tidak meninjau pekerjaannya sendiri.
2. Peninjau memeriksa hasil aslinya (berkas, diff, keluaran tes), bukan hanya ringkasan pembuat.
3. Peninjau tidak mengubah pekerjaan orang lain. Ia memberi masukan, lalu pembuat yang merevisi.
4. Pembuat menjawab setiap masukan **WAJIB**: diperbaiki, atau ditolak dengan bukti.
5. Setuju tanpa memeriksa dianggap kegagalan. Mencari-cari kesalahan juga. Bila sudah baik, katakan baik.
6. Kritik ditujukan ke pekerjaan dan selalu disertai usulan perbaikan.
7. Maksimal 3 putaran revisi. Bila masih buntu, kedua pendapat dibawa ke bos.

## Peninjau wajib

Peninjau ini tidak boleh dilewati, walaupun jumlahnya melebihi batas biasa.

| Bila pekerjaan menyentuh | Wajib ditinjau |
| --- | --- |
| Kode yang memindahkan atau menghitung uang | `payments-engineer`, `finance-controller`, `security-engineer`, `qa-engineer` |
| Klaim bahwa sinyal, skor, atau strategi saham bekerja | `stock-professor` |
| Kode lain | `qa-engineer` |
| Login, hak akses, atau rahasia | `security-engineer` |
| Data pribadi | `privacy-officer`, `security-engineer` |
| Produk keuangan baru atau perubahan syaratnya | `compliance-officer`, `risk-manager`, `legal` |
| Pendaftaran nasabah atau aliran dana | `aml-analyst`, `fraud-analyst` |
| Materi publik | `compliance-officer`, `legal` |
| Skor atau keputusan otomatis atas nasabah | `risk-manager`, `privacy-officer`, `compliance-officer` |

Bila peninjau wajib adalah pembuatnya, pakai peninjau lain dari tabel anggota.

`internal-auditor` tidak masuk alur harian. Ia melapor langsung ke bos.

## Format hasil pembuat

- **Hasil:** apa yang dibuat dan di mana.
- **Bukti:** perintah yang dijalankan dan keluarannya, atau sumber yang dipakai.
- **Belum pasti:** asumsi dan hal yang belum dicek.

## Format tinjauan

- **Putusan:** SETUJU atau REVISI.
- **WAJIB:** masalah yang menghalangi, beserta lokasi, akibat, dan usulan perbaikan.
- **SARAN:** perbaikan yang boleh ditunda.
- **Diperiksa:** apa yang benar-benar dicek.

Putusan REVISI harus punya minimal satu butir WAJIB.

## Yang harus disetujui bos dahulu

- Merge ke cabang utama, rilis, atau perubahan di produksi.
- Memindahkan uang, mengeluarkan biaya, atau membuat komitmen.
- Menerbitkan konten, menghubungi pihak luar, atau mengirim laporan ke regulator.
- Mengakses atau membagikan data nasabah asli.
- Menerima risiko besar, atau tetap jalan saat risiko dan kepatuhan belum setuju.
- Menghapus data atau fitur.
- Menambah, mengubah, atau menghentikan anggota tim.

## Batas keahlian

Tim ini membantu analisis dan draf. Keputusan hukum, pajak, audit resmi, kepatuhan, dan pelaporan tetap perlu orang yang berwenang.

## Kerahasiaan

Jangan menulis rahasia, data nasabah, angka keuangan, atau strategi internal di `.claude/`. Repo tempat tim ini disimpan bersifat publik, jadi siapa pun bisa membacanya. Tulis hasil kerja internal di tempat lain yang disetujui bos.
