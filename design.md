# Design — Sistem Informasi Perpustakaan Mini

**Acuan kebutuhan:** [PRD.md](./PRD.md)  
**Status:** Rancangan UI/UX untuk demo lokal  
**Platform:** Website responsif, Bahasa Indonesia

## A. Design Direction

Rancang antarmuka yang modern, minimalis, bersih, dan profesional, tetapi tetap terasa hangat dan mudah dipahami petugas perpustakaan. Prioritaskan keterbacaan daftar transaksi dan akses cepat ke laporan keterlambatan.

Gunakan komposisi dashboard pada gambar referensi sebagai inspirasi: navigasi di sisi kiri, kartu ringkasan di bagian atas, daftar peminjaman sebagai area utama, dan ringkasan keterlambatan di sisi kanan. Gunakan hanya struktur visualnya; **jangan menyalin angka, tanggal, nama orang, atau judul buku dari gambar**. Gunakan palet warna yang ditentukan dalam dokumen ini.

Palet khusus dalam brief ini menggantikan rekomendasi warna hijau pada bagian H PRD. Perubahan ini hanya untuk tampilan; aturan dan cakupan produk tetap mengikuti PRD.

## B. Design System

### Warna

Proporsi 60/30/10 adalah panduan visual, bukan batas piksel yang harus dihitung.

| Peran | Warna | Penggunaan |
|---|---|---|
| Background utama — sekitar 60% | Warm Cream `#FAF7F2` | Latar area konten dan halaman. |
| Surface/kartu — sekitar 30% | Soft Sand `#EFECE6` | Kartu ringkasan, panel, baris formulir, dan permukaan sekunder. |
| Warna utama/header | Espresso Brown `#4A3B32` | Sidebar, header, judul penting, dan navigasi aktif dengan kontras yang memadai. |
| Aksen — sekitar 10% | Terracotta `#C86D51` | Tombol aksi utama, penanda fokus visual, dan tautan aksi penting. Gunakan teks gelap agar mudah dibaca. |
| Teks utama | Charcoal Dark `#231F1E` | Judul, isi, label, dan nilai utama. |
| Teks sekunder | Muted Brown `#756B64` | Keterangan, metadata, dan bantuan formulir. |
| Garis/border | Sand Border `#D8D0C6` | Batas input, kartu, pemisah, dan tabel. |
| Permukaan putih | `#FFFFFF` | Modal, input, dan panel yang memerlukan pemisahan dari latar. |

### Warna status

| Status | Warna teks/ikon | Latar badge | Penggunaan |
|---|---|---|---|
| Berhasil | `#38664B` | `#E5EFE7` | Data tersimpan atau tindakan berhasil. |
| Aktif | `#526777` | `#E8EEF1` | Peminjaman belum jatuh tempo dan belum dikembalikan. |
| Terlambat | `#A33E35` | `#F7E7E4` | Peminjaman aktif yang sudah melewati jatuh tempo. |
| Peringatan | `#8A5A24` | `#F5EDDF` | Perhatian yang tidak menyatakan kegagalan. |
| Error | `#A33E35` | `#F7E7E4` | Validasi gagal atau data tidak dapat disimpan. |

Warna status selalu disertai teks atau ikon bermakna; jangan mengandalkan warna saja.

### Tipografi dan ukuran

Gunakan tumpukan font sans-serif sistem (misalnya `ui-sans-serif, system-ui, sans-serif`) agar tidak memerlukan font eksternal.

| Elemen | Ukuran desktop | Ukuran mobile | Gaya |
|---|---:|---:|---|
| Judul halaman | 30–32 px | 26–28 px | Tebal, Charcoal/Espresso. |
| Judul bagian | 20–24 px | 18–20 px | Semibold. |
| Judul kartu | 14–16 px | 14–16 px | Medium, teks sekunder. |
| Angka ringkasan | 28–36 px | 26–32 px | Tebal, mudah dipindai. |
| Isi dan kontrol | 14–16 px | 14–16 px | Normal; jangan lebih kecil dari 14 px untuk informasi penting. |
| Label dan bantuan | 12–14 px | 12–14 px | Kontras cukup dan tidak menjadi satu-satunya petunjuk. |

