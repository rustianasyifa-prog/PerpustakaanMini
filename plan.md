# Implementation Plan — Sistem Informasi Perpustakaan Mini

**Status:** Fondasi implementasi Tahap 1–3 telah dikerjakan. Gerbang asumsi bisnis Tahap 0 tetap terbuka; fitur yang bergantung padanya menunggu konfirmasi.
**Acuan:** [PRD.md](./PRD.md), [design.md](./design.md), dan [AGENTS.md](./AGENTS.md)

## 1. Gambaran Implementasi

Bangun website demo dengan Next.js App Router, JavaScript, dan Tailwind CSS. Aplikasi berjalan lokal dan menyimpan satu kumpulan data buku, anggota, serta peminjaman di `localStorage` browser.

Pendekatan teknis:

1. Gunakan satu layout bersama dengan sidebar di desktop dan navigasi drawer di mobile.
2. Buat halaman Dashboard, Buku, Anggota, Peminjaman, dan Keterlambatan.
3. Simpan data dalam satu objek JSON agar perubahan terkait dapat ditulis bersama.
4. Kelola data aplikasi melalui satu provider React sederhana agar halaman melihat keadaan yang sama selama aplikasi dibuka.
5. Turunkan jumlah eksemplar tersedia, status pinjaman, dan jumlah hari terlambat dari data transaksi; jangan menyimpan nilai ringkasan duplikat.
6. Tangani pembacaan/penulisan browser secara eksplisit, termasuk proses pemuatan awal dan error penyimpanan.
7. Gunakan komponen UI sederhana yang mengikuti palet dan perilaku pada `design.md`, tanpa dependency tambahan kecuali ada kebutuhan yang terbukti.

`localStorage` hanya tersedia di browser. Karena itu, akses penyimpanan dilakukan setelah halaman siap di sisi klien, bukan saat render server Next.js. Tampilkan keadaan pemuatan sebelum data dibaca supaya data kosong awal tidak menimpa data yang sudah tersimpan.

### Gerbang sebelum implementasi

PRD menandai sejumlah aturan sebagai asumsi. Sebelum mengimplementasikan perilaku yang terkait, minta keputusan pengguna/klien tentang:

- Apakah tanggal pinjam dan tanggal kembali memakai tanggal hari ini otomatis atau dapat diisi/diubah.
- Apakah tanggal jatuh tempo sebelum tanggal pinjam harus ditolak.
- Perilaku penghapusan buku/anggota yang memiliki transaksi.
- Apakah ada batas pinjaman per anggota.
- Penggunaan data contoh dan larangan memasukkan data nyata ke demo.

Rencana tidak menetapkan keputusan bisnis baru. Selama hal-hal tersebut belum dikonfirmasi, hindari implementasi yang bergantung padanya atau gunakan keputusan yang telah disetujui secara eksplisit di PRD saja.

## 2. Struktur Folder

Struktur awal sederhana tanpa direktori `src/`. Nama file mengikuti konvensi JavaScript Next.js.

```text
Perpustakaan Mini/
├── app/
│   ├── layout.js
│   ├── globals.css
│   ├── page.js
│   ├── buku/
│   │   └── page.js
│   ├── anggota/
│   │   └── page.js
│   ├── peminjaman/
│   │   └── page.js
│   └── keterlambatan/
│       └── page.js
├── components/
│   ├── layout/
│   │   ├── AppShell.js
│   │   ├── Sidebar.js
│   │   └── PageHeader.js
│   ├── ui/
│   │   ├── StatCard.js
│   │   ├── SearchInput.js
│   │   ├── StatusBadge.js
│   │   ├── EmptyState.js
│   │   ├── FeedbackMessage.js
│   │   └── ConfirmDialog.js
│   ├── books/
│   │   └── BookForm.js
│   ├── members/
│   │   └── MemberForm.js
│   ├── loans/
│   │   ├── LoanForm.js
│   │   └── ReturnDialog.js
│   └── LibraryProvider.js
├── lib/
│   ├── storage.js
│   ├── library.js
│   └── dates.js
├── PRD.md
├── design.md
├── AGENTS.md
└── plan.md
```

### Fungsi file dan folder penting

