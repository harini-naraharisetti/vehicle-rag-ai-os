import os
from pathlib import Path

# Base Directories
BASE_DIR = Path(__file__).resolve().parent.parent.parent
DB_DIR = BASE_DIR / "database"
UPLOADS_DIR = BASE_DIR / "uploads"
MANUALS_DIR = BASE_DIR / "manuals"
REPORTS_DIR = BASE_DIR / "reports"

# Ensure directories exist
DB_DIR.mkdir(exist_ok=True)
UPLOADS_DIR.mkdir(exist_ok=True)
MANUALS_DIR.mkdir(exist_ok=True)
REPORTS_DIR.mkdir(exist_ok=True)

class Settings:
    JWT_SECRET: str = os.getenv("JWT_SECRET", "supersecretjwtkeyforvehicleaiassistant2026")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day

    # Database URL
    DATABASE_URL: str = f"sqlite:///{DB_DIR}/vehicle_ai.db"

    # Default API Keys (can be overridden in settings database)
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

    # Embedding model name
    EMBEDDING_MODEL: str = "all-MiniLM-L6-v2"

settings = Settings()
