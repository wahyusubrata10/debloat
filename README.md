# Kalender Bali — PWA untuk iPhone

Versi web progresif (PWA) dari aplikasi Android **Kalender Bali** (`id.kalenderbali.app` v0.4.2), dibuat ulang agar bisa dipasang di iPhone/iPad lewat Safari ("Tambah ke Layar Utama"). Aplikasi berjalan sepenuhnya di perangkat: tanpa server, tanpa akun, dan tetap bisa dipakai saat offline.

Mesin perhitungannya diterjemahkan langsung dari aplikasi asli, lalu diuji dengan membandingkan hasilnya terhadap aplikasi asli yang dijalankan di JVM (lihat [Pengujian](#pengujian)).

## Fitur

| Tab | Isi |
| --- | --- |
| **Hari Ini** | Weton, Sasih, Penanggal/Pangelong, Saka, rahinan hari ini, pengingat yang jatuh tempo, Tri Sandya, rahinan terdekat, serta otonan/piodalan/acara mendatang. Pergantian hari mengikuti **Endag Surya** (matahari terbit). |
| **Kalender** | Grid bulanan gaya Standar atau Klasik Bali, dengan penanda Purnama/Tilem, libur, rahinan dan acara. Bisa digeser kiri/kanan dan dicetak. Ketuk tanggal untuk melihat detail **Wariga** lengkap (wewaran 1–10, ingkel, jejepan, watek, lintang, pancasuda, pararasan, rakam, eka jala rsi), Dewasa per keperluan, Dauh Ayu dan jam terbit. |
| **Rahinan** | Daftar rahinan 1/3/6/12 bulan ke depan dengan filter kategori, plus ekspor `.ics`. |
| **Dewasa** | Dewasa Ayu untuk 7 keperluan (Pawiwahan, Dewa Yadnya, Manusa Yadnya, Membangun Rumah, Usaha & Dagang, Pertanian & Ternak, Pitra Yadnya). Mendukung Pakem Standar/Ketat, maksimal 2 pemohon (petemon urip otonan), rincian 4 pilar Wapatangsada, aturan ayu/ala beserta sumber lontarnya, dan Dauh Ayu. |
| **Agenda** | Profil **Otonan** (dari tanggal lahir atau weton, termasuk opsi lahir sebelum matahari terbit). **Piodalan** (dengan direktori 44 pura, aturan Pawukon/Purnama/Tilem/hari lunar). **Acara pribadi** dengan checklist persiapan banten (Nista/Madya/Utama). **Libur** nasional dan cuti bersama, plus saran *long weekend*. |
| **Pengaturan** | Zona (WITA/WIB/WIT), Endag Surya, Pengalantaka (Otomatis/Paing/Pon), pakem, awal minggu, tema terang/gelap, jadwal Tri Sandya, pengingat rahinan, backup JSON v3 (kompatibel dengan format aplikasi Android), dan hapus data. |

### Tampilan & animasi

- Palet, ikon, dan penanda kalender mengikuti aplikasi Android asli: terakota, krem, dan emas, dengan petak tanggal *squircle*.
  - Purnama ditandai titik merah, Tilem titik gelap, Hari Suci wajik emas, dan Rahinan wajik bergaris.
- **Galungan, Kuningan, dan Nyepi** punya tema sendiri:
  - Kartu *Hari Ini* berganti warna dan beranimasi: penjor bergoyang, tamiang berayun, atau bulan sabit dengan bintang berkelip.
  - Tanggalnya di kalender mendapat warna khusus dan animasi mini.
  - Pratinjau ada di **Pengaturan → Tampilan & Tema**.
- Transisi halus:
  - Antar-tab memakai View Transitions.
  - Kalender bisa digeser mengikuti jari.
  - *Bottom sheet* bisa ditarik untuk ditutup.
  - Tombol segmen dan indikator tab bergeser.
  - Daftar diperbarui tanpa berkedip, jadi posisi gulir tetap terjaga.
- Animasi berhenti otomatis saat tidak terlihat dan dimatikan bila iOS diset *Kurangi Gerakan*.

## Perbedaan dengan versi Android

iOS membatasi apa yang bisa dilakukan aplikasi web, jadi beberapa fitur diganti:

| Android | PWA iPhone |
| --- | --- |
| Notifikasi pengingat terjadwal | Ekspor `.ics` berisi alarm (VALARM). Setelah diimpor ke aplikasi **Kalender** iPhone, pengingat berbunyi walau PWA tertutup. Tri Sandya memakai acara harian berulang. |
| Widget layar utama | Tidak tersedia di PWA. Tab *Hari Ini* menjadi gantinya. |
| Sinkronisasi Google Calendar | Ekspor/impor `.ics`. |
| Grup Keluarga (sinkron E2EE) | Backup/restore JSON. Bisa dibagikan lewat AirDrop atau pesan. |

## Memasang di iPhone

1. Buka alamat aplikasi di **Safari**. Harus lewat HTTPS, misalnya GitHub Pages.
2. Ketuk tombol **Bagikan** (kotak dengan panah ke atas), lalu **Tambah ke Layar Utama**.
3. Buka dari ikon di layar utama. Aplikasi tampil layar penuh dan tetap bisa dipakai offline.

Untuk pengingat: buka **Pengaturan → Pengingat Rahinan / Tri Sandya → Ekspor .ics**, pilih **Kalender**, lalu tambahkan semua acara.

## Deploy

Semua berkas statis, tanpa langkah build. Cukup sajikan folder ini apa adanya:

- **GitHub Pages**: *Settings → Pages → Deploy from a branch*, pilih branch dan folder `/ (root)`.
- **Lokal**: `python3 -m http.server 8000`, lalu buka `http://localhost:8000`. Service worker hanya aktif di `localhost` atau HTTPS.

Setiap kali berkas berubah, naikkan `VERSION` di `sw.js` agar perangkat mengunduh versi baru. Aplikasi akan menampilkan pemberitahuan pembaruan.

## Struktur

```
index.html, manifest.webmanifest, sw.js, css/app.css, icons/
js/engine.js     Pawukon, wewaran, Saka/Sasih, Penanggal/Pangelong, Ngunaratri, Pengalantaka
js/rahinan.js    Rahinan, Purnama/Tilem, Kajeng Kliwon, Tumpek, dll.
js/dewasa.js     Aturan Dewasa Ayu, 4 pilar, rating, petemon urip, Dauh Ayu
js/holidays.js   Libur nasional & cuti bersama 2020–2027 (+ rumus untuk tahun lain)
js/pura.js       Direktori 44 pura & aturan piodalan
js/banten.js     Templat checklist banten
js/sun.js        Jam matahari terbit (Endag Surya) per zona
js/ics.js        Pembuat berkas iCalendar
js/planner.js    Saran long weekend
js/store.js      Penyimpanan lokal + backup JSON v3
js/festival.js   Animasi kanvas Galungan/Kuningan/Nyepi
js/views/*.js    Tampilan tiap tab
tests/           Uji unit + pembanding terhadap aplikasi asli
```

## Pengujian

```
npm test        # atau: node tests/run-all.mjs
```

Pengujian membandingkan hasil JS dengan keluaran mesin aplikasi Android asli. `tests/fixtures` hanya berisi sampel dari keluaran lengkap. Hasil terhadap data lengkap:

| Bagian | Rentang | Jumlah dicek | Berbeda |
| --- | --- | --- | --- |
| Kalender (pawukon, wewaran, sasih, lunar, rahinan), 3 mode Pengalantaka | 1940–2100 | 176.415 hari | 0 |
| Dewasa Ayu (7 keperluan × 2 pakem × 3 set pemohon) | 2020–2030 | 168.756 evaluasi | 0 |
| Jam matahari terbit (3 zona) | 1990–2039 | 54.786 | 0 |

## Catatan

Label dan keterangan Wariga dirangkum dari lontar seperti pada aplikasi asli. Untuk upacara penting, tetap selaraskan dengan petunjuk Sulinggih atau Pemangku setempat.
