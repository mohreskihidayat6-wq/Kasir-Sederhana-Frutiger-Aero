from flask import (Blueprint, flash, redirect, render_template, request,
                   session, url_for)

from .. import services
from ..models import Produk, Transaksi, db
from ..utils import login_required

bp = Blueprint("kasir", __name__)


def _keranjang():
    return dict(session.get("keranjang", {}))


@bp.route("/kasir")
@login_required
def index():
    item, total = services.rincian_keranjang(_keranjang())
    produk = Produk.query.filter(Produk.stok > 0).order_by(Produk.nama).all()
    return render_template("kasir.html", produk=produk, item=item, total=total)


@bp.route("/kasir/tambah", methods=["POST"])
@login_required
def tambah():
    try:
        keranjang = services.tambah_ke_keranjang(
            _keranjang(), request.form.get("produk_id"), request.form.get("jumlah")
        )
        session["keranjang"] = keranjang
    except services.KesalahanValidasi as e:
        flash(str(e), "error")
    return redirect(url_for("kasir.index"))


@bp.route("/kasir/hapus/<int:produk_id>", methods=["POST"])
@login_required
def hapus_item(produk_id):
    keranjang = _keranjang()
    keranjang.pop(str(produk_id), None)
    session["keranjang"] = keranjang
    return redirect(url_for("kasir.index"))


@bp.route("/kasir/kosongkan", methods=["POST"])
@login_required
def kosongkan():
    session["keranjang"] = {}
    return redirect(url_for("kasir.index"))


@bp.route("/kasir/bayar", methods=["POST"])
@login_required
def bayar():
    try:
        transaksi = services.checkout(
            _keranjang(), request.form.get("bayar"), session.get("user_id")
        )
    except services.KesalahanValidasi as e:
        flash(str(e), "error")
        return redirect(url_for("kasir.index"))

    session["keranjang"] = {}
    return redirect(url_for("kasir.struk", transaksi_id=transaksi.id))


@bp.route("/struk/<int:transaksi_id>")
@login_required
def struk(transaksi_id):
    transaksi = db.get_or_404(Transaksi, transaksi_id)
    return render_template("struk.html", transaksi=transaksi)


@bp.route("/riwayat")
@login_required
def riwayat():
    daftar = Transaksi.query.order_by(Transaksi.tanggal.desc()).all()
    return render_template("riwayat.html", daftar=daftar)
