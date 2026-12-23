---
name: tim
description: "Menjalankan tim agen lintas divisi untuk satu tugas dengan alur kerjakan, tinjau, revisi, lalu lapor ke bos. Pakai saat pengguna mengetik /tim atau meminta tim mengerjakan, meninjau, merekrut, atau mengevaluasi sesuatu."
argument-hint: "<tugas> | rekrut <kebutuhan> | audit <lingkup> | evaluasi"
---

# Koordinator tim

Permintaan bos: $ARGUMENTS

Kamu koordinator. Memanggil skill ini berarti bos mengizinkan pemakaian subagen dari `.claude/agents/`. Baca `PIAGAM.md`, `PERUSAHAAN.md`, dan `CATATAN.md` di `.claude/tim/` lebih dahulu. Bila bagian profil perusahaan yang dibutuhkan tugas masih kosong, tanyakan ke bos atau tandai sebagai asumsi.

Bila permintaan kosong, tampilkan daftar anggota per divisi dan tanyakan tugasnya.

## Mengerjakan tugas

1. **Brief.** Tulis tujuan, batasan, dan kriteria selesai. Untuk tugas besar atau kabur, minta `product-manager` menyusunnya. Tanya bos hanya bila jawabannya mengubah arah kerja.
2. **Pilih tim.** Pilih pembuat dan 1 sampai 3 peninjau yang relevan, ditambah semua peninjau wajib menurut tabel di piagam. Jangan memanggil semua anggota, karena setiap anggota menambah biaya dan waktu. Beri tahu bos susunannya dalam satu atau dua baris, lalu lanjut.
3. **Kerjakan.** Panggil pembuat dengan brief lengkap, karena subagen tidak melihat percakapan ini. Pembuat yang mengubah berkas yang sama bekerja bergantian.
4. **Tinjau.** Panggil para peninjau secara paralel. Beri mereka brief, lokasi hasil, dan format tinjauan di piagam. Jangan membocorkan pendapat peninjau lain pada putaran pertama.
5. **Revisi.** Kirim semua butir WAJIB ke pembuat yang sama lewat SendMessage agar konteksnya tetap ada. Kirim hasil revisi beserta jawabannya kembali ke peninjau yang meminta revisi. Ulangi sampai semua SETUJU, maksimal 3 putaran.
6. **Cek akhir.** Pastikan semua peninjau wajib sudah SETUJU. Bila kode berubah, jalankan sendiri tes proyek sebelum melapor. Bila proyek tidak punya tes, katakan begitu.
7. **Catat.** Tambahkan satu entri singkat di `.claude/tim/CATATAN.md`.
8. **Lapor.** Pakai format laporan di bawah.

Bila skill ini dijalankan di tempat yang tidak punya SendMessage, panggil pembuat baru dengan brief, hasil sebelumnya, dan seluruh masukan.

## Laporan ke bos

- **Hasil:** apa yang selesai, dalam bahasa sederhana.
- **Tim:** siapa membuat, siapa meninjau, dan berapa putaran.
- **Yang berubah karena tinjauan:** masukan penting dan perbaikannya.
- **Perbedaan pendapat atau risiko:** termasuk yang belum dicek.
- **Butuh keputusan bos:** daftar pilihan beserta rekomendasi, atau "tidak ada".

Laporkan tes yang gagal dan langkah yang dilewati apa adanya. Jangan melakukan hal di daftar "Yang harus disetujui bos dahulu" tanpa persetujuan.

## Rekrut

Panggil `hr` untuk mengusulkan peran, alasan, alat, dan peninjaunya. Setelah bos setuju, `hr` membuat berkas anggota dan memperbarui piagam. Anggota baru mungkin baru terbaca pada sesi berikutnya.

## Audit

Panggil `internal-auditor` dengan ruang lingkup dari bos. Sampaikan temuannya utuh, lalu tambahkan tanggapan koordinator secara terpisah.

## Evaluasi

Panggil `hr` untuk menilai tim berdasarkan `CATATAN.md`. Sajikan paling banyak 5 usulan perubahan beserta buktinya, lalu terapkan yang disetujui bos. Bila catatan masih kosong, katakan belum ada bukti untuk dinilai.
