import pytest

from app import create_app
from app.models import DetailTransaksi, Produk, Transaksi, db


@pytest.fixture()
def app():
    return create_app({
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        "SECRET_KEY": "kunci-uji",
        "ADMIN_PASSWORD": "rahasia123",
    })


@pytest.fixture()
def client(app):
    return app.test_client()


@pytest.fixture()
def masuk(client):
    client.post("/login", data={"username": "admin", "password": "rahasia123"})
    return client


def buat_produk(app, kode="P001", nama="Kopi", harga=5000, stok=10):
    with app.app_context():
        produk = Produk(kode=kode, nama=nama, harga=harga, stok=stok)
        db.session.add(produk)
        db.session.commit()
        return produk.id


def jumlah_produk(app):
    with app.app_context():
        return Produk.query.count()


def stok_produk(app, produk_id):
    with app.app_context():
        return db.session.get(Produk, produk_id).stok


# ---------------------------------------------------------------- login
def test_halaman_dilindungi_login(client):
    respon = client.get("/produk/")
    assert respon.status_code == 302
    assert "/login" in respon.headers["Location"]


def test_login_salah_ditolak(client):
    respon = client.post("/login", data={"username": "admin", "password": "salah"})
    assert b"Username atau password salah" in respon.data


def test_login_benar_masuk_dashboard(client):
    respon = client.post(
        "/login", data={"username": "admin", "password": "rahasia123"},
        follow_redirects=True,
    )
    assert b"Dashboard" in respon.data


def test_logout_menghapus_sesi(masuk):
    masuk.post("/logout")
    assert masuk.get("/produk/").status_code == 302


# --------------------------------------------------------------- produk
def test_tambah_produk_valid(app, masuk):
    masuk.post("/produk/tambah", data={
        "kode": "p001", "nama": "Kopi", "harga": "5000", "stok": "10"})
    with app.app_context():
        produk = Produk.query.one()
        assert produk.kode == "P001"          # kode otomatis huruf besar
        assert produk.harga == 5000


def test_produk_kosong_tidak_bisa_disimpan(app, masuk):
    """BUG-01: data kosong dapat disimpan."""
    respon = masuk.post("/produk/tambah", data={
        "kode": "", "nama": "", "harga": "", "stok": ""})
    assert b"wajib diisi" in respon.data
    assert jumlah_produk(app) == 0


def test_harga_negatif_atau_nol_ditolak(app, masuk):
    """BUG-02: harga negatif lolos validasi."""
    for harga in ("-100", "0", "abc"):
        masuk.post("/produk/tambah", data={
            "kode": "X1", "nama": "Uji", "harga": harga, "stok": "1"})
    assert jumlah_produk(app) == 0


def test_kode_produk_ganda_ditolak(app, masuk):
    """BUG-03: data ganda (kode produk sama) dapat disimpan."""
    buat_produk(app, kode="P001")
    respon = masuk.post("/produk/tambah", data={
        "kode": "p001", "nama": "Teh", "harga": "3000", "stok": "5"})
    assert b"sudah dipakai" in respon.data
    assert jumlah_produk(app) == 1


def test_ubah_produk_boleh_memakai_kode_sendiri(app, masuk):
    produk_id = buat_produk(app, kode="P001")
    masuk.post(f"/produk/{produk_id}/ubah", data={
        "kode": "P001", "nama": "Kopi Susu", "harga": "7000", "stok": "4"})
    with app.app_context():
        assert db.session.get(Produk, produk_id).nama == "Kopi Susu"


def test_hapus_produk_berhasil(app, masuk):
    """BUG-04: tombol hapus tidak berfungsi."""
    produk_id = buat_produk(app)
    masuk.post(f"/produk/{produk_id}/hapus")
    assert jumlah_produk(app) == 0


def test_hapus_produk_yang_sudah_terjual_ditolak(app, masuk):
    produk_id = buat_produk(app)
    masuk.post("/kasir/tambah", data={"produk_id": produk_id, "jumlah": "1"})
    masuk.post("/kasir/bayar", data={"bayar": "5000"})
    respon = masuk.post(f"/produk/{produk_id}/hapus", follow_redirects=True)
    assert b"tidak bisa dihapus" in respon.data
    assert jumlah_produk(app) == 1


# ---------------------------------------------------------------- kasir
def test_transaksi_mengurangi_stok_dan_menghitung_kembalian(app, masuk):
    produk_id = buat_produk(app, harga=5000, stok=10)
    masuk.post("/kasir/tambah", data={"produk_id": produk_id, "jumlah": "3"})
    respon = masuk.post("/kasir/bayar", data={"bayar": "20000"})
    assert respon.status_code == 302
    assert stok_produk(app, produk_id) == 7
    with app.app_context():
        transaksi = Transaksi.query.one()
        assert transaksi.total == 15000
        assert transaksi.kembalian == 5000
        assert DetailTransaksi.query.one().subtotal == 15000


def test_jumlah_melebihi_stok_ditolak(app, masuk):
    """BUG-05: stok bisa menjadi minus."""
    produk_id = buat_produk(app, stok=2)
    respon = masuk.post(
        "/kasir/tambah", data={"produk_id": produk_id, "jumlah": "5"},
        follow_redirects=True)
    assert b"Stok Kopi tidak cukup" in respon.data


def test_menambah_item_sama_berkali_kali_tetap_dibatasi_stok(app, masuk):
    produk_id = buat_produk(app, stok=3)
    masuk.post("/kasir/tambah", data={"produk_id": produk_id, "jumlah": "2"})
    respon = masuk.post(
        "/kasir/tambah", data={"produk_id": produk_id, "jumlah": "2"},
        follow_redirects=True)
    assert b"tidak cukup" in respon.data


def test_uang_bayar_kurang_ditolak(app, masuk):
    produk_id = buat_produk(app, harga=5000, stok=10)
    masuk.post("/kasir/tambah", data={"produk_id": produk_id, "jumlah": "2"})
    respon = masuk.post("/kasir/bayar", data={"bayar": "9000"},
                        follow_redirects=True)
    assert b"Uang bayar kurang" in respon.data
    assert stok_produk(app, produk_id) == 10
    with app.app_context():
        assert Transaksi.query.count() == 0


def test_bayar_dengan_keranjang_kosong_ditolak(masuk):
    respon = masuk.post("/kasir/bayar", data={"bayar": "5000"},
                        follow_redirects=True)
    assert b"Keranjang masih kosong" in respon.data


def test_riwayat_dan_struk_tampil(app, masuk):
    produk_id = buat_produk(app)
    masuk.post("/kasir/tambah", data={"produk_id": produk_id, "jumlah": "1"})
    masuk.post("/kasir/bayar", data={"bayar": "5000"})
    assert b"00001" in masuk.get("/riwayat").data
    assert b"Kembalian" in masuk.get("/struk/1").data


def test_dashboard_menampilkan_pendapatan_hari_ini(app, masuk):
    produk_id = buat_produk(app, harga=5000, stok=10)
    masuk.post("/kasir/tambah", data={"produk_id": produk_id, "jumlah": "2"})
    masuk.post("/kasir/bayar", data={"bayar": "10000"})
    assert b"Rp 10.000" in masuk.get("/").data


def test_semua_halaman_dapat_dibuka(app, masuk):
    produk_id = buat_produk(app)
    for alamat in ("/", "/produk/", "/produk/?q=kopi", "/produk/tambah",
                   f"/produk/{produk_id}/ubah", "/kasir", "/riwayat"):
        assert masuk.get(alamat).status_code == 200, alamat
