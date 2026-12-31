# Catatan Tim

Pelajaran yang berguna untuk tugas berikutnya. Koordinator menambahkannya di akhir tugas, terbaru di atas. Jangan menulis rahasia atau data pribadi (lihat PIAGAM.md).

Format:

```
## TTTT-BB-HH: judul tugas
- Tim: pembuat, peninjau
- Putaran revisi: n
- Pelajaran: hal yang mengubah cara kerja berikutnya
- Keputusan bos: bila ada
```

Bila tidak ada pelajaran baru, tulis "tidak ada".

---

## 2026-12-24: pengembangan besar lima putaran (audit, ide, debat, bangun, uji)
- Tim: koordinator, pengembang fitur, desainer gerak, ahli PWA iOS, payments-engineer; peninjau: profesor, data-analyst, CTO, investor awam, finance-controller, security-engineer
- Putaran revisi: 5
- Pelajaran:
  - Jangan jalankan terlalu banyak agen sekaligus. Batas pemakaian menghentikan delapan agen di tengah jalan. Empat atau lima cukup, dan tiap agen menyimpan pekerjaannya sedikit demi sedikit.
  - Tiap pembuat bekerja di pohon kerja sendiri. Penggabungan dilakukan koordinator, di tempat yang tidak sedang dipakai penguji.
  - Temuan yang menarik wajib dihitung ulang oleh orang lain dari data mentah. Satu aturan yang tampak menang jauh ternyata tidak terbukti di daftar saham yang benar-benar dipakai aplikasi.
  - Investor awam menemukan hal yang tidak tertangkap uji otomatis: urutan angka yang menyesatkan, dua angka untuk hal yang sama, dan daftar saham di bawah putusan "gagal".
  - Harga hari berjalan bukan harga penutupan. Buang lilin yang belum selesai sebelum menghitung apa pun.
- Keputusan bos: tampilan harus lurus dan rapi; tim bekerja sendiri tanpa menyuruh bos

## 2026-12-24: bahasa antarmuka dan alat harian
- Pelajaran:
  - Bahasa yang terlalu disederhanakan terasa kekanak-kanakan bagi bos. Pakai istilah teknis baku sebagai label, dengan paling banyak satu keterangan pendek di bawahnya.
  - Mengganti kata di layar ikut mematahkan uji yang mencari kata itu. Perbarui ujinya di putaran yang sama, dan pastikan tiap kegagalan memang soal kata, bukan perilaku.
  - Fitur yang butuh rahasia dirancang supaya rahasianya tidak lewat percakapan maupun repo.
- Keputusan bos: istilah teknis di semua layar, terutama screener

## 2026-12-25: tata letak baru, lalu empat alat dari hasil mempelajari aplikasi sejenis
- Tim: empat pengembang fitur, desainer gerak, desainer UI; peninjau: profesor, finance-controller, idx-specialist, security-engineer, ahli PWA iOS, investor awam, QA
- Putaran revisi: 3
- Pelajaran:
  - Pastikan sumber datanya bisa dijangkau dari tempat aplikasi berjalan sebelum merancang fitur di atasnya. Fitur tanpa sumber yang sah tidak dibuat.
  - Jumlah yang tampak cocok bisa menyembunyikan rincian yang salah. Satu daftar dibuang karena totalnya mendekati kenyataan, tetapi urutan di dalamnya sering keliru.
  - Perbaikan bisa melahirkan cacat baru di tempat yang sama. Peninjau yang menemukan masalah memeriksa ulang perbaikannya.
  - Setelah beberapa cabang digabung, jalankan lagi seluruh uji lama. Galat yang tidak tampak di tiap cabang baru ketahuan di sana.
  - Uji layar yang gagal saat banyak uji berjalan bersamaan diulang sendirian sebelum disimpulkan.
- Keputusan bos: pelajari aplikasi sejenis dan buat yang berguna dengan versi sendiri

## 2026-12-25: rapat besar, keputusan posisi, cek sebelum beli, dan susunan layar
- Tim: tiga pengembang fitur; peninjau: SRE, finance-controller, profesor, security-engineer, QA, investor awam
- Putaran revisi: 2
- Pelajaran:
  - Fitur yang bagus tidak berguna bila datanya terlambat. Periksa dulu seberapa sering jadwal otomatis benar-benar berjalan, bukan seberapa sering dijadwalkan.
  - Memindahkan isi lebih berguna daripada menambah isi. Layar utama hanya untuk uang dan tindakan; alat dikumpulkan di satu pintu.
  - Uji yang gagal sesudah layar disusun ulang diperiksa satu per satu. Penandanya disesuaikan hanya bila letaknya memang pindah.
  - Sebut sebab yang tepat saat angka kosong. "A atau B" membuat pemakai menebak.
