from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from app.core.queue import celery_app

router = APIRouter()


class StatusResponse(BaseModel):
    job_id: str
    status: str
    progress: Optional[int] = None
    result_url: Optional[str] = None
    error: Optional[str] = None


@router.get("/status/{job_id}", response_model=StatusResponse)
async def get_status(job_id: str):
    result = celery_app.AsyncResult(job_id)

    if result.state == "PENDING":
        return StatusResponse(job_id=job_id, status="queued")
    elif result.state == "STARTED":
        progress = result.info.get("progress", 0) if isinstance(result.info, dict) else 0
        return StatusResponse(job_id=job_id, status="processing", progress=progress)
    elif result.state == "SUCCESS":
        return StatusResponse(
            job_id=job_id,
            status="done",
            progress=100,
            result_url=result.result.get("result_url") if isinstance(result.result, dict) else None,
        )
    elif result.state == "FAILURE":
        return StatusResponse(
            job_id=job_id,
            status="failed",
            error=str(result.result),
        )
    else:
        return StatusResponse(job_id=job_id, status="queued")
