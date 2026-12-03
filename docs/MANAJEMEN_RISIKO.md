# Dokumen Manajemen Risiko

Manajemen risiko dilakukan dengan mengidentifikasi risiko, menilai kemungkinan dan
dampaknya, lalu menentukan langkah mitigasi. Isi tabel di bawah ini adalah draf;
sesuaikan dengan pengalamanmu selama mengerjakan proyek.

Skala penilaian: Kemungkinan dan Dampak = Rendah (R), Sedang (S), Tinggi (T).

## Daftar risiko

| ID | Risiko | Kemungkinan | Dampak | Mitigasi | Status |
|---|---|---|---|---|---|
| R-01 | Kehilangan kode program | S | T | Simpan kode di repository GitHub dan commit secara rutin. | Dimitigasi |
| R-02 | Kesalahan program (bug) | T | S | Pengujian otomatis dengan pytest pada setiap push; analisis bug didokumentasikan. | Dimitigasi |
| R-03 | Keterlambatan pengerjaan | S | T | Susun jadwal project (lihat di bawah) dan kerjakan fitur terpenting lebih dulu. | Dipantau |
| R-04 | Stok atau total transaksi tidak konsisten | S | T | Validasi stok saat tambah ke keranjang dan saat bayar; penyimpanan transaksi dalam satu commit database dengan rollback bila gagal. | Dimitigasi |
| R-05 | Password awal admin mudah ditebak | T | T | Password awal diganti lewat variabel `ADMIN_PASSWORD`; password disimpan sebagai hash. | Dimitigasi |
| R-06 | Kunci rahasia atau password database ikut terunggah ke GitHub | S | T | File `.env` masuk `.gitignore`; hanya `.env.example` yang dipublikasikan. | Dimitigasi |
| R-07 | Konflik saat menggabungkan kode | S | S | Satu branch per fitur dan penggabungan lewat pull request. | Dimitigasi |
| R-08 | Dependensi library bermasalah atau berbeda versi | R | S | Dependensi dicatat di `requirements.txt`; CI menguji pada dua versi Python. | Dimitigasi |
| R-09 | Data hilang karena tidak ada cadangan database | S | T | Cadangkan database secara berkala (`mysqldump` untuk MySQL, salin berkas `kasir.db` untuk SQLite). | Perlu dijadwalkan |

## Jadwal project (contoh)

Ganti tanggalnya sesuai jadwal dari dosen.

| Tahap | Kegiatan | Waktu |
|---|---|---|
| Perencanaan dan desain | Kebutuhan, rancangan tabel, rancangan tampilan | Minggu 1 |
| Implementasi | Produk, kasir, riwayat, dashboard | Minggu 1-2 |
| Pengujian dan analisis bug | Uji otomatis dan manual, catat dan perbaiki bug | Minggu 2 |
| CI/CD | Workflow GitHub Actions dan Docker | Minggu 2 |
| Deployment | Menjalankan aplikasi dari image Docker | Minggu 3 |
| Evaluasi dan laporan | Laporan, presentasi, demo | Minggu 3 |

## Pemantauan risiko

Tinjau tabel di atas pada setiap akhir minggu. Risiko baru yang muncul ditambahkan,
dan status risiko yang sudah teratasi diperbarui.
