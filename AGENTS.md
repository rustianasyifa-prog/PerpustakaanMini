# Pedoman AI Coding Agent

## A. Identitas Proyek

Sistem Informasi Perpustakaan Mini adalah website demo lokal untuk membantu petugas perpustakaan umum menilai alur pengelolaan buku, anggota, peminjaman, pengembalian, dan laporan keterlambatan.

Demo ini bukan sistem operasional bersama. Data hanya disimpan pada browser/perangkat yang sama. Jangan menyiratkan adanya sinkronisasi atau keamanan data tingkat produksi.

## B. Teknologi

- **Next.js App Router** untuk halaman website.
- **JavaScript** untuk kode aplikasi.
- **Tailwind CSS** untuk styling.
- **localStorage** untuk penyimpanan data pada browser yang sama.
- **Node.js dan npm** untuk menjalankan proyek dan mengelola dependensi.

Jangan menambahkan database, autentikasi, backend, API, layanan eksternal, atau integrasi lain. Hindari dependency baru kecuali kebutuhan tidak dapat dipenuhi secara sederhana dengan teknologi yang sudah ada.

## C. Aturan Coding

- Gunakan JavaScript, bukan TypeScript, kecuali pengguna menyetujui perubahan teknologi.
- Buat komponen dan fungsi sederhana dengan satu tanggung jawab yang mudah dipahami.
- Pisahkan bagian UI yang digunakan ulang dari aturan data/perhitungan bila itu membantu keterbacaan; jangan membuat lapisan abstraksi yang tidak diperlukan.
- Gunakan nama file, komponen, dan variabel yang konsisten serta mudah dimengerti.
- Hindari duplikasi logika validasi, perhitungan stok, dan keterlambatan.
- Pertahankan struktur folder sederhana. Ikuti struktur proyek yang sudah ada; jangan memindahkan atau mengganti struktur tanpa alasan.
- Gunakan komponen sisi-klien hanya pada bagian yang memerlukan interaksi atau akses browser.
- Beri komentar singkat hanya untuk logika yang tidak jelas dari kodenya.
- Tangani kegagalan secara eksplisit. Jangan menelan error atau menampilkan pesan sukses palsu.
- Jangan mengubah file dokumentasi atau aturan bisnis kecuali diminta.

## D. Aturan Data

- Gunakan `localStorage` hanya dari browser; jangan aksesnya saat render server Next.js.
- Muat data setelah komponen siap di browser untuk menghindari masalah render awal.
- Gunakan format data dan nama key penyimpanan yang konsisten.
- Inisialisasi data kosong secara aman. Jangan membuat angka ringkasan statis atau mengisi data contoh permanen.
- Jika format data tersimpan tidak valid atau gagal dibaca/ditulis, tampilkan error yang jelas. Jangan menimpa data rusak diam-diam dengan data kosong.
- Data dapat bertahan setelah halaman dimuat ulang pada browser yang sama, tetapi bukan database, bukan pencadangan, dan tidak tersinkron antarperangkat.
- Jika `localStorage` tidak tersedia atau penulisan gagal, jangan menyatakan perubahan berhasil.
- Jangan memasukkan data nyata atau sensitif milik klien ke dalam demo, source code, atau contoh yang dikomit.

## E. Aturan Bisnis

PRD adalah sumber utama kebutuhan dan rumus. Terapkan aturan yang sudah disepakati berikut:

- Satu transaksi peminjaman mewakili satu eksemplar dari satu judul buku.
- `EksemplarTersedia = JumlahSeluruhEksemplar - EksemplarSedangDipinjam`.
- Peminjaman ditolak bila stok tersedia nol.
- Petugas mengisi tanggal jatuh tempo untuk setiap transaksi; jangan menetapkan durasi pinjam tetap.
- Laporan keterlambatan hanya berisi peminjaman yang belum dikembalikan dan telah melewati tanggal jatuh tempo.
- Hitung hari terlambat dalam hari kalender. Tanggal jatuh tempo sendiri bernilai 0 hari terlambat.
- Pengembalian menutup transaksi aktif dan membuat satu eksemplar tersedia kembali.
- Tidak ada denda atau rumus uang pada MVP.
- Jangan menambahkan batas pinjaman, aturan tanggal, atau perilaku penghapusan yang belum disetujui.

