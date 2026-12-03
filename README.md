# Kasir Sederhana

Aplikasi kasir berbasis web untuk usaha kecil: kelola produk, catat penjualan,
hitung total dan kembalian, cetak struk, dan lihat riwayat transaksi.
Dibangun dengan Python (Flask) memakai pola Model-Controller-View, dengan
pengujian otomatis dan CI/CD menggunakan GitHub Actions.

## Fitur

- Login dan logout kasir (password disimpan dalam bentuk hash)
- Kelola produk: tambah, ubah, hapus, dan cari (dengan validasi input)
- Kasir: keranjang belanja, cek stok otomatis, hitung total dan kembalian
- Struk pembayaran yang bisa dicetak
- Riwayat transaksi
- Dashboard: pendapatan hari ini, jumlah transaksi, dan daftar stok menipis

## Struktur proyek

```
app/
  models.py          # Model: User, Produk, Transaksi, DetailTransaksi
  services.py        # Logika bisnis (validasi, keranjang, checkout)
  controllers/       # Controller: auth, dashboard, produk, kasir
  templates/         # View (HTML)
  static/style.css
tests/test_app.py    # Pengujian otomatis (pytest)
docs/                # Dokumen DevOps, manajemen risiko, analisis bug
.github/workflows/   # Pipeline CI (GitHub Actions)
Dockerfile           # Untuk deployment
```

## Menjalankan di komputer (Windows)

```
python -m venv env
env\Scripts\activate
pip install -r requirements.txt
python run.py
```

Buka http://127.0.0.1:5000 lalu masuk dengan username `admin`. Password awal
adalah `admin123`, atau nilai `ADMIN_PASSWORD` di file `.env` (salin dari
`.env.example`). **Ganti password awal sebelum aplikasi dipakai sungguhan.**

Secara bawaan data disimpan di SQLite (file `kasir.db`), tanpa pengaturan
tambahan.

### Memakai MySQL Laragon

1. Jalankan Laragon, lalu buat database kosong bernama `db_kasir`
   (`CREATE DATABASE db_kasir;`).
2. Di file `.env`, isi:
   `DATABASE_URL=mysql+pymysql://root:@localhost/db_kasir`
3. Jalankan `python run.py`. Tabel dibuat otomatis saat aplikasi pertama kali
   berjalan.

## Pengujian

```
pytest -v        # uji otomatis
flake8 app tests run.py   # pemeriksaan gaya kode
```

Perintah yang sama dijalankan otomatis oleh GitHub Actions pada setiap push dan
pull request (lihat `.github/workflows/ci.yml`).

## Dokumentasi

- [Penerapan DevOps](docs/DEVOPS.md)
- [Manajemen risiko](docs/MANAJEMEN_RISIKO.md)
- [Analisis dan perbaikan bug](docs/ANALISIS_BUG.md)
