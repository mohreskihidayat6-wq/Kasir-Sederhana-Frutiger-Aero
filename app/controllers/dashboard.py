from flask import Blueprint, render_template

from .. import services
from ..utils import login_required

bp = Blueprint("dashboard", __name__)


@bp.route("/")
@login_required
def index():
    return render_template("dashboard.html", ringkasan=services.ringkasan_hari_ini())