- Keputusan bos: lima usulan rapat disetujui, area entry pindah ke Screener

## 2026-12-25: sumber harga cadangan
- Tim: pengembang utama; peninjau: finance-controller (3 putaran), SRE (2 putaran), QA
- Putaran revisi: 3
- Pelajaran:
  - Data cadangan jarang membawa semua yang dibawa data utama. Daftar dulu yang hilang (volume, dividen, jam), lalu telusuri setiap kalimat yang bergantung padanya.
  - Harga yang cocok belum tentu harinya cocok. Urutan hari harus dibuktikan, bukan disimpulkan dari angka yang kebetulan sama.
  - Sumber yang lambat atau tersendat lebih berbahaya daripada yang mati, karena menghabiskan waktu tanpa pernah dianggap gagal. Batasi total waktu tunggu.
  - Angka yang salah bisa lama tidak ketahuan bila tanggalnya tidak ditampilkan. Setiap seri diperiksa kapan terakhir berisi.
  - Sebelum mempercayai uji perusakan, pastikan ujinya lolos pada kode yang utuh.
- Keputusan bos: kerjakan sumber harga cadangan lebih dulu

## 2026-12-26: Report Card, X-ray, Chart Studio, Daily Brief, dan semua emiten
- Tim: pengembang utama; peninjau: QA, finance-controller, SRE, spesialis bursa, spesialis grafik, investor awam
- Putaran revisi: 3
- Pelajaran:
  - Keluhan satu saham yang hilang biasanya gejala cakupan data. Perbaiki cakupannya, bukan hanya saham itu.
  - Angka persen dari dua layar harus memakai dasar yang sama. Tulis dasarnya di satu tempat dan pakai bersama.
  - Tombol yang sudah lepas dari halaman masih bisa menerima ketukan. Uji ketukan ganda dan ganti layar cepat.
- Keputusan bos: tampilan gelap diperbaiki, istilah teknis dipakai apa adanya

## 2026-12-26: Analisis saham, laporan keuangan, fair value, dan 145 saham US
- Tim: pengembang utama; peninjau: profesor (3 putaran), QA (2 putaran)
- Putaran revisi: 3
- Pelajaran:
  - Rasio dari laba yang tidak mewakili menghasilkan kesimpulan yang meyakinkan tetapi salah. Lebih baik angkanya disembunyikan dengan alasan yang jelas.
  - Data pendukung yang gagal dimuat harus tampil sebagai kegagalan. Hasil yang dihitung tanpa data itu tampak normal dan ikut tersimpan.
  - Menambah banyak saham baru menambah kata yang bertabrakan dengan bahasa sehari-hari. Uji pencarian dengan kalimat biasa, huruf kecil dan besar.
  - Usulan peninjau juga bisa terlalu ketat. Jalankan pembandingan dengan versi yang sedang terbit sebelum menerimanya.
- Keputusan bos: kembangkan terus fitur dan tampilan sekelas aplikasi teratas

## 2026-12-26: Watchlist, Earnings, Compare, Jurnal, Skor fundamental, Event, dan Strategi investor
- Tim: pengembang utama; peninjau: QA, profesor, finance-controller
- Putaran revisi: 3
- Pelajaran:
  - Kriteria yang datanya kosong bukan kriteria yang lulus. Kriteria inti wajib ada datanya sebelum saham boleh masuk daftar.
  - Data yang diambil belakangan harus ditempel ulang setiap data utama diganti. Tanpa itu, filternya diam-diam menjadi kosong.
  - Penanda yang berdekatan digabung terhadap titiknya sendiri. Menggabung terhadap penanda sebelumnya membuat semuanya merambat jadi satu.
- Keputusan bos: kembangkan besar-besaran, terutama fitur dan tampilan

