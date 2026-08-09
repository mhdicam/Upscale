from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api import upscale, status
from app.core.config import settings

app = FastAPI(
    title="Upscale API",
    description="AI Image Upscaling Service",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files (for local dev)
app.mount("/static", StaticFiles(directory="uploads/results"), name="static")

# Routes
app.include_router(upscale.router, prefix="/api")
app.include_router(status.router, prefix="/api")


@app.get("/health")
async def health():
    return {"status": "ok"}
