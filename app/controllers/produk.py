from flask import (Blueprint, flash, redirect, render_template, request,
                   url_for)

from .. import services
from ..models import Produk, db
from ..utils import login_required

bp = Blueprint("produk", __name__, url_prefix="/produk")


@bp.route("/")
@login_required
def index():
    kata = request.args.get("q", "").strip()
    pencarian = Produk.query
    if kata:
        pola = f"%{kata}%"
        pencarian = pencarian.filter(
            db.or_(Produk.nama.like(pola), Produk.kode.like(pola))
        )
    return render_template(
        "produk_index.html", daftar=pencarian.order_by(Produk.nama).all(), kata=kata
    )


@bp.route("/tambah", methods=["GET", "POST"])
@login_required
def tambah():
    if request.method == "POST":
        data, kesalahan = services.validasi_produk(request.form)
        if not kesalahan:
            db.session.add(Produk(**data))
            db.session.commit()
            flash("Produk berhasil ditambahkan.", "sukses")
            return redirect(url_for("produk.index"))
        for pesan in kesalahan:
            flash(pesan, "error")
    return render_template("produk_form.html", produk=None, isian=request.form)


@bp.route("/<int:produk_id>/ubah", methods=["GET", "POST"])
@login_required
def ubah(produk_id):
    produk = db.get_or_404(Produk, produk_id)
    if request.method == "POST":
        data, kesalahan = services.validasi_produk(request.form, id_abaikan=produk.id)
        if not kesalahan:
            for kolom, nilai in data.items():
                setattr(produk, kolom, nilai)
            db.session.commit()
            flash("Produk berhasil diubah.", "sukses")
            return redirect(url_for("produk.index"))
        for pesan in kesalahan:
            flash(pesan, "error")
    return render_template("produk_form.html", produk=produk, isian=request.form)


@bp.route("/<int:produk_id>/hapus", methods=["POST"])
@login_required
def hapus(produk_id):
    produk = db.get_or_404(Produk, produk_id)
    if services.produk_sudah_terjual(produk.id):
        flash("Produk sudah pernah terjual sehingga tidak bisa dihapus. "
              "Ubah stoknya menjadi 0 jika sudah tidak dijual.", "error")
    else:
        db.session.delete(produk)
        db.session.commit()
        flash("Produk berhasil dihapus.", "sukses")
    return redirect(url_for("produk.index"))