### Spacing, radius, dan shadow

- Gunakan skala jarak berbasis 4 px: `4`, `8`, `12`, `16`, `24`, `32`, dan `40` px.
- Jarak antarkelompok konten: 24–32 px di desktop dan 16–24 px di mobile.
- Radius input dan tombol: 8 px; kartu dan modal: 12–16 px; badge: pill.
- Gunakan border tipis sebagai pemisah utama. Shadow kartu/modal lembut dan tidak mencolok.
- Hindari dekorasi yang mengurangi ruang untuk tabel dan informasi transaksi.

### Ikon dan kontrol

- Gunakan ikon sederhana dengan gaya outline yang konsisten.
- Ikon dekoratif harus memiliki label teks yang jelas; aksi penting tidak boleh hanya berupa ikon.
- Hindari menambahkan paket ikon hanya untuk ikon dasar; gunakan SVG sederhana atau ikon teks yang sudah tersedia.
- Tombol utama memakai Terracotta dengan teks Charcoal; tombol sekunder memakai latar transparan/Soft Sand dan border.
- Input memakai latar putih, border Sand, label di atas kolom, dan fokus yang terlihat jelas.

## C. Layout Website

### Sidebar kiri

**Isi:** logo sederhana berbentuk buku, nama **Perpustakaan Mini**, lalu navigasi:

1. Dashboard
2. Buku
3. Anggota
4. Peminjaman
5. Keterlambatan

Pada desktop, sidebar selebar kira-kira 240–260 px dan membentang sepanjang tinggi layar. Gunakan Espresso Brown sebagai bidang utama, teks terang dengan kontras memadai, serta penanda aktif Soft Sand atau Terracotta yang tidak mengurangi keterbacaan.

### Area konten utama

- Sisakan area konten yang luas untuk tabel.
- Setiap halaman berisi judul, deskripsi satu kalimat, dan tombol aksi utama bila relevan.
- Gunakan header halaman yang konsisten; hindari menambahkan profil pengguna, menu login, atau informasi akun.
- Pada dashboard desktop, tata kartu ringkasan di bagian atas. Letakkan tabel peminjaman terbaru sebagai area utama dan ringkasan keterlambatan di panel sebelahnya.

### Perilaku navigasi lintas ukuran layar

- **Desktop:** sidebar tetap terlihat dan menu aktif mudah dikenali.
- **Tablet:** sidebar dapat dipersempit atau dijadikan panel yang bisa dibuka/tutup.
- **Mobile:** sidebar menjadi drawer yang dibuka melalui tombol menu; setelah memilih menu, drawer ditutup. Area konten menggunakan satu kolom.
- Pastikan tombol menu, tautan navigasi, modal, dan kontrol dapat digunakan dengan keyboard serta memiliki fokus yang terlihat.

## D. Rancangan Setiap Halaman

### 1. Dashboard

**Header:** judul “Dashboard” dan deskripsi singkat yang membantu petugas memahami isi ringkasan.

**Kartu ringkasan:**

- Total judul.
- Eksemplar tersedia.
- Peminjaman aktif.
- Peminjaman terlambat.

Nilai kartu harus dihitung dari data lokal sesuai PRD; jangan menampilkan angka statis atau data dari gambar referensi.

**Konten utama:**

- Tabel peminjaman terbaru dengan kolom anggota, judul buku, tanggal pinjam, jatuh tempo, dan status.
- Panel “Perlu diperhatikan” yang merangkum peminjaman aktif yang terlambat dan jumlah hari terlambat.
- Tautan menuju daftar peminjaman atau laporan keterlambatan.
- Jika belum ada data, tampilkan keadaan kosong dan tombol untuk memulai alur yang sesuai.

Pada layar kecil, kartu ringkasan menjadi susunan satu atau dua kolom; tabel dapat berubah menjadi kartu transaksi atau digulir horizontal dengan petunjuk yang jelas.

