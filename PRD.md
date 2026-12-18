# PRD — Sistem Informasi Perpustakaan Mini

**Versi:** 0.1  
**Status:** Rancangan MVP demo lokal  
**Platform:** Website lokal  
**Bahasa antarmuka:** Bahasa Indonesia

> **Batas penting:** PRD ini merancang demo untuk membantu diskusi dengan klien, bukan sistem operasional perpustakaan umum. Karena tidak menggunakan database, login, atau sinkronisasi, data hanya tersedia di browser/perangkat tempat data dimasukkan.

## Keputusan yang sudah disepakati

- Klien mengelola perpustakaan umum; pencatatan saat ini dilakukan secara manual.
- Demo berjalan lokal, dengan alur interaktif untuk data buku, anggota, peminjaman, pengembalian, dan laporan.
- Stok dicatat sebagai jumlah eksemplar per judul. Satu transaksi peminjaman mengambil satu eksemplar.
- Petugas mengisi tanggal jatuh tempo pada setiap transaksi; tidak ada durasi pinjam tetap yang ditetapkan sistem.
- Laporan utama hanya menampilkan peminjaman yang belum dikembalikan dan sudah melewati tanggal jatuh tempo.
- Hari terlambat dihitung dalam hari kalender. Tanggal jatuh tempo sendiri dihitung 0 hari terlambat.
- Denda tidak termasuk MVP.
- Perubahan data disimpan di `localStorage` pada browser/perangkat yang sama.

## A. Tujuan

### Latar belakang masalah

Klien mencatat kegiatan perpustakaan secara manual. Cara tersebut berpotensi membuat petugas perlu memeriksa catatan satu per satu untuk menemukan peminjaman yang sudah melewati tanggal jatuh tempo. Kondisi ini perlu dikonfirmasi lebih lanjut dengan klien; PRD ini menggunakan laporan keterlambatan sebagai kebutuhan utama demo yang telah dipilih.

### Tujuan pembuatan website

Membuat demo website sederhana yang memperlihatkan bagaimana data buku, anggota, peminjaman, dan pengembalian dapat dikelola serta bagaimana peminjaman yang terlambat dapat ditemukan dengan cepat.

### Masalah yang ingin diselesaikan

- Petugas kesulitan melihat peminjaman yang belum dikembalikan dan sudah melewati tanggal jatuh tempo.
- Catatan buku, anggota, dan transaksi perlu disusun agar lebih mudah dicari dan diperiksa.
- Klien memerlukan gambaran alur digital sebelum memutuskan kebutuhan sistem operasional.

### Indikator keberhasilan MVP

- Petugas dapat menambah dan mengubah data buku serta anggota.
- Petugas dapat mencatat peminjaman dan pengembalian dengan validasi stok.
- Laporan hanya menampilkan peminjaman aktif yang terlambat dan menunjukkan jumlah hari keterlambatannya.
- Perubahan data tetap ada setelah halaman dimuat ulang pada browser yang sama.
- Semua skenario pengujian utama pada bagian F berhasil.
- Demo dapat dijalankan secara lokal dan nyaman digunakan pada desktop maupun ponsel.

## B. Pengguna

### Target pengguna utama

Petugas perpustakaan umum yang mengelola koleksi dan transaksi peminjaman. Demo ditujukan untuk membantu klien menilai alur dan tampilan, bukan untuk menggantikan sistem operasional.

### Kebutuhan pengguna

| Pengguna | Kebutuhan |
|---|---|
| Petugas perpustakaan | Melihat ringkasan, mencari data buku/anggota, mencatat pinjam dan kembali, serta menemukan peminjaman terlambat. |
| Klien/pengelola | Menilai apakah alur demo sesuai dengan cara kerja perpustakaan dan memberikan masukan. |

### Hak dan batasan penggunaan

- Tidak ada login atau pembagian hak akses. Siapa pun yang dapat membuka browser dapat menggunakan data demo pada browser tersebut.
- Tidak ada dukungan akses bersamaan oleh beberapa petugas.
- Jangan memasukkan data pribadi atau data transaksi nyata yang sensitif.
- Tidak ada perhitungan atau pencatatan denda.

### Asumsi lingkungan penggunaan