| Lokasi | Fungsi |
|---|---|
| `app/layout.js` | Root layout Next.js, metadata dasar, import stylesheet global, dan pembungkus provider aplikasi. |
| `app/globals.css` | Arahan Tailwind dan token/style global yang benar-benar diperlukan. |
| `app/page.js` | Halaman Dashboard pada rute `/`. |
| `app/buku/page.js` | Daftar, pencarian, tambah, edit, dan hapus buku. |
| `app/anggota/page.js` | Daftar, pencarian, tambah, edit, dan hapus anggota. |
| `app/peminjaman/page.js` | Daftar transaksi, form peminjaman, serta aksi pengembalian. |
| `app/keterlambatan/page.js` | Daftar peminjaman aktif yang terlambat dan tampilan detail data transaksi. |
| `components/layout/` | Kerangka aplikasi, sidebar, dan header halaman yang dipakai ulang. |
| `components/ui/` | Komponen visual umum yang dipakai di beberapa halaman. |
| `components/books/`, `members/`, `loans/` | Formulir atau dialog khusus fitur terkait. |
| `components/LibraryProvider.js` | Menyediakan data dan aksi CRUD/transaksi ke halaman melalui React Context. |
| `lib/storage.js` | Membaca, memvalidasi bentuk dasar, dan menulis data ke satu key `localStorage`. |
| `lib/library.js` | Aturan stok, status transaksi, validasi peminjaman, serta operasi data yang tidak bergantung pada UI. |
| `lib/dates.js` | Perbandingan tanggal kalender lokal dan perhitungan hari terlambat. |

Tambahkan file hanya jika implementasi membutuhkannya. Jangan membuat folder test, konfigurasi, atau abstraksi tambahan hanya untuk mengisi struktur.

## 3. Daftar Komponen

### Hubungan komponen

```text
app/layout.js
└── LibraryProvider
    └── AppShell
        ├── Sidebar
        └── Konten rute
            ├── PageHeader
            ├── Dashboard: StatCard + ringkasan/list transaksi
            ├── Buku: SearchInput + daftar buku + BookForm + ConfirmDialog
            ├── Anggota: SearchInput + daftar anggota + MemberForm + ConfirmDialog
            ├── Peminjaman: LoanForm + daftar transaksi + ReturnDialog
            └── Keterlambatan: daftar terlambat + StatusBadge + detail transaksi
```

### Komponen yang direncanakan

| Komponen | Tanggung jawab |
|---|---|
| `LibraryProvider` | Memuat data lokal sekali saat aplikasi siap, menyimpan state bersama, dan menyediakan operasi data untuk halaman. |
| `AppShell` | Mengatur sidebar, area konten utama, serta layout responsif. |
| `Sidebar` | Navigasi ke lima halaman MVP dan penanda halaman aktif. |
| `PageHeader` | Judul, deskripsi ringkas, dan aksi utama halaman. |
| `StatCard` | Menampilkan satu metrik dashboard dari data aktual. |
| `SearchInput` | Menerima kata pencarian; pencarian diterapkan pada data halaman yang relevan. |
| `StatusBadge` | Menampilkan status Aktif atau Terlambat dengan teks dan warna yang konsisten. |
| `EmptyState` | Menjelaskan keadaan tanpa data atau tanpa hasil pencarian. |
| `FeedbackMessage` | Menampilkan keberhasilan atau error tanpa pesan sukses palsu. |
| `ConfirmDialog` | Meminta konfirmasi sebelum tindakan hapus. |
| `BookForm` | Form tambah/edit sesuai field buku dalam PRD. |
| `MemberForm` | Form tambah/edit anggota. |
| `LoanForm` | Memilih anggota/buku, tanggal pinjam, dan jatuh tempo; menampilkan ketersediaan. |
| `ReturnDialog` | Mengonfirmasi pengembalian transaksi aktif. |

Tabel tiap fitur dapat dirender di halaman fitur masing-masing. Buat komponen tabel generik hanya jika pola nyata berulang tanpa menambah kompleksitas props yang berlebihan.

## 4. Struktur Data

### Bentuk penyimpanan

Simpan satu objek JSON pada key yang konsisten, misalnya `perpustakaan-mini:v1`:

```text
{
  "version": 1,
  "books": [],
  "members": [],
  "loans": []
}
```