PRD memiliki bagian **Asumsi yang masih perlu dikonfirmasi kepada klien**. Jangan menganggap asumsi tersebut sebagai keputusan final. Jika pekerjaan membutuhkan keputusan yang belum dikonfirmasi dan berdampak pada alur transaksi/data, berhenti pada bagian itu dan minta persetujuan sebelum menerapkan aturan.

## F. Aturan UI/UX

- Ikuti [design.md](./design.md) untuk palet warna, tipografi, komponen, layout, dan perilaku responsif.
- Gunakan Bahasa Indonesia untuk semua label, pesan, validasi, dan keadaan kosong.
- Ikuti PRD untuk kebutuhan dan cakupan; jangan menambah halaman atau fitur di luar MVP.
- Gunakan palet warna espresso/cream/terracotta dalam `design.md`; warna hijau pada rekomendasi lama PRD tidak berlaku sebagai palet UI yang dipilih.
- Gunakan format Rupiah hanya jika perhitungan uang disetujui kelak. MVP tidak menampilkan denda atau nilai uang.
- Tampilkan angka dashboard dari data yang tersimpan dan aturan PRD, bukan angka contoh yang dikodekan permanen.
- Pastikan tabel, formulir, status, dialog, dan notifikasi tetap mudah digunakan pada desktop, tablet, dan ponsel.
- Ikuti prinsip aksesibilitas dasar: label input, urutan keyboard yang masuk akal, fokus terlihat, teks status, dan kontras.
- Gambar referensi boleh menjadi inspirasi komposisi/layout saja. Jangan menyalin angka, tanggal, nama, judul buku, atau data lain dari gambar.

## G. Aturan Pengembangan dan Verifikasi

1. Baca `PRD.md`, `design.md`, `AGENTS.md`, dan file implementasi yang berkaitan sebelum mengubah kode.
2. Kerjakan perubahan kecil yang langsung memenuhi kebutuhan; jangan mulai fitur sebelum PRD disetujui pengguna.
3. Jangan mengubah rumus atau keputusan produk tanpa persetujuan pengguna.
4. Jangan menghapus, menimpa, atau memindahkan file/kode yang masih digunakan atau perubahan yang bukan bagian tugas.
5. Jangan memasang dependency baru tanpa alasan yang jelas; jangan melakukan instalasi jika tidak dibutuhkan.
6. Setelah perubahan, jalankan pemeriksaan terkecil yang relevan dan tersedia pada proyek, lalu build bila sesuai.
7. Periksa alur manual yang relevan dengan skenario PRD, terutama stok nol, peminjaman, pengembalian, tanggal jatuh tempo, laporan terlambat, dan persistensi browser.
8. Laporkan file yang diubah, pemeriksaan yang benar-benar dijalankan, hasilnya, serta keterbatasan yang belum terselesaikan.
9. Jangan mengklaim test, lint, atau build berhasil jika tidak dijalankan.
10. Jangan membuat fitur atau komponen website saat tugas hanya meminta dokumentasi.

## H. Prioritas dan Penanganan Konflik

- `PRD.md` adalah sumber utama untuk tujuan produk, cakupan, data, dan aturan bisnis.
- `design.md` adalah sumber utama untuk visual, layout, dan interaksi UI; palet khusus yang disetujui di sana mengesampingkan rekomendasi warna lama di PRD.
- `AGENTS.md` menjelaskan cara kerja coding agent dan tidak boleh digunakan untuk mengubah kebutuhan produk.
- Jika dokumen bertentangan pada aturan transaksi, data, atau ruang lingkup, jangan menebak: jelaskan konflik dan minta keputusan pengguna.
- Jika PRD menandai suatu hal sebagai asumsi, jangan mengubahnya menjadi aturan final hanya karena muncul dalam rancangan UI atau implementasi.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
