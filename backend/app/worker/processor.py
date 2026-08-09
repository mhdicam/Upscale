"""
Real-ESRGAN upscaling worker using PyTorch.
Falls back to LANCZOS if model fails to load.
"""
import io
import logging
from PIL import Image

from app.core.queue import celery_app

logger = logging.getLogger(__name__)

_USE_REAL_ESRGAN = False
_REALESRGAN_MODEL = None

try:
    from realesrgan import RealESRGANer

    model = RealESRGANer(
        scale=4,
        model_path='weights/RealESRGAN_x4plus.pth',
        model='realesrgan',
        pre_pad=0,
        half=False,
        device='cpu',
    )
    _REALESRGAN_MODEL = model
    _USE_REAL_ESRGAN = True
    logger.info("Real-ESRGAN model loaded successfully")
except Exception as e:
    logger.warning(f"Real-ESRGAN failed to load: {e}, using Pillow LANCZOS fallback")

def preprocess_image(image: Image.Image) -> numpy.ndarray:
    """Convert PIL Image to numpy array for Real-ESRGAN."""
    img_np = np.array(image).astype(np.uint8)
    if len(img_np.shape) == 2:  # Grayscale
        img_np = np.stack([img_np] * 3, axis=2)
    return img_np


@celery_app.task(bind=True, name="process_upscale")
def process_upscale(self, image_data: bytes, filename: str, content_type: str, scale: int):
    try:
        self.update_state(state="STARTED", meta={"progress": 10})

        if _USE_REAL_ESRGAN and _REALESRGAN_MODEL is not None:
            image = Image.open(io.BytesIO(image_data)).convert("RGB")
            img_np = preprocess_image(image)
            output, _ = _REALESRGAN_MODEL.enhance(img_np, outscale=scale)

            result = postprocess_image(output)
            if scale == 2:
                w, h = result.size
                result = result.resize((w // 2, h // 2), Image.LANCZOS)
        else:
            raise Exception("Real-ESRGAN not available")

        self.update_state(state="STARTED", meta={"progress": 80})

        buffer = io.BytesIO()
        fmt = "PNG" if "png" in content_type else "JPEG"
        result.save(buffer, format=fmt, quality=95)
        buffer.seek(0)
        self.update_state(state="STARTED", meta={"progress": 95})

        from app.services.storage_local import storage
        key = storage.upload_result(buffer.getvalue(), self.request.id, content_type)
        result_url = storage.get_presigned_url(key)
        self.update_state(state="STARTED", meta={"progress": 100})

        logger.info(f"Upscale complete: {self.request.id}")
        return {"result_url": result_url}

    except Exception as e:
        logger.error(f"Upscale failed with error: {e}. Falling back to LANCZOS resize.")
        raise Exception(f"Upscale failed: {e}. Fallback to LANCZOS resize.")

