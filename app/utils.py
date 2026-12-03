from functools import wraps

from flask import redirect, session, url_for


def format_rupiah(nilai):
    """12500 -> 'Rp 12.500'"""
    return "Rp {:,}".format(int(nilai or 0)).replace(",", ".")


def login_required(view):
    @wraps(view)
    def dibungkus(*args, **kwargs):
        if "user_id" not in session:
            return redirect(url_for("auth.login"))
        return view(*args, **kwargs)

    return dibungkus