Jika key belum ada, aplikasi mulai dengan array kosong. Jika data tersimpan tidak dapat dibaca atau tidak sesuai bentuk yang diharapkan, tampilkan error dan jangan menimpa data tersebut diam-diam. Versi hanya menandai bentuk data; migrasi data lama tidak termasuk MVP.

### Buku

```text
{
  "id": "string",
  "title": "string",
  "author": "string",
  "totalCopies": 0
}
```

| Atribut | Tipe | Keterangan |
|---|---|---|
| `id` | string | ID unik yang dibuat di browser saat buku dibuat. |
| `title` | string | Judul wajib. |
| `author` | string | Penulis sesuai field PRD. Validasi kosong mengikuti konfirmasi kebutuhan klien bila belum jelas. |
| `totalCopies` | integer | Jumlah seluruh eksemplar; harus bilangan bulat tidak negatif. |

Jumlah sedang dipinjam dan jumlah tersedia tidak disimpan terpisah. Hitung dari transaksi aktif agar nilainya tidak berbeda dari catatan pinjaman:

`availableCopies = totalCopies - activeLoansForBook`

### Anggota

```text
{
  "id": "string",
  "name": "string"
}
```

| Atribut | Tipe | Keterangan |
|---|---|---|
| `id` | string | ID unik internal yang dibuat di browser. |
| `name` | string | Nama anggota, wajib sesuai validasi PRD. |

Jangan menambah nomor telepon atau data pribadi lain tanpa persetujuan kebutuhan.

### Peminjaman

```text
{
  "id": "string",
  "bookId": "string",
  "memberId": "string",
  "loanDate": "YYYY-MM-DD",
  "dueDate": "YYYY-MM-DD",
  "returnedAt": null
}
```

| Atribut | Tipe | Keterangan |
|---|---|---|
| `id` | string | ID unik transaksi. |
| `bookId` | string | Relasi ke `books.id`; satu transaksi merujuk satu judul dan satu eksemplar. |
| `memberId` | string | Relasi ke `members.id`. |
| `loanDate` | string tanggal | Tanggal kalender lokal dalam format `YYYY-MM-DD`. Cara pengisian/default perlu mengikuti keputusan klien. |
| `dueDate` | string tanggal | Tanggal jatuh tempo yang diisi petugas. |
| `returnedAt` | string tanggal atau `null` | `null` berarti aktif; tanggal berarti telah dikembalikan. Cara menentukan tanggal kembali perlu mengikuti keputusan klien. |

Status **Aktif**, **Terlambat**, dan jumlah hari terlambat adalah nilai turunan, bukan atribut yang disimpan:

- Aktif: `returnedAt === null`.
- Terlambat: aktif dan tanggal lokal hari ini melewati `dueDate`.
- Hari terlambat: `max(0, hari kalender antara hari ini dan dueDate)`.

Relasi menggunakan ID, bukan menyalin nama anggota atau judul buku ke transaksi. Tampilan mengambil nama/judul dari data terkait. Data yang memiliki transaksi terkait tidak boleh dihapus sebelum aturan penghapusan disetujui.

## 5. Tahapan Implementasi

Urutan berikut mempertimbangkan dependensi. Estimasi kesulitan adalah perkiraan relatif untuk pemula, bukan jaminan durasi. Implementasi menunggu persetujuan plan dan PRD.

### Tahap 0 — Konfirmasi aturan terbuka dan persetujuan

- **Tujuan:** memastikan implementasi tidak menetapkan aturan bisnis yang masih menjadi asumsi.
- **File dibuat/diubah:** tidak ada.
- **Pekerjaan:** konfirmasi keputusan terbuka pada PRD dan persetujuan pengguna sebelum mulai coding.
- **Ketergantungan:** tidak ada; prasyarat seluruh tahap implementasi.
- **Kriteria selesai:** keputusan yang berdampak pada transaksi/data telah disepakati atau secara eksplisit ditunda di luar MVP.
- **Kesulitan:** Rendah; memerlukan masukan klien.

### Tahap 1 — Setup proyek Next.js

- **Tujuan:** menyiapkan proyek lokal dengan JavaScript, App Router, Tailwind, dan npm.
- **File dibuat/diubah:** file scaffolding Next.js seperti `package.json`, lockfile, konfigurasi Next/Tailwind, dan struktur `app/`; pertahankan seluruh dokumen dan gambar yang telah ada.
- **Pekerjaan:** jalankan generator di root proyek setelah memastikan tidak menimpa file; cek scripts yang tersedia. Jangan menambah dependency di luar hasil setup standar.
- **Ketergantungan:** Tahap 0.
- **Kriteria selesai:** `npm run dev` menjalankan halaman awal lokal tanpa error.
- **Kesulitan:** Rendah–sedang.

