# Laporan Analisis dan Perbaikan Bug

Setiap bug dicatat dengan penyebab dan solusinya, lalu dibuktikan dengan uji otomatis
di `tests/test_app.py` supaya bug yang sama tidak muncul lagi.

> Catatan untuk penyusun laporan: lima bug di bawah adalah kasus yang sudah ditangani
> dan diuji pada kode ini. Tambahkan tanggal temuan dan tangkapan layar, serta
> masukkan bug lain yang benar-benar kamu temui saat mencoba aplikasi.

## Daftar bug

| ID | Bug | Penyebab | Solusi | Bukti uji |
|---|---|---|---|---|
| BUG-01 | Data kosong dapat disimpan (produk tanpa kode dan nama) | Tidak ada validasi pada input form | Validasi di `services.validasi_produk`: kode, nama, harga, dan stok wajib diisi | `test_produk_kosong_tidak_bisa_disimpan` |
| BUG-02 | Harga negatif, nol, atau huruf diterima | Input diubah ke angka tanpa memeriksa batas nilai | `ke_bilangan` menolak nilai bukan bilangan bulat dan di bawah batas minimum | `test_harga_negatif_atau_nol_ditolak` |
| BUG-03 | Data ganda: dua produk dengan kode yang sama | Tidak ada pengecekan kode yang sudah ada | Cek kode unik (tanpa membedakan huruf besar kecil) dan kolom `kode` dibuat `UNIQUE` di database | `test_kode_produk_ganda_ditolak` |
| BUG-04 | Tombol hapus tidak berfungsi / menghapus produk yang sudah terjual dan merusak riwayat | Hapus dikirim lewat tautan biasa, tanpa memeriksa relasi ke transaksi | Hapus lewat form POST; produk yang sudah punya riwayat penjualan ditolak dengan pesan yang jelas | `test_hapus_produk_berhasil`, `test_hapus_produk_yang_sudah_terjual_ditolak` |
| BUG-05 | Stok menjadi minus, atau uang bayar kurang tetap diproses | Stok dan uang bayar tidak diperiksa sebelum transaksi disimpan | Cek stok saat tambah ke keranjang dan sekali lagi saat bayar; tolak bila bayar kurang dari total; stok baru berkurang setelah transaksi berhasil disimpan | `test_jumlah_melebihi_stok_ditolak`, `test_uang_bayar_kurang_ditolak` |

## Cara membuat catatan bug baru

1. Catat langkah untuk memunculkan bug, hasil yang terjadi, dan hasil yang diharapkan.
2. Cari penyebabnya di kode.
3. Perbaiki, lalu tulis satu uji otomatis yang gagal sebelum perbaikan dan lolos sesudahnya.
4. Commit dengan pesan `perbaikan: ...` dan tambahkan baris baru di tabel di atas.

## Menjalankan pengujian

```
pytest -v
```

Semua uji harus lolos sebelum kode digabung ke branch `main`.
