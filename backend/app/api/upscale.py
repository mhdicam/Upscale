from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel

from app.core.config import settings
from app.worker.processor import process_upscale

router = APIRouter()


class UpscaleResponse(BaseModel):
    job_id: str
    status: str = "queued"


@router.post("/upscale", response_model=UpscaleResponse)
async def upscale_image(
    file: UploadFile = File(...),
    scale: int = Form(4),
):
    # Validate scale
    if scale not in [2, 4]:
        raise HTTPException(status_code=400, detail="Scale must be 2 or 4")

    # Validate file type
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Only JPG, PNG, WebP supported")

    # Read file
    content = await file.read()
    if len(content) > settings.MAX_IMAGE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")

    # Queue job
    job_id = process_upscale.delay(
        image_data=content,
        filename=file.filename or "image.png",
        content_type=file.content_type,
        scale=scale,
    )

    return UpscaleResponse(job_id=str(job_id), status="queued")