### Tahap 2 — Layout utama dan design system

- **Tujuan:** membuat kerangka navigasi dan gaya dasar untuk seluruh halaman.
- **File dibuat/diubah:** `app/layout.js`, `app/globals.css`, `app/page.js`, route placeholder di `app/buku/page.js`, `app/anggota/page.js`, `app/peminjaman/page.js`, `app/keterlambatan/page.js`, `components/layout/AppShell.js`, `Sidebar.js`, `PageHeader.js`, dan komponen dasar di `components/ui/`.
- **Pekerjaan:** terapkan palet espresso/cream/terracotta, tipografi, jarak, status, sidebar desktop/drawer mobile, dan keadaan dasar halaman.
- **Ketergantungan:** Tahap 1.
- **Kriteria selesai:** semua rute dapat dibuka; navigasi berfungsi; layout sesuai `design.md` pada desktop dan layar sempit.
- **Kesulitan:** Sedang.

### Tahap 3 — Struktur data dan penyimpanan lokal

- **Tujuan:** menyediakan sumber data tunggal dan akses localStorage yang aman.
- **File dibuat/diubah:** `lib/storage.js`, `lib/library.js`, `lib/dates.js`, dan `components/LibraryProvider.js`; integrasikan provider pada `app/layout.js`.
- **Pekerjaan:** tentukan bentuk objek penyimpanan; baca setelah client siap; bedakan keadaan loading, data kosong, dan error; validasi data tersimpan; simpan satu state terkini; turunkan nilai stok/status.
- **Ketergantungan:** Tahap 1 dan keputusan Tahap 0.
- **Kriteria selesai:** data awal kosong ditampilkan dengan benar; data yang ditambahkan dapat dibaca kembali setelah reload; data rusak atau kegagalan storage ditampilkan tanpa menimpa data diam-diam.
- **Kesulitan:** Sedang–tinggi, karena perlu memperhatikan siklus render Next.js dan persistensi.

### Tahap 4 — Fitur buku

- **Tujuan:** mengelola katalog sederhana dan jumlah eksemplar.
- **File dibuat/diubah:** `app/buku/page.js`, `components/books/BookForm.js`, komponen tabel/konfirmasi yang diperlukan, dan `lib/library.js`.
- **Pekerjaan:** daftar, pencarian judul/penulis, tambah/edit/hapus dengan validasi; tampilkan total, dipinjam, dan tersedia; cegah total eksemplar lebih kecil dari yang sedang dipinjam.
- **Ketergantungan:** Tahap 2 dan 3; kebijakan hapus terkait transaksi dari Tahap 0.
- **Kriteria selesai:** skenario data buku, pencarian, perubahan, stok nol, dan validasi PRD berhasil.
- **Kesulitan:** Sedang.

### Tahap 5 — Fitur anggota

- **Tujuan:** menyediakan data anggota minimal untuk transaksi.
- **File dibuat/diubah:** `app/anggota/page.js`, `components/members/MemberForm.js`, dan bagian anggota di `lib/library.js`.
- **Pekerjaan:** daftar, pencarian nama, tambah/edit/hapus, ID internal, serta pesan untuk keadaan kosong/error.
- **Ketergantungan:** Tahap 2 dan 3; aturan penghapusan dari Tahap 0.
- **Kriteria selesai:** anggota dapat dikelola dan ID-nya tetap konsisten saat data lain berubah.
- **Kesulitan:** Rendah–sedang.

### Tahap 6 — Pencatatan peminjaman

- **Tujuan:** mencatat satu transaksi untuk satu eksemplar.
- **File dibuat/diubah:** `app/peminjaman/page.js`, `components/loans/LoanForm.js`, serta validasi dan operasi pinjam di `lib/library.js`.
- **Pekerjaan:** pilih anggota dan buku; tampilkan stok tersedia; input tanggal; tolak buku habis dan input tidak valid; simpan relasi ID; cegah submit ganda saat proses berlangsung.
- **Ketergantungan:** Tahap 3, 4, 5, dan konfirmasi aturan tanggal dari Tahap 0.
- **Kriteria selesai:** transaksi berhasil mengurangi stok tersedia satu kali; transaksi invalid atau stok nol ditolak dengan pesan yang jelas.
- **Kesulitan:** Sedang–tinggi.