## 2026-12-26: Chart pattern, Portfolio Builder, serta Tema dan grup usaha
- Tim: pengembang utama; peninjau: spesialis grafik (2 putaran), profesor, QA, spesialis bursa
- Putaran revisi: 2
- Pelajaran:
  - Klaim "signifikan" diuji dengan pilihan acak. Bila satu dari empat pilihan asal ikut disebut signifikan, pembandingnya yang salah.
  - Pembanding harus memenuhi syarat data yang sama dengan yang dibandingkan.
  - Bobot hari ini yang dipakai mundur sudah memuat hasil yang sedang diuji. Tampilkan dengan peringatan, tanpa peringkat.
  - Daftar yang disusun dari ingatan diperiksa ke sumber sebelum terbit. Sebagian kepemilikan ternyata sudah berganti.
  - Uji lama yang gagal karena fitur baru boleh diperbarui harapannya, asal batas yang dijaganya tetap diuji dengan contoh lain.
- Keputusan bos: jangan berhenti mengembangkan

## 2026-12-26: Panel indikator, Chart Wall, dan Goal planner
- Tim: pengembang utama; peninjau: spesialis grafik, QA, finance-controller
- Putaran revisi: 1
- Pelajaran:
  - Dua angka yang dibandingkan harus memakai periode yang sama persis. Return indeks 12 bulan kalender tidak setara dengan return saham 250 hari bursa.
  - Riwayat harga yang sudah dibersihkan di satu layar harus dibersihkan dengan aturan yang sama di semua layar lain.
  - Garis indikator dibatasi di panelnya. Garis yang masuk ke panel sebelah terbaca sebagai indikator lain.
  - Periksa dulu apakah fitur sudah ada sebelum membangun. Alat yang tidak muncul di pencarian sama saja dengan tidak ada.
- Keputusan bos: jangan berhenti mengembangkan

## 2026-12-30: Candlestick pattern, Technical scan, dan rating multi-timeframe
- Tim: pengembang utama; peninjau: spesialis grafik, profesor pasar modal, QA
- Putaran revisi: 3
- Pelajaran:
  - Sinyal yang unggul atas rata-rata pasar belum tentu berguna. Bandingkan juga dengan saham yang trennya serupa, karena sering kali yang unggul adalah trennya.
  - Batas signifikansi harus sama ketat untuk hasil baik dan hasil buruk.
  - Tren sebelum sebuah pattern diukur sebelum candle pertamanya, bukan ikut menghitung pattern itu sendiri.
  - Semua skrip halaman berbagi satu ruang nama. Nama yang dipakai dua kali mematikan satu berkas tanpa pesan di layar; sekarang ada uji otomatisnya.
- Keputusan bos: lanjut mengembangkan

## 2026-12-30: Pairs, Fear & Greed, Stress test, Dividend screener, Trailing stop, dan Anchored VWAP
- Tim: pengembang utama; peninjau: profesor pasar modal, QA
- Putaran revisi: 3
- Pelajaran:
  - Hasil yang signifikan sebelum biaya bisa habis setelah biaya. Hitung biayanya di pipeline dan tulis angka bersihnya.
  - Dua layar yang memakai rumus yang sama bisa salah bersama. Cocokkan juga dengan harga yang tampil di layar.
  - Satuan harga simpanan berbeda antar emiten. Bagi dengan pembaginya di satu fungsi, bukan di tiap pemakai.
  - "Belum cukup data untuk diuji" tidak sama dengan "tidak signifikan". Tulis keduanya secara terpisah.
  - Rentang ketidakpastian dihitung menurut jumlah saham, dan tidak ditampilkan di luar data yang pernah terjadi.
  - Pola yang baru terlihat setelah pengumuman tidak bisa dibeli lebih dulu. Uji ulang dengan tanggal yang sudah diketahui di muka.
  - Cap waktu Yahoo untuk kurs mengikuti awal hari di London. Selama musim panas tanggalnya mundur sehari, jadi periksa tanggal tiap sumber di dua musim.
  - Return di sekitar ex-date harus memuat dividennya. Tanpa itu, penurunan harga di ex-date terbaca sebagai rugi.
  - Tahun sebelum listing bukan tahun tanpa dividen. Kosongkan, jangan dihitung nol.
  - Harga stop yang sudah ditembus bukan harga jual lagi. Hitung P/L dari last price.
- Keputusan bos: lanjut mengembangkan

## 2026-12-30: idea fest dan perbaikan batas rugi

