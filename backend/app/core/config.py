from pydantic import field_validator
from pydantic_settings import BaseSettings
from typing import List, Optional
import os


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "EchoRevive AI"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    ENVIRONMENT: str = "development"

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # CORS — stored as raw string so any format works (JSON list or comma-separated)
    CORS_ORIGINS: str = '["http://localhost:5173","http://127.0.0.1:5173","http://localhost:3000","http://127.0.0.1:3000"]'
    ALLOWED_HOSTS: str = "*"

    @property
    def cors_origins_list(self) -> List[str]:
        import json
        try:
            parsed = json.loads(self.CORS_ORIGINS)
            if isinstance(parsed, list):
                return [str(o) for o in parsed]
        except Exception:
            pass
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def allowed_hosts_list(self) -> List[str]:
        return [h.strip() for h in self.ALLOWED_HOSTS.split(",") if h.strip()]

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./echorevive.db"
    DATABASE_ECHO: bool = False

    # Security
    SECRET_KEY: str = "change-this-secret-key-in-production-min-32-chars"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ── AI Services ──────────────────────────────────────────
    # Groq — speech-to-text via Whisper
    GROQ_API_KEY: Optional[str] = None
    GROQ_STT_MODEL: str = "whisper-large-v3-turbo"

    # Google Gemini — intelligence engine
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"

    # Google Cloud TTS (optional — browser fallback used if not set)
    GOOGLE_APPLICATION_CREDENTIALS: Optional[str] = None
    GOOGLE_TTS_ENABLED: bool = False

    # ── File Upload ───────────────────────────────────────────
    MAX_FILE_SIZE_MB: int = 50
    ALLOWED_AUDIO_FORMATS: List[str] = [".mp3", ".wav", ".m4a", ".ogg", ".flac", ".webm", ".mp4"]
    UPLOAD_DIR: str = "./uploads"

    # ── Audio Processing ──────────────────────────────────────
    MAX_AUDIO_DURATION_MINUTES: int = 10
    SAMPLE_RATE: int = 16000

    # ── Demo Mode ─────────────────────────────────────────────
    ENABLE_DEMO_MODE: bool = True
    DEMO_USER_EMAIL: str = "demo@echorevive.ai"

    # ── Logging ───────────────────────────────────────────────
    LOG_LEVEL: str = "INFO"

    # ── AI Agent Config ───────────────────────────────────────
    # How long to wait for each agent (seconds)
    AGENT_TIMEOUT: int = 30
    # Retry on transient failures
    AGENT_MAX_RETRIES: int = 2
    # Minimum Gemini confidence to accept a result (0–1)
    MIN_CONFIDENCE: float = 0.5

    @field_validator("PORT", mode="before")
    @classmethod
    def _coerce_port(cls, v):
        # Render injects PORT="auto ($PORT)" — fall back to 8000
        try:
            return int(v)
        except (TypeError, ValueError):
            return 8000

    class Config:
        env_file = ".env"
        case_sensitive = True
        # Allow extra fields so we don't break if .env has old keys
        extra = "ignore"


settings = Settings()

# Ensure upload directory exists on import
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