- Website dijalankan lokal menggunakan satu browser dan satu profil browser.
- Beberapa petugas dapat mencoba demo secara bergantian pada perangkat yang sama, tetapi perubahan tidak dibagikan ke perangkat lain.
- Data disimpan di `localStorage`; data dapat hilang jika penyimpanan browser dihapus atau browser/perangkat bermasalah.
- Penggunaan nyata oleh beberapa petugas memerlukan penyimpanan bersama, pencadangan, dan pengaturan akses yang tidak termasuk proyek ini.

## C. Alur Pengguna

```mermaid
flowchart TD
    A[Buka website lokal] --> B[Dashboard]
    B --> C{Pilih aktivitas}
    C --> D[Kelola buku]
    C --> E[Kelola anggota]
    C --> F[Catat peminjaman]
    C --> G[Proses pengembalian]
    C --> H[Lihat laporan keterlambatan]
    D --> B
    E --> B
    F --> B
    G --> B
    H --> B
```

### Melihat dashboard

1. Petugas membuka website.
2. Dashboard menampilkan jumlah judul, jumlah eksemplar yang tersedia, peminjaman aktif, dan peminjaman terlambat.
3. Petugas memilih menu yang diperlukan.

### Mengelola data buku

1. Petugas membuka menu **Buku**.
2. Petugas mencari buku atau memilih tambah buku.
3. Petugas mengisi judul, penulis, dan jumlah eksemplar.
4. Sistem memvalidasi data lalu menyimpan perubahan di browser.

### Mengelola data anggota

1. Petugas membuka menu **Anggota**.
2. Petugas mencari anggota atau menambah anggota menggunakan nama.
3. Sistem menyimpan perubahan di browser.

### Mencatat peminjaman

1. Petugas memilih anggota dan judul buku.
2. Petugas mengisi tanggal pinjam dan tanggal jatuh tempo.
3. Sistem memastikan data valid dan jumlah tersedia sekurang-kurangnya satu.
4. Jika berhasil, satu peminjaman aktif tercatat dan jumlah tersedia berkurang satu.

### Memproses pengembalian

1. Petugas memilih peminjaman yang masih aktif.
2. Petugas menjalankan tindakan **Kembalikan**.
3. Sistem mencatat tanggal pengembalian dan menutup peminjaman aktif.
4. Jumlah tersedia untuk judul tersebut bertambah satu.

### Melihat laporan

1. Petugas membuka menu **Keterlambatan**.
2. Sistem menampilkan peminjaman yang belum dikembalikan dan tanggal jatuh temponya telah lewat.
3. Setiap baris menampilkan nama anggota, judul buku, tanggal jatuh tempo, dan jumlah hari terlambat.
4. Peminjaman yang sudah dikembalikan tidak ditampilkan dalam laporan ini.

## D. Fitur MVP

### Fitur wajib

| Fitur | Tujuan dan cara kerja | Input dan output | Validasi dan kondisi khusus |
|---|---|---|---|
| Dashboard | Menampilkan ringkasan judul, eksemplar tersedia, peminjaman aktif, dan peminjaman terlambat. Nilai dihitung dari data lokal. | Tidak ada input. Output berupa kartu ringkasan dan tautan ke daftar terkait. | Data kosong ditampilkan sebagai nilai 0 dengan petunjuk untuk mulai mengisi data. Angka tidak boleh dihitung dari data transaksi yang tidak valid. |
| Data buku | Menambah, melihat, mengubah, mencari, dan menghapus data buku. | Judul, penulis, dan jumlah seluruh eksemplar. Output berupa daftar buku beserta jumlah tersedia dan sedang dipinjam. | Judul wajib diisi; jumlah harus bilangan bulat tidak negatif. Jumlah seluruh eksemplar tidak boleh lebih kecil daripada jumlah yang sedang dipinjam. Penghapusan buku yang terkait transaksi diblokir sebagai asumsi sementara agar riwayat tidak rusak; konfirmasikan dengan klien. |
| Data anggota | Menambah, melihat, mengubah, mencari, dan menghapus data anggota. | Nama anggota. Sistem membuat ID internal untuk membedakan data. Output berupa daftar anggota. | Nama wajib diisi. ID internal tidak boleh digunakan oleh anggota lain. Penghapusan anggota yang terkait transaksi diblokir sebagai asumsi sementara agar riwayat tidak rusak; konfirmasikan dengan klien. |
| Peminjaman | Mencatat peminjaman satu eksemplar dari satu judul untuk satu anggota. | Anggota, buku, tanggal pinjam, dan tanggal jatuh tempo. Output berupa peminjaman aktif. | Semua pilihan wajib tersedia; tanggal harus valid; stok tersedia minimal satu. Tanggal jatuh tempo tidak boleh sebelum tanggal pinjam. Penolakan transaksi harus menjelaskan alasannya. |
| Pengembalian | Menutup peminjaman aktif dan mengembalikan satu eksemplar ke jumlah tersedia. | Peminjaman aktif yang dipilih. Output berupa transaksi dengan tanggal pengembalian. | Transaksi yang sudah dikembalikan tidak dapat dikembalikan lagi. Jika penyimpanan gagal, sistem tidak boleh menampilkan pesan sukses. |
| Laporan keterlambatan | Menemukan peminjaman aktif yang lewat jatuh tempo. | Tidak ada input wajib. Output berupa nama anggota, judul buku, tanggal jatuh tempo, dan hari terlambat. | Hanya transaksi yang belum dikembalikan dan melewati tanggal jatuh tempo yang masuk laporan. Laporan kosong menampilkan pesan yang jelas. |
| Penyimpanan lokal | Menyimpan data demo pada browser yang sama agar tetap ada setelah halaman dimuat ulang. | Perubahan pada data buku, anggota, dan transaksi. | Tampilkan pesan jika data tidak dapat dibaca atau disimpan. Tidak ada sinkronisasi atau pencadangan. |