### 2. Halaman Buku

- Header **Buku**, deskripsi singkat, dan tombol **Tambah Buku**.
- Search input untuk mencari judul atau penulis.
- Tabel: judul, penulis, jumlah seluruh eksemplar, sedang dipinjam, tersedia, dan aksi.
- Form tambah/edit berisi judul, penulis, dan jumlah seluruh eksemplar.
- Jumlah sedang dipinjam dan tersedia ditampilkan sebagai nilai hasil perhitungan; bukan kolom yang diedit langsung.
- Aksi edit membuka formulir dengan nilai saat ini. Aksi hapus meminta konfirmasi.
- Jika data terhubung dengan transaksi, ikuti aturan penghapusan di PRD yang masih berstatus asumsi dan jangan menghapus riwayat diam-diam.
- Data kosong dan hasil pencarian tanpa kecocokan menggunakan pesan yang berbeda.

### 3. Halaman Anggota

- Header **Anggota**, deskripsi, tombol **Tambah Anggota**, dan pencarian nama.
- Tabel ringkas: nama, ID internal bila berguna untuk membedakan anggota, dan aksi edit/hapus.
- Form tambah/edit minimal meminta nama. Jangan menambah kolom nomor telepon atau data pribadi lain tanpa persetujuan kebutuhan.
- Dialog hapus menyebut konsekuensi secara jelas; apabila ada transaksi terkait, ikuti aturan yang disepakati sebelum menghapus.

### 4. Halaman Peminjaman

- Header **Peminjaman**, tombol **Tambah Peminjaman**, dan daftar transaksi.
- Tabel: anggota, judul buku, tanggal pinjam, tanggal jatuh tempo, status, dan aksi.
- Form peminjaman memilih anggota dan judul buku, memperlihatkan jumlah tersedia, serta meminta tanggal pinjam dan tanggal jatuh tempo.
- Pilihan buku yang stoknya habis tidak dapat dipilih. Pesan validasi menjelaskan alasannya.
- Status **Aktif** dan **Terlambat** mengikuti PRD. Status tidak boleh mengandalkan warna saja.
- Transaksi aktif memiliki aksi **Kembalikan**. Sebelum diproses, tampilkan konfirmasi yang menyebut buku yang akan dikembalikan.
- Transaksi yang telah dikembalikan tidak menampilkan aksi pengembalian kedua.

### 5. Halaman Keterlambatan

- Header **Keterlambatan** dengan keterangan bahwa daftar berisi peminjaman yang belum kembali dan melewati tanggal jatuh tempo.
- Daftar berisi nama anggota, judul buku, tanggal jatuh tempo, jumlah hari terlambat, dan aksi **Lihat detail**.
- Aksi detail hanya menampilkan data transaksi yang sudah ada; tidak memperkenalkan perhitungan atau tindakan baru.
- Urutkan kasus paling lama terlambat di atas agar mudah diprioritaskan.
- Jika tidak ada transaksi terlambat, tampilkan pesan bahwa tidak ada peminjaman aktif yang terlambat.
- Jangan menampilkan denda, nominal biaya, atau riwayat keterlambatan transaksi yang sudah dikembalikan.

## E. Komponen UI

| Komponen | Aturan penggunaan |
|---|---|
| Sidebar | Navigasi utama; menu aktif terlihat dan memiliki label teks. |
| Header halaman | Judul, keterangan singkat, dan aksi utama kontekstual. |
| Stat Card | Label metrik, nilai hasil data, dan ikon sederhana; tanpa angka contoh permanen. |
| Data Table | Header kolom tetap jelas, status dapat dibaca, aksi memiliki label/tooltip yang aksesibel. |
| Search Input | Label atau placeholder yang jelas dan tombol hapus pencarian bila diperlukan. |
| Form Input | Label di luar kolom, bantuan opsional, validasi dekat kolom. |
| Modal/Dialog | Untuk formulir atau konfirmasi yang singkat; fokus keyboard terjaga, dapat ditutup dengan tombol yang jelas. |
| Confirmation Dialog | Menjelaskan tindakan dan konsekuensinya; tombol batal lebih aman dari salah tekan. |
| Status Badge | Badge untuk Aktif, Terlambat, atau Berhasil; selalu disertai teks. |
| Empty State | Menjelaskan data yang belum ada dan memberi aksi berikutnya bila relevan. |
| Error Message | Menjelaskan masalah dan cara pengguna melanjutkan; jangan menampilkan konfirmasi sukses palsu. |
| Success Message | Konfirmasi singkat setelah perubahan benar-benar tersimpan. |

