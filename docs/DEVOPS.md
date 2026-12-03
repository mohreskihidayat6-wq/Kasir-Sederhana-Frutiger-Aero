# Penerapan DevOps pada Proyek Kasir Sederhana

DevOps adalah cara kerja yang menyatukan pengembangan (Dev) dan operasional
(Ops) dalam siklus yang berulang. Berikut penerapannya pada proyek ini.

## Tahapan siklus DevOps

| Tahap | Penerapan di proyek ini |
|---|---|
| Plan | Kebutuhan dicatat sebagai daftar fitur (produk, kasir, riwayat, dashboard) dan dibagi menjadi tugas kecil. |
| Code | Kode ditulis dengan pola Model-Controller-View dan disimpan di Git/GitHub. Setiap fitur dikerjakan di branch sendiri. |
| Build | Dependensi dipasang dengan `pip install -r requirements.txt`; image Docker dibangun lewat `Dockerfile`. |
| Test | `pytest` menjalankan uji otomatis dan `flake8` memeriksa gaya kode pada setiap push. |
| Release | Versi stabil diberi tag Git (misalnya `v1.0.0`) pada branch `main`. |
| Deploy | Aplikasi dijalankan memakai gunicorn di dalam container Docker, atau ke layanan hosting yang mendukung Python/Docker. |
| Operate | Aplikasi berjalan dengan konfigurasi dari variabel lingkungan (`SECRET_KEY`, `DATABASE_URL`, `ADMIN_PASSWORD`). |
| Monitor | Hasil pipeline dipantau di tab Actions GitHub; masalah yang ditemukan dicatat di Issues dan masuk ke siklus Plan berikutnya. |

## Alur kerja Git

- `main`: kode stabil yang siap dirilis.
- `develop`: gabungan fitur yang sedang dikembangkan.
- `fitur/<nama>`: satu branch per fitur atau perbaikan, digabung lewat pull request.
- Pesan commit singkat dan jelas, misalnya `fitur: tambah validasi stok pada keranjang`
  atau `perbaikan: tolak kode produk ganda`.

## Alur CI/CD

1. Coding dan commit di komputer lokal.
2. Push ke GitHub.
3. GitHub Actions menjalankan job `test`: pasang dependensi, `flake8`, lalu `pytest`
   pada Python 3.10 dan 3.12.
4. Jika semua lolos dan push ke `main`, job `build` membangun image Docker.
5. Image dijalankan sebagai deployment aplikasi.

Pipeline didefinisikan di `.github/workflows/ci.yml`.

## Menjalankan dengan Docker

```
docker build -t kasir-sederhana .
docker run -p 8000:8000 -e SECRET_KEY=isi-acak -e ADMIN_PASSWORD=isi-password kasir-sederhana
```

Lalu buka http://localhost:8000. Tanpa `DATABASE_URL`, data tersimpan di SQLite
di dalam container; untuk data yang bertahan, arahkan `DATABASE_URL` ke MySQL.

## Bukti penerapan yang perlu dilampirkan

Tambahkan di laporan: tangkapan layar riwayat commit, daftar branch, pull request,
dan hasil workflow di tab Actions (centang hijau).