### Fitur yang tidak termasuk MVP

- Login, autentikasi, atau beberapa peran pengguna.
- Penggunaan serentak oleh beberapa petugas/perangkat.
- Denda atau tarif biaya apa pun.
- Perpanjangan, reservasi, atau pembatalan peminjaman.
- Batas maksimum buku yang dapat dipinjam anggota; kebijakan klien belum tersedia.
- Riwayat laporan keterlambatan untuk transaksi yang sudah dikembalikan.
- Barcode, notifikasi WhatsApp/email, pembayaran, integrasi eksternal, atau aplikasi seluler.
- Ekspor/impor data, sinkronisasi, pencadangan otomatis, hosting, dan database.
- Pengadaan, katalog standar, multi-cabang, dan modul perpustakaan tingkat lanjut.

## E. Rumus Perhitungan

Semua tanggal diproses sebagai **tanggal kalender lokal**, bukan selisih jam. Implementasi harus menghindari perubahan tanggal akibat konversi zona waktu.

### 1. Eksemplar sedang dipinjam

- **Variabel:** `PeminjamanAktifJudul` = jumlah transaksi untuk suatu judul yang belum memiliki tanggal pengembalian.
- **Satuan:** eksemplar.
- **Rumus:**

  `EksemplarSedangDipinjam = jumlah PeminjamanAktifJudul`

- Setiap transaksi hanya mewakili satu eksemplar.
- Transaksi yang telah dikembalikan tidak dihitung.
- Nilai transaksi yang tidak valid tidak boleh diam-diam dimasukkan ke perhitungan.

### 2. Eksemplar tersedia

- **Variabel:** `JumlahSeluruhEksemplar` = jumlah eksemplar fisik pada data buku.
- **Satuan:** eksemplar.
- **Rumus:**

  `EksemplarTersedia = JumlahSeluruhEksemplar - EksemplarSedangDipinjam`

- **Contoh:** sebuah judul memiliki 5 eksemplar dan 2 transaksi aktif. Tersedia `5 - 2 = 3 eksemplar`.
- Nilai jumlah seluruh eksemplar harus bilangan bulat tidak negatif.
- Jika hasil kurang dari nol, data tidak konsisten: tampilkan error dan jangan melanjutkan transaksi terkait.
- Nilai kosong atau bukan angka ditolak; tidak diubah otomatis menjadi 0.

### 3. Hari keterlambatan

- **Variabel:** `HariIni` = tanggal lokal saat laporan dibuka; `TanggalJatuhTempo` = tanggal pada transaksi.
- **Satuan:** hari kalender.
- **Rumus untuk peminjaman aktif:**

  `HariTerlambat = max(0, HariIni - TanggalJatuhTempo)`

