"""
Convert Real-ESRGAN PyTorch model to ONNX.
"""
import torch
from realesrgan import RealESRGANer

# Load model
model = RealESRGANer(
    scale=4,
    model_path='weights/RealESRGAN_x4plus.pth',
    model='realesrgan',
    pre_pad=0,
    half=False,
    device='cpu',
)

# Create dummy input
import numpy as np
dummy_input = np.random.rand(1, 3, 256, 256).astype(np.float32)

# Export to ONNX
input_names = ['input']
output_names = ['output']
dynamic_axes = {
    'input': {0: 'batch_size', 2: 'height', 3: 'width'},
    'output': {0: 'batch_size', 2: 'height', 3: 'width'},
}

with torch.no_grad():
    torch.onnx.export(
        model.model,
        torch.from_numpy(dummy_input),
        'weights/realesrgan-x4plus.onnx',
        input_names=input_names,
        output_names=output_names,
        dynamic_axes=dynamic_axes,
        opset_version=11,
    )

print("Model converted to ONNX successfully!")
