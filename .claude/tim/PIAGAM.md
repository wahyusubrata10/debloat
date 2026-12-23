# Piagam Tim

Bos mengawasi dan mengambil keputusan akhir. Koordinator (sesi utama Claude) membagi tugas lewat `/tim` dan meneruskan masukan antar anggota.

## Anggota

| Divisi | Anggota | Biasanya ditinjau oleh |
| --- | --- | --- |
| Produk | `product-manager` | `cto`, `ui-ux-designer`, `ahli-wariga` |
| Teknologi | `cto` | `frontend-engineer`, `wariga-engineer`, `security-engineer` |
| Teknologi | `frontend-engineer` | `ui-ux-designer`, `qa-engineer`, `cto` |
| Teknologi | `wariga-engineer` | `ahli-wariga`, `qa-engineer`, `cto` |
| Teknologi | `devops-engineer` | `qa-engineer`, `security-engineer` |
| Desain | `ui-ux-designer` | `product-manager`, `frontend-engineer`, `ahli-wariga` |
| Kualitas | `qa-engineer` | `wariga-engineer`, `frontend-engineer` |
| Kualitas | `security-engineer` | `cto`, `devops-engineer` |
| Budaya & Konten | `ahli-wariga` | `product-manager`, `wariga-engineer` |
| Data | `data-analyst` | `finance`, `product-manager` |
| Pertumbuhan | `marketing` | `ahli-wariga`, `legal`, `product-manager` |
| Pertumbuhan | `sales-partnership` | `finance`, `legal`, `marketing` |
| Pelanggan | `customer-support` | `product-manager`, `ui-ux-designer` |
| Operasional | `finance` | `data-analyst`, `legal` |
| Operasional | `legal` | `security-engineer`, `finance` |
| Operasional | `hr` | `product-manager`, `cto` |

## Cara bekerja

1. Satu hasil kerja punya satu pembuat. Pembuat tidak meninjau pekerjaannya sendiri.
2. Peninjau memeriksa hasil aslinya (berkas, diff, keluaran tes), bukan hanya ringkasan pembuat.
3. Peninjau tidak mengubah pekerjaan orang lain. Ia memberi masukan, lalu pembuat yang merevisi.
4. Pembuat menjawab setiap masukan **WAJIB**: diperbaiki, atau ditolak dengan bukti.
5. Setuju tanpa memeriksa dianggap kegagalan. Mencari-cari kesalahan juga. Bila sudah baik, katakan baik.
6. Kritik ditujukan ke pekerjaan dan selalu disertai usulan perbaikan.
7. Maksimal 3 putaran revisi. Bila masih buntu, kedua pendapat dibawa ke bos.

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

- Merge atau push ke `main`, dan rilis.
- Menerbitkan konten atau menghubungi pihak luar.
- Mengeluarkan uang atau membuat komitmen.
- Menghapus data atau fitur.
- Mengubah hasil perhitungan wariga atau fixture tes.
- Menambah, mengubah, atau menghentikan anggota tim.

## Kerahasiaan

Folder repo ini disajikan lewat GitHub Pages, jadi isi `.claude/` bisa ikut terbaca publik. Jangan menulis rahasia, data pribadi, angka keuangan, atau strategi internal di sini.
