from flask import (Blueprint, flash, redirect, render_template, request,
                   session, url_for)

from ..models import User

bp = Blueprint("auth", __name__)


@bp.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        sandi = request.form.get("password", "")
        user = User.query.filter_by(username=username).first()

        if user is None or not user.cek_password(sandi):
            flash("Username atau password salah.", "error")
        else:
            session.clear()
            session["user_id"] = user.id
            session["nama"] = user.nama_lengkap
            return redirect(url_for("dashboard.index"))

    return render_template("login.html")


@bp.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return redirect(url_for("auth.login"))