Gunakan komponen bersama hanya ketika pola tampilannya memang berulang. Jangan membangun sistem komponen kompleks untuk demo ini.

## F. Responsivitas

| Ukuran | Perilaku |
|---|---|
| Desktop | Sidebar tetap di kiri; kartu ringkasan empat kolom bila ruang cukup; dashboard membagi area tabel dan ringkasan terlambat. |
| Tablet | Sidebar dapat dipersempit/dibuka; kartu ringkasan dua kolom; tabel tetap dapat dibaca tanpa memampatkan teks terlalu jauh. |
| Mobile | Sidebar berupa drawer; konten satu kolom; kartu ringkasan satu atau dua kolom; formulir satu kolom dengan tombol lebar yang mudah disentuh. |

Untuk tabel lebar, pilih tampilan kartu pada dashboard atau gulir horizontal pada daftar yang memiliki banyak kolom. Jangan menyembunyikan tanggal jatuh tempo, status, atau aksi utama pada layar kecil.

## G. UX dan Interaksi

- **Form:** tombol tambah membuka modal atau panel; pada layar kecil formulir menggunakan panel hampir penuh layar. Edit memakai formulir yang sama dengan nilai terisi.
- **Validasi:** validasi saat kolom selesai diisi dan saat kirim. Pesan diletakkan dekat kolom; input lain tetap dipertahankan jika ada error.
- **Penghapusan:** selalu minta konfirmasi. Jika penghapusan dilarang karena transaksi terkait, jelaskan sebab dan jangan menawarkan tindakan yang akan merusak riwayat.
- **Sukses:** tampilkan pesan setelah `localStorage` berhasil ditulis.
- **Error:** tampilkan pesan yang menjelaskan kegagalan validasi atau penyimpanan. Jangan menganggap perubahan berhasil jika penyimpanan gagal.
- **Data kosong:** tampilkan penjelasan dan aksi yang sesuai, bukan tabel kosong tanpa konteks.
- **Peminjaman:** setelah sukses, tampilkan konfirmasi dan perbarui angka stok serta daftar transaksi.
- **Pengembalian:** setelah sukses, tampilkan konfirmasi, ubah status transaksi, dan perbarui jumlah tersedia.
- **Laporan:** hitung keterlambatan dari tanggal kalender lokal sesuai rumus PRD.
- **Penyimpanan lokal:** perubahan hanya bertahan pada browser/perangkat yang sama. Jangan memberi kesan bahwa data tersinkron atau aman sebagai arsip operasional.
- **Fokus aksesibilitas:** gunakan label formulir, urutan tab logis, indikator fokus, teks status yang terbaca pembaca layar, dan kontras yang cukup.

## H. Batasan Desain

- Ikuti cakupan MVP dan aturan bisnis di PRD.
- Jangan merancang halaman login, pembayaran, denda, barcode, notifikasi, atau fitur yang dinyatakan di luar cakupan.
- Jangan menambahkan data anggota nyata, contoh angka permanen, atau isi gambar referensi ke desain.
- Jangan tampilkan nilai denda atau mata uang pada MVP karena tidak ada biaya yang dihitung.
- Jangan menyiratkan sinkronisasi, multi-user, pencadangan, atau penggunaan produksi.
- Aturan yang berstatus asumsi di PRD tetap perlu konfirmasi; rancangan visual tidak menjadikannya keputusan bisnis.
