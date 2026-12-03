"""Logika bisnis aplikasi kasir (dipisah dari tampilan agar mudah diuji)."""
from datetime import date, datetime, time, timedelta

from .models import DetailTransaksi, Produk, Transaksi, db
from .utils import format_rupiah

BATAS_STOK_MENIPIS = 5


class KesalahanValidasi(ValueError):
    """Kesalahan input yang pesannya boleh ditampilkan ke pengguna."""


def ke_bilangan(teks, nama, minimum):
    teks = (teks or "").strip()
    if not teks:
        raise KesalahanValidasi(f"{nama} wajib diisi.")
    try:
        nilai = int(teks)
    except ValueError:
        raise KesalahanValidasi(f"{nama} harus berupa bilangan bulat.") from None
    if nilai < minimum:
        raise KesalahanValidasi(f"{nama} minimal {minimum}.")
    return nilai


# ----------------------------------------------------------------------
# Produk
# ----------------------------------------------------------------------
def validasi_produk(form, id_abaikan=None):
    """Mengembalikan (data, daftar_kesalahan)."""
    kesalahan = []
    kode = (form.get("kode") or "").strip().upper()
    nama = (form.get("nama") or "").strip()

    if not kode:
        kesalahan.append("Kode produk wajib diisi.")
    elif len(kode) > 20:
        kesalahan.append("Kode produk maksimal 20 karakter.")

    if not nama:
        kesalahan.append("Nama produk wajib diisi.")
    elif len(nama) > 100:
        kesalahan.append("Nama produk maksimal 100 karakter.")

    harga = stok = None
    try:
        harga = ke_bilangan(form.get("harga"), "Harga", 1)
    except KesalahanValidasi as e:
        kesalahan.append(str(e))
    try:
        stok = ke_bilangan(form.get("stok"), "Stok", 0)
    except KesalahanValidasi as e:
        kesalahan.append(str(e))

    if kode and len(kode) <= 20:
        pencarian = Produk.query.filter_by(kode=kode)
        if id_abaikan is not None:
            pencarian = pencarian.filter(Produk.id != id_abaikan)
        if pencarian.first() is not None:
            kesalahan.append(f"Kode '{kode}' sudah dipakai produk lain.")

    return {"kode": kode, "nama": nama, "harga": harga, "stok": stok}, kesalahan


def produk_sudah_terjual(produk_id):
    return DetailTransaksi.query.filter_by(produk_id=produk_id).first() is not None


# ----------------------------------------------------------------------
# Keranjang & transaksi
# ----------------------------------------------------------------------
def tambah_ke_keranjang(keranjang, produk_id, jumlah_teks):
    jumlah = ke_bilangan(jumlah_teks, "Jumlah", 1)
    try:
        produk = db.session.get(Produk, int(produk_id))
    except (TypeError, ValueError):
        produk = None
    if produk is None:
        raise KesalahanValidasi("Produk tidak ditemukan.")

    sudah = keranjang.get(str(produk.id), 0)
    if sudah + jumlah > produk.stok:
        raise KesalahanValidasi(
            f"Stok {produk.nama} tidak cukup (tersisa {produk.stok})."
        )
    keranjang[str(produk.id)] = sudah + jumlah
    return keranjang


def rincian_keranjang(keranjang):
    """Mengembalikan (daftar_item, total)."""
    item, total = [], 0
    for id_teks, jumlah in keranjang.items():
        produk = db.session.get(Produk, int(id_teks))
        if produk is None:
            continue
        subtotal = produk.harga * jumlah
        item.append({"produk": produk, "jumlah": jumlah, "subtotal": subtotal})
        total += subtotal
    return item, total


def checkout(keranjang, bayar_teks, kasir_id):
    if not keranjang:
        raise KesalahanValidasi("Keranjang masih kosong.")
    bayar = ke_bilangan(bayar_teks, "Uang bayar", 0)

    item, total = rincian_keranjang(keranjang)
    if not item:
        raise KesalahanValidasi("Keranjang masih kosong.")

    for baris in item:
        produk = baris["produk"]
        if baris["jumlah"] > produk.stok:
            raise KesalahanValidasi(
                f"Stok {produk.nama} tidak cukup (tersisa {produk.stok})."
            )

    if bayar < total:
        raise KesalahanValidasi(
            f"Uang bayar kurang {format_rupiah(total - bayar)}."
        )

    transaksi = Transaksi(
        total=total, bayar=bayar, kembalian=bayar - total, kasir_id=kasir_id
    )
    for baris in item:
        produk = baris["produk"]
        produk.stok -= baris["jumlah"]
        transaksi.detail.append(DetailTransaksi(
            produk_id=produk.id, nama_produk=produk.nama,
            harga_satuan=produk.harga, jumlah=baris["jumlah"],
            subtotal=baris["subtotal"],
        ))

    try:
        db.session.add(transaksi)
        db.session.commit()
    except Exception:
        db.session.rollback()
        raise
    return transaksi


# ----------------------------------------------------------------------
# Dashboard
# ----------------------------------------------------------------------
def ringkasan_hari_ini():
    awal = datetime.combine(date.today(), time.min)
    akhir = awal + timedelta(days=1)
    hari_ini = Transaksi.query.filter(
        Transaksi.tanggal >= awal, Transaksi.tanggal < akhir
    ).all()
    return {
        "pendapatan": sum(t.total for t in hari_ini),
        "jumlah_transaksi": len(hari_ini),
        "jumlah_produk": Produk.query.count(),
        "stok_menipis": Produk.query.filter(
            Produk.stok <= BATAS_STOK_MENIPIS
        ).order_by(Produk.stok).limit(5).all(),
    }