- Tanggal jatuh tempo sendiri bernilai 0 hari terlambat. Hari setelahnya bernilai 1.
- **Contoh:** tanggal jatuh tempo 10 Desember 2026 dan tanggal laporan 18 Desember 2026 menghasilkan `18 - 10 = 8 hari terlambat`.
- Transaksi yang sudah dikembalikan tidak masuk laporan aktif, meskipun pengembaliannya terjadi setelah jatuh tempo.
- Tanggal kosong atau tidak valid menyebabkan transaksi ditandai bermasalah dan tidak ditampilkan sebagai hasil hitung yang seolah-olah benar.

### 4. Denda dan Rupiah

- Denda tidak termasuk MVP, sehingga **tidak ada rumus denda, tarif, periode denda, pembulatan, atau nilai Rupiah yang ditampilkan**.
- Format Rupiah baru diperlukan jika klien menyetujui fitur biaya pada versi berikutnya. Tidak ada tarif yang boleh diasumsikan.

## F. Contoh Kasus untuk Pengujian

Gunakan tanggal laporan tetap **18 Desember 2026** untuk skenario tanggal agar hasilnya dapat diuji berulang.

| Skenario | Input dan langkah pengujian | Hasil yang diharapkan |
|---|---|---|
| Skenario normal | Tambahkan buku “Contoh Buku A” dengan 2 eksemplar dan anggota “Rina”. Buka dashboard. | Data tersimpan; tersedia 2 eksemplar; peminjaman aktif dan terlambat bernilai 0. |
| Data tidak valid | Coba menyimpan judul kosong, nama anggota kosong, stok `-1`, stok pecahan, dan tanggal tidak valid. | Sistem menolak masing-masing input dan menjelaskan kesalahannya; tidak ada data setengah tersimpan. |
| Stok habis | Buat buku dengan 1 eksemplar; pinjamkan eksemplar itu; coba buat pinjaman lain untuk judul yang sama. | Pinjaman pertama berhasil. Pinjaman kedua ditolak karena stok tersedia 0. |
| Peminjaman berhasil | Buku tersedia 2 eksemplar; buat pinjaman satu eksemplar dengan tanggal pinjam 1 Desember dan jatuh tempo 20 Desember 2026. | Transaksi aktif terbentuk; jumlah tersedia menjadi 1; transaksi belum masuk laporan keterlambatan pada 18 Desember. |
| Pengembalian tepat waktu | Buat pinjaman dengan jatuh tempo 10 Desember 2026; proses pengembalian pada 8 Desember 2026. | Transaksi ditutup, satu eksemplar kembali tersedia, dan transaksi tidak muncul pada laporan keterlambatan. |
| Pengembalian terlambat/laporan aktif | Buat pinjaman yang belum dikembalikan dengan jatuh tempo 10 Desember 2026; buka laporan pada 18 Desember 2026. | Laporan menunjukkan anggota, buku, tanggal jatuh tempo, dan 8 hari terlambat. Setelah transaksi dikembalikan, transaksi tidak lagi muncul di laporan aktif. |
| Perhitungan denda | Periksa laporan dan formulir peminjaman/pengembalian. | Tidak ada tarif atau nilai denda yang dihitung maupun ditampilkan; denda berada di luar MVP. |
| Perubahan data | Ubah penulis atau jumlah eksemplar sebuah buku yang tidak menyebabkan stok total lebih kecil dari jumlah sedang dipinjam. | Perubahan tersimpan dan tampil pada daftar serta dashboard yang relevan. |
| Penghapusan data | Hapus buku/anggota yang belum digunakan dalam transaksi; lalu coba menghapus data yang memiliki riwayat transaksi. | Data yang tidak terkait transaksi dapat dihapus. Penghapusan data yang terkait transaksi diblokir dengan penjelasan; riwayat tidak hilang. Ini aturan sementara yang harus dikonfirmasi ke klien. |
| Penyimpanan lokal | Tambahkan buku dan transaksi, muat ulang halaman pada browser yang sama, lalu hapus data situs/browser dan buka kembali. | Sebelum penghapusan, data tetap tersedia setelah muat ulang. Setelah data browser dihapus, aplikasi menampilkan keadaan kosong dan tidak mengklaim data berhasil dipulihkan. |
| Tanggal jatuh tempo hari ini | Buat peminjaman aktif dengan tanggal jatuh tempo sama dengan tanggal laporan. | Hari terlambat = 0 dan transaksi belum masuk laporan terlambat. |
| Penyimpanan gagal | Simulasikan `localStorage` tidak tersedia atau penulisan gagal. | Pengguna melihat pesan gagal yang jelas; aplikasi tidak mengonfirmasi penyimpanan berhasil. |

