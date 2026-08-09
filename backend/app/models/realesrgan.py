import torch
from PIL import Image
from basicsr.archs.rrdbnet_arch import RRDBNet
from realesrgan import RealESRGANer

from app.core.config import settings


class Upscaler:
    _instance = None
    _upsampler = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def load_model(self):
        if self._upsampler is not None:
            return

        # Real-ESRGAN x4plus
        model = RRDBNet(
            num_in_ch=3,
            num_out_ch=3,
            num_feat=64,
            num_block=23,
            num_grow_ch=32,
            scale=4,
        )

        self._upsampler = RealESRGANer(
            scale=4,
            model_path="weights/RealESRGAN_x4plus.pth",
            model=model,
            tile=256,
            tile_pad=10,
            pre_pad=0,
            half=torch.cuda.is_available(),  # half precision on GPU
            device="cuda" if torch.cuda.is_available() else "cpu",
        )

    def upscale(self, image: Image.Image, scale: int = 4) -> Image.Image:
        self.load_model()

        import numpy as np
        img_array = np.array(image)

        output, _ = self._upsampler.enhance(img_array, outscale=scale)

        result = Image.fromarray(output)

        # Downscale to target if needed (e.g., 2x from 4x model)
        if scale == 2:
            w, h = result.size
            result = result.resize((w // 2, h // 2), Image.LANCZOS)

        return result


upscaler = Upscaler()