### Tahap 7 — Pengembalian

- **Tujuan:** menutup transaksi aktif dan memperbarui stok turunan.
- **File dibuat/diubah:** `components/loans/ReturnDialog.js`, daftar transaksi di `app/peminjaman/page.js`, dan operasi pengembalian di `lib/library.js`.
- **Pekerjaan:** konfirmasi transaksi yang dikembalikan; isi `returnedAt` sesuai aturan tanggal yang disetujui; cegah pengembalian ganda.
- **Ketergantungan:** Tahap 6 dan konfirmasi tanggal kembali dari Tahap 0.
- **Kriteria selesai:** transaksi berpindah dari aktif ke selesai; stok tersedia bertambah satu melalui perhitungan; aksi kedua tidak mengubah data.
- **Kesulitan:** Sedang.

### Tahap 8 — Laporan keterlambatan dan integrasi dashboard

- **Tujuan:** menampilkan laporan inti dan ringkasan aktual pada dashboard.
- **File dibuat/diubah:** `app/keterlambatan/page.js`, `app/page.js`, `lib/dates.js`, dan komponen ringkasan/list terkait.
- **Pekerjaan:** gunakan tanggal kalender lokal; tampilkan hanya transaksi aktif setelah jatuh tempo; tampilkan nama, buku, tanggal jatuh tempo, dan hari terlambat; susun laporan paling lama terlambat lebih dahulu; hitung kartu dashboard dari data aktual.
- **Ketergantungan:** Tahap 3, 6, dan 7.
- **Kriteria selesai:** tanggal jatuh tempo hari ini menghasilkan 0 hari terlambat; transaksi jatuh tempo 10 Desember dan tanggal laporan 18 Desember menghasilkan 8 hari; transaksi yang dikembalikan tidak tampil di daftar aktif.
- **Kesulitan:** Sedang–tinggi, terutama untuk konsistensi tanggal lokal.

### Tahap 9 — Integrasi akhir, pengujian, dan perbaikan

- **Tujuan:** memastikan alur MVP konsisten, responsif, dan sesuai PRD.
- **File dibuat/diubah:** file implementasi yang memerlukan perbaikan; tidak mengubah `PRD.md`, `design.md`, atau `AGENTS.md` tanpa permintaan.
- **Pekerjaan:** jalankan skenario pengujian bagian 6, cek ukuran desktop/tablet/mobile, browser console, lint/build yang tersedia, serta perilaku localStorage.
- **Ketergantungan:** seluruh tahap fitur.
- **Kriteria selesai:** checklist bagian 8 terpenuhi; keterbatasan demo dijelaskan; tidak ada error penting pada alur utama.
- **Kesulitan:** Sedang.

## 6. Rencana Pengujian

Ikuti skenario bagian F PRD. Gunakan tanggal laporan tetap **18 Desember 2026** untuk uji perhitungan agar hasil dapat diulang. Gunakan data uji, bukan data nyata klien.

