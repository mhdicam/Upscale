"""Local storage for development (no R2 needed)"""
import os
import uuid
from pathlib import Path

UPLOAD_DIR = Path("uploads/results")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


class LocalStorage:
    def upload_result(self, image_data: bytes, job_id: str, content_type: str = "image/png") -> str:
        ext = "png" if "png" in content_type else "jpg"
        filename = f"{job_id}.{ext}"
        filepath = UPLOAD_DIR / filename
        filepath.write_bytes(image_data)
        return filename

    def get_presigned_url(self, key: str, expires_in: int = 3600) -> str:
        # Return local file URL for dev
        return f"http://localhost:8000/static/{key}"


storage = LocalStorage()
