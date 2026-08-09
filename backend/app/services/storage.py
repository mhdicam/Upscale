import boto3
from typing import Optional
import uuid
from datetime import datetime, timedelta

from app.core.config import settings


class StorageService:
    _client = None

    @property
    def client(self):
        if self._client is None:
            self._client = boto3.client(
                "s3",
                endpoint_url=settings.R2_ENDPOINT,
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            )
        return self._client

    def upload_result(self, image_data: bytes, job_id: str, content_type: str = "image/png") -> str:
        ext = content_type.split("/")[-1]
        if ext == "jpeg":
            ext = "jpg"
        key = f"results/{job_id}.{ext}"

        self.client.put_object(
            Bucket=settings.R2_BUCKET_NAME,
            Key=key,
            Body=image_data,
            ContentType=content_type,
        )

        return key

    def get_presigned_url(self, key: str, expires_in: int = 3600 * 24) -> str:
        return self.client.generate_presigned_url(
            "get_object",
            Params={"Bucket": settings.R2_BUCKET_NAME, "Key": key},
            ExpiresIn=expires_in,
        )


storage = StorageService()