## G. Tech Stack

| Teknologi | Fungsi | Alasan |
|---|---|---|
| JavaScript | Bahasa untuk perilaku interaktif website. | Sesuai preferensi pemula dan tidak memerlukan belajar sintaks tipe tambahan. |
| Next.js | Kerangka kerja berbasis React untuk menyusun halaman dan menjalankan website. | Telah ditetapkan sebagai framework proyek; gunakan App Router dan fitur seperlunya saja. |
| Tailwind CSS | Menata warna, jarak, ukuran, dan responsivitas melalui kelas CSS. | Telah ditetapkan dan membantu membuat tampilan konsisten tanpa menulis banyak file CSS. |
| `localStorage` | Penyimpanan sederhana di browser untuk data demo. | Tidak membutuhkan backend atau layanan eksternal. Hanya satu browser/perangkat dan tidak setara database. |
| Node.js dan npm | Node.js menjalankan alat pengembangan; npm memasang dependensi dan menjalankan perintah proyek. | Diperlukan untuk pengembangan Next.js lokal. |

### Dependensi

Gunakan dependensi yang disediakan oleh proyek Next.js dan hindari library tambahan kecuali benar-benar diperlukan. Ikon dapat memakai teks atau ikon sederhana tanpa menambah paket khusus.

### Menjalankan proyek secara lokal

Jika proyek belum dibuat, jalankan perintah berikut dari folder induk tempat proyek akan dibuat:

```powershell
npx create-next-app@latest perpustakaan-mini --js --tailwind --eslint --app --use-npm
cd perpustakaan-mini
npm run dev
```

Kemudian buka `http://localhost:3000` di browser. Jika proyek sudah dibuat, buka terminal pada folder yang memiliki `package.json`, jalankan `npm install` jika dependensi belum tersedia, lalu `npm run dev`.

Karena `localStorage` hanya tersedia di browser, bagian yang membacanya harus berjalan pada komponen sisi-klien Next.js. Halaman tetap dapat menampilkan kerangka awal sebelum data browser selesai dimuat.

### Pengembangan online berikutnya

Online/hosting bukan bagian dari MVP. Sebelum digunakan sungguhan oleh beberapa petugas, perlu desain penyimpanan bersama, autentikasi/otorisasi, pencadangan, privasi, dan proses pemulihan data. Memublikasikan demo saat ini tidak mengubah keterbatasan penyimpanan lokal.

## H. Gaya Tampilan

### Konsep visual

Tampilan bersih, ramah, dan profesional. Gunakan label yang menjelaskan tindakan secara langsung, bukan istilah teknis.

### Warna dan tipografi

- Warna utama: hijau tua `#166534` untuk identitas dan tombol utama.
- Latar: putih `#FFFFFF` dan abu-abu sangat muda `#F8FAFC`.
- Teks utama: abu-abu gelap `#1F2937`.
- Status terlambat: merah `#B91C1C` dengan label teks, bukan warna saja.
- Status berhasil: hijau `#15803D`.
- Gunakan font sans-serif sistem agar tidak memerlukan font eksternal.

### Komponen

- **Tombol:** label kerja jelas, seperti “Tambah Buku”, “Simpan”, “Pinjam”, dan “Kembalikan”.
- **Kartu:** ringkasan dashboard memiliki judul, angka, dan keterangan.
- **Tabel:** judul kolom jelas, baris mudah dibaca, aksi tidak hanya ditandai ikon.
- **Formulir:** label selalu tampak; validasi tampil dekat kolom terkait.
- **Pesan:** keberhasilan, keadaan kosong, dan error memakai teks yang menjelaskan apa yang terjadi serta tindakan berikutnya.

### Struktur navigasi dan dashboard

Navigasi utama: **Dashboard**, **Buku**, **Anggota**, **Peminjaman**, dan **Keterlambatan**. Dashboard menempatkan kartu jumlah judul, eksemplar tersedia, pinjaman aktif, dan pinjaman terlambat di bagian atas. Di bawahnya dapat ditampilkan daftar singkat peminjaman yang perlu diperiksa.

### Responsivitas