- Tim: inovator produk, investor awam, profesor pasar modal, desainer, pengembang fitur; penguji: pelatih perilaku, manajer risiko, CTO
- Putaran revisi: 2 untuk ide, 3 untuk perbaikan
- Hasil: 30 ide menjadi 16 kandidat, 6 terpilih. Urutan nilainya dan alasan yang gugur dilaporkan ke bos.
- Pelajaran:
  - Pengusul tidak ikut menilai. Tiga penguji dengan sudut berbeda menggugurkan ide yang disukai pengusulnya.
  - Menguji ide memakai aplikasi yang berjalan sekaligus menemukan cacat lama. Sediakan waktu untuk memperbaikinya sebelum membangun yang baru.
  - Batas rugi dihitung dari average setelah fee dan dividen, bukan dari last price.
  - Dividen melekat pada lembar yang dipegang. Hitung berjalan bersama jual, tambah beli, dan stock split.
  - Uji gabungan peristiwa, bukan hanya satu per satu. Tiga kesalahan baru terlihat saat digabung.
  - Setelah menambah pengaman baru, pastikan pengaman lama masih menyala di keadaan yang sama.
  - Skor tanpa data harus dibatasi, bukan dibiarkan memakai komponen yang tersisa.
- Keputusan bos: tidak puas, belum ada ide yang membanggakan. Enam ide ditunda.

## 2026-12-30: Market Canvas

- Tim: koordinator membangun; peninjau: penguji (QA) dan ahli PWA iOS
- Putaran revisi: 3 untuk QA, 3 untuk iOS
- Hasil: satu fitur besar yang dibangun langsung dengan data asli, bukan daftar usulan.
- Pelajaran:
  - Menyaring ide dengan tiga penguji yang semuanya melihat risiko menyisakan ide yang aman saja. Sertakan penilai yang mencari kebaruan.
  - Periksa jarak antarbaris data sumber. Permintaan bulanan dijawab mingguan untuk sebagian saham.
  - Pakai bahan yang sama dengan layar lain supaya angkanya tidak bertentangan.
  - Pembanding harus berasal dari sumber lain. Hasil "0 meleset" dari sumber yang sama tidak membuktikan apa-apa.
  - Uji putar layar dengan perubahan ukuran beruntun, bukan sekali.
- Keputusan bos: puas. Bos lalu meminta proyek besar berikutnya.

## 2026-12-30: Bagger

- Tim: koordinator membangun; peninjau: profesor pasar modal, penguji (QA), ahli PWA iOS
- Putaran revisi: 3 untuk profesor, 2 untuk QA, 2 untuk iOS
- Hasil: tab baru di bar bawah aplikasi, dengan rekam jejak yang tampil di layar yang sama.
- Pelajaran:
  - Tampilkan risiko di layar yang sama dengan peluang. Angka yang bagus sendirian menyesatkan.
  - Kalimat penjelas harus diuji untuk semua pilihan, bukan hanya pilihan bawaan. Dua kalimat ternyata salah di pilihan lain.
  - Data yang hilang ditulis kosong, bukan dibuang. Membuangnya membuat catatan tampak lebih baik dari kenyataan.
  - Hasil yang disimpan permanen harus menunggu semua sumbernya lengkap.
  - Kanvas yang hanya diketuk jangan memblokir geser antar tab.
- Keputusan bos: bos lalu meminta tiga proyek besar berikutnya dikerjakan semua.

## 2026-12-30: Analyst Desk, Chart Twin, dan Strategy Lab

- Tim: koordinator membangun; peninjau: profesor pasar modal, penguji (QA), ahli PWA iOS
- Putaran revisi: 2 untuk Analyst Desk, 1 untuk Chart Twin, 1 untuk Strategy Lab
- Hasil: tiga fitur besar, masing-masing dengan rekam jejak dan batasnya di layar yang sama.
- Pelajaran:
  - Tampilan yang meyakinkan bukan bukti. Bandingkan dengan versi acaknya, lalu tulis hasilnya di layar, juga kalau hasilnya mengecewakan.
  - Rata-rata yang bagus bisa menutupi tahun yang buruk. Tampilkan hasil per tahun.
  - Hasil backtest wajib didampingi angka untuk saham yang ramai diperdagangkan.
  - Batas keberuntungan harus menghitung semua percobaan, termasuk yang dilakukan tim sebelum fitur jadi.
  - Yang tampil hari ini harus memakai syarat yang sama persis dengan yang diuji.
  - Di Safari iOS, slider hanya menerima jari yang mendarat di gagangnya. Gagang minimal 44 px.
  - Awalan kelas CSS baru dicek dulu supaya tidak bentrok dengan layar lain.
