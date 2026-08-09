from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # Storage (Cloudflare R2)
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    R2_BUCKET_NAME: str = "upscale-images"
    R2_ENDPOINT: str = ""

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000"]

    # Processing
    MAX_IMAGE_SIZE: int = 10 * 1024 * 1024  # 10MB
    MAX_DIMENSION: int = 4000
    JOB_TIMEOUT: int = 60  # seconds

    class Config:
        env_file = ".env"


settings = Settings()