- Desktop: navigasi samping dan tabel dengan kolom lengkap.
- Ponsel: navigasi ringkas dan baris tabel ditata sebagai kartu atau dapat digulir horizontal tanpa memotong aksi penting.
- Formulir menggunakan satu kolom pada layar sempit.
- Status terlambat harus tetap dapat dikenali tanpa hanya mengandalkan warna.

### Tampilan kosong, berhasil, dan error

- **Kosong:** jelaskan bahwa data belum tersedia dan tampilkan tombol untuk menambahkan data jika relevan.
- **Berhasil:** tampilkan konfirmasi setelah penyimpanan benar-benar sukses.
- **Error:** tampilkan penyebab yang dapat dipahami, pertahankan input pengguna jika memungkinkan, dan jangan menampilkan status sukses palsu.

## I. Di Luar Cakupan

- Database, backend, API, dan layanan eksternal.
- Login, autentikasi, otorisasi, dan multi-user.
- Sinkronisasi antarperangkat atau penggunaan bersama secara daring.
- Hosting dan domain untuk tahap awal.
- Pembayaran, denda, tarif, atau laporan keuangan.
- Batas pinjaman per anggota, masa pinjam baku, perpanjangan, atau reservasi.
- Barcode/RFID, notifikasi, katalog publik, dan integrasi sistem perpustakaan lain.
- Pencadangan/pemulihan otomatis dan ekspor/impor.
- Keamanan atau ketersediaan tingkat produksi untuk data perpustakaan nyata.

## J. Kriteria Selesai

- [ ] Proyek Next.js dapat dijalankan secara lokal.
- [ ] Halaman utama dan navigasi dapat dibuka.
- [ ] Dashboard menampilkan angka sesuai data yang tersimpan.
- [ ] Buku dapat ditambah, dicari, diubah, dan dihapus sesuai validasi.
- [ ] Anggota dapat ditambah, dicari, diubah, dan dikelola tanpa menghapus riwayat transaksi diam-diam.
- [ ] Peminjaman memerlukan anggota, buku, tanggal valid, dan stok tersedia.
- [ ] Pengembalian menutup transaksi dan memperbarui jumlah tersedia.
- [ ] Laporan keterlambatan hanya menampilkan transaksi aktif yang melewati jatuh tempo.
- [ ] Jumlah hari terlambat sesuai rumus kalender yang disepakati.
- [ ] Tidak ada denda atau nilai Rupiah yang dihitung pada MVP.
- [ ] Data tersimpan setelah muat ulang pada browser yang sama.
- [ ] Kegagalan penyimpanan ditampilkan dengan jelas.
- [ ] Tampilan responsif pada desktop dan ponsel.
- [ ] Tidak ada error penting di browser console selama alur utama.
- [ ] Semua skenario pengujian utama pada bagian F berhasil.
- [ ] Batasan penyimpanan lokal dan penggunaan satu perangkat dijelaskan kepada klien.

## Asumsi yang masih perlu dikonfirmasi kepada klien

1. **Tanggal pinjam dan pengembalian:** apakah tanggal pinjam dan tanggal kembali otomatis memakai tanggal lokal hari ini, atau perlu bisa diisi/diubah petugas? Tanggal jatuh tempo tetap diisi petugas sesuai keputusan yang sudah disepakati.
2. **Tanggal tidak konsisten:** rancangan sementara menolak tanggal jatuh tempo yang lebih awal dari tanggal pinjam. Konfirmasikan bahwa aturan ini sesuai.
3. **Penghapusan data terkait transaksi:** rancangan sementara memblokir penghapusan buku atau anggota yang sudah dirujuk transaksi, demi menjaga riwayat. Konfirmasikan apakah klien menghendaki cara lain.
4. **Batas pinjaman per anggota:** tidak ada batas yang diterapkan karena kebijakannya belum tersedia. Konfirmasikan sebelum sistem operasional dibuat.
5. **Data demo:** rekomendasinya gunakan data contoh dan tidak memasukkan data nyata anggota. Pastikan klien menyetujui batas ini.

Aturan tanggal kedaluwarsa manual, perhitungan hari kalender untuk laporan aktif, stok berupa jumlah per judul, satu eksemplar per transaksi, dan tidak adanya denda sudah disepakati untuk demo ini; hal-hal tersebut tidak diulang sebagai asumsi.
