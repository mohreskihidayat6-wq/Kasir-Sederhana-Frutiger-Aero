import os

from dotenv import load_dotenv
from flask import Flask

from .models import User, db
from .utils import format_rupiah


def create_app(config=None):
    load_dotenv()  # membaca file .env bila ada
    app = Flask(__name__)
    app.config.from_mapping(
        SECRET_KEY=os.environ.get("SECRET_KEY", "ganti-di-produksi"),
        SQLALCHEMY_DATABASE_URI=os.environ.get("DATABASE_URL", "sqlite:///kasir.db"),
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        ADMIN_PASSWORD=os.environ.get("ADMIN_PASSWORD", "admin123"),
    )
    if config:
        app.config.update(config)

    db.init_app(app)
    app.jinja_env.filters["rupiah"] = format_rupiah

    from .controllers import auth, dashboard, kasir, produk
    app.register_blueprint(auth.bp)
    app.register_blueprint(dashboard.bp)
    app.register_blueprint(produk.bp)
    app.register_blueprint(kasir.bp)

    with app.app_context():
        db.create_all()
        _buat_admin_awal(app)

    return app


def _buat_admin_awal(app):
    """Membuat akun admin pertama bila belum ada pengguna sama sekali."""
    if User.query.count() == 0:
        admin = User(username="admin", nama_lengkap="Administrator")
        admin.set_password(app.config["ADMIN_PASSWORD"])
        db.session.add(admin)
        db.session.commit()