| Skenario | Pemeriksaan | Hasil yang diharapkan |
|---|---|---|
| Data normal | Tambah satu judul dengan 2 eksemplar dan satu anggota; buka dashboard. | Tersedia 2; transaksi aktif dan terlambat 0. |
| Data tidak valid | Coba judul/nama kosong, stok negatif/pecahan, dan tanggal tidak valid. | Input ditolak dengan pesan; tidak ada data setengah tersimpan. |
| Stok habis | Pinjam eksemplar terakhir lalu coba pinjam judul yang sama lagi. | Pinjaman kedua ditolak; stok tidak menjadi negatif. |
| Peminjaman berhasil | Pinjam satu dari dua eksemplar, jatuh tempo setelah tanggal uji. | Transaksi aktif terbentuk dan tersedia menjadi 1; tidak terlambat. |
| Pengembalian tepat waktu | Kembalikan transaksi sebelum tanggal jatuh tempo. | Transaksi selesai; tersedia bertambah satu; tidak muncul sebagai keterlambatan aktif. |
| Keterlambatan aktif | Transaksi belum kembali, jatuh tempo 10 Desember, laporan 18 Desember 2026. | Laporan menunjukkan 8 hari terlambat dan detail terkait. |
| Denda | Periksa formulir, laporan, dan dashboard. | Tidak ada rumus, input tarif, atau nominal denda. |
| Perubahan data | Ubah penulis atau jumlah total dengan nilai yang masih valid. | Daftar dan ringkasan memakai data terbaru; stok tidak bertentangan dengan transaksi aktif. |
| Penghapusan | Hapus data tanpa relasi transaksi; coba data yang memiliki riwayat. | Data tak terkait dapat dihapus. Perilaku untuk data terkait mengikuti keputusan Tahap 0; jangan menghapus riwayat diam-diam. |
| Penyimpanan lokal | Tambahkan data, reload browser yang sama, lalu bersihkan storage dan buka ulang. | Data bertahan setelah reload; setelah storage dibersihkan, tampil keadaan kosong tanpa klaim pemulihan. |
| Jatuh tempo hari ini | Transaksi aktif memiliki jatuh tempo sama dengan tanggal laporan. | Hari terlambat 0; belum masuk daftar terlambat. |
| Penyimpanan gagal | Simulasikan localStorage tidak tersedia/gagal menulis. | Error terlihat dan perubahan tidak diberi status sukses. |
| Responsivitas | Periksa dashboard dan tabel pada desktop, tablet, serta mobile. | Navigasi, tanggal, status, dan aksi tetap dapat dipakai. |
| Render awal | Muat aplikasi dengan data localStorage yang sudah ada dan saat storage kosong. | Tidak ada kilatan data salah, overwrite, hydration error, atau angka contoh permanen. |

Gunakan skrip lint/build yang memang tercantum di `package.json`. Jangan memasang test runner baru hanya untuk menjalankan rencana ini. Bila belum tersedia runner test, uji perilaku utama secara manual dan laporkan keterbatasannya.

## 7. Risiko dan Pencegahan

| Risiko | Dampak | Pencegahan |
|---|---|---|
| Perhitungan stok meleset | Buku dianggap tersedia padahal sedang dipinjam, atau sebaliknya. | Simpan jumlah total dan transaksi aktif saja; turunkan stok tersedia dengan satu rumus bersama; validasi hasil tidak negatif. |
| Transaksi pinjam ganda | Satu tindakan pengguna mengurangi stok dua kali. | Nonaktifkan tombol selama submit, lakukan validasi stok tepat sebelum perubahan, dan pastikan operasi menambah satu transaksi saja. |
| localStorage tidak konsisten/rusak | Data hilang, relasi anggota/buku putus, atau dashboard salah. | Simpan satu objek konsisten; validasi struktur dan ID relasi; tangani parse/write error; jangan menimpa data invalid diam-diam. |
| Penyimpanan awal menimpa data | Data lama diganti array kosong sebelum hydration selesai. | Bedakan status belum dimuat dari data kosong; jangan menulis state default sebelum pembacaan selesai. |
| Tanggal terlambat keliru | Status berubah karena zona waktu atau beda hitung hari. | Simpan tanggal sebagai `YYYY-MM-DD`; bandingkan tanggal kalender lokal, bukan selisih milidetik; uji kasus tanggal jatuh tempo dan contoh PRD. |
| Return ganda | Eksemplar dihitung kembali lebih dari sekali. | Hanya izinkan pengembalian pada transaksi aktif; setelah sukses, set `returnedAt` dan hilangkan aksi pengembalian. |
| Penghapusan merusak riwayat | Transaksi tidak dapat menampilkan buku/anggota yang terkait. | Jangan memutus relasi; terapkan aturan hapus hanya setelah asumsi PRD dikonfirmasi. |
| Aplikasi dibuka di banyak tab/perangkat | Perubahan localStorage berpotensi saling menimpa; perangkat lain tidak menerima perubahan. | Nyatakan batas satu browser/perangkat; jangan menjanjikan multi-user atau sinkronisasi; gunakan satu tab selama demo. |
| Tabel sulit dipakai di mobile | Kolom atau aksi terpotong. | Uji breakpoint; gunakan kartu atau gulir horizontal dengan petunjuk; pertahankan akses ke status dan aksi utama. |
| Error render awal Next.js | Akses `window` di server atau hydration mismatch. | Akses localStorage hanya di komponen klien setelah mount; tampilkan loading state sebelum data siap. |
| Angka dashboard palsu | Pengguna mengira data contoh sebagai data aktual. | Mulai dari keadaan kosong; hitung semua metrik dari state tersimpan; jangan hardcode angka. |
| Data nyata masuk demo | Data pribadi tersimpan tanpa perlindungan yang memadai. | Gunakan data uji; beri keterangan penyimpanan lokal dan tanpa login; hindari kolom pribadi yang tidak dibutuhkan. |

