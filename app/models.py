from datetime import datetime

from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    nama_lengkap = db.Column(db.String(100), nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)

    def set_password(self, sandi):
        self.password_hash = generate_password_hash(sandi)

    def cek_password(self, sandi):
        return check_password_hash(self.password_hash, sandi)


class Produk(db.Model):
    __tablename__ = "produk"

    id = db.Column(db.Integer, primary_key=True)
    kode = db.Column(db.String(20), unique=True, nullable=False)
    nama = db.Column(db.String(100), nullable=False)
    harga = db.Column(db.Integer, nullable=False)   # rupiah, bilangan bulat
    stok = db.Column(db.Integer, nullable=False, default=0)


class Transaksi(db.Model):
    __tablename__ = "transaksi"

    id = db.Column(db.Integer, primary_key=True)
    tanggal = db.Column(db.DateTime, nullable=False, default=datetime.now)
    total = db.Column(db.Integer, nullable=False)
    bayar = db.Column(db.Integer, nullable=False)
    kembalian = db.Column(db.Integer, nullable=False)
    kasir_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)

    kasir = db.relationship("User")
    detail = db.relationship(
        "DetailTransaksi", backref="transaksi", cascade="all, delete-orphan"
    )


class DetailTransaksi(db.Model):
    __tablename__ = "detail_transaksi"

    id = db.Column(db.Integer, primary_key=True)
    transaksi_id = db.Column(
        db.Integer, db.ForeignKey("transaksi.id"), nullable=False
    )
    produk_id = db.Column(db.Integer, db.ForeignKey("produk.id"), nullable=True)
    nama_produk = db.Column(db.String(100), nullable=False)  # salinan saat dijual
    harga_satuan = db.Column(db.Integer, nullable=False)     # salinan saat dijual
    jumlah = db.Column(db.Integer, nullable=False)
    subtotal = db.Column(db.Integer, nullable=False)