- Keputusan bos: kotak keputusan dianggap terlalu bergaya AI dan sudah diganti tipografi. Selebihnya menunggu tanggapan

### 2026-12-30, tombol share saham
- Hasil: gambar teknikal (Lengkap dan Ringkas) beserta caption, dibuat di HP dari halaman saham. Template disetujui bos sebelum dibangun
- Tim: koordinator membuat, ahli PWA iOS dan QA meninjau, 2 putaran, keduanya SETUJU
- Pelajaran:
  - Gambar untuk orang lain hanya boleh memuat data pasar. Bandingkan hasilnya dengan HP kosong untuk membuktikan data pribadi tidak ikut.
  - Uji gambar pada semua saham, bukan contoh. Harga yang diam, harga ratusan ribu, dan perubahan ribuan persen baru terlihat di sana.
  - Siapkan berkas sebelum tombol ditekan. Menu share iPhone hanya terbuka langsung dari ketukan.
  - Kolom teks yang tingginya mengikuti isi bisa membuat layar melompat saat mengetik. Kembalikan posisi gulirnya.
- Keputusan bos: Ask Sabana tidak dikerjakan

### 2026-12-31, Screener swing, fase Bagger, Overview pasar, volume spike, kartu akumulasi
- Hasil: preset swing dengan filter likuiditas, fase dan metrik risiko di Bagger, Overview di menu Pasar, Volume spike dan Smart Alert, serta kartu Accumulation / Distribution. Pre-market Radar diuji dan tidak dibangun karena keunggulannya habis oleh biaya transaksi
- Tim: koordinator membuat; profesor saham, QA, dan ahli PWA iOS meninjau, 2 putaran. Sembilan butir wajib, semuanya dikerjakan
- Pelajaran:
  - Hari bervolume nol serentak di banyak saham adalah lubang sumber data, bukan kejadian pasar. Buang dulu sebelum menghitung frekuensi.
  - Angka hasil uji hanya boleh tampil pada saham yang memenuhi syarat ujinya.
  - "Sepekan" di media bisa berarti lima hari bursa, bukan pekan kalender.
  - Berkas yang ditolak tidak boleh diminta ulang dari fungsi gambar tanpa jeda.
  - Push iOS punya batas sekitar 10 detik. Ambil berkas tambahan bersamaan, dengan batas waktu pendek.
  - Penunggu kedua pada permintaan yang sedang berjalan juga harus dipanggil saat selesai.
- Risiko: push saat sinyal lemah dan pemilih asli iOS belum dibuktikan di iPhone sungguhan
- Keputusan bos: tidak ada yang tertunda

### 2026-12-31, edge metrics dan Kill Switch
- Hasil: Stealth Absorption, Trap Risk, Laggard Radar, Anchored Accumulation Cost, rotasi free float, dan Kill Switch portofolio, sesuai spesifikasi bos
- Tim: koordinator membuat; profesor saham, QA, dan ahli PWA iOS meninjau, 2 putaran. Tiga belas butir wajib, semuanya dikerjakan
- Pelajaran:
  - Peringatan otomatis juga perlu rekam jejak. Kill Switch dari AVWAP dan Trap Risk tidak terbukti mendahului penurunan, jadi layar menyebutnya dan acuan jual tetap stop loss.
  - Dua fitur bisa saling membantah. Kandidat di satu daftar jangan sampai menyalakan peringatan di layar lain.
  - Sinyal dari berkas terpisah harus tahu umur datanya sendiri.
  - Bagian yang muncul belakangan di atas posisi baca membuat layar melompat. Geser gulirannya sama banyak.
  - Input file harus dikosongkan setelah dipakai, supaya berkas yang sama bisa dipilih lagi.
  - Bila uji WebKit mendadak gagal, coba versi lama dulu. Kali ini penyebabnya mesin uji, bukan aplikasi.
- Risiko: select, share, dan pemilih berkas asli iOS belum dibuktikan di iPhone sungguhan
- Keputusan bos: tidak ada yang tertunda