## 8. Checklist Pengerjaan

### Sebelum coding

- [x] Ketiga dokumen acuan dibaca.
- [x] Plan ini disetujui pengguna.
- [ ] PRD disetujui pengguna.
- [ ] Aturan bisnis berstatus asumsi dikonfirmasi atau ditunda secara eksplisit.

### Tahap 1 — Setup

- [x] Proyek Next.js App Router berjalan lokal.
- [x] JavaScript dan Tailwind CSS terpasang sesuai konfigurasi standar.
- [x] Dokumen dan gambar yang ada tetap utuh.

### Tahap 2 — Layout dan design system

- [x] Lima rute MVP dapat dibuka.
- [x] Sidebar dan navigasi responsive berfungsi.
- [x] Palet espresso/cream/terracotta diterapkan.
- [x] Komponen dasar memiliki keadaan fokus, kosong, berhasil, dan error.

### Tahap 3 — Data dan localStorage

- [x] Bentuk data tervalidasi.
- [x] Penyimpanan hanya diakses di browser setelah siap.
- [x] Data tetap ada setelah reload pada browser yang sama.
- [x] Error baca/tulis tidak ditutupi dan tidak menimpa data diam-diam.

### Tahap 4 — Buku

- [x] Tambah, lihat, cari, edit, dan hapus sesuai aturan yang disetujui.
- [x] Total, dipinjam, dan tersedia konsisten.
- [x] Stok tidak dapat diubah menjadi lebih rendah daripada jumlah yang dipinjam.

### Tahap 5 — Anggota

- [x] Tambah, lihat, cari, edit, dan hapus sesuai aturan yang disetujui.
- [x] ID anggota konsisten pada transaksi.

### Tahap 6 — Peminjaman

- [x] Form meminta anggota, buku, tanggal pinjam, dan jatuh tempo.
- [x] Stok nol menolak transaksi.
- [x] Submit ganda tidak membuat transaksi ganda.

### Tahap 7 — Pengembalian

- [x] Pengembalian menutup transaksi aktif dan tanggal lokal dicatat saat konfirmasi.
- [x] Eksemplar tersedia bertambah tepat satu melalui rumus.
- [x] Pengembalian kedua ditolak dan riwayat transaksi dipertahankan.

### Tahap 8 — Laporan dan dashboard

- [x] Laporan hanya berisi pinjaman aktif yang sudah lewat jatuh tempo.
- [x] Hari terlambat sesuai tanggal kalender lokal.
- [x] Kartu dashboard bersumber dari data aktual.
- [x] Laporan tidak menampilkan denda atau angka contoh statis.

### Tahap 9 — Verifikasi akhir

- [x] Skenario data, validasi, stok, peminjaman, pengembalian, keterlambatan, penghapusan, dan storage diuji; 23 tes lulus.
- [x] Lima rute diperiksa pada lebar 1440, 1024, 768, 390, dan 360 px; navigasi mobile dan gulir tabel berfungsi tanpa overflow halaman.
- [x] Lint dan production build berhasil; seluruh lima rute merespons HTTP 200 pada server production lokal; audit dependency melaporkan 0 kerentanan.
- [x] Tidak ditemukan error console/browser pada pemeriksaan production; localStorage tidak berubah selama smoke test.
- [x] Batasan localStorage dan deployment demo lokal dijelaskan di README.

Catatan verifikasi: alur production diuji dengan data sintetis, termasuk tambah buku/anggota, pinjam satu eksemplar, validasi stok habis, pengembalian, riwayat setelah reload, pencarian laporan, serta laporan satu hari terlambat pada tanggal uji terkontrol 18 Desember 2026. Data uji dihapus setelah pengujian. Pengujian browser dilakukan pada satu engine; pengujian lintas-browser dan deployment tidak dilakukan.
