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
