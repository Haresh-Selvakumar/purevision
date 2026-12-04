import os
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
STATE = Path(os.environ.get("DAYNERA_STATE", BASE / ".asset-state")).resolve()
STATE.mkdir(parents=True, exist_ok=True)
PRIVATE_ROOT = STATE / "private"
DEBUG = os.environ.get("DAYNERA_DEV") == "1"
SECRET_KEY = os.environ.get("DAYNERA_SECRET_KEY")
if not SECRET_KEY:
    if not DEBUG:
        raise RuntimeError("Set DAYNERA_SECRET_KEY for HTTPS hosting or DAYNERA_DEV=1 for loopback")
    SECRET_KEY = "daynera-local-development-only"
ALLOWED_HOSTS = os.environ.get("DAYNERA_HOSTS", "localhost,127.0.0.1,testserver" if DEBUG else "").split(",")
ROOT_URLCONF = "asset_server.urls"
WSGI_APPLICATION = "asset_server.wsgi.application"
DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": STATE / "assets.sqlite3",
                         "OPTIONS": {"timeout": 15}}}
INSTALLED_APPS = ["django.contrib.admin", "django.contrib.auth", "django.contrib.contenttypes",
                  "django.contrib.sessions", "django.contrib.messages", "django.contrib.staticfiles", "asset_server"]
MIDDLEWARE = ["django.middleware.security.SecurityMiddleware", "django.contrib.sessions.middleware.SessionMiddleware",
              "django.middleware.common.CommonMiddleware", "django.middleware.csrf.CsrfViewMiddleware",
              "django.contrib.auth.middleware.AuthenticationMiddleware", "django.contrib.messages.middleware.MessageMiddleware",
              "django.middleware.clickjacking.XFrameOptionsMiddleware"]
TEMPLATES = [{"BACKEND": "django.template.backends.django.DjangoTemplates", "APP_DIRS": True,
              "OPTIONS": {"context_processors": ["django.template.context_processors.request",
                                               "django.contrib.auth.context_processors.auth",
                                               "django.contrib.messages.context_processors.messages"]}}]
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 12}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
]
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
STATIC_URL = "/staff-static/"
STATIC_ROOT = STATE / "static"
MEDIA_ROOT = PRIVATE_ROOT / "uploads"
MEDIA_URL = "/unrouted-private/"
SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = not DEBUG
SECURE_SSL_REDIRECT = not DEBUG
if os.environ.get("DAYNERA_HTTPS_PROXY") == "1":
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
FILE_UPLOAD_PERMISSIONS = 0o600
DATA_UPLOAD_MAX_MEMORY_SIZE = 384 * 1024
FILE_UPLOAD_MAX_MEMORY_SIZE = 256 * 1024
USE_TZ = True
