from flask import Flask
from flask_jwt_extended import JWTManager
from flask_restx import Api
from flask_cors import CORS

from .config import Config
from .extensions import db
from .models.user import User, UserRole
from .services.email_service import EmailService


jwt = JWTManager()
api = Api(title="Galvan AI API", version="1.0", doc="/docs")


def create_app(config_class: type[Config] = Config) -> Flask:
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Ensure instance folder exists and point SQLite to it if using default
    with app.app_context():
        import os

        os.makedirs(app.instance_path, exist_ok=True)
        db_uri = app.config.get("SQLALCHEMY_DATABASE_URI", "")
        if not os.getenv("DATABASE_URL") and db_uri.startswith("sqlite:///"):
            db_path = os.path.join(app.instance_path, "app.db")
            app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{db_path.replace('\\', '/')}"

    # Extensions
    db.init_app(app)
    jwt.init_app(app)
    api.init_app(app)
    CORS(app, resources={r"/*": {"origins": "*"}})

    # Email service
    app.email_service = EmailService(
        host=app.config["MAIL_SERVER"],
        port=app.config["MAIL_PORT"],
        username=app.config["MAIL_USERNAME"],
        password=app.config["MAIL_PASSWORD"],
        sender=app.config["MAIL_FROM"],
    )

    # Namespaces
    from .resources.auth import ns as auth_ns
    from .resources.admin import ns as admin_ns

    api.add_namespace(auth_ns, path="/auth")
    api.add_namespace(admin_ns, path="/admin")

    # Create DB directory (for SQLite) and seed super admin
    with app.app_context():
        # Ensure SQLite path exists
        db_uri = app.config.get("SQLALCHEMY_DATABASE_URI", "")
        if db_uri.startswith("sqlite:///"):
            import os

            db_path = db_uri.replace("sqlite:///", "", 1)
            db_dir = os.path.dirname(db_path)
            if db_dir and not os.path.exists(db_dir):
                os.makedirs(db_dir, exist_ok=True)

        from .models.otp import OTP  # noqa: F401

        db.create_all()
        seed_super_admin(app)

    return app


def seed_super_admin(app: Flask) -> None:
    from .utils.security import hash_password

    email = app.config["SUPERADMIN_EMAIL"]
    existing = User.query.filter_by(email=email).first()
    if existing:
        return
    user = User(
        first_name=app.config["SUPERADMIN_FIRST_NAME"],
        last_name=app.config["SUPERADMIN_LAST_NAME"],
        email=email,
        password_hash=hash_password(app.config["SUPERADMIN_PASSWORD"]),
        mobile_number=app.config["SUPERADMIN_MOBILE"],
        role=UserRole.SUPERADMIN.value,
        is_active=True,
    )
    db.session.add(user)
    db.session.commit()


