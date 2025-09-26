import os
from datetime import timedelta

from dotenv import load_dotenv


load_dotenv()


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret")
    _default_db_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "..", "instance", "app.db")
    )
    # Ensure forward slashes for SQLite URI on Windows
    _default_db_uri = f"sqlite:///{_default_db_path.replace('\\', '/')}"
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", _default_db_uri)
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=int(os.getenv("JWT_ACCESS_MINUTES", "15")))
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=int(os.getenv("JWT_REFRESH_DAYS", "7")))

    MAIL_SERVER = os.getenv("MAIL_SERVER", "localhost")
    MAIL_PORT = int(os.getenv("MAIL_PORT", "1025"))
    MAIL_USERNAME = os.getenv("MAIL_USERNAME", "")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD", "")
    MAIL_FROM = os.getenv("MAIL_FROM", "no-reply@example.com")

    SUPERADMIN_EMAIL = os.getenv("SUPERADMIN_EMAIL", "admin@galvan.ai")
    SUPERADMIN_PASSWORD = os.getenv("SUPERADMIN_PASSWORD", "ChangeMe123!")
    SUPERADMIN_FIRST_NAME = os.getenv("SUPERADMIN_FIRST_NAME", "Super")
    SUPERADMIN_LAST_NAME = os.getenv("SUPERADMIN_LAST_NAME", "Admin")
    SUPERADMIN_MOBILE = os.getenv("SUPERADMIN_MOBILE", "0000000000")


